/**
 * web-security — Chapter 3 — Broken access control / Chương 3 — Phân quyền hỏng
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-web-security/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-29T13:34. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 3 — Broken access control|||Chương 3 — Phân quyền hỏng",
  description: "Lỗi số 1 của OWASP Top 10.",
  lessons: [
    {
      title: "3.1 — IDOR / BOLA: reading someone else’s data|||3.1 — IDOR / BOLA: đọc dữ liệu của người khác",
      slug: "sec-3-1-idor",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu bản chất IDOR / BOLA (A01:2025 Broken Access Control, API1:2023, CWE-639), tự tay khai thác và vá kiểm quyền từng bản ghi trên Node.js/SQLite, Prisma và Spring Boot, kèm biến thể multi-tenant, bulk delete, HPP và test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.1 · Broken access control</span>
<h2>Authentication proves who you are — it never proves this record is yours</h2>
<p class="lead">In Chapters 1 and 2 you saw attackers inject code into your database, your shell, and your users' browsers. Chapter 3 moves to the <strong>#1 risk in OWASP Top 10:2025</strong> — <strong>A01:2025 Broken Access Control</strong> (which already held the #1 spot in <strong>A01:2021</strong>). We start with its single most common form: <strong>IDOR</strong> (<em>Insecure Direct Object Reference</em>), known in API security as <strong>BOLA</strong> (<em>Broken Object Level Authorization</em>, ranked <strong>API1:2023</strong> in the OWASP API Security Top 10 and catalogued as <strong>CWE-639</strong>). In this lesson you will see why a perfectly parameterized, authenticated API can still hand over someone else's data when you change one ID, exploit four distinct IDOR shapes locally, fix them at the query and policy layers in Node.js, Prisma, and Spring Boot, and lock the fix with automated regression tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every exploitation script in this lesson runs strictly inside your own local Node.js process (or a throwaway server bound to <code>127.0.0.1</code>) on synthetic LabFlow data. Never test IDOR by incrementing order numbers, student IDs, document links, or API keys on a school portal, an e-commerce store, or any website you do not own and have written permission to test.</div>

<h3>What IDOR / BOLA really is: a valid student card opening someone else's locker</h3>
<p>Picture the locker room at a university library. At the entrance, a turnstile scans your student ID card and confirms you are really student <strong>An</strong>. That check is <strong>Authentication (AuthN)</strong> — proving <em>who you are</em>. Inside the room sits a wall of numbered lockers: <code>101</code>, <code>102</code>, <code>103</code>. Now imagine the attendant behind the counter hands you the contents of any locker you ask for, without checking whether your name matches the locker number. You walk past the turnstile legitimately as An, tell the attendant <em>"Open locker 102 please,"</em> and walk away with classmate Binh's backpack. Mapping this analogy straight to our LabFlow database: <strong>student ID card = login token</strong>, and <strong>locker <code>102</code> = the row with record <code>id = 102</code> in the <code>bookings</code> table</strong> (not room number 102 — that booking is actually for room <code>Lab-B305</code>).</p>
<p>That exact gap is <strong>IDOR / BOLA</strong>. Your web application properly verified that the request carries a valid login token or session cookie, and it even used parameterized SQL so no SQL injection is possible (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>). Yet when the handler reads an object identifier from the client — a numeric ID on the URL like <code>/api/bookings/102</code>, a UUID in a JSON body, a query parameter like <code>?ownerId=2</code>, or a file key in object storage — it fetches, updates, or deletes that record <strong>without verifying that the logged-in user is allowed to touch that specific record</strong>.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-1-idor-a1.webp" alt="Comparison between a vulnerable API that checks login only and lets a blue user pull an orange folder belonging to another user, versus a fixed API that verifies record ownership before opening any locker."></p>
<p><em>Above:</em> top band shows a broken access check — the blue user passes the green login gate cleanly, then pulls the orange user's folder straight out of locker 102 because nothing verifies ownership at the locker itself. Bottom band adds the object-level ownership checkpoint right in front of the records: the orange locker is blocked with a shield while the blue user's own locker opens normally.</p>

<p>Beginners constantly mix up three layers of security. Keep them separated in your head before writing a single line of code:</p>

<table>
  <thead>
    <tr>
      <th>Layer</th>
      <th>Question it answers</th>
      <th>Example on LabFlow</th>
      <th>Where you study it deeply</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Authentication (AuthN)</strong></td>
      <td>Who is sending this request?</td>
      <td>Verify the session cookie or JWT belongs to user <code>an</code> (<code>id = 1</code>).</td>
      <td>Chapter 4 (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Lesson 4.2</a>) &amp; <a href="/courses/authentication">Authentication course</a></td>
    </tr>
    <tr>
      <td><strong>Function-Level Authorization (BFLA / RBAC)</strong></td>
      <td>Is this user's <em>role</em> allowed to call this endpoint at all?</td>
      <td>Students may call <code>GET /api/bookings/:id</code>, but only admins may call <code>POST /api/admin/rooms</code>.</td>
      <td><a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2 — Roles &amp; permissions</a></td>
    </tr>
    <tr>
      <td><strong>Object-Level Authorization (BOLA / IDOR)</strong></td>
      <td>Is this user allowed to perform this action on <em>this specific record</em>?</td>
      <td>An may read and edit booking <code>#101</code>, must NOT read or edit Binh's booking <code>#102</code>.</td>
      <td><strong>This lesson (Lesson 3.1)</strong></td>
    </tr>
  </tbody>
</table>

<p><strong>Horizontal vs. Vertical Privilege Escalation:</strong> when student An reads or edits fellow student Binh's booking (two users at the same privilege tier), that is <strong>Horizontal Privilege Escalation</strong> — the textbook outcome of IDOR. However, IDOR can also cause <strong>Vertical Privilege Escalation</strong> if privileged accounts share the same table (for example, changing <code>/api/users/15/api-key</code> to <code>/api/users/1/api-key</code> and stealing an administrator's secret key).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Valid login passes AuthN</span><span class="lz-d">An logs in normally and receives a genuine token (<code>id = 1, role = student</code>). The <code>authenticate</code> middleware lets the request through.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Client swaps the object key</span><span class="lz-d">Instead of calling <code>GET /api/bookings/101</code>, An edits the URL (or JSON body / query / storage key) to target Binh's record <code>102</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Query omits owner check</span><span class="lz-d">The backend runs <code>SELECT ... FROM bookings WHERE id = ?</code> with no <code>AND owner_id = ?</code> and no policy verification.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Server leaks or mutates data</span><span class="lz-d">The database returns row <code>102</code> cleanly. The API responds <code>200 OK</code> with Binh's private room PIN — zero SQL errors, zero WAF alerts.</span></div>
</div>

<p><strong>What if the endpoint is not a <code>GET</code>?</strong> Students often assume IDOR only leaks data on <code>GET</code> routes. Ask yourself: <em>what if An changes the ID on <code>PATCH /api/bookings/102</code>, <code>DELETE /api/attachments?key=...</code>, or <code>POST /api/orders/102/cancel</code>?</em> Then IDOR turns from unauthorized reading into silent data tampering, destructive file deletion, or acting on another user's behalf. Every HTTP verb — <code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code> — and every background job that accepts a client-supplied identifier is an IDOR surface.</p>

<h3>See it with your own eyes: four IDOR shapes on LabFlow</h3>
<p>Let us run a self-contained LabFlow demo in Node.js using built-in <code>node:sqlite</code> (available without flags in Node.js ≥ 22.13, where an <code>ExperimentalWarning</code> is normal; Node 22.5–22.12 needs <code>--experimental-sqlite</code>). Notice two deliberate details in this script: (1) every SQL query is 100% parameterized (immune to SQL injection), and (2) every route verifies a real Bearer token via <code>authenticate</code>. Yet four different endpoints still break completely:</p>
<ul>
  <li><strong>IDOR #1 (Read via URL path):</strong> changing <code>101</code> to <code>102</code> reveals Binh's private booking note and door PIN.</li>
  <li><strong>IDOR #2 (Write via PATCH):</strong> An overwrites Binh's booking purpose directly.</li>
  <li><strong>IDOR #3 (Destructive Delete via string storage key):</strong> the route validates only a regex prefix <code>^uploads/</code> and forgets to verify that the file key belongs to An — letting An wipe Binh's report PDF.</li>
  <li><strong>IDOR #4 (Query parameter trust):</strong> the export endpoint trusts <code>?ownerId=2</code> from the client instead of taking <code>user.id</code> from the authenticated session.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-3-1-idor/01-idor-lo-hong.mjs</span>
<span class="tok-comment">// Run locally: node chay/sec-3-1-idor/01-idor-lo-hong.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT);' +
  'CREATE TABLE bookings (id INTEGER PRIMARY KEY, owner_id INTEGER, room TEXT, purpose TEXT, access_code TEXT);' +
  'CREATE TABLE attachments (id INTEGER PRIMARY KEY, owner_id INTEGER, storage_key TEXT, filename TEXT);'
);

db.prepare('INSERT INTO users VALUES (?, ?, ?)').run(1, 'an', 'student');
db.prepare('INSERT INTO users VALUES (?, ?, ?)').run(2, 'binh', 'student');
db.prepare('INSERT INTO users VALUES (?, ?, ?)').run(3, 'co_lan', 'lecturer');

db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run(
  101, 1, 'Lab-B301', 'Nhom An on tap SWP391', 'PIN-4812'
);
db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run(
  102, 2, 'Lab-B305', 'Phong van thu cua Binh (rieng tu)', 'PIN-9940'
);

db.prepare('INSERT INTO attachments VALUES (?, ?, ?, ?)').run(
  1, 1, 'uploads/user-1/de-cuong-an.pdf', 'de-cuong-an.pdf'
);
db.prepare('INSERT INTO attachments VALUES (?, ?, ?, ?)').run(
  2, 2, 'uploads/user-2/bao-cao-binh.pdf', 'bao-cao-binh.pdf'
);

<span class="tok-comment">// Simulated login sessions (AuthN is 100% valid — no forged tokens)</span>
const sessions = {
  'Bearer token-an': { id: 1, username: 'an', role: 'student' },
  'Bearer token-binh': { id: 2, username: 'binh', role: 'student' },
  'Bearer token-colan': { id: 3, username: 'co_lan', role: 'lecturer' },
};

function authenticate(headers) {
  return sessions[headers.authorization] || null;
}

<span class="tok-comment">// 1. IDOR on URL path: checks login only, omits owner_id</span>
function getBookingVulnerable(headers, bookingId) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const row = db
    .prepare('SELECT id, owner_id, room, purpose, access_code FROM bookings WHERE id = ?')
    .get(bookingId);
  if (!row) return { status: 404, body: { error: 'NOT_FOUND' } };
  return { status: 200, body: row };
}

<span class="tok-comment">// 2. IDOR on PATCH: updates any record by raw bookingId</span>
function patchBookingVulnerable(headers, bookingId, patch) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const res = db
    .prepare('UPDATE bookings SET purpose = ? WHERE id = ?')
    .run(patch.purpose, bookingId);
  if (res.changes === 0) return { status: 404, body: { error: 'NOT_FOUND' } };
  return { status: 200, body: { updatedId: bookingId, newPurpose: patch.purpose } };
}

<span class="tok-comment">// 3. IDOR via storage_key: validates prefix regex only, never checks owner</span>
function deleteAttachmentVulnerable(headers, storageKey) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  if (!/^uploads&#92;/[a-zA-Z0-9/_.-]+$/.test(storageKey)) {
    return { status: 400, body: { error: 'INVALID_KEY' } };
  }
  const res = db
    .prepare('DELETE FROM attachments WHERE storage_key = ?')
    .run(storageKey);
  return { status: 200, body: { deletedKey: storageKey, rowsDeleted: res.changes } };
}

<span class="tok-comment">// 4. IDOR via query param: trusts client-supplied ownerId instead of user.id</span>
function exportBookingsVulnerable(headers, queryOwnerId) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const rows = db
    .prepare('SELECT id, room, purpose, access_code FROM bookings WHERE owner_id = ?')
    .all(queryOwnerId);
  return { status: 200, body: { requestedOwnerId: queryOwnerId, count: rows.length, rows } };
}

const anHeaders = { authorization: 'Bearer token-an' };

console.log('=== [Binh thuong] An xem lich #101 cua chinh minh ===');
console.log(JSON.stringify(getBookingVulnerable(anHeaders, 101)));

console.log('&#92;n=== [IDOR #1 - Read via URL] An doi id 101 -&gt; 102 doc lich va PIN cua Binh ===');
console.log(JSON.stringify(getBookingVulnerable(anHeaders, 102)));

console.log('&#92;n=== [IDOR #2 - Write via PATCH] An sua lich #102 cua Binh ===');
console.log(JSON.stringify(patchBookingVulnerable(anHeaders, 102, { purpose: 'BI AN GHI DE' })));

console.log('&#92;n=== [IDOR #3 - Delete via storageKey] An xoa tep bao cao cua Binh ===');
console.log(JSON.stringify(deleteAttachmentVulnerable(anHeaders, 'uploads/user-2/bao-cao-binh.pdf')));
const remaining = db.prepare('SELECT storage_key FROM attachments').all();
console.log('Tep con lai trong CSDL:', JSON.stringify(remaining));

console.log('&#92;n=== [IDOR #4 - Query param] An truyen ?ownerId=2 de xuat lich cua Binh ===');
console.log(JSON.stringify(exportBookingsVulnerable(anHeaders, 2)));</code></pre>

<div class="out">=== [Binh thuong] An xem lich #101 cua chinh minh ===
{"status":200,"body":{"id":101,"owner_id":1,"room":"Lab-B301","purpose":"Nhom An on tap SWP391","access_code":"PIN-4812"}}

=== [IDOR #1 - Read via URL] An doi id 101 -&gt; 102 doc lich va PIN cua Binh ===
{"status":200,"body":{"id":102,"owner_id":2,"room":"Lab-B305","purpose":"Phong van thu cua Binh (rieng tu)","access_code":"PIN-9940"}}

=== [IDOR #2 - Write via PATCH] An sua lich #102 cua Binh ===
{"status":200,"body":{"updatedId":102,"newPurpose":"BI AN GHI DE"}}

=== [IDOR #3 - Delete via storageKey] An xoa tep bao cao cua Binh ===
{"status":200,"body":{"deletedKey":"uploads/user-2/bao-cao-binh.pdf","rowsDeleted":1}}
Tep con lai trong CSDL: [{"storage_key":"uploads/user-1/de-cuong-an.pdf"}]

=== [IDOR #4 - Query param] An truyen ?ownerId=2 de xuat lich cua Binh ===
{"status":200,"body":{"requestedOwnerId":2,"count":1,"rows":[{"id":102,"room":"Lab-B305","purpose":"BI AN GHI DE","access_code":"PIN-9940"}]}}</div>

<p>Look at that output: every single malicious call returned <code>status: 200</code>. An stole Binh's door PIN (<code>PIN-9940</code>), rewrote Binh's booking title to <code>BI AN GHI DE</code>, permanently wiped Binh's PDF from the <code>attachments</code> table, and exported Binh's full schedule — all while logged in as a completely ordinary student account with zero special characters or exploit payloads.</p>

<h3>Fixing IDOR at the root: per-record authorization at the right layer</h3>
<p>Because IDOR is a logic omission rather than a syntax trick, no escape function or firewall rule can fix it for you. You fix IDOR by enforcing <strong>four architectural rules</strong> across every route and data access path:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Server-side actor only</span><span class="lz-v">Always read the caller's identity (<code>actor.id</code>, <code>actor.role</code>, <code>actor.tenantId</code>) from the server-verified session or JWT — never accept <code>userId</code> or <code>ownerId</code> from URL params, query strings, or JSON bodies to decide who is acting.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Scoped query predicate</span><span class="lz-v">Bind ownership directly into the database query: <code>WHERE id = ? AND owner_id = ?</code> (or <code>AND tenant_id = ?</code>). For <code>UPDATE</code> and <code>DELETE</code>, this is atomic and prevents check-then-act races.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Centralized policy layer</span><span class="lz-v">When rules go beyond simple ownership (e.g., lecturers may view student bookings without seeing private door PINs, and must never edit them), put the rule in one named policy function (<code>canReadBooking</code>, <code>canEditBooking</code>) rather than ad-hoc <code>if</code> statements scattered across controllers.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Defence in depth</span><span class="lz-v">Pair per-record checks with strict single-point ID parsing (validate once into a single integer or UUID with Zod/Joi and reuse that exact variable everywhere), non-sequential IDs (UUIDv4 / ULID) to hinder enumeration, consistent error codes (<code>404</code> vs <code>403</code>), and least-privilege field projections (hide sensitive columns like <code>access_code</code> from non-owners).</span></div>
</div>

<p><strong>Why merge ownership into the <code>UPDATE</code> instead of checking first? (Check-then-act race):</strong> suppose a route splits editing into two separate queries: Step 1 runs <code>SELECT owner_id FROM bookings WHERE id = 101</code> and sees <code>owner_id = 1</code> (An → passes); a few milliseconds later, a concurrent request from an admin reassigns booking <code>#101</code> to Binh (<code>owner_id = 2</code>) or revokes An's access; Step 2 then runs <code>UPDATE bookings SET purpose = ? WHERE id = 101</code> and overwrites Binh's record! Putting <code>AND owner_id = ?</code> directly inside the single <code>UPDATE</code> (or <code>DELETE</code>) statement makes the check and the write <strong>atomic</strong> inside the database, closing that race window completely.</p>

<p><strong>Should a blocked IDOR return <code>404 Not Found</code> or <code>403 Forbidden</code>?</strong> This is a classic design question and interview favourite:</p>
<ul>
  <li><strong>For private user-owned resources</strong> (bookings, orders, direct messages, personal invoices, private files): return <strong><code>404 Not Found</code></strong> both when the ID does not exist and when the caller has no permission to see it. Why? If <code>GET /api/bookings/999</code> returns <code>404</code> while <code>GET /api/bookings/102</code> returns <code>403</code>, the API becomes an <strong>Existence Oracle</strong> — in security, an "oracle" is any yes/no signal that leaks hidden state; here, <code>403</code> tells an attacker <em>"yes, booking #102 exists"</em> even without showing its body, letting them enumerate valid IDs. Happily, scoping the query with <code>WHERE id = ? AND owner_id = ?</code> naturally returns 0 rows in both cases, giving you uniform <code>404</code> responses for free.</li>
  <li><strong>For known shared resources or explicit capability denials</strong> (for instance, a team member viewing a shared project who clicks Delete without manager permission, or an upload <code>complete</code> endpoint rejecting an unowned storage key): returning <strong><code>403 Forbidden</code></strong> is often clearer because the resource's existence is already known to the user and an explicit error code (such as <code>KEY_NOT_OWNED</code>) simplifies auditing and alerts (<a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a>).</li>
</ul>

<p>Now run Demo 2 to see all four LabFlow endpoints fixed — including separate read vs. write rules for lecturer <code>co_lan</code> and identical <code>404</code> responses for An probing <code>#102</code> vs. non-existent <code>#999</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-3-1-idor/02-va-kiem-quyen-ban-ghi.mjs</span>
<span class="tok-comment">// Run locally: node chay/sec-3-1-idor/02-va-kiem-quyen-ban-ghi.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE bookings (id INTEGER PRIMARY KEY, owner_id INTEGER, room TEXT, purpose TEXT, access_code TEXT);' +
  'CREATE TABLE attachments (id INTEGER PRIMARY KEY, owner_id INTEGER, storage_key TEXT, filename TEXT);'
);

db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run(
  101, 1, 'Lab-B301', 'Nhom An on tap SWP391', 'PIN-4812'
);
db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run(
  102, 2, 'Lab-B305', 'Phong van thu cua Binh (rieng tu)', 'PIN-9940'
);

db.prepare('INSERT INTO attachments VALUES (?, ?, ?, ?)').run(
  1, 1, 'uploads/user-1/de-cuong-an.pdf', 'de-cuong-an.pdf'
);
db.prepare('INSERT INTO attachments VALUES (?, ?, ?, ?)').run(
  2, 2, 'uploads/user-2/bao-cao-binh.pdf', 'bao-cao-binh.pdf'
);

const sessions = {
  'Bearer token-an': { id: 1, username: 'an', role: 'student' },
  'Bearer token-binh': { id: 2, username: 'binh', role: 'student' },
  'Bearer token-colan': { id: 3, username: 'co_lan', role: 'lecturer' },
};

function authenticate(headers) {
  return sessions[headers.authorization] || null;
}

<span class="tok-comment">// Centralized authorization policy — separates read from write/delete</span>
function canReadBooking(actor, booking) {
  if (actor.role === 'lecturer' || actor.role === 'admin') return true;
  return booking.owner_id === actor.id;
}

<span class="tok-comment">// 1. FIXED GET: students are scoped by AND owner_id = ?; uniform 404 stops enumeration</span>
function getBookingFixed(headers, bookingId) {
  const actor = authenticate(headers);
  if (!actor) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  if (actor.role === 'student') {
    const row = db
      .prepare('SELECT id, owner_id, room, purpose, access_code FROM bookings WHERE id = ? AND owner_id = ?')
      .get(bookingId, actor.id);
    if (!row) return { status: 404, body: { error: 'BOOKING_NOT_FOUND' } };
    return { status: 200, body: row };
  }

  <span class="tok-comment">// Lecturer / admin: check policy and strip private access_code for non-owners</span>
  const row = db
    .prepare('SELECT id, owner_id, room, purpose, access_code FROM bookings WHERE id = ?')
    .get(bookingId);
  if (!row || !canReadBooking(actor, row)) {
    return { status: 404, body: { error: 'BOOKING_NOT_FOUND' } };
  }
  const safeView = row.owner_id === actor.id
    ? row
    : { id: row.id, owner_id: row.owner_id, room: row.room, purpose: row.purpose };
  return { status: 200, body: safeView };
}

<span class="tok-comment">// 2. FIXED PATCH: atomic ownership constraint inside UPDATE ... WHERE id = ? AND owner_id = ?</span>
function patchBookingFixed(headers, bookingId, patch) {
  const actor = authenticate(headers);
  if (!actor) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const res = db
    .prepare('UPDATE bookings SET purpose = ? WHERE id = ? AND owner_id = ?')
    .run(patch.purpose, bookingId, actor.id);
  if (res.changes === 0) return { status: 404, body: { error: 'BOOKING_NOT_FOUND' } };
  return { status: 200, body: { updatedId: bookingId, newPurpose: patch.purpose } };
}

<span class="tok-comment">// 3. FIXED DELETE attachment: verify key prefix AND database owner_id</span>
function deleteAttachmentFixed(headers, storageKey) {
  const actor = authenticate(headers);
  if (!actor) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const expectedPrefix = 'uploads/user-' + actor.id + '/';
  if (!storageKey.startsWith(expectedPrefix)) {
    return { status: 403, body: { error: 'KEY_NOT_OWNED' } };
  }
  const res = db
    .prepare('DELETE FROM attachments WHERE storage_key = ? AND owner_id = ?')
    .run(storageKey, actor.id);
  if (res.changes === 0) return { status: 404, body: { error: 'ATTACHMENT_NOT_FOUND' } };
  return { status: 200, body: { deletedKey: storageKey } };
}

<span class="tok-comment">// 4. FIXED Export: ignore untrusted queryOwnerId for non-admins; derive owner from session</span>
function exportBookingsFixed(headers, queryOwnerId) {
  const actor = authenticate(headers);
  if (!actor) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const targetOwnerId = actor.role === 'admin' &amp;&amp; queryOwnerId ? queryOwnerId : actor.id;
  const rows = db
    .prepare('SELECT id, room, purpose FROM bookings WHERE owner_id = ?')
    .all(targetOwnerId);
  return { status: 200, body: { ownerId: targetOwnerId, count: rows.length, rows } };
}

const anHeaders = { authorization: 'Bearer token-an' };
const coLanHeaders = { authorization: 'Bearer token-colan' };

console.log('=== [1] An goi #102 (cua Binh) vs #999 (khong ton tai) -&gt; cung 404 ===');
console.log('GET #102:', JSON.stringify(getBookingFixed(anHeaders, 102)));
console.log('GET #999:', JSON.stringify(getBookingFixed(anHeaders, 999)));

console.log('&#92;n=== [2] Giang vien Co Lan xem #102 (duoc xem, an PIN) nhung KHONG duoc sua ===');
console.log('Co Lan GET #102:  ', JSON.stringify(getBookingFixed(coLanHeaders, 102)));
console.log('Co Lan PATCH #102:', JSON.stringify(patchBookingFixed(coLanHeaders, 102, { purpose: 'Sua thu' })));

console.log('&#92;n=== [3] An thu xoa tep cua Binh -&gt; bi chan 403 KEY_NOT_OWNED ===');
console.log(JSON.stringify(deleteAttachmentFixed(anHeaders, 'uploads/user-2/bao-cao-binh.pdf')));
console.log('Tep cua Binh van con:', JSON.stringify(db.prepare('SELECT storage_key FROM attachments WHERE owner_id = 2').all()));

console.log('&#92;n=== [4] An truyen ?ownerId=2 -&gt; bi bo qua, chi tra lich cua chinh An ===');
console.log(JSON.stringify(exportBookingsFixed(anHeaders, 2)));</code></pre>

<div class="out">=== [1] An goi #102 (cua Binh) vs #999 (khong ton tai) -&gt; cung 404 ===
GET #102: {"status":404,"body":{"error":"BOOKING_NOT_FOUND"}}
GET #999: {"status":404,"body":{"error":"BOOKING_NOT_FOUND"}}

=== [2] Giang vien Co Lan xem #102 (duoc xem, an PIN) nhung KHONG duoc sua ===
Co Lan GET #102:   {"status":200,"body":{"id":102,"owner_id":2,"room":"Lab-B305","purpose":"Phong van thu cua Binh (rieng tu)"}}
Co Lan PATCH #102: {"status":404,"body":{"error":"BOOKING_NOT_FOUND"}}

=== [3] An thu xoa tep cua Binh -&gt; bi chan 403 KEY_NOT_OWNED ===
{"status":403,"body":{"error":"KEY_NOT_OWNED"}}
Tep cua Binh van con: [{"storage_key":"uploads/user-2/bao-cao-binh.pdf"}]

=== [4] An truyen ?ownerId=2 -&gt; bi bo qua, chi tra lich cua chinh An ===
{"status":200,"body":{"ownerId":1,"count":1,"rows":[{"id":101,"room":"Lab-B301","purpose":"Nhom An on tap SWP391"}]}}</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Switching auto-increment integers to UUIDv4 solves IDOR."</strong> No! Random 128-bit UUIDs (like <code>8f9b2c1a-4d3e-4a7b-9c12-6e1f0a8b2d3c</code>) only stop blind sequential guessing (<code>101 → 102 → 103</code>). A UUID is an <em>identifier</em>, not a secret capability token: UUIDs routinely leak through browser history, shared links, <code>Referer</code> headers, reverse-proxy logs, error reports, public activity feeds, or another API response (such as a comment list that includes <code>authorId</code> or <code>bookingId</code>). The moment an attacker observes a single UUID belonging to someone else, an endpoint without server-side ownership checks hands over the record anyway. Use UUIDs as a helpful <em>extra</em> layer to prevent enumeration — never as a replacement for per-record authorization.</p></div>

<h3>Subtle IDOR variants that trip up developers and show up in interviews</h3>
<p>Even developers who remember to guard <code>GET /api/bookings/:id</code> regularly leave IDOR wide open in five subtler places:</p>
<ol>
  <li><strong>Cross-tenant (Multi-tenant) IDOR:</strong> in SaaS apps or university club portals where each organization has its own workspace (<code>tenant_id</code> / <code>org_id</code>), a route checks <code>if (actor.role !== 'org_admin')</code> and stops there. The admin of Club A can now read or delete Club B's invoices simply by guessing invoice IDs, because the query omitted <code>AND tenant_id = ?</code>.</li>
  <li><strong>Bulk / Batch endpoint IDOR:</strong> <code>POST /api/bookings/bulk-delete</code> receives <code>{ "ids": [101, 102] }</code>. A hurried developer checks ownership on <code>ids[0]</code> (or checks whether the user owns <em>at least one</em> ID) and then runs <code>DELETE ... WHERE id IN (...)</code> without <code>AND owner_id = ?</code>. The attacker mixes one own ID with a victim's IDs and wipes them all.</li>
  <li><strong>Nested / Second-order IDOR (Foreign-key hijacking):</strong> "second-order" means the missing check is not on the primary object in the URL (booking <code>#101</code>), but indirectly on a secondary linked ID passed inside the request. An creates a legitimate booking of his own (<code>#101</code>) and attaches an existing file by sending <code>{ "attachmentId": 2 }</code> — where attachment <code>#2</code> belongs to Binh! The route checked that booking <code>#101</code> belongs to An, but forgot to verify that <code>attachmentId</code> also belongs to An, linking Binh's private PDF straight into An's booking.</li>
  <li><strong>HTTP Parameter Pollution (HPP) mismatch:</strong> an attacker sends duplicate keys like <code>?id=101&amp;id=102</code>. If an authorization middleware reads the <em>first</em> value (<code>101</code>, owned by An → passes!) while the controller or downstream service reads the <em>last</em> value (<code>102</code>, owned by Binh), authorization is bypassed. Note that in Express, the default query parser (<code>qs</code>) automatically turns <code>?id=101&amp;id=102</code> into an array <code>['101', '102']</code> — which easily produces bugs like <code>Number(['101', '102']) === NaN</code> or causes two layers to read different types. <strong>Rule:</strong> always coerce and validate <code>id</code> into a single strict integer (or UUID) in one place using a schema validator such as <strong>Zod</strong> or <strong>Joi</strong>, and pass <em>that exact same parsed variable</em> to both the authorization check and the database query.</li>
  <li><strong>Static files, object storage keys, and async workers:</strong> storing user uploads under predictable public URLs (<code>/uploads/invoice-102.pdf</code>) served directly by nginx without auth, or letting an async cron/queue worker delete or process a client-supplied storage key without re-verifying ownership (see the real student-project incident below and <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>).</li>
</ol>

<p>Run Demo 3 to watch Cross-tenant IDOR, HPP, and Bulk Delete break side by side — and see the exact scoped fixes stop all three:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-3-1-idor/03-idor-nang-cao-multi-tenant-va-bulk.mjs</span>
<span class="tok-comment">// Run locally: node chay/sec-3-1-idor/03-idor-nang-cao-multi-tenant-va-bulk.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE invoices (id INTEGER PRIMARY KEY, tenant_id INTEGER, title TEXT, amount INTEGER);' +
  'CREATE TABLE bookings (id INTEGER PRIMARY KEY, owner_id INTEGER, room TEXT);'
);

db.prepare('INSERT INTO invoices VALUES (?, ?, ?, ?)').run(501, 10, 'CLB F-Code - Hoa don server', 1500000);
db.prepare('INSERT INTO invoices VALUES (?, ?, ?, ?)').run(502, 20, 'CLB JS - Tai tro su kien (mat)', 9000000);

db.prepare('INSERT INTO bookings VALUES (?, ?, ?)').run(101, 1, 'Lab-B301');
db.prepare('INSERT INTO bookings VALUES (?, ?, ?)').run(102, 2, 'Lab-B305');

const adminClbA = { id: 7, username: 'admin_a', role: 'org_admin', tenantId: 10 };
const userAn = { id: 1, username: 'an', role: 'student', tenantId: 10 };

<span class="tok-comment">// --- Variant A: Cross-tenant IDOR (checks role, forgets tenant_id) ---</span>
function getInvoiceVulnerable(actor, invoiceId) {
  if (actor.role !== 'org_admin') return { status: 403, body: { error: 'ADMIN_ONLY' } };
  const row = db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoiceId);
  return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
}

function getInvoiceFixed(actor, invoiceId) {
  if (actor.role !== 'org_admin') return { status: 403, body: { error: 'ADMIN_ONLY' } };
  const row = db
    .prepare('SELECT * FROM invoices WHERE id = ? AND tenant_id = ?')
    .get(invoiceId, actor.tenantId);
  return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
}

<span class="tok-comment">// --- Variant B: Bulk delete checking only the first element ---</span>
function bulkDeleteVulnerable(actor, ids) {
  const first = db.prepare('SELECT owner_id FROM bookings WHERE id = ?').get(ids[0]);
  if (!first || first.owner_id !== actor.id) {
    return { status: 403, body: { error: 'FORBIDDEN' } };
  }
  const placeholders = ids.map(() =&gt; '?').join(', ');
  const res = db.prepare('DELETE FROM bookings WHERE id IN (' + placeholders + ')').run(...ids);
  return { status: 200, body: { deletedCount: res.changes } };
}

function bulkDeleteFixed(actor, ids) {
  if (!Array.isArray(ids) || ids.length === 0) {
    return { status: 400, body: { error: 'EMPTY_IDS' } };
  }
  const placeholders = ids.map(() =&gt; '?').join(', ');
  <span class="tok-comment">// Bind AND owner_id = ? across the ENTIRE list in one atomic statement</span>
  const res = db
    .prepare('DELETE FROM bookings WHERE owner_id = ? AND id IN (' + placeholders + ')')
    .run(actor.id, ...ids);
  return { status: 200, body: { deletedCount: res.changes } };
}

<span class="tok-comment">// --- Variant C: HTTP Parameter Pollution (?id=101&amp;id=102) ---</span>
function parseHppDemo(rawQuery, actor, safeMode) {
  const params = new URLSearchParams(rawQuery);
  const allIds = params.getAll('id');

  if (!safeMode) {
    <span class="tok-comment">// BUG: Middleware inspects first value (101 = An), Controller uses last (102 = Binh)</span>
    const checkedId = Number(allIds[0]);
    const usedId = Number(allIds[allIds.length - 1]);
    const checked = db.prepare('SELECT owner_id FROM bookings WHERE id = ?').get(checkedId);
    if (!checked || checked.owner_id !== actor.id) return { status: 403, body: { error: 'FORBIDDEN' } };
    const actual = db.prepare('SELECT * FROM bookings WHERE id = ?').get(usedId);
    return { status: 200, body: { checkedId, usedId, leakedRow: actual } };
  }

  <span class="tok-comment">// FIX: Reject duplicate params, coerce to one positive integer, reuse that exact variable in SQL</span>
  if (allIds.length !== 1) return { status: 400, body: { error: 'DUPLICATE_ID_PARAM' } };
  const singleId = Number(allIds[0]);
  if (!Number.isInteger(singleId) || singleId &lt;= 0) {
    return { status: 400, body: { error: 'INVALID_ID' } };
  }
  const row = db
    .prepare('SELECT * FROM bookings WHERE id = ? AND owner_id = ?')
    .get(singleId, actor.id);
  return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
}

console.log('=== [A] Cross-tenant: Admin CLB A (tenant 10) goi hoa don #502 cua CLB B (tenant 20) ===');
console.log('LOI:', JSON.stringify(getInvoiceVulnerable(adminClbA, 502)));
console.log('VA: ', JSON.stringify(getInvoiceFixed(adminClbA, 502)));

console.log('&#92;n=== [C] HPP: An gui ?id=101&amp;id=102 (middleware kiem 101, controller doc 102) ===');
console.log('LOI:', JSON.stringify(parseHppDemo('id=101&amp;id=102', userAn, false)));
console.log('VA: ', JSON.stringify(parseHppDemo('id=101&amp;id=102', userAn, true)));

console.log('&#92;n=== [B] Bulk delete: An gui [101, 102] (tron lich cua minh voi lich cua Binh) ===');
console.log('VA truoc (chi xoa cua An):', JSON.stringify(bulkDeleteFixed(userAn, [101, 102])));
console.log('Con lai trong DB sau ban VA:', JSON.stringify(db.prepare('SELECT id, owner_id FROM bookings').all()));

<span class="tok-comment">// Restore #101 to demonstrate how the vulnerable version wipes Binh's #102 too</span>
db.prepare('INSERT INTO bookings VALUES (?, ?, ?)').run(101, 1, 'Lab-B301');
console.log('LOI (xoa ca 101 va 102):', JSON.stringify(bulkDeleteVulnerable(userAn, [101, 102])));
console.log('Con lai trong DB sau ban LOI:', JSON.stringify(db.prepare('SELECT id, owner_id FROM bookings').all()));</code></pre>

<div class="out">=== [A] Cross-tenant: Admin CLB A (tenant 10) goi hoa don #502 cua CLB B (tenant 20) ===
LOI: {"status":200,"body":{"id":502,"tenant_id":20,"title":"CLB JS - Tai tro su kien (mat)","amount":9000000}}
VA:  {"status":404,"body":{"error":"NOT_FOUND"}}

=== [C] HPP: An gui ?id=101&amp;id=102 (middleware kiem 101, controller doc 102) ===
LOI: {"status":200,"body":{"checkedId":101,"usedId":102,"leakedRow":{"id":102,"owner_id":2,"room":"Lab-B305"}}}
VA:  {"status":400,"body":{"error":"DUPLICATE_ID_PARAM"}}

=== [B] Bulk delete: An gui [101, 102] (tron lich cua minh voi lich cua Binh) ===
VA truoc (chi xoa cua An): {"status":200,"body":{"deletedCount":1}}
Con lai trong DB sau ban VA: [{"id":102,"owner_id":2}]
LOI (xoa ca 101 va 102): {"status":200,"body":{"deletedCount":2}}
Con lai trong DB sau ban LOI: []</div>

<h3>In Express + Prisma (Node.js) and in Spring Boot (Java)</h3>
<p>The exact same principle carries straight into your real Node.js/TypeScript/Prisma and Spring Boot/Java projects. Since <strong>Prisma 5</strong> (<code>extendedWhereUnique</code>), <code>findUnique({ where: { id, ownerId, tenantId } })</code> — as well as <code>update</code> and <code>delete</code> — does accept extra non-unique filters alongside the unique <code>id</code>. Even so, developers habitually write <code>findUnique({ where: { id } })</code> alone and forget the owner check, or split a read and an update into two separate queries. In practice, using <strong><code>findFirst</code></strong> for reads and <strong><code>updateMany</code> / <code>deleteMany</code></strong> for scoped writes/deletes remains a clean default: both execute a single atomic <code>WHERE</code> clause, and <code>updateMany</code> / <code>deleteMany</code> return <code>{ count }</code> (<code>0</code> when not owned, instead of throwing a Prisma <code>P2025</code> not-found exception). Always parse and validate <code>id</code> into a single positive integer once (e.g., with Zod/Joi) before passing that variable into Prisma. For multi-tenant PostgreSQL backends, you can also reinforce this at the database engine itself with <strong>Row-Level Security (RLS)</strong> policies (see <a href="/courses/postgresql">PostgreSQL</a> and <a href="/courses/prisma-orm">Prisma ORM</a> for deep dives).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Express + Prisma snippet (not executed in this lesson; same logic as Demos 2 &amp; 3)</span>
<span class="tok-comment">// Note: from Prisma 5+, findUnique({ where: { id, ownerId } }) also supports non-unique filters;</span>
<span class="tok-comment">// findFirst() and updateMany() / deleteMany() remain preferred for one atomic WHERE + { count }.</span>

<span class="tok-comment">// VULNERABLE: looks up by raw id only; never binds req.user.id</span>
app.get('/api/bookings/:id', authenticate, async (req, res) =&gt; {
  const booking = await prisma.booking.findUnique({ where: { id: Number(req.params.id) } });
  return booking ? res.json(booking) : res.status(404).json({ error: 'NOT_FOUND' });
});

<span class="tok-comment">// SAFE READ: parse id once, then scope by id, ownerId AND tenantId from req.user</span>
app.get('/api/bookings/:id', authenticate, async (req, res) =&gt; {
  const bookingId = Number(req.params.id);
  if (!Number.isInteger(bookingId) || bookingId &lt;= 0) {
    return res.status(400).json({ error: 'INVALID_ID' });
  }
  const booking = await prisma.booking.findFirst({
    where: {
      id: bookingId,
      ownerId: req.user.id,
      tenantId: req.user.tenantId,
    },
  });
  if (!booking) return res.status(404).json({ error: 'BOOKING_NOT_FOUND' });
  return res.json(booking);
});

<span class="tok-comment">// SAFE UPDATE: single atomic WHERE with ownerId + tenantId, inspect count === 0</span>
app.patch('/api/bookings/:id', authenticate, async (req, res) =&gt; {
  const bookingId = Number(req.params.id);
  if (!Number.isInteger(bookingId) || bookingId &lt;= 0) {
    return res.status(400).json({ error: 'INVALID_ID' });
  }
  const result = await prisma.booking.updateMany({
    where: { id: bookingId, ownerId: req.user.id, tenantId: req.user.tenantId },
    data: { purpose: String(req.body.purpose || '') },
  });
  if (result.count === 0) return res.status(404).json({ error: 'BOOKING_NOT_FOUND' });
  return res.json({ updated: true });
});</code></pre>

<h4>On the Spring Boot / Java side</h4>
<p>In Spring Boot + Spring Security + Spring Data JPA, the cleanest way to match Demo 2 (including uniform <code>404 Not Found</code> for students and PIN-redacted reads for lecturers) is using <strong>scoped repository queries</strong> combined with <code>@AuthenticationPrincipal</code> (which injects the authenticated user from Spring Security's context). Spring Data JPA automatically derives <code>WHERE id = ? AND owner_id = ?</code> from a method name like <code>findByIdAndOwnerId</code>. Note one essential JPA detail: a derived delete method such as <code>deleteByIdAndOwnerId</code> <strong>requires <code>@Transactional</code></strong> (placed on the service or repository method), otherwise JPA throws <code>TransactionRequiredException</code> at runtime (see <a href="/courses/spring-boot">Spring Boot</a> for full setup).</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot / JPA snippet (not executed in this lesson; matches Demo 2)</span>
public interface BookingRepository extends JpaRepository&lt;Booking, Long&gt; {
    <span class="tok-comment">// Derived query -&gt; SELECT ... FROM bookings WHERE id = ? AND owner_id = ?</span>
    Optional&lt;Booking&gt; findByIdAndOwnerId(Long id, Long ownerId);

    <span class="tok-comment">// Derived delete query MUST run inside @Transactional (on service or repository),</span>
    <span class="tok-comment">// otherwise Spring Data JPA throws TransactionRequiredException.</span>
    @Transactional
    long deleteByIdAndOwnerId(Long id, Long ownerId);
}

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private final BookingRepository repo;
    public BookingController(BookingRepository repo) { this.repo = repo; }

    <span class="tok-comment">// VULNERABLE: findById(id) skips owner verification</span>
    <span class="tok-comment">// return repo.findById(id).orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));</span>

    <span class="tok-comment">// SAFE GET: matches Demo 2 — students are scoped to ownerId (uniform 404);</span>
    <span class="tok-comment">// lecturers may read any booking with private accessCode stripped for non-owners.</span>
    @GetMapping("/{id}")
    public BookingDto getBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        if ("ROLE_LECTURER".equals(currentUser.getRole())) {
            Booking booking = repo.findById(id)
                .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));
            boolean isOwner = booking.getOwnerId().equals(currentUser.getId());
            return isOwner ? BookingDto.withPin(booking) : BookingDto.withoutPin(booking);
        }
        Booking booking = repo.findByIdAndOwnerId(id, currentUser.getId())
            .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));
        return BookingDto.withPin(booking);
    }

    <span class="tok-comment">// SAFE DELETE: atomic scoped delete (returns 404 whether missing or not owned)</span>
    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity&lt;Void&gt; deleteOwnBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        long deleted = repo.deleteByIdAndOwnerId(id, currentUser.getId());
        if (deleted == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return ResponseEntity.noContent().build();
    }
}</code></pre>
<p><strong>What about <code>@PreAuthorize</code> in Spring Security?</strong> Teams often also use method-level SpEL guards such as <code>@PreAuthorize("@bookingAuthz.canManage(#id, authentication.principal)")</code> for shared workspaces or complex policies. Keep three Spring Boot gotchas in mind when using it: (1) a failed <code>@PreAuthorize</code> check throws <code>AccessDeniedException</code> and returns <strong>HTTP <code>403 Forbidden</code></strong> (not <code>404</code>), so prefer scoped repository queries when you want uniform <code>404</code> on private records; (2) <code>@PreAuthorize</code> is silently ignored unless <strong><code>@EnableMethodSecurity</code></strong> is enabled on a security configuration class; and (3) referencing parameter names like <code>#id</code> in SpEL requires compiling with <strong><code>-parameters</code></strong> (configured automatically by Spring Boot's Maven/Gradle plugins, or manually with <code>javac -parameters</code>).</p>

<h3>Attacker's perspective: how IDOR is hunted, real breaches, and a real student-project bug</h3>
<p>Why do attackers love IDOR? Because it requires <strong>zero exotic payloads</strong> — no SQL syntax tricks, no JavaScript escaping, no memory corruption. Every request looks like normal application traffic, so a Web Application Firewall (WAF) almost never flags it.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-1-idor-a2.webp" alt="Two-account cross-testing workflow where requests captured from one authenticated user are replayed with a second user's session token to expose missing object-level authorization checks."></p>
<p><em>Above:</em> the gold-standard way to hunt IDOR (both for attackers and for you auditing your own app before release) is the <strong>two-account cross-test</strong>: capture every API call User A makes, swap only the session cookie or <code>Authorization</code> token to User B, and replay the stream. Any private endpoint that still returns <code>200 OK</code> with User A's data is an instant finding.</p>

<p><strong>How security testers detect IDOR in a local lab:</strong></p>
<ul>
  <li><strong>Manual replay (Browser DevTools / Burp Suite Repeater):</strong> log in as User A, click through every feature (view, edit, delete, download, export, upload complete), copy the request as <code>curl</code> or send it to Repeater, replace the token with User B's token, and check the response.</li>
  <li><strong>Automated cross-account replay (Burp Suite Autorize / OWASP ZAP):</strong> the popular <em>Autorize</em> extension sits in a local proxy, takes User B's cookie/header once, and automatically replays <em>every</em> endpoint you click while logged in as User A — lighting up broken routes in red when User B receives the same length/status as User A.</li>
  <li><strong>Automated CI tests (the developer way):</strong> encode the same two-account matrix directly into your test suite (Demo 4 below and <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Lesson 3.4</a>) so no future pull request can silently strip an ownership check.</li>
</ul>

<p><strong>Real-world IDOR / BOLA incidents (documented public cases):</strong></p>
<ul>
  <li><strong>First American Financial Corporation (May 2019):</strong> reported by security journalist Brian Krebs (May 2019) and later resulting in enforcement penalties from the U.S. SEC (2021) and NYDFS. A document-sharing web application embedded sequential document numbers straight into URLs without verifying authorization; anyone holding one valid real-estate closing link could simply increment or decrement the number in the URL to view sensitive financial statements, tax forms, and identity documents belonging to other customers.</li>
  <li><strong>Peloton (May 2021):</strong> security researcher Jan Masters at Pen Test Partners (reported by TechCrunch, May 2021) discovered an API endpoint that could be called <strong>without authenticating at all (no login token needed)</strong> and returned user profile details by user ID — including accounts explicitly marked private. Unlike our LabFlow demo where login succeeded and only object ownership failed, Peloton's flaw combined <strong>missing authentication + BOLA</strong>, showing how severe the exposure becomes when both layers are absent.</li>
</ul>

<div class="note-ct"><strong>Real student-project security bug (found in local lab, never observed exploited in production):</strong> on <strong>14/11/2026</strong>, while building an Object Storage lab against a real student production backend, a classic non-numeric IDOR was uncovered on a video upload completion route (<code>/files/upload/presign-r2/complete</code>). Quick context before Lesson 6.2: a <strong>presigned URL</strong> is a temporary signed link that lets a user's browser upload large files straight to cloud object storage (such as Cloudflare R2 or AWS S3), after which the client tells the API the uploaded file's <code>key</code> (path) so the backend can register it. Here, the <code>complete</code> route accepted a client-supplied video <code>key</code> and validated only its format with a regex (<code>^video/...</code>), without checking whether that <code>key</code> belonged to the logged-in caller. Because of that single omission, User A could submit User B's existing video <code>key</code> to register a pending queue row under User A's account — and when a scheduled background cleanup job (<code>cron.service.ts</code>) later deleted expired queue entries by <code>key</code> without verifying ownership, it could delete User B's file! The fix added an explicit <code>keyBelongsToUser</code> check (returning <code>403 KEY_NOT_OWNED</code>) on the <code>complete</code> route and enforced the same ownership filter inside the cleanup job. <strong>Takeaway:</strong> every route and background job that accepts a client-supplied file key must verify object ownership <em>before writing queue records or deleting files</em> (see also <a href="/courses/object-storage">Object Storage</a>).</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">3.1</span><div class="lz-nbody"><div class="lz-ntitle">IDOR / BOLA (this lesson)</div><div class="lz-nsub">Per-record ownership &amp; tenant checks on every ID, key, query param, bulk array, and background job.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3.2</span><div class="lz-nbody"><div class="lz-ntitle">Roles &amp; function-level access (BFLA)</div><div class="lz-nsub">RBAC on the server — why hiding an Admin button in React never blocks a direct API call (<a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3.3</span><div class="lz-nbody"><div class="lz-ntitle">Mass assignment (BOPLA)</div><div class="lz-nsub">Stopping attackers from sneaking <code>ownerId</code>, <code>role</code>, or <code>tenantId</code> into a JSON request body (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3.4</span><div class="lz-nbody"><div class="lz-ntitle">Automated authorization testing</div><div class="lz-nsub">Building a role × endpoint matrix in CI so access-control regressions fail the build immediately (<a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Lesson 3.4</a>).</div></div></div>
</div>

<h3>Lock the fix with automated regression tests</h3>
<p>Static code scanners (SAST) rarely catch IDOR because a scanner cannot know your domain model — it cannot tell whether a lecturer is supposed to read a student's booking or whether <code>storage_key</code> belongs to one user. The single most reliable safety net is a fast automated test suite using two distinct accounts (plus another tenant). Run Demo 4 with Node's built-in test runner <code>node --test</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-3-1-idor/04-test-hoi-quy-idor.mjs</span>
<span class="tok-comment">// Run: node --test chay/sec-3-1-idor/04-test-hoi-quy-idor.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

function createLabFlowApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE bookings (id INTEGER PRIMARY KEY, owner_id INTEGER, tenant_id INTEGER, room TEXT, purpose TEXT, access_code TEXT);' +
    'CREATE TABLE attachments (id INTEGER PRIMARY KEY, owner_id INTEGER, storage_key TEXT);'
  );
  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?, ?)').run(101, 1, 10, 'Lab-B301', 'Nhom An', 'PIN-4812');
  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?, ?)').run(102, 2, 10, 'Lab-B305', 'Nhom Binh', 'PIN-9940');
  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?, ?)').run(201, 9, 20, 'Lab-C101', 'CLB khac', 'PIN-7711');

  db.prepare('INSERT INTO attachments VALUES (?, ?, ?)').run(1, 1, 'uploads/user-1/an.pdf');
  db.prepare('INSERT INTO attachments VALUES (?, ?, ?)').run(2, 2, 'uploads/user-2/binh.pdf');

  function getBooking(actor, id) {
    const row = db
      .prepare('SELECT id, owner_id, room, purpose, access_code FROM bookings WHERE id = ? AND owner_id = ? AND tenant_id = ?')
      .get(id, actor.id, actor.tenantId);
    return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
  }

  function getTenantBookingAsAdmin(actor, id) {
    if (actor.role !== 'org_admin') return { status: 403, body: { error: 'ADMIN_ONLY' } };
    const row = db
      .prepare('SELECT id, owner_id, tenant_id, room, purpose FROM bookings WHERE id = ? AND tenant_id = ?')
      .get(id, actor.tenantId);
    return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
  }

  function deleteAttachment(actor, storageKey) {
    const prefix = 'uploads/user-' + actor.id + '/';
    if (!storageKey.startsWith(prefix)) return { status: 403, body: { error: 'KEY_NOT_OWNED' } };
    const res = db
      .prepare('DELETE FROM attachments WHERE storage_key = ? AND owner_id = ?')
      .run(storageKey, actor.id);
    return res.changes ? { status: 200, body: { deleted: storageKey } } : { status: 404, body: { error: 'NOT_FOUND' } };
  }

  function bulkDeleteBookings(actor, ids) {
    if (!Array.isArray(ids) || ids.length === 0) return { status: 400, body: { error: 'EMPTY_IDS' } };
    const placeholders = ids.map(() =&gt; '?').join(', ');
    const res = db
      .prepare('DELETE FROM bookings WHERE owner_id = ? AND tenant_id = ? AND id IN (' + placeholders + ')')
      .run(actor.id, actor.tenantId, ...ids);
    return { status: 200, body: { deletedCount: res.changes } };
  }

  return { db, getBooking, getTenantBookingAsAdmin, deleteAttachment, bulkDeleteBookings };
}

const an = { id: 1, role: 'student', tenantId: 10 };
const binh = { id: 2, role: 'student', tenantId: 10 };
const adminA = { id: 7, role: 'org_admin', tenantId: 10 };

test('1. Chu so huu doc duoc lich cua chinh minh (200)', () =&gt; {
  const app = createLabFlowApp();
  const res = app.getBooking(an, 101);
  assert.equal(res.status, 200);
  assert.equal(res.body.access_code, 'PIN-4812');
});

test('2. Nguoi khac doc #101 bi chan 404 giong het ma #999 khong ton tai', () =&gt; {
  const app = createLabFlowApp();
  const resOther = app.getBooking(binh, 101);
  const resMissing = app.getBooking(binh, 999);
  assert.equal(resOther.status, 404);
  assert.deepEqual(resOther, resMissing);
});

test('3. Khong the xoa storageKey thuoc nguoi dung khac (403 KEY_NOT_OWNED)', () =&gt; {
  const app = createLabFlowApp();
  const res = app.deleteAttachment(an, 'uploads/user-2/binh.pdf');
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'KEY_NOT_OWNED');
  const stillThere = app.db.prepare('SELECT COUNT(*) AS c FROM attachments WHERE owner_id = 2').get();
  assert.equal(stillThere.c, 1);
});

test('4. Admin nhom A (tenant 10) bi chan khi doc ban ghi cua nhom B (tenant 20)', () =&gt; {
  const app = createLabFlowApp();
  assert.equal(app.getTenantBookingAsAdmin(adminA, 102).status, 200);
  assert.equal(app.getTenantBookingAsAdmin(adminA, 201).status, 404);
});

test('5. Bulk delete tron [101, 102] chi xoa ban ghi cua An, giu nguyen cua Binh', () =&gt; {
  const app = createLabFlowApp();
  const res = app.bulkDeleteBookings(an, [101, 102]);
  assert.equal(res.status, 200);
  assert.equal(res.body.deletedCount, 1);
  const binhRow = app.db.prepare('SELECT id FROM bookings WHERE id = 102').get();
  assert.ok(binhRow);
});</code></pre>

<div class="out">✔ 1. Chu so huu doc duoc lich cua chinh minh (200) (0.84075ms)
✔ 2. Nguoi khac doc #101 bi chan 404 giong het ma #999 khong ton tai (0.524042ms)
✔ 3. Khong the xoa storageKey thuoc nguoi dung khac (403 KEY_NOT_OWNED) (0.591041ms)
✔ 4. Admin nhom A (tenant 10) bi chan khi doc ban ghi cua nhom B (tenant 20) (0.283125ms)
✔ 5. Bulk delete tron [101, 102] chi xoa ban ghi cua An, giu nguyen cua Binh (0.256709ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.16475</div>

<h3>How teams handle this at work</h3>
<p>On production engineering teams, IDOR is treated as a <strong>release-blocking defect</strong> because a single missing clause in one route can expose an entire customer table. Four habits keep it out of production:</p>
<ul>
  <li><strong>Mandatory PR checklist for every route taking an ID or key:</strong> reviewers ask three questions on every diff — (1) Does <code>actorId</code> / <code>tenantId</code> come exclusively from the verified session? (2) Does the DB query or policy verify ownership on <em>every</em> verb (<code>GET</code>, <code>PATCH</code>, <code>DELETE</code>, export, download, upload complete, webhook/cron)? (3) Are foreign keys inside the request body (like <code>attachmentId</code> or <code>projectId</code>) also checked for ownership?</li>
  <li><strong>Repository-level scoping &amp; policy libraries:</strong> instead of exposing raw <code>findById(id)</code> everywhere, teams build scoped data-access helpers (<code>findByIdForUser(id, actor)</code>, Prisma client extensions, or PostgreSQL Row-Level Security) and centralize complex rules in a policy library (such as CASL in TypeScript or Spring Security's <code>@PreAuthorize</code>).</li>
  <li><strong>Two-account tests in CI, not just SAST/WAF:</strong> because Semgrep/CodeQL and WAFs cannot know your business ownership model (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>), every new endpoint ships with at least one negative test where User B attempts to read or mutate User A's record and gets blocked.</li>
  <li><strong>Monitoring spikes in <code>403</code>/<code>404</code> on object endpoints:</strong> logging actor ID + target resource ID on authorization denials (without logging tokens or passwords) helps detect automated scraping and enumeration early (<a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a>).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Defence approach</th>
      <th>Verdict</th>
      <th>Why</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Scoped query (<code>WHERE id = ? AND owner_id = ?</code> / <code>tenant_id = ?</code>) + centralized policy</strong></td>
      <td><strong>Root fix</strong></td>
      <td>Enforces per-record authorization atomically on the server using the session's verified identity.</td>
    </tr>
    <tr>
      <td><strong>PostgreSQL Row-Level Security (RLS) for multi-tenant tables</strong></td>
      <td><strong>Strong defence-in-depth layer</strong></td>
      <td>Even if one service forgets <code>AND tenant_id = ?</code>, the database engine refuses to return rows from another tenant.</td>
    </tr>
    <tr>
      <td><strong>Switching numeric IDs to UUIDv4, Hashids, or Base64</strong></td>
      <td><strong>Insufficient alone</strong></td>
      <td>Base64 is trivial to decode; UUIDs stop sequential guessing but leak via logs, URLs, and other APIs — never a substitute for ownership checks.</td>
    </tr>
    <tr>
      <td><strong>Hiding Edit/Delete buttons or links in React / Next.js</strong></td>
      <td><strong>Insufficient</strong></td>
      <td>Attackers bypass your frontend completely with <code>curl</code>, DevTools, or Burp Suite (<a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Moving the ID from the URL into a <code>POST</code> JSON body or custom header</strong></td>
      <td><strong>Insufficient</strong></td>
      <td>Changing <code>{"bookingId": 102}</code> in a JSON body takes the exact same two seconds as changing a URL path.</td>
    </tr>
    <tr>
      <td><strong>Checking ownership only on <code>GET</code> (detail page) and skipping <code>PATCH</code>/<code>DELETE</code>/<code>export</code>/<code>cron</code></strong></td>
      <td><strong>Incomplete — common bug</strong></td>
      <td>Attackers call the write, delete, or file-complete endpoints directly even when they cannot open the detail view.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Guarding the <code>GET</code> detail screen and forgetting the action endpoints behind it.</strong> Many student projects carefully verify <code>ownerId</code> on <code>GET /api/orders/:id</code>, then leave <code>POST /api/orders/:id/cancel</code>, <code>GET /api/orders/:id/invoice.pdf</code>, or <code>DELETE /api/attachments</code> unchecked because "nobody can see the button if they can't open the page." Attackers never click your buttons — they send HTTP requests directly to the secondary endpoints. Audit <em>every</em> route in your router table, not just the main view route.</p></div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Are IDOR and BOLA different vulnerabilities, and why does this issue rank #1 in OWASP?"</strong><br>
  <em>Short answer:</em> they describe the same root flaw — failing to verify whether the authenticated caller is authorized to access or modify a specific object referenced by a client-supplied identifier (CWE-639). <strong>IDOR</strong> is the classic web term; <strong>BOLA</strong> (API1:2023) is the modern OWASP API Security name emphasizing that the bug is broken <em>authorization</em>, not merely exposing an ID. It ranks #1 (under A01:2025 Broken Access Control) because almost every API route takes an object ID, business ownership rules vary per feature, and neither frameworks nor WAFs can automatically infer them.</li>
  <li><strong>"We migrated all primary keys from auto-increment integers to UUIDv4. Do we still need per-record authorization checks?"</strong><br>
  <em>Short answer:</em> yes, 100%. UUIDv4 raises the bar against blind sequential scraping (<code>101 → 102</code>), which makes it good defence in depth, but UUIDs are not secrets. They leak via shared URLs, browser history, <code>Referer</code> headers, logs, emails, or related API responses. Without server-side ownership checks, a single leaked UUID still gives full unauthorized access.</li>
  <li><strong>"When User A tries to read User B's private record, should the server return HTTP 403 or 404?"</strong><br>
  <em>Short answer:</em> for private user-owned records (orders, bookings, private messages), return <strong>404 Not Found</strong> so an attacker cannot distinguish "does not exist" from "belongs to someone else" (preventing an existence oracle). When the resource's existence is already public or shared inside a workspace and the user simply lacks a specific action permission (e.g., a member trying to delete a shared team board), <strong>403 Forbidden</strong> gives clearer diagnostics and cleaner security alerting.</li>
  <li><strong>"Give an example of an IDOR that is harder to spot than changing <code>/users/1</code> to <code>/users/2</code>, and how you catch it."</strong><br>
  <em>Short answer:</em> examples include <strong>cross-tenant IDOR</strong> (checking <code>role === 'admin'</code> without checking <code>tenant_id</code>), <strong>bulk endpoints</strong> that validate only the first item in an array, <strong>nested foreign-key IDOR</strong> (attaching another user's <code>attachmentId</code> to your own record), or an <strong>object-storage upload complete / cron flow</strong> that skips key ownership. Catch them through two-account (and two-tenant) integration tests in CI plus a strict PR checklist covering every route and async worker.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Create a local folder <code>idor-lab</code>, copy <code>01-idor-lo-hong.mjs</code>, <code>02-va-kiem-quyen-ban-ghi.mjs</code>, and <code>03-idor-nang-cao-multi-tenant-va-bulk.mjs</code> from <code>chay/sec-3-1-idor/</code>, and run all three with <code>node</code>. Compare the <code>200 OK</code> leaks in Demo 1 against the uniform <code>404</code> / <code>403 KEY_NOT_OWNED</code> blocks in Demo 2.</li>
  <li>Copy <code>04-test-hoi-quy-idor.mjs</code> into <code>idor-lab</code> and run <code>node --test 04-test-hoi-quy-idor.mjs</code> to confirm all 5 baseline tests pass.</li>
  <li>In <code>04-test-hoi-quy-idor.mjs</code>, add a new function <code>updateBookingPurpose(actor, id, purpose)</code> inside <code>createLabFlowApp()</code> using an atomic <code>UPDATE bookings SET purpose = ? WHERE id = ? AND owner_id = ? AND tenant_id = ?</code> query, returning <code>{ status: 404, body: { error: 'NOT_FOUND' } }</code> when <code>changes === 0</code>.</li>
  <li>Add a 6th test case in <code>04-test-hoi-quy-idor.mjs</code> proving that <code>an</code> can update booking <code>101</code> (<code>status === 200</code>), while <code>binh</code> attempting to update booking <code>101</code> receives <code>status === 404</code> and booking <code>101</code>'s <code>purpose</code> in SQLite stays unchanged.</li>
  <li>Re-run <code>node --test 04-test-hoi-quy-idor.mjs</code> to verify all 6 tests pass.</li>
</ol>
<p><strong>Done when:</strong> <code>node --test 04-test-hoi-quy-idor.mjs</code> prints <code>tests 6</code>, <code>pass 6</code>, <code>fail 0</code>, and you can explain in one sentence why <code>UPDATE ... WHERE id = ? AND owner_id = ?</code> is safer than checking ownership in one query and updating by raw <code>id</code> in another.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">IDOR (Insecure Direct Object Reference)</span><span class="v">A broken access-control flaw where an application exposes a direct reference to an internal record (ID, filename, storage key) and serves or mutates it without checking caller authorization.</span></div>
  <div class="kv"><span class="k">BOLA (Broken Object Level Authorization, API1:2023)</span><span class="v">The OWASP API Security Top 10 #1 name for IDOR, emphasizing that the root bug is missing object-level permission checks on every API endpoint.</span></div>
  <div class="kv"><span class="k">Authentication (AuthN) vs. Authorization (AuthZ)</span><span class="v">AuthN verifies who the user is (login); AuthZ verifies what specific actions and records that user is allowed to touch after login.</span></div>
  <div class="kv"><span class="k">Horizontal vs. Vertical Privilege Escalation</span><span class="v">Horizontal accesses another user's records at the same role level; vertical reaches data or capabilities reserved for a higher role such as admin.</span></div>
  <div class="kv"><span class="k">Existence Oracle (Enumeration)</span><span class="v">A response difference (such as returning <code>403</code> for existing foreign IDs vs. <code>404</code> for missing IDs) that lets an attacker discover which record IDs exist.</span></div>
  <div class="kv"><span class="k">Cross-tenant (Multi-tenant) IDOR</span><span class="v">An access-control bug where a user or admin of Organization A accesses Organization B's records because queries omit <code>AND tenant_id = ?</code>.</span></div>
  <div class="kv"><span class="k">Row-Level Security (RLS)</span><span class="v">A database-level policy feature (e.g., in PostgreSQL) that automatically restricts which rows a query may read or modify based on session context.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Authentication proves who you are — it never proves that a given booking, order, or file key belongs to you; skipping per-record authorization is <strong>IDOR / BOLA</strong> (<strong>A01:2025 Broken Access Control</strong>, <strong>API1:2023</strong>, <strong>CWE-639</strong>).</li>
  <li>IDOR strikes across all verbs and parameter locations: URL paths, query strings (<code>?ownerId=</code>), JSON bodies, string storage keys, bulk arrays, multi-tenant admin endpoints, and background cleanup jobs.</li>
  <li>Always derive the caller's identity (<code>actor.id</code>, <code>tenantId</code>, <code>role</code>) from the server-verified session and bind ownership atomically into the query (<code>WHERE id = ? AND owner_id = ?</code>) or a centralized policy layer.</li>
  <li>Return uniform <code>404 Not Found</code> for private user-owned records to avoid existence oracles; use UUIDv4 as defence in depth against sequential guessing, never as a replacement for server-side ownership checks.</li>
  <li>In Prisma (5+), always pass <code>ownerId</code> and <code>tenantId</code> inside <code>where</code> (whether using <code>findUnique</code> or <code>findFirst</code>), and prefer <code>updateMany</code> / <code>deleteMany</code> for single-statement atomic writes with <code>{ count }</code>; in Spring Boot, use scoped JPA queries (<code>findByIdAndOwnerId</code>, <code>@Transactional</code> <code>deleteByIdAndOwnerId</code>) for uniform <code>404</code>, and remember <code>@PreAuthorize</code> returns <code>403</code> and requires <code>@EnableMethodSecurity</code>.</li>
  <li>Because WAFs and static scanners rarely understand business ownership, two-account (and two-tenant) automated regression tests in CI are your most dependable shield against IDOR returning.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A01 Broken Access Control</span><span class="lc-sub">Official OWASP Top 10:2025 list explaining why Broken Access Control remains the #1 web application security risk.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 — API1:2023 BOLA</span><span class="lc-sub">Reference guide to Broken Object Level Authorization with real API attack scenarios and remediation checklists.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Authorization Cheat Sheet</span><span class="lc-sub">Practical engineering patterns for deny-by-default access control, centralized policies, and per-record validation.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/access-control/idor" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy: IDOR &amp; Access Control</span><span class="lc-sub">Free interactive labs for practising two-account access-control testing safely inside a browser sandbox.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/639.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-639: Authorization Bypass Through User-Controlled Key</span><span class="lc-sub">Formal weakness specification for IDOR / BOLA with cross-language examples and detection guidance.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 3.2 — Roles and permissions that hold</span><span class="lc-sub">Move from per-record ownership to role-based access control (RBAC) and why hiding buttons in the UI is never security.</span></span>
</a>
<a class="link-card" href="/courses/authentication">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Related course: Authentication</span><span class="lc-sub">Master how sessions, JWTs, OAuth, and user identity work under the hood before authorization checks run.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.1 · Phân quyền hỏng</span>
<h2>Đăng nhập chỉ chứng minh bạn là ai — không chứng minh bản ghi này là của bạn</h2>
<p class="lead">Ở Chương 1 và Chương 2, bạn đã thấy kẻ xấu tiêm mã vào cơ sở dữ liệu, lệnh hệ thống và trình duyệt người dùng. Chương 3 bước sang <strong>nhóm rủi ro đứng số 1 trong OWASP Top 10:2025</strong> — <strong>A01:2025 Broken Access Control</strong> (Phân quyền hỏng, vốn cũng đã đứng số 1 ở bản <strong>A01:2021</strong>). Ta mở đầu bằng lỗ hổng phổ biến nhất trong nhóm này: <strong>IDOR</strong> (<em>Insecure Direct Object Reference</em> — tham chiếu đối tượng trực tiếp không an toàn), còn gọi trong thế giới API là <strong>BOLA</strong> (<em>Broken Object Level Authorization</em> — hỏng phân quyền cấp đối tượng, đứng <strong>API1:2023</strong> trong OWASP API Security Top 10, mã <strong>CWE-639</strong>). Trong bài này, bạn sẽ thấy tận mắt vì sao một API đã đăng nhập đàng hoàng và sạch bóng SQL injection vẫn giao nộp dữ liệu của người khác chỉ sau một lần đổi số ID, tự tay khai thác 4 kiểu IDOR cục bộ, vá tận gốc ở tầng truy vấn và chính sách trên Node.js, Prisma lẫn Spring Boot, rồi khoá bản vá bằng test hồi quy tự động.</p>

<div class="callout warn"><strong>Luật đạo đức trước khi gõ lệnh:</strong> mọi kịch bản khai thác trong bài chỉ chạy cục bộ trong tiến trình Node.js trên máy bạn (hoặc máy chủ thử ở <code>127.0.0.1</code>) với dữ liệu giả lập của LabFlow. Tuyệt đối không thử tăng giảm mã đơn hàng, mã sinh viên, đường link tài liệu hay khoá tệp trên cổng thông tin trường, trang thương mại điện tử hay bất kỳ hệ thống nào bạn không sở hữu và không có giấy phép kiểm thử.</div>

<h3>Bản chất IDOR / BOLA: thẻ sinh viên hợp lệ nhưng mở nhầm tủ đồ của người khác</h3>
<p>Hãy tưởng tượng khu tủ gửi đồ ở thư viện trường đại học. Ngoài cửa có cổng quét thẻ sinh viên: bạn quét thẻ và hệ thống xác nhận đúng bạn là sinh viên <strong>An</strong>. Bước đó gọi là <strong>Authentication (Xác thực — viết tắt AuthN)</strong> — trả lời câu hỏi <em>"Bạn là ai?"</em>. Vào bên trong là một dãy tủ đánh số <code>101</code>, <code>102</code>, <code>103</code>. Giả sử nhân viên giữ tủ không hề xem số tủ trên phiếu của bạn, ai đọc số tủ nào là mở tủ đó đưa đồ luôn. Bạn đi qua cổng quét thẻ hoàn toàn hợp lệ bằng tên An, rồi nói <em>"Mở giúp em tủ 102"</em> — và ôm gọn ba lô của bạn cùng lớp tên Bình đi ra ngoài. Ánh xạ phép ví von này thẳng vào cơ sở dữ liệu của LabFlow: <strong>thẻ sinh viên = token đăng nhập</strong>, còn <strong>tủ <code>102</code> = hàng có mã bản ghi <code>id = 102</code> trong bảng <code>bookings</code></strong> (không phải số phòng học — thực tế lịch <code>#102</code> đặt phòng <code>Lab-B305</code>).</p>
<p>Kẽ hở đúng y như thế trong phần mềm web chính là <strong>IDOR / BOLA</strong>. Máy chủ đã kiểm tra rất kỹ cookie phiên đăng nhập hoặc JWT (JSON Web Token — thẻ phiên đã ký số), thậm chí đã dùng truy vấn tham số hoá chống sạch SQL injection (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>). Thế nhưng khi hàm xử lý nhận một mã định danh đối tượng từ phía máy khách — một con số trên URL như <code>/api/bookings/102</code>, một chuỗi UUID trong thân JSON, một tham số query như <code>?ownerId=2</code>, hay một khoá tệp (storage key) trên kho lưu trữ đối tượng — nó đi đọc, sửa hoặc xoá bản ghi đó <strong>mà quên kiểm tra người đang đăng nhập có quyền chạm vào đúng bản ghi ấy hay không</strong>.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-1-idor-a1.webp" alt="So sánh API có lỗ hổng chỉ kiểm tra đăng nhập nên người dùng xanh lấy được hồ sơ màu cam của người khác, với API đã vá có chốt đối chiếu chủ sở hữu bản ghi trước khi mở tủ."></p>
<p><em>Hình trên:</em> dải trên mô tả API hỏng phân quyền — người dùng thẻ xanh đi qua cổng đăng nhập màu xanh lá hoàn toàn hợp lệ, rồi thò tay lấy thẳng hồ sơ màu cam từ tủ 102 của người khác vì trước tủ không có chốt kiểm chủ. Dải dưới đặt chốt đối chiếu quyền sở hữu ngay trước dãy tủ: tay với sang tủ cam bị khiên đỏ chặn lại, chỉ tủ xanh của chính mình mới mở ra.</p>

<p>Người mới học rất hay đánh đồng ba tầng bảo vệ với nhau. Hãy tách rạch ròi ba tầng này trong đầu trước khi viết bất kỳ dòng code phân quyền nào:</p>

<table>
  <thead>
    <tr>
      <th>Tầng bảo vệ</th>
      <th>Câu hỏi nó trả lời</th>
      <th>Ví dụ trên LabFlow</th>
      <th>Học sâu ở đâu</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Authentication (AuthN — Xác thực)</strong></td>
      <td>Người gửi yêu cầu này là ai?</td>
      <td>Kiểm tra cookie phiên hoặc JWT đúng là của sinh viên <code>an</code> (<code>id = 1</code>).</td>
      <td>Chương 4 (<a href="/courses/web-security/learn?lessonSlug=sec-4-2-phien">Bài 4.2</a>) &amp; khoá <a href="/courses/authentication">Authentication</a></td>
    </tr>
    <tr>
      <td><strong>Function-Level Authorization (BFLA / RBAC — Phân quyền cấp chức năng)</strong></td>
      <td><em>Vai trò</em> của người này có được phép gọi API/chức năng này không?</td>
      <td>Sinh viên được gọi <code>GET /api/bookings/:id</code>, nhưng chỉ quản trị viên (admin) mới được gọi <code>POST /api/admin/rooms</code>.</td>
      <td><a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2 — Vai trò và quyền hạn đứng vững</a></td>
    </tr>
    <tr>
      <td><strong>Object-Level Authorization (BOLA / IDOR — Phân quyền cấp đối tượng)</strong></td>
      <td>Người này có được làm thao tác này trên <em>đúng bản ghi cụ thể này</em> không?</td>
      <td>An được đọc và sửa lịch đặt phòng <code>#101</code>, tuyệt đối KHÔNG được đọc hay sửa lịch <code>#102</code> của Bình.</td>
      <td><strong>Chính bài này (Bài 3.1)</strong></td>
    </tr>
  </tbody>
</table>

<p><strong>Leo thang đặc quyền ngang (Horizontal Privilege Escalation) và dọc (Vertical Privilege Escalation):</strong> khi sinh viên An đọc hoặc sửa lịch đặt phòng của sinh viên Bình (hai tài khoản ngang cấp quyền nhau), đó là <strong>leo thang đặc quyền ngang</strong> — hệ quả kinh điển nhất của IDOR. Tuy nhiên, IDOR cũng có thể gây <strong>leo thang đặc quyền dọc</strong> (chạm tới quyền cao hơn) nếu tài khoản quản trị nằm chung bảng dữ liệu (ví dụ đổi <code>/api/users/15/api-key</code> thành <code>/api/users/1/api-key</code> và lấy được khoá bí mật của admin).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đăng nhập hợp lệ qua cổng AuthN</span><span class="lz-d">An đăng nhập bình thường và cầm token thật (<code>id = 1, role = student</code>). Lớp middleware <code>authenticate</code> cho yêu cầu đi qua.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Máy khách đổi mã đối tượng</span><span class="lz-d">Thay vì gọi <code>GET /api/bookings/101</code>, An sửa URL (hoặc thân JSON / tham số query / khoá tệp) trỏ sang bản ghi <code>102</code> của Bình.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Câu SQL thiếu điều kiện chủ sở hữu</span><span class="lz-d">Backend chạy <code>SELECT ... FROM bookings WHERE id = ?</code> mà không có <code>AND owner_id = ?</code> hay hàm kiểm quyền nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Máy chủ giao nộp hoặc sửa dữ liệu</span><span class="lz-d">CSDL trả về dòng <code>102</code> êm ru. API trả <code>200 OK</code> kèm mã PIN mở cửa phòng riêng của Bình — không một lỗi SQL, không một cảnh báo WAF.</span></div>
</div>

<p><strong>Nếu endpoint không phải <code>GET</code> thì sao?</strong> Sinh viên rất hay nghĩ IDOR chỉ dừng ở chuyện "đọc trộm" qua đường dẫn <code>GET</code>. Hãy tự hỏi: <em>nếu An đổi ID trên <code>PATCH /api/bookings/102</code>, <code>DELETE /api/attachments?key=...</code>, hay <code>POST /api/orders/102/cancel</code> thì sao?</em> Lúc đó IDOR biến thành sửa đổi dữ liệu trái phép, xoá sạch tài liệu của người khác, hoặc thực hiện hành động mạo danh nạn nhân. Mọi phương thức HTTP — <code>GET</code>, <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code> — cùng mọi tác vụ chạy nền (background job / cron) nhận mã đối tượng từ client đều là bề mặt tấn công của IDOR.</p>

<h3>Thấy tận mắt trên máy bạn: khai thác đủ 4 kiểu IDOR trên LabFlow</h3>
<p>Hãy chạy thử một ứng dụng đặt phòng <strong>LabFlow</strong> thu gọn bằng mô-đun <code>node:sqlite</code> tích hợp sẵn trong Node.js (dùng không cần cờ từ Node ≥ 22.13, có hiện <code>ExperimentalWarning</code> là bình thường; Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>). Hãy để ý hai chi tiết cố ý trong đoạn mã dưới: (1) mọi câu SQL đều tham số hoá 100% (miễn nhiễm SQL injection), và (2) mọi tuyến đều kiểm tra Bearer token thật qua hàm <code>authenticate</code>. Ấy vậy mà cả 4 tuyến API vẫn thủng toang:</p>
<ul>
  <li><strong>IDOR #1 (Đọc qua đường dẫn URL):</strong> đổi <code>101</code> thành <code>102</code> để đọc ghi chú riêng tư và mã PIN cửa phòng của Bình.</li>
  <li><strong>IDOR #2 (Sửa qua PATCH):</strong> An ghi đè thẳng mục đích đặt phòng trong lịch <code>#102</code> của Bình.</li>
  <li><strong>IDOR #3 (Xoá phá hoại qua chuỗi storage key):</strong> tuyến xoá tệp chỉ kiểm tra định dạng regex <code>^uploads/</code> mà không đối chiếu chủ sở hữu — khiến An xoá bay tệp báo cáo PDF của Bình.</li>
  <li><strong>IDOR #4 (Tin tham số query):</strong> API xuất lịch tin luôn tham số <code>?ownerId=2</code> do client truyền lên thay vì lấy <code>user.id</code> từ phiên đăng nhập.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-1-idor/01-idor-lo-hong.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node chay/sec-3-1-idor/01-idor-lo-hong.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT);' +
  'CREATE TABLE bookings (id INTEGER PRIMARY KEY, owner_id INTEGER, room TEXT, purpose TEXT, access_code TEXT);' +
  'CREATE TABLE attachments (id INTEGER PRIMARY KEY, owner_id INTEGER, storage_key TEXT, filename TEXT);'
);

db.prepare('INSERT INTO users VALUES (?, ?, ?)').run(1, 'an', 'student');
db.prepare('INSERT INTO users VALUES (?, ?, ?)').run(2, 'binh', 'student');
db.prepare('INSERT INTO users VALUES (?, ?, ?)').run(3, 'co_lan', 'lecturer');

db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run(
  101, 1, 'Lab-B301', 'Nhom An on tap SWP391', 'PIN-4812'
);
db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run(
  102, 2, 'Lab-B305', 'Phong van thu cua Binh (rieng tu)', 'PIN-9940'
);

db.prepare('INSERT INTO attachments VALUES (?, ?, ?, ?)').run(
  1, 1, 'uploads/user-1/de-cuong-an.pdf', 'de-cuong-an.pdf'
);
db.prepare('INSERT INTO attachments VALUES (?, ?, ?, ?)').run(
  2, 2, 'uploads/user-2/bao-cao-binh.pdf', 'bao-cao-binh.pdf'
);

<span class="tok-comment">// Giả lập bảng phiên đăng nhập (AuthN đúng 100% — token không hề giả mạo)</span>
const sessions = {
  'Bearer token-an': { id: 1, username: 'an', role: 'student' },
  'Bearer token-binh': { id: 2, username: 'binh', role: 'student' },
  'Bearer token-colan': { id: 3, username: 'co_lan', role: 'lecturer' },
};

function authenticate(headers) {
  return sessions[headers.authorization] || null;
}

<span class="tok-comment">// 1. LỖI IDOR trên URL path: chỉ kiểm đã đăng nhập, KHÔNG kiểm owner_id</span>
function getBookingVulnerable(headers, bookingId) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const row = db
    .prepare('SELECT id, owner_id, room, purpose, access_code FROM bookings WHERE id = ?')
    .get(bookingId);
  if (!row) return { status: 404, body: { error: 'NOT_FOUND' } };
  return { status: 200, body: row };
}

<span class="tok-comment">// 2. LỖI IDOR khi cập nhật (PATCH): cho sửa bản ghi chỉ dựa vào id</span>
function patchBookingVulnerable(headers, bookingId, patch) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const res = db
    .prepare('UPDATE bookings SET purpose = ? WHERE id = ?')
    .run(patch.purpose, bookingId);
  if (res.changes === 0) return { status: 404, body: { error: 'NOT_FOUND' } };
  return { status: 200, body: { updatedId: bookingId, newPurpose: patch.purpose } };
}

<span class="tok-comment">// 3. LỖI IDOR qua storage_key (giống sự cố thật): chỉ kiểm regex tiền tố, KHÔNG kiểm chủ</span>
function deleteAttachmentVulnerable(headers, storageKey) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  if (!/^uploads&#92;/[a-zA-Z0-9/_.-]+$/.test(storageKey)) {
    return { status: 400, body: { error: 'INVALID_KEY' } };
  }
  const res = db
    .prepare('DELETE FROM attachments WHERE storage_key = ?')
    .run(storageKey);
  return { status: 200, body: { deletedKey: storageKey, rowsDeleted: res.changes } };
}

<span class="tok-comment">// 4. LỖI IDOR qua query parameter: tin luôn ownerId từ client gửi lên</span>
function exportBookingsVulnerable(headers, queryOwnerId) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const rows = db
    .prepare('SELECT id, room, purpose, access_code FROM bookings WHERE owner_id = ?')
    .all(queryOwnerId);
  return { status: 200, body: { requestedOwnerId: queryOwnerId, count: rows.length, rows } };
}

const anHeaders = { authorization: 'Bearer token-an' };

console.log('=== [Binh thuong] An xem lich #101 cua chinh minh ===');
console.log(JSON.stringify(getBookingVulnerable(anHeaders, 101)));

console.log('&#92;n=== [IDOR #1 - Read via URL] An doi id 101 -&gt; 102 doc lich va PIN cua Binh ===');
console.log(JSON.stringify(getBookingVulnerable(anHeaders, 102)));

console.log('&#92;n=== [IDOR #2 - Write via PATCH] An sua lich #102 cua Binh ===');
console.log(JSON.stringify(patchBookingVulnerable(anHeaders, 102, { purpose: 'BI AN GHI DE' })));

console.log('&#92;n=== [IDOR #3 - Delete via storageKey] An xoa tep bao cao cua Binh ===');
console.log(JSON.stringify(deleteAttachmentVulnerable(anHeaders, 'uploads/user-2/bao-cao-binh.pdf')));
const remaining = db.prepare('SELECT storage_key FROM attachments').all();
console.log('Tep con lai trong CSDL:', JSON.stringify(remaining));

console.log('&#92;n=== [IDOR #4 - Query param] An truyen ?ownerId=2 de xuat lich cua Binh ===');
console.log(JSON.stringify(exportBookingsVulnerable(anHeaders, 2)));</code></pre>

<div class="out">=== [Binh thuong] An xem lich #101 cua chinh minh ===
{"status":200,"body":{"id":101,"owner_id":1,"room":"Lab-B301","purpose":"Nhom An on tap SWP391","access_code":"PIN-4812"}}

=== [IDOR #1 - Read via URL] An doi id 101 -&gt; 102 doc lich va PIN cua Binh ===
{"status":200,"body":{"id":102,"owner_id":2,"room":"Lab-B305","purpose":"Phong van thu cua Binh (rieng tu)","access_code":"PIN-9940"}}

=== [IDOR #2 - Write via PATCH] An sua lich #102 cua Binh ===
{"status":200,"body":{"updatedId":102,"newPurpose":"BI AN GHI DE"}}

=== [IDOR #3 - Delete via storageKey] An xoa tep bao cao cua Binh ===
{"status":200,"body":{"deletedKey":"uploads/user-2/bao-cao-binh.pdf","rowsDeleted":1}}
Tep con lai trong CSDL: [{"storage_key":"uploads/user-1/de-cuong-an.pdf"}]

=== [IDOR #4 - Query param] An truyen ?ownerId=2 de xuat lich cua Binh ===
{"status":200,"body":{"requestedOwnerId":2,"count":1,"rows":[{"id":102,"room":"Lab-B305","purpose":"BI AN GHI DE","access_code":"PIN-9940"}]}}</div>

<p>Nhìn kỹ kết quả chạy thật ở trên: cả 4 yêu cầu phá hoại đều trả về <code>status: 200</code> ngon lành. Chỉ với một tài khoản sinh viên bình thường và không hề gõ một ký tự đặc biệt nào, An đã lấy trộm mã PIN mở cửa của Bình (<code>PIN-9940</code>), sửa trắng tiêu đề lịch phòng thành <code>BI AN GHI DE</code>, xoá vĩnh viễn tệp báo cáo PDF khỏi bảng <code>attachments</code>, rồi xuất trọn lịch đặt phòng của Bình.</p>

<h3>Vá tận gốc: kiểm quyền từng bản ghi ở đúng tầng và đúng cách</h3>
<p>Vì IDOR là lỗi bỏ quên logic nghiệp vụ chứ không phải lỗi cú pháp, không có hàm thoát ký tự (escape) hay tường lửa nào tự vá hộ bạn được. Để vá IDOR tận gốc, hãy đóng chặt <strong>4 nguyên tắc kiến trúc</strong> sau trên mọi tuyến API và mọi đường truy cập dữ liệu:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Chỉ tin danh tính từ phiên máy chủ</span><span class="lz-v">Luôn đọc danh tính người gọi (<code>actor.id</code>, <code>actor.role</code>, <code>actor.tenantId</code>) từ phiên đăng nhập hoặc JWT đã xác minh ở máy chủ — tuyệt đối không nhận <code>userId</code> hay <code>ownerId</code> từ URL, query hay JSON body để xác định người thực hiện.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Ghim điều kiện chủ vào câu truy vấn</span><span class="lz-v">Đưa điều kiện sở hữu thẳng vào SQL: <code>WHERE id = ? AND owner_id = ?</code> (hoặc <code>AND tenant_id = ?</code>). Với <code>UPDATE</code> và <code>DELETE</code>, cách này thực thi nguyên tử (atomic), tránh cả lỗi kiểm xong rồi mới sửa bị tranh chấp dữ liệu.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Tập trung luật vào lớp Policy</span><span class="lz-v">Khi nghiệp vụ phức tạp hơn quan hệ một chủ (ví dụ giảng viên được xem lịch phòng sinh viên nhưng không thấy mã PIN và không được sửa), gom luật vào hàm chính sách tập trung (<code>canReadBooking</code>, <code>canEditBooking</code>) thay vì rải <code>if/else</code> mỗi nơi một kiểu.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Phòng thủ nhiều lớp</span><span class="lz-v">Kết hợp kiểm quyền từng bản ghi với chuẩn hoá &amp; kiểm hợp lệ mã ID tại một chỗ duy nhất (ép kiểu về đúng một số nguyên hoặc UUID bằng Zod/Joi rồi dùng lại đúng biến đó cho cả kiểm quyền lẫn truy vấn), mã định danh ngẫu nhiên (UUIDv4 / ULID) để cản dò tuần tự, chuẩn hoá mã lỗi (<code>404</code> vs <code>403</code>), và lọc cột trả về theo nguyên tắc tối thiểu (ẩn <code>access_code</code> khi người xem không phải chủ sở hữu).</span></div>
</div>

<p><strong>Vì sao nên gộp điều kiện chủ ngay vào câu <code>UPDATE</code> thay vì kiểm trước rồi mới sửa? (Check-then-act race — lỗi tranh chấp kiểm-rồi-làm):</strong> giả sử một tuyến tách thao tác sửa thành hai câu SQL riêng biệt: Bước 1 chạy <code>SELECT owner_id FROM bookings WHERE id = 101</code>, thấy <code>owner_id = 1</code> (của An → cho qua); chỉ vài mili-giây sau, một request song song từ quản trị viên chuyển quyền lịch <code>#101</code> sang cho Bình (<code>owner_id = 2</code>) hoặc thu hồi quyền của An; Bước 2 chạy <code>UPDATE bookings SET purpose = ? WHERE id = 101</code> và vô tình ghi đè luôn bản ghi đã thuộc về Bình! Gộp thẳng <code>AND owner_id = ?</code> vào cùng một lệnh <code>UPDATE</code> (hoặc <code>DELETE</code>) giúp bước kiểm tra và bước ghi thực thi <strong>nguyên tử (atomic)</strong> ngay trong CSDL, đóng kín khe hở thời gian đó.</p>

<p><strong>Khi chặn IDOR nên trả về <code>404 Not Found</code> hay <code>403 Forbidden</code>?</strong> Đây là câu hỏi thiết kế kinh điển hay gặp cả lúc đi làm lẫn phỏng vấn:</p>
<ul>
  <li><strong>Với tài nguyên riêng tư của từng người dùng</strong> (lịch đặt phòng, đơn hàng, tin nhắn riêng, hoá đơn cá nhân, tệp riêng tư): nên trả đồng nhất <strong><code>404 Not Found</code></strong> cho cả trường hợp bản ghi không tồn tại lẫn trường hợp người gọi không có quyền. Vì sao? Nếu <code>GET /api/bookings/999</code> trả <code>404</code> còn <code>GET /api/bookings/102</code> trả <code>403</code>, API của bạn vô tình biến thành một <strong>Existence Oracle (máy báo tồn tại)</strong> — trong bảo mật, "oracle" chỉ bất kỳ tín hiệu có/không nào làm lộ trạng thái ẩn; ở đây mã <code>403</code> ngầm báo cho kẻ xấu biết <em>"có, lịch #102 đang tồn tại thật"</em> dù không trả nội dung, giúp họ dò danh sách ID hợp lệ. Rất đẹp là khi bạn viết <code>WHERE id = ? AND owner_id = ?</code>, cả hai tình huống đều tự nhiên trả về 0 dòng và cho ra cùng một phản hồi <code>404</code>!</li>
  <li><strong>Với tài nguyên chung đã biết tồn tại hoặc hành vi từ chối quyền rõ ràng</strong> (ví dụ thành viên trong cùng dự án chung bấm nút Xoá mà không phải trưởng nhóm, hoặc tuyến hoàn tất upload từ chối một khoá tệp không phải của mình): trả <strong><code>403 Forbidden</code></strong> kèm mã lỗi cụ thể (như <code>KEY_NOT_OWNED</code>) lại giúp giao diện báo rõ lý do và giúp hệ thống giám sát bắt cảnh báo truy cập trái phép dễ hơn (<a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a>).</li>
</ul>

<p>Giờ chạy Demo 2 để xem cả 4 tuyến API của LabFlow sau khi vá — kể cả phân tách quyền đọc/sửa cho giảng viên <code>co_lan</code> và việc An dò <code>#102</code> nhận <code>404</code> giống hệt mã <code>#999</code> không tồn tại:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-1-idor/02-va-kiem-quyen-ban-ghi.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node chay/sec-3-1-idor/02-va-kiem-quyen-ban-ghi.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE bookings (id INTEGER PRIMARY KEY, owner_id INTEGER, room TEXT, purpose TEXT, access_code TEXT);' +
  'CREATE TABLE attachments (id INTEGER PRIMARY KEY, owner_id INTEGER, storage_key TEXT, filename TEXT);'
);

db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run(
  101, 1, 'Lab-B301', 'Nhom An on tap SWP391', 'PIN-4812'
);
db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run(
  102, 2, 'Lab-B305', 'Phong van thu cua Binh (rieng tu)', 'PIN-9940'
);

db.prepare('INSERT INTO attachments VALUES (?, ?, ?, ?)').run(
  1, 1, 'uploads/user-1/de-cuong-an.pdf', 'de-cuong-an.pdf'
);
db.prepare('INSERT INTO attachments VALUES (?, ?, ?, ?)').run(
  2, 2, 'uploads/user-2/bao-cao-binh.pdf', 'bao-cao-binh.pdf'
);

const sessions = {
  'Bearer token-an': { id: 1, username: 'an', role: 'student' },
  'Bearer token-binh': { id: 2, username: 'binh', role: 'student' },
  'Bearer token-colan': { id: 3, username: 'co_lan', role: 'lecturer' },
};

function authenticate(headers) {
  return sessions[headers.authorization] || null;
}

<span class="tok-comment">// Chính sách phân quyền tập trung (Policy) — tách biệt quyền đọc và sửa/xoá</span>
function canReadBooking(actor, booking) {
  if (actor.role === 'lecturer' || actor.role === 'admin') return true;
  return booking.owner_id === actor.id;
}

<span class="tok-comment">// 1. VÁ GET: sinh viên lọc thẳng AND owner_id = ?; trả 404 đồng nhất chống dò tồn tại</span>
function getBookingFixed(headers, bookingId) {
  const actor = authenticate(headers);
  if (!actor) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  if (actor.role === 'student') {
    const row = db
      .prepare('SELECT id, owner_id, room, purpose, access_code FROM bookings WHERE id = ? AND owner_id = ?')
      .get(bookingId, actor.id);
    if (!row) return { status: 404, body: { error: 'BOOKING_NOT_FOUND' } };
    return { status: 200, body: row };
  }

  <span class="tok-comment">// Giảng viên / admin: kiểm policy và ẩn mã PIN riêng nếu không phải chủ sở hữu</span>
  const row = db
    .prepare('SELECT id, owner_id, room, purpose, access_code FROM bookings WHERE id = ?')
    .get(bookingId);
  if (!row || !canReadBooking(actor, row)) {
    return { status: 404, body: { error: 'BOOKING_NOT_FOUND' } };
  }
  const safeView = row.owner_id === actor.id
    ? row
    : { id: row.id, owner_id: row.owner_id, room: row.room, purpose: row.purpose };
  return { status: 200, body: safeView };
}

<span class="tok-comment">// 2. VÁ PATCH: chỉ chủ sở hữu được sửa, ràng buộc nguyên tử ngay trong UPDATE</span>
function patchBookingFixed(headers, bookingId, patch) {
  const actor = authenticate(headers);
  if (!actor) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const res = db
    .prepare('UPDATE bookings SET purpose = ? WHERE id = ? AND owner_id = ?')
    .run(patch.purpose, bookingId, actor.id);
  if (res.changes === 0) return { status: 404, body: { error: 'BOOKING_NOT_FOUND' } };
  return { status: 200, body: { updatedId: bookingId, newPurpose: patch.purpose } };
}

<span class="tok-comment">// 3. VÁ DELETE tệp: kiểm tiền tố theo actor.id VÀ đối chiếu owner_id trong CSDL</span>
function deleteAttachmentFixed(headers, storageKey) {
  const actor = authenticate(headers);
  if (!actor) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const expectedPrefix = 'uploads/user-' + actor.id + '/';
  if (!storageKey.startsWith(expectedPrefix)) {
    return { status: 403, body: { error: 'KEY_NOT_OWNED' } };
  }
  const res = db
    .prepare('DELETE FROM attachments WHERE storage_key = ? AND owner_id = ?')
    .run(storageKey, actor.id);
  if (res.changes === 0) return { status: 404, body: { error: 'ATTACHMENT_NOT_FOUND' } };
  return { status: 200, body: { deletedKey: storageKey } };
}

<span class="tok-comment">// 4. VÁ Export: bỏ qua ownerId từ query với người thường; lấy từ phiên đăng nhập</span>
function exportBookingsFixed(headers, queryOwnerId) {
  const actor = authenticate(headers);
  if (!actor) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const targetOwnerId = actor.role === 'admin' &amp;&amp; queryOwnerId ? queryOwnerId : actor.id;
  const rows = db
    .prepare('SELECT id, room, purpose FROM bookings WHERE owner_id = ?')
    .all(targetOwnerId);
  return { status: 200, body: { ownerId: targetOwnerId, count: rows.length, rows } };
}

const anHeaders = { authorization: 'Bearer token-an' };
const coLanHeaders = { authorization: 'Bearer token-colan' };

console.log('=== [1] An goi #102 (cua Binh) vs #999 (khong ton tai) -&gt; cung 404 ===');
console.log('GET #102:', JSON.stringify(getBookingFixed(anHeaders, 102)));
console.log('GET #999:', JSON.stringify(getBookingFixed(anHeaders, 999)));

console.log('&#92;n=== [2] Giang vien Co Lan xem #102 (duoc xem, an PIN) nhung KHONG duoc sua ===');
console.log('Co Lan GET #102:  ', JSON.stringify(getBookingFixed(coLanHeaders, 102)));
console.log('Co Lan PATCH #102:', JSON.stringify(patchBookingFixed(coLanHeaders, 102, { purpose: 'Sua thu' })));

console.log('&#92;n=== [3] An thu xoa tep cua Binh -&gt; bi chan 403 KEY_NOT_OWNED ===');
console.log(JSON.stringify(deleteAttachmentFixed(anHeaders, 'uploads/user-2/bao-cao-binh.pdf')));
console.log('Tep cua Binh van con:', JSON.stringify(db.prepare('SELECT storage_key FROM attachments WHERE owner_id = 2').all()));

console.log('&#92;n=== [4] An truyen ?ownerId=2 -&gt; bi bo qua, chi tra lich cua chinh An ===');
console.log(JSON.stringify(exportBookingsFixed(anHeaders, 2)));</code></pre>

<div class="out">=== [1] An goi #102 (cua Binh) vs #999 (khong ton tai) -&gt; cung 404 ===
GET #102: {"status":404,"body":{"error":"BOOKING_NOT_FOUND"}}
GET #999: {"status":404,"body":{"error":"BOOKING_NOT_FOUND"}}

=== [2] Giang vien Co Lan xem #102 (duoc xem, an PIN) nhung KHONG duoc sua ===
Co Lan GET #102:   {"status":200,"body":{"id":102,"owner_id":2,"room":"Lab-B305","purpose":"Phong van thu cua Binh (rieng tu)"}}
Co Lan PATCH #102: {"status":404,"body":{"error":"BOOKING_NOT_FOUND"}}

=== [3] An thu xoa tep cua Binh -&gt; bi chan 403 KEY_NOT_OWNED ===
{"status":403,"body":{"error":"KEY_NOT_OWNED"}}
Tep cua Binh van con: [{"storage_key":"uploads/user-2/bao-cao-binh.pdf"}]

=== [4] An truyen ?ownerId=2 -&gt; bi bo qua, chi tra lich cua chinh An ===
{"status":200,"body":{"ownerId":1,"count":1,"rows":[{"id":101,"room":"Lab-B301","purpose":"Nhom An on tap SWP391"}]}}</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Đổi khoá chính số tự tăng sang UUIDv4 là hết IDOR!"</strong> Sai hoàn toàn! Một chuỗi UUID ngẫu nhiên 128-bit (như <code>8f9b2c1a-4d3e-4a7b-9c12-6e1f0a8b2d3c</code>) chỉ chặn được trò <em>đoán mù tuần tự</em> (<code>101 → 102 → 103</code>). UUID là <em>mã định danh (identifier)</em>, KHÔNG phải khoá bí mật: ngoài thực tế UUID liên tục lọt ra ngoài qua lịch sử trình duyệt, đường link chia sẻ nhóm, header <code>Referer</code>, log của nginx, báo cáo lỗi, email thông báo, hay một API công khai khác (ví dụ API danh sách bình luận có kèm <code>authorId</code> hay <code>bookingId</code>). Chỉ cần kẻ xấu nhặt được một UUID của nạn nhân từ bất kỳ đâu, API thiếu kiểm quyền vẫn mở toang dữ liệu y như cũ. Hãy coi UUID là <em>lớp phụ chống dò quét</em>, không bao giờ thay thế kiểm quyền từng bản ghi.</p></div>

<h3>Những biến thể IDOR kín đáo mà lập trình viên và phỏng vấn hay bỏ sót</h3>
<p>Ngay cả những lập trình viên nhớ rất kỹ chuyện kiểm <code>owner_id</code> ở <code>GET /api/bookings/:id</code> vẫn thường xuyên để hở IDOR ở 5 chỗ kín đáo hơn dưới đây:</p>
<ol>
  <li><strong>Cross-tenant IDOR (IDOR xuyên tổ chức / đa khách hàng):</strong> trong các ứng dụng SaaS hay cổng quản lý nhiều câu lạc bộ/doanh nghiệp (phân tách theo <code>tenant_id</code> / <code>org_id</code>), tuyến API chỉ kiểm <code>if (actor.role !== 'org_admin')</code> rồi dừng. Kết quả là Admin của CLB A chỉ cần đổi ID là đọc hoặc xoá được hoá đơn mật của CLB B vì câu truy vấn thiếu <code>AND tenant_id = ?</code>.</li>
  <li><strong>Bulk / Batch IDOR (IDOR ở thao tác hàng loạt):</strong> tuyến <code>POST /api/bookings/bulk-delete</code> nhận mảng <code>{ "ids": [101, 102] }</code>. Lập trình viên vội vàng chỉ kiểm phần tử đầu tiên <code>ids[0]</code> là của người gọi rồi chạy <code>DELETE ... WHERE id IN (...)</code> mà quên <code>AND owner_id = ?</code>. Kẻ xấu chỉ việc trộn 1 ID của mình với hàng chục ID của người khác là xoá sạch!</li>
  <li><strong>Nested / Second-order IDOR (IDOR lồng nhau / bậc hai — đánh tráo khoá ngoại):</strong> "bậc hai" (<em>second-order</em>) nghĩa là lỗi không xảy ra trực tiếp trên đối tượng chính ở URL (lịch <code>#101</code>), mà xảy ra gián tiếp trên một mã đối tượng liên kết khác nằm bên trong yêu cầu. An tạo lịch đặt phòng <code>#101</code> hợp lệ của chính mình, rồi gửi <code>{ "attachmentId": 2 }</code> để đính kèm tệp — mà tệp <code>#2</code> lại là của Bình! Route chỉ kiểm lịch <code>#101</code> đúng là của An mà quên kiểm <code>attachmentId</code> có thuộc An không, khiến tệp riêng tư của Bình bị gắn thẳng vào bài của An.</li>
  <li><strong>HTTP Parameter Pollution (HPP — ô nhiễm tham số HTTP):</strong> kẻ xấu gửi tham số trùng tên như <code>?id=101&amp;id=102</code>. Nếu lớp middleware kiểm quyền đọc phần tử <em>đầu tiên</em> (<code>101</code> — của An → cho qua!), trong khi controller hoặc dịch vụ phía sau lại đọc phần tử <em>cuối cùng</em> (<code>102</code> — của Bình), lớp phân quyền bị vượt mặt. Lưu ý rằng trong Express, bộ phân tích query mặc định (<code>qs</code>) tự gom <code>?id=101&amp;id=102</code> thành mảng <code>['101', '102']</code> — rất dễ sinh lỗi kiểu <code>Number(['101', '102']) === NaN</code> hoặc khiến hai tầng xử lý kiểm tra trên hai kiểu dữ liệu khác nhau. <strong>Quy tắc:</strong> luôn ép kiểu và kiểm hợp lệ <code>id</code> thành đúng một số nguyên đơn (hoặc UUID) tại một chỗ duy nhất bằng thư viện schema như <strong>Zod</strong> hoặc <strong>Joi</strong>, rồi dùng <em>chính biến đã parse đó</em> cho cả bước kiểm quyền lẫn câu truy vấn CSDL.</li>
  <li><strong>Tệp tĩnh, khoá kho lưu trữ đối tượng và worker chạy nền:</strong> lưu tệp người dùng theo tên đoán được ở thư mục công khai của nginx (<code>/uploads/invoice-102.pdf</code>) không qua kiểm quyền, hoặc để một tác vụ cron/queue chạy nền xử lý/xoá tệp theo <code>storageKey</code> từ client mà không kiểm lại chủ sở hữu (xem sự cố dự án sinh viên thật ở mục sau và <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>).</li>
</ol>

<p>Chạy Demo 3 để nhìn tận mắt Cross-tenant IDOR, HPP và Bulk Delete cùng vỡ ra — và xem bản vá ghim chặt điều kiện quyền chặn đứng cả ba:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-1-idor/03-idor-nang-cao-multi-tenant-va-bulk.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node chay/sec-3-1-idor/03-idor-nang-cao-multi-tenant-va-bulk.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE invoices (id INTEGER PRIMARY KEY, tenant_id INTEGER, title TEXT, amount INTEGER);' +
  'CREATE TABLE bookings (id INTEGER PRIMARY KEY, owner_id INTEGER, room TEXT);'
);

db.prepare('INSERT INTO invoices VALUES (?, ?, ?, ?)').run(501, 10, 'CLB F-Code - Hoa don server', 1500000);
db.prepare('INSERT INTO invoices VALUES (?, ?, ?, ?)').run(502, 20, 'CLB JS - Tai tro su kien (mat)', 9000000);

db.prepare('INSERT INTO bookings VALUES (?, ?, ?)').run(101, 1, 'Lab-B301');
db.prepare('INSERT INTO bookings VALUES (?, ?, ?)').run(102, 2, 'Lab-B305');

const adminClbA = { id: 7, username: 'admin_a', role: 'org_admin', tenantId: 10 };
const userAn = { id: 1, username: 'an', role: 'student', tenantId: 10 };

<span class="tok-comment">// --- Biến thể A: Cross-tenant IDOR (chỉ kiểm role, quên kiểm tenant_id) ---</span>
function getInvoiceVulnerable(actor, invoiceId) {
  if (actor.role !== 'org_admin') return { status: 403, body: { error: 'ADMIN_ONLY' } };
  const row = db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoiceId);
  return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
}

function getInvoiceFixed(actor, invoiceId) {
  if (actor.role !== 'org_admin') return { status: 403, body: { error: 'ADMIN_ONLY' } };
  const row = db
    .prepare('SELECT * FROM invoices WHERE id = ? AND tenant_id = ?')
    .get(invoiceId, actor.tenantId);
  return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
}

<span class="tok-comment">// --- Biến thể B: Bulk delete chỉ kiểm phần tử đầu tiên ---</span>
function bulkDeleteVulnerable(actor, ids) {
  const first = db.prepare('SELECT owner_id FROM bookings WHERE id = ?').get(ids[0]);
  if (!first || first.owner_id !== actor.id) {
    return { status: 403, body: { error: 'FORBIDDEN' } };
  }
  const placeholders = ids.map(() =&gt; '?').join(', ');
  const res = db.prepare('DELETE FROM bookings WHERE id IN (' + placeholders + ')').run(...ids);
  return { status: 200, body: { deletedCount: res.changes } };
}

function bulkDeleteFixed(actor, ids) {
  if (!Array.isArray(ids) || ids.length === 0) {
    return { status: 400, body: { error: 'EMPTY_IDS' } };
  }
  const placeholders = ids.map(() =&gt; '?').join(', ');
  <span class="tok-comment">// Ràng buộc AND owner_id = ? áp lên TOÀN BỘ danh sách ID trong một lệnh nguyên tử</span>
  const res = db
    .prepare('DELETE FROM bookings WHERE owner_id = ? AND id IN (' + placeholders + ')')
    .run(actor.id, ...ids);
  return { status: 200, body: { deletedCount: res.changes } };
}

<span class="tok-comment">// --- Biến thể C: HTTP Parameter Pollution (?id=101&amp;id=102) ---</span>
function parseHppDemo(rawQuery, actor, safeMode) {
  const params = new URLSearchParams(rawQuery);
  const allIds = params.getAll('id');

  if (!safeMode) {
    <span class="tok-comment">// LỖI: Middleware kiểm phần tử đầu (101 = An), Controller lại lấy phần tử cuối (102 = Bình)</span>
    const checkedId = Number(allIds[0]);
    const usedId = Number(allIds[allIds.length - 1]);
    const checked = db.prepare('SELECT owner_id FROM bookings WHERE id = ?').get(checkedId);
    if (!checked || checked.owner_id !== actor.id) return { status: 403, body: { error: 'FORBIDDEN' } };
    const actual = db.prepare('SELECT * FROM bookings WHERE id = ?').get(usedId);
    return { status: 200, body: { checkedId, usedId, leakedRow: actual } };
  }

  <span class="tok-comment">// VÁ: Từ chối tham số lặp, ép kiểu về đúng 1 số nguyên dương, dùng cùng 1 biến cho SQL có owner_id</span>
  if (allIds.length !== 1) return { status: 400, body: { error: 'DUPLICATE_ID_PARAM' } };
  const singleId = Number(allIds[0]);
  if (!Number.isInteger(singleId) || singleId &lt;= 0) {
    return { status: 400, body: { error: 'INVALID_ID' } };
  }
  const row = db
    .prepare('SELECT * FROM bookings WHERE id = ? AND owner_id = ?')
    .get(singleId, actor.id);
  return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
}

console.log('=== [A] Cross-tenant: Admin CLB A (tenant 10) goi hoa don #502 cua CLB B (tenant 20) ===');
console.log('LOI:', JSON.stringify(getInvoiceVulnerable(adminClbA, 502)));
console.log('VA: ', JSON.stringify(getInvoiceFixed(adminClbA, 502)));

console.log('&#92;n=== [C] HPP: An gui ?id=101&amp;id=102 (middleware kiem 101, controller doc 102) ===');
console.log('LOI:', JSON.stringify(parseHppDemo('id=101&amp;id=102', userAn, false)));
console.log('VA: ', JSON.stringify(parseHppDemo('id=101&amp;id=102', userAn, true)));

console.log('&#92;n=== [B] Bulk delete: An gui [101, 102] (tron lich cua minh voi lich cua Binh) ===');
console.log('VA truoc (chi xoa cua An):', JSON.stringify(bulkDeleteFixed(userAn, [101, 102])));
console.log('Con lai trong DB sau ban VA:', JSON.stringify(db.prepare('SELECT id, owner_id FROM bookings').all()));

<span class="tok-comment">// Khôi phục #101 để minh hoạ bản LỖI xoá luôn #102 của Bình</span>
db.prepare('INSERT INTO bookings VALUES (?, ?, ?)').run(101, 1, 'Lab-B301');
console.log('LOI (xoa ca 101 va 102):', JSON.stringify(bulkDeleteVulnerable(userAn, [101, 102])));
console.log('Con lai trong DB sau ban LOI:', JSON.stringify(db.prepare('SELECT id, owner_id FROM bookings').all()));</code></pre>

<div class="out">=== [A] Cross-tenant: Admin CLB A (tenant 10) goi hoa don #502 cua CLB B (tenant 20) ===
LOI: {"status":200,"body":{"id":502,"tenant_id":20,"title":"CLB JS - Tai tro su kien (mat)","amount":9000000}}
VA:  {"status":404,"body":{"error":"NOT_FOUND"}}

=== [C] HPP: An gui ?id=101&amp;id=102 (middleware kiem 101, controller doc 102) ===
LOI: {"status":200,"body":{"checkedId":101,"usedId":102,"leakedRow":{"id":102,"owner_id":2,"room":"Lab-B305"}}}
VA:  {"status":400,"body":{"error":"DUPLICATE_ID_PARAM"}}

=== [B] Bulk delete: An gui [101, 102] (tron lich cua minh voi lich cua Binh) ===
VA truoc (chi xoa cua An): {"status":200,"body":{"deletedCount":1}}
Con lai trong DB sau ban VA: [{"id":102,"owner_id":2}]
LOI (xoa ca 101 va 102): {"status":200,"body":{"deletedCount":2}}
Con lai trong DB sau ban LOI: []</div>

<h3>Trong Express + Prisma (Node.js) và Bên Spring Boot (Java)</h3>
<p>Đúng nguyên tắc đó đưa thẳng vào dự án Node.js/TypeScript/Prisma và Spring Boot/Java thực tế của bạn. Từ <strong>Prisma 5</strong> (tính năng <code>extendedWhereUnique</code>), <code>findUnique({ where: { id, ownerId, tenantId } })</code> — cũng như <code>update</code> và <code>delete</code> — đã cho phép truyền thêm bộ lọc không-unique như <code>ownerId</code> đi kèm khoá <code>id</code>. Dù vậy, nhiều người vẫn quen tay viết <code>findUnique({ where: { id } })</code> trần rồi quên lọc chủ sở hữu, hoặc tách thao tác đọc và sửa thành hai câu lệnh riêng. Trong thực tế, dùng <strong><code>findFirst</code></strong> cho thao tác đọc và <strong><code>updateMany</code> / <code>deleteMany</code></strong> cho thao tác sửa/xoá vẫn là lựa chọn rất gọn và an toàn: cả hai chạy đúng một câu <code>WHERE</code> nguyên tử, và <code>updateMany</code> / <code>deleteMany</code> trả về <code>{ count }</code> (bằng <code>0</code> khi không khớp chủ, thay vì ném ngoại lệ <code>P2025</code>). Nhớ luôn ép kiểu và kiểm hợp lệ <code>id</code> thành đúng một số nguyên dương tại một chỗ (ví dụ bằng Zod/Joi) trước khi truyền biến đó vào Prisma. Với hệ thống đa khách hàng chạy PostgreSQL, bạn còn có thể bật thêm lớp bảo vệ ngay trong CSDL gọi là <strong>Row-Level Security (RLS — bảo mật cấp dòng)</strong> để chính PostgreSQL tự chặn các dòng không khớp <code>tenant_id</code> (đọc thêm ở khoá <a href="/courses/postgresql">PostgreSQL</a> và <a href="/courses/prisma-orm">Prisma ORM</a>).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Đoạn minh hoạ Express + Prisma (không chạy trong bài; cùng hành vi với Demo 2 &amp; 3 ở trên)</span>
<span class="tok-comment">// Lưu ý: từ Prisma 5+, findUnique({ where: { id, ownerId } }) cũng nhận thêm bộ lọc không-unique;</span>
<span class="tok-comment">// findFirst() và updateMany() / deleteMany() vẫn rất gọn vì chạy một WHERE nguyên tử và trả { count }.</span>

<span class="tok-comment">// NGUY HIỂM: chỉ tìm theo id trần, bỏ qua req.user.id</span>
app.get('/api/bookings/:id', authenticate, async (req, res) =&gt; {
  const booking = await prisma.booking.findUnique({ where: { id: Number(req.params.id) } });
  return booking ? res.json(booking) : res.status(404).json({ error: 'NOT_FOUND' });
});

<span class="tok-comment">// AN TOÀN (ĐỌC): parse id một lần, rồi lọc đồng thời id, ownerId VÀ tenantId từ req.user</span>
app.get('/api/bookings/:id', authenticate, async (req, res) =&gt; {
  const bookingId = Number(req.params.id);
  if (!Number.isInteger(bookingId) || bookingId &lt;= 0) {
    return res.status(400).json({ error: 'INVALID_ID' });
  }
  const booking = await prisma.booking.findFirst({
    where: {
      id: bookingId,
      ownerId: req.user.id,
      tenantId: req.user.tenantId,
    },
  });
  if (!booking) return res.status(404).json({ error: 'BOOKING_NOT_FOUND' });
  return res.json(booking);
});

<span class="tok-comment">// AN TOÀN (SỬA): một câu WHERE nguyên tử kèm ownerId + tenantId, kiểm count === 0</span>
app.patch('/api/bookings/:id', authenticate, async (req, res) =&gt; {
  const bookingId = Number(req.params.id);
  if (!Number.isInteger(bookingId) || bookingId &lt;= 0) {
    return res.status(400).json({ error: 'INVALID_ID' });
  }
  const result = await prisma.booking.updateMany({
    where: { id: bookingId, ownerId: req.user.id, tenantId: req.user.tenantId },
    data: { purpose: String(req.body.purpose || '') },
  });
  if (result.count === 0) return res.status(404).json({ error: 'BOOKING_NOT_FOUND' });
  return res.json({ updated: true });
});</code></pre>

<h4>Bên Spring Boot / Java</h4>
<p>Trong Spring Boot + Spring Security + Spring Data JPA, cách gọn và khớp nhất với Demo 2 (trả đồng nhất <code>404 Not Found</code> cho sinh viên và cho giảng viên đọc bản ghi đã ẩn PIN) là dùng <strong>Derived Query Method (phương thức truy vấn suy diễn theo tên)</strong> kết hợp <code>@AuthenticationPrincipal</code> (annotation tự tiêm đối tượng người dùng đang đăng nhập từ ngữ cảnh Spring Security). Chỉ cần khai báo <code>findByIdAndOwnerId(Long id, Long ownerId)</code> là Spring Data JPA tự sinh câu SQL <code>WHERE id = ? AND owner_id = ?</code>. Lưu ý một chi tiết JPA bắt buộc: phương thức xoá suy diễn như <code>deleteByIdAndOwnerId</code> <strong>bắt buộc phải chạy trong <code>@Transactional</code></strong> (đặt ở service hoặc repository), nếu không JPA sẽ ném <code>TransactionRequiredException</code> lúc chạy (xem thêm khoá <a href="/courses/spring-boot">Spring Boot</a>).</p>

<pre><code class="language-java"><span class="tok-comment">// Đoạn minh hoạ Spring Boot / JPA (không chạy trong bài; khớp hành vi Demo 2 ở trên)</span>
public interface BookingRepository extends JpaRepository&lt;Booking, Long&gt; {
    <span class="tok-comment">// Tự sinh -&gt; SELECT ... FROM bookings WHERE id = ? AND owner_id = ?</span>
    Optional&lt;Booking&gt; findByIdAndOwnerId(Long id, Long ownerId);

    <span class="tok-comment">// Derived delete query BẮT BUỘC có @Transactional (ở service hoặc repository),</span>
    <span class="tok-comment">// nếu thiếu Spring Data JPA sẽ ném TransactionRequiredException.</span>
    @Transactional
    long deleteByIdAndOwnerId(Long id, Long ownerId);
}

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    private final BookingRepository repo;
    public BookingController(BookingRepository repo) { this.repo = repo; }

    <span class="tok-comment">// NGUY HIỂM: findById(id) bỏ qua bước kiểm chủ sở hữu</span>
    <span class="tok-comment">// return repo.findById(id).orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));</span>

    <span class="tok-comment">// AN TOÀN (GET): khớp Demo 2 — sinh viên lọc theo ownerId (trả 404 đồng nhất);</span>
    <span class="tok-comment">// giảng viên được xem mọi lịch nhưng tự động ẩn mã PIN nếu không phải chủ.</span>
    @GetMapping("/{id}")
    public BookingDto getBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        if ("ROLE_LECTURER".equals(currentUser.getRole())) {
            Booking booking = repo.findById(id)
                .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));
            boolean isOwner = booking.getOwnerId().equals(currentUser.getId());
            return isOwner ? BookingDto.withPin(booking) : BookingDto.withoutPin(booking);
        }
        Booking booking = repo.findByIdAndOwnerId(id, currentUser.getId())
            .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));
        return BookingDto.withPin(booking);
    }

    <span class="tok-comment">// AN TOÀN (DELETE): xoá nguyên tử theo ownerId (trả 404 dù không tồn tại hay không phải chủ)</span>
    @DeleteMapping("/{id}")
    @Transactional
    public ResponseEntity&lt;Void&gt; deleteOwnBooking(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails currentUser) {
        long deleted = repo.deleteByIdAndOwnerId(id, currentUser.getId());
        if (deleted == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return ResponseEntity.noContent().build();
    }
}</code></pre>
<p><strong>Còn <code>@PreAuthorize</code> trong Spring Security thì sao?</strong> Nhiều đội cũng dùng chốt kiểm cấp phương thức dạng SpEL như <code>@PreAuthorize("@bookingAuthz.canManage(#id, authentication.principal)")</code> cho tài nguyên dùng chung hoặc chính sách phức tạp. Khi dùng, hãy nhớ 3 lưu ý kỹ thuật quan trọng của Spring Boot: (1) khi <code>@PreAuthorize</code> từ chối, Spring ném <code>AccessDeniedException</code> và trả <strong>HTTP <code>403 Forbidden</code></strong> (không phải <code>404</code>), nên hãy ưu tiên truy vấn ghim chủ khi bạn muốn trả <code>404</code> đồng nhất cho bản ghi riêng tư; (2) <code>@PreAuthorize</code> sẽ âm thầm không chạy nếu bạn chưa bật <strong><code>@EnableMethodSecurity</code></strong> trên lớp cấu hình bảo mật; và (3) tham chiếu tên tham số kiểu <code>#id</code> trong SpEL đòi hỏi mã được biên dịch với cờ <strong><code>-parameters</code></strong> (plugin Maven/Gradle của Spring Boot tự bật sẵn, hoặc bật tay bằng <code>javac -parameters</code>).</p>

<h3>Góc kẻ xấu: cách dò IDOR trong lab, sự cố thật và bài học từ dự án sinh viên</h3>
<p>Vì sao kẻ xấu đặc biệt thích săn IDOR? Bởi vì nó <strong>không cần payload kỹ xảo nào cả</strong> — không dấu nháy đơn SQL, không thẻ HTML độc, không tràn bộ nhớ. Mỗi request khai thác IDOR trông sạch sẽ y hệt lưu lượng người dùng bình thường, nên tường lửa ứng dụng web (WAF — Web Application Firewall) gần như không bao giờ bật còi.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-1-idor-a2.webp" alt="Quy trình kiểm thử chéo hai tài khoản: ghi lại các yêu cầu hợp lệ của tài khoản thứ nhất rồi phát lại bằng phiên đăng nhập của tài khoản thứ hai để phát hiện API thiếu kiểm quyền từng bản ghi."></p>
<p><em>Hình trên:</em> cách chuẩn nhất để tìm IDOR (cả của chuyên gia kiểm thử lẫn chính bạn tự kiểm đồ án trước khi nộp) là <strong>quy trình kiểm thử chéo hai tài khoản</strong>: ghi lại toàn bộ yêu cầu API hợp lệ của Tài khoản A, chỉ đổi đúng cookie phiên hoặc header <code>Authorization</code> sang Tài khoản B rồi phát lại. Bất kỳ tuyến riêng tư nào vẫn trả <code>200 OK</code> kèm dữ liệu của A đều là một lỗ hổng IDOR rõ rành rành.</p>

<p><strong>Cách người làm bảo mật dò tìm IDOR trong phòng thí nghiệm cục bộ:</strong></p>
<ul>
  <li><strong>Phát lại thủ công (DevTools / Burp Suite Repeater):</strong> đăng nhập bằng Tài khoản A, bấm qua hết mọi chức năng (xem, sửa, xoá, tải tệp, xuất báo cáo, hoàn tất upload), chép request dạng <code>curl</code> hoặc đẩy sang Burp Repeater, thay token sang Tài khoản B rồi gửi thử.</li>
  <li><strong>Phát lại tự động hai tài khoản (Burp Suite Autorize / OWASP ZAP):</strong> tiện ích mở rộng <em>Autorize</em> chạy trên proxy cục bộ, nhận trước cookie/token của Tài khoản B một lần rồi tự động phát lại <em>mọi</em> endpoint bạn bấm khi đang đăng nhập Tài khoản A — tự tô đỏ mọi tuyến nào Tài khoản B vẫn nhận được kết quả tương đương A.</li>
  <li><strong>Test tự động trong CI (cách của lập trình viên):</strong> đưa đúng ma trận hai tài khoản vào bộ test tự động (Demo 4 bên dưới và <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Bài 3.4</a>) để không một pull request nào trong tương lai âm thầm xoá mất dòng kiểm quyền.</li>
</ul>

<p><strong>Sự cố IDOR / BOLA thật ngoài đời (có nguồn công khai):</strong></p>
<ul>
  <li><strong>First American Financial Corporation (tháng 5/2019):</strong> do nhà báo bảo mật Brian Krebs công bố tháng 5/2019 và sau đó dẫn tới án phạt từ Ủy ban Chứng khoán Mỹ (SEC năm 2021) và Sở Dịch vụ Tài chính New York (NYDFS). Hệ thống chia sẻ hồ sơ giao dịch bất động sản gắn trực tiếp mã số tài liệu tăng tuần tự lên URL mà không kiểm tra quyền truy cập; bất kỳ ai có một đường link hợp lệ chỉ cần tăng hoặc giảm con số trên URL là xem được sao kê ngân hàng, hồ sơ thuế và giấy tờ tuỳ thân nhạy cảm của khách hàng khác.</li>
  <li><strong>Peloton (tháng 5/2021):</strong> nhà nghiên cứu bảo mật Jan Masters thuộc Pen Test Partners (đưa tin trên TechCrunch tháng 5/2021) phát hiện một API cho phép gọi <strong>mà không cần đăng nhập (không cần token xác thực)</strong> và vẫn trả dữ liệu hồ sơ theo mã người dùng — bao gồm cả những tài khoản đã đặt chế độ riêng tư. Khác với ví dụ LabFlow đã qua cổng đăng nhập của bài, vụ Peloton là <strong>thiếu cả xác thực lẫn phân quyền cấp đối tượng (BOLA)</strong>, cho thấy hậu quả nặng nề khi bỏ trống đồng thời cả hai tầng bảo vệ.</li>
</ul>

<div class="note-ct"><strong>Sự cố bảo mật THẬT của một dự án sinh viên (phát hiện khi làm lab cục bộ, chưa thấy khai thác trên production):</strong> ngày <strong>14/11/2026</strong>, trong quá trình dựng lab Object Storage cho một hệ thống backend sinh viên đang chạy thật, một lỗ hổng IDOR không dùng số nguyên đã bị phát hiện tại tuyến hoàn tất tải video (<code>/files/upload/presign-r2/complete</code>). Giải thích nhanh trước khi học sâu ở Bài 6.2: <strong>presigned URL (URL ký sẵn)</strong> là một đường link tạm có chữ ký cho phép trình duyệt tải tệp nặng thẳng lên kho lưu trữ đối tượng (như Cloudflare R2 hay AWS S3), sau đó client gọi tuyến <code>complete</code> kèm <code>key</code> (đường dẫn tệp) để backend ghi nhận. Ở sự cố này, tuyến <code>complete</code> nhận chuỗi <code>key</code> video từ client và chỉ kiểm tra định dạng bằng regex (<code>^video/...</code>), quên đối chiếu xem <code>key</code> đó có thuộc về người đang gọi hay không. Chỉ vì một chỗ hở đó, người A có thể gửi <code>key</code> video của người B để tạo bản ghi hàng chờ đứng tên mình — rồi khi tác vụ dọn rác định kỳ chạy nền (<code>cron.service.ts</code>) xoá hàng hết hạn theo <code>key</code> mà cũng không kiểm chủ sở hữu, nó có thể <strong>xoá luôn tệp video của người B</strong>! Bản vá đã bổ sung hàm <code>keyBelongsToUser</code> (trả <code>403 KEY_NOT_OWNED</code>) ngay tại tuyến <code>complete</code> và kiểm lại chủ sở hữu ngay trong tác vụ dọn dẹp. <strong>Bài học đắt giá:</strong> mọi tuyến API và tác vụ chạy nền nhận chuỗi <code>key</code> tệp từ client đều phải kiểm tra chủ sở hữu <em>trước khi ghi hàng chờ hoặc xoá tệp</em> (xem thêm khoá <a href="/courses/object-storage">Object Storage</a>).</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">3.1</span><div class="lz-nbody"><div class="lz-ntitle">IDOR / BOLA (bài này)</div><div class="lz-nsub">Kiểm quyền sở hữu và tổ chức cho từng bản ghi trên mọi ID, khoá tệp, query, mảng bulk và tác vụ nền.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3.2</span><div class="lz-nbody"><div class="lz-ntitle">Vai trò và phân quyền cấp chức năng (BFLA)</div><div class="lz-nsub">RBAC trên máy chủ — vì sao ẩn nút Admin trong React không bao giờ chặn được người gọi thẳng API (<a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3.3</span><div class="lz-nbody"><div class="lz-ntitle">Gán hàng loạt (Mass assignment / BOPLA)</div><div class="lz-nsub">Chặn kẻ xấu lén gửi thêm <code>ownerId</code>, <code>role</code> hay <code>tenantId</code> trong thân JSON (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3.4</span><div class="lz-nbody"><div class="lz-ntitle">Tự động test phân quyền</div><div class="lz-nsub">Xây ma trận vai trò × endpoint trong CI để mọi lỗi hở phân quyền làm đỏ build ngay lập tức (<a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Bài 3.4</a>).</div></div></div>
</div>

<h3>Viết test hồi quy tự động để IDOR không quay lại</h3>
<p>Các máy quét mã nguồn tĩnh (SAST) rất ít khi bắt được IDOR vì máy quét không hiểu luật nghiệp vụ của bạn — nó không thể tự đoán giảng viên có được xem lịch phòng của sinh viên hay không, hay cột <code>storage_key</code> gắn với ai. Tấm lưới an toàn đáng tin cậy nhất chính là bộ test hồi quy tự động chạy bằng hai tài khoản khác nhau (kèm hai tổ chức khác nhau). Chạy Demo 4 ngay bằng trình chạy test tích hợp sẵn <code>node --test</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-1-idor/04-test-hoi-quy-idor.mjs</span>
<span class="tok-comment">// Chạy: node --test chay/sec-3-1-idor/04-test-hoi-quy-idor.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

function createLabFlowApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE bookings (id INTEGER PRIMARY KEY, owner_id INTEGER, tenant_id INTEGER, room TEXT, purpose TEXT, access_code TEXT);' +
    'CREATE TABLE attachments (id INTEGER PRIMARY KEY, owner_id INTEGER, storage_key TEXT);'
  );
  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?, ?)').run(101, 1, 10, 'Lab-B301', 'Nhom An', 'PIN-4812');
  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?, ?)').run(102, 2, 10, 'Lab-B305', 'Nhom Binh', 'PIN-9940');
  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?, ?)').run(201, 9, 20, 'Lab-C101', 'CLB khac', 'PIN-7711');

  db.prepare('INSERT INTO attachments VALUES (?, ?, ?)').run(1, 1, 'uploads/user-1/an.pdf');
  db.prepare('INSERT INTO attachments VALUES (?, ?, ?)').run(2, 2, 'uploads/user-2/binh.pdf');

  function getBooking(actor, id) {
    const row = db
      .prepare('SELECT id, owner_id, room, purpose, access_code FROM bookings WHERE id = ? AND owner_id = ? AND tenant_id = ?')
      .get(id, actor.id, actor.tenantId);
    return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
  }

  function getTenantBookingAsAdmin(actor, id) {
    if (actor.role !== 'org_admin') return { status: 403, body: { error: 'ADMIN_ONLY' } };
    const row = db
      .prepare('SELECT id, owner_id, tenant_id, room, purpose FROM bookings WHERE id = ? AND tenant_id = ?')
      .get(id, actor.tenantId);
    return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
  }

  function deleteAttachment(actor, storageKey) {
    const prefix = 'uploads/user-' + actor.id + '/';
    if (!storageKey.startsWith(prefix)) return { status: 403, body: { error: 'KEY_NOT_OWNED' } };
    const res = db
      .prepare('DELETE FROM attachments WHERE storage_key = ? AND owner_id = ?')
      .run(storageKey, actor.id);
    return res.changes ? { status: 200, body: { deleted: storageKey } } : { status: 404, body: { error: 'NOT_FOUND' } };
  }

  function bulkDeleteBookings(actor, ids) {
    if (!Array.isArray(ids) || ids.length === 0) return { status: 400, body: { error: 'EMPTY_IDS' } };
    const placeholders = ids.map(() =&gt; '?').join(', ');
    const res = db
      .prepare('DELETE FROM bookings WHERE owner_id = ? AND tenant_id = ? AND id IN (' + placeholders + ')')
      .run(actor.id, actor.tenantId, ...ids);
    return { status: 200, body: { deletedCount: res.changes } };
  }

  return { db, getBooking, getTenantBookingAsAdmin, deleteAttachment, bulkDeleteBookings };
}

const an = { id: 1, role: 'student', tenantId: 10 };
const binh = { id: 2, role: 'student', tenantId: 10 };
const adminA = { id: 7, role: 'org_admin', tenantId: 10 };

test('1. Chu so huu doc duoc lich cua chinh minh (200)', () =&gt; {
  const app = createLabFlowApp();
  const res = app.getBooking(an, 101);
  assert.equal(res.status, 200);
  assert.equal(res.body.access_code, 'PIN-4812');
});

test('2. Nguoi khac doc #101 bi chan 404 giong het ma #999 khong ton tai', () =&gt; {
  const app = createLabFlowApp();
  const resOther = app.getBooking(binh, 101);
  const resMissing = app.getBooking(binh, 999);
  assert.equal(resOther.status, 404);
  assert.deepEqual(resOther, resMissing);
});

test('3. Khong the xoa storageKey thuoc nguoi dung khac (403 KEY_NOT_OWNED)', () =&gt; {
  const app = createLabFlowApp();
  const res = app.deleteAttachment(an, 'uploads/user-2/binh.pdf');
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'KEY_NOT_OWNED');
  const stillThere = app.db.prepare('SELECT COUNT(*) AS c FROM attachments WHERE owner_id = 2').get();
  assert.equal(stillThere.c, 1);
});

test('4. Admin nhom A (tenant 10) bi chan khi doc ban ghi cua nhom B (tenant 20)', () =&gt; {
  const app = createLabFlowApp();
  assert.equal(app.getTenantBookingAsAdmin(adminA, 102).status, 200);
  assert.equal(app.getTenantBookingAsAdmin(adminA, 201).status, 404);
});

test('5. Bulk delete tron [101, 102] chi xoa ban ghi cua An, giu nguyen cua Binh', () =&gt; {
  const app = createLabFlowApp();
  const res = app.bulkDeleteBookings(an, [101, 102]);
  assert.equal(res.status, 200);
  assert.equal(res.body.deletedCount, 1);
  const binhRow = app.db.prepare('SELECT id FROM bookings WHERE id = 102').get();
  assert.ok(binhRow);
});</code></pre>

<div class="out">✔ 1. Chu so huu doc duoc lich cua chinh minh (200) (0.84075ms)
✔ 2. Nguoi khac doc #101 bi chan 404 giong het ma #999 khong ton tai (0.524042ms)
✔ 3. Khong the xoa storageKey thuoc nguoi dung khac (403 KEY_NOT_OWNED) (0.591041ms)
✔ 4. Admin nhom A (tenant 10) bi chan khi doc ban ghi cua nhom B (tenant 20) (0.283125ms)
✔ 5. Bulk delete tron [101, 102] chi xoa ban ghi cua An, giu nguyen cua Binh (0.256709ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.16475</div>

<h3>Ở công ty làm thế nào</h3>
<p>Ở các đội kỹ thuật chạy sản phẩm thật, IDOR được xếp vào <strong>lỗi chặn phát hành (release-blocker)</strong> vì chỉ cần thiếu một mệnh đề <code>AND owner_id = ?</code> ở một route duy nhất là lộ sạch cả bảng dữ liệu khách hàng. Bốn thói quen sau giữ nó không bao giờ lọt lên production:</p>
<ul>
  <li><strong>Checklist review PR bắt buộc cho mọi route nhận ID hoặc key:</strong> người review luôn hỏi 3 câu trên mỗi thay đổi — (1) <code>actorId</code> / <code>tenantId</code> có lấy duy nhất từ phiên đã xác thực hay không? (2) Truy vấn CSDL hoặc policy có kiểm chủ sở hữu trên <em>đủ mọi phương thức</em> (<code>GET</code>, <code>PATCH</code>, <code>DELETE</code>, xuất báo cáo, tải tệp, hoàn tất upload, webhook/cron)? (3) Các khoá ngoại nằm trong thân JSON (như <code>attachmentId</code>, <code>projectId</code>) có được kiểm chủ sở hữu luôn không?</li>
  <li><strong>Ghim phạm vi ngay ở tầng Repository và dùng thư viện Policy:</strong> thay vì để hàm trần <code>findById(id)</code> dùng tràn lan, đội ngũ tạo sẵn các hàm có ngữ cảnh (<code>findByIdForUser(id, actor)</code>, Prisma client extension, hoặc PostgreSQL Row-Level Security) và gom quy tắc phức tạp về một thư viện chính sách (như CASL cho TypeScript hay <code>@PreAuthorize</code> của Spring Security).</li>
  <li><strong>Test hai tài khoản trên CI, không ỷ lại SAST/WAF:</strong> vì Semgrep, CodeQL hay WAF đều không tự biết quy tắc sở hữu nghiệp vụ của bạn (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>), mỗi endpoint mới bắt buộc kèm ít nhất một test phủ định chứng minh Tài khoản B không đọc/sửa/xoá được bản ghi của Tài khoản A.</li>
  <li><strong>Theo dõi đột biến mã <code>403</code>/<code>404</code> ở các tuyến theo ID:</strong> ghi log mã người gọi + mã tài nguyên bị từ chối (tuyệt đối không ghi token/mật khẩu) để phát hiện sớm hành vi viết script dò quét dữ liệu (<a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a>).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Cách phòng thủ</th>
      <th>Đánh giá</th>
      <th>Vì sao</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Truy vấn ghim chủ (<code>WHERE id = ? AND owner_id = ?</code> / <code>tenant_id = ?</code>) + lớp Policy tập trung</strong></td>
      <td><strong>Vá tận gốc</strong></td>
      <td>Áp phân quyền từng bản ghi một cách nguyên tử ngay ở máy chủ dựa trên danh tính từ phiên đăng nhập.</td>
    </tr>
    <tr>
      <td><strong>PostgreSQL Row-Level Security (RLS) cho bảng đa khách hàng</strong></td>
      <td><strong>Lớp phòng thủ chiều sâu rất mạnh</strong></td>
      <td>Dù một service nào đó lỡ quên <code>AND tenant_id = ?</code>, chính PostgreSQL vẫn chặn không trả dòng của tổ chức khác.</td>
    </tr>
    <tr>
      <td><strong>Chỉ đổi ID số tự tăng sang UUIDv4, Hashids hoặc Base64</strong></td>
      <td><strong>Chưa đủ</strong></td>
      <td>Base64 giải mã trong một giây; UUID cản đoán tuần tự nhưng vẫn lọt qua log, URL, API khác — không thay được kiểm quyền.</td>
    </tr>
    <tr>
      <td><strong>Chỉ ẩn nút Sửa/Xoá hoặc giấu link trên giao diện React / Next.js</strong></td>
      <td><strong>Chưa đủ</strong></td>
      <td>Kẻ xấu bỏ qua giao diện và gọi thẳng API bằng <code>curl</code>, DevTools hay Burp Suite (<a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a>).</td>
    </tr>
    <tr>
      <td><strong>Chuyển ID từ URL vào thân JSON <code>POST</code> hoặc header riêng</strong></td>
      <td><strong>Chưa đủ</strong></td>
      <td>Sửa <code>{"bookingId": 102}</code> trong thân JSON cũng chỉ tốn đúng hai giây y hệt sửa trên thanh địa chỉ URL.</td>
    </tr>
    <tr>
      <td><strong>Chỉ kiểm quyền ở trang xem chi tiết <code>GET</code>, quên <code>PATCH</code>/<code>DELETE</code>/<code>export</code>/<code>cron</code></strong></td>
      <td><strong>Chưa đủ — lỗi cực hay gặp</strong></td>
      <td>Kẻ xấu gọi thẳng tuyến sửa, xoá, tải hoá đơn hay hoàn tất upload mà không cần mở màn hình chi tiết.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chặn chặt màn hình xem chi tiết <code>GET</code> nhưng bỏ quên các API hành động phía sau.</strong> Rất nhiều đồ án sinh viên kiểm tra <code>ownerId</code> cực kỳ cẩn thận ở <code>GET /api/orders/:id</code>, rồi để trống ở <code>POST /api/orders/:id/cancel</code>, <code>GET /api/orders/:id/invoice.pdf</code>, hoặc <code>DELETE /api/attachments</code> vì nghĩ "không vào được trang chi tiết thì lấy đâu ra nút bấm". Kẻ xấu không bấm nút trên web của bạn — họ gửi HTTP request trực tiếp tới các tuyến phụ đó. Hãy rà soát <em>toàn bộ</em> bảng router, không chỉ riêng màn hình chính.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"IDOR và BOLA có phải hai lỗ hổng khác nhau không? Vì sao lỗi này đứng số 1 ở cả OWASP Top 10 lẫn OWASP API Security Top 10?"</strong><br>
  <em>Cách trả lời ngắn:</em> cả hai cùng chỉ một lỗi gốc — không kiểm tra người dùng đã đăng nhập có quyền truy cập/chỉnh sửa đúng đối tượng được tham chiếu bởi mã định danh từ client hay không (CWE-639). <strong>IDOR</strong> là tên gọi truyền thống trong web; <strong>BOLA</strong> (API1:2023) là tên hiện đại của OWASP API Security nhấn mạnh bản chất lỗi nằm ở <em>phân quyền</em> chứ không phải chuyện lộ ID. Nó đứng số 1 (trong nhóm A01:2025 Broken Access Control) vì gần như mọi API đều nhận ID bản ghi, luật sở hữu mỗi nghiệp vụ mỗi khác, và cả framework lẫn WAF đều không tự đoán hộ được.</li>
  <li><strong>"Hệ thống mình đã đổi toàn bộ khoá chính từ số nguyên tự tăng sang UUIDv4 rồi. Vậy có cần kiểm <code>ownerId</code> ở từng API nữa không?"</strong><br>
  <em>Cách trả lời ngắn:</em> bắt buộc vẫn phải kiểm 100%. UUIDv4 rất tốt với vai trò lớp phòng thủ phụ chống dò quét tuần tự (<code>101 → 102</code>), nhưng UUID không phải bí mật. Nó dễ lọt ra qua link chia sẻ, lịch sử trình duyệt, header <code>Referer</code>, log truy cập, email hoặc các API liên quan. Không kiểm quyền ở máy chủ thì lộ một UUID là mất trọn dữ liệu bản ghi đó.</li>
  <li><strong>"Khi User A cố tình đọc bản ghi riêng tư của User B, máy chủ nên trả mã HTTP 403 hay 404? Khi nào dùng mã nào?"</strong><br>
  <em>Cách trả lời ngắn:</em> với tài nguyên riêng tư thuộc từng cá nhân (đơn hàng, lịch đặt phòng, tin nhắn riêng), nên trả <strong>404 Not Found</strong> để kẻ xấu không phân biệt được "mã không tồn tại" với "mã của người khác" (tránh máy báo tồn tại — Existence Oracle). Khi sự tồn tại của tài nguyên vốn đã công khai/chia sẻ trong cùng nhóm làm việc và người gọi chỉ thiếu quyền thao tác (ví dụ thành viên bấm xoá bảng chung của nhóm), trả <strong>403 Forbidden</strong> sẽ rõ nghĩa hơn cho cả người dùng lẫn hệ thống log cảnh báo.</li>
  <li><strong>"Kể một biến thể IDOR khó phát hiện hơn kiểu đổi <code>/users/1</code> thành <code>/users/2</code>, và cách bạn chặn nó khi review code?"</strong><br>
  <em>Cách trả lời ngắn:</em> có thể kể <strong>Cross-tenant IDOR</strong> (kiểm <code>role === 'admin'</code> nhưng quên <code>AND tenant_id = ?</code>), <strong>Bulk endpoint IDOR</strong> (chỉ kiểm phần tử đầu mảng), <strong>Nested foreign-key IDOR</strong> (đính kèm <code>attachmentId</code> của người khác vào bài của mình), hoặc <strong>luồng object storage / cron</strong> không kiểm chủ của <code>storageKey</code>. Chặn triệt để bằng cách viết integration test hai tài khoản (và hai tenant) trong CI cùng checklist PR soi đủ mọi phương thức lẫn tác vụ chạy nền.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Tạo thư mục <code>idor-lab</code> trên máy bạn, chép ba tệp <code>01-idor-lo-hong.mjs</code>, <code>02-va-kiem-quyen-ban-ghi.mjs</code> và <code>03-idor-nang-cao-multi-tenant-va-bulk.mjs</code> từ <code>chay/sec-3-1-idor/</code> rồi chạy cả ba bằng lệnh <code>node</code>. Đối chiếu các phản hồi <code>200 OK</code> bị lộ ở Demo 1 với phản hồi <code>404</code> / <code>403 KEY_NOT_OWNED</code> đồng nhất ở Demo 2.</li>
  <li>Chép <code>04-test-hoi-quy-idor.mjs</code> vào <code>idor-lab</code> và chạy <code>node --test 04-test-hoi-quy-idor.mjs</code> để thấy cả 5 bài test gốc đều xanh.</li>
  <li>Trong <code>04-test-hoi-quy-idor.mjs</code>, bổ sung một hàm mới <code>updateBookingPurpose(actor, id, purpose)</code> vào bên trong <code>createLabFlowApp()</code> dùng câu SQL nguyên tử <code>UPDATE bookings SET purpose = ? WHERE id = ? AND owner_id = ? AND tenant_id = ?</code>, trả về <code>{ status: 404, body: { error: 'NOT_FOUND' } }</code> khi <code>changes === 0</code>.</li>
  <li>Viết thêm bài test thứ 6 trong <code>04-test-hoi-quy-idor.mjs</code> kiểm chứng: <code>an</code> sửa được lịch <code>101</code> (<code>status === 200</code>), còn <code>binh</code> thử sửa lịch <code>101</code> nhận <code>status === 404</code> và cột <code>purpose</code> của lịch <code>101</code> trong SQLite vẫn giữ nguyên.</li>
  <li>Chạy lại <code>node --test 04-test-hoi-quy-idor.mjs</code> để xác nhận cả 6 bài test đều chạy xanh.</li>
</ol>
<p><strong>Đạt khi:</strong> lệnh <code>node --test 04-test-hoi-quy-idor.mjs</code> in ra <code>tests 6</code>, <code>pass 6</code>, <code>fail 0</code>, và bạn giải thích được trong một câu vì sao <code>UPDATE ... WHERE id = ? AND owner_id = ?</code> an toàn hơn việc kiểm chủ ở một câu <code>SELECT</code> rồi <code>UPDATE</code> theo <code>id</code> trần ở câu sau.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">IDOR (Insecure Direct Object Reference — tham chiếu đối tượng trực tiếp không an toàn)</span><span class="v">Lỗ hổng phân quyền khi ứng dụng nhận mã đối tượng trực tiếp từ client (ID, tên tệp, storage key) và trả về/sửa đổi mà không kiểm tra quyền truy cập của người gọi.</span></div>
  <div class="kv"><span class="k">BOLA (Broken Object Level Authorization — hỏng phân quyền cấp đối tượng, API1:2023)</span><span class="v">Tên gọi chính thức đứng số 1 trong OWASP API Security Top 10 cho IDOR, nhấn mạnh gốc rễ là thiếu kiểm quyền theo từng bản ghi ở API.</span></div>
  <div class="kv"><span class="k">Authentication (Xác thực — AuthN) vs. Authorization (Phân quyền — AuthZ)</span><span class="v">AuthN xác minh bạn là ai (đăng nhập); AuthZ xác minh sau khi đăng nhập bạn được phép làm gì và chạm vào những bản ghi nào.</span></div>
  <div class="kv"><span class="k">Horizontal vs. Vertical Privilege Escalation (Leo thang đặc quyền ngang và dọc)</span><span class="v">Leo thang ngang là truy cập dữ liệu người dùng khác cùng cấp quyền; leo thang dọc là chạm tới dữ liệu hoặc chức năng của cấp quyền cao hơn như admin.</span></div>
  <div class="kv"><span class="k">Existence Oracle / Enumeration (Máy báo tồn tại / dò quét mã)</span><span class="v">Sự khác nhau trong phản hồi (như trả <code>403</code> cho ID của người khác và <code>404</code> cho ID không tồn tại) giúp kẻ xấu dò ra bản ghi nào đang có thật.</span></div>
  <div class="kv"><span class="k">Cross-tenant / Multi-tenant IDOR (IDOR xuyên tổ chức)</span><span class="v">Lỗi cho phép người dùng hoặc admin của Tổ chức A đọc/sửa dữ liệu Tổ chức B vì truy vấn quên ràng buộc <code>AND tenant_id = ?</code>.</span></div>
  <div class="kv"><span class="k">Row-Level Security (RLS — bảo mật cấp dòng)</span><span class="v">Cơ chế ngay trong hệ quản trị CSDL (như PostgreSQL) tự động giới hạn những dòng nào một truy vấn được phép đọc/ghi dựa trên ngữ cảnh phiên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đăng nhập chỉ chứng minh bạn là ai — không chứng minh bản ghi đó thuộc về bạn; bỏ quên kiểm quyền từng bản ghi chính là <strong>IDOR / BOLA</strong> (<strong>A01:2025 Broken Access Control</strong>, <strong>API1:2023</strong>, <strong>CWE-639</strong>).</li>
  <li>IDOR không chỉ xảy ra ở đường dẫn <code>GET</code>: nó ẩn trong <code>PATCH</code>, <code>DELETE</code>, tham số query (<code>?ownerId=</code>), thân JSON, chuỗi khoá lưu trữ tệp (<code>storageKey</code>), mảng xoá hàng loạt, tuyến admin đa khách hàng và cả cron chạy nền.</li>
  <li>Luôn lấy danh tính người gọi (<code>actor.id</code>, <code>tenantId</code>, <code>role</code>) từ phiên đã xác thực ở máy chủ và ghim điều kiện sở hữu nguyên tử ngay trong truy vấn (<code>WHERE id = ? AND owner_id = ?</code>) hoặc lớp Policy tập trung.</li>
  <li>Trả <code>404 Not Found</code> đồng nhất cho tài nguyên riêng tư để chống dò sự tồn tại; dùng UUIDv4 làm lớp phụ cản đoán tuần tự, tuyệt đối không coi UUID là bản vá thay cho kiểm quyền.</li>
  <li>Với Prisma (từ bản 5+), luôn truyền kèm <code>ownerId</code> và <code>tenantId</code> vào <code>where</code> (dù dùng <code>findUnique</code> hay <code>findFirst</code>), và ưu tiên <code>updateMany</code> / <code>deleteMany</code> để chạy một câu lệnh nguyên tử có trả <code>{ count }</code>; với Spring Boot, dùng truy vấn JPA có chủ (<code>findByIdAndOwnerId</code>, <code>@Transactional</code> <code>deleteByIdAndOwnerId</code>) để trả <code>404</code> đồng nhất, và nhớ <code>@PreAuthorize</code> trả <code>403</code> và cần <code>@EnableMethodSecurity</code>.</li>
  <li>Vì WAF và công cụ quét tĩnh hiếm khi hiểu luật sở hữu nghiệp vụ, bộ test hồi quy hai tài khoản (và hai tenant) chạy trên CI là tấm khiên đáng tin cậy nhất ngăn IDOR quay lại.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A01 Broken Access Control</span><span class="lc-sub">Danh sách chính thức OWASP Top 10:2025 giải thích vì sao Phân quyền hỏng tiếp tục giữ vị trí rủi ro bảo mật web số 1.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 — API1:2023 BOLA</span><span class="lc-sub">Tài liệu tham khảo chuẩn về Broken Object Level Authorization kèm kịch bản tấn công API thực tế và checklist phòng thủ.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Authorization Cheat Sheet</span><span class="lc-sub">Cẩm nang kỹ thuật về thiết kế phân quyền mặc định từ chối (deny-by-default), lớp policy tập trung và kiểm quyền từng đối tượng.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/access-control/idor" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy: IDOR &amp; Access Control</span><span class="lc-sub">Bộ bài thực hành tương tác miễn phí giúp luyện kỹ năng kiểm thử phân quyền hai tài khoản an toàn trong phòng thí nghiệm trình duyệt.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/639.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-639: Authorization Bypass Through User-Controlled Key</span><span class="lc-sub">Đặc tả chính thức của nhóm lỗi IDOR / BOLA kèm ví dụ đa ngôn ngữ và hướng dẫn phát hiện.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 3.2 — Vai trò và quyền hạn đứng vững</span><span class="lc-sub">Chuyển từ phân quyền từng bản ghi sang phân quyền theo vai trò (RBAC) và vì sao ẩn nút trên UI không bao giờ là bảo mật.</span></span>
</a>
<a class="link-card" href="/courses/authentication">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Authentication</span><span class="lc-sub">Nắm vững cơ chế phiên đăng nhập, JWT, OAuth và danh tính người dùng — nền tảng đứng ngay trước bước kiểm phân quyền.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.2 — Roles and permissions that hold|||3.2 — Vai trò và quyền hạn đứng vững",
      slug: "sec-3-2-vai-tro",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu bản chất BFLA (A01:2025 Broken Access Control, API5:2023, CWE-285/862), vì sao ẩn nút trên UI không phải là chặn, tự tay xây RBAC theo quyền nguyên tử mặc định từ chối, thu hồi vai trò cũ bằng role_version, kết hợp ABAC trên Node.js/Prisma và Spring Boot kèm test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.2 · Broken access control</span>
<h2>Hiding a button in the UI is UX — only the server decides who may act</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>, you fixed <strong>IDOR / BOLA</strong> so one student cannot open another student's booking record. Yet even with rock-solid per-record ownership checks, your application still collapses if a regular student can call an administrator's endpoint to delete a lab room, approve their own request, or export every user's email. That failure is <strong>BFLA</strong> — <em>Broken Function Level Authorization</em> — ranked <strong>API5:2023</strong> in the OWASP API Security Top 10, grouped under <strong>A01:2025 Broken Access Control</strong> (formerly <strong>A01:2021</strong>), and catalogued as <strong>CWE-285</strong> (Improper Authorization) and <strong>CWE-862</strong> (Missing Authorization). In this lesson you will see why client-side role checks never hold, exploit four function-level flaws locally, build a <strong>deny-by-default</strong> permission-based <strong>RBAC</strong> architecture, handle instant role revocation with <code>role_version</code> and <strong>ABAC</strong>, compare Express/Prisma with Spring Boot, and lock every rule with automated tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every attack script in this lesson runs strictly inside your own local Node.js process on synthetic LabFlow data (or a local server bound to <code>127.0.0.1</code>). Never probe hidden <code>/admin</code> routes, replay forged headers, or test privilege escalation on your university portal, an employer's staging server, or any live system without explicit written permission.</div>

<h3>What BFLA is — and why hiding a button in the UI is never security</h3>
<p>Picture a movie theater. On the corridor leading to the projection booth hangs a polite cardboard sign: <em>"Staff Only."</em> Ordinary moviegoers read the sign, respect it, and walk back to their seats. Now imagine the wooden door behind that sign has <strong>no lock</strong> and no security guard. Anyone who ignores the sign simply turns the handle, walks inside, and shuts off the projector. In a web application, hiding the <em>"Delete Lab Room"</em> button in React when <code>user.role !== 'admin'</code> is that cardboard sign. It keeps the screen tidy for honest users — which is great <strong>UX (User Experience)</strong> — but it does <strong>zero</strong> security work. The browser runs on the user's own laptop. Anyone can open DevTools, read your compiled JavaScript bundle, edit <code>localStorage</code>, or skip the browser altogether and fire a raw <code>curl</code> request straight at <code>DELETE /api/admin/rooms/1</code>.</p>

<p>In <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>, you saw <strong>horizontal privilege escalation</strong> (student An reading student Binh's booking). Here we focus on <strong>vertical privilege escalation</strong>: a lower-privileged account (such as a <code>student</code> or guest) invoking a function reserved for a higher role (<code>lecturer</code> or <code>admin</code>). Keep the three authorization ideas cleanly separated:</p>

<table>
  <thead>
    <tr>
      <th>Layer</th>
      <th>What it actually does</th>
      <th>Can an attacker bypass it?</th>
      <th>Role in your architecture</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>UI visibility (React / Next.js / iOS)</strong></td>
      <td>Hides admin tabs, disables buttons, redirects client routes when <code>user.role === 'student'</code>.</td>
      <td><strong>Yes, trivially.</strong> One <code>curl</code> command or DevTools edit bypasses every UI check in seconds.</td>
      <td>UX polish only — never a security boundary.</td>
    </tr>
    <tr>
      <td><strong>Function-Level Authorization (BFLA / RBAC)</strong></td>
      <td>Server verifies whether the caller's verified role/permissions allow invoking <em>this action or endpoint</em>.</td>
      <td><strong>No</strong>, when enforced on the server from fresh DB/session state with deny-by-default rules.</td>
      <td><strong>This lesson (3.2)</strong> — stops vertical privilege escalation.</td>
    </tr>
    <tr>
      <td><strong>Object-Level Authorization (BOLA / IDOR)</strong></td>
      <td>Server verifies whether the caller may touch <em>this specific row or file</em> (e.g., booking <code>#101</code>).</td>
      <td><strong>No</strong>, when ownership/tenant filters are anchored in queries and policies.</td>
      <td><a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a> — stops horizontal access across records.</td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-2-vai-tro-a1.webp" alt="Comparison between hiding an admin button only in the browser UI — which an attacker easily bypasses by calling the server directly — versus enforcing a server-side authorization shield directly in front of the API."></p>
<p><em>Above:</em> top band shows the classic student-project mistake — the admin action is merely concealed behind a frontend curtain, so an attacker walks straight past the browser and hits the unprotected server back door. Bottom band places the authorization shield directly at the server API entrance, stopping forged or unauthorized calls regardless of what client sent them.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Discover hidden routes</span><span class="lz-d">Even if the UI hides admin menus, route strings like <code>/api/admin/rooms</code> ship inside minified React/Next.js JS bundles, OpenAPI docs, or predictable REST conventions.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Log in as a normal user</span><span class="lz-d">The attacker signs up normally as a <code>student</code> and obtains a completely valid Bearer token or session cookie that passes <code>authenticate</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Bypass UI &amp; call API directly</span><span class="lz-d">Using <code>curl</code>, Postman, or a 5-line Node script, the attacker sends <code>DELETE /api/admin/rooms/1</code> or adds a forged header like <code>X-User-Role: lecturer</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Backend executes without checking</span><span class="lz-d">Because the route checked login only — or trusted client input, or forgot a secondary HTTP verb — the server returns <code>200 OK</code> and mutates privileged data.</span></div>
</div>

<p><strong>What if a teammate argues: "Nobody knows our secret route <code>/api/internal/export-all-users</code> because we never link it in the UI"?</strong> That assumption is called <strong>Security through Obscurity</strong>, and it breaks fast in real projects. Frontend bundlers often include shared API client files in chunks downloaded by every visitor; browser extensions and corporate proxies log URLs; Git commit history or old Swagger files expose route names; and automated wordlists guess common paths like <code>/api/admin/users</code>, <code>/api/v1/export</code>, and <code>/api/audit-logs</code> in seconds. A route is safe only when the server explicitly rejects unauthorized callers — even if the attacker has read your entire source code.</p>

<h3>See it with your own eyes: clean UI, four broken backend endpoints</h3>
<p>Let us run a self-contained LabFlow demo in Node.js with built-in <code>node:sqlite</code> (available without flags in Node.js ≥ 22.13, where an <code>ExperimentalWarning</code> is normal; Node 22.5–22.12 needs <code>--experimental-sqlite</code>). We simulate the HTTP request/response pipeline in-process so you can run it identically on macOS, Windows, or CI with zero port conflicts. Watch what happens: the React helper hides every admin button from student <code>an</code>, yet <code>an</code> calls the backend directly and breaks four separate function-level endpoints:</p>
<ul>
  <li><strong>Flaw #1 (UI hidden, backend forgot role check):</strong> <code>DELETE /api/admin/rooms/1</code> checks authentication only, letting a student delete <code>Lab-B301</code>.</li>
  <li><strong>Flaw #2 (Trusting client-supplied role):</strong> <code>POST /api/bookings/101/approve</code> checks <code>req.headers['x-user-role']</code>, so <code>an</code> sends a spoofed header and self-approves his own booking.</li>
  <li><strong>Flaw #3 (Locked main route, forgot sibling endpoint):</strong> <code>GET /api/admin/users</code> is protected, but <code>POST /api/admin/users/export</code> was missed — leaking every user's email.</li>
  <li><strong>Flaw #4 (Default-allow router):</strong> <code>GET /api/admin/audit-logs</code> is a newly added route that nobody remembered to add to <code>PROTECTED_ROUTES</code>, so the router lets everyone through by default.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-3-2-vai-tro/01-an-nut-ui-khong-chan.mjs</span>
<span class="tok-comment">// Run locally: node chay/sec-3-2-vai-tro/01-an-nut-ui-khong-chan.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, email TEXT);' +
  'CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT, capacity INTEGER);' +
  'CREATE TABLE bookings (id INTEGER PRIMARY KEY, room_id INTEGER, owner_id INTEGER, status TEXT);' +
  'CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, message TEXT);'
);

db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(1, 'an', 'student', 'an.sv@fpt.edu.vn');
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(2, 'co_lan', 'lecturer', 'lan.gv@fpt.edu.vn');
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(3, 'admin_huy', 'admin', 'huy.admin@fpt.edu.vn');

db.prepare('INSERT INTO rooms VALUES (?, ?, ?)').run(1, 'Lab-B301', 40);
db.prepare('INSERT INTO rooms VALUES (?, ?, ?)').run(2, 'Lab-B305', 30);

db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?)').run(101, 1, 1, 'PENDING');
db.prepare('INSERT INTO audit_logs VALUES (?, ?)').run(1, 'admin_huy rotated API key at 09:00');

<span class="tok-comment">// Valid login sessions (AuthN is 100% genuine — no forged tokens)</span>
const sessions = {
  'Bearer token-an': { id: 1, username: 'an', role: 'student' },
  'Bearer token-colan': { id: 2, username: 'co_lan', role: 'lecturer' },
  'Bearer token-admin': { id: 3, username: 'admin_huy', role: 'admin' },
};

<span class="tok-comment">// 1) Simulated React UI: HIDES all lecturer/admin buttons for students</span>
function renderVisibleButtonsOnUI(user) {
  const buttons = ['Xem lich cua toi', 'Dat phong moi'];
  if (user.role === 'lecturer' || user.role === 'admin') {
    buttons.push('Duyet lich dat phong');
  }
  if (user.role === 'admin') {
    buttons.push('Xoa phong lab', 'Xuat danh sach email', 'Xem nhat ky he thong');
  }
  return buttons;
}

<span class="tok-comment">// 2) Simulated backend with 4 classic BFLA vulnerabilities</span>
const PROTECTED_ROUTES = {
  'GET /api/admin/users': ['admin'],
  <span class="tok-comment">// Forgot to list POST /api/admin/users/export and GET /api/admin/audit-logs -&gt; default-allow!</span>
};

function handleRequestVulnerable(req) {
  const user = sessions[req.headers.authorization];
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  <span class="tok-comment">// Default-allow bug: unlisted routes pass straight through</span>
  const routeKey = &#96;&#36;{req.method} &#36;{req.path}&#96;;
  const allowedRoles = PROTECTED_ROUTES[routeKey];
  if (allowedRoles &amp;&amp; !allowedRoles.includes(user.role)) {
    return { status: 403, body: { error: 'FORBIDDEN' } };
  }

  <span class="tok-comment">// Flaw 1: UI hid Delete button, but API forgot role === 'admin'</span>
  if (req.method === 'DELETE' &amp;&amp; req.path === '/api/admin/rooms/1') {
    db.prepare('DELETE FROM rooms WHERE id = ?').run(1);
    return { status: 200, body: { deletedRoomId: 1, by: user.username } };
  }

  <span class="tok-comment">// Flaw 2: Trusts X-User-Role header sent by client instead of server state</span>
  if (req.method === 'POST' &amp;&amp; req.path === '/api/bookings/101/approve') {
    const claimedRole = req.headers['x-user-role'];
    if (claimedRole !== 'lecturer' &amp;&amp; claimedRole !== 'admin') {
      return { status: 403, body: { error: 'LECTURER_ONLY' } };
    }
    db.prepare("UPDATE bookings SET status = 'APPROVED' WHERE id = ?").run(101);
    return { status: 200, body: { bookingId: 101, status: 'APPROVED', approvedBy: user.username } };
  }

  <span class="tok-comment">// Flaw 3: Guarded GET /api/admin/users but missed sibling POST /export</span>
  if (req.method === 'POST' &amp;&amp; req.path === '/api/admin/users/export') {
    const rows = db.prepare('SELECT username, role, email FROM users').all();
    return { status: 200, body: { count: rows.length, users: rows } };
  }

  <span class="tok-comment">// Flaw 4: New route omitted from PROTECTED_ROUTES -&gt; slips through</span>
  if (req.method === 'GET' &amp;&amp; req.path === '/api/admin/audit-logs') {
    const logs = db.prepare('SELECT * FROM audit_logs').all();
    return { status: 200, body: { logs } };
  }

  return { status: 404, body: { error: 'NOT_FOUND' } };
}

const an = sessions['Bearer token-an'];
console.log('=== Giao dien React hien thi cho sinh vien "an" ===');
console.log('Cac nut hien tren man hinh:', renderVisibleButtonsOnUI(an));

console.log('&#92;n=== Sinh vien "an" bo qua UI, goi thang 4 API bang script/curl ===');
const r1 = handleRequestVulnerable({
  method: 'DELETE',
  path: '/api/admin/rooms/1',
  headers: { authorization: 'Bearer token-an' },
});
console.log('[1] DELETE /api/admin/rooms/1 (quen kiem role):', r1.status, JSON.stringify(r1.body));

const r2 = handleRequestVulnerable({
  method: 'POST',
  path: '/api/bookings/101/approve',
  headers: { authorization: 'Bearer token-an', 'x-user-role': 'lecturer' },
});
console.log('[2] POST /api/bookings/101/approve (gia header x-user-role):', r2.status, JSON.stringify(r2.body));

const r3 = handleRequestVulnerable({
  method: 'POST',
  path: '/api/admin/users/export',
  headers: { authorization: 'Bearer token-an' },
});
console.log('[3] POST /api/admin/users/export (quen khoa tuyen phu):', r3.status, JSON.stringify(r3.body));

const r4 = handleRequestVulnerable({
  method: 'GET',
  path: '/api/admin/audit-logs',
  headers: { authorization: 'Bearer token-an' },
});
console.log('[4] GET /api/admin/audit-logs (lot qua vi default-allow):', r4.status, JSON.stringify(r4.body));

console.log('&#92;n=== Hau qua trong CSDL sau khi sinh vien "an" goi thang API ===');
console.log('Phong lab con lai:', JSON.stringify(db.prepare('SELECT * FROM rooms').all()));
console.log('Trang thai lich #101:', JSON.stringify(db.prepare('SELECT * FROM bookings WHERE id = 101').get()));</code></pre>

<div class="out">=== Giao dien React hien thi cho sinh vien "an" ===
Cac nut hien tren man hinh: [ 'Xem lich cua toi', 'Dat phong moi' ]

=== Sinh vien "an" bo qua UI, goi thang 4 API bang script/curl ===
[1] DELETE /api/admin/rooms/1 (quen kiem role): 200 {"deletedRoomId":1,"by":"an"}
[2] POST /api/bookings/101/approve (gia header x-user-role): 200 {"bookingId":101,"status":"APPROVED","approvedBy":"an"}
[3] POST /api/admin/users/export (quen khoa tuyen phu): 200 {"count":3,"users":[{"username":"an","role":"student","email":"an.sv@fpt.edu.vn"},{"username":"co_lan","role":"lecturer","email":"lan.gv@fpt.edu.vn"},{"username":"admin_huy","role":"admin","email":"huy.admin@fpt.edu.vn"}]}
[4] GET /api/admin/audit-logs (lot qua vi default-allow): 200 {"logs":[{"id":1,"message":"admin_huy rotated API key at 09:00"}]}

=== Hau qua trong CSDL sau khi sinh vien "an" goi thang API ===
Phong lab con lai: [{"id":2,"name":"Lab-B305","capacity":30}]
Trang thai lich #101: {"id":101,"room_id":1,"owner_id":1,"status":"APPROVED"}</div>

<p>Read that output carefully. On the React screen, student <code>an</code> saw only two harmless buttons — not a single admin control appeared. Yet in four direct requests, <code>an</code> wiped <code>Lab-B301</code> from SQLite, approved his own booking, dumped all user emails, and read the system audit log. Note there is a fifth way attackers escalate roles — sneaking <code>"role": "admin"</code> into a profile update payload like <code>PATCH /api/me</code> — which we dissect separately as <strong>Mass Assignment</strong> in <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>.</p>

<h3>Designing RBAC that holds: separate roles from permissions and deny by default</h3>
<p>To make function-level authorization survive real product growth, you need three design pillars working together: <strong>Permission-based RBAC</strong>, <strong>Deny-by-default (fail-closed)</strong> routing, and a <strong>server-side Single Source of Truth</strong>.</p>

<p><strong>Everyday analogy — job title vs. individual door keys:</strong> imagine a university building where every door lock had a handwritten list of job titles taped to it: <em>"Dean, Vice Dean, Lecturer."</em> Six months later, the school hires <strong>Teaching Assistants (TA)</strong> who should open lab rooms and approve bookings, but never delete rooms. If you hardcoded <code>if (user.role === 'lecturer' || user.role === 'admin')</code> across 40 controllers, you must hunt down all 40 files — and missing even one breaks a feature or creates a security hole. Instead, give each door a single lock name — a <strong>Permission</strong> such as <code>booking:approve</code> or <code>room:delete</code> — and keep ONE central key-cabinet table (<code>ROLE_PERMISSIONS</code>) that lists which keys each <strong>Role</strong> receives. Adding the <code>ta</code> role then takes <strong>one single line</strong> in the central table, and zero changes in your route handlers.</p>

<div class="callout ok"><strong>Quick JavaScript syntax note for Demos 2–4:</strong> we use five built-in JavaScript/Node.js primitives that appear constantly in production backends:<br>
1) <code>new Set(['a', 'b'])</code> stores unique values with fast membership checks via <code>set.has('a')</code>.<br>
2) <code>Object.freeze({ ... })</code> locks the top-level object so accidental code elsewhere cannot add or overwrite role mappings at runtime.<br>
3) <code>new Map()</code> acts as a clean key-value lookup table (<code>routes.set(key, val)</code> and <code>routes.get(key)</code>) without inheriting unexpected keys from <code>Object.prototype</code>.<br>
4) <code>Buffer</code>, <code>base64url</code>, and <code>HMAC</code> (used in Demos 3–4): <code>Buffer</code> holds raw byte sequences; <code>base64url</code> is <strong>URL-safe encoding only (not encryption!)</strong> — anyone can decode the payload back into readable JSON; while <code>HMAC</code> (<code>crypto.createHmac('sha256', SECRET)</code>) computes a cryptographic signature using a server-side secret key so the server detects tampering.<br>
5) <code>node:test</code> and <code>node:assert/strict</code> (used in Demo 4): Node.js's built-in test runner and assertion helpers (<code>assert.equal(...)</code>) — zero third-party packages required.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Server AuthN &amp; Fresh State</span><span class="lz-v">Unless a route is explicitly marked <code>{ public: true }</code>, verify the token/session <em>first</em> (returning <code>401 UNAUTHENTICATED</code> for guests — never leaking whether a route is misconfigured) and load the user's current <code>role</code>, <code>enabled</code>, and <code>role_version</code> from server state. Ignore client headers like <code>X-User-Role</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Deny-by-default Policy Gate</span><span class="lz-v">Every non-public route MUST declare an explicit <code>{ permission: '...' }</code> policy. Missing policy ⇒ fail closed with a generic <code>403 FORBIDDEN</code> to the client (even for admins) while recording <code>POLICY_MISSING</code> in internal server logs.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Permission-based RBAC</span><span class="lz-v">Map <code>user.role</code> through the single central <code>ROLE_PERMISSIONS</code> table and check <code>perms.has(requiredPermission)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · ABAC &amp; Record Ownership</span><span class="lz-v">Inside the service/query, verify contextual attributes (same department/tenant) and record ownership (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>).</span></div>
</div>

<p>Now let us run Demo 2 and replay the exact same four attacks from Demo 1 against this hardened router. Notice two crucial details on the unconfigured <code>/api/admin/audit-logs</code> route: first, an unauthenticated guest receives <code>401 UNAUTHENTICATED</code> (never <code>403</code>, and never a hint that the policy is missing); second, once authenticated, even <code>admin_huy</code> gets a generic <code>403 FORBIDDEN</code> while the server writes <code>POLICY_MISSING</code> strictly to internal logs! And notice how easily the brand-new <code>ta_minh</code> role starts working without touching any route handler:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-3-2-vai-tro/02-rbac-permission-va-deny-by-default.mjs</span>
<span class="tok-comment">// Run locally: node chay/sec-3-2-vai-tro/02-rbac-permission-va-deny-by-default.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, email TEXT);' +
  'CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT, capacity INTEGER);' +
  'CREATE TABLE bookings (id INTEGER PRIMARY KEY, room_id INTEGER, owner_id INTEGER, status TEXT);' +
  'CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, message TEXT);'
);

db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(1, 'an', 'student', 'an.sv@fpt.edu.vn');
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(2, 'co_lan', 'lecturer', 'lan.gv@fpt.edu.vn');
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(3, 'admin_huy', 'admin', 'huy.admin@fpt.edu.vn');
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(4, 'ta_minh', 'ta', 'minh.ta@fpt.edu.vn');

db.prepare('INSERT INTO rooms VALUES (?, ?, ?)').run(1, 'Lab-B301', 40);
db.prepare('INSERT INTO rooms VALUES (?, ?, ?)').run(2, 'Lab-B305', 30);
db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?)').run(101, 1, 1, 'PENDING');
db.prepare('INSERT INTO audit_logs VALUES (?, ?)').run(1, 'admin_huy rotated API key at 09:00');

<span class="tok-comment">// Single source of truth: Role -&gt; granular Permissions</span>
<span class="tok-comment">// Adding role "ta" only touches this map — zero handler edits needed!</span>
const ROLE_PERMISSIONS = Object.freeze({
  student: new Set(['booking:read_own', 'booking:create']),
  ta: new Set(['booking:read_own', 'booking:create', 'booking:approve']),
  lecturer: new Set(['booking:read_own', 'booking:create', 'booking:approve']),
  admin: new Set([
    'booking:read_own',
    'booking:create',
    'booking:approve',
    'room:delete',
    'user:export',
    'audit:read',
  ]),
});

<span class="tok-comment">// Sessions hold only userId — role is always fetched fresh from DB on server</span>
const sessions = {
  'Bearer token-an': { userId: 1 },
  'Bearer token-colan': { userId: 2 },
  'Bearer token-admin': { userId: 3 },
  'Bearer token-taminh': { userId: 4 },
};

<span class="tok-comment">// Deny-by-default router: every route must declare an explicit policy</span>
const routes = new Map();

function registerRoute(method, path, policy, handler) {
  routes.set(&#96;&#36;{method} &#36;{path}&#96;, { policy, handler });
}

registerRoute('DELETE', '/api/admin/rooms/1', { permission: 'room:delete' }, (ctx) =&gt; {
  db.prepare('DELETE FROM rooms WHERE id = ?').run(1);
  return { status: 200, body: { deletedRoomId: 1, by: ctx.user.username } };
});

registerRoute('POST', '/api/bookings/101/approve', { permission: 'booking:approve' }, (ctx) =&gt; {
  db.prepare("UPDATE bookings SET status = 'APPROVED' WHERE id = ?").run(101);
  return { status: 200, body: { bookingId: 101, status: 'APPROVED', approvedBy: ctx.user.username } };
});

registerRoute('POST', '/api/admin/users/export', { permission: 'user:export' }, () =&gt; {
  const rows = db.prepare('SELECT username, role, email FROM users').all();
  return { status: 200, body: { count: rows.length } };
});

<span class="tok-comment">// Simulate a developer adding a new route and FORGETTING the policy -&gt; fail-closed!</span>
registerRoute('GET', '/api/admin/audit-logs', null, () =&gt; {
  const logs = db.prepare('SELECT * FROM audit_logs').all();
  return { status: 200, body: { logs } };
});

<span class="tok-comment">// Internal server log (never expose configuration details to clients)</span>
const internalLogs = [];

function handleRequestSecure(req) {
  const entry = routes.get(&#96;&#36;{req.method} &#36;{req.path}&#96;);
  if (!entry) return { status: 404, body: { error: 'NOT_FOUND' } };

  <span class="tok-comment">// Explicitly marked public route (e.g., /api/public/...)</span>
  if (entry.policy?.public === true) {
    return entry.handler({ user: null, req });
  }

  <span class="tok-comment">// Gate 1: Authenticate first + load fresh role from DB (ignore client headers)</span>
  const session = sessions[req.headers?.authorization];
  if (!session) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const user = db.prepare('SELECT id, username, role FROM users WHERE id = ?').get(session.userId);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  <span class="tok-comment">// Gate 2: Deny-by-default — missing policy fails closed with generic 403 and internal log</span>
  if (!entry.policy || !entry.policy.permission) {
    internalLogs.push(&#96;POLICY_MISSING &#36;{req.method} &#36;{req.path} (actor=&#36;{user.username})&#96;);
    return { status: 403, body: { error: 'FORBIDDEN' } };
  }

  <span class="tok-comment">// Gate 3: Check granular permission for this role</span>
  const perms = ROLE_PERMISSIONS[user.role] || new Set();
  if (!perms.has(entry.policy.permission)) {
    return { status: 403, body: { error: 'FORBIDDEN' } };
  }

  return entry.handler({ user, req });
}

console.log('=== Khach an danh &amp; sinh vien "an" thu lai cac don tan cong ===');
const cases = [
  ['[0] khach chua dang nhap -&gt; GET /api/admin/audit-logs (quen policy)', { method: 'GET', path: '/api/admin/audit-logs', headers: {} }],
  ['[1] an -&gt; DELETE /api/admin/rooms/1', { method: 'DELETE', path: '/api/admin/rooms/1', headers: { authorization: 'Bearer token-an' } }],
  ['[2] an (gia header) -&gt; POST /api/bookings/101/approve', { method: 'POST', path: '/api/bookings/101/approve', headers: { authorization: 'Bearer token-an', 'x-user-role': 'lecturer' } }],
  ['[3] an -&gt; POST /api/admin/users/export', { method: 'POST', path: '/api/admin/users/export', headers: { authorization: 'Bearer token-an' } }],
  ['[4] an -&gt; GET /api/admin/audit-logs (quen policy)', { method: 'GET', path: '/api/admin/audit-logs', headers: { authorization: 'Bearer token-an' } }],
  ['[5] admin_huy -&gt; GET /api/admin/audit-logs (quen policy)', { method: 'GET', path: '/api/admin/audit-logs', headers: { authorization: 'Bearer token-admin' } }],
];
for (const [label, req] of cases) {
  const res = handleRequestSecure(req);
  console.log(&#96;&#36;{label}:&#96;, res.status, JSON.stringify(res.body));
}

console.log('&#92;n=== Cac vai tro hop le goi dung quyen cua minh ===');
const okCases = [
  ['[6] ta_minh (vai tro moi) -&gt; POST /api/bookings/101/approve', { method: 'POST', path: '/api/bookings/101/approve', headers: { authorization: 'Bearer token-taminh' } }],
  ['[7] ta_minh -&gt; DELETE /api/admin/rooms/1 (vuot quyen)', { method: 'DELETE', path: '/api/admin/rooms/1', headers: { authorization: 'Bearer token-taminh' } }],
  ['[8] admin_huy -&gt; DELETE /api/admin/rooms/1', { method: 'DELETE', path: '/api/admin/rooms/1', headers: { authorization: 'Bearer token-admin' } }],
];
for (const [label, req] of okCases) {
  const res = handleRequestSecure(req);
  console.log(&#96;&#36;{label}:&#96;, res.status, JSON.stringify(res.body));
}

console.log('&#92;n=== Log noi bo tren may chu (chi dev/ops thay, khong tra ve client) ===');
for (const line of internalLogs) {
  console.log('[INTERNAL]', line);
}</code></pre>

<div class="out">=== Khach an danh &amp; sinh vien "an" thu lai cac don tan cong ===
[0] khach chua dang nhap -&gt; GET /api/admin/audit-logs (quen policy): 401 {"error":"UNAUTHENTICATED"}
[1] an -&gt; DELETE /api/admin/rooms/1: 403 {"error":"FORBIDDEN"}
[2] an (gia header) -&gt; POST /api/bookings/101/approve: 403 {"error":"FORBIDDEN"}
[3] an -&gt; POST /api/admin/users/export: 403 {"error":"FORBIDDEN"}
[4] an -&gt; GET /api/admin/audit-logs (quen policy): 403 {"error":"FORBIDDEN"}
[5] admin_huy -&gt; GET /api/admin/audit-logs (quen policy): 403 {"error":"FORBIDDEN"}

=== Cac vai tro hop le goi dung quyen cua minh ===
[6] ta_minh (vai tro moi) -&gt; POST /api/bookings/101/approve: 200 {"bookingId":101,"status":"APPROVED","approvedBy":"ta_minh"}
[7] ta_minh -&gt; DELETE /api/admin/rooms/1 (vuot quyen): 403 {"error":"FORBIDDEN"}
[8] admin_huy -&gt; DELETE /api/admin/rooms/1: 200 {"deletedRoomId":1,"by":"admin_huy"}

=== Log noi bo tren may chu (chi dev/ops thay, khong tra ve client) ===
[INTERNAL] POLICY_MISSING GET /api/admin/audit-logs (actor=an)
[INTERNAL] POLICY_MISSING GET /api/admin/audit-logs (actor=admin_huy)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I already put a role check in React Router or Next.js Middleware, so my API routes are safe."</strong> Two separate mistakes hide inside that sentence. First, React Router guards run inside the user's browser — skipping them takes one <code>curl</code> call. Second, even server-side routing middleware (like Next.js <code>middleware.ts</code> or an API gateway prefix rule) must <em>never</em> be your only line of defense: a path-matching mismatch, a direct internal route, or a framework bug (such as <strong>CVE-2025-29927</strong> in Next.js, covered below) can bypass the outer gate and hit your handler directly. Always enforce authentication and permission checks again right at the API handler or Data Access Layer.</p></div>

<h3>Where pure RBAC breaks down: stale role tokens and adding ABAC</h3>
<p>Once your team adopts permission-based RBAC, two tricky real-world problems show up almost immediately in production — and interviewers love asking about both:</p>

<p><strong>1. The Stale JWT / Revoked Role problem:</strong> suppose <code>cu_admin</code> is an administrator who logs in at 08:00 and receives a signed token (such as a JWT — covered in full in <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Lesson 4.3</a>) containing <code>{ sub: 1, role: "admin" }</code>. At 08:15, he leaves the team, so an HR admin demotes him to <code>student</code> in PostgreSQL. If your middleware verifies only the token's cryptographic signature and trusts <code>claims.role</code> inside the token, <code>cu_admin</code> keeps full admin power until the token expires — and if your refresh flow does not check revocation either, he can even mint fresh tokens for days! The clean fix is a <strong><code>role_version</code></strong> (or session version) integer column on the <code>users</code> table: include <code>rv</code> inside the token when signing, increment <code>role_version</code> whenever a user's role or password changes, and compare <code>claims.rv !== user.role_version</code> on protected requests and every token refresh. <strong>Keep the trade-off in mind:</strong> querying the database for <code>role_version</code> on every single request gives up JWT's pure <em>stateless</em> property (each request costs one DB or cache lookup). In production, teams balance latency and instant revocation by either caching <code>(userId → role_version, role)</code> in Redis with a short TTL and invalidating that key immediately when roles change, or keeping access tokens very short-lived (5–15 minutes) paired with a refresh token whose <code>/auth/refresh</code> endpoint enforces the <code>role_version</code> check strictly (and checking DB/Redis directly on high-risk admin routes).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Sign token (<code>rv = 1</code>)</span><span class="lz-d"><code>cu_admin</code> logs in as <code>admin</code>; the server signs an access token carrying <code>{ sub: 1, role: "admin", rv: 1 }</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Demote user (<code>rv: 1 → 2</code>)</span><span class="lz-d">An admin demotes <code>cu_admin</code> to <code>student</code> in the DB, bumps <code>role_version</code> from <code>1</code> to <code>2</code>, and invalidates any cached version entry.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Old request gets <code>401</code></span><span class="lz-d"><code>cu_admin</code> replays the old token (<code>rv = 1</code>); the server sees <code>1 !== 2</code> and rejects it immediately with <code>401 SESSION_REVOKED</code>.</span></div>
</div>

<p><strong>2. Role Explosion and contextual rules (RBAC → ABAC / ReBAC):</strong> imagine FPTU has two departments: Software Engineering (<code>SE</code>) and Artificial Intelligence (<code>AI</code>). Both <code>co_lan</code> (<code>SE</code>) and <code>thay_nam</code> (<code>AI</code>) hold the <code>lecturer</code> role and the <code>booking:approve</code> permission. Under pure RBAC, <code>thay_nam</code> can approve a lab room belonging to the <code>SE</code> department! If you try to solve this with pure RBAC, you end up inventing <code>lecturer_se</code>, <code>lecturer_ai</code>, <code>ta_se</code>, <code>ta_ai</code>, <code>lecturer_se_evening</code>… a nightmare called <strong>Role Explosion</strong>. The right move is to layer <strong>ABAC (Attribute-Based Access Control)</strong> on top of RBAC: RBAC checks <em>what action</em> the role can perform (<code>booking:approve</code>), while ABAC checks <em>attributes</em> of the actor, resource, and context (<code>actor.department === room.department</code>).</p>

<table>
  <thead>
    <tr>
      <th>Model</th>
      <th>How access is decided</th>
      <th>Best suited for</th>
      <th>Main limitation</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>RBAC</strong> (Role-Based)</td>
      <td><code>User → Role → Permissions</code></td>
      <td>Most web apps and admin panels (student, TA, lecturer, admin).</td>
      <td>Cannot express contextual/resource-specific rules without role explosion.</td>
    </tr>
    <tr>
      <td><strong>ABAC</strong> (Attribute-Based)</td>
      <td>Rules over attributes of user, resource, action, and environment (department, status, time).</td>
      <td>Department-scoped approvals, enterprise policies, multi-tenant limits.</td>
      <td>Harder to audit "who can access X" if policy rules grow messy.</td>
    </tr>
    <tr>
      <td><strong>ReBAC</strong> (Relationship-Based)</td>
      <td>Graph of relationships (e.g., user is <em>editor</em> of folder that <em>contains</em> document).</td>
      <td>Collaborative tools like Google Docs, GitHub repos, Notion workspaces.</td>
      <td>Requires graph traversal or specialized engines (OpenFGA / SpiceDB).</td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-2-vai-tro-a2.webp" alt="Four-stage server authorization pipeline: authentication gate, live database version check rejecting revoked tokens, role-to-permission translation hub, and attribute matching shield guarding the resource vault."></p>
<p><em>Above:</em> how production authorization stacks cleanly — a request passes the authentication gate, gets verified against the live database version stamp (dropping stale/revoked tokens immediately), expands its role into granular permissions, and finally checks resource/department attributes before opening the data vault.</p>

<div class="callout ok"><strong>Quick crypto syntax note for Demo 3:</strong> we sign a lightweight HMAC-SHA256 token using Node's built-in <code>node:crypto</code> module and verify signatures with <code>crypto.timingSafeEqual(a, b)</code> (after checking <code>a.length === b.length</code>). Unlike plain <code>===</code>, which stops at the first differing byte and can leak timing hints, <code>timingSafeEqual</code> always compares every byte in constant time.</div>

<p>Run Demo 3 to see both traps — stale admin token and cross-department lecturer approval — fail first and then get cleanly blocked:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-3-2-vai-tro/03-thu-hoi-quyen-va-abac.mjs</span>
<span class="tok-comment">// Run locally: node chay/sec-3-2-vai-tro/03-thu-hoi-quyen-va-abac.mjs</span>
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const SECRET = 'demo-local-only-secret-key';

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return &#96;&#36;{data}.&#36;{sig}&#96;;
}

function verifyToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
}

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, department TEXT, role_version INTEGER, enabled INTEGER);' +
  'CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT, department TEXT);'
);

db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(1, 'cu_admin', 'admin', 'SE', 1, 1);
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(2, 'co_lan', 'lecturer', 'SE', 1, 1);
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(3, 'thay_nam', 'lecturer', 'AI', 1, 1);
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(4, 'admin_huy', 'admin', 'ALL', 1, 1);

db.prepare('INSERT INTO rooms VALUES (?, ?, ?)').run(10, 'Lab-SE-301', 'SE');
db.prepare('INSERT INTO rooms VALUES (?, ?, ?)').run(20, 'Lab-AI-402', 'AI');

<span class="tok-comment">// --- PART A: Stale JWT (token holds old role after demotion) ---</span>
const oldAdminToken = signToken({ sub: 1, role: 'admin', rv: 1 });

<span class="tok-comment">// Demote cu_admin -&gt; student and increment role_version to 2</span>
db.prepare("UPDATE users SET role = 'student', role_version = role_version + 1 WHERE id = ?").run(1);

<span class="tok-comment">// VULNERABLE: checks signature + enabled, trusts claims.role, ignores role_version</span>
function deleteRoomStaleTokenBug(token, roomId) {
  const claims = verifyToken(token);
  if (!claims) return { status: 401, body: { error: 'INVALID_TOKEN' } };
  const row = db.prepare('SELECT enabled FROM users WHERE id = ?').get(claims.sub);
  if (!row || !row.enabled) return { status: 401, body: { error: 'ACCOUNT_DISABLED' } };

  if (claims.role !== 'admin') return { status: 403, body: { error: 'FORBIDDEN' } };
  return { status: 200, body: { warning: 'DELETED_WITH_STALE_TOKEN', roomId, actorId: claims.sub } };
}

<span class="tok-comment">// FIXED: compares token rv against DB role_version + uses live DB role</span>
function deleteRoomFixed(token, roomId) {
  const claims = verifyToken(token);
  if (!claims) return { status: 401, body: { error: 'INVALID_TOKEN' } };
  const user = db.prepare('SELECT id, username, role, role_version, enabled FROM users WHERE id = ?').get(claims.sub);
  if (!user || !user.enabled) return { status: 401, body: { error: 'ACCOUNT_DISABLED' } };

  if (claims.rv !== user.role_version) {
    return { status: 401, body: { error: 'SESSION_REVOKED' } };
  }
  if (user.role !== 'admin') {
    return { status: 403, body: { error: 'FORBIDDEN', currentRole: user.role } };
  }
  return { status: 200, body: { deletedRoomId: roomId, by: user.username } };
}

console.log('=== PHAN A: Ha quyen cu_admin (admin -&gt; student, role_version 1 -&gt; 2) ===');
console.log('[LO HONG] Token cu goi DELETE room 10:', JSON.stringify(deleteRoomStaleTokenBug(oldAdminToken, 10)));
console.log('[DA VA]   Token cu goi DELETE room 10:', JSON.stringify(deleteRoomFixed(oldAdminToken, 10)));
const newStudentToken = signToken({ sub: 1, role: 'student', rv: 2 });
console.log('[DA VA]   Token moi (rv=2) goi DELETE:', JSON.stringify(deleteRoomFixed(newStudentToken, 10)));

<span class="tok-comment">// --- PART B: RBAC + ABAC (Lecturer may approve only their own department's rooms) ---</span>
function approveRoomSchedule(actorId, roomId) {
  const actor = db.prepare('SELECT id, username, role, department FROM users WHERE id = ?').get(actorId);
  const room = db.prepare('SELECT id, name, department FROM rooms WHERE id = ?').get(roomId);
  if (!actor || !room) return { status: 404, body: { error: 'NOT_FOUND' } };

  <span class="tok-comment">// Layer 1 (RBAC): does the role allow approving?</span>
  if (actor.role !== 'lecturer' &amp;&amp; actor.role !== 'admin') {
    return { status: 403, body: { error: 'ROLE_FORBIDDEN' } };
  }
  <span class="tok-comment">// Layer 2 (ABAC): department attribute must match (except admin)</span>
  if (actor.role !== 'admin' &amp;&amp; actor.department !== room.department) {
    return {
      status: 403,
      body: { error: 'DEPARTMENT_MISMATCH', actorDept: actor.department, roomDept: room.department },
    };
  }
  return { status: 200, body: { approved: room.name, by: actor.username } };
}

console.log('&#92;n=== PHAN B: RBAC + ABAC (Giang vien chi duyet phong thuoc khoa cua minh) ===');
console.log('[1] thay_nam (AI) duyet Lab-SE-301 (SE):', JSON.stringify(approveRoomSchedule(3, 10)));
console.log('[2] co_lan   (SE) duyet Lab-SE-301 (SE):', JSON.stringify(approveRoomSchedule(2, 10)));
console.log('[3] admin_huy (ALL) duyet Lab-SE-301 (SE):', JSON.stringify(approveRoomSchedule(4, 10)));</code></pre>

<div class="out">=== PHAN A: Ha quyen cu_admin (admin -&gt; student, role_version 1 -&gt; 2) ===
[LO HONG] Token cu goi DELETE room 10: {"status":200,"body":{"warning":"DELETED_WITH_STALE_TOKEN","roomId":10,"actorId":1}}
[DA VA]   Token cu goi DELETE room 10: {"status":401,"body":{"error":"SESSION_REVOKED"}}
[DA VA]   Token moi (rv=2) goi DELETE: {"status":403,"body":{"error":"FORBIDDEN","currentRole":"student"}}

=== PHAN B: RBAC + ABAC (Giang vien chi duyet phong thuoc khoa cua minh) ===
[1] thay_nam (AI) duyet Lab-SE-301 (SE): {"status":403,"body":{"error":"DEPARTMENT_MISMATCH","actorDept":"AI","roomDept":"SE"}}
[2] co_lan   (SE) duyet Lab-SE-301 (SE): {"status":200,"body":{"approved":"Lab-SE-301","by":"co_lan"}}
[3] admin_huy (ALL) duyet Lab-SE-301 (SE): {"status":200,"body":{"approved":"Lab-SE-301","by":"admin_huy"}}</div>

<h3>In Express + TypeScript/Prisma (Node.js) and in Spring Boot (Java)</h3>
<p>Here is how the exact same architecture from Demos 2 and 3 translates directly into your real TypeScript/Express/Prisma stack and your Spring Boot stack. (These two snippets are illustrative and are not executed in this lesson; they implement the exact same behavior proven in Demos 2 and 3 above.)</p>

<p><strong>Express + TypeScript + Prisma:</strong> notice the TypeScript pattern <code>requirePermission(perm: Permission): RequestHandler</code> — this is a <em>middleware factory</em> (a function that takes a permission name and returns an Express middleware <code>(req, res, next) =&gt; ...</code>). Because <code>Permission</code> is a string union type, a typo like <code>'room:delet'</code> fails at TypeScript compile time before your code ever deploys!</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Express + TypeScript + Prisma pattern (same behavior as Demos 2 &amp; 3)</span>
type Role = 'student' | 'ta' | 'lecturer' | 'admin';
type Permission = 'booking:create' | 'booking:approve' | 'room:delete' | 'user:export';

const ROLE_PERMISSIONS: Record&lt;Role, ReadonlySet&lt;Permission&gt;&gt; = {
  student: new Set(['booking:create']),
  ta: new Set(['booking:create', 'booking:approve']),
  lecturer: new Set(['booking:create', 'booking:approve']),
  admin: new Set(['booking:create', 'booking:approve', 'room:delete', 'user:export']),
};

<span class="tok-comment">// 1. Authenticate + verify live roleVersion in PostgreSQL via Prisma</span>
export async function authenticate(req, res, next) {
  const claims = verifyAccessToken(req.headers.authorization);
  if (!claims) return res.status(401).json({ error: 'UNAUTHENTICATED' });

  const user = await prisma.user.findUnique({
    where: { id: claims.sub },
    select: { id: true, role: true, department: true, roleVersion: true, enabled: true },
  });
  if (!user || !user.enabled) return res.status(401).json({ error: 'UNAUTHENTICATED' });
  if (claims.rv !== user.roleVersion) return res.status(401).json({ error: 'SESSION_REVOKED' });

  req.user = user; <span class="tok-comment">// Fresh role from DB — never from req.body or X-User-Role</span>
  return next();
}

<span class="tok-comment">// 2. Middleware factory: checks granular permission</span>
export function requirePermission(perm: Permission) {
  return (req, res, next) =&gt; {
    const perms = ROLE_PERMISSIONS[req.user?.role];
    if (!perms || !perms.has(perm)) {
      return res.status(403).json({ error: 'FORBIDDEN' });
    }
    return next();
  };
}

<span class="tok-comment">// 3. Mount on every sensitive route (plus ABAC check inside the service)</span>
router.delete('/api/admin/rooms/:id', authenticate, requirePermission('room:delete'), deleteRoomHandler);
router.post('/api/rooms/:id/approve', authenticate, requirePermission('booking:approve'), approveRoomHandler);</code></pre>

<p><strong>In Spring Boot (Java):</strong> Spring Security 6+ gives you two complementary layers: HTTP-level URL rules in <code>SecurityFilterChain</code> (listing every allowed route with its required authority and ending with <code>.anyRequest().denyAll()</code> for true deny-by-default — note that <code>.authenticated()</code> only blocks anonymous guests and would still let any logged-in student reach an unlisted new route such as <code>/api/export</code>) and method-level security via <code>@EnableMethodSecurity</code> and <code>@PreAuthorize(...)</code>. Notice a tiny syntax detail in Java annotations: <code>@PreAuthorize</code> evaluates a Spring Expression Language (SpEL) string <em>before</em> the controller or service method even starts — and if you pass a bean name like <code>@roomPolicy.sameDepartment(#id, authentication)</code>, you can express clean ABAC rules right next to your RBAC authority check! (If you want the full Spring Security setup, see the <a href="/courses/spring-boot">Spring Boot course</a>.)</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot 3 / Spring Security 6 pattern (same behavior as Demos 2 &amp; 3)</span>
@Configuration
@EnableWebSecurity
@EnableMethodSecurity <span class="tok-comment">// Required! Without this, @PreAuthorize annotations are silently ignored</span>
public class SecurityConfig {

  @Bean
  SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
      .authorizeHttpRequests(auth -&gt; auth
        .requestMatchers("/api/public/**", "/api/auth/login").permitAll()
        .requestMatchers(HttpMethod.GET, "/api/bookings/me").hasAuthority("BOOKING_READ_OWN")
        .requestMatchers(HttpMethod.POST, "/api/bookings").hasAuthority("BOOKING_CREATE")
        .requestMatchers(HttpMethod.POST, "/api/rooms/*/approve").hasAuthority("BOOKING_APPROVE")
        .requestMatchers(HttpMethod.DELETE, "/api/admin/rooms/**").hasAuthority("ROOM_DELETE")
        .requestMatchers("/api/admin/**").hasRole("ADMIN")
        .anyRequest().denyAll() <span class="tok-comment">// True deny-by-default: reject every unlisted route, even for logged-in users</span>
      )
      .build();
  }
}

@RestController
@RequestMapping("/api")
public class RoomController {

  @DeleteMapping("/admin/rooms/{id}")
  @PreAuthorize("hasAuthority('ROOM_DELETE')")
  public ResponseEntity&lt;Void&gt; deleteRoom(@PathVariable Long id) {
    roomService.deleteRoom(id);
    return ResponseEntity.noContent().build();
  }

  <span class="tok-comment">// RBAC (hasAuthority) + ABAC (custom Spring bean checking same department)</span>
  @PostMapping("/rooms/{id}/approve")
  @PreAuthorize("hasAuthority('BOOKING_APPROVE') and @roomPolicy.sameDepartment(#id, authentication)")
  public ResponseEntity&lt;ApprovalDto&gt; approve(@PathVariable Long id) {
    return ResponseEntity.ok(roomService.approve(id));
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Confusing <code>hasRole("ADMIN")</code> with <code>hasAuthority("ADMIN")</code> in Spring Security, or forgetting <code>@EnableMethodSecurity</code>.</strong> In Spring Security, <code>hasRole("ADMIN")</code> automatically checks for the authority string <code>"ROLE_ADMIN"</code> (adding the <code>ROLE_</code> prefix behind the scenes), whereas <code>hasAuthority("ROOM_DELETE")</code> matches the exact string with <em>no</em> prefix. Mixing them up causes either unexpected 403 errors or broken admin checks. Worse, if you annotate controller methods with <code>@PreAuthorize</code> but forget <code>@EnableMethodSecurity</code> on your configuration class, Spring Boot starts up cleanly with zero errors — while silently skipping every single <code>@PreAuthorize</code> check!</p></div>

<h3>Attacker's perspective: hunting BFLA in a lab, real breaches, and student-project lessons</h3>
<p>How do attackers and pentesters actually hunt for broken function-level authorization? In a safe local lab, you can reproduce the exact discovery workflow yourself:</p>
<ol>
  <li><strong>Read the client bundle:</strong> open Browser DevTools → <em>Sources</em> (or inspect compiled Next.js <code>_next/static/chunks/*.js</code>) and search for <code>/api/admin</code>, <code>/approve</code>, <code>/export</code>, or <code>DELETE</code>. Even hidden admin screens often share an API helper module with normal users.</li>
  <li><strong>Cross-replay with two accounts:</strong> log in as an <code>admin</code> in one browser profile and capture every admin request; then replay those exact requests using a <code>student</code> session token (in Burp Suite, the free <strong>Autorize</strong> extension automates this; OWASP ZAP also has an Access Control Testing workflow).</li>
  <li><strong>Flip HTTP verbs and headers:</strong> if <code>GET /api/admin/users</code> returns <code>403</code>, test <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>, sibling paths like <code>/export</code>, or spoofed headers like <code>X-User-Role</code> and <code>X-Forwarded-User</code>.</li>
</ol>

<p>These are not theoretical textbook bugs — missing or bypassable function-level authorization has caused major, well-documented security incidents across both application RBAC logic and infrastructure frameworks:</p>
<ul>
  <li><strong>Elastic App Search — HackerOne Disclosed Report #1168528 (and follow-up #1218680):</strong> a pure application-level <strong>BFLA (OWASP API5:2023)</strong> failure. The web UI properly hid the credentials screen from lower-privileged App Search roles (returning 404 in the browser), yet the backend API route <code>/api/as/v1/credentials/</code> did not enforce sufficient server-side role authorization. By calling the API endpoint directly with a low-privileged session, an authenticated user could read sensitive private API keys and escalate privileges (source: HackerOne disclosed reports #1168528 &amp; #1218680). <em>Defense:</em> never assume a hidden UI screen protects the underlying API — enforce server-side role/permission checks on every privileged route and verify them with negative tests.</li>
  <li><strong>Atlassian Confluence Data Center &amp; Server — CVE-2023-22515 (October 2023):</strong> a critical Broken Access Control flaw allowed unauthenticated remote attackers to reach internal setup endpoints that were meant only for initial installation, enabling them to create brand-new administrator accounts on affected servers. CISA added the vulnerability to its Known Exploited Vulnerabilities (KEV) catalog after active exploitation in the wild (source: NVD / Atlassian Security Advisory). <em>Defense:</em> never leave administrative or setup endpoints reachable based on workflow assumptions — enforce strict server-side authorization and disable setup routes permanently after initialization.</li>
  <li><strong>Next.js Middleware Authorization Bypass — CVE-2025-29927 (March 2025):</strong> in unpatched Next.js versions prior to March 2025, an attacker could attach the internal header <code>x-middleware-subrequest</code> to an HTTP request and cause Next.js to skip executing <code>middleware.ts</code> completely. Any application that relied <em>exclusively</em> on Next.js Middleware to block non-admin users from admin pages or API routes lost its entire access barrier in a single header (source: NVD / Next.js Security Advisory). <em>Defense:</em> treat routing middleware as an extra convenience layer only; always re-verify authentication and permissions inside your API handlers and Data Access Layer (defense in depth), and keep frameworks patched.</li>
</ul>

<div class="note-ct"><strong>Case study from an internal project bug log (role &amp; password revocation gap):</strong> in a live student production backend, whenever a user changed or reset their password — or when an <strong>admin changed a user's role</strong> — the service properly incremented <code>roleVersion</code> in the database. However, four REST entry points — the authentication middleware (<code>authenticate</code>), admin guard (<code>taoRequireAdmin</code>), token refresh service (<code>/auth/refresh</code>), and an internal job route — only checked <code>enabled</code> and <code>accountNonLocked</code> without comparing the JWT's <code>roleVersion</code> against the database. As a result, old tokens on other devices kept calling APIs normally and <code>/auth/refresh</code> could keep renewing them across the full refresh window. <em>Fix:</em> extracted a shared session-validity helper returning <code>401 SESSION_REVOKED</code> across all four entry points, backed by database integration tests proving revoked tokens fail immediately. <strong>Lesson:</strong> incrementing a version counter does nothing unless <em>every</em> request path and refresh path actually reads and compares it.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">3.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">IDOR / BOLA (Record ownership)</a></div><div class="lz-nsub">Stops student An from reading or mutating student Binh's booking <code>#102</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3.2</span><div class="lz-nbody"><div class="lz-ntitle">Roles &amp; Permissions that hold (This lesson)</div><div class="lz-nsub">Stops BFLA: server-side Permission RBAC, deny-by-default, <code>role_version</code> revocation, and ABAC.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Mass Assignment (Next)</a></div><div class="lz-nsub">Stops attackers from promoting themselves by injecting <code>"role": "admin"</code> into JSON update bodies.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Automated Authorization Testing</a></div><div class="lz-nsub">Scales your permission checks into a full Role × Endpoint test matrix running on every CI push.</div></div></div>
</div>

<h3>Lock role and permission rules with automated regression tests</h3>
<p>Access control bugs rarely come from malice — they sneak in six months later when someone adds a new route, refactors a middleware file, or edits a role table in a hurry. The cheapest safety net is a fast <code>node --test</code> suite that asserts both positive cases (authorized roles succeed) and <strong>negative cases</strong> (unauthenticated calls get <code>401</code>, lower roles get <code>403</code> even with forged headers, unconfigured routes fail closed, demoted tokens get <code>401 SESSION_REVOKED</code>, and cross-department calls get <code>403</code>). Run Demo 4 right now:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-3-2-vai-tro/04-test-hoi-quy-rbac.mjs</span>
<span class="tok-comment">// Run locally: node --test chay/sec-3-2-vai-tro/04-test-hoi-quy-rbac.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const SECRET = 'test-local-secret';

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return &#96;&#36;{data}.&#36;{sig}&#96;;
}

function verifyToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
}

export function createRbacLabFlowApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, department TEXT, role_version INTEGER, enabled INTEGER);' +
    'CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT, department TEXT, maintenance INTEGER);'
  );

  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(1, 'an', 'student', 'SE', 1, 1);
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(2, 'ta_minh', 'ta', 'SE', 1, 1);
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(3, 'thay_nam', 'lecturer', 'AI', 1, 1);
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(4, 'admin_huy', 'admin', 'ALL', 1, 1);

  db.prepare('INSERT INTO rooms VALUES (?, ?, ?, ?)').run(10, 'Lab-SE-301', 'SE', 0);

  const ROLE_PERMISSIONS = {
    student: new Set(['booking:create']),
    ta: new Set(['booking:create', 'booking:approve']),
    lecturer: new Set(['booking:create', 'booking:approve']),
    admin: new Set(['booking:create', 'booking:approve', 'room:delete', 'room:maintenance']),
  };

  const routes = new Map();
  const serverLogs = [];

  function register(method, path, policy, handler) {
    routes.set(&#96;&#36;{method} &#36;{path}&#96;, { policy, handler });
  }

  register('DELETE', '/api/admin/rooms/10', { permission: 'room:delete' }, (ctx) =&gt; {
    db.prepare('DELETE FROM rooms WHERE id = ?').run(10);
    return { status: 200, body: { deletedRoomId: 10, by: ctx.user.username } };
  });

  register('POST', '/api/rooms/10/approve', { permission: 'booking:approve', sameDepartment: true }, (ctx) =&gt; {
    const room = db.prepare('SELECT id, name, department FROM rooms WHERE id = ?').get(10);
    if (!room) return { status: 404, body: { error: 'NOT_FOUND' } };
    if (ctx.user.role !== 'admin' &amp;&amp; ctx.user.department !== room.department) {
      return { status: 403, body: { error: 'DEPARTMENT_MISMATCH' } };
    }
    return { status: 200, body: { approved: room.name, by: ctx.user.username } };
  });

  <span class="tok-comment">// Unconfigured route -&gt; fail-closed</span>
  register('GET', '/api/admin/unconfigured', null, () =&gt; ({ status: 200, body: { secret: true } }));

  function handle(req) {
    const entry = routes.get(&#96;&#36;{req.method} &#36;{req.path}&#96;);
    if (!entry) return { status: 404, body: { error: 'NOT_FOUND' } };
    if (entry.policy?.public === true) return entry.handler({ user: null, req });

    <span class="tok-comment">// Gate 1: Authenticate first (never return 403 or leak missing policy to unauthenticated callers)</span>
    const auth = req.headers?.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const claims = verifyToken(token);
    if (!claims) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

    const user = db.prepare('SELECT id, username, role, department, role_version, enabled FROM users WHERE id = ?').get(claims.sub);
    if (!user || !user.enabled) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
    if (claims.rv !== user.role_version) return { status: 401, body: { error: 'SESSION_REVOKED' } };

    <span class="tok-comment">// Gate 2: Deny-by-default — log missing policy internally, return generic 403 to client</span>
    if (!entry.policy || !entry.policy.permission) {
      serverLogs.push(&#96;POLICY_MISSING &#36;{req.method} &#36;{req.path}&#96;);
      return { status: 403, body: { error: 'FORBIDDEN' } };
    }

    <span class="tok-comment">// Gate 3: Check granular permission</span>
    const perms = ROLE_PERMISSIONS[user.role] || new Set();
    if (!perms.has(entry.policy.permission)) {
      return { status: 403, body: { error: 'FORBIDDEN' } };
    }
    return entry.handler({ user, req });
  }

  function demoteUser(userId, newRole) {
    db.prepare('UPDATE users SET role = ?, role_version = role_version + 1 WHERE id = ?').run(newRole, userId);
  }

  return { db, ROLE_PERMISSIONS, serverLogs, register, handle, demoteUser, signToken };
}

test('1. Request khong co token tra 401 UNAUTHENTICATED (ke ca route thieu policy)', () =&gt; {
  const app = createRbacLabFlowApp();
  const res1 = app.handle({ method: 'DELETE', path: '/api/admin/rooms/10', headers: {} });
  const res2 = app.handle({ method: 'GET', path: '/api/admin/unconfigured', headers: {} });
  assert.equal(res1.status, 401);
  assert.equal(res1.body.error, 'UNAUTHENTICATED');
  assert.equal(res2.status, 401);
  assert.equal(res2.body.error, 'UNAUTHENTICATED');
});

test('2. Sinh vien gia header x-user-role van bi chan 403 khi xoa phong', () =&gt; {
  const app = createRbacLabFlowApp();
  const tokenAn = app.signToken({ sub: 1, rv: 1 });
  const res = app.handle({
    method: 'DELETE',
    path: '/api/admin/rooms/10',
    headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96;, 'x-user-role': 'admin' },
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'FORBIDDEN');
});

test('3. Route quen khai bao policy bi deny-by-default ke ca voi admin va ghi log noi bo', () =&gt; {
  const app = createRbacLabFlowApp();
  const tokenAdmin = app.signToken({ sub: 4, rv: 1 });
  const res = app.handle({
    method: 'GET',
    path: '/api/admin/unconfigured',
    headers: { authorization: &#96;Bearer &#36;{tokenAdmin}&#96; },
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'FORBIDDEN');
  assert.ok(app.serverLogs.some((line) =&gt; line.includes('POLICY_MISSING')));
});

test('4. Tro giang (ta_minh) duyet duoc phong cung khoa nhung bi chan xoa phong', () =&gt; {
  const app = createRbacLabFlowApp();
  const tokenTa = app.signToken({ sub: 2, rv: 1 });
  const ok = app.handle({ method: 'POST', path: '/api/rooms/10/approve', headers: { authorization: &#96;Bearer &#36;{tokenTa}&#96; } });
  const denied = app.handle({ method: 'DELETE', path: '/api/admin/rooms/10', headers: { authorization: &#96;Bearer &#36;{tokenTa}&#96; } });
  assert.equal(ok.status, 200);
  assert.equal(denied.status, 403);
});

test('5. Ha quyen admin tang role_version lam token cu chet ngay lap tuc (401 SESSION_REVOKED)', () =&gt; {
  const app = createRbacLabFlowApp();
  const oldToken = app.signToken({ sub: 4, rv: 1 });
  app.demoteUser(4, 'student');
  const res = app.handle({ method: 'DELETE', path: '/api/admin/rooms/10', headers: { authorization: &#96;Bearer &#36;{oldToken}&#96; } });
  assert.equal(res.status, 401);
  assert.equal(res.body.error, 'SESSION_REVOKED');
});

test('6. Giang vien khoa AI khong duyet duoc phong khoa SE (ABAC DEPARTMENT_MISMATCH)', () =&gt; {
  const app = createRbacLabFlowApp();
  const tokenNam = app.signToken({ sub: 3, rv: 1 });
  const res = app.handle({ method: 'POST', path: '/api/rooms/10/approve', headers: { authorization: &#96;Bearer &#36;{tokenNam}&#96; } });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'DEPARTMENT_MISMATCH');
});</code></pre>

<div class="out">✔ 1. Request khong co token tra 401 UNAUTHENTICATED (ke ca route thieu policy) (0.952208ms)
✔ 2. Sinh vien gia header x-user-role van bi chan 403 khi xoa phong (0.567542ms)
✔ 3. Route quen khai bao policy bi deny-by-default ke ca voi admin va ghi log noi bo (0.265042ms)
✔ 4. Tro giang (ta_minh) duyet duoc phong cung khoa nhung bi chan xoa phong (0.255625ms)
✔ 5. Ha quyen admin tang role_version lam token cu chet ngay lap tuc (401 SESSION_REVOKED) (0.224ms)
✔ 6. Giang vien khoa AI khong duyet duoc phong khoa SE (ABAC DEPARTMENT_MISMATCH) (0.870667ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 77.264167</div>

<p>In <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Lesson 3.4</a>, we will scale this pattern into an automated <strong>Role × Endpoint matrix</strong> so CI catches any new unprotected endpoint automatically.</p>

<h3>How teams handle this at work</h3>
<p>In production engineering teams (including the kind of enterprise Java/Node.js projects you will join during OJT), application-level BFLA — such as hiding an admin screen in React while forgetting the server role check, as seen in OWASP API5:2023 and disclosures like Elastic App Search (#1168528) — is prevented through a disciplined routine:</p>
<ul>
  <li><strong>PR Review Checklist for every new endpoint:</strong> (1) Which exact permission is required — or is it explicitly marked public? (2) Does the check run on the server using fresh identity state, not UI state or client headers? (3) Are sibling HTTP verbs (<code>POST</code>, <code>PATCH</code>, <code>DELETE</code>, export, bulk, GraphQL mutations, WebSocket events) guarded by the same policy? (4) Is there a negative test proving a lower-privileged role gets <code>403</code>?</li>
  <li><strong>Clean UX without duplicating security logic:</strong> the backend exposes a read-only capability endpoint (such as <code>GET /api/me/permissions</code>) returning the user's permission list so React/Next.js knows which buttons to render — while the backend still enforces every permission independently on every write/read call.</li>
  <li><strong>Least Privilege &amp; <code>403</code> monitoring:</strong> every role starts with zero permissions and receives only the minimum required; sudden spikes in <code>403 Forbidden</code> responses trigger alerts (covered in <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a>) because they often signal someone probing admin endpoints.</li>
</ul>

<p>Compare solid engineering fixes against partial fixes that students frequently mistake for complete protection:</p>

<table>
  <thead>
    <tr>
      <th>Scenario</th>
      <th>What is NOT enough (common partial fix)</th>
      <th>What actually holds in production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Admin menu &amp; buttons</td>
      <td>Hiding buttons in React/Next.js or checking <code>localStorage.getItem('role')</code>.</td>
      <td>Hide buttons for clean UX <strong>and</strong> enforce <code>requirePermission(...)</code> on every server route.</td>
    </tr>
    <tr>
      <td>Adding a new route</td>
      <td>Maintaining a manual blacklist of "admin routes to protect" (default-allow).</td>
      <td><strong>Deny-by-default</strong> router/framework config that rejects any route without an explicit policy.</td>
    </tr>
    <tr>
      <td>Reading caller's role</td>
      <td>Reading <code>req.headers['x-role']</code>, <code>req.body.role</code>, or an unchecked long-lived JWT claim.</td>
      <td>Verify signed token/session, compare <code>role_version</code> with DB/Redis, and load live role server-side.</td>
    </tr>
    <tr>
      <td>Growing role types</td>
      <td>Copying <code>if (role === 'admin' || role === 'lecturer')</code> into dozens of handlers.</td>
      <td>Central <strong>Role → Permission</strong> mapping (RBAC); handlers check granular permissions like <code>booking:approve</code>.</td>
    </tr>
    <tr>
      <td>Edge / Next.js Middleware</td>
      <td>Placing the only role check inside <code>middleware.ts</code> or nginx path rules.</td>
      <td>Keep middleware as an outer belt, <strong>and</strong> always enforce authorization again in API/Service/DAL code.</td>
    </tr>
    <tr>
      <td>Scoped privileges</td>
      <td>Creating dozens of roles like <code>lecturer_se</code>, <code>lecturer_ai</code>, <code>ta_se</code>.</td>
      <td>Combine <strong>RBAC</strong> (action permission) with <strong>ABAC</strong> (matching department/tenant attributes).</td>
    </tr>
  </tbody>
</table>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Our frontend already hides the Delete button and blocks <code>/admin</code> in React Router. Why do we still need role checks on the backend?"</strong><br>
  <em>Concise answer:</em> Everything in the browser runs on the attacker's device. An attacker can read route URLs from the JS bundle or DevTools and call the API directly with <code>curl</code>, completely skipping React Router and hidden buttons. UI checks improve UX; only server-side enforcement stops <strong>BFLA</strong> (API5:2023).</li>
  <li><strong>"Why should route handlers check granular permissions (like <code>booking:approve</code>) instead of hardcoding role names (like <code>role === 'lecturer'</code>)?"</strong><br>
  <em>Concise answer:</em> Checking granular permissions decouples business logic from organizational titles. When a new role like <code>ta</code> (Teaching Assistant) is introduced, you map its permissions once in a central table without modifying dozens of controllers — reducing the risk of missing a route or accidentally over-granting rights.</li>
  <li><strong>"You use JWTs for authentication. An admin gets fired and demoted to a regular user — how do you make sure their existing admin JWT stops working immediately?"</strong><br>
  <em>Concise answer:</em> Never trust a stale <code>role</code> claim blindly until expiry. Keep access tokens short-lived <strong>and</strong> store a <code>role_version</code> (or session revocation entry in PostgreSQL/Redis): bump <code>role_version</code> when roles or passwords change, verify it in every auth middleware and refresh endpoint, and return <code>401 SESSION_REVOKED</code> on mismatch.</li>
  <li><strong>"What is the difference between HTTP <code>401 Unauthorized</code> and <code>403 Forbidden</code>, and when do you return each?"</strong><br>
  <em>Concise answer:</em> Despite its legacy name, <code>401</code> means <em>unauthenticated</em> — the server does not know who you are (missing, expired, invalid, or revoked token). <code>403</code> means <em>authenticated but not authorized</em> — the server verified your identity, and your role or permissions are not allowed to perform this action.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Create a folder <code>rbac-lab</code> on your computer, copy <code>01-an-nut-ui-khong-chan.mjs</code>, <code>02-rbac-permission-va-deny-by-default.mjs</code>, and <code>03-thu-hoi-quyen-va-abac.mjs</code> from <code>chay/sec-3-2-vai-tro/</code>, and run all three with <code>node</code>. Compare every <code>200</code> breach in Demo 1 against the corresponding <code>403</code> / <code>401 SESSION_REVOKED</code> defense in Demos 2 and 3.</li>
  <li>Copy <code>04-test-hoi-quy-rbac.mjs</code> into <code>rbac-lab</code> and run <code>node --test 04-test-hoi-quy-rbac.mjs</code> to confirm all 6 starter tests pass.</li>
  <li>Inside <code>createRbacLabFlowApp()</code> in <code>04-test-hoi-quy-rbac.mjs</code>, add a new user row <code>(5, 'quan_ly_lab', 'lab_manager', 'SE', 1, 1)</code> and add a new entry <code>lab_manager: new Set(['room:maintenance'])</code> to <code>ROLE_PERMISSIONS</code>.</li>
  <li>Using <code>register(...)</code> inside <code>createRbacLabFlowApp()</code>, register a new route <code>PATCH /api/rooms/10/maintenance</code> with policy <code>{ permission: 'room:maintenance' }</code> that updates <code>rooms SET maintenance = 1 WHERE id = 10</code> and returns <code>{ status: 200, body: { roomId: 10, maintenance: 1, by: ctx.user.username } }</code>.</li>
  <li>Write test #7 at the bottom of <code>04-test-hoi-quy-rbac.mjs</code> verifying that <code>quan_ly_lab</code> receives <code>200</code> on <code>PATCH /api/rooms/10/maintenance</code>, while student <code>an</code> and lecturer <code>thay_nam</code> both receive <code>403 FORBIDDEN</code>, and <code>quan_ly_lab</code> still receives <code>403</code> when trying <code>DELETE /api/admin/rooms/10</code>. Re-run <code>node --test 04-test-hoi-quy-rbac.mjs</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>node --test 04-test-hoi-quy-rbac.mjs</code> prints <code>tests 7</code>, <code>pass 7</code>, <code>fail 0</code>, and you can explain in one sentence why adding <code>lab_manager</code> required zero edits to existing route handlers.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">BFLA (Broken Function Level Authorization — API5:2023)</span><span class="v">A vulnerability where a lower-privileged user can invoke an administrative or privileged API endpoint because the server omits or misconfigures function-level checks.</span></div>
  <div class="kv"><span class="k">RBAC (Role-Based Access Control)</span><span class="v">An access control model that assigns permissions to roles (student, TA, lecturer, admin) and assigns users to roles.</span></div>
  <div class="kv"><span class="k">Permission-based RBAC</span><span class="v">A maintainable RBAC pattern where route handlers check atomic permissions (e.g., <code>room:delete</code>) mapped from roles in one central table.</span></div>
  <div class="kv"><span class="k">Deny-by-default (Fail-closed)</span><span class="v">A security rule requiring every route to explicitly declare an access policy; any missing or ambiguous policy results in automatic rejection.</span></div>
  <div class="kv"><span class="k">Least Privilege</span><span class="v">Granting every user, role, and service only the minimum permissions strictly required for their job — nothing extra.</span></div>
  <div class="kv"><span class="k">ABAC (Attribute-Based Access Control)</span><span class="v">Fine-grained authorization using attributes of the actor, resource, and environment (such as matching department or tenant) beyond static roles.</span></div>
  <div class="kv"><span class="k">Stale Token &amp; <code>role_version</code></span><span class="v">A token that still carries an outdated role after demotion; defeated by incrementing a server-side version counter and validating it on every request and refresh.</span></div>
  <div class="kv"><span class="k">HTTP 401 vs. 403</span><span class="v"><code>401</code> means unauthenticated (identity missing, invalid, or revoked); <code>403</code> means authenticated, but lacking permission for the requested action.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Hiding buttons or blocking screens in React, Next.js, or mobile apps is <strong>UX only</strong> — attackers skip the UI and hit your API directly, causing <strong>BFLA</strong> (<strong>A01:2025 Broken Access Control</strong>, <strong>API5:2023</strong>, <strong>CWE-285 / CWE-862</strong>).</li>
  <li>Design authorization as <strong>deny-by-default (fail-closed)</strong>: every endpoint must declare its policy explicitly, and any unconfigured route must reject requests automatically.</li>
  <li>Decouple route checks from job titles by using <strong>permission-based RBAC</strong> (<code>Role → Set of Permissions</code>) from a single server-side source of truth — never trust client headers like <code>X-User-Role</code>.</li>
  <li>Prevent stale admin tokens after role changes or password resets by incrementing a database <code>role_version</code> and enforcing it in <em>every</em> auth middleware and token refresh path (returning <code>401 SESSION_REVOKED</code>).</li>
  <li>Layer <strong>ABAC</strong> checks (such as matching department or tenant attributes) on top of RBAC when pure roles would cause role explosion, and enforce permissions inside the API/Service layer rather than relying solely on outer routing middleware.</li>
  <li>Write automated positive and negative authorization tests (<code>node --test</code> in Node.js, MockMvc/Spring Security tests in Spring Boot) so future refactors cannot silently drop a permission check.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A01 Broken Access Control</span><span class="lc-sub">Official OWASP Top 10:2025 overview explaining why Broken Access Control remains the #1 web application security risk.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 — API5:2023 BFLA</span><span class="lc-sub">Reference guide to Broken Function Level Authorization with API attack scenarios and server-side prevention rules.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Authorization Cheat Sheet</span><span class="lc-sub">Practical engineering blueprint covering deny-by-default, RBAC, ABAC, least privilege, and centralized enforcement.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Access Control Labs</span><span class="lc-sub">Free interactive browser labs for safely practicing unprotected admin functionality and vertical privilege escalation.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring Security Official Reference</span><span class="lc-sub">Authoritative documentation for SecurityFilterChain, hasRole vs hasAuthority, and @PreAuthorize method security.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 3.3 — Mass assignment</span><span class="lc-sub">See how attackers elevate their own role by slipping extra fields like role=admin into JSON payloads, and how field allowlists stop it.</span></span>
</a>
<a class="link-card" href="/courses/authentication">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Related course: Authentication</span><span class="lc-sub">Deep dive into sessions, JWT revocation, refresh tokens, and identity verification right before the authorization gate.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.2 · Phân quyền hỏng</span>
<h2>Ẩn nút trên giao diện là trải nghiệm người dùng — chỉ máy chủ mới quyết định ai được làm gì</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>, bạn đã vá <strong>IDOR / BOLA</strong> để sinh viên này không mở trộm lịch đặt phòng của sinh viên khác. Thế nhưng ngay cả khi đã kiểm chủ từng bản ghi chặt chẽ, ứng dụng vẫn sụp đổ hoàn toàn nếu một sinh viên bình thường gọi thẳng được API của quản trị viên để xoá phòng lab, tự duyệt lịch của chính mình, hay xuất danh sách email toàn bộ người dùng. Lỗ hổng đó là <strong>BFLA</strong> — <em>Broken Function Level Authorization</em> (hỏng phân quyền cấp chức năng) — đứng mục <strong>API5:2023</strong> trong OWASP API Security Top 10, thuộc nhóm số 1 <strong>A01:2025 Broken Access Control</strong> (Phân quyền hỏng, trước là <strong>A01:2021</strong>), và được mã hoá là <strong>CWE-285</strong> (Improper Authorization — phân quyền không đúng) và <strong>CWE-862</strong> (Missing Authorization — thiếu kiểm phân quyền). Trong bài này, bạn sẽ thấy tận mắt vì sao kiểm quyền trên giao diện (UI) không bao giờ chặn được kẻ xấu, tự tay khai thác 4 lỗi phân quyền chức năng ngay trên máy mình, dựng hệ thống <strong>RBAC</strong> (Role-Based Access Control — phân quyền theo vai trò) tách quyền nguyên tử theo nguyên tắc <strong>mặc định từ chối (deny-by-default)</strong>, xử lý thu hồi vai trò cũ bằng <code>role_version</code> kết hợp <strong>ABAC</strong>, đối chiếu cách làm giữa Express/Prisma với Spring Boot, và khoá chặt mọi luật bằng test tự động.</p>

<div class="callout warn"><strong>Luật đạo đức trước khi gõ lệnh:</strong> mọi đoạn mã khai thác trong bài này chỉ chạy cục bộ trong tiến trình Node.js trên chính máy bạn với dữ liệu giả lập của LabFlow (hoặc máy chủ thử ở <code>127.0.0.1</code>). Tuyệt đối không dò đường dẫn <code>/admin</code> ẩn, không gửi header giả mạo hay thử leo thang đặc quyền trên cổng thông tin trường, máy chủ dự án công ty hay bất kỳ website thật nào khi chưa có sự cho phép bằng văn bản.</div>

<h3>Bản chất BFLA &amp; vì sao ẩn nút trên UI không phải là bảo mật</h3>
<p>Hãy tưởng tượng một rạp chiếu phim. Ở hành lang dẫn vào phòng chiếu có treo một tấm biển bìa lịch sự: <em>"Chỉ dành cho nhân viên."</em> Khách xem phim bình thường đọc thấy biển thì tôn trọng và quay về ghế ngồi. Giờ hãy thử hình dung cánh cửa gỗ phía sau tấm biển ấy lại <strong>không có ổ khoá</strong> và cũng chẳng có nhân viên bảo vệ. Kẻ nào cố tình phớt lờ tấm biển chỉ việc vặn tay nắm, bước thẳng vào phòng và tắt máy chiếu. Trong lập trình web, việc viết điều kiện ở React để ẩn nút <em>"Xoá phòng lab"</em> khi <code>user.role !== 'admin'</code> chính là tấm biển bìa đó. Nó giúp màn hình gọn gàng cho người dùng lương thiện — tức là làm tốt <strong>UX (User Experience — trải nghiệm người dùng)</strong> — chứ <strong>không có một chút giá trị bảo mật nào</strong>. Trình duyệt chạy ngay trên laptop của chính người dùng. Bất kỳ ai cũng có thể mở DevTools, đọc gói mã JavaScript đã tải về máy, sửa <code>localStorage</code>, hoặc bỏ qua trình duyệt hoàn toàn rồi gõ một lệnh <code>curl</code> gọi thẳng tới <code>DELETE /api/admin/rooms/1</code>.</p>

<p>Ở <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>, bạn đã gặp <strong>leo thang đặc quyền ngang (Horizontal Privilege Escalation)</strong> — sinh viên An đọc lịch của sinh viên Bình cùng cấp. Sang bài 3.2, ta đối đầu với <strong>leo thang đặc quyền dọc (Vertical Privilege Escalation)</strong>: tài khoản cấp thấp (như <code>student</code> hoặc khách chưa đăng nhập) gọi được chức năng chỉ dành cho cấp cao hơn (<code>lecturer</code> — giảng viên, hoặc <code>admin</code> — quản trị viên). Hãy tách bạch rạch ròi ba lớp sau trước khi viết mã:</p>

<table>
  <thead>
    <tr>
      <th>Lớp kiểm soát</th>
      <th>Việc nó thực sự làm</th>
      <th>Kẻ xấu có đi vòng được không?</th>
      <th>Vai trò trong kiến trúc</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ẩn/hiện giao diện (React / Next.js / iOS)</strong></td>
      <td>Ẩn tab quản trị, làm mờ nút bấm, chuyển hướng client router khi <code>user.role === 'student'</code>.</td>
      <td><strong>Có, cực dễ.</strong> Một lệnh <code>curl</code> hoặc vài giây mở DevTools là đi qua sạch.</td>
      <td>Chỉ phục vụ UX gọn đẹp — tuyệt đối không phải rào chắn bảo mật.</td>
    </tr>
    <tr>
      <td><strong>Phân quyền cấp chức năng (BFLA / RBAC)</strong></td>
      <td>Máy chủ kiểm tra xem vai trò/quyền đã xác minh của người gọi có được phép chạy <em>chức năng hoặc tuyến API này</em> không.</td>
      <td><strong>Không</strong>, nếu kiểm ở máy chủ từ dữ liệu CSDL/phiên tươi với quy tắc mặc định từ chối.</td>
      <td><strong>Bài này (3.2)</strong> — chặn leo thang đặc quyền dọc.</td>
    </tr>
    <tr>
      <td><strong>Phân quyền cấp đối tượng (BOLA / IDOR)</strong></td>
      <td>Máy chủ kiểm tra người gọi có quyền chạm vào <em>đúng bản ghi hoặc tệp cụ thể đó</em> không (ví dụ lịch <code>#101</code>).</td>
      <td><strong>Không</strong>, nếu điều kiện chủ sở hữu/tổ chức gắn chặt trong truy vấn và lớp Policy.</td>
      <td><a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a> — chặn đọc/sửa chéo bản ghi người khác.</td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-2-vai-tro-a1.webp" alt="So sánh giữa việc chỉ ẩn nút quản trị trên giao diện trình duyệt khiến kẻ xấu dễ dàng đi vòng gọi thẳng vào máy chủ, với việc đặt chốt kiểm quyền ngay tại cửa máy chủ API."></p>
<p><em>Hình trên:</em> dải trên minh hoạ sai lầm kinh điển trong đồ án sinh viên — chức năng quản trị chỉ bị che sau một tấm rèm mỏng ở trình duyệt nên kẻ xấu đi vòng qua màn hình, đánh thẳng vào cửa sau không khoá của máy chủ. Dải dưới đặt bức tường khiên kiểm quyền ngay tại cửa vào API máy chủ, chặn đứng mọi yêu cầu vượt quyền bất kể gửi từ trình duyệt hay lệnh <code>curl</code>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dò ra tuyến API ẩn</span><span class="lz-d">Dù UI đã ẩn menu quản trị, đường dẫn như <code>/api/admin/rooms</code> vẫn thường nằm ngay trong tệp JavaScript đã đóng gói (bundle) của React/Next.js, tài liệu OpenAPI hoặc dễ đoán theo chuẩn REST.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đăng nhập bằng tài khoản thường</span><span class="lz-d">Kẻ xấu tự đăng ký một tài khoản <code>student</code> hợp lệ và cầm token/cookie phiên hoàn toàn thật để vượt qua chốt <code>authenticate</code> (xác thực đăng nhập).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bỏ qua UI, gọi thẳng API</span><span class="lz-d">Bằng <code>curl</code>, Postman hay 5 dòng script Node, kẻ xấu bắn thẳng <code>DELETE /api/admin/rooms/1</code> hoặc tự gắn thêm header giả như <code>X-User-Role: lecturer</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Máy chủ chạy lệnh không cản</span><span class="lz-d">Vì tuyến API chỉ kiểm đăng nhập — hoặc tin dữ liệu client gửi, hoặc quên khoá phương thức HTTP phụ — máy chủ trả <code>200 OK</code> và thực thi trọn vẹn lệnh quản trị.</span></div>
</div>

<p><strong>Nếu đồng đội trong đồ án SWP391 bảo: "Đường dẫn <code>/api/internal/export-all-users</code> bọn mình không gắn nút nào trên giao diện cả, ai mà biết để gọi?" thì sao?</strong> Tư duy đó gọi là <strong>Bảo mật bằng cách giấu giếm (Security through Obscurity)</strong>, và ngoài thực tế nó vỡ cực nhanh. Trình đóng gói frontend thường gộp chung tệp gọi API vào các gói <code>.js</code> tải xuống máy mọi khách truy cập; proxy mạng hoặc lịch sử trình duyệt lưu lại URL; kho Git hay tệp Swagger cũ để lộ đường dẫn; và công cụ quét tự động thử sẵn hàng nghìn đường quen thuộc như <code>/api/admin/users</code>, <code>/api/v1/export</code>, <code>/api/audit-logs</code> chỉ trong vài giây. Một API chỉ thật sự an toàn khi máy chủ từ chối người không đủ quyền <em>ngay cả khi kẻ xấu đọc được toàn bộ mã nguồn của bạn</em>.</p>

<h3>Thấy tận mắt trên máy bạn: UI ẩn nút sạch sẽ nhưng 4 API vẫn thủng</h3>
<p>Ta hãy chạy ngay một chương trình LabFlow tự đủ bằng Node.js cùng mô-đun có sẵn <code>node:sqlite</code> (dùng trực tiếp không cần cờ từ Node.js ≥ 22.13, có dòng cảnh báo <code>ExperimentalWarning</code> là bình thường; bản Node 22.5–22.12 cần thêm cờ <code>--experimental-sqlite</code>). Chương trình mô phỏng thẳng đường ống request/response trong bộ nhớ để bạn chạy y hệt nhau trên Mac, Windows hay CI mà không vướng đụng cổng mạng. Hãy nhìn kỹ kết quả: hàm giao diện React đã ẩn sạch nút quản trị với sinh viên <code>an</code>, nhưng <code>an</code> gọi thẳng vào backend và phá thủng 4 tuyến API theo 4 kiểu BFLA phổ biến nhất:</p>
<ul>
  <li><strong>Lỗ #1 (UI đã ẩn nút, backend quên kiểm vai trò):</strong> <code>DELETE /api/admin/rooms/1</code> chỉ kiểm đăng nhập rồi chạy luôn lệnh SQL xoá phòng <code>Lab-B301</code>.</li>
  <li><strong>Lỗ #2 (Tin vai trò do client gửi lên):</strong> <code>POST /api/bookings/101/approve</code> đọc <code>req.headers['x-user-role']</code>, nên <code>an</code> tự điền <code>x-user-role: lecturer</code> để tự duyệt lịch của chính mình.</li>
  <li><strong>Lỗ #3 (Khoá tuyến chính nhưng quên tuyến phụ / phương thức khác):</strong> <code>GET /api/admin/users</code> có kiểm <code>admin</code>, nhưng <code>POST /api/admin/users/export</code> bị sót — để lộ toàn bộ email người dùng.</li>
  <li><strong>Lỗ #4 (Bộ định tuyến mặc định cho qua — default-allow):</strong> <code>GET /api/admin/audit-logs</code> là tuyến mới thêm mà lập trình viên quên ghi vào bảng <code>PROTECTED_ROUTES</code>, nên hệ thống mặc định cho ai cũng đi qua.</li>
</ul>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-2-vai-tro/01-an-nut-ui-khong-chan.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node chay/sec-3-2-vai-tro/01-an-nut-ui-khong-chan.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, email TEXT);' +
  'CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT, capacity INTEGER);' +
  'CREATE TABLE bookings (id INTEGER PRIMARY KEY, room_id INTEGER, owner_id INTEGER, status TEXT);' +
  'CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, message TEXT);'
);

db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(1, 'an', 'student', 'an.sv@fpt.edu.vn');
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(2, 'co_lan', 'lecturer', 'lan.gv@fpt.edu.vn');
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(3, 'admin_huy', 'admin', 'huy.admin@fpt.edu.vn');

db.prepare('INSERT INTO rooms VALUES (?, ?, ?)').run(1, 'Lab-B301', 40);
db.prepare('INSERT INTO rooms VALUES (?, ?, ?)').run(2, 'Lab-B305', 30);

db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?)').run(101, 1, 1, 'PENDING');
db.prepare('INSERT INTO audit_logs VALUES (?, ?)').run(1, 'admin_huy rotated API key at 09:00');

<span class="tok-comment">// Phiên đăng nhập hợp lệ (xác thực AuthN hoàn toàn thật — không giả mạo token)</span>
const sessions = {
  'Bearer token-an': { id: 1, username: 'an', role: 'student' },
  'Bearer token-colan': { id: 2, username: 'co_lan', role: 'lecturer' },
  'Bearer token-admin': { id: 3, username: 'admin_huy', role: 'admin' },
};

<span class="tok-comment">// 1) Giả lập giao diện React: ẨN sạch mọi nút giảng viên / quản trị với sinh viên</span>
function renderVisibleButtonsOnUI(user) {
  const buttons = ['Xem lich cua toi', 'Dat phong moi'];
  if (user.role === 'lecturer' || user.role === 'admin') {
    buttons.push('Duyet lich dat phong');
  }
  if (user.role === 'admin') {
    buttons.push('Xoa phong lab', 'Xuat danh sach email', 'Xem nhat ky he thong');
  }
  return buttons;
}

<span class="tok-comment">// 2) Giả lập backend chứa 4 lỗ hổng BFLA kinh điển</span>
const PROTECTED_ROUTES = {
  'GET /api/admin/users': ['admin'],
  <span class="tok-comment">// Quên khai báo POST /api/admin/users/export và GET /api/admin/audit-logs -&gt; mặc định cho qua!</span>
};

function handleRequestVulnerable(req) {
  const user = sessions[req.headers.authorization];
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  <span class="tok-comment">// Lỗi mặc định cho qua (default-allow): tuyến không nằm trong bảng thì lọt thẳng qua</span>
  const routeKey = &#96;&#36;{req.method} &#36;{req.path}&#96;;
  const allowedRoles = PROTECTED_ROUTES[routeKey];
  if (allowedRoles &amp;&amp; !allowedRoles.includes(user.role)) {
    return { status: 403, body: { error: 'FORBIDDEN' } };
  }

  <span class="tok-comment">// Lỗ 1: UI đã ẩn nút Xoá phòng, nhưng API chỉ kiểm đăng nhập, quên kiểm role === 'admin'</span>
  if (req.method === 'DELETE' &amp;&amp; req.path === '/api/admin/rooms/1') {
    db.prepare('DELETE FROM rooms WHERE id = ?').run(1);
    return { status: 200, body: { deletedRoomId: 1, by: user.username } };
  }

  <span class="tok-comment">// Lỗ 2: Tin vào header X-User-Role do client gửi lên thay vì đọc từ phiên/CSDL</span>
  if (req.method === 'POST' &amp;&amp; req.path === '/api/bookings/101/approve') {
    const claimedRole = req.headers['x-user-role'];
    if (claimedRole !== 'lecturer' &amp;&amp; claimedRole !== 'admin') {
      return { status: 403, body: { error: 'LECTURER_ONLY' } };
    }
    db.prepare("UPDATE bookings SET status = 'APPROVED' WHERE id = ?").run(101);
    return { status: 200, body: { bookingId: 101, status: 'APPROVED', approvedBy: user.username } };
  }

  <span class="tok-comment">// Lỗ 3: Khoá GET /api/admin/users nhưng quên khoá tuyến phụ POST /api/admin/users/export</span>
  if (req.method === 'POST' &amp;&amp; req.path === '/api/admin/users/export') {
    const rows = db.prepare('SELECT username, role, email FROM users').all();
    return { status: 200, body: { count: rows.length, users: rows } };
  }

  <span class="tok-comment">// Lỗ 4: Tuyến mới thêm chưa đăng ký vào PROTECTED_ROUTES -&gt; lọt qua vì default-allow</span>
  if (req.method === 'GET' &amp;&amp; req.path === '/api/admin/audit-logs') {
    const logs = db.prepare('SELECT * FROM audit_logs').all();
    return { status: 200, body: { logs } };
  }

  return { status: 404, body: { error: 'NOT_FOUND' } };
}

const an = sessions['Bearer token-an'];
console.log('=== Giao dien React hien thi cho sinh vien "an" ===');
console.log('Cac nut hien tren man hinh:', renderVisibleButtonsOnUI(an));

console.log('&#92;n=== Sinh vien "an" bo qua UI, goi thang 4 API bang script/curl ===');
const r1 = handleRequestVulnerable({
  method: 'DELETE',
  path: '/api/admin/rooms/1',
  headers: { authorization: 'Bearer token-an' },
});
console.log('[1] DELETE /api/admin/rooms/1 (quen kiem role):', r1.status, JSON.stringify(r1.body));

const r2 = handleRequestVulnerable({
  method: 'POST',
  path: '/api/bookings/101/approve',
  headers: { authorization: 'Bearer token-an', 'x-user-role': 'lecturer' },
});
console.log('[2] POST /api/bookings/101/approve (gia header x-user-role):', r2.status, JSON.stringify(r2.body));

const r3 = handleRequestVulnerable({
  method: 'POST',
  path: '/api/admin/users/export',
  headers: { authorization: 'Bearer token-an' },
});
console.log('[3] POST /api/admin/users/export (quen khoa tuyen phu):', r3.status, JSON.stringify(r3.body));

const r4 = handleRequestVulnerable({
  method: 'GET',
  path: '/api/admin/audit-logs',
  headers: { authorization: 'Bearer token-an' },
});
console.log('[4] GET /api/admin/audit-logs (lot qua vi default-allow):', r4.status, JSON.stringify(r4.body));

console.log('&#92;n=== Hau qua trong CSDL sau khi sinh vien "an" goi thang API ===');
console.log('Phong lab con lai:', JSON.stringify(db.prepare('SELECT * FROM rooms').all()));
console.log('Trang thai lich #101:', JSON.stringify(db.prepare('SELECT * FROM bookings WHERE id = 101').get()));</code></pre>

<div class="out">=== Giao dien React hien thi cho sinh vien "an" ===
Cac nut hien tren man hinh: [ 'Xem lich cua toi', 'Dat phong moi' ]

=== Sinh vien "an" bo qua UI, goi thang 4 API bang script/curl ===
[1] DELETE /api/admin/rooms/1 (quen kiem role): 200 {"deletedRoomId":1,"by":"an"}
[2] POST /api/bookings/101/approve (gia header x-user-role): 200 {"bookingId":101,"status":"APPROVED","approvedBy":"an"}
[3] POST /api/admin/users/export (quen khoa tuyen phu): 200 {"count":3,"users":[{"username":"an","role":"student","email":"an.sv@fpt.edu.vn"},{"username":"co_lan","role":"lecturer","email":"lan.gv@fpt.edu.vn"},{"username":"admin_huy","role":"admin","email":"huy.admin@fpt.edu.vn"}]}
[4] GET /api/admin/audit-logs (lot qua vi default-allow): 200 {"logs":[{"id":1,"message":"admin_huy rotated API key at 09:00"}]}

=== Hau qua trong CSDL sau khi sinh vien "an" goi thang API ===
Phong lab con lai: [{"id":2,"name":"Lab-B305","capacity":30}]
Trang thai lich #101: {"id":101,"room_id":1,"owner_id":1,"status":"APPROVED"}</div>

<p>Đọc kỹ kết quả vừa in ra. Trên giao diện React, sinh viên <code>an</code> chỉ thấy đúng hai nút vô hại — không hề có một nút quản trị nào. Vậy mà chỉ với 4 request gọi thẳng vào API, <code>an</code> đã xoá sổ phòng <code>Lab-B301</code> trong SQLite, tự duyệt lịch <code>#101</code> của chính mình, tải sạch email của mọi người dùng và đọc nhật ký hệ thống. Còn một kiểu leo thang vai trò thứ 5 cực kỳ phổ biến nữa — lén gửi thêm <code>"role": "admin"</code> trong JSON cập nhật hồ sơ <code>PATCH /api/me</code> — ta sẽ mổ xẻ riêng dưới tên <strong>Mass Assignment (gán hàng loạt)</strong> ở <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>.</p>

<h3>Thiết kế RBAC đứng vững: tách Vai trò khỏi Quyền và mặc định từ chối</h3>
<p>Để hệ thống phân quyền chức năng đứng vững khi sản phẩm lớn dần qua nhiều tháng, bạn cần ba trụ cột đi cùng nhau: <strong>RBAC theo quyền nguyên tử (Permission-based RBAC)</strong>, cơ chế <strong>mặc định từ chối (Deny-by-default / fail-closed)</strong>, và <strong>một nguồn sự thật duy nhất ở máy chủ (Single Source of Truth)</strong>.</p>

<p><strong>Liên tưởng đời thường — chức danh nhân viên vs. từng chiếc chìa khoá cửa:</strong> hãy tưởng tượng một toà nhà trường đại học mà trên mỗi cánh cửa người ta dán tờ giấy ghi tay danh sách chức danh: <em>"Trưởng khoa, Phó khoa, Giảng viên."</em> Sáu tháng sau, nhà trường tuyển thêm <strong>Trợ giảng (TA — Teaching Assistant)</strong> được phép duyệt lịch phòng lab nhưng không được xoá phòng. Nếu bạn rải câu lệnh <code>if (user.role === 'lecturer' || user.role === 'admin')</code> ở 40 tệp controller khác nhau, bạn phải đi lùng sửa đủ 40 chỗ — sót một chỗ là lỗi tính năng hoặc hổng bảo mật. Thay vào đó, hãy gắn cho mỗi cánh cửa đúng MỘT tên ổ khoá — tức một <strong>Quyền (Permission)</strong> như <code>booking:approve</code> hay <code>room:delete</code> — rồi lập DUY NHẤT một tủ chìa khoá trung tâm (<code>ROLE_PERMISSIONS</code>) quy định mỗi <strong>Vai trò (Role)</strong> được cầm những chìa nào. Khi thêm vai trò <code>ta</code>, bạn chỉ thêm <strong>đúng một dòng</strong> trong bảng trung tâm, không phải đụng vào một dòng code handler nào cả.</p>

<div class="callout ok"><strong>Giải thích nhanh cú pháp JavaScript dùng trong các Demo 2–4:</strong> đây là 5 thành phần có sẵn trong JavaScript/Node.js mà dự án backend đi làm dùng hằng ngày:<br>
1) <code>new Set(['a', 'b'])</code> là tập hợp các giá trị không trùng lặp, kiểm tra phần tử có mặt hay không cực gọn và nhanh bằng <code>set.has('a')</code>.<br>
2) <code>Object.freeze({ ... })</code> đóng băng đối tượng ở tầng ngoài cùng để mã ở chỗ khác không thể vô tình thêm bớt hay sửa bảng vai trò lúc ứng dụng đang chạy.<br>
3) <code>new Map()</code> là bảng tra cứu khoá–giá trị sạch sẽ (<code>routes.set(key, val)</code> và <code>routes.get(key)</code>), không bị dính các thuộc tính thừa kế từ <code>Object.prototype</code> như object thường.<br>
4) <code>Buffer</code>, <code>base64url</code> và <code>HMAC</code> (dùng ở Demo 3–4): <code>Buffer</code> biểu diễn chuỗi byte thô trong Node.js; <code>base64url</code> chỉ là <strong>cách mã hoá chữ sang chuỗi an toàn cho URL (encoding), KHÔNG phải mã hoá bảo mật (encryption)</strong> — ai cũng giải mã đọc được nội dung bên trong; còn <code>HMAC</code> (<code>crypto.createHmac('sha256', SECRET)</code>) là chữ ký mật mã tạo bằng khoá bí mật của máy chủ để phát hiện dữ liệu bị sửa trộm.<br>
5) <code>node:test</code> và <code>node:assert/strict</code> (dùng ở Demo 4): bộ chạy kiểm thử và hàm khẳng định kết quả (<code>assert.equal(...)</code>) tích hợp sẵn trong Node.js, không cần cài thư viện ngoài.</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Xác thực &amp; Dữ liệu tươi</span><span class="lz-v">Trừ tuyến được đánh dấu công khai tường minh (<code>{ public: true }</code>), máy chủ phải xác minh token/phiên <em>trước tiên</em> (khách chưa đăng nhập luôn nhận <code>401 UNAUTHENTICATED</code> — không để lộ tuyến nào bị thiếu policy), rồi đọc <code>role</code>, <code>enabled</code>, <code>role_version</code> hiện hành từ CSDL máy chủ. Phớt lờ hoàn toàn header <code>X-User-Role</code> từ client.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Chốt mặc định từ chối</span><span class="lz-v">Mọi tuyến không công khai BẮT BUỘC khai báo <code>{ permission: '...' }</code> rõ ràng. Thiếu chính sách ⇒ đóng an toàn bằng mã lỗi chung <code>403 FORBIDDEN</code> trả cho client (kể cả với admin) và ghi chi tiết <code>POLICY_MISSING</code> vào log nội bộ máy chủ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · RBAC theo Permission</span><span class="lz-v">Tra <code>user.role</code> qua bảng trung tâm <code>ROLE_PERMISSIONS</code> và kiểm tra <code>perms.has(requiredPermission)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · ABAC &amp; Quyền bản ghi</span><span class="lz-v">Bên trong service/truy vấn, kiểm tra thêm thuộc tính ngữ cảnh (cùng khoa/tổ chức) và quyền sở hữu bản ghi (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>).</span></div>
</div>

<p>Giờ hãy chạy Demo 2 để bắn lại đúng các đòn tấn công ở Demo 1 vào bộ định tuyến đã tăng cứng. Để ý hai chi tiết sống còn ở tuyến <code>/api/admin/audit-logs</code> bị quên khai báo chính sách: thứ nhất, khách chưa đăng nhập nhận ngay <code>401 UNAUTHENTICATED</code> (không trả <code>403</code> và không lộ rằng tuyến đó bị thiếu cấu hình); thứ hai, ngay cả <code>admin_huy</code> đã đăng nhập cũng chỉ nhận mã lỗi chung <code>403 FORBIDDEN</code> trong khi máy chủ ghi rõ <code>POLICY_MISSING</code> vào log nội bộ để đội vận hành xử lý! Và để ý vai trò mới <code>ta_minh</code> hoạt động trơn tru mà không cần sửa bất kỳ handler nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-2-vai-tro/02-rbac-permission-va-deny-by-default.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node chay/sec-3-2-vai-tro/02-rbac-permission-va-deny-by-default.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, email TEXT);' +
  'CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT, capacity INTEGER);' +
  'CREATE TABLE bookings (id INTEGER PRIMARY KEY, room_id INTEGER, owner_id INTEGER, status TEXT);' +
  'CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, message TEXT);'
);

db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(1, 'an', 'student', 'an.sv@fpt.edu.vn');
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(2, 'co_lan', 'lecturer', 'lan.gv@fpt.edu.vn');
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(3, 'admin_huy', 'admin', 'huy.admin@fpt.edu.vn');
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(4, 'ta_minh', 'ta', 'minh.ta@fpt.edu.vn');

db.prepare('INSERT INTO rooms VALUES (?, ?, ?)').run(1, 'Lab-B301', 40);
db.prepare('INSERT INTO rooms VALUES (?, ?, ?)').run(2, 'Lab-B305', 30);
db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?)').run(101, 1, 1, 'PENDING');
db.prepare('INSERT INTO audit_logs VALUES (?, ?)').run(1, 'admin_huy rotated API key at 09:00');

<span class="tok-comment">// Bảng ánh xạ Role -&gt; Permissions (nguồn sự thật duy nhất)</span>
<span class="tok-comment">// Thêm vai trò mới "ta" (trợ giảng) chỉ cần khai báo ở đây, không sửa code từng handler!</span>
const ROLE_PERMISSIONS = Object.freeze({
  student: new Set(['booking:read_own', 'booking:create']),
  ta: new Set(['booking:read_own', 'booking:create', 'booking:approve']),
  lecturer: new Set(['booking:read_own', 'booking:create', 'booking:approve']),
  admin: new Set([
    'booking:read_own',
    'booking:create',
    'booking:approve',
    'room:delete',
    'user:export',
    'audit:read',
  ]),
});

<span class="tok-comment">// Phiên chỉ giữ userId — role luôn đọc tươi từ CSDL ở máy chủ</span>
const sessions = {
  'Bearer token-an': { userId: 1 },
  'Bearer token-colan': { userId: 2 },
  'Bearer token-admin': { userId: 3 },
  'Bearer token-taminh': { userId: 4 },
};

<span class="tok-comment">// Router mặc định từ chối: mọi route bắt buộc khai báo quyền (hoặc public: true)</span>
const routes = new Map();

function registerRoute(method, path, policy, handler) {
  routes.set(&#96;&#36;{method} &#36;{path}&#96;, { policy, handler });
}

registerRoute('DELETE', '/api/admin/rooms/1', { permission: 'room:delete' }, (ctx) =&gt; {
  db.prepare('DELETE FROM rooms WHERE id = ?').run(1);
  return { status: 200, body: { deletedRoomId: 1, by: ctx.user.username } };
});

registerRoute('POST', '/api/bookings/101/approve', { permission: 'booking:approve' }, (ctx) =&gt; {
  db.prepare("UPDATE bookings SET status = 'APPROVED' WHERE id = ?").run(101);
  return { status: 200, body: { bookingId: 101, status: 'APPROVED', approvedBy: ctx.user.username } };
});

registerRoute('POST', '/api/admin/users/export', { permission: 'user:export' }, () =&gt; {
  const rows = db.prepare('SELECT username, role, email FROM users').all();
  return { status: 200, body: { count: rows.length } };
});

<span class="tok-comment">// Cố ý giả lập dev thêm tuyến mới nhưng QUÊN khai báo policy -&gt; fail-closed!</span>
registerRoute('GET', '/api/admin/audit-logs', null, () =&gt; {
  const logs = db.prepare('SELECT * FROM audit_logs').all();
  return { status: 200, body: { logs } };
});

<span class="tok-comment">// Log nội bộ trên máy chủ (không trả chi tiết cấu hình về cho client)</span>
const internalLogs = [];

function handleRequestSecure(req) {
  const entry = routes.get(&#96;&#36;{req.method} &#36;{req.path}&#96;);
  if (!entry) return { status: 404, body: { error: 'NOT_FOUND' } };

  <span class="tok-comment">// Tuyến được đánh dấu công khai tường minh (vd /api/public/...)</span>
  if (entry.policy?.public === true) {
    return entry.handler({ user: null, req });
  }

  <span class="tok-comment">// Chốt 1: Xác thực trước + đọc role tươi từ CSDL (phớt lờ mọi header giả từ client)</span>
  const session = sessions[req.headers?.authorization];
  if (!session) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const user = db.prepare('SELECT id, username, role FROM users WHERE id = ?').get(session.userId);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  <span class="tok-comment">// Chốt 2: Deny-by-default — thiếu policy thì đóng an toàn, trả mã chung 403 và ghi log nội bộ</span>
  if (!entry.policy || !entry.policy.permission) {
    internalLogs.push(&#96;POLICY_MISSING &#36;{req.method} &#36;{req.path} (actor=&#36;{user.username})&#96;);
    return { status: 403, body: { error: 'FORBIDDEN' } };
  }

  <span class="tok-comment">// Chốt 3: Kiểm tra quyền nguyên tử (permission) của vai trò</span>
  const perms = ROLE_PERMISSIONS[user.role] || new Set();
  if (!perms.has(entry.policy.permission)) {
    return { status: 403, body: { error: 'FORBIDDEN' } };
  }

  return entry.handler({ user, req });
}

console.log('=== Khach an danh &amp; sinh vien "an" thu lai cac don tan cong ===');
const cases = [
  ['[0] khach chua dang nhap -&gt; GET /api/admin/audit-logs (quen policy)', { method: 'GET', path: '/api/admin/audit-logs', headers: {} }],
  ['[1] an -&gt; DELETE /api/admin/rooms/1', { method: 'DELETE', path: '/api/admin/rooms/1', headers: { authorization: 'Bearer token-an' } }],
  ['[2] an (gia header) -&gt; POST /api/bookings/101/approve', { method: 'POST', path: '/api/bookings/101/approve', headers: { authorization: 'Bearer token-an', 'x-user-role': 'lecturer' } }],
  ['[3] an -&gt; POST /api/admin/users/export', { method: 'POST', path: '/api/admin/users/export', headers: { authorization: 'Bearer token-an' } }],
  ['[4] an -&gt; GET /api/admin/audit-logs (quen policy)', { method: 'GET', path: '/api/admin/audit-logs', headers: { authorization: 'Bearer token-an' } }],
  ['[5] admin_huy -&gt; GET /api/admin/audit-logs (quen policy)', { method: 'GET', path: '/api/admin/audit-logs', headers: { authorization: 'Bearer token-admin' } }],
];
for (const [label, req] of cases) {
  const res = handleRequestSecure(req);
  console.log(&#96;&#36;{label}:&#96;, res.status, JSON.stringify(res.body));
}

console.log('&#92;n=== Cac vai tro hop le goi dung quyen cua minh ===');
const okCases = [
  ['[6] ta_minh (vai tro moi) -&gt; POST /api/bookings/101/approve', { method: 'POST', path: '/api/bookings/101/approve', headers: { authorization: 'Bearer token-taminh' } }],
  ['[7] ta_minh -&gt; DELETE /api/admin/rooms/1 (vuot quyen)', { method: 'DELETE', path: '/api/admin/rooms/1', headers: { authorization: 'Bearer token-taminh' } }],
  ['[8] admin_huy -&gt; DELETE /api/admin/rooms/1', { method: 'DELETE', path: '/api/admin/rooms/1', headers: { authorization: 'Bearer token-admin' } }],
];
for (const [label, req] of okCases) {
  const res = handleRequestSecure(req);
  console.log(&#96;&#36;{label}:&#96;, res.status, JSON.stringify(res.body));
}

console.log('&#92;n=== Log noi bo tren may chu (chi dev/ops thay, khong tra ve client) ===');
for (const line of internalLogs) {
  console.log('[INTERNAL]', line);
}</code></pre>

<div class="out">=== Khach an danh &amp; sinh vien "an" thu lai cac don tan cong ===
[0] khach chua dang nhap -&gt; GET /api/admin/audit-logs (quen policy): 401 {"error":"UNAUTHENTICATED"}
[1] an -&gt; DELETE /api/admin/rooms/1: 403 {"error":"FORBIDDEN"}
[2] an (gia header) -&gt; POST /api/bookings/101/approve: 403 {"error":"FORBIDDEN"}
[3] an -&gt; POST /api/admin/users/export: 403 {"error":"FORBIDDEN"}
[4] an -&gt; GET /api/admin/audit-logs (quen policy): 403 {"error":"FORBIDDEN"}
[5] admin_huy -&gt; GET /api/admin/audit-logs (quen policy): 403 {"error":"FORBIDDEN"}

=== Cac vai tro hop le goi dung quyen cua minh ===
[6] ta_minh (vai tro moi) -&gt; POST /api/bookings/101/approve: 200 {"bookingId":101,"status":"APPROVED","approvedBy":"ta_minh"}
[7] ta_minh -&gt; DELETE /api/admin/rooms/1 (vuot quyen): 403 {"error":"FORBIDDEN"}
[8] admin_huy -&gt; DELETE /api/admin/rooms/1: 200 {"deletedRoomId":1,"by":"admin_huy"}

=== Log noi bo tren may chu (chi dev/ops thay, khong tra ve client) ===
[INTERNAL] POLICY_MISSING GET /api/admin/audit-logs (actor=an)
[INTERNAL] POLICY_MISSING GET /api/admin/audit-logs (actor=admin_huy)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình đã chặn vai trò trong React Router hoặc Next.js Middleware một chỗ cho gọn rồi, API bên trong khỏi cần kiểm lại!"</strong> Trong câu đó ẩn tới hai cái bẫy. Thứ nhất, React Router chạy ngay trên trình duyệt của người dùng — chỉ cần một lệnh <code>curl</code> là bỏ qua hoàn toàn. Thứ hai, ngay cả middleware định tuyến phía máy chủ (như <code>middleware.ts</code> của Next.js hay luật theo tiền tố đường dẫn ở API Gateway) cũng <em>không bao giờ</em> được làm lớp phòng thủ duy nhất: chỉ cần lệch mẫu đường dẫn, một đường gọi nội bộ, hay một lỗ hổng ở framework (như <strong>CVE-2025-29927</strong> của Next.js ở phần dưới) là kẻ xấu đi thẳng qua cổng ngoài vào tận handler. Hãy luôn kiểm lại xác thực và quyền ngay tại tuyến API hoặc lớp truy cập dữ liệu (Data Access Layer).</p></div>

<h3>Khi RBAC thuần chưa đủ: thu hồi vai trò cũ (Stale JWT) và kết hợp ABAC</h3>
<p>Ngay khi đội ngũ đã chuyển sang RBAC theo quyền nguyên tử, hai vấn đề hóc búa ngoài thực tế gần như chắc chắn sẽ xuất hiện — và người phỏng vấn rất thích hỏi sâu vào cả hai:</p>

<p><strong>1. Vấn đề token giữ vai trò cũ (Stale JWT / Revoked Role):</strong> giả sử <code>cu_admin</code> đang là quản trị viên, đăng nhập lúc 8 giờ sáng và nhận một token đã ký (như JWT — sẽ học kỹ cơ chế bên trong ở <a href="/courses/web-security/learn?lessonSlug=sec-4-3-jwt">Bài 4.3</a>) chứa <code>{ sub: 1, role: "admin" }</code>. Lúc 8 giờ 15, người này rời dự án nên quản trị hệ thống hạ quyền <code>cu_admin</code> xuống <code>student</code> trong PostgreSQL. Nếu middleware chỉ kiểm tra chữ ký mật mã của token rồi tin ngay vào <code>claims.role</code> nằm bên trong token, <code>cu_admin</code> vẫn giữ trọn quyền admin cho tới khi token hết hạn — và nếu luồng làm mới token (<code>/auth/refresh</code>) cũng quên kiểm tra thu hồi thì token cũ còn tự gia hạn được nhiều ngày! Cách vá gọn và dứt điểm là thêm cột số nguyên <strong><code>role_version</code></strong> (phiên bản quyền/phiên) trong bảng <code>users</code>: nhúng <code>rv</code> vào token lúc ký, tăng <code>role_version</code> lên 1 mỗi khi đổi vai trò hoặc đổi mật khẩu, rồi đối chiếu <code>claims.rv !== user.role_version</code> trên các request được bảo vệ lẫn tuyến refresh. <strong>Cần hiểu rõ đánh đổi kiến trúc ở đây:</strong> đối chiếu <code>role_version</code> với CSDL ở mọi request đồng nghĩa bạn đánh đổi tính <em>vô trạng thái thuần (stateless)</em> của JWT — mỗi request tốn thêm một lần tra CSDL hoặc cache. Ngoài thực tế, các đội ngũ cân bằng tốc độ và thu hồi tức thì bằng hai cách quen thuộc: lưu cache <code>(userId → role_version, role)</code> trong Redis với thời hạn ngắn (TTL) rồi xoá/cập nhật ngay khoá cache khi đổi quyền; hoặc giữ access token sống thật ngắn (5–15 phút) đi kèm refresh token, buộc tuyến <code>/auth/refresh</code> (và các API quản trị nhạy cảm) kiểm khớp <code>role_version</code> trực tiếp với CSDL/Redis.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Ký token (<code>rv = 1</code>)</span><span class="lz-d"><code>cu_admin</code> đăng nhập với vai trò <code>admin</code>; máy chủ ký access token mang payload <code>{ sub: 1, role: "admin", rv: 1 }</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Hạ quyền (<code>rv: 1 → 2</code>)</span><span class="lz-d">Quản trị viên hạ quyền <code>cu_admin</code> xuống <code>student</code> trong CSDL, tăng <code>role_version</code> từ <code>1</code> lên <code>2</code> và xoá cache phiên bản (nếu có).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Request cũ bị <code>401</code></span><span class="lz-d"><code>cu_admin</code> gửi lại token cũ (<code>rv = 1</code>); máy chủ đối chiếu thấy <code>1 !== 2</code> và lập tức chặn bằng <code>401 SESSION_REVOKED</code>.</span></div>
</div>

<p><strong>2. Bùng nổ vai trò (Role Explosion) và luật theo ngữ cảnh (RBAC → ABAC / ReBAC):</strong> hãy hình dung trường FPTU có hai bộ môn: Kỹ thuật phần mềm (<code>SE</code>) và Trí tuệ nhân tạo (<code>AI</code>). Cả <code>co_lan</code> (khoa <code>SE</code>) và <code>thay_nam</code> (khoa <code>AI</code>) đều có vai trò <code>lecturer</code> và quyền <code>booking:approve</code>. Nếu chỉ dùng RBAC thuần, <code>thay_nam</code> hoàn toàn duyệt được lịch của phòng lab thuộc khoa <code>SE</code>! Nếu cố dùng RBAC thuần để tách, bạn sẽ phải đẻ ra hàng chục vai trò như <code>lecturer_se</code>, <code>lecturer_ai</code>, <code>ta_se</code>, <code>ta_ai</code>, <code>lecturer_se_buoi_toi</code>… gọi là <strong>Role Explosion (bùng nổ vai trò)</strong>. Giải pháp đúng là xếp thêm lớp <strong>ABAC (Attribute-Based Access Control — phân quyền dựa trên thuộc tính)</strong> lên trên RBAC: RBAC kiểm tra <em>hành động</em> vai trò được làm (<code>booking:approve</code>), còn ABAC kiểm tra <em>thuộc tính</em> của người gọi, tài nguyên và ngữ cảnh (<code>actor.department === room.department</code>).</p>

<table>
  <thead>
    <tr>
      <th>Mô hình</th>
      <th>Cách ra quyết định quyền</th>
      <th>Phù hợp nhất khi nào</th>
      <th>Giới hạn chính</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>RBAC</strong> (Theo vai trò)</td>
      <td><code>Người dùng → Vai trò → Tập quyền</code></td>
      <td>Phần lớn web app và trang quản trị (sinh viên, trợ giảng, giảng viên, admin).</td>
      <td>Khó diễn đạt điều kiện theo ngữ cảnh/tài nguyên cụ thể nếu không đẻ thêm quá nhiều vai trò.</td>
    </tr>
    <tr>
      <td><strong>ABAC</strong> (Theo thuộc tính)</td>
      <td>Luật so sánh thuộc tính của người gọi, tài nguyên, hành động và môi trường (khoa, trạng thái, khung giờ).</td>
      <td>Duyệt đơn theo khoa/phòng ban, chính sách doanh nghiệp, phân tách đa khách hàng (multi-tenant).</td>
      <td>Khó kiểm kê "ai đang truy cập được tài nguyên X" nếu quy tắc điều kiện viết rối rắm.</td>
    </tr>
    <tr>
      <td><strong>ReBAC</strong> (Theo quan hệ)</td>
      <td>Đồ thị quan hệ (vd người dùng là <em>người chỉnh sửa</em> của thư mục <em>chứa</em> tài liệu đó).</td>
      <td>Công cụ cộng tác như Google Docs, kho GitHub, không gian Notion.</td>
      <td>Cần duyệt đồ thị hoặc dùng bộ máy chuyên dụng (như OpenFGA, SpiceDB).</td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-2-vai-tro-a2.webp" alt="Đường ống phân quyền 4 tầng ở máy chủ: cổng xác thực, chốt kiểm phiên bản quyền từ cơ sở dữ liệu loại bỏ token cũ, bộ ánh xạ vai trò sang các quyền nguyên tử, và khiên đối chiếu thuộc tính trước khi mở kho dữ liệu."></p>
<p><em>Hình trên:</em> cách đường ống phân quyền trong hệ thống thật xếp lớp gọn gàng — yêu cầu đi qua cổng xác thực, được đối chiếu con dấu phiên bản quyền từ cơ sở dữ liệu (loại bỏ ngay token cũ đã bị thu hồi), đổi vai trò thành tập chìa khoá quyền nguyên tử, và cuối cùng qua khiên đối chiếu thuộc tính khoa/tổ chức trước khi mở kho dữ liệu.</p>

<div class="callout ok"><strong>Giải thích nhanh cú pháp mật mã trong Demo 3:</strong> ta dùng mô-đun có sẵn <code>node:crypto</code> để ký token HMAC-SHA256 gọn nhẹ và so chữ ký bằng <code>crypto.timingSafeEqual(a, b)</code> (sau khi kiểm <code>a.length === b.length</code>). Khác với toán tử <code>===</code> thường dừng ngay ở byte khác đầu tiên (có thể làm rò rỉ thông tin qua chênh lệch thời gian phản hồi — timing attack), <code>timingSafeEqual</code> luôn so hết toàn bộ các byte trong thời gian hằng định.</div>

<p>Hãy chạy Demo 3 để thấy cả hai tình huống — token admin cũ sau khi bị hạ quyền và giảng viên khác khoa duyệt chéo phòng — hỏng trước rồi bị chặn gọn gàng như thế nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-2-vai-tro/03-thu-hoi-quyen-va-abac.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node chay/sec-3-2-vai-tro/03-thu-hoi-quyen-va-abac.mjs</span>
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const SECRET = 'demo-local-only-secret-key';

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return &#96;&#36;{data}.&#36;{sig}&#96;;
}

function verifyToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
}

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, department TEXT, role_version INTEGER, enabled INTEGER);' +
  'CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT, department TEXT);'
);

db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(1, 'cu_admin', 'admin', 'SE', 1, 1);
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(2, 'co_lan', 'lecturer', 'SE', 1, 1);
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(3, 'thay_nam', 'lecturer', 'AI', 1, 1);
db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(4, 'admin_huy', 'admin', 'ALL', 1, 1);

db.prepare('INSERT INTO rooms VALUES (?, ?, ?)').run(10, 'Lab-SE-301', 'SE');
db.prepare('INSERT INTO rooms VALUES (?, ?, ?)').run(20, 'Lab-AI-402', 'AI');

<span class="tok-comment">// --- PHẦN A: Stale JWT (token giữ role cũ sau khi admin đã bị hạ quyền) ---</span>
const oldAdminToken = signToken({ sub: 1, role: 'admin', rv: 1 });

<span class="tok-comment">// Sau đó hệ thống hạ quyền cu_admin -&gt; student và tăng role_version lên 2</span>
db.prepare("UPDATE users SET role = 'student', role_version = role_version + 1 WHERE id = ?").run(1);

<span class="tok-comment">// Cách LỖ HỔNG: chỉ kiểm chữ ký + enabled, tin thẳng claims.role trong token, KHÔNG so role_version</span>
function deleteRoomStaleTokenBug(token, roomId) {
  const claims = verifyToken(token);
  if (!claims) return { status: 401, body: { error: 'INVALID_TOKEN' } };
  const row = db.prepare('SELECT enabled FROM users WHERE id = ?').get(claims.sub);
  if (!row || !row.enabled) return { status: 401, body: { error: 'ACCOUNT_DISABLED' } };

  if (claims.role !== 'admin') return { status: 403, body: { error: 'FORBIDDEN' } };
  return { status: 200, body: { warning: 'DELETED_WITH_STALE_TOKEN', roomId, actorId: claims.sub } };
}

<span class="tok-comment">// Cách ĐÃ VÁ: so role_version trong token với CSDL + dùng role tươi từ CSDL</span>
function deleteRoomFixed(token, roomId) {
  const claims = verifyToken(token);
  if (!claims) return { status: 401, body: { error: 'INVALID_TOKEN' } };
  const user = db.prepare('SELECT id, username, role, role_version, enabled FROM users WHERE id = ?').get(claims.sub);
  if (!user || !user.enabled) return { status: 401, body: { error: 'ACCOUNT_DISABLED' } };

  if (claims.rv !== user.role_version) {
    return { status: 401, body: { error: 'SESSION_REVOKED' } };
  }
  if (user.role !== 'admin') {
    return { status: 403, body: { error: 'FORBIDDEN', currentRole: user.role } };
  }
  return { status: 200, body: { deletedRoomId: roomId, by: user.username } };
}

console.log('=== PHAN A: Ha quyen cu_admin (admin -&gt; student, role_version 1 -&gt; 2) ===');
console.log('[LO HONG] Token cu goi DELETE room 10:', JSON.stringify(deleteRoomStaleTokenBug(oldAdminToken, 10)));
console.log('[DA VA]   Token cu goi DELETE room 10:', JSON.stringify(deleteRoomFixed(oldAdminToken, 10)));
const newStudentToken = signToken({ sub: 1, role: 'student', rv: 2 });
console.log('[DA VA]   Token moi (rv=2) goi DELETE:', JSON.stringify(deleteRoomFixed(newStudentToken, 10)));

<span class="tok-comment">// --- PHẦN B: RBAC thuần không đủ -&gt; kết hợp ABAC (kiểm thuộc tính khoa/bộ môn) ---</span>
function approveRoomSchedule(actorId, roomId) {
  const actor = db.prepare('SELECT id, username, role, department FROM users WHERE id = ?').get(actorId);
  const room = db.prepare('SELECT id, name, department FROM rooms WHERE id = ?').get(roomId);
  if (!actor || !room) return { status: 404, body: { error: 'NOT_FOUND' } };

  <span class="tok-comment">// Tầng 1 (RBAC): vai trò có quyền duyệt lịch không?</span>
  if (actor.role !== 'lecturer' &amp;&amp; actor.role !== 'admin') {
    return { status: 403, body: { error: 'ROLE_FORBIDDEN' } };
  }
  <span class="tok-comment">// Tầng 2 (ABAC): thuộc tính bộ môn của giảng viên phải khớp bộ môn của phòng (trừ admin)</span>
  if (actor.role !== 'admin' &amp;&amp; actor.department !== room.department) {
    return {
      status: 403,
      body: { error: 'DEPARTMENT_MISMATCH', actorDept: actor.department, roomDept: room.department },
    };
  }
  return { status: 200, body: { approved: room.name, by: actor.username } };
}

console.log('&#92;n=== PHAN B: RBAC + ABAC (Giang vien chi duyet phong thuoc khoa cua minh) ===');
console.log('[1] thay_nam (AI) duyet Lab-SE-301 (SE):', JSON.stringify(approveRoomSchedule(3, 10)));
console.log('[2] co_lan   (SE) duyet Lab-SE-301 (SE):', JSON.stringify(approveRoomSchedule(2, 10)));
console.log('[3] admin_huy (ALL) duyet Lab-SE-301 (SE):', JSON.stringify(approveRoomSchedule(4, 10)));</code></pre>

<div class="out">=== PHAN A: Ha quyen cu_admin (admin -&gt; student, role_version 1 -&gt; 2) ===
[LO HONG] Token cu goi DELETE room 10: {"status":200,"body":{"warning":"DELETED_WITH_STALE_TOKEN","roomId":10,"actorId":1}}
[DA VA]   Token cu goi DELETE room 10: {"status":401,"body":{"error":"SESSION_REVOKED"}}
[DA VA]   Token moi (rv=2) goi DELETE: {"status":403,"body":{"error":"FORBIDDEN","currentRole":"student"}}

=== PHAN B: RBAC + ABAC (Giang vien chi duyet phong thuoc khoa cua minh) ===
[1] thay_nam (AI) duyet Lab-SE-301 (SE): {"status":403,"body":{"error":"DEPARTMENT_MISMATCH","actorDept":"AI","roomDept":"SE"}}
[2] co_lan   (SE) duyet Lab-SE-301 (SE): {"status":200,"body":{"approved":"Lab-SE-301","by":"co_lan"}}
[3] admin_huy (ALL) duyet Lab-SE-301 (SE): {"status":200,"body":{"approved":"Lab-SE-301","by":"admin_huy"}}</div>

<h3>Trong Express + TypeScript/Prisma (Node.js) và Bên Spring Boot (Java)</h3>
<p>Dưới đây là cách đưa y nguyên kiến trúc của Demo 2 và Demo 3 vào dự án Express + TypeScript/Prisma và dự án Spring Boot thật của bạn. (Hai đoạn mã này chỉ để minh hoạ nên không chạy trong bài; chúng thể hiện đúng hành vi đã chứng minh ở Demo 2 và Demo 3 ở trên.)</p>

<p><strong>Trong Express + TypeScript + Prisma:</strong> để ý mẫu hàm <code>requirePermission(perm)</code> trả về một hàm <code>(req, res, next) =&gt; ...</code> — đây gọi là <em>middleware factory</em> (hàm tạo middleware theo tham số). Nhờ khai báo kiểu hợp (union type) <code>Permission</code> trong TypeScript, nếu bạn gõ nhầm <code>'room:delet'</code>, trình biên dịch sẽ báo đỏ ngay trên IDE trước khi code kịp lên máy chủ!</p>

<pre><code class="language-javascript"><span class="tok-comment">// Minh hoạ Express + TypeScript + Prisma (cùng hành vi với Demo 2 &amp; 3, không chạy trực tiếp ở đây)</span>
type Role = 'student' | 'ta' | 'lecturer' | 'admin';
type Permission = 'booking:create' | 'booking:approve' | 'room:delete' | 'user:export';

const ROLE_PERMISSIONS: Record&lt;Role, ReadonlySet&lt;Permission&gt;&gt; = {
  student: new Set(['booking:create']),
  ta: new Set(['booking:create', 'booking:approve']),
  lecturer: new Set(['booking:create', 'booking:approve']),
  admin: new Set(['booking:create', 'booking:approve', 'room:delete', 'user:export']),
};

<span class="tok-comment">// 1. Xác thực + đối chiếu roleVersion tươi trong PostgreSQL qua Prisma</span>
export async function authenticate(req, res, next) {
  const claims = verifyAccessToken(req.headers.authorization);
  if (!claims) return res.status(401).json({ error: 'UNAUTHENTICATED' });

  const user = await prisma.user.findUnique({
    where: { id: claims.sub },
    select: { id: true, role: true, department: true, roleVersion: true, enabled: true },
  });
  if (!user || !user.enabled) return res.status(401).json({ error: 'UNAUTHENTICATED' });
  if (claims.rv !== user.roleVersion) return res.status(401).json({ error: 'SESSION_REVOKED' });

  req.user = user; <span class="tok-comment">// Vai trò lấy từ CSDL — không bao giờ tin req.body hay X-User-Role</span>
  return next();
}

<span class="tok-comment">// 2. Middleware factory: kiểm tra quyền nguyên tử</span>
export function requirePermission(perm: Permission) {
  return (req, res, next) =&gt; {
    const perms = ROLE_PERMISSIONS[req.user?.role];
    if (!perms || !perms.has(perm)) {
      return res.status(403).json({ error: 'FORBIDDEN' });
    }
    return next();
  };
}

<span class="tok-comment">// 3. Gắn trên từng tuyến nhạy cảm (kết hợp kiểm ABAC bên trong service)</span>
router.delete('/api/admin/rooms/:id', authenticate, requirePermission('room:delete'), deleteRoomHandler);
router.post('/api/rooms/:id/approve', authenticate, requirePermission('booking:approve'), approveRoomHandler);</code></pre>

<p><strong>Bên Spring Boot (Java):</strong> Spring Security 6+ cho bạn hai lớp bổ trợ nhau: luật theo đường dẫn HTTP trong <code>SecurityFilterChain</code> (liệt kê rõ từng tuyến được phép kèm đúng quyền tương ứng và kết thúc bằng <code>.anyRequest().denyAll()</code> để thực sự mặc định từ chối — lưu ý <code>.authenticated()</code> chỉ chặn khách ẩn danh, không phải deny-by-default, nên bất kỳ sinh viên nào đã đăng nhập vẫn lọt qua một tuyến mới quên khai báo như <code>/api/export</code>) và bảo mật cấp phương thức bằng annotation (chú thích) <code>@EnableMethodSecurity</code> cùng <code>@PreAuthorize(...)</code>. Về cú pháp Java, <code>@PreAuthorize</code> đánh giá biểu thức SpEL (Spring Expression Language) <em>trước khi</em> thân hàm controller hay service kịp chạy — và khi gọi thêm bean tuỳ chỉnh như <code>@roomPolicy.sameDepartment(#id, authentication)</code>, bạn ghép gọn luật ABAC ngay cạnh kiểm quyền RBAC! (Xem đầy đủ phần cấu hình Spring Security ở <a href="/courses/spring-boot">khoá Spring Boot</a>.)</p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ Spring Boot 3 / Spring Security 6 (cùng hành vi với Demo 2 &amp; 3, không chạy trực tiếp ở đây)</span>
@Configuration
@EnableWebSecurity
@EnableMethodSecurity <span class="tok-comment">// Bắt buộc! Thiếu dòng này mọi @PreAuthorize sẽ bị bỏ qua âm thầm</span>
public class SecurityConfig {

  @Bean
  SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
      .authorizeHttpRequests(auth -&gt; auth
        .requestMatchers("/api/public/**", "/api/auth/login").permitAll()
        .requestMatchers(HttpMethod.GET, "/api/bookings/me").hasAuthority("BOOKING_READ_OWN")
        .requestMatchers(HttpMethod.POST, "/api/bookings").hasAuthority("BOOKING_CREATE")
        .requestMatchers(HttpMethod.POST, "/api/rooms/*/approve").hasAuthority("BOOKING_APPROVE")
        .requestMatchers(HttpMethod.DELETE, "/api/admin/rooms/**").hasAuthority("ROOM_DELETE")
        .requestMatchers("/api/admin/**").hasRole("ADMIN")
        .anyRequest().denyAll() <span class="tok-comment">// Mặc định từ chối thật sự: chặn mọi tuyến chưa khai báo (kể cả đã đăng nhập)</span>
      )
      .build();
  }
}

@RestController
@RequestMapping("/api")
public class RoomController {

  @DeleteMapping("/admin/rooms/{id}")
  @PreAuthorize("hasAuthority('ROOM_DELETE')")
  public ResponseEntity&lt;Void&gt; deleteRoom(@PathVariable Long id) {
    roomService.deleteRoom(id);
    return ResponseEntity.noContent().build();
  }

  <span class="tok-comment">// RBAC (hasAuthority) + ABAC (bean kiểm tra cùng bộ môn)</span>
  @PostMapping("/rooms/{id}/approve")
  @PreAuthorize("hasAuthority('BOOKING_APPROVE') and @roomPolicy.sameDepartment(#id, authentication)")
  public ResponseEntity&lt;ApprovalDto&gt; approve(@PathVariable Long id) {
    return ResponseEntity.ok(roomService.approve(id));
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm giữa <code>hasRole("ADMIN")</code> với <code>hasAuthority("ADMIN")</code> trong Spring Security, hoặc quên gắn <code>@EnableMethodSecurity</code>.</strong> Trong Spring Security, <code>hasRole("ADMIN")</code> tự động nối thêm tiền tố <code>ROLE_</code> ở bên trong để tìm chuỗi <code>"ROLE_ADMIN"</code>, còn <code>hasAuthority("ROOM_DELETE")</code> so khớp <em>nguyên văn</em> chuỗi quyền mà không thêm tiền tố. Dùng lẫn hai hàm này dễ gây ra lỗi 403 khó hiểu hoặc hỏng kiểm quyền quản trị. Nguy hiểm hơn nữa: nếu bạn viết <code>@PreAuthorize</code> lên controller mà quên khai báo <code>@EnableMethodSecurity</code> trên lớp cấu hình, ứng dụng Spring Boot vẫn khởi động xanh mượt không một dòng báo lỗi — trong khi toàn bộ chốt <code>@PreAuthorize</code> đều bị bỏ qua!</p></div>

<h3>Góc kẻ xấu: cách dò BFLA trong lab, sự cố thật và bài học từ dự án sinh viên</h3>
<p>Kẻ xấu và kỹ sư kiểm thử bảo mật (pentester) tìm lỗi BFLA như thế nào? Trong phòng thí nghiệm cục bộ của chính mình, bạn có thể tự kiểm tra ứng dụng bằng đúng quy trình 3 bước này:</p>
<ol>
  <li><strong>Đọc gói mã frontend (JS bundle):</strong> mở DevTools → thẻ <em>Sources</em> (hoặc xem các tệp <code>_next/static/chunks/*.js</code> của Next.js) rồi tìm chuỗi <code>/api/admin</code>, <code>/approve</code>, <code>/export</code>, <code>DELETE</code>. Rất nhiều ứng dụng gom chung tệp gọi API của admin và user vào cùng một gói JS tải xuống trình duyệt.</li>
  <li><strong>Phát lại chéo hai tài khoản (cross-replay):</strong> đăng nhập bằng tài khoản <code>admin</code> trên một cửa sổ trình duyệt để ghi lại toàn bộ các request quản trị, rồi phát lại nguyên xi những request đó bằng token của tài khoản <code>student</code> (trong Burp Suite, tiện ích miễn phí <strong>Autorize</strong> tự động làm việc này; OWASP ZAP cũng có quy trình Access Control Testing tương tự).</li>
  <li><strong>Đảo phương thức HTTP và header:</strong> khi <code>GET /api/admin/users</code> trả <code>403</code>, hãy thử đổi sang <code>POST</code>, <code>PUT</code>, <code>PATCH</code>, <code>DELETE</code>, các tuyến lân cận như <code>/export</code>, hoặc gắn thêm header giả mạo kiểu <code>X-User-Role</code> hay <code>X-Forwarded-User</code>.</li>
</ol>

<p>Đây không phải lý thuyết sách vở — thiếu hoặc bỏ qua chốt kiểm quyền chức năng đã gây ra những sự cố bảo mật có thật ở cả tầng logic RBAC của ứng dụng lẫn tầng framework:</p>
<ul>
  <li><strong>Elastic App Search — Báo cáo công khai HackerOne #1168528 (và báo cáo nối tiếp #1218680):</strong> ví dụ kinh điển của <strong>BFLA (OWASP API5:2023)</strong> ở ngay logic phân quyền ứng dụng. Giao diện web đã ẩn sạch trang quản lý khoá API đối với các vai trò cấp thấp (trả 404 trên trình duyệt), nhưng tuyến backend <code>/api/as/v1/credentials/</code> lại không kiểm tra đầy đủ vai trò ở máy chủ. Chỉ cần gọi thẳng endpoint API bằng phiên đăng nhập cấp thấp, người dùng không có quyền quản trị vẫn đọc được toàn bộ khoá API bí mật và leo thang đặc quyền (nguồn: báo cáo công khai HackerOne #1168528 &amp; #1218680). <em>Cách phòng:</em> không bao giờ coi việc ẩn trang trên UI là lớp bảo vệ cho API bên dưới — luôn kiểm tra vai trò/quyền ở máy chủ cho mọi tuyến nhạy cảm kèm test âm.</li>
  <li><strong>Atlassian Confluence Data Center &amp; Server — CVE-2023-22515 (tháng 10/2023):</strong> lỗ hổng Phân quyền hỏng (Broken Access Control) nghiêm trọng cho phép kẻ tấn công từ xa không cần đăng nhập vẫn chạm được vào các endpoint thiết lập nội bộ vốn chỉ dành cho bước cài đặt ban đầu, từ đó tự tạo tài khoản quản trị viên mới trên máy chủ bị ảnh hưởng. Cơ quan CISA của Mỹ đã đưa CVE này vào danh mục lỗ hổng đang bị khai thác ngoài thực tế (KEV) ngay sau khi phát hiện (nguồn: NVD / Atlassian Security Advisory). <em>Cách phòng:</em> không bao giờ để tuyến quản trị hay tuyến thiết lập mở dựa trên giả định quy trình; luôn khoá cứng bằng phân quyền máy chủ và tắt vĩnh viễn tuyến cài đặt sau khi khởi tạo.</li>
  <li><strong>Next.js Middleware Authorization Bypass — CVE-2025-29927 (tháng 3/2025):</strong> trên các phiên bản Next.js chưa vá trước tháng 3/2025, kẻ tấn công chỉ cần gửi kèm header nội bộ <code>x-middleware-subrequest</code> trong HTTP request là có thể khiến Next.js bỏ qua hoàn toàn tệp <code>middleware.ts</code>. Những ứng dụng nào <em>chỉ</em> đặt kiểm tra đăng nhập và vai trò ở Next.js Middleware mà không kiểm lại bên trong API/Server Action đã bị xuyên thủng rào chắn phân quyền chỉ bằng một dòng header (nguồn: NVD / Next.js Security Advisory). <em>Cách phòng:</em> coi middleware định tuyến chỉ là lớp chắn phụ (phòng thủ nhiều lớp — defense in depth), luôn kiểm lại danh tính và quyền ngay tại tầng API/Service/Data Access Layer, và cập nhật bản vá framework kịp thời (xem thêm kiến trúc Next.js ở <a href="/courses/nextjs">khoá Next.js</a>).</li>
</ul>

<div class="note-ct"><strong>Tình huống từ sổ lỗi dự án nội bộ (đổi vai trò / đổi mật khẩu nhưng token cũ chưa chết):</strong> trong một dự án sinh viên đang chạy production, mỗi khi người dùng đổi/đặt lại mật khẩu — hoặc khi <strong>admin đổi vai trò</strong> — mã nguồn backend đã tăng cột <code>roleVersion</code> trong cơ sở dữ liệu. Tuy nhiên, bốn chốt REST gồm middleware xác thực (<code>authenticate</code>), middleware kiểm admin (<code>taoRequireAdmin</code>), dịch vụ làm mới token (<code>/auth/refresh</code>) và một tuyến job nền chỉ kiểm tra <code>enabled</code> và <code>accountNonLocked</code> mà quên so sánh <code>roleVersion</code> trong JWT với CSDL! Hệ quả là token cũ ở máy khác vẫn gọi API bình thường và <code>/auth/refresh</code> còn tiếp tục gia hạn cho nó xuyên suốt thời hạn của refresh token. <em>Cách sửa:</em> tách hàm dùng chung kiểm tra phiên còn hiệu lực (trả <code>401 SESSION_REVOKED</code>) gắn đủ vào cả 4 vị trí kèm test CSDL thật chứng minh token cũ chết ngay. <strong>Bài học:</strong> "đã tăng số phiên bản" chưa phải "đã thu hồi" — mọi đường đi của request và đường làm mới token đều phải ĐỌC và đối chiếu số đó.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">3.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">IDOR / BOLA (Quyền từng bản ghi)</a></div><div class="lz-nsub">Chặn sinh viên An đọc hoặc sửa nhầm lịch đặt phòng <code>#102</code> của sinh viên Bình.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3.2</span><div class="lz-nbody"><div class="lz-ntitle">Vai trò và quyền hạn đứng vững (Bài này)</div><div class="lz-nsub">Chặn BFLA: RBAC theo quyền nguyên tử ở máy chủ, mặc định từ chối, thu hồi <code>role_version</code> và ABAC.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Mass Assignment — Gán hàng loạt (Bài sau)</a></div><div class="lz-nsub">Chặn kẻ xấu tự phong admin bằng cách gửi kèm <code>"role": "admin"</code> trong thân JSON cập nhật hồ sơ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Tự động test phân quyền trong CI</a></div><div class="lz-nsub">Mở rộng kiểm thử thành ma trận Vai trò × Endpoint chạy tự động mỗi lần đẩy mã lên Git.</div></div></div>
</div>

<h3>Viết test hồi quy tự động cho phân quyền vai trò</h3>
<p>Lỗi phân quyền hiếm khi do cố ý — nó hay lọt vào sau nhiều tháng khi đồng đội thêm tuyến API mới, tái cấu trúc tệp middleware, hoặc sửa vội bảng vai trò. Tấm lưới an toàn rẻ nhất là bộ test tự động bằng <code>node --test</code> (có sẵn trong Node.js, không cần cài thư viện ngoài) kiểm chứng đủ cả ca hợp lệ lẫn <strong>ca bị từ chối (negative test)</strong>: chưa đăng nhập nhận <code>401</code>, sinh viên gắn header giả vẫn nhận <code>403</code>, tuyến quên khai báo chính sách tự đóng chặt, token bị hạ quyền chết ngay với <code>401 SESSION_REVOKED</code>, và giảng viên khác khoa bị chặn <code>403</code>. Hãy chạy Demo 4:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-2-vai-tro/04-test-hoi-quy-rbac.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node --test chay/sec-3-2-vai-tro/04-test-hoi-quy-rbac.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const SECRET = 'test-local-secret';

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return &#96;&#36;{data}.&#36;{sig}&#96;;
}

function verifyToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
}

export function createRbacLabFlowApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, department TEXT, role_version INTEGER, enabled INTEGER);' +
    'CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT, department TEXT, maintenance INTEGER);'
  );

  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(1, 'an', 'student', 'SE', 1, 1);
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(2, 'ta_minh', 'ta', 'SE', 1, 1);
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(3, 'thay_nam', 'lecturer', 'AI', 1, 1);
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(4, 'admin_huy', 'admin', 'ALL', 1, 1);

  db.prepare('INSERT INTO rooms VALUES (?, ?, ?, ?)').run(10, 'Lab-SE-301', 'SE', 0);

  const ROLE_PERMISSIONS = {
    student: new Set(['booking:create']),
    ta: new Set(['booking:create', 'booking:approve']),
    lecturer: new Set(['booking:create', 'booking:approve']),
    admin: new Set(['booking:create', 'booking:approve', 'room:delete', 'room:maintenance']),
  };

  const routes = new Map();
  const serverLogs = [];

  function register(method, path, policy, handler) {
    routes.set(&#96;&#36;{method} &#36;{path}&#96;, { policy, handler });
  }

  register('DELETE', '/api/admin/rooms/10', { permission: 'room:delete' }, (ctx) =&gt; {
    db.prepare('DELETE FROM rooms WHERE id = ?').run(10);
    return { status: 200, body: { deletedRoomId: 10, by: ctx.user.username } };
  });

  register('POST', '/api/rooms/10/approve', { permission: 'booking:approve', sameDepartment: true }, (ctx) =&gt; {
    const room = db.prepare('SELECT id, name, department FROM rooms WHERE id = ?').get(10);
    if (!room) return { status: 404, body: { error: 'NOT_FOUND' } };
    if (ctx.user.role !== 'admin' &amp;&amp; ctx.user.department !== room.department) {
      return { status: 403, body: { error: 'DEPARTMENT_MISMATCH' } };
    }
    return { status: 200, body: { approved: room.name, by: ctx.user.username } };
  });

  <span class="tok-comment">// Tuyến chưa khai báo policy -&gt; fail-closed</span>
  register('GET', '/api/admin/unconfigured', null, () =&gt; ({ status: 200, body: { secret: true } }));

  function handle(req) {
    const entry = routes.get(&#96;&#36;{req.method} &#36;{req.path}&#96;);
    if (!entry) return { status: 404, body: { error: 'NOT_FOUND' } };
    if (entry.policy?.public === true) return entry.handler({ user: null, req });

    <span class="tok-comment">// Chốt 1: Xác thực trước (không trả 403 hay lộ tuyến thiếu policy cho khách ẩn danh)</span>
    const auth = req.headers?.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const claims = verifyToken(token);
    if (!claims) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

    const user = db.prepare('SELECT id, username, role, department, role_version, enabled FROM users WHERE id = ?').get(claims.sub);
    if (!user || !user.enabled) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
    if (claims.rv !== user.role_version) return { status: 401, body: { error: 'SESSION_REVOKED' } };

    <span class="tok-comment">// Chốt 2: Deny-by-default — ghi log nội bộ và trả mã chung 403 cho client</span>
    if (!entry.policy || !entry.policy.permission) {
      serverLogs.push(&#96;POLICY_MISSING &#36;{req.method} &#36;{req.path}&#96;);
      return { status: 403, body: { error: 'FORBIDDEN' } };
    }

    <span class="tok-comment">// Chốt 3: Kiểm tra quyền nguyên tử (permission)</span>
    const perms = ROLE_PERMISSIONS[user.role] || new Set();
    if (!perms.has(entry.policy.permission)) {
      return { status: 403, body: { error: 'FORBIDDEN' } };
    }
    return entry.handler({ user, req });
  }

  function demoteUser(userId, newRole) {
    db.prepare('UPDATE users SET role = ?, role_version = role_version + 1 WHERE id = ?').run(newRole, userId);
  }

  return { db, ROLE_PERMISSIONS, serverLogs, register, handle, demoteUser, signToken };
}

test('1. Request khong co token tra 401 UNAUTHENTICATED (ke ca route thieu policy)', () =&gt; {
  const app = createRbacLabFlowApp();
  const res1 = app.handle({ method: 'DELETE', path: '/api/admin/rooms/10', headers: {} });
  const res2 = app.handle({ method: 'GET', path: '/api/admin/unconfigured', headers: {} });
  assert.equal(res1.status, 401);
  assert.equal(res1.body.error, 'UNAUTHENTICATED');
  assert.equal(res2.status, 401);
  assert.equal(res2.body.error, 'UNAUTHENTICATED');
});

test('2. Sinh vien gia header x-user-role van bi chan 403 khi xoa phong', () =&gt; {
  const app = createRbacLabFlowApp();
  const tokenAn = app.signToken({ sub: 1, rv: 1 });
  const res = app.handle({
    method: 'DELETE',
    path: '/api/admin/rooms/10',
    headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96;, 'x-user-role': 'admin' },
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'FORBIDDEN');
});

test('3. Route quen khai bao policy bi deny-by-default ke ca voi admin va ghi log noi bo', () =&gt; {
  const app = createRbacLabFlowApp();
  const tokenAdmin = app.signToken({ sub: 4, rv: 1 });
  const res = app.handle({
    method: 'GET',
    path: '/api/admin/unconfigured',
    headers: { authorization: &#96;Bearer &#36;{tokenAdmin}&#96; },
  });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'FORBIDDEN');
  assert.ok(app.serverLogs.some((line) =&gt; line.includes('POLICY_MISSING')));
});

test('4. Tro giang (ta_minh) duyet duoc phong cung khoa nhung bi chan xoa phong', () =&gt; {
  const app = createRbacLabFlowApp();
  const tokenTa = app.signToken({ sub: 2, rv: 1 });
  const ok = app.handle({ method: 'POST', path: '/api/rooms/10/approve', headers: { authorization: &#96;Bearer &#36;{tokenTa}&#96; } });
  const denied = app.handle({ method: 'DELETE', path: '/api/admin/rooms/10', headers: { authorization: &#96;Bearer &#36;{tokenTa}&#96; } });
  assert.equal(ok.status, 200);
  assert.equal(denied.status, 403);
});

test('5. Ha quyen admin tang role_version lam token cu chet ngay lap tuc (401 SESSION_REVOKED)', () =&gt; {
  const app = createRbacLabFlowApp();
  const oldToken = app.signToken({ sub: 4, rv: 1 });
  app.demoteUser(4, 'student');
  const res = app.handle({ method: 'DELETE', path: '/api/admin/rooms/10', headers: { authorization: &#96;Bearer &#36;{oldToken}&#96; } });
  assert.equal(res.status, 401);
  assert.equal(res.body.error, 'SESSION_REVOKED');
});

test('6. Giang vien khoa AI khong duyet duoc phong khoa SE (ABAC DEPARTMENT_MISMATCH)', () =&gt; {
  const app = createRbacLabFlowApp();
  const tokenNam = app.signToken({ sub: 3, rv: 1 });
  const res = app.handle({ method: 'POST', path: '/api/rooms/10/approve', headers: { authorization: &#96;Bearer &#36;{tokenNam}&#96; } });
  assert.equal(res.status, 403);
  assert.equal(res.body.error, 'DEPARTMENT_MISMATCH');
});</code></pre>

<div class="out">✔ 1. Request khong co token tra 401 UNAUTHENTICATED (ke ca route thieu policy) (0.952208ms)
✔ 2. Sinh vien gia header x-user-role van bi chan 403 khi xoa phong (0.567542ms)
✔ 3. Route quen khai bao policy bi deny-by-default ke ca voi admin va ghi log noi bo (0.265042ms)
✔ 4. Tro giang (ta_minh) duyet duoc phong cung khoa nhung bi chan xoa phong (0.255625ms)
✔ 5. Ha quyen admin tang role_version lam token cu chet ngay lap tuc (401 SESSION_REVOKED) (0.224ms)
✔ 6. Giang vien khoa AI khong duyet duoc phong khoa SE (ABAC DEPARTMENT_MISMATCH) (0.870667ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 77.264167</div>

<p>Ở <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Bài 3.4</a>, ta sẽ mở rộng cách viết này thành một <strong>ma trận Vai trò × Endpoint</strong> tự động chạy trên CI để chặn đứng mọi tuyến mới bị quên phân quyền.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Trong đội ngũ kỹ sư phần mềm thực tế (đúng quy trình bạn sẽ gặp khi đi thực tập OJT mảng Node.js hay Spring Boot), lỗi BFLA ở tầng ứng dụng — kiểu chỉ ẩn màn hình quản trị trên React mà quên chốt kiểm vai trò ở API như trong OWASP API5:2023 và báo cáo Elastic App Search (#1168528) — luôn được chặn bằng kỷ luật rõ ràng:</p>
<ul>
  <li><strong>Checklist rà soát PR (Pull Request) cho mọi API mới:</strong> (1) Tuyến này đòi đúng quyền nguyên tử nào — hay được đánh dấu công khai rõ ràng? (2) Việc kiểm quyền có chạy ở máy chủ từ dữ liệu phiên/CSDL tươi thay vì trạng thái UI hay header client không? (3) Các phương thức HTTP đi kèm (<code>POST</code>, <code>PATCH</code>, <code>DELETE</code>, tuyến xuất tệp, thao tác hàng loạt, GraphQL mutation, sự kiện WebSocket) đã gắn cùng chính sách chưa? (4) Đã có test âm (negative test) chứng minh vai trò thấp hơn nhận về <code>403</code> chưa?</li>
  <li><strong>Làm UX mượt mà không lặp lại logic bảo mật:</strong> backend cung cấp một tuyến chỉ đọc như <code>GET /api/me/permissions</code> trả về danh sách quyền hiện tại của người dùng để React/Next.js biết nên vẽ nút nào cho gọn mắt — còn mọi thao tác đọc/ghi thật vẫn do backend kiểm độc lập từng lần gọi.</li>
  <li><strong>Đặc quyền tối thiểu (Least Privilege) và giám sát <code>403</code>:</strong> mọi vai trò mới tạo đều bắt đầu với tập quyền rỗng rồi mới cấp đúng những quyền cần thiết; các đợt tăng đột biến phản hồi <code>403 Forbidden</code> được đẩy cảnh báo (xem <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a>) vì đó thường là dấu hiệu có người đang dò quét API quản trị.</li>
</ul>

<p>Bảng đối chiếu giữa những cách vá <strong>chưa đủ</strong> (rất nhiều sinh viên tưởng là đã an toàn) và cách làm <strong>đứng vững</strong> trong thực tế:</p>

<table>
  <thead>
    <tr>
      <th>Tình huống</th>
      <th>Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ</th>
      <th>Cách làm ĐÚNG đứng vững trên production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Menu và nút quản trị</td>
      <td>Ẩn nút bằng React/Next.js hoặc kiểm <code>localStorage.getItem('role')</code>.</td>
      <td>Ẩn nút để UX gọn gàng <strong>VÀ</strong> bắt buộc gắn <code>requirePermission(...)</code> trên mọi API máy chủ.</td>
    </tr>
    <tr>
      <td>Thêm tuyến API mới</td>
      <td>Duy trì một danh sách tay các tuyến cần bảo vệ (mặc định cho qua — default-allow).</td>
      <td>Bộ định tuyến/framework <strong>mặc định từ chối (deny-by-default)</strong>: quên khai báo quyền là chặn ngay.</td>
    </tr>
    <tr>
      <td>Đọc vai trò người gọi</td>
      <td>Tin <code>req.headers['x-role']</code>, <code>req.body.role</code>, hay JWT dài hạn không kiểm thu hồi.</td>
      <td>Xác minh phiên/token, đối chiếu <code>role_version</code> với CSDL/Redis, đọc vai trò tươi từ máy chủ.</td>
    </tr>
    <tr>
      <td>Mở rộng nhiều vai trò</td>
      <td>Chép <code>if (role === 'admin' || role === 'lecturer')</code> vào hàng chục controller.</td>
      <td>Tập trung bảng <strong>Role → Permission</strong> (RBAC); handler chỉ kiểm quyền nguyên tử như <code>booking:approve</code>.</td>
    </tr>
    <tr>
      <td>Middleware rìa / Next.js</td>
      <td>Chỉ kiểm quyền duy nhất ở <code>middleware.ts</code> hoặc luật đường dẫn ở nginx.</td>
      <td>Giữ middleware làm vòng ngoài, <strong>VÀ</strong> luôn kiểm quyền lại ngay trong API/Service/Data Access Layer.</td>
    </tr>
    <tr>
      <td>Quyền theo phạm vi khoa</td>
      <td>Tạo hàng chục vai trò ghép kiểu <code>lecturer_se</code>, <code>lecturer_ai</code>, <code>ta_se</code>.</td>
      <td>Kết hợp <strong>RBAC</strong> (quyền hành động) với <strong>ABAC</strong> (đối chiếu thuộc tính khoa/tổ chức).</td>
    </tr>
  </tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Frontend bên anh đã ẩn nút Xoá và chặn trang <code>/admin</code> bằng React Router rồi. Sao backend vẫn phải kiểm tra vai trò?"</strong><br>
  <em>Cách trả lời ngắn:</em> Toàn bộ mã frontend chạy trên máy của người dùng. Kẻ xấu chỉ cần đọc URL API từ gói JavaScript trong DevTools rồi gọi thẳng bằng <code>curl</code> là bỏ qua sạch React Router lẫn nút bị ẩn. Kiểm ở UI chỉ phục vụ UX; chỉ có kiểm tra ở máy chủ mới chặn được <strong>BFLA</strong> (API5:2023).</li>
  <li><strong>"Vì sao trong handler API nên kiểm quyền nguyên tử (như <code>booking:approve</code>) thay vì viết cứng tên vai trò (như <code>role === 'lecturer'</code>)?"</strong><br>
  <em>Cách trả lời ngắn:</em> Kiểm quyền nguyên tử tách rời nghiệp vụ khỏi chức danh. Khi sản phẩm thêm vai trò mới như <code>ta</code> (trợ giảng), ta chỉ cần ánh xạ quyền một lần ở bảng trung tâm mà không phải đi sửa hàng chục controller — giảm hẳn nguy cơ sửa sót route hoặc cấp thừa quyền.</li>
  <li><strong>"Hệ thống em dùng JWT. Nếu một admin bị sa thải và hạ quyền xuống user thường, em làm thế nào để JWT cũ của họ mất hiệu lực ngay lập tức?"</strong><br>
  <em>Cách trả lời ngắn:</em> Không bao giờ tin mù quáng vào <code>role</code> đóng băng trong JWT cho tới khi hết hạn. Em giữ access token có thời hạn ngắn <strong>kết hợp</strong> cột <code>role_version</code> trong PostgreSQL (hoặc danh sách thu hồi trong Redis): mỗi khi đổi vai trò hay mật khẩu thì tăng <code>role_version</code>, kiểm khớp trên mọi middleware xác thực lẫn tuyến <code>/auth/refresh</code>, và trả <code>401 SESSION_REVOKED</code> ngay khi lệch.</li>
  <li><strong>"Mã HTTP <code>401 Unauthorized</code> và <code>403 Forbidden</code> khác nhau thế nào? Khi nào trả mã nào?"</strong><br>
  <em>Cách trả lời ngắn:</em> Dù tên tiếng Anh lịch sử gây dễ nhầm, <code>401</code> nghĩa là <em>chưa xác thực (unauthenticated)</em> — máy chủ chưa biết bạn là ai (thiếu token, token sai, hết hạn hoặc đã thu hồi). Còn <code>403</code> nghĩa là <em>đã xác thực nhưng không đủ quyền (forbidden)</em> — máy chủ đã biết bạn là ai, nhưng vai trò hay quyền hạn của bạn không được phép thực hiện thao tác này.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Tạo thư mục <code>rbac-lab</code> trên máy bạn, chép ba tệp <code>01-an-nut-ui-khong-chan.mjs</code>, <code>02-rbac-permission-va-deny-by-default.mjs</code> và <code>03-thu-hoi-quyen-va-abac.mjs</code> từ <code>chay/sec-3-2-vai-tro/</code> rồi chạy cả ba bằng lệnh <code>node</code>. Đối chiếu từng dòng <code>200</code> bị phá thủng ở Demo 1 với phản hồi <code>403</code> / <code>401 SESSION_REVOKED</code> ở Demo 2 và Demo 3.</li>
  <li>Chép tệp <code>04-test-hoi-quy-rbac.mjs</code> vào <code>rbac-lab</code> và chạy <code>node --test 04-test-hoi-quy-rbac.mjs</code> để xác nhận cả 6 bài test khởi đầu đều xanh.</li>
  <li>Bên trong hàm <code>createRbacLabFlowApp()</code> của tệp <code>04-test-hoi-quy-rbac.mjs</code>, thêm một người dùng mới <code>(5, 'quan_ly_lab', 'lab_manager', 'SE', 1, 1)</code> vào bảng <code>users</code> và bổ sung mục <code>lab_manager: new Set(['room:maintenance'])</code> vào đối tượng <code>ROLE_PERMISSIONS</code>.</li>
  <li>Dùng hàm <code>register(...)</code> trong <code>createRbacLabFlowApp()</code> để đăng ký thêm tuyến <code>PATCH /api/rooms/10/maintenance</code> với chính sách <code>{ permission: 'room:maintenance' }</code>, cập nhật <code>rooms SET maintenance = 1 WHERE id = 10</code> và trả về <code>{ status: 200, body: { roomId: 10, maintenance: 1, by: ctx.user.username } }</code>.</li>
  <li>Viết thêm bài test thứ 7 ở cuối <code>04-test-hoi-quy-rbac.mjs</code> kiểm chứng: <code>quan_ly_lab</code> gọi <code>PATCH /api/rooms/10/maintenance</code> nhận <code>200</code>, trong khi sinh viên <code>an</code> và giảng viên <code>thay_nam</code> đều nhận <code>403 FORBIDDEN</code>, đồng thời <code>quan_ly_lab</code> thử gọi <code>DELETE /api/admin/rooms/10</code> vẫn bị chặn <code>403</code>. Chạy lại <code>node --test 04-test-hoi-quy-rbac.mjs</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> lệnh <code>node --test 04-test-hoi-quy-rbac.mjs</code> in ra <code>tests 7</code>, <code>pass 7</code>, <code>fail 0</code>, và bạn tự giải thích được trong một câu vì sao khi thêm vai trò <code>lab_manager</code> bạn không phải sửa bất kỳ handler API nào đã có sẵn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">BFLA (Broken Function Level Authorization — hỏng phân quyền cấp chức năng, API5:2023)</span><span class="v">Lỗ hổng cho phép tài khoản cấp thấp gọi thẳng các API/chức năng quản trị vì máy chủ bỏ quên hoặc cấu hình sai chốt kiểm quyền chức năng.</span></div>
  <div class="kv"><span class="k">RBAC (Role-Based Access Control — phân quyền theo vai trò)</span><span class="v">Mô hình phân quyền gán tập quyền cho các vai trò (sinh viên, trợ giảng, giảng viên, admin) rồi gán vai trò cho từng người dùng.</span></div>
  <div class="kv"><span class="k">Permission-based RBAC (RBAC theo quyền nguyên tử)</span><span class="v">Cách tổ chức RBAC dễ bảo trì, trong đó handler chỉ kiểm tra quyền cụ thể (vd <code>room:delete</code>) được ánh xạ từ vai trò ở một bảng trung tâm.</span></div>
  <div class="kv"><span class="k">Deny-by-default / Fail-closed (Mặc định từ chối / đóng an toàn)</span><span class="v">Nguyên tắc bắt buộc mọi tuyến API phải khai báo chính sách rõ ràng; bất kỳ tuyến nào thiếu hoặc mơ hồ chính sách đều bị từ chối tự động.</span></div>
  <div class="kv"><span class="k">Least Privilege (Đặc quyền tối thiểu)</span><span class="v">Chỉ cấp cho mỗi người dùng, vai trò hay dịch vụ đúng lượng quyền ít nhất cần thiết để hoàn thành công việc, không cấp thừa.</span></div>
  <div class="kv"><span class="k">ABAC (Attribute-Based Access Control — phân quyền theo thuộc tính)</span><span class="v">Phân quyền tinh hơn dựa trên thuộc tính của người gọi, tài nguyên và ngữ cảnh (như khớp bộ môn, tổ chức, trạng thái) bổ sung cho RBAC.</span></div>
  <div class="kv"><span class="k">Stale Token &amp; <code>role_version</code> (Token cũ &amp; phiên bản quyền)</span><span class="v">Hiện tượng token vẫn mang vai trò cũ sau khi tài khoản đã bị hạ quyền; chặn bằng cách tăng bộ đếm phiên bản ở CSDL và đối chiếu trên mọi request lẫn refresh.</span></div>
  <div class="kv"><span class="k">HTTP 401 vs. 403</span><span class="v"><code>401</code> nghĩa là chưa xác thực (thiếu/sai/hết hạn/thu hồi token); <code>403</code> nghĩa là đã đăng nhập hợp lệ nhưng không có quyền chạy thao tác đó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Ẩn nút hay chặn đường dẫn trong React, Next.js hay app di động chỉ phục vụ <strong>UX</strong> — kẻ xấu bỏ qua giao diện và gọi thẳng API sẽ tạo ra lỗ hổng <strong>BFLA</strong> (<strong>A01:2025 Broken Access Control</strong>, <strong>API5:2023</strong>, <strong>CWE-285 / CWE-862</strong>).</li>
  <li>Thiết kế phân quyền theo nguyên tắc <strong>mặc định từ chối (deny-by-default / fail-closed)</strong>: mọi tuyến API phải khai báo chính sách tường minh, tuyến nào quên cấu hình sẽ bị chặn tự động.</li>
  <li>Tách chốt kiểm quyền khỏi tên chức danh bằng <strong>Permission-based RBAC</strong> (<code>Vai trò → Tập quyền</code>) từ một nguồn sự thật duy nhất ở máy chủ — tuyệt đối không tin header do client gửi như <code>X-User-Role</code>.</li>
  <li>Chặn token admin cũ còn sống sau khi đổi vai trò hay đổi mật khẩu bằng cột <code>role_version</code> trong CSDL, và bắt buộc đối chiếu trên <em>mọi</em> middleware xác thực lẫn tuyến làm mới token (trả <code>401 SESSION_REVOKED</code>).</li>
  <li>Xếp thêm lớp <strong>ABAC</strong> (như đối chiếu thuộc tính khoa/tổ chức) lên trên RBAC để tránh bùng nổ vai trò, và luôn kiểm quyền ngay tại tầng API/Service chứ không phó mặc hoàn toàn cho middleware rìa.</li>
  <li>Khoá mọi luật phân quyền bằng bộ test hồi quy tự động cả ca hợp lệ lẫn ca bị từ chối (<code>node --test</code> bên Node.js, MockMvc/Spring Security test bên Spring Boot) để những lần sửa code sau này không làm rớt chốt kiểm quyền.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A01 Broken Access Control</span><span class="lc-sub">Tài liệu chính thức OWASP Top 10:2025 giải thích vì sao Phân quyền hỏng tiếp tục đứng đầu danh sách rủi ro bảo mật web.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 — API5:2023 BFLA</span><span class="lc-sub">Tài liệu chuẩn về Broken Function Level Authorization kèm kịch bản tấn công API quản trị và nguyên tắc phòng thủ ở máy chủ.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Authorization Cheat Sheet</span><span class="lc-sub">Cẩm nang kỹ thuật về thiết kế deny-by-default, RBAC, ABAC, đặc quyền tối thiểu và kiểm quyền tập trung ở máy chủ.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Thực hành Access Control</span><span class="lc-sub">Bộ phòng lab trình duyệt miễn phí giúp luyện nhận diện chức năng quản trị bỏ ngỏ và leo thang đặc quyền dọc một cách an toàn.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring Security</span><span class="lc-sub">Hướng dẫn chuẩn về SecurityFilterChain, phân biệt hasRole và hasAuthority, cùng bảo mật cấp phương thức bằng @PreAuthorize.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 3.3 — Gán hàng loạt (Mass assignment)</span><span class="lc-sub">Xem kẻ xấu tự phong quyền admin bằng cách nhét thêm trường role=admin vào thân JSON như thế nào và cách dùng danh sách trường cho phép để chặn.</span></span>
</a>
<a class="link-card" href="/courses/authentication">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Authentication</span><span class="lc-sub">Đi sâu vào phiên đăng nhập, thu hồi JWT, refresh token và xác minh danh tính — lớp đứng ngay trước cánh cổng phân quyền.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.3 — Mass assignment|||3.3 — Gán hàng loạt",
      slug: "sec-3-3-mass-assignment",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu bản chất lỗi Gán hàng loạt (Mass Assignment — A01:2025 Broken Access Control, API3:2023 BOPLA, CWE-915), thấy tận mắt kẻ xấu nhét thêm role=admin hay status=APPROVED vào JSON trên LabFlow, vá tận gốc bằng danh sách trường cho phép (allowlist / DTO / schema chặt), xử lý biến thể lồng nhau và Prototype Pollution, đối chiếu Express/Prisma/Zod với Spring Boot kèm test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.3 · Broken access control</span>
<h2>Never hand req.body straight to your database — allowlist every writable field</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>, you stopped one student from opening another student's booking record (<strong>IDOR / BOLA</strong>). In <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a>, you stopped a student from calling an administrator's endpoint (<strong>BFLA</strong>). Yet even when a user is legitimately allowed to call <code>PATCH /api/me</code> on <em>their own</em> record, one shortcut breaks your entire access control model: passing <code>req.body</code> directly into an update query or ORM model. The attacker simply adds <code>"role": "admin"</code> or <code>"status": "APPROVED"</code> to the JSON body and promotes themselves. This flaw is <strong>Mass Assignment</strong> (also called <em>Auto-Binding</em>), grouped in spirit under <strong>A01:2025 Broken Access Control</strong> (formerly <strong>A01:2021</strong>; note that OWASP's official CWE mapping lists CWE-915 under A08 Software or Data Integrity Failures), ranked <strong>API3:2023 Broken Object Property Level Authorization (BOPLA)</strong> in the OWASP API Security Top 10, and catalogued as <strong>CWE-915</strong>. In this lesson you will exploit four real Mass Assignment shapes on LabFlow, rebuild every endpoint with strict <strong>allowlists</strong>, <strong>DTOs</strong>, and <strong>response projections</strong>, defend against nested ORM writes and Prototype Pollution, compare Express/Prisma/Zod with Spring Boot, and lock every rule with automated tests.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every script in this lesson runs strictly inside your own local Node.js process on synthetic LabFlow data (or a local server bound to <code>127.0.0.1</code>). Never inject extra JSON fields such as <code>role</code>, <code>isAdmin</code>, <code>price</code>, or <code>status</code> against your university portal, an online shop, or any live system without explicit written permission.</div>

<h3>What Mass Assignment is: a signup form where the applicant checks the "Director Approved" box</h3>
<p>Picture a paper lab-booking form at your university. The top half is meant for students to fill in: <em>Full Name</em>, <em>Lab Room</em>, and <em>Purpose</em>. The bottom half carries a shaded box stamped <em>"Office Use Only: [ ] Approved, [ ] Grant Admin Access."</em> Now imagine the clerk entering forms into the computer never checks which boxes a student is permitted to touch — they blindly type <strong>every filled box on the page</strong> straight into the database. A clever student simply takes a pen, ticks <em>"Approved"</em> and <em>"Grant Admin Access"</em> on their own paper form, and hands it in. Because the clerk copies everything without filtering, the student instantly becomes an administrator.</p>

<p>That exact blind copying is <strong>Mass Assignment</strong>. Modern backends make it dangerously easy to do by accident: spreading <code>{ ...req.body }</code> over defaults in JavaScript, passing <code>req.body</code> directly into <code>prisma.user.update({ data: req.body })</code> or Mongoose <code>User.findByIdAndUpdate(id, req.body)</code>, or binding HTTP JSON straight into a JPA <code>@Entity</code> in Spring Boot. The developer only renders two input fields (<code>full_name</code> and <code>bio</code>) in the React form and assumes the server will only ever receive those two fields. Meanwhile, the database table has nine columns — including <code>role</code>, <code>email_verified</code>, <code>quota_hours</code>, and <code>password_hash</code> — and the backend happily overwrites whichever column names appear in the raw HTTP request.</p>

<p>To keep the whole Chapter 3 mental model crisp, see how <strong>BOPLA (API3:2023)</strong> completes the three-level authorization pyramid. Notice that OWASP API Security Top 10 (2023) merged two older 2019 flaws into <strong>API3:2023 BOPLA</strong>: <em>Mass Assignment</em> (previously API6:2019, writing unauthorized properties on input) and <em>Excessive Data Exposure</em> (previously API3:2019, leaking unauthorized properties on output). They are two sides of the exact same mistake — failing to authorize data at the <strong>individual property level</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Authorization level</th>
      <th>OWASP API category</th>
      <th>Question the server must answer</th>
      <th>Example flaw on LabFlow</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Record level</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>)</td>
      <td>API1:2023 BOLA / IDOR</td>
      <td>May this user touch <em>this specific row</em>?</td>
      <td>Student An opens Binh's booking <code>#102</code>.</td>
    </tr>
    <tr>
      <td><strong>Function level</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a>)</td>
      <td>API5:2023 BFLA / RBAC</td>
      <td>May this user's role invoke <em>this endpoint</em> at all?</td>
      <td>Student An calls <code>DELETE /api/admin/rooms/1</code>.</td>
    </tr>
    <tr>
      <td><strong>Property level — Input</strong> (<strong>This lesson</strong>)</td>
      <td>API3:2023 BOPLA (Mass Assignment)</td>
      <td>May this user <em>write</em> these specific fields on their own record?</td>
      <td>Student An sends <code>PATCH /api/me</code> with <code>{"role":"admin"}</code>.</td>
    </tr>
    <tr>
      <td><strong>Property level — Output</strong> (<strong>This lesson</strong>)</td>
      <td>API3:2023 BOPLA (Excessive Data Exposure)</td>
      <td>May this user <em>read</em> these internal columns in the JSON response?</td>
      <td><code>GET /api/me</code> returns <code>SELECT *</code>, leaking <code>password_hash</code> and internal column names.</td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-3-mass-assignment-a1.webp" alt="Comparison between passing an unfiltered request body straight into a database — letting an injected red crown attribute overwrite privileges — versus an allowlist DTO filter that admits only approved profile attributes and rejects the crown."></p>
<p><em>Above:</em> in the top band, the backend funnels the raw request body directly into the database, so an injected privilege attribute (the red crown) slides right beside normal profile fields and upgrades the user row. In the bottom band, a strict allowlist/DTO sieve sits at the API door: only fields explicitly declared writable pass through, while the unauthorized crown bounces straight off.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Map hidden column names</span><span class="lz-d">The attacker calls a legitimate read route like <code>GET /api/me</code> (which leaks extra fields via <code>SELECT *</code>) or guesses common names: <code>role</code>, <code>isAdmin</code>, <code>status</code>, <code>ownerId</code>, <code>balance</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Append forbidden fields</span><span class="lz-d">When sending a normal <code>POST /api/register</code> or <code>PATCH /api/me</code> request via DevTools or <code>curl</code>, the attacker appends <code>"role": "admin"</code> or <code>"status": "APPROVED"</code> into the JSON payload.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Server auto-binds blindly</span><span class="lz-d">Because the backend uses <code>{ ...defaults, ...req.body }</code>, dynamic SQL column loops, or unguarded ORM/Entity binding, the extra keys flow straight into the database write.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Silent privilege escalation</span><span class="lz-d">The server returns <code>200 OK</code> or <code>201 Created</code>. Even though AuthN, SQL parameterization, IDOR checks, and RBAC all exist elsewhere, the user now owns admin privileges in the database itself.</span></div>
</div>

<p><strong>What if your app has no <code>role</code> column on that endpoint?</strong> Students often think Mass Assignment only means <code>role=admin</code>. Ask yourself <em>"what if an attacker injects other business-critical properties?"</em> In real capstone projects (SWP391) and production apps, Mass Assignment shows up in at least four costly forms:</p>
<ul>
  <li><strong>Registration bypass (<code>POST /api/register</code>):</strong> adding <code>"email_verified": true</code>, <code>"role": "admin"</code>, or <code>"quota_hours": 999</code> skips email verification and grants elevated limits on signup.</li>
  <li><strong>E-commerce &amp; wallet tampering (<code>POST /api/orders</code> or <code>PATCH /api/me</code>):</strong> injecting <code>"unitPrice": 0</code>, <code>"discountPercent": 100</code>, <code>"paymentStatus": "PAID"</code>, or <code>"balance": 5000000</code> lets buyers check out for free if prices or balances are trusted from the request body.</li>
  <li><strong>Workflow state jumping (<code>PATCH /api/bookings/101</code>):</strong> adding <code>"status": "APPROVED"</code> and <code>"approved_by": 3</code> lets a student self-approve their own lab booking without a lecturer ever seeing it.</li>
  <li><strong>Ownership hijacking (<code>PATCH /api/keys/5</code>):</strong> injecting <code>"owner_id": 2</code> or <code>"user_id": 1</code> attaches the attacker's resource (like an SSH key or webhook) to another user's account — the exact mechanism behind the famous 2012 GitHub breach we analyze below.</li>
</ul>

<h3>See it with your own eyes: four Mass Assignment flaws on LabFlow</h3>
<p>Before running our first script, let us make two JavaScript patterns used in everyday Node.js backends completely clear — because both are innocent-looking conveniences that regularly cause Mass Assignment:</p>
<ul>
  <li><strong>Object spread (<code>{ ...defaults, ...body }</code>) and <code>Object.assign(target, body)</code>:</strong> copies <em>every</em> enumerable key from <code>body</code> onto the new object, overwriting any property on the left with the same name. If <code>defaults</code> sets <code>role: 'student'</code> and <code>body</code> contains <code>role: 'admin'</code>, the right-hand side wins silently.</li>
  <li><strong><code>Object.entries(body)</code>:</strong> turns a JSON object into an array of <code>[key, value]</code> pairs (for example <code>[['full_name', 'An'], ['role', 'admin']]</code>). Looping over it to build an <code>UPDATE</code> statement dynamically hands the client full control over which columns get modified.</li>
</ul>

<p>Now run Demo 1 locally with Node.js built-in <code>node:sqlite</code> (works with no flags on Node ≥ 22.13 / 23.4, where an <code>ExperimentalWarning</code> is normal; Node 22.5–22.12 requires <code>--experimental-sqlite</code>). Notice carefully: every SQL value is parameterized (zero SQL injection), authentication uses a real session lookup, and <code>PATCH /api/bookings/101</code> even enforces <code>AND owner_id = ?</code> (zero IDOR from Lesson 3.1!). Yet student <code>an</code> and unauthenticated attacker <code>hacker_tan</code> still compromise the app in four steps:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-3-3-mass-assignment/01-mass-assignment-lo-hong.mjs</span>
<span class="tok-comment">// Run locally: node chay/sec-3-3-mass-assignment/01-mass-assignment-lo-hong.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE users (' +
    'id INTEGER PRIMARY KEY AUTOINCREMENT, ' +
    'username TEXT UNIQUE, ' +
    'full_name TEXT, ' +
    'bio TEXT, ' +
    'role TEXT, ' +
    'email_verified INTEGER, ' +
    'quota_hours INTEGER, ' +
    'password_hash TEXT, ' +
    'internal_flag TEXT' +
  ');' +
  'CREATE TABLE bookings (' +
    'id INTEGER PRIMARY KEY, ' +
    'owner_id INTEGER, ' +
    'room TEXT, ' +
    'purpose TEXT, ' +
    'status TEXT, ' +
    'approved_by INTEGER' +
  ');'
);

db.prepare(
  'INSERT INTO users (id, username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
  'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
).run(1, 'an', 'Nguyen Van An', 'SV K19 FPTU', 'student', 1, 10, '$scrypt$fakehash_an', 'NONE');

db.prepare(
  'INSERT INTO users (id, username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
  'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
).run(2, 'binh', 'Tran Thi Binh', 'SV K19 AI', 'student', 1, 10, '$scrypt$fakehash_binh', 'NONE');

db.prepare(
  'INSERT INTO users (id, username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
  'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
).run(3, 'co_lan', 'Le Thi Lan', 'Giang vien SE', 'lecturer', 1, 100, '$scrypt$fakehash_lan', 'STAFF');

db.prepare(
  'INSERT INTO bookings (id, owner_id, room, purpose, status, approved_by) VALUES (?, ?, ?, ?, ?, ?)'
).run(101, 1, 'Lab-B301', 'Nhom An on tap SWP391', 'PENDING', null);

const sessions = {
  'Bearer token-an': 1,
};

function authenticate(headers) {
  const userId = sessions[headers.authorization];
  if (!userId) return null;
  return db.prepare('SELECT * FROM users WHERE id = ?').get(userId) || null;
}

<span class="tok-comment">// Flaw #4: Excessive Data Exposure — SELECT * returns every internal column name!</span>
function getMeVulnerable(headers) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
  return { status: 200, body: user };
}

<span class="tok-comment">// Flaw #1: Register spreads req.body over server defaults</span>
function registerVulnerable(body) {
  const record = {
    username: '',
    full_name: '',
    bio: '',
    role: 'student',
    email_verified: 0,
    quota_hours: 10,
    password_hash: '$scrypt$new_user_hash',
    internal_flag: 'NONE',
    ...body, <span class="tok-comment">// BUG: client overrides role, email_verified, quota_hours!</span>
  };
  const info = db.prepare(
    'INSERT INTO users (username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    record.username,
    record.full_name,
    record.bio,
    record.role,
    record.email_verified,
    record.quota_hours,
    record.password_hash,
    record.internal_flag
  );
  const created = db.prepare('SELECT id, username, role, email_verified, quota_hours FROM users WHERE id = ?').get(info.lastInsertRowid);
  return { status: 201, body: created };
}

<span class="tok-comment">// Flaw #2: PATCH /api/me updates every key in req.body dynamically</span>
<span class="tok-comment">// Notice: SQL values are parameterized (no SQLi), AuthN + own user.id checked (no IDOR) — STILL BROKEN!</span>
const USER_TABLE_COLUMNS = new Set([
  'username', 'full_name', 'bio', 'role', 'email_verified', 'quota_hours', 'password_hash', 'internal_flag',
]);

function patchMeVulnerable(headers, body) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const entries = Object.entries(body).filter(([col]) =&gt; USER_TABLE_COLUMNS.has(col));
  if (entries.length === 0) return { status: 400, body: { error: 'EMPTY_UPDATE' } };

  const setClause = entries.map(([col]) =&gt; &#96;&#36;{col} = ?&#96;).join(', ');
  const values = entries.map(([, val]) =&gt; val);
  db.prepare(&#96;UPDATE users SET &#36;{setClause} WHERE id = ?&#96;).run(...values, user.id);

  const updated = db.prepare('SELECT id, username, full_name, role, quota_hours FROM users WHERE id = ?').get(user.id);
  return { status: 200, body: updated };
}

<span class="tok-comment">// Flaw #3: PATCH /api/bookings/:id checks owner_id (no IDOR) but binds all booking columns!</span>
const BOOKING_TABLE_COLUMNS = new Set(['owner_id', 'room', 'purpose', 'status', 'approved_by']);

function patchBookingVulnerable(headers, bookingId, body) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const entries = Object.entries(body).filter(([col]) =&gt; BOOKING_TABLE_COLUMNS.has(col));
  const setClause = entries.map(([col]) =&gt; &#96;&#36;{col} = ?&#96;).join(', ');
  const values = entries.map(([, val]) =&gt; val);

  const res = db
    .prepare(&#96;UPDATE bookings SET &#36;{setClause} WHERE id = ? AND owner_id = ?&#96;)
    .run(...values, bookingId, user.id);

  if (res.changes === 0) return { status: 404, body: { error: 'NOT_FOUND' } };
  const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
  return { status: 200, body: updated };
}

console.log('=== [Recon / Flaw #4] An calls GET /api/me — server leaks full DB schema ===');
console.log(JSON.stringify(getMeVulnerable({ authorization: 'Bearer token-an' })));

console.log('&#92;n=== [Flaw #1] Attacker registers with extra role + email_verified + quota_hours ===');
console.log(
  JSON.stringify(
    registerVulnerable({
      username: 'hacker_tan',
      full_name: 'Tan',
      role: 'admin',
      email_verified: 1,
      quota_hours: 999,
    })
  )
);

console.log('&#92;n=== [Flaw #2] Student An edits own profile — sneaks role=admin &amp; quota_hours=500 ===');
console.log(
  JSON.stringify(
    patchMeVulnerable(
      { authorization: 'Bearer token-an' },
      { full_name: 'Nguyen Van An (Pro)', role: 'admin', quota_hours: 500 }
    )
  )
);

console.log('&#92;n=== [Flaw #3] Student An edits own booking #101 — self-approves status=APPROVED ===');
console.log(
  JSON.stringify(
    patchBookingVulnerable(
      { authorization: 'Bearer token-an' },
      101,
      { purpose: 'On thi cuoi ky', status: 'APPROVED', approved_by: 3 }
    )
  )
);</code></pre>

<div class="out">=== [Recon / Flaw #4] An calls GET /api/me — server leaks full DB schema ===
{"status":200,"body":{"id":1,"username":"an","full_name":"Nguyen Van An","bio":"SV K19 FPTU","role":"student","email_verified":1,"quota_hours":10,"password_hash":"$scrypt$fakehash_an","internal_flag":"NONE"}}

=== [Flaw #1] Attacker registers with extra role + email_verified + quota_hours ===
{"status":201,"body":{"id":4,"username":"hacker_tan","role":"admin","email_verified":1,"quota_hours":999}}

=== [Flaw #2] Student An edits own profile — sneaks role=admin &amp; quota_hours=500 ===
{"status":200,"body":{"id":1,"username":"an","full_name":"Nguyen Van An (Pro)","role":"admin","quota_hours":500}}

=== [Flaw #3] Student An edits own booking #101 — self-approves status=APPROVED ===
{"status":200,"body":{"id":101,"owner_id":1,"room":"Lab-B301","purpose":"On thi cuoi ky","status":"APPROVED","approved_by":3}}</div>

<p>Read that output line by line. First, <code>GET /api/me</code> handed An the exact column names of the <code>users</code> table — including <code>quota_hours</code>, <code>email_verified</code>, <code>password_hash</code>, and <code>internal_flag</code>. Armed with that map, <code>hacker_tan</code> created a pre-verified <code>admin</code> account in a single request, An turned his own student account into an <code>admin</code> with 500 lab hours, and An self-approved booking <code>#101</code> by spoofing <code>approved_by: 3</code> (lecturer <code>co_lan</code>). Not one SQL error was triggered, and not one IDOR check failed.</p>

<h3>Fixing it properly: Allowlists, DTOs, and response projections</h3>
<p>The cure for Mass Assignment is simple to state and requires discipline to keep across every endpoint: <strong>define an explicit allowlist of writable fields per endpoint and per role</strong>, validate incoming payloads into a clean <strong>DTO (Data Transfer Object)</strong>, set sensitive columns exclusively in server-side business logic, and project responses through an explicit Output DTO.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Strict Allowlist Schema</span><span class="lz-v">Validate <code>req.body</code> at the API entrance against an explicit field allowlist (type, length, format). Reject unknown fields with <code>400 UNKNOWN_FIELDS</code> (strict mode) or strip them and log a warning when legacy clients require backward compatibility.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Context-Specific Input DTO</span><span class="lz-v">Never reuse a database table entity as a request model. Create separate DTOs per action and role — e.g., <code>RegisterDto</code>, <code>StudentUpdateProfileDto</code>, and <code>AdminUpdateUserDto</code> — each holding only the fields legal for that exact call.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Explicit Column Mapping</span><span class="lz-v">Write fixed column assignments in SQL/ORM (<code>SET full_name = ?, bio = ?</code> or Prisma <code>data: { fullName, bio }</code>). Sensitive fields (<code>role</code>, <code>email_verified</code>, <code>status</code>, <code>owner_id</code>, <code>price</code>) are always assigned by server logic, never copied from input.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Explicit Response Projection</span><span class="lz-v">Block the output half of BOPLA (Excessive Data Exposure): never return <code>SELECT *</code> or a raw ORM entity. Map every response through a projection / Output DTO (<code>toPublicUserDto</code>) so secrets and internal column names never leave the server.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I wrote <code>delete req.body.role; delete req.body.isAdmin;</code> so Mass Assignment is fixed!"</strong> A <strong>denylist</strong> (blocking a few bad field names) fails over time on every real codebase. Two months later, a teammate adds <code>quota_hours</code>, <code>email_verified</code>, <code>subscription_tier</code>, or <code>department_head</code> to the <code>users</code> table and forgets to hunt down five old controllers to add another <code>delete</code> line. Worse, denylists miss casing variants, nested relation keys (like Prisma <code>owner.update</code>), and framework-internal paths (like <code>class.module.classLoader</code> in Spring4Shell). Always use an <strong>allowlist</strong>: any newly added database column is protected by default until someone intentionally opens it in a DTO.</p></div>

<p>Let us rebuild all four LabFlow endpoints in Demo 2 with a clean, reusable <code>parseWithAllowlist</code> helper (using <code>Object.hasOwn</code> and <code>Object.create(null)</code> — a prototype-free dictionary object) and an explicit <code>toPublicUserDto</code> response projection:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-3-3-mass-assignment/02-va-allowlist-va-dto.mjs</span>
<span class="tok-comment">// Run locally: node chay/sec-3-3-mass-assignment/02-va-allowlist-va-dto.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE users (' +
    'id INTEGER PRIMARY KEY AUTOINCREMENT, ' +
    'username TEXT UNIQUE, ' +
    'full_name TEXT, ' +
    'bio TEXT, ' +
    'role TEXT, ' +
    'email_verified INTEGER, ' +
    'quota_hours INTEGER, ' +
    'password_hash TEXT, ' +
    'internal_flag TEXT' +
  ');' +
  'CREATE TABLE bookings (' +
    'id INTEGER PRIMARY KEY, ' +
    'owner_id INTEGER, ' +
    'room TEXT, ' +
    'purpose TEXT, ' +
    'status TEXT, ' +
    'approved_by INTEGER' +
  ');'
);

db.prepare(
  'INSERT INTO users (id, username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
  'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
).run(1, 'an', 'Nguyen Van An', 'SV K19 FPTU', 'student', 1, 10, '$scrypt$fakehash_an', 'NONE');

db.prepare(
  'INSERT INTO bookings (id, owner_id, room, purpose, status, approved_by) VALUES (?, ?, ?, ?, ?, ?)'
).run(101, 1, 'Lab-B301', 'Nhom An on tap SWP391', 'PENDING', null);

const sessions = {
  'Bearer token-an': 1,
};

function authenticate(headers) {
  const userId = sessions[headers.authorization];
  if (!userId) return null;
  return db
    .prepare('SELECT id, username, full_name, bio, role, quota_hours FROM users WHERE id = ?')
    .get(userId) || null;
}

<span class="tok-comment">// Strict allowlist parser: rejects unknown fields (or strips them with warning)</span>
function parseWithAllowlist(body, schema, { mode = 'reject' } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, status: 400, error: 'INVALID_JSON_OBJECT' };
  }

  const allowedKeys = Object.keys(schema);
  const unknownFields = [];
  for (const key of Object.keys(body)) {
    if (!Object.hasOwn(schema, key)) {
      unknownFields.push(key);
    }
  }

  if (unknownFields.length &gt; 0 &amp;&amp; mode === 'reject') {
    return {
      ok: false,
      status: 400,
      error: 'UNKNOWN_FIELDS',
      unknownFields,
    };
  }

  const dto = Object.create(null);
  for (const key of allowedKeys) {
    if (!Object.hasOwn(body, key)) continue;
    const rule = schema[key];
    const value = body[key];
    if (typeof value !== rule.type) {
      return { ok: false, status: 400, error: &#96;INVALID_TYPE:&#36;{key}&#96; };
    }
    if (rule.type === 'string') {
      const trimmed = value.trim();
      if (trimmed.length &lt; rule.min || trimmed.length &gt; rule.max) {
        return { ok: false, status: 400, error: &#96;INVALID_LENGTH:&#36;{key}&#96; };
      }
      dto[key] = trimmed;
    } else {
      dto[key] = value;
    }
  }

  return { ok: true, dto, strippedFields: unknownFields };
}

<span class="tok-comment">// Explicit Output DTO (Response Projection): never return password_hash or internal_flag</span>
function toPublicUserDto(row) {
  return {
    id: row.id,
    username: row.username,
    full_name: row.full_name,
    bio: row.bio,
    role: row.role,
    quota_hours: row.quota_hours,
  };
}

<span class="tok-comment">// 1) Fixed GET /api/me: explicit projection only</span>
function getMeFixed(headers) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
  return { status: 200, body: toPublicUserDto(user) };
}

<span class="tok-comment">// 2) Fixed POST /api/register: allowlist DTO + server-enforced defaults</span>
const REGISTER_SCHEMA = Object.freeze({
  username: { type: 'string', min: 2, max: 30 },
  full_name: { type: 'string', min: 2, max: 80 },
  bio: { type: 'string', min: 0, max: 160 },
});

function registerFixed(body) {
  const parsed = parseWithAllowlist(body, REGISTER_SCHEMA, { mode: 'reject' });
  if (!parsed.ok) {
    return { status: parsed.status, body: { error: parsed.error, fields: parsed.unknownFields } };
  }
  const { username, full_name, bio = '' } = parsed.dto;
  if (!username || !full_name) {
    return { status: 400, body: { error: 'MISSING_REQUIRED_FIELDS' } };
  }

  <span class="tok-comment">// Server ALWAYS sets role, email_verified, quota_hours, internal_flag</span>
  const info = db.prepare(
    'INSERT INTO users (username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(username, full_name, bio, 'student', 0, 10, '$scrypt$new_user_hash', 'NONE');

  const row = db
    .prepare('SELECT id, username, full_name, bio, role, quota_hours FROM users WHERE id = ?')
    .get(info.lastInsertRowid);
  return { status: 201, body: toPublicUserDto(row) };
}

<span class="tok-comment">// 3) Fixed PATCH /api/me: ONLY full_name and bio are writable</span>
const UPDATE_PROFILE_SCHEMA = Object.freeze({
  full_name: { type: 'string', min: 2, max: 80 },
  bio: { type: 'string', min: 0, max: 160 },
});

function patchMeFixed(headers, body) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const parsed = parseWithAllowlist(body, UPDATE_PROFILE_SCHEMA, { mode: 'reject' });
  if (!parsed.ok) {
    return { status: parsed.status, body: { error: parsed.error, fields: parsed.unknownFields } };
  }

  <span class="tok-comment">// Explicit column mapping — never build column names from req.body</span>
  const nextFullName = parsed.dto.full_name ?? user.full_name;
  const nextBio = parsed.dto.bio ?? user.bio;

  db.prepare('UPDATE users SET full_name = ?, bio = ? WHERE id = ?').run(nextFullName, nextBio, user.id);

  const updated = db
    .prepare('SELECT id, username, full_name, bio, role, quota_hours FROM users WHERE id = ?')
    .get(user.id);
  return { status: 200, body: toPublicUserDto(updated) };
}

<span class="tok-comment">// 4) Fixed PATCH /api/bookings/:id: student may ONLY edit purpose (not status, owner_id, approved_by)</span>
const STUDENT_BOOKING_SCHEMA = Object.freeze({
  purpose: { type: 'string', min: 3, max: 200 },
});

function patchBookingFixed(headers, bookingId, body) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const parsed = parseWithAllowlist(body, STUDENT_BOOKING_SCHEMA, { mode: 'reject' });
  if (!parsed.ok) {
    return { status: parsed.status, body: { error: parsed.error, fields: parsed.unknownFields } };
  }
  if (!parsed.dto.purpose) {
    return { status: 400, body: { error: 'MISSING_PURPOSE' } };
  }

  const res = db
    .prepare('UPDATE bookings SET purpose = ? WHERE id = ? AND owner_id = ?')
    .run(parsed.dto.purpose, bookingId, user.id);

  if (res.changes === 0) return { status: 404, body: { error: 'NOT_FOUND' } };
  const row = db
    .prepare('SELECT id, room, purpose, status FROM bookings WHERE id = ?')
    .get(bookingId);
  return { status: 200, body: row };
}

console.log('=== [Fixed GET /api/me] Explicit response projection hides internal columns ===');
console.log(JSON.stringify(getMeFixed({ authorization: 'Bearer token-an' })));

console.log('&#92;n=== [Fixed #1] Register with role=admin is REJECTED ===');
console.log(
  JSON.stringify(
    registerFixed({
      username: 'hacker_tan',
      full_name: 'Tan',
      role: 'admin',
      email_verified: 1,
    })
  )
);

console.log('&#92;n=== [Fixed #1b] Normal register succeeds with server defaults ===');
console.log(JSON.stringify(registerFixed({ username: 'minh', full_name: 'Pham Minh', bio: 'SV K20' })));

console.log('&#92;n=== [Fixed #2] PATCH /api/me with role=admin is REJECTED ===');
console.log(
  JSON.stringify(
    patchMeFixed(
      { authorization: 'Bearer token-an' },
      { full_name: 'Nguyen Van An', role: 'admin', quota_hours: 500 }
    )
  )
);

console.log('&#92;n=== [Fixed #2b] PATCH /api/me with allowed fields succeeds ===');
console.log(
  JSON.stringify(
    patchMeFixed(
      { authorization: 'Bearer token-an' },
      { full_name: 'Nguyen Van An', bio: 'CLB An toan thong tin FPTU' }
    )
  )
);

console.log('&#92;n=== [Fixed #3] PATCH /api/bookings/101 with status=APPROVED is REJECTED ===');
console.log(
  JSON.stringify(
    patchBookingFixed(
      { authorization: 'Bearer token-an' },
      101,
      { purpose: 'On thi cuoi ky', status: 'APPROVED', owner_id: 2 }
    )
  )
);</code></pre>

<div class="out">=== [Fixed GET /api/me] Explicit response projection hides internal columns ===
{"status":200,"body":{"id":1,"username":"an","full_name":"Nguyen Van An","bio":"SV K19 FPTU","role":"student","quota_hours":10}}

=== [Fixed #1] Register with role=admin is REJECTED ===
{"status":400,"body":{"error":"UNKNOWN_FIELDS","fields":["role","email_verified"]}}

=== [Fixed #1b] Normal register succeeds with server defaults ===
{"status":201,"body":{"id":2,"username":"minh","full_name":"Pham Minh","bio":"SV K20","role":"student","quota_hours":10}}

=== [Fixed #2] PATCH /api/me with role=admin is REJECTED ===
{"status":400,"body":{"error":"UNKNOWN_FIELDS","fields":["role","quota_hours"]}}

=== [Fixed #2b] PATCH /api/me with allowed fields succeeds ===
{"status":200,"body":{"id":1,"username":"an","full_name":"Nguyen Van An","bio":"CLB An toan thong tin FPTU","role":"student","quota_hours":10}}

=== [Fixed #3] PATCH /api/bookings/101 with status=APPROVED is REJECTED ===
{"status":400,"body":{"error":"UNKNOWN_FIELDS","fields":["status","owner_id"]}}</div>

<p>Every single privilege-escalation attempt now fails loudly with <code>400 UNKNOWN_FIELDS</code> while legitimate signup and profile edits work cleanly. Notice also how approval stays separated on its own function-level protected endpoint (<code>POST /api/bookings/:id/approve</code> from <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a>) instead of sneaking through a generic <code>PATCH</code>.</p>

<h3>Advanced variants interviewers ask about: nested ORM writes, Prototype Pollution &amp; TypeScript erasure</h3>
<p>Once you understand basic <code>role=admin</code>, senior engineers and technical interviewers love probing four subtler variants that still trip up experienced developers:</p>
<ol>
  <li><strong>Nested relation writes in ORMs (e.g., Prisma <code>owner.update</code>):</strong> Prisma lets you update related tables inside a single <code>update({ data })</code> call. If a handler uses a naive top-level denylist (deleting <code>role</code> and <code>status</code>) and passes the rest to <code>prisma.booking.update</code>, an attacker can send <code>{"purpose":"Study","owner":{"update":{"role":"admin"}}}</code> — modifying the parent <code>users</code> table right through the booking endpoint!</li>
  <li><strong>Context-dependent writable fields:</strong> the same database column can be legal in one flow and forbidden in another. For example, <code>email</code> is writable during <code>POST /api/register</code>, but must <em>not</em> be freely overwritten in <code>PATCH /api/me</code> without re-verifying ownership via a confirmation link; likewise, <code>status</code> is writable by a lecturer on an approval route, never by a student editing a booking.</li>
  <li><strong>Prototype Pollution via recursive object merge (<code>__proto__</code>):</strong> in JavaScript, every plain object inherits properties from <code>Object.prototype</code>. When a backend parses JSON containing <code>{"__proto__":{"isAdmin":true}}</code> and passes it into a careless recursive <code>deepMerge(target, req.body)</code> without blocking <code>__proto__</code>, <code>constructor</code>, and <code>prototype</code>, it can pollute <code>Object.prototype</code> process-wide — suddenly making <code>user.isAdmin</code> evaluate to <code>true</code> on <em>every</em> user object that does not define its own <code>isAdmin</code> property! (We cover Prototype Pollution and dangerous parsers in depth in <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Lesson 6.3</a>.)</li>
  <li><strong>TypeScript type erasure (<code>req.body as UpdateProfileDto</code>):</strong> a classic Node.js/TypeScript mistake is assuming that typing a request body with an <code>interface</code> filters out extra JSON fields. TypeScript types exist <em>only at compile time</em> and disappear completely when compiled to JavaScript. At runtime, <code>const dto = req.body as UpdateProfileDto</code> is literally <code>const dto = req.body</code> — <code>role: "admin"</code> still walks straight into Prisma unless a <strong>runtime</strong> validator (like Zod or <code>parseWithAllowlist</code>) inspects the object!</li>
</ol>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-3-mass-assignment-a2.webp" alt="Contrast between a shallow top-level denylist that misses nested object payloads and prototype contamination, versus a strict flat allowlist validator that rejects nested structures and unsafe keys before they touch related tables or shared prototypes."></p>
<p><em>Above:</em> top band shows why shallow denylists crumble — a nested Trojan object slips past the outer gate to alter a linked table and contaminate the shared prototype gear, turning innocent nearby user objects red. Bottom band enforces a strict flat allowlist gate that shatters nested payloads and forbidden prototype keys before any merge or ORM write runs.</p>

<p>Watch all three advanced traps happen live — and get neutralized — in Demo 3:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-3-3-mass-assignment/03-bien-the-nested-va-proto.mjs</span>
<span class="tok-comment">// Run locally: node chay/sec-3-3-mass-assignment/03-bien-the-nested-va-proto.mjs</span>

<span class="tok-comment">// === Part A: Nested relation write bypasses a top-level denylist ===</span>
const store = {
  users: {
    1: { id: 1, username: 'an', role: 'student' },
  },
  bookings: {
    101: { id: 101, ownerId: 1, room: 'Lab-B301', purpose: 'On tap', status: 'PENDING' },
  },
};

<span class="tok-comment">// Simulates an ORM (like Prisma) that accepts nested relation updates inside &#96;data&#96;</span>
function ormUpdateBooking(bookingId, data) {
  const booking = store.bookings[bookingId];
  for (const [key, val] of Object.entries(data)) {
    if (key === 'owner' &amp;&amp; val &amp;&amp; typeof val === 'object' &amp;&amp; val.update) {
      Object.assign(store.users[booking.ownerId], val.update);
    } else {
      booking[key] = val;
    }
  }
  return booking;
}

<span class="tok-comment">// Broken denylist: strips top-level role/status/ownerId, forgets nested &#96;owner&#96;</span>
function patchBookingDenylistBroken(body) {
  const cleaned = { ...body };
  delete cleaned.role;
  delete cleaned.status;
  delete cleaned.ownerId;
  return ormUpdateBooking(101, cleaned);
}

console.log('=== [Part A — Broken Denylist] Before nested payload ===');
console.log('User An:', JSON.stringify(store.users[1]));

const nestedAttack = {
  purpose: 'On thi SWP391',
  owner: { update: { role: 'admin' } },
};
patchBookingDenylistBroken(nestedAttack);
console.log('After nested payload { owner: { update: { role: "admin" } } }:');
console.log('User An:', JSON.stringify(store.users[1]));

<span class="tok-comment">// Reset role and test strict flat allowlist</span>
store.users[1].role = 'student';
function patchBookingStrictAllowlist(body) {
  const unknown = Object.keys(body).filter((k) =&gt; k !== 'purpose');
  if (unknown.length &gt; 0) {
    return { status: 400, error: 'UNKNOWN_FIELDS', fields: unknown };
  }
  if (typeof body.purpose !== 'string') {
    return { status: 400, error: 'INVALID_TYPE:purpose' };
  }
  const updated = ormUpdateBooking(101, { purpose: body.purpose.trim() });
  return { status: 200, booking: updated };
}

console.log('With strict allowlist:', JSON.stringify(patchBookingStrictAllowlist(nestedAttack)));
console.log('User An remains:', JSON.stringify(store.users[1]));

<span class="tok-comment">// === Part B: Prototype Pollution via naive deepMerge ===</span>
function naiveDeepMerge(target, source) {
  for (const key in source) {
    const val = source[key];
    if (val &amp;&amp; typeof val === 'object' &amp;&amp; !Array.isArray(val)) {
      if (!target[key]) target[key] = {};
      naiveDeepMerge(target[key], val);
    } else {
      target[key] = val;
    }
  }
  return target;
}

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function safePickProfile(source) {
  const ALLOWED = new Set(['fullName', 'bio']);
  const bad = Object.keys(source).filter((k) =&gt; FORBIDDEN_PROTO_KEYS.has(k) || !ALLOWED.has(k));
  if (bad.length &gt; 0) {
    return { ok: false, error: 'REJECTED_KEYS', keys: bad };
  }
  const out = Object.create(null);
  if (Object.hasOwn(source, 'fullName') &amp;&amp; typeof source.fullName === 'string') {
    out.fullName = source.fullName;
  }
  if (Object.hasOwn(source, 'bio') &amp;&amp; typeof source.bio === 'string') {
    out.bio = source.bio;
  }
  return { ok: true, dto: out };
}

console.log('&#92;n=== [Part B — Prototype Pollution via JSON.parse + naiveDeepMerge] ===');
const maliciousJson = JSON.parse('{"fullName":"An","__proto__":{"isAdmin":true}}');
const innocentStudent = { username: 'binh', role: 'student' };

try {
  console.log('Before naiveDeepMerge — innocentStudent.isAdmin =', innocentStudent.isAdmin);
  naiveDeepMerge({}, maliciousJson);
  console.log('After naiveDeepMerge  — innocentStudent.isAdmin =', innocentStudent.isAdmin);
} finally {
  <span class="tok-comment">// Clean up Object.prototype immediately so nothing else is affected</span>
  delete Object.prototype.isAdmin;
}

console.log('After cleanup         — innocentStudent.isAdmin =', innocentStudent.isAdmin);
console.log('With safePickProfile  —', JSON.stringify(safePickProfile(maliciousJson)));
console.log('After safePickProfile — innocentStudent.isAdmin =', innocentStudent.isAdmin);

<span class="tok-comment">// === Part C: Runtime proof that TypeScript type assertion does NOT strip extra fields ===</span>
console.log('&#92;n=== [Part C — Extra fields survive object assignment without runtime validation] ===');
const rawReqBody = JSON.parse('{"fullName":"An","role":"admin"}');
<span class="tok-comment">// At runtime, &#96;const dto = req.body as UpdateProfileDto&#96; compiles to plain &#96;const dto = rawReqBody;&#96;</span>
const fakeDto = rawReqBody;
console.log('Keys still present at runtime:', JSON.stringify(Object.keys(fakeDto)));</code></pre>

<div class="out">=== [Part A — Broken Denylist] Before nested payload ===
User An: {"id":1,"username":"an","role":"student"}
After nested payload { owner: { update: { role: "admin" } } }:
User An: {"id":1,"username":"an","role":"admin"}
With strict allowlist: {"status":400,"error":"UNKNOWN_FIELDS","fields":["owner"]}
User An remains: {"id":1,"username":"an","role":"student"}

=== [Part B — Prototype Pollution via JSON.parse + naiveDeepMerge] ===
Before naiveDeepMerge — innocentStudent.isAdmin = undefined
After naiveDeepMerge  — innocentStudent.isAdmin = true
After cleanup         — innocentStudent.isAdmin = undefined
With safePickProfile  — {"ok":false,"error":"REJECTED_KEYS","keys":["__proto__"]}
After safePickProfile — innocentStudent.isAdmin = undefined

=== [Part C — Extra fields survive object assignment without runtime validation] ===
Keys still present at runtime: ["fullName","role"]</div>

<p>Look at Part B: even though <code>innocentStudent</code> was a completely separate object representing student <code>binh</code>, calling <code>naiveDeepMerge({}, maliciousJson)</code> turned <code>innocentStudent.isAdmin</code> from <code>undefined</code> into <code>true</code> across the entire Node.js process! Why did that happen? Three JavaScript details work together here:</p>
<ul>
  <li><strong><code>JSON.parse</code> keeps <code>__proto__</code> as a normal own key:</strong> if you write an object literal <code>{ __proto__: { isAdmin: true } }</code> in source code, JavaScript only changes that object's prototype and does <em>not</em> create an own key named <code>"__proto__"</code>. By contrast, <code>JSON.parse('{"__proto__":{"isAdmin":true}}')</code> creates a real own enumerable property literally named <code>"__proto__"</code>.</li>
  <li><strong><code>for...in</code> + <code>target['__proto__']</code> reaches <code>Object.prototype</code>:</strong> when <code>naiveDeepMerge</code> loops over <code>source</code> and hits <code>key = '__proto__'</code>, reading <code>target['__proto__']</code> on a plain <code>{}</code> invokes the built-in accessor pointing to the shared <code>Object.prototype</code>. The recursive call then executes <code>Object.prototype['isAdmin'] = true</code>, writing <code>isAdmin</code> directly onto that shared prototype.</li>
  <li><strong>Every plain object <code>{}</code> "looks up" to <code>Object.prototype</code>:</strong> when <code>innocentStudent.isAdmin</code> is read and <code>innocentStudent</code> does not own an <code>isAdmin</code> property, JavaScript automatically walks up to <code>Object.prototype</code> and finds <code>true</code>.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t"><code>JSON.parse</code> keeps own key</span><span class="lz-d">Parsing JSON text creates a real own key <code>"__proto__"</code> on <code>maliciousJson</code> (unlike an object literal <code>{ __proto__: ... }</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t"><code>target['__proto__']</code> resolves</span><span class="lz-d"><code>for...in</code> reads <code>key = '__proto__'</code>; on a plain target <code>{}</code>, <code>target['__proto__']</code> returns the shared <code>Object.prototype</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Shared prototype mutated</span><span class="lz-d">Recursive <code>naiveDeepMerge(Object.prototype, { isAdmin: true })</code> writes <code>isAdmin = true</code> directly onto <code>Object.prototype</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">All objects inherit <code>true</code></span><span class="lz-d"><code>innocentStudent</code> lacks its own <code>isAdmin</code>, so JavaScript looks up to <code>Object.prototype</code> and evaluates <code>innocentStudent.isAdmin</code> as <code>true</code>.</span></div>
</div>

<p>Blocking <code>__proto__</code> / <code>constructor</code> / <code>prototype</code> and picking only allowlisted primitive fields eliminates both nested ORM writes and Prototype Pollution in one stroke.</p>

<h3>In Express + TypeScript/Prisma/Zod, Spring Boot, and other popular frameworks</h3>
<p>In real Express + TypeScript + Prisma projects, you rarely write schema checks by hand — you pair a runtime validation library such as <strong>Zod</strong> with explicit Prisma <code>data</code> and <code>select</code> blocks. Two quick Zod details worth remembering: by default, <code>z.object({ ... })</code> <em>strips</em> unknown keys silently, while chaining <code>.strict()</code> <em>rejects</em> the request with a validation error whenever any extra key (like <code>role</code>) appears. In NestJS, the equivalent global safeguard is <code>app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))</code>. (This snippet is illustrative and not executed in this lesson; it mirrors Demo 2 above.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// Express + TypeScript + Zod + Prisma (illustrative — not executed here; same behavior as Demo 2)</span>
import { z } from 'zod';

<span class="tok-comment">// .strict() rejects any unknown field such as role, quotaHours, or nested owner</span>
const UpdateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  bio: z.string().trim().max(160).optional(),
}).strict();

app.patch('/api/me', authenticate, async (req, res) =&gt; {
  const parsed = UpdateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'INVALID_OR_UNKNOWN_FIELDS', issues: parsed.error.issues });
  }

  <span class="tok-comment">// Explicit data + explicit select: safe on input AND output (prevents both halves of BOPLA)</span>
  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      fullName: parsed.data.fullName,
      bio: parsed.data.bio,
    },
    select: {
      id: true,
      username: true,
      fullName: true,
      bio: true,
      role: true,
      quotaHours: true,
    },
  });

  return res.json(updated);
});</code></pre>

<p><strong>In Spring Boot (Java 17+ / Spring Boot 3):</strong> the exact same principle applies, and Spring gives you clean language features to enforce it. Two quick Java/Spring syntax notes before reading the snippet:</p>
<ul>
  <li><strong>Java <code>record</code> (since Java 16):</strong> a compact immutable class that automatically generates constructor, getters, <code>equals</code>, and <code>hashCode</code> for <em>only</em> the fields you list in parentheses — ideal for Input and Output DTOs.</li>
  <li><strong><code>@InitBinder</code> &amp; <code>WebDataBinder.setAllowedFields(...)</code>:</strong> when an endpoint binds form/query parameters with <code>@ModelAttribute</code> (instead of JSON <code>@RequestBody</code>), Spring uses <code>WebDataBinder</code>. Calling <code>setAllowedFields</code> locks it to an explicit allowlist. For JSON APIs, remember that <strong>Spring Boot ignores unknown properties by default</strong> (it disables Jackson's <code>FAIL_ON_UNKNOWN_PROPERTIES</code>), so you must set <code>spring.jackson.deserialization.fail-on-unknown-properties=true</code> in <code>application.properties</code> to make Spring return <code>400 Bad Request</code> on unexpected keys — writing <code>@JsonIgnoreProperties(ignoreUnknown = false)</code> alone changes nothing, because <code>false</code> is already Jackson's default and does not override Boot's global setting.</li>
</ul>
<p>(This Spring Boot snippet is illustrative and not executed here; it enforces the same allowlist + DTO boundary as Demo 2.)</p>

<pre><code class="language-java"><span class="tok-comment">// Spring Boot 3 (Java 17+) — illustrative; never bind @RequestBody directly to a JPA @Entity!</span>
<span class="tok-comment">// In application.properties: spring.jackson.deserialization.fail-on-unknown-properties=true</span>

<span class="tok-comment">// 1) Input DTO: ONLY fields a student is allowed to modify</span>
public record UpdateProfileRequest(
    @Size(min = 2, max = 80) String fullName,
    @Size(max = 160) String bio
) {}

<span class="tok-comment">// 2) Output DTO: hides passwordHash, internalFlag, roleVersion</span>
public record UserProfileResponse(
    Long id, String username, String fullName, String bio, String role, int quotaHours
) {}

@RestController
@RequestMapping("/api")
public class ProfileController {

  private final UserRepository userRepository;

  <span class="tok-comment">// If you also have form endpoints using @ModelAttribute, lock WebDataBinder explicitly:</span>
  @InitBinder("profileForm")
  void initBinder(WebDataBinder binder) {
    binder.setAllowedFields("fullName", "bio");
  }

  <span class="tok-comment">// SAFE: binds JSON to UpdateProfileRequest DTO, never to JPA @Entity User</span>
  @PatchMapping("/me")
  public UserProfileResponse updateMe(
      @AuthenticationPrincipal CustomUserDetails principal,
      @Valid @RequestBody UpdateProfileRequest dto
  ) {
    User user = userRepository.findById(principal.getId())
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));

    if (dto.fullName() != null) user.setFullName(dto.fullName().trim());
    if (dto.bio() != null) user.setBio(dto.bio().trim());

    User saved = userRepository.save(user);
    return new UserProfileResponse(
        saved.getId(), saved.getUsername(), saved.getFullName(),
        saved.getBio(), saved.getRole(), saved.getQuotaHours()
    );
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I put <code>@JsonIgnore</code> on <code>User.role</code> in Spring (or wrote <code>req.body as UpdateDto</code> in TypeScript), so I do not need separate DTOs."</strong> Both shortcuts break down fast. In TypeScript, <code>as UpdateDto</code> vanishes at compile time and strips nothing at runtime. In Spring Boot, reusing one JPA <code>@Entity</code> across multiple endpoints creates a tug-of-war: the day your frontend needs <code>role</code> displayed in <code>GET /api/me</code> or an admin endpoint needs to update <code>role</code>, a developer removes <code>@JsonIgnore</code> or switches annotations — silently exposing <code>role</code> to Mass Assignment on every public endpoint that still accepts <code>@RequestBody User</code>. Keep JPA <code>@Entity</code> classes inside the persistence layer, and use dedicated Input/Output DTOs at the API boundary.</p></div>

<p><strong>Allowlist cheat sheet across popular frameworks (common OJT &amp; interview topic):</strong> whichever stack your team uses, the rule is identical — declare allowed input fields explicitly instead of binding raw request payloads.</p>
<table>
  <thead>
    <tr>
      <th>Framework / ORM</th>
      <th>How to declare allowed fields (Allowlist)</th>
      <th>Common trap to avoid</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Express + Zod / Prisma</strong> (and NestJS)</td>
      <td><code>z.object({ fullName, bio }).strict()</code> + explicit <code>prisma.user.update({ data: { fullName, bio }, select: { ... } })</code>; in NestJS, <code>ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })</code>.</td>
      <td>Passing <code>req.body</code> into <code>data</code> (enables nested writes like <code>owner.update</code>) or relying on TypeScript <code>as UpdateDto</code>.</td>
    </tr>
    <tr>
      <td><strong>Spring Boot</strong> (Java)</td>
      <td>Dedicated Java <code>record</code> Input/Output DTOs + <code>spring.jackson.deserialization.fail-on-unknown-properties=true</code>; for <code>@ModelAttribute</code> forms, <code>@InitBinder</code> with <code>binder.setAllowedFields(...)</code>.</td>
      <td>Binding <code>@RequestBody</code> to a JPA <code>@Entity</code>, or writing <code>@JsonIgnoreProperties(ignoreUnknown = false)</code> without enabling Boot's <code>fail-on-unknown-properties</code>.</td>
    </tr>
    <tr>
      <td><strong>Ruby on Rails</strong> (ActiveRecord)</td>
      <td><strong>Strong Parameters</strong> in the controller: <code>params.require(:user).permit(:full_name, :bio)</code> before <code>user.update(user_params)</code>.</td>
      <td>Calling <code>params.permit!</code> (permits every parameter including <code>role</code> or <code>user_id</code>) or passing raw <code>params[:user]</code>.</td>
    </tr>
    <tr>
      <td><strong>Laravel</strong> (Eloquent)</td>
      <td>Declare <code>protected $fillable = ['full_name', 'bio'];</code> on the Model (allowlist) and pass <code>$request-&gt;validated()</code> to <code>create()</code> / <code>update()</code>.</td>
      <td>Setting <code>protected $guarded = [];</code> (turns off protection) or passing <code>$request-&gt;all()</code> while relying on a <code>$guarded</code> denylist.</td>
    </tr>
    <tr>
      <td><strong>Django &amp; DRF</strong></td>
      <td>In <code>ModelForm</code>: <code>class Meta: fields = ['full_name', 'bio']</code>. In DRF <code>ModelSerializer</code>: list explicit <code>fields</code> and mark server-owned columns in <code>read_only_fields = ['role']</code>.</td>
      <td>Using <code>fields = '__all__'</code> or <code>exclude = [...]</code> (denylist) — any new column added to the model becomes writable automatically.</td>
    </tr>
    <tr>
      <td><strong>Mongoose</strong> (MongoDB / Node.js)</td>
      <td>Validate with Zod/DTO first and pass explicit fields inside <code>{ $set: { fullName, bio } }</code>. Set schema <code>strict: 'throw'</code> if you want keys outside the schema rejected.</td>
      <td>Assuming default <code>strict: true</code> protects <code>role</code> (it only drops keys <em>not</em> in the schema — <code>role</code> is in the schema!). Calling <code>User.findByIdAndUpdate(id, req.body)</code> also lets attackers inject MongoDB <code>$</code> update operators like <code>{"$set":{"role":"admin"}}</code> or <code>{"$inc":{"quotaHours":999}}</code>.</td>
    </tr>
  </tbody>
</table>

<h3>Attacker perspective: probing Mass Assignment in a lab, real-world incidents &amp; student project lessons</h3>
<p>How do attackers and security testers actually hunt for Mass Assignment when testing an application in a lab or authorized engagement?</p>
<ol>
  <li><strong>Harvest field names from responses and client code:</strong> inspect every <code>GET</code> response (<code>GET /api/me</code>, <code>GET /api/bookings/101</code>), OpenAPI/Swagger specs, GraphQL introspection, and frontend TypeScript/JS bundles to collect real column names — both <code>camelCase</code> and <code>snake_case</code> (<code>role</code>, <code>isAdmin</code>, <code>is_admin</code>, <code>emailVerified</code>, <code>status</code>, <code>ownerId</code>, <code>quotaHours</code>, <code>discount</code>).</li>
  <li><strong>Replay state-changing requests with extra properties:</strong> capture a valid <code>POST</code>, <code>PUT</code>, or <code>PATCH</code> request in Burp Suite Repeater, OWASP ZAP, or browser DevTools (or run parameter-discovery helpers like Burp's <em>Param Miner</em> in a lab), append candidate fields one by one, and immediately re-query the resource via <code>GET</code> to see whether any forbidden field persisted.</li>
  <li><strong>Probe nested objects and alternate content types:</strong> test relation paths like <code>{"owner":{"update":{"role":"admin"}}}</code>, bracket syntax like <code>user[role]=admin</code> in form-encoded bodies, and special JavaScript keys like <code>__proto__</code> to catch shallow denylists.</li>
</ol>

<p>Two landmark real-world incidents prove why Mass Assignment belongs near the top of every backend engineer's checklist:</p>
<ul>
  <li><strong>GitHub &amp; Ruby on Rails (March 4, 2012 — Egor Homakov):</strong> days after opening issue <code>#5228</code> on the <code>rails/rails</code> repository warning that Ruby on Rails' default auto-binding was insecure, developer Egor Homakov demonstrated the bug on GitHub itself (which ran on Rails). On GitHub's SSH public-key update form, he injected an extra parameter — setting <code>public_key[user_id]</code> to the ID of the <code>rails</code> organization — attaching his own SSH key to the <code>rails</code> organization account, which gave him push access to commit directly to the official <code>rails/rails</code> repository. GitHub patched the bug within roughly an hour, and the fallout pushed Rails 4 to adopt <strong>Strong Parameters</strong> (mandatory allowlisting) by default. <em>Lesson:</em> ownership foreign keys (<code>user_id</code>, <code>owner_id</code>) are just as dangerous to leave writable as <code>role</code>.</li>
  <li><strong>Spring4Shell — Spring Framework (<code>CVE-2022-22965</code>, advisory published March 31, 2022):</strong> a critical remote code execution vulnerability rooted in Spring MVC/WebFlux <strong>DataBinder</strong> auto-binding HTTP parameters onto POJOs (<code>@ModelAttribute</code>). Years earlier, Spring had patched a similar data-binding flaw (<code>CVE-2010-1622</code>) using a <strong>denylist</strong> blocking <code>class.classLoader</code>. When JDK 9 introduced the Java <code>Module</code> API, attackers bypassed the denylist via <code>class.module.classLoader</code> on JDK 9+ deployments packaged as WAR files on Apache Tomcat, rewriting Tomcat logging settings to drop a JSP webshell. Patched in Spring Framework 5.3.18 / 5.2.20 and Spring Boot 2.6.6 / 2.5.12. <em>Lesson:</em> denylists rot whenever a framework or runtime evolves; explicit allowlists (DTOs + <code>setAllowedFields</code>) hold.</li>
</ul>

<div class="note-ct"><strong>Lessons from a real student production project log:</strong> two issues caught during local lab and code reviews on a real student web backend (with no sign of production exploitation) illustrate the exact mindset behind BOPLA. First, in two presigned file-upload flows (<code>POST /files/presign</code> and <code>presignAttachment</code>), the server signed the client-supplied <code>ContentType</code> directly instead of passing it through a shared allowlist/sanitizing gate (<code>safePresignContentType</code>), and the completion route accepted a client-supplied object key without verifying ownership (<code>keyBelongsToUser</code>). Second, during OAuth account merging (<code>oauthRegister</code>), when an unverified email account was merged with OAuth login, the code set <code>emailVerified: true</code> while leaving the old <code>password</code> field untouched — allowing someone who pre-registered that email to still log in with their password until the fix cleared <code>password: null</code>. Both cases share one core rule: <strong>never trust client-supplied attributes blindly, and treat every security-sensitive field (<code>ContentType</code>, <code>key</code>, <code>emailVerified</code>, <code>password</code>, <code>role</code>) as server-owned state.</strong></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1 — IDOR / BOLA</a></div><div class="lz-nsub">Record-level defense: bind every query to the authenticated <code>owner_id</code> / tenant so An cannot read or edit Binh's row.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2 — Roles &amp; permissions (BFLA)</a></div><div class="lz-nsub">Function-level defense: deny-by-default server RBAC + <code>role_version</code> revocation + ABAC so students cannot call admin routes.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lesson 3.3 — Mass Assignment / BOPLA (this lesson)</div><div class="lz-nsub">Property-level defense: strict allowlists, context-specific DTOs, and response projections so users cannot sneak <code>role=admin</code> into legal endpoints or read hidden columns.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Lesson 3.4 — Testing authorization automatically</a></div><div class="lz-nsub">Automation in CI: turn record, function, and property rules into a permanent role × endpoint test matrix so regressions cannot merge.</div></div></div>
</div>

<h3>Writing automated regression tests so Mass Assignment stays dead</h3>
<p>A single refactor — replacing an explicit object literal with <code>data: req.body</code> during a rushed sprint — can silently reintroduce Mass Assignment overnight. Locking your allowlists and output projections with automated tests catches that mistake before a PR ever merges. Run Demo 4 using Node.js built-in <code>node --test</code> runner (six tests covering signup, profile updates, booking state protection, nested payloads, Prototype Pollution, and response projections):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-3-3-mass-assignment/04-test-hoi-quy-mass-assignment.mjs</span>
<span class="tok-comment">// Run locally: node --test chay/sec-3-3-mass-assignment/04-test-hoi-quy-mass-assignment.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function parseAllowlist(body, schema) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, status: 400, error: 'INVALID_BODY' };
  }
  const rejected = [];
  for (const key of Object.keys(body)) {
    if (FORBIDDEN_KEYS.has(key) || !Object.hasOwn(schema, key)) {
      rejected.push(key);
    }
  }
  if (rejected.length &gt; 0) {
    return { ok: false, status: 400, error: 'UNKNOWN_FIELDS', fields: rejected };
  }
  const dto = Object.create(null);
  for (const [key, rule] of Object.entries(schema)) {
    if (!Object.hasOwn(body, key)) continue;
    const val = body[key];
    if (typeof val !== rule.type) {
      return { ok: false, status: 400, error: &#96;INVALID_TYPE:&#36;{key}&#96; };
    }
    if (rule.type === 'string') {
      const trimmed = val.trim();
      if (trimmed.length &lt; rule.min || trimmed.length &gt; rule.max) {
        return { ok: false, status: 400, error: &#96;INVALID_LENGTH:&#36;{key}&#96; };
      }
      dto[key] = trimmed;
    } else {
      dto[key] = val;
    }
  }
  return { ok: true, dto };
}

export function createMassAssignmentLabApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE users (' +
      'id INTEGER PRIMARY KEY AUTOINCREMENT, ' +
      'username TEXT UNIQUE, ' +
      'full_name TEXT, ' +
      'bio TEXT, ' +
      'role TEXT, ' +
      'email_verified INTEGER, ' +
      'quota_hours INTEGER, ' +
      'password_hash TEXT, ' +
      'internal_flag TEXT' +
    ');' +
    'CREATE TABLE bookings (' +
      'id INTEGER PRIMARY KEY, ' +
      'owner_id INTEGER, ' +
      'room TEXT, ' +
      'purpose TEXT, ' +
      'status TEXT' +
    ');'
  );

  db.prepare(
    'INSERT INTO users (id, username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(1, 'an', 'Nguyen Van An', 'SV K19 FPTU', 'student', 1, 10, '$scrypt$hash_an', 'INTERNAL_OK');

  db.prepare(
    'INSERT INTO bookings (id, owner_id, room, purpose, status) VALUES (?, ?, ?, ?, ?)'
  ).run(101, 1, 'Lab-B301', 'Nhom An on tap SWP391', 'PENDING');

  const sessions = { 'Bearer token-an': 1 };

  const REGISTER_SCHEMA = Object.freeze({
    username: { type: 'string', min: 2, max: 30 },
    full_name: { type: 'string', min: 2, max: 80 },
    bio: { type: 'string', min: 0, max: 160 },
  });

  const PROFILE_SCHEMA = Object.freeze({
    full_name: { type: 'string', min: 2, max: 80 },
    bio: { type: 'string', min: 0, max: 160 },
  });

  const BOOKING_SCHEMA = Object.freeze({
    purpose: { type: 'string', min: 3, max: 200 },
  });

  function toPublicUser(row) {
    return {
      id: row.id,
      username: row.username,
      full_name: row.full_name,
      bio: row.bio,
      role: row.role,
      quota_hours: row.quota_hours,
    };
  }

  function auth(headers = {}) {
    const uid = sessions[headers.authorization];
    if (!uid) return null;
    return db.prepare('SELECT id, username, full_name, bio, role, quota_hours FROM users WHERE id = ?').get(uid) || null;
  }

  return {
    db,
    getMe(headers) {
      const user = auth(headers);
      if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      return { status: 200, body: toPublicUser(user) };
    },
    register(body) {
      const p = parseAllowlist(body, REGISTER_SCHEMA);
      if (!p.ok) return { status: p.status, body: { error: p.error, fields: p.fields } };
      if (!p.dto.username || !p.dto.full_name) {
        return { status: 400, body: { error: 'MISSING_REQUIRED_FIELDS' } };
      }
      const info = db.prepare(
        'INSERT INTO users (username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
        'VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(p.dto.username, p.dto.full_name, p.dto.bio ?? '', 'student', 0, 10, '$scrypt$new', 'NONE');
      const row = db
        .prepare('SELECT id, username, full_name, bio, role, quota_hours FROM users WHERE id = ?')
        .get(info.lastInsertRowid);
      return { status: 201, body: toPublicUser(row) };
    },
    patchMe(headers, body) {
      const user = auth(headers);
      if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const p = parseAllowlist(body, PROFILE_SCHEMA);
      if (!p.ok) return { status: p.status, body: { error: p.error, fields: p.fields } };
      const nextName = p.dto.full_name ?? user.full_name;
      const nextBio = p.dto.bio ?? user.bio;
      db.prepare('UPDATE users SET full_name = ?, bio = ? WHERE id = ?').run(nextName, nextBio, user.id);
      const row = db
        .prepare('SELECT id, username, full_name, bio, role, quota_hours FROM users WHERE id = ?')
        .get(user.id);
      return { status: 200, body: toPublicUser(row) };
    },
    patchBooking(headers, bookingId, body) {
      const user = auth(headers);
      if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const p = parseAllowlist(body, BOOKING_SCHEMA);
      if (!p.ok) return { status: p.status, body: { error: p.error, fields: p.fields } };
      if (!p.dto.purpose) return { status: 400, body: { error: 'MISSING_PURPOSE' } };
      const res = db
        .prepare('UPDATE bookings SET purpose = ? WHERE id = ? AND owner_id = ?')
        .run(p.dto.purpose, bookingId, user.id);
      if (res.changes === 0) return { status: 404, body: { error: 'NOT_FOUND' } };
      const row = db.prepare('SELECT id, room, purpose, status FROM bookings WHERE id = ?').get(bookingId);
      return { status: 200, body: row };
    },
  };
}

test('1. Register bình thường nhận role=student, email_verified=0 và không lộ password_hash', () =&gt; {
  const app = createMassAssignmentLabApp();
  const res = app.register({ username: 'minh', full_name: 'Pham Minh' });
  assert.equal(res.status, 201);
  assert.equal(res.body.role, 'student');
  assert.equal(res.body.quota_hours, 10);
  assert.equal('password_hash' in res.body, false);
  const raw = app.db.prepare('SELECT email_verified FROM users WHERE username = ?').get('minh');
  assert.equal(raw.email_verified, 0);
});

test('2. Register gửi kèm role=admin hoặc email_verified=1 bị chặn 400 UNKNOWN_FIELDS', () =&gt; {
  const app = createMassAssignmentLabApp();
  const res = app.register({ username: 'hacker', full_name: 'Hacker', role: 'admin', email_verified: 1 });
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'UNKNOWN_FIELDS');
  assert.deepEqual(res.body.fields, ['role', 'email_verified']);
  const row = app.db.prepare('SELECT id FROM users WHERE username = ?').get('hacker');
  assert.equal(row, undefined);
});

test('3. PATCH /api/me cho sửa full_name/bio nhưng chặn role và quota_hours', () =&gt; {
  const app = createMassAssignmentLabApp();
  const ok = app.patchMe({ authorization: 'Bearer token-an' }, { bio: 'CLB ATTT' });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.bio, 'CLB ATTT');

  const blocked = app.patchMe(
    { authorization: 'Bearer token-an' },
    { full_name: 'An', role: 'admin', quota_hours: 999 }
  );
  assert.equal(blocked.status, 400);
  assert.equal(blocked.body.error, 'UNKNOWN_FIELDS');
  const dbUser = app.db.prepare('SELECT role, quota_hours FROM users WHERE id = 1').get();
  assert.equal(dbUser.role, 'student');
  assert.equal(dbUser.quota_hours, 10);
});

test('4. PATCH /api/bookings/101 chặn tự duyệt status=APPROVED và đổi owner_id', () =&gt; {
  const app = createMassAssignmentLabApp();
  const res = app.patchBooking(
    { authorization: 'Bearer token-an' },
    101,
    { purpose: 'On thi', status: 'APPROVED', owner_id: 2 }
  );
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'UNKNOWN_FIELDS');
  const booking = app.db.prepare('SELECT status, owner_id FROM bookings WHERE id = 101').get();
  assert.equal(booking.status, 'PENDING');
  assert.equal(booking.owner_id, 1);
});

test('5. Chặn payload lồng nhau (nested relation) và Prototype Pollution (__proto__)', () =&gt; {
  const app = createMassAssignmentLabApp();
  const nested = app.patchBooking(
    { authorization: 'Bearer token-an' },
    101,
    { purpose: 'On thi', owner: { update: { role: 'admin' } } }
  );
  assert.equal(nested.status, 400);
  assert.deepEqual(nested.body.fields, ['owner']);

  const protoPayload = JSON.parse('{"full_name":"An","__proto__":{"isAdmin":true}}');
  const protoRes = app.patchMe({ authorization: 'Bearer token-an' }, protoPayload);
  assert.equal(protoRes.status, 400);
  assert.equal(protoRes.body.error, 'UNKNOWN_FIELDS');
  assert.equal(({}).isAdmin, undefined);
});

test('6. GET /api/me không lộ password_hash hay internal_flag (chặn Excessive Data Exposure)', () =&gt; {
  const app = createMassAssignmentLabApp();
  const res = app.getMe({ authorization: 'Bearer token-an' });
  assert.equal(res.status, 200);
  assert.deepEqual(Object.keys(res.body).sort(), ['bio', 'full_name', 'id', 'quota_hours', 'role', 'username']);
  assert.equal('password_hash' in res.body, false);
  assert.equal('internal_flag' in res.body, false);
});</code></pre>

<div class="out">✔ 1. Register bình thường nhận role=student, email_verified=0 và không lộ password_hash (0.958209ms)
✔ 2. Register gửi kèm role=admin hoặc email_verified=1 bị chặn 400 UNKNOWN_FIELDS (1.097917ms)
✔ 3. PATCH /api/me cho sửa full_name/bio nhưng chặn role và quota_hours (0.48675ms)
✔ 4. PATCH /api/bookings/101 chặn tự duyệt status=APPROVED và đổi owner_id (0.304708ms)
✔ 5. Chặn payload lồng nhau (nested relation) và Prototype Pollution (__proto__) (0.261291ms)
✔ 6. GET /api/me không lộ password_hash hay internal_flag (chặn Excessive Data Exposure) (0.254417ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.18325</div>

<h3>How engineering teams prevent this at work</h3>
<p>In production Node.js and Spring Boot teams, Mass Assignment defense is baked into PR review checklists and lint rules so nobody relies on memory:</p>
<ul>
  <li><strong>Four-question PR checklist for every <code>POST</code> / <code>PUT</code> / <code>PATCH</code>:</strong> (1) Does every route validate <code>req.body</code> through a runtime schema/DTO allowlist? (2) Is <code>req.body</code> ever passed directly into <code>prisma.*.create/update</code>, Mongoose, or SQL? (3) Are server-owned columns (<code>role</code>, <code>status</code>, <code>ownerId</code>, <code>price</code>, <code>emailVerified</code>) hardcoded/computed on the server? (4) Does the response pass through an explicit <code>select</code> or Output DTO rather than returning the raw database row?</li>
  <li><strong>Static checks in CI:</strong> teams add Semgrep/ESLint rules flagging <code>data: req.body</code> or <code>Object.assign(entity, req.body)</code> (covered in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>), enable NestJS <code>ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })</code> globally, and in Spring Boot enforce via code review or ArchUnit that <code>@Entity</code> classes never appear in <code>@RestController</code> method signatures.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Scenario</th>
      <th>Not enough (common false sense of safety)</th>
      <th>Production-grade fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Filtering request body</td>
      <td>Denylist: <code>delete req.body.role; delete req.body.isAdmin;</code></td>
      <td>Strict <strong>allowlist</strong> per endpoint (Zod <code>.strict()</code>, NestJS <code>whitelist</code>, or Java <code>record</code> DTO).</td>
    </tr>
    <tr>
      <td>TypeScript validation</td>
      <td>Casting <code>const dto = req.body as UpdateProfileDto;</code></td>
      <td>Runtime validation (Zod / Valibot / class-validator) before touching the service or ORM.</td>
    </tr>
    <tr>
      <td>Frontend form fields</td>
      <td>Omitting the <code>role</code> input or using <code>&lt;input disabled&gt;</code> in React.</td>
      <td>Treat the browser as untrusted; enforce writable-field allowlists on the server.</td>
    </tr>
    <tr>
      <td>ORM updates</td>
      <td><code>prisma.booking.update({ where, data: req.body })</code> (allows nested <code>owner.update</code>).</td>
      <td>Explicit flat mapping: <code>data: { purpose: dto.purpose }</code> with primitive type checks.</td>
    </tr>
    <tr>
      <td>API responses</td>
      <td><code>SELECT *</code> or returning raw JPA/Prisma entity objects directly.</td>
      <td>Explicit <code>select</code> / Output DTO so secrets and internal column names never leak.</td>
    </tr>
    <tr>
      <td>Spring Boot binding</td>
      <td>Accepting <code>@RequestBody User entity</code> and sprinkling <code>@JsonIgnore</code> on sensitive fields.</td>
      <td>Dedicated <code>UpdateProfileRequest</code> / <code>UserProfileResponse</code> records, Jackson <code>fail-on-unknown-properties=true</code>, and <code>@InitBinder</code> <code>setAllowedFields</code> for form models.</td>
    </tr>
  </tbody>
</table>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"I typed <code>const body = req.body as UpdateUserDto</code> in TypeScript and passed it straight to <code>prisma.user.update({ where: { id: req.user.id }, data: body })</code>. Is there a vulnerability?"</strong><br>
  <em>Short answer:</em> Yes — critical <strong>Mass Assignment (CWE-915 / API3:2023)</strong>. TypeScript interfaces vanish at compile time and perform zero runtime filtering. An attacker can send <code>{"fullName":"An","role":"admin"}</code> or even a Prisma nested write, and Prisma will happily persist it. Always parse <code>req.body</code> with a runtime validator like Zod and map each field explicitly into <code>data</code>.</li>
  <li><strong>"Why is an allowlist much safer than a denylist like <code>delete req.body.role</code>?"</strong><br>
  <em>Short answer:</em> A denylist fails open every time the schema grows — adding a new sensitive column like <code>quotaHours</code> or <code>emailVerified</code> leaves every existing controller vulnerable until manually updated. Denylists also miss nested ORM paths and framework internals (as seen in Spring4Shell <code>CVE-2022-22965</code>). An allowlist fails closed: new database columns remain read-only by default.</li>
  <li><strong>"Why did OWASP API Security Top 10 (2023) merge Mass Assignment and Excessive Data Exposure into API3:2023 BOPLA?"</strong><br>
  <em>Short answer:</em> Both are <em>property-level</em> authorization failures. Excessive Data Exposure leaks unauthorized properties on output (<code>GET</code>) — which also hands attackers the exact internal column names they need — while Mass Assignment allows writing unauthorized properties on input (<code>POST</code>/<code>PUT</code>/<code>PATCH</code>). Fixing BOPLA requires controlling allowed fields in <em>both</em> directions.</li>
  <li><strong>"When an API receives an unexpected field like <code>role: 'admin'</code>, should it silently strip the field or reject with <code>400 Bad Request</code>?"</strong><br>
  <em>Short answer:</em> For internal, admin, or security-sensitive APIs, prefer <strong>rejecting with <code>400</code></strong> (e.g., Zod <code>.strict()</code> or Jackson <code>fail-on-unknown-properties=true</code>) and logging the event so you detect probing attempts and client typos early. Silently stripping (Zod's default <code>.strip()</code>) is reasonable when supporting older mobile app versions that still send deprecated fields — provided stripped keys can <em>never</em> reach your database or merge logic.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Create a local folder <code>mass-assignment-lab</code>, copy <code>01-mass-assignment-lo-hong.mjs</code>, <code>02-va-allowlist-va-dto.mjs</code>, and <code>03-bien-the-nested-va-proto.mjs</code> from <code>chay/sec-3-3-mass-assignment/</code>, and run all three with <code>node</code>. Compare how <code>hacker_tan</code> and <code>an</code> escalate privileges in Demo 1 against how Demo 2 and Demo 3 block every attempt.</li>
  <li>Copy <code>04-test-hoi-quy-mass-assignment.mjs</code> into your folder and run <code>node --test 04-test-hoi-quy-mass-assignment.mjs</code> to verify that all 6 starter tests pass.</li>
  <li>Inside <code>createMassAssignmentLabApp()</code> in <code>04-test-hoi-quy-mass-assignment.mjs</code>, add two columns to the <code>users</code> table: <code>phone TEXT DEFAULT ''</code> and <code>is_suspended INTEGER DEFAULT 0</code> (using <code>DEFAULT</code> keeps existing <code>INSERT</code> statements working without <code>NULL</code>). Add <code>phone: { type: 'string', min: 9, max: 15 }</code> to <code>PROFILE_SCHEMA</code> so students may update their phone number, while deliberately keeping <code>is_suspended</code> <strong>out</strong> of <code>PROFILE_SCHEMA</code> and <code>REGISTER_SCHEMA</code>.</li>
  <li>Add <code>phone</code> across all four places inside <code>createMassAssignmentLabApp()</code>: (1) the <code>SELECT</code> query inside <code>auth()</code> (otherwise <code>user.phone</code> is <code>undefined</code>, which makes <code>node:sqlite</code> throw on <code>.run()</code> whenever a <code>PATCH</code> omits <code>phone</code> and hides <code>phone</code> from <code>GET /api/me</code>), (2) <code>patchMe</code> — compute <code>const nextPhone = p.dto.phone ?? user.phone;</code>, run the explicit <code>UPDATE users SET full_name = ?, bio = ?, phone = ? WHERE id = ?</code>, and add <code>phone</code> to the <code>SELECT</code> at the end of <code>patchMe</code> (plus <code>register()</code> for consistency), (3) <code>toPublicUser</code> (return <code>phone: row.phone</code> while keeping <code>is_suspended</code> hidden), and (4) add <code>'phone'</code> to the sorted key array asserted in starter test 6 so test 6 stays green.</li>
  <li>Add a 7th test at the bottom of <code>04-test-hoi-quy-mass-assignment.mjs</code> asserting that: (a) <code>an</code> can update <code>{ phone: '0901234567' }</code> with status <code>200</code>, (b) sending <code>{ phone: '0901234567', is_suspended: 0 }</code> returns <code>400 UNKNOWN_FIELDS</code> with <code>fields: ['is_suspended']</code>, and (c) <code>GET /api/me</code> includes <code>phone</code> and does <strong>not</strong> expose <code>is_suspended</code>. Re-run <code>node --test 04-test-hoi-quy-mass-assignment.mjs</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>node --test 04-test-hoi-quy-mass-assignment.mjs</code> prints <code>tests 7</code>, <code>pass 7</code>, <code>fail 0</code>, and you can explain in one sentence why adding a new database column <code>is_suspended</code> did not automatically become writable even before you touched any controller.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Mass Assignment / Auto-Binding (CWE-915)</span><span class="v">A vulnerability where the server automatically binds unfiltered client request fields directly into internal objects or database models, allowing attackers to overwrite restricted properties like <code>role</code> or <code>status</code>.</span></div>
  <div class="kv"><span class="k">BOPLA (Broken Object Property Level Authorization — API3:2023)</span><span class="v">OWASP API Security Top 10 category combining Mass Assignment (unauthorized property writes on input) and Excessive Data Exposure (unauthorized property reads on output).</span></div>
  <div class="kv"><span class="k">Allowlist vs. Denylist</span><span class="v">Allowlist specifies the exact fields permitted for an operation (safe by default when schemas grow); denylist tries to remove a few known bad fields and breaks whenever new columns are added.</span></div>
  <div class="kv"><span class="k">DTO (Data Transfer Object)</span><span class="v">A dedicated input or output shape (e.g., Zod schema or Java <code>record</code>) decoupled from your database entity so each endpoint accepts and returns only authorized properties.</span></div>
  <div class="kv"><span class="k">Response Projection</span><span class="v">Selecting and mapping only safe public fields before sending JSON responses, blocking Excessive Data Exposure and hiding internal column names from attackers.</span></div>
  <div class="kv"><span class="k">Nested Relation Write</span><span class="v">An ORM feature (such as Prisma nested <code>update</code>/<code>connect</code>) that lets a single payload mutate linked tables — dangerous whenever raw <code>req.body</code> reaches <code>data</code>.</span></div>
  <div class="kv"><span class="k">Prototype Pollution</span><span class="v">Injecting keys like <code>__proto__</code> or <code>constructor</code> into unsafe JavaScript deep-merge routines to add properties onto <code>Object.prototype</code> across the entire process.</span></div>
  <div class="kv"><span class="k">Type Erasure (TypeScript)</span><span class="v">The fact that TypeScript <code>interface</code> and <code>as Dto</code> assertions are stripped at compile time and perform zero runtime validation on incoming JSON.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Mass Assignment</strong> (<strong>A01:2025 Broken Access Control</strong>, <strong>API3:2023 BOPLA</strong>, <strong>CWE-915</strong>) happens whenever a backend blindly binds client JSON or form fields into internal objects or database queries — even when AuthN, SQL parameterization, and IDOR checks are all intact.</li>
  <li>Never use a <strong>denylist</strong> (<code>delete req.body.role</code>); always enforce an explicit <strong>allowlist</strong> per endpoint and per role so newly added database columns stay protected by default.</li>
  <li>Protect <strong>both halves of BOPLA</strong>: use strict Input DTOs/schemas (Zod <code>.strict()</code>, NestJS <code>ValidationPipe</code>, Java <code>record</code> + Jackson <code>fail-on-unknown-properties</code>) on the way in, and explicit <code>select</code> / Output DTO projections on the way out.</li>
  <li>Never trust TypeScript <code>as Dto</code> casts at runtime, never bind JSON straight to a JPA <code>@Entity</code>, and lock <code>WebDataBinder</code> with <code>setAllowedFields</code> on Spring form endpoints (preventing Spring4Shell-style binding chains).</li>
  <li>Watch out for advanced variants: ORM nested writes (<code>owner.update</code>), context-dependent columns (<code>email</code>, <code>status</code>, <code>owner_id</code>), and Prototype Pollution via <code>__proto__</code> in deep-merge helpers.</li>
  <li>Lock every allowlist and response projection with automated regression tests (<code>node --test</code> / Spring MockMvc) so future refactors cannot reintroduce <code>data: req.body</code>.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Mass Assignment Cheat Sheet</span><span class="lc-sub">Framework-by-framework guide covering allowlisting, DTO separation, and safe binding in Node.js, Spring, Rails, Laravel, and .NET.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 — API3:2023 BOPLA</span><span class="lc-sub">Official reference explaining how Mass Assignment and Excessive Data Exposure combine into Broken Object Property Level Authorization.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A01 Broken Access Control</span><span class="lc-sub">Official Top 10:2025 specification placing access control failures — including property-level tampering — at #1.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/915.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-915 — Dynamically-Determined Object Attributes</span><span class="lc-sub">Standard weakness definition, attack patterns, and mitigation checklist for Mass Assignment / Auto-Binding.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring Security Official Reference</span><span class="lc-sub">Official Spring security architecture documentation to pair with DTO boundaries and WebDataBinder allowlisting in Java apps.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 3.4 — Testing authorization automatically</span><span class="lc-sub">Combine IDOR, RBAC, and Mass Assignment checks into an automated role × endpoint test matrix running in CI.</span></span>
</a>
<a class="link-card" href="/courses/prisma-orm">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Related course: Prisma ORM</span><span class="lc-sub">Master explicit select projections, safe data mapping, and controlling nested writes in PostgreSQL + TypeScript backends.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.3 · Phân quyền hỏng</span>
<h2>Đừng bao giờ đưa thẳng req.body vào cơ sở dữ liệu — hãy liệt kê từng trường được phép ghi</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>, bạn đã chặn sinh viên này mở nhầm bản ghi đặt phòng của sinh viên khác (<strong>IDOR / BOLA</strong> — phân quyền hỏng cấp bản ghi). Ở <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a>, bạn đã chặn sinh viên gọi thẳng API của quản trị viên (<strong>BFLA</strong> — phân quyền hỏng cấp chức năng). Thế nhưng ngay cả khi một người dùng hoàn toàn hợp lệ gọi <code>PATCH /api/me</code> trên <em>chính bản ghi của họ</em>, chỉ cần một thói quen viết gọn là toàn bộ bức tường phân quyền sụp đổ: đưa thẳng <code>req.body</code> vào câu lệnh cập nhật hay mô hình ORM. Kẻ xấu chỉ việc chèn thêm <code>"role": "admin"</code> hay <code>"status": "APPROVED"</code> vào thân JSON là tự phong quyền quản trị. Lỗ hổng này gọi là <strong>Mass Assignment</strong> (<em>Gán hàng loạt</em>, còn gọi là <em>Auto-Binding — tự động gắn dữ liệu</em>), về bản chất thuộc nhóm <strong>A01:2025 Broken Access Control</strong> (Phân quyền hỏng — trước đây là <strong>A01:2021</strong>; lưu ý bảng ánh xạ CWE chính thức của OWASP Top 10 lại xếp CWE-915 vào A08 Software or Data Integrity Failures), đứng hạng <strong>API3:2023 Broken Object Property Level Authorization (BOPLA</strong> — phân quyền hỏng cấp thuộc tính đối tượng) trong OWASP API Security Top 10, và mang mã <strong>CWE-915</strong>. Trong bài này, bạn sẽ tự tay khai thác 4 kiểu Mass Assignment trên LabFlow, vá tận gốc bằng <strong>danh sách trường cho phép (allowlist)</strong>, <strong>DTO</strong> và <strong>lọc trường chiều ra</strong>, xử lý biến thể ghi lồng nhau và Prototype Pollution, đối chiếu Express/Prisma/Zod với Spring Boot, rồi khoá chặt bằng test tự động.</p>

<div class="callout warn"><strong>Ranh giới đạo đức trước tiên:</strong> mọi kịch bản thử nghiệm trong bài chỉ chạy hoàn toàn cục bộ trong tiến trình Node.js trên máy bạn với dữ liệu giả lập LabFlow (hoặc máy chủ thử mở ở <code>127.0.0.1</code>). Tuyệt đối không tự ý chèn thêm trường JSON như <code>role</code>, <code>isAdmin</code>, <code>price</code> hay <code>status</code> vào cổng thông tin trường, trang thương mại điện tử hay bất kỳ hệ thống thật nào khi chưa có văn bản cho phép rõ ràng.</div>

<h3>Bản chất Mass Assignment: tờ phiếu đăng ký nơi sinh viên tự tích vào ô "Giám đốc đã duyệt"</h3>
<p>Hãy tưởng tượng tờ phiếu mượn phòng lab bằng giấy ở trường đại học. Nửa trên dành cho sinh viên điền: <em>Họ tên</em>, <em>Phòng lab</em> và <em>Mục đích mượn</em>. Nửa dưới là khung in mờ ghi rõ <em>"Phần dành cho văn phòng: [ ] Đã duyệt, [ ] Cấp quyền quản trị"</em>. Bây giờ tưởng tượng nhân viên nhập liệu vào máy tính không hề kiểm tra ô nào sinh viên được phép điền — họ cứ gõ nguyên si <strong>mọi ô có chữ trên tờ giấy</strong> vào cơ sở dữ liệu. Một sinh viên tinh quái chỉ cần cầm bút tự tích dấu vào ô <em>"Đã duyệt"</em> và <em>"Cấp quyền quản trị"</em> trên tờ phiếu của chính mình rồi nộp lên. Vì nhân viên sao chép mù quáng không lọc, sinh viên đó lập tức thành quản trị viên.</p>

<p>Thao tác sao chép mù quáng ấy chính là <strong>Mass Assignment (Gán hàng loạt)</strong>. Các bộ khung lập trình backend hiện đại khiến lỗi này cực kỳ dễ xảy ra do viết gọn cho nhanh: trải <code>{ ...req.body }</code> đè lên giá trị mặc định trong JavaScript, đưa thẳng <code>req.body</code> vào <code>prisma.user.update({ data: req.body })</code> hay Mongoose <code>User.findByIdAndUpdate(id, req.body)</code>, hoặc cho Spring Boot gắn thẳng JSON từ HTTP vào lớp thực thể JPA <code>@Entity</code>. Lập trình viên chỉ vẽ hai ô nhập (<code>full_name</code> và <code>bio</code>) trên giao diện React rồi mặc định nghĩ máy chủ chỉ nhận đúng hai trường đó. Trong khi bảng cơ sở dữ liệu có tới chín cột — gồm cả <code>role</code>, <code>email_verified</code>, <code>quota_hours</code> và <code>password_hash</code> — và backend sẵn sàng ghi đè bất cứ tên cột nào xuất hiện trong gói HTTP gửi lên.</p>

<p>Để nhìn rõ toàn cảnh Chương 3, hãy xem <strong>BOPLA (API3:2023)</strong> khép kín kim tự tháp phân quyền 3 tầng như thế nào. Lưu ý rằng bản OWASP API Security Top 10 (2023) đã gộp hai lỗi cũ của năm 2019 vào chung mục <strong>API3:2023 BOPLA</strong>: <em>Mass Assignment</em> (trước là API6:2019 — cho ghi lậu thuộc tính ở chiều <strong>vào</strong>) và <em>Excessive Data Exposure</em> (Lộ dữ liệu thừa, trước là API3:2019 — trả thừa thuộc tính nội bộ ở chiều <strong>ra</strong>). Cả hai thực chất là hai mặt của cùng một sai lầm: thiếu kiểm soát quyền ở <strong>cấp từng thuộc tính (cột)</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Cấp độ phân quyền</th>
      <th>Mã OWASP API</th>
      <th>Câu hỏi máy chủ bắt buộc phải trả lời</th>
      <th>Ví dụ lỗ hổng trên LabFlow</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Cấp bản ghi</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>)</td>
      <td>API1:2023 BOLA / IDOR</td>
      <td>Người dùng này có được chạm vào <em>dòng dữ liệu cụ thể này</em> không?</td>
      <td>Sinh viên An mở lịch đặt phòng <code>#102</code> của Bình.</td>
    </tr>
    <tr>
      <td><strong>Cấp chức năng</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a>)</td>
      <td>API5:2023 BFLA / RBAC</td>
      <td>Vai trò của người dùng này có được gọi <em>tuyến API này</em> không?</td>
      <td>Sinh viên An gọi <code>DELETE /api/admin/rooms/1</code>.</td>
    </tr>
    <tr>
      <td><strong>Cấp thuộc tính — Chiều vào</strong> (<strong>Bài này</strong>)</td>
      <td>API3:2023 BOPLA (Mass Assignment)</td>
      <td>Người dùng này có được phép <em>ghi</em> các cột này trên bản ghi của mình không?</td>
      <td>Sinh viên An gửi <code>PATCH /api/me</code> kèm <code>{"role":"admin"}</code>.</td>
    </tr>
    <tr>
      <td><strong>Cấp thuộc tính — Chiều ra</strong> (<strong>Bài này</strong>)</td>
      <td>API3:2023 BOPLA (Excessive Data Exposure)</td>
      <td>Người dùng này có được phép <em>đọc</em> các cột nội bộ này trong JSON trả về không?</td>
      <td><code>GET /api/me</code> chạy <code>SELECT *</code>, lộ <code>password_hash</code> lẫn tên mọi cột nội bộ.</td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-3-mass-assignment-a1.webp" alt="So sánh giữa việc đưa thẳng thân request chưa lọc vào cơ sở dữ liệu khiến thuộc tính vương miện đỏ lén ghi đè quyền hạn, với bộ lọc danh sách trường cho phép (allowlist/DTO) chỉ mở khe cho thuộc tính hồ sơ hợp lệ và chặn bật thuộc tính vương miện."></p>
<p><em>Hình trên:</em> dải phía trên cho thấy backend đổ thẳng thân request chưa lọc qua cái phễu mở toang vào cơ sở dữ liệu, khiến thuộc tính quyền lực lén nhét vào (chiếc vương miện đỏ) trượt theo các trường hồ sơ bình thường và biến tài khoản thành quản trị. Dải phía dưới đặt màng lọc danh sách cho phép (allowlist/DTO) ngay cửa API: chỉ các trường được khai báo rõ ràng mới vừa khe đi vào, còn chiếc vương miện đỏ bật ngược ra ngoài.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dò tên cột ẩn trong CSDL</span><span class="lz-d">Kẻ xấu gọi một API đọc hợp lệ như <code>GET /api/me</code> (vốn lộ cả bảng do <code>SELECT *</code>) hoặc đoán các tên quen thuộc: <code>role</code>, <code>isAdmin</code>, <code>status</code>, <code>ownerId</code>, <code>balance</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhét thêm trường cấm vào JSON</span><span class="lz-d">Khi gửi request bình thường tới <code>POST /api/register</code> hay <code>PATCH /api/me</code> bằng DevTools hoặc <code>curl</code>, kẻ xấu gắn thêm <code>"role": "admin"</code> hoặc <code>"status": "APPROVED"</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Máy chủ tự động gán mù quáng</span><span class="lz-d">Vì backend dùng <code>{ ...defaults, ...req.body }</code>, vòng lặp dựng cột động, hoặc gắn thẳng vào ORM/Entity, các khoá gửi thêm chảy thẳng vào lệnh ghi cơ sở dữ liệu.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Leo thang đặc quyền êm ru</span><span class="lz-d">Máy chủ trả về <code>200 OK</code> hoặc <code>201 Created</code>. Dù xác thực, truy vấn tham số hoá, chống IDOR và RBAC ở nơi khác đều có đủ, kẻ xấu nay đã thật sự mang quyền admin trong CSDL.</span></div>
</div>

<p><strong>Nếu tuyến API đó không hề có cột <code>role</code> thì sao?</strong> Sinh viên mới học hay nghĩ Mass Assignment chỉ xoay quanh <code>role=admin</code>. Hãy tự hỏi <em>"nếu kẻ xấu chèn các thuộc tính nghiệp vụ nhạy cảm khác thì sao?"</em> Trong đồ án nhóm SWP391 và dự án đi làm thật, Mass Assignment xuất hiện ít nhất ở bốn dạng gây thiệt hại nặng:</p>
<ul>
  <li><strong>Vượt kiểm tra lúc đăng ký (<code>POST /api/register</code>):</strong> chèn thêm <code>"email_verified": true</code>, <code>"role": "admin"</code> hoặc <code>"quota_hours": 999</code> để bỏ qua bước xác thực email và tự nâng hạn mức sử dụng ngay khi tạo tài khoản.</li>
  <li><strong>Gian lận đơn hàng và ví tiền (<code>POST /api/orders</code> hoặc <code>PATCH /api/me</code>):</strong> chèn <code>"unitPrice": 0</code>, <code>"discountPercent": 100</code>, <code>"paymentStatus": "PAID"</code> hay <code>"balance": 5000000</code> để mua hàng giá 0 đồng nếu máy chủ tin giá tiền hoặc số dư gửi từ client.</li>
  <li><strong>Nhảy cóc trạng thái quy trình (<code>PATCH /api/bookings/101</code>):</strong> chèn <code>"status": "APPROVED"</code> và <code>"approved_by": 3</code> để sinh viên tự duyệt lịch đặt phòng của chính mình mà giảng viên không hề hay biết.</li>
  <li><strong>Cướp quyền sở hữu bản ghi (<code>PATCH /api/keys/5</code>):</strong> chèn <code>"owner_id": 2</code> hoặc <code>"user_id": 1</code> để gắn tài nguyên của kẻ xấu (như khoá SSH hay webhook) vào tài khoản người khác — đúng cơ chế gây ra sự cố GitHub năm 2012 mà ta sẽ mổ xẻ ở dưới.</li>
</ul>

<h3>Thấy tận mắt trên máy bạn: 4 lỗ hổng Mass Assignment trên LabFlow</h3>
<p>Trước khi chạy chương trình đầu tiên, hãy nắm chắc hai cú pháp JavaScript quen thuộc hay dùng trong backend Node.js — vì cả hai đều trông rất tiện nhưng lại là thủ phạm chính gây ra Mass Assignment:</p>
<ul>
  <li><strong>Toán tử trải đối tượng — Object spread (<code>{ ...defaults, ...body }</code>) và <code>Object.assign(target, body)</code>:</strong> sao chép <em>toàn bộ</em> cặp khoá–giá trị từ <code>body</code> sang đối tượng mới; khoá đứng sau sẽ ghi đè khoá trùng tên đứng trước. Nếu <code>defaults</code> đặt <code>role: 'student'</code> nhưng <code>body</code> có <code>role: 'admin'</code>, phía bên phải âm thầm thắng!</li>
  <li><strong><code>Object.entries(body)</code>:</strong> biến một đối tượng JSON thành mảng các cặp <code>[tên_cột, giá_trị]</code> (ví dụ <code>[['full_name', 'An'], ['role', 'admin']]</code>). Duyệt mảng này để lắp câu lệnh <code>UPDATE</code> động chẳng khác nào giao luôn toàn quyền chọn cột cần sửa cho client.</li>
</ul>

<p>Bây giờ hãy chạy Demo 1 ngay trên máy bạn bằng mô-đun có sẵn <code>node:sqlite</code> (Node ≥ 22.13 / 23.4 chạy không cần cờ, in dòng <code>ExperimentalWarning</code> là bình thường; Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>). Hãy chú ý thật kỹ: mọi giá trị SQL đều tham số hoá bằng <code>?</code> (sạch SQL injection), xác thực phiên hoàn toàn hợp lệ, và <code>PATCH /api/bookings/101</code> còn khoá sẵn <code>AND owner_id = ?</code> (sạch IDOR của Bài 3.1!). Vậy mà sinh viên <code>an</code> cùng kẻ lạ <code>hacker_tan</code> vẫn xuyên thủng hệ thống qua 4 bước:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-3-mass-assignment/01-mass-assignment-lo-hong.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node chay/sec-3-3-mass-assignment/01-mass-assignment-lo-hong.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE users (' +
    'id INTEGER PRIMARY KEY AUTOINCREMENT, ' +
    'username TEXT UNIQUE, ' +
    'full_name TEXT, ' +
    'bio TEXT, ' +
    'role TEXT, ' +
    'email_verified INTEGER, ' +
    'quota_hours INTEGER, ' +
    'password_hash TEXT, ' +
    'internal_flag TEXT' +
  ');' +
  'CREATE TABLE bookings (' +
    'id INTEGER PRIMARY KEY, ' +
    'owner_id INTEGER, ' +
    'room TEXT, ' +
    'purpose TEXT, ' +
    'status TEXT, ' +
    'approved_by INTEGER' +
  ');'
);

db.prepare(
  'INSERT INTO users (id, username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
  'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
).run(1, 'an', 'Nguyen Van An', 'SV K19 FPTU', 'student', 1, 10, '$scrypt$fakehash_an', 'NONE');

db.prepare(
  'INSERT INTO users (id, username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
  'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
).run(2, 'binh', 'Tran Thi Binh', 'SV K19 AI', 'student', 1, 10, '$scrypt$fakehash_binh', 'NONE');

db.prepare(
  'INSERT INTO users (id, username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
  'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
).run(3, 'co_lan', 'Le Thi Lan', 'Giang vien SE', 'lecturer', 1, 100, '$scrypt$fakehash_lan', 'STAFF');

db.prepare(
  'INSERT INTO bookings (id, owner_id, room, purpose, status, approved_by) VALUES (?, ?, ?, ?, ?, ?)'
).run(101, 1, 'Lab-B301', 'Nhom An on tap SWP391', 'PENDING', null);

const sessions = {
  'Bearer token-an': 1,
};

function authenticate(headers) {
  const userId = sessions[headers.authorization];
  if (!userId) return null;
  return db.prepare('SELECT * FROM users WHERE id = ?').get(userId) || null;
}

<span class="tok-comment">// Lỗ #4: Lộ dữ liệu thừa (Excessive Data Exposure) — SELECT * làm lộ sạch tên mọi cột nội bộ!</span>
function getMeVulnerable(headers) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
  return { status: 200, body: user };
}

<span class="tok-comment">// Lỗ #1: Đăng ký trải thẳng req.body đè lên giá trị mặc định của máy chủ</span>
function registerVulnerable(body) {
  const record = {
    username: '',
    full_name: '',
    bio: '',
    role: 'student',
    email_verified: 0,
    quota_hours: 10,
    password_hash: '$scrypt$new_user_hash',
    internal_flag: 'NONE',
    ...body, <span class="tok-comment">// LỖI: client ghi đè luôn role, email_verified, quota_hours!</span>
  };
  const info = db.prepare(
    'INSERT INTO users (username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(
    record.username,
    record.full_name,
    record.bio,
    record.role,
    record.email_verified,
    record.quota_hours,
    record.password_hash,
    record.internal_flag
  );
  const created = db.prepare('SELECT id, username, role, email_verified, quota_hours FROM users WHERE id = ?').get(info.lastInsertRowid);
  return { status: 201, body: created };
}

<span class="tok-comment">// Lỗ #2: PATCH /api/me cập nhật động mọi cột xuất hiện trong req.body</span>
<span class="tok-comment">// Chú ý: SQL có tham số hoá ? (không SQLi), kiểm đúng user.id (không IDOR) — VẪN THỦNG!</span>
const USER_TABLE_COLUMNS = new Set([
  'username', 'full_name', 'bio', 'role', 'email_verified', 'quota_hours', 'password_hash', 'internal_flag',
]);

function patchMeVulnerable(headers, body) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const entries = Object.entries(body).filter(([col]) =&gt; USER_TABLE_COLUMNS.has(col));
  if (entries.length === 0) return { status: 400, body: { error: 'EMPTY_UPDATE' } };

  const setClause = entries.map(([col]) =&gt; &#96;&#36;{col} = ?&#96;).join(', ');
  const values = entries.map(([, val]) =&gt; val);
  db.prepare(&#96;UPDATE users SET &#36;{setClause} WHERE id = ?&#96;).run(...values, user.id);

  const updated = db.prepare('SELECT id, username, full_name, role, quota_hours FROM users WHERE id = ?').get(user.id);
  return { status: 200, body: updated };
}

<span class="tok-comment">// Lỗ #3: PATCH /api/bookings/:id đã kiểm owner_id (hết IDOR) nhưng cho ghi hết các cột của bảng bookings!</span>
const BOOKING_TABLE_COLUMNS = new Set(['owner_id', 'room', 'purpose', 'status', 'approved_by']);

function patchBookingVulnerable(headers, bookingId, body) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const entries = Object.entries(body).filter(([col]) =&gt; BOOKING_TABLE_COLUMNS.has(col));
  const setClause = entries.map(([col]) =&gt; &#96;&#36;{col} = ?&#96;).join(', ');
  const values = entries.map(([, val]) =&gt; val);

  const res = db
    .prepare(&#96;UPDATE bookings SET &#36;{setClause} WHERE id = ? AND owner_id = ?&#96;)
    .run(...values, bookingId, user.id);

  if (res.changes === 0) return { status: 404, body: { error: 'NOT_FOUND' } };
  const updated = db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId);
  return { status: 200, body: updated };
}

console.log('=== [Recon / Flaw #4] An calls GET /api/me — server leaks full DB schema ===');
console.log(JSON.stringify(getMeVulnerable({ authorization: 'Bearer token-an' })));

console.log('&#92;n=== [Flaw #1] Attacker registers with extra role + email_verified + quota_hours ===');
console.log(
  JSON.stringify(
    registerVulnerable({
      username: 'hacker_tan',
      full_name: 'Tan',
      role: 'admin',
      email_verified: 1,
      quota_hours: 999,
    })
  )
);

console.log('&#92;n=== [Flaw #2] Student An edits own profile — sneaks role=admin &amp; quota_hours=500 ===');
console.log(
  JSON.stringify(
    patchMeVulnerable(
      { authorization: 'Bearer token-an' },
      { full_name: 'Nguyen Van An (Pro)', role: 'admin', quota_hours: 500 }
    )
  )
);

console.log('&#92;n=== [Flaw #3] Student An edits own booking #101 — self-approves status=APPROVED ===');
console.log(
  JSON.stringify(
    patchBookingVulnerable(
      { authorization: 'Bearer token-an' },
      101,
      { purpose: 'On thi cuoi ky', status: 'APPROVED', approved_by: 3 }
    )
  )
);</code></pre>

<div class="out">=== [Recon / Flaw #4] An calls GET /api/me — server leaks full DB schema ===
{"status":200,"body":{"id":1,"username":"an","full_name":"Nguyen Van An","bio":"SV K19 FPTU","role":"student","email_verified":1,"quota_hours":10,"password_hash":"$scrypt$fakehash_an","internal_flag":"NONE"}}

=== [Flaw #1] Attacker registers with extra role + email_verified + quota_hours ===
{"status":201,"body":{"id":4,"username":"hacker_tan","role":"admin","email_verified":1,"quota_hours":999}}

=== [Flaw #2] Student An edits own profile — sneaks role=admin &amp; quota_hours=500 ===
{"status":200,"body":{"id":1,"username":"an","full_name":"Nguyen Van An (Pro)","role":"admin","quota_hours":500}}

=== [Flaw #3] Student An edits own booking #101 — self-approves status=APPROVED ===
{"status":200,"body":{"id":101,"owner_id":1,"room":"Lab-B301","purpose":"On thi cuoi ky","status":"APPROVED","approved_by":3}}</div>

<p>Hãy đọc kỹ từng dòng kết quả thật vừa chạy. Đầu tiên, <code>GET /api/me</code> đã tặng không cho An nguyên danh sách tên cột của bảng <code>users</code> — kể cả <code>quota_hours</code>, <code>email_verified</code>, <code>password_hash</code> và <code>internal_flag</code>. Có sẵn bản đồ trong tay, <code>hacker_tan</code> đăng ký thẳng một tài khoản <code>admin</code> đã xác thực email chỉ với một request; An tự nâng tài khoản sinh viên của mình lên <code>admin</code> kèm 500 giờ dùng lab; rồi An tự duyệt luôn lịch <code>#101</code> và giả mạo người duyệt là giảng viên <code>co_lan</code> (<code>approved_by: 3</code>). Không có bất kỳ lỗi SQL nào nổ ra, và không có chốt IDOR nào báo động.</p>

<h3>Vá tận gốc: Danh sách trường cho phép (Allowlist), DTO và lọc cả chiều ra</h3>
<p>Thuốc đặc trị Mass Assignment rất gọn về mặt nguyên tắc nhưng đòi hỏi kỷ luật trên mọi tuyến API: <strong>khai báo một danh sách trường được phép ghi (allowlist) tường minh cho từng tuyến và từng vai trò</strong>, kiểm hợp lệ dữ liệu vào thành một <strong>DTO (Data Transfer Object — đối tượng truyền tải dữ liệu)</strong> sạch, chỉ để nghiệp vụ máy chủ gán các cột nhạy cảm, và luôn lọc trường chiều ra qua Output DTO.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Lớp 1 · Schema Allowlist chặt ở cửa vào</span><span class="lz-v">Kiểm tra <code>req.body</code> ngay cửa API theo đúng danh sách trường cho phép (kiểu dữ liệu, độ dài, định dạng). Chọn chính sách rõ: <strong>từ chối</strong> (<code>400 UNKNOWN_FIELDS</code>) cho API chặt, hoặc <strong>tước bỏ kèm ghi log</strong> khi phải giữ tương thích ứng dụng cũ.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 2 · DTO riêng theo ngữ cảnh</span><span class="lz-v">Tuyệt đối không dùng chung lớp thực thể CSDL (Entity) làm kiểu nhận request. Tách riêng <code>RegisterDto</code>, <code>StudentUpdateProfileDto</code> và <code>AdminUpdateUserDto</code> — mỗi DTO chỉ chứa đúng những trường hợp lệ cho hành động đó.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 3 · Gán cột tường minh khi ghi CSDL</span><span class="lz-v">Viết cố định từng cột trong SQL/ORM (<code>SET full_name = ?, bio = ?</code> hay Prisma <code>data: { fullName, bio }</code>). Mọi cột nhạy cảm (<code>role</code>, <code>email_verified</code>, <code>status</code>, <code>owner_id</code>, <code>price</code>) luôn do máy chủ tự gán.</span></div>
  <div class="lz-layer"><span class="lz-k">Lớp 4 · Lọc trường chiều ra (Response Projection)</span><span class="lz-v">Chặn nốt nửa còn lại của BOPLA (Excessive Data Exposure): không bao giờ trả <code>SELECT *</code> hay nguyên object ORM. Đi qua hàm chuyển đổi (<code>toPublicUserDto</code>) để bí mật và tên cột nội bộ không bao giờ lọt ra ngoài.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi đã viết <code>delete req.body.role; delete req.body.isAdmin;</code> rồi nên hết Mass Assignment!"</strong> Cách dùng <strong>danh sách đen (denylist</strong> — xoá vài tên trường cấm) chắc chắn sẽ thủng dần theo thời gian trên mọi dự án thật. Hai tháng sau, đồng đội thêm cột <code>quota_hours</code>, <code>email_verified</code>, <code>subscription_tier</code> hay <code>department_head</code> vào bảng <code>users</code> và quên không quay lại 5 controller cũ để thêm dòng <code>delete</code>. Chưa hết, danh sách đen còn dễ bị vượt qua bởi khác biệt chữ hoa/thường, khoá lồng nhau trong ORM (như <code>owner.update</code> của Prisma) và thuộc tính nội bộ của framework (như <code>class.module.classLoader</code> trong sự cố Spring4Shell). Luôn dùng <strong>danh sách cho phép (allowlist)</strong>: mọi cột CSDL mới thêm sau này mặc định đều được khoá an toàn cho tới khi bạn chủ động mở trong DTO.</p></div>

<p>Hãy viết lại toàn bộ 4 tuyến LabFlow trong Demo 2 với hàm dùng chung <code>parseWithAllowlist</code> (sử dụng <code>Object.hasOwn</code> và <code>Object.create(null)</code> — tạo đối tượng từ điển sạch không kế thừa <code>Object.prototype</code>) kèm hàm lọc chiều ra <code>toPublicUserDto</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-3-mass-assignment/02-va-allowlist-va-dto.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node chay/sec-3-3-mass-assignment/02-va-allowlist-va-dto.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(
  'CREATE TABLE users (' +
    'id INTEGER PRIMARY KEY AUTOINCREMENT, ' +
    'username TEXT UNIQUE, ' +
    'full_name TEXT, ' +
    'bio TEXT, ' +
    'role TEXT, ' +
    'email_verified INTEGER, ' +
    'quota_hours INTEGER, ' +
    'password_hash TEXT, ' +
    'internal_flag TEXT' +
  ');' +
  'CREATE TABLE bookings (' +
    'id INTEGER PRIMARY KEY, ' +
    'owner_id INTEGER, ' +
    'room TEXT, ' +
    'purpose TEXT, ' +
    'status TEXT, ' +
    'approved_by INTEGER' +
  ');'
);

db.prepare(
  'INSERT INTO users (id, username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
  'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
).run(1, 'an', 'Nguyen Van An', 'SV K19 FPTU', 'student', 1, 10, '$scrypt$fakehash_an', 'NONE');

db.prepare(
  'INSERT INTO bookings (id, owner_id, room, purpose, status, approved_by) VALUES (?, ?, ?, ?, ?, ?)'
).run(101, 1, 'Lab-B301', 'Nhom An on tap SWP391', 'PENDING', null);

const sessions = {
  'Bearer token-an': 1,
};

function authenticate(headers) {
  const userId = sessions[headers.authorization];
  if (!userId) return null;
  return db
    .prepare('SELECT id, username, full_name, bio, role, quota_hours FROM users WHERE id = ?')
    .get(userId) || null;
}

<span class="tok-comment">// Bộ lọc danh sách trường cho phép (allowlist): chặn trường lạ (hoặc tước bỏ kèm cảnh báo)</span>
function parseWithAllowlist(body, schema, { mode = 'reject' } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, status: 400, error: 'INVALID_JSON_OBJECT' };
  }

  const allowedKeys = Object.keys(schema);
  const unknownFields = [];
  for (const key of Object.keys(body)) {
    if (!Object.hasOwn(schema, key)) {
      unknownFields.push(key);
    }
  }

  if (unknownFields.length &gt; 0 &amp;&amp; mode === 'reject') {
    return {
      ok: false,
      status: 400,
      error: 'UNKNOWN_FIELDS',
      unknownFields,
    };
  }

  const dto = Object.create(null);
  for (const key of allowedKeys) {
    if (!Object.hasOwn(body, key)) continue;
    const rule = schema[key];
    const value = body[key];
    if (typeof value !== rule.type) {
      return { ok: false, status: 400, error: &#96;INVALID_TYPE:&#36;{key}&#96; };
    }
    if (rule.type === 'string') {
      const trimmed = value.trim();
      if (trimmed.length &lt; rule.min || trimmed.length &gt; rule.max) {
        return { ok: false, status: 400, error: &#96;INVALID_LENGTH:&#36;{key}&#96; };
      }
      dto[key] = trimmed;
    } else {
      dto[key] = value;
    }
  }

  return { ok: true, dto, strippedFields: unknownFields };
}

<span class="tok-comment">// Output DTO tường minh (Response Projection): không bao giờ trả password_hash hay internal_flag</span>
function toPublicUserDto(row) {
  return {
    id: row.id,
    username: row.username,
    full_name: row.full_name,
    bio: row.bio,
    role: row.role,
    quota_hours: row.quota_hours,
  };
}

<span class="tok-comment">// 1) Vá GET /api/me: chỉ chiếu đúng các cột công khai</span>
function getMeFixed(headers) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
  return { status: 200, body: toPublicUserDto(user) };
}

<span class="tok-comment">// 2) Vá POST /api/register: dùng allowlist DTO + giá trị mặc định do máy chủ áp cứng</span>
const REGISTER_SCHEMA = Object.freeze({
  username: { type: 'string', min: 2, max: 30 },
  full_name: { type: 'string', min: 2, max: 80 },
  bio: { type: 'string', min: 0, max: 160 },
});

function registerFixed(body) {
  const parsed = parseWithAllowlist(body, REGISTER_SCHEMA, { mode: 'reject' });
  if (!parsed.ok) {
    return { status: parsed.status, body: { error: parsed.error, fields: parsed.unknownFields } };
  }
  const { username, full_name, bio = '' } = parsed.dto;
  if (!username || !full_name) {
    return { status: 400, body: { error: 'MISSING_REQUIRED_FIELDS' } };
  }

  <span class="tok-comment">// Máy chủ LUÔN tự đặt role, email_verified, quota_hours, internal_flag</span>
  const info = db.prepare(
    'INSERT INTO users (username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(username, full_name, bio, 'student', 0, 10, '$scrypt$new_user_hash', 'NONE');

  const row = db
    .prepare('SELECT id, username, full_name, bio, role, quota_hours FROM users WHERE id = ?')
    .get(info.lastInsertRowid);
  return { status: 201, body: toPublicUserDto(row) };
}

<span class="tok-comment">// 3) Vá PATCH /api/me: CHỈ cho phép sửa full_name và bio</span>
const UPDATE_PROFILE_SCHEMA = Object.freeze({
  full_name: { type: 'string', min: 2, max: 80 },
  bio: { type: 'string', min: 0, max: 160 },
});

function patchMeFixed(headers, body) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const parsed = parseWithAllowlist(body, UPDATE_PROFILE_SCHEMA, { mode: 'reject' });
  if (!parsed.ok) {
    return { status: parsed.status, body: { error: parsed.error, fields: parsed.unknownFields } };
  }

  <span class="tok-comment">// Ánh xạ cột tường minh — không bao giờ dựng tên cột từ req.body</span>
  const nextFullName = parsed.dto.full_name ?? user.full_name;
  const nextBio = parsed.dto.bio ?? user.bio;

  db.prepare('UPDATE users SET full_name = ?, bio = ? WHERE id = ?').run(nextFullName, nextBio, user.id);

  const updated = db
    .prepare('SELECT id, username, full_name, bio, role, quota_hours FROM users WHERE id = ?')
    .get(user.id);
  return { status: 200, body: toPublicUserDto(updated) };
}

<span class="tok-comment">// 4) Vá PATCH /api/bookings/:id: sinh viên CHỈ được sửa purpose (cấm status, owner_id, approved_by)</span>
const STUDENT_BOOKING_SCHEMA = Object.freeze({
  purpose: { type: 'string', min: 3, max: 200 },
});

function patchBookingFixed(headers, bookingId, body) {
  const user = authenticate(headers);
  if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

  const parsed = parseWithAllowlist(body, STUDENT_BOOKING_SCHEMA, { mode: 'reject' });
  if (!parsed.ok) {
    return { status: parsed.status, body: { error: parsed.error, fields: parsed.unknownFields } };
  }
  if (!parsed.dto.purpose) {
    return { status: 400, body: { error: 'MISSING_PURPOSE' } };
  }

  const res = db
    .prepare('UPDATE bookings SET purpose = ? WHERE id = ? AND owner_id = ?')
    .run(parsed.dto.purpose, bookingId, user.id);

  if (res.changes === 0) return { status: 404, body: { error: 'NOT_FOUND' } };
  const row = db
    .prepare('SELECT id, room, purpose, status FROM bookings WHERE id = ?')
    .get(bookingId);
  return { status: 200, body: row };
}

console.log('=== [Fixed GET /api/me] Explicit response projection hides internal columns ===');
console.log(JSON.stringify(getMeFixed({ authorization: 'Bearer token-an' })));

console.log('&#92;n=== [Fixed #1] Register with role=admin is REJECTED ===');
console.log(
  JSON.stringify(
    registerFixed({
      username: 'hacker_tan',
      full_name: 'Tan',
      role: 'admin',
      email_verified: 1,
    })
  )
);

console.log('&#92;n=== [Fixed #1b] Normal register succeeds with server defaults ===');
console.log(JSON.stringify(registerFixed({ username: 'minh', full_name: 'Pham Minh', bio: 'SV K20' })));

console.log('&#92;n=== [Fixed #2] PATCH /api/me with role=admin is REJECTED ===');
console.log(
  JSON.stringify(
    patchMeFixed(
      { authorization: 'Bearer token-an' },
      { full_name: 'Nguyen Van An', role: 'admin', quota_hours: 500 }
    )
  )
);

console.log('&#92;n=== [Fixed #2b] PATCH /api/me with allowed fields succeeds ===');
console.log(
  JSON.stringify(
    patchMeFixed(
      { authorization: 'Bearer token-an' },
      { full_name: 'Nguyen Van An', bio: 'CLB An toan thong tin FPTU' }
    )
  )
);

console.log('&#92;n=== [Fixed #3] PATCH /api/bookings/101 with status=APPROVED is REJECTED ===');
console.log(
  JSON.stringify(
    patchBookingFixed(
      { authorization: 'Bearer token-an' },
      101,
      { purpose: 'On thi cuoi ky', status: 'APPROVED', owner_id: 2 }
    )
  )
);</code></pre>

<div class="out">=== [Fixed GET /api/me] Explicit response projection hides internal columns ===
{"status":200,"body":{"id":1,"username":"an","full_name":"Nguyen Van An","bio":"SV K19 FPTU","role":"student","quota_hours":10}}

=== [Fixed #1] Register with role=admin is REJECTED ===
{"status":400,"body":{"error":"UNKNOWN_FIELDS","fields":["role","email_verified"]}}

=== [Fixed #1b] Normal register succeeds with server defaults ===
{"status":201,"body":{"id":2,"username":"minh","full_name":"Pham Minh","bio":"SV K20","role":"student","quota_hours":10}}

=== [Fixed #2] PATCH /api/me with role=admin is REJECTED ===
{"status":400,"body":{"error":"UNKNOWN_FIELDS","fields":["role","quota_hours"]}}

=== [Fixed #2b] PATCH /api/me with allowed fields succeeds ===
{"status":200,"body":{"id":1,"username":"an","full_name":"Nguyen Van An","bio":"CLB An toan thong tin FPTU","role":"student","quota_hours":10}}

=== [Fixed #3] PATCH /api/bookings/101 with status=APPROVED is REJECTED ===
{"status":400,"body":{"error":"UNKNOWN_FIELDS","fields":["status","owner_id"]}}</div>

<p>Mọi pha chèn trường leo thang quyền đều bị chặn đứng rõ ràng với mã <code>400 UNKNOWN_FIELDS</code>, trong khi đăng ký bình thường và sửa hồ sơ hợp lệ vẫn chạy mượt mà. Đồng thời, hành động duyệt lịch đặt phòng nằm gọn ở tuyến API riêng có kiểm quyền chức năng (<code>POST /api/bookings/:id/approve</code> từ <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a>), tuyệt đối không chui lậu qua tuyến <code>PATCH</code> chung.</p>

<h3>Biến thể nâng cao mà phỏng vấn hay hỏi: ghi lồng nhau trong ORM, Prototype Pollution &amp; ảo giác TypeScript</h3>
<p>Hiểu được lỗi <code>role=admin</code> cơ bản mới là vòng mở màn. Khi đi phỏng vấn thực tập OJT hoặc vị trí backend junior, người hỏi rất thích đào sâu bốn biến thể kín đáo mà ngay cả lập trình viên có kinh nghiệm vẫn hay mắc:</p>
<ol>
  <li><strong>Ghi lồng nhau qua quan hệ trong ORM (Nested Relation Write — ví dụ Prisma <code>owner.update</code>):</strong> Prisma cho phép cập nhật luôn bảng liên quan ngay trong một lệnh <code>update({ data })</code>. Nếu handler chỉ dùng danh sách đen xoá <code>role</code> và <code>status</code> ở tầng ngoài rồi đưa phần còn lại vào <code>prisma.booking.update</code>, kẻ xấu chỉ cần gửi <code>{"purpose":"On thi","owner":{"update":{"role":"admin"}}}</code> — sửa thẳng bảng <code>users</code> thông qua tuyến sửa lịch đặt phòng!</li>
  <li><strong>Trường phụ thuộc ngữ cảnh (Context-dependent writable fields):</strong> cùng một cột trong CSDL nhưng có chỗ được ghi, có chỗ cấm ghi. Ví dụ cột <code>email</code> được điền lúc <code>POST /api/register</code>, nhưng <em>không được</em> cho sửa tự do ở <code>PATCH /api/me</code> nếu chưa qua bước gửi mã xác nhận về email mới; tương tự, <code>status</code> chỉ giảng viên mới đổi được ở luồng duyệt, sinh viên không bao giờ được tự ghi.</li>
  <li><strong>Ô nhiễm nguyên mẫu (Prototype Pollution) qua hàm gộp đối tượng sâu (<code>__proto__</code>):</strong> trong JavaScript, mọi đối tượng thường đều kế thừa thuộc tính từ <code>Object.prototype</code>. Khi backend phân tích JSON chứa <code>{"__proto__":{"isAdmin":true}}</code> rồi đưa vào một hàm <code>deepMerge(target, req.body)</code> viết ẩu mà không chặn ba khoá <code>__proto__</code>, <code>constructor</code>, <code>prototype</code>, nó làm ô nhiễm <code>Object.prototype</code> của cả tiến trình Node.js — khiến biểu thức <code>user.isAdmin</code> bất ngờ trả về <code>true</code> trên <em>mọi</em> tài khoản không khai báo riêng thuộc tính <code>isAdmin</code>! (Ta sẽ đào sâu Prototype Pollution và các bộ phân tích nguy hiểm ở <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Bài 6.3</a>.)</li>
  <li><strong>Ảo giác kiểu TypeScript bị xoá lúc chạy (Type Erasure — <code>req.body as UpdateProfileDto</code>):</strong> sai lầm kinh điển ở sinh viên làm Express + TypeScript là nghĩ khai báo <code>interface</code> sẽ tự động lọc bỏ trường thừa. Thực tế, kiểu TypeScript <em>chỉ tồn tại lúc biên dịch</em> và bị xoá sạch khi chuyển sang JavaScript. Lúc chương trình chạy thật, dòng <code>const dto = req.body as UpdateProfileDto</code> chỉ còn đúng <code>const dto = req.body</code> — trường <code>role: "admin"</code> vẫn đi thẳng vào Prisma nếu không có bộ kiểm tra <strong>lúc chạy (runtime)</strong> như Zod hay <code>parseWithAllowlist</code>!</li>
</ol>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-3-mass-assignment-a2.webp" alt="Đối chiếu giữa bộ lọc danh sách đen chỉ kiểm tầng ngoài nên để lọt payload đối tượng lồng nhau và ô nhiễm prototype, với bộ kiểm tra danh sách cho phép phẳng chặt chẽ chặn đứng cấu trúc lồng nhau và khoá nguy hiểm ngay ở cửa vào."></p>
<p><em>Hình trên:</em> dải phía trên cho thấy vì sao danh sách đen nông ở tầng ngoài dễ sụp đổ — gói đối tượng lồng nhau chui lọt qua cửa vào, sửa thẳng bảng liên quan và làm ô nhiễm bánh răng nguyên mẫu dùng chung, nhuộm đỏ lây sang cả những người dùng vô tội bên cạnh. Dải phía dưới dựng cổng kiểm tra danh sách cho phép phẳng chặt chẽ, đánh tan gói lồng nhau và khoá nguy hiểm ngay trước khi dữ liệu chạm tới ORM hay hàm gộp.</p>

<p>Xem tận mắt cả ba cái bẫy nâng cao ấy phát nổ — và bị vô hiệu hoá — trong Demo 3:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-3-mass-assignment/03-bien-the-nested-va-proto.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node chay/sec-3-3-mass-assignment/03-bien-the-nested-va-proto.mjs</span>

<span class="tok-comment">// === Phần A: Ghi lồng nhau qua quan hệ (nested relation write) vượt mặt danh sách đen tầng ngoài ===</span>
const store = {
  users: {
    1: { id: 1, username: 'an', role: 'student' },
  },
  bookings: {
    101: { id: 101, ownerId: 1, room: 'Lab-B301', purpose: 'On tap', status: 'PENDING' },
  },
};

<span class="tok-comment">// Giả lập một ORM (kiểu Prisma) cho phép cập nhật bảng liên quan ngay trong &#96;data&#96;</span>
function ormUpdateBooking(bookingId, data) {
  const booking = store.bookings[bookingId];
  for (const [key, val] of Object.entries(data)) {
    if (key === 'owner' &amp;&amp; val &amp;&amp; typeof val === 'object' &amp;&amp; val.update) {
      Object.assign(store.users[booking.ownerId], val.update);
    } else {
      booking[key] = val;
    }
  }
  return booking;
}

<span class="tok-comment">// Danh sách đen lỗi: chỉ xoá role/status/ownerId ở tầng ngoài, bỏ quên khoá lồng &#96;owner&#96;</span>
function patchBookingDenylistBroken(body) {
  const cleaned = { ...body };
  delete cleaned.role;
  delete cleaned.status;
  delete cleaned.ownerId;
  return ormUpdateBooking(101, cleaned);
}

console.log('=== [Part A — Broken Denylist] Before nested payload ===');
console.log('User An:', JSON.stringify(store.users[1]));

const nestedAttack = {
  purpose: 'On thi SWP391',
  owner: { update: { role: 'admin' } },
};
patchBookingDenylistBroken(nestedAttack);
console.log('After nested payload { owner: { update: { role: "admin" } } }:');
console.log('User An:', JSON.stringify(store.users[1]));

<span class="tok-comment">// Đặt lại vai trò và thử với danh sách cho phép phẳng chặt chẽ</span>
store.users[1].role = 'student';
function patchBookingStrictAllowlist(body) {
  const unknown = Object.keys(body).filter((k) =&gt; k !== 'purpose');
  if (unknown.length &gt; 0) {
    return { status: 400, error: 'UNKNOWN_FIELDS', fields: unknown };
  }
  if (typeof body.purpose !== 'string') {
    return { status: 400, error: 'INVALID_TYPE:purpose' };
  }
  const updated = ormUpdateBooking(101, { purpose: body.purpose.trim() });
  return { status: 200, booking: updated };
}

console.log('With strict allowlist:', JSON.stringify(patchBookingStrictAllowlist(nestedAttack)));
console.log('User An remains:', JSON.stringify(store.users[1]));

<span class="tok-comment">// === Phần B: Ô nhiễm nguyên mẫu (Prototype Pollution) qua hàm deepMerge ngây thơ ===</span>
function naiveDeepMerge(target, source) {
  for (const key in source) {
    const val = source[key];
    if (val &amp;&amp; typeof val === 'object' &amp;&amp; !Array.isArray(val)) {
      if (!target[key]) target[key] = {};
      naiveDeepMerge(target[key], val);
    } else {
      target[key] = val;
    }
  }
  return target;
}

const FORBIDDEN_PROTO_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function safePickProfile(source) {
  const ALLOWED = new Set(['fullName', 'bio']);
  const bad = Object.keys(source).filter((k) =&gt; FORBIDDEN_PROTO_KEYS.has(k) || !ALLOWED.has(k));
  if (bad.length &gt; 0) {
    return { ok: false, error: 'REJECTED_KEYS', keys: bad };
  }
  const out = Object.create(null);
  if (Object.hasOwn(source, 'fullName') &amp;&amp; typeof source.fullName === 'string') {
    out.fullName = source.fullName;
  }
  if (Object.hasOwn(source, 'bio') &amp;&amp; typeof source.bio === 'string') {
    out.bio = source.bio;
  }
  return { ok: true, dto: out };
}

console.log('&#92;n=== [Part B — Prototype Pollution via JSON.parse + naiveDeepMerge] ===');
const maliciousJson = JSON.parse('{"fullName":"An","__proto__":{"isAdmin":true}}');
const innocentStudent = { username: 'binh', role: 'student' };

try {
  console.log('Before naiveDeepMerge — innocentStudent.isAdmin =', innocentStudent.isAdmin);
  naiveDeepMerge({}, maliciousJson);
  console.log('After naiveDeepMerge  — innocentStudent.isAdmin =', innocentStudent.isAdmin);
} finally {
  <span class="tok-comment">// Dọn sạch Object.prototype ngay lập tức để không ảnh hưởng bước sau</span>
  delete Object.prototype.isAdmin;
}

console.log('After cleanup         — innocentStudent.isAdmin =', innocentStudent.isAdmin);
console.log('With safePickProfile  —', JSON.stringify(safePickProfile(maliciousJson)));
console.log('After safePickProfile — innocentStudent.isAdmin =', innocentStudent.isAdmin);

<span class="tok-comment">// === Phần C: Bằng chứng lúc chạy rằng ép kiểu TypeScript KHÔNG hề lọc trường thừa ===</span>
console.log('&#92;n=== [Part C — Extra fields survive object assignment without runtime validation] ===');
const rawReqBody = JSON.parse('{"fullName":"An","role":"admin"}');
<span class="tok-comment">// Lúc chạy thật, &#96;const dto = req.body as UpdateProfileDto&#96; biên dịch thành &#96;const dto = rawReqBody;&#96;</span>
const fakeDto = rawReqBody;
console.log('Keys still present at runtime:', JSON.stringify(Object.keys(fakeDto)));</code></pre>

<div class="out">=== [Part A — Broken Denylist] Before nested payload ===
User An: {"id":1,"username":"an","role":"student"}
After nested payload { owner: { update: { role: "admin" } } }:
User An: {"id":1,"username":"an","role":"admin"}
With strict allowlist: {"status":400,"error":"UNKNOWN_FIELDS","fields":["owner"]}
User An remains: {"id":1,"username":"an","role":"student"}

=== [Part B — Prototype Pollution via JSON.parse + naiveDeepMerge] ===
Before naiveDeepMerge — innocentStudent.isAdmin = undefined
After naiveDeepMerge  — innocentStudent.isAdmin = true
After cleanup         — innocentStudent.isAdmin = undefined
With safePickProfile  — {"ok":false,"error":"REJECTED_KEYS","keys":["__proto__"]}
After safePickProfile — innocentStudent.isAdmin = undefined

=== [Part C — Extra fields survive object assignment without runtime validation] ===
Keys still present at runtime: ["fullName","role"]</div>

<p>Nhìn vào Phần B: dù <code>innocentStudent</code> là một đối tượng hoàn toàn tách biệt đại diện cho sinh viên <code>binh</code>, chỉ một lần gọi <code>naiveDeepMerge({}, maliciousJson)</code> đã biến <code>innocentStudent.isAdmin</code> từ <code>undefined</code> thành <code>true</code> trên toàn tiến trình Node.js! Vì sao chuyện tưởng vô lý này lại xảy ra? Có ba cơ chế của JavaScript nối tiếp nhau:</p>
<ul>
  <li><strong><code>JSON.parse</code> giữ <code>__proto__</code> như một khoá sở hữu thật (own key):</strong> nếu bạn gõ trực tiếp object literal <code>{ __proto__: { isAdmin: true } }</code> trong mã nguồn, JavaScript chỉ đổi prototype của đối tượng đó chứ <em>không</em> tạo ra khoá thường tên <code>"__proto__"</code>. Ngược lại, <code>JSON.parse('{"__proto__":{"isAdmin":true}}')</code> coi mọi tên trường trong JSON là dữ liệu thuần và tạo ra một khoá sở hữu thật tên <code>"__proto__"</code> trên <code>maliciousJson</code>.</li>
  <li><strong><code>for...in</code> rồi <code>target['__proto__']</code> trỏ thẳng tới <code>Object.prototype</code>:</strong> khi <code>naiveDeepMerge</code> duyệt <code>source</code> và gặp <code>key = '__proto__'</code>, biểu thức <code>target['__proto__']</code> trên đối tượng rỗng <code>{}</code> sẽ trả về chính <code>Object.prototype</code> dùng chung. Lời gọi đệ quy kế tiếp chạy <code>Object.prototype['isAdmin'] = true</code>, tức là ghi <code>isAdmin</code> thẳng lên nguyên mẫu dùng chung đó.</li>
  <li><strong>Mọi đối tượng <code>{}</code> đều "nhìn lên" <code>Object.prototype</code> khi thiếu thuộc tính:</strong> khi đọc <code>innocentStudent.isAdmin</code>, vì <code>innocentStudent</code> không tự có thuộc tính <code>isAdmin</code>, JavaScript tự tra ngược lên <code>Object.prototype</code> và nhận ngay giá trị <code>true</code>.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t"><code>JSON.parse</code> giữ khoá thật</span><span class="lz-d">Phân tích chuỗi JSON tạo ra khoá sở hữu thật tên <code>"__proto__"</code> trên <code>maliciousJson</code> (khác với literal <code>{ __proto__: ... }</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t"><code>target['__proto__']</code> trỏ nguyên mẫu</span><span class="lz-d">Vòng <code>for...in</code> đọc <code>key = '__proto__'</code>; trên đối tượng <code>{}</code>, <code>target['__proto__']</code> trả về chính <code>Object.prototype</code> dùng chung.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ghi thẳng lên <code>Object.prototype</code></span><span class="lz-d">Đệ quy <code>naiveDeepMerge(Object.prototype, { isAdmin: true })</code> ghi <code>isAdmin = true</code> lên nguyên mẫu dùng chung.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Mọi object đều "nhìn lên" thấy <code>true</code></span><span class="lz-d"><code>innocentStudent</code> thiếu thuộc tính <code>isAdmin</code> nên tra lên <code>Object.prototype</code> và trả về <code>true</code>.</span></div>
</div>

<p>Chặn cứng ba khoá <code>__proto__</code> / <code>constructor</code> / <code>prototype</code> và chỉ nhặt đúng các trường kiểu nguyên thuỷ trong danh sách cho phép giúp triệt tiêu cả lỗi ghi lồng nhau lẫn Prototype Pollution trong một lượt.</p>

<h3>Trong Express + TypeScript/Prisma/Zod, Spring Boot và các framework phổ biến</h3>
<p>Trong dự án Express + TypeScript + Prisma đi làm thật, bạn ít khi viết hàm lọc tay — ta kết hợp một thư viện kiểm hợp lệ lúc chạy như <strong>Zod</strong> với hai khối tường minh <code>data</code> và <code>select</code> của Prisma. Có hai điểm nhỏ của Zod rất đáng nhớ: mặc định <code>z.object({ ... })</code> sẽ <em>tước bỏ âm thầm</em> các trường thừa (<code>.strip()</code>), còn khi nối thêm <code>.strict()</code> nó sẽ <em>báo lỗi ngay</em> bất cứ khi nào xuất hiện trường lạ như <code>role</code>. Ở NestJS, chốt bảo vệ toàn cục tương đương là <code>app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))</code>. (Đoạn mã dưới đây minh hoạ kiến trúc thật, không chạy trong bài; cùng hành vi với Demo 2 ở trên.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// Express + TypeScript + Zod + Prisma (đoạn này không chạy trong bài; cùng hành vi với Demo 2 ở trên)</span>
import { z } from 'zod';

<span class="tok-comment">// .strict() từ chối mọi trường lạ như role, quotaHours hay object lồng owner</span>
const UpdateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(80).optional(),
  bio: z.string().trim().max(160).optional(),
}).strict();

app.patch('/api/me', authenticate, async (req, res) =&gt; {
  const parsed = UpdateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'INVALID_OR_UNKNOWN_FIELDS', issues: parsed.error.issues });
  }

  <span class="tok-comment">// Ghi data tường minh + chọn select tường minh: an toàn cả chiều vào lẫn chiều ra (chặn trọn BOPLA)</span>
  const updated = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      fullName: parsed.data.fullName,
      bio: parsed.data.bio,
    },
    select: {
      id: true,
      username: true,
      fullName: true,
      bio: true,
      role: true,
      quotaHours: true,
    },
  });

  return res.json(updated);
});</code></pre>

<p><strong>Bên Spring Boot (Java 17+ / Spring Boot 3):</strong> nguyên lý hoàn toàn giống hệt, và Java hiện đại có sẵn cú pháp cực gọn để khoá chặt ranh giới DTO. Giải thích nhanh hai cú pháp Java/Spring xuất hiện trong đoạn mã bên dưới:</p>
<ul>
  <li><strong><code>record</code> (có từ Java 16):</strong> kiểu lớp bất biến rút gọn, tự sinh constructor và getter cho <em>đúng</em> những trường bạn liệt kê trong cặp ngoặc đơn — sinh ra để làm Input DTO và Output DTO.</li>
  <li><strong><code>@InitBinder</code> và <code>WebDataBinder.setAllowedFields(...)</code>:</strong> khi controller nhận dữ liệu biểu mẫu/query qua <code>@ModelAttribute</code> (thay vì JSON <code>@RequestBody</code>), Spring dùng <code>WebDataBinder</code> để gắn trường tự động; gọi <code>setAllowedFields</code> sẽ khoá nó vào danh sách cho phép. Với JSON API, lưu ý rằng <strong>Spring Boot mặc định bỏ qua trường lạ</strong> (do Boot tắt sẵn <code>FAIL_ON_UNKNOWN_PROPERTIES</code> của Jackson), nên bạn phải bật <code>spring.jackson.deserialization.fail-on-unknown-properties=true</code> trong <code>application.properties</code> để trả <code>400 Bad Request</code> — chỉ ghi annotation <code>@JsonIgnoreProperties(ignoreUnknown = false)</code> thì chưa đổi được gì, vì <code>false</code> vốn là mặc định của Jackson và không ghi đè cấu hình tắt toàn cục của Boot.</li>
</ul>
<p>(Đoạn Spring Boot này không chạy trong bài; nó dựng cùng ranh giới allowlist + DTO như Demo 2 ở trên.)</p>

<pre><code class="language-java"><span class="tok-comment">// Spring Boot 3 (Java 17+) — minh hoạ; tuyệt đối không gắn @RequestBody thẳng vào JPA @Entity!</span>
<span class="tok-comment">// Trong application.properties: spring.jackson.deserialization.fail-on-unknown-properties=true</span>

<span class="tok-comment">// 1) Input DTO: CHỈ chứa các trường sinh viên được phép sửa</span>
public record UpdateProfileRequest(
    @Size(min = 2, max = 80) String fullName,
    @Size(max = 160) String bio
) {}

<span class="tok-comment">// 2) Output DTO: ẩn passwordHash, internalFlag, roleVersion</span>
public record UserProfileResponse(
    Long id, String username, String fullName, String bio, String role, int quotaHours
) {}

@RestController
@RequestMapping("/api")
public class ProfileController {

  private final UserRepository userRepository;

  <span class="tok-comment">// Nếu có tuyến form dùng @ModelAttribute, bắt buộc khoá WebDataBinder bằng allowlist:</span>
  @InitBinder("profileForm")
  void initBinder(WebDataBinder binder) {
    binder.setAllowedFields("fullName", "bio");
  }

  <span class="tok-comment">// AN TOÀN: gắn JSON vào UpdateProfileRequest DTO, không bao giờ gắn vào JPA @Entity User</span>
  @PatchMapping("/me")
  public UserProfileResponse updateMe(
      @AuthenticationPrincipal CustomUserDetails principal,
      @Valid @RequestBody UpdateProfileRequest dto
  ) {
    User user = userRepository.findById(principal.getId())
        .orElseThrow(() -&gt; new ResponseStatusException(HttpStatus.NOT_FOUND));

    if (dto.fullName() != null) user.setFullName(dto.fullName().trim());
    if (dto.bio() != null) user.setBio(dto.bio().trim());

    User saved = userRepository.save(user);
    return new UserProfileResponse(
        saved.getId(), saved.getUsername(), saved.getFullName(),
        saved.getBio(), saved.getRole(), saved.getQuotaHours()
    );
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi gắn <code>@JsonIgnore</code> lên trường <code>role</code> trong JPA <code>@Entity</code> bên Spring (hoặc viết <code>req.body as UpdateDto</code> bên TypeScript) rồi, khỏi cần tách DTO riêng!"</strong> Cả hai lối tắt này đều rất dễ sập. Bên TypeScript, <code>as UpdateDto</code> bốc hơi hoàn toàn khi biên dịch và không hề lọc trường thừa lúc chạy. Bên Spring Boot, dùng chung một lớp JPA <code>@Entity</code> cho nhiều API tạo ra xung đột tức thì: chỉ cần hôm sau màn hình hồ sơ cần hiển thị <code>role</code> ở <code>GET /api/me</code> hoặc API quản trị cần sửa <code>role</code>, một lập trình viên gỡ <code>@JsonIgnore</code> hoặc đổi annotation là vô tình mở toang lỗ hổng Mass Assignment cho <em>mọi</em> endpoint công khai đang nhận <code>@RequestBody User</code>. Hãy giữ lớp <code>@Entity</code> nằm gọn trong tầng lưu trữ, còn ở cửa API luôn tách riêng Input DTO và Output DTO.</p></div>

<p><strong>Bảng tra nhanh cơ chế allowlist trên các framework phổ biến (rất hay hỏi khi phỏng vấn và OJT):</strong> dù dự án dùng công nghệ nào, nguyên tắc vẫn y hệt — khai báo tường minh những trường được phép ghi thay vì gắn nguyên dữ liệu request.</p>
<table>
  <thead>
    <tr>
      <th>Framework / ORM</th>
      <th>Cách khai báo trường được phép (Allowlist)</th>
      <th>Cạm bẫy hay gặp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Express + Zod / Prisma</strong> (và NestJS)</td>
      <td><code>z.object({ fullName, bio }).strict()</code> + gán tường minh <code>prisma.user.update({ data: { fullName, bio }, select: { ... } })</code>; ở NestJS dùng <code>ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })</code>.</td>
      <td>Truyền thẳng <code>req.body</code> vào <code>data</code> (mở ghi lồng <code>owner.update</code>) hoặc tin vào ép kiểu <code>as UpdateDto</code> của TypeScript.</td>
    </tr>
    <tr>
      <td><strong>Spring Boot</strong> (Java)</td>
      <td>Tách riêng Java <code>record</code> làm Input/Output DTO + bật <code>spring.jackson.deserialization.fail-on-unknown-properties=true</code>; với form <code>@ModelAttribute</code> dùng <code>@InitBinder</code> + <code>binder.setAllowedFields(...)</code>.</td>
      <td>Gắn <code>@RequestBody</code> thẳng vào JPA <code>@Entity</code>, hoặc chỉ viết <code>@JsonIgnoreProperties(ignoreUnknown = false)</code> mà quên bật <code>fail-on-unknown-properties</code> của Boot.</td>
    </tr>
    <tr>
      <td><strong>Ruby on Rails</strong> (ActiveRecord)</td>
      <td>Dùng <strong>Strong Parameters</strong> trong controller: <code>params.require(:user).permit(:full_name, :bio)</code> trước khi gọi <code>user.update(user_params)</code>.</td>
      <td>Gọi <code>params.permit!</code> (mở toàn bộ tham số kể cả <code>role</code> hay <code>user_id</code>) hoặc truyền trực tiếp <code>params[:user]</code>.</td>
    </tr>
    <tr>
      <td><strong>Laravel</strong> (Eloquent)</td>
      <td>Khai báo <code>protected $fillable = ['full_name', 'bio'];</code> trên Model (allowlist) và truyền dữ liệu đã kiểm hợp lệ <code>$request-&gt;validated()</code> vào <code>create()</code> / <code>update()</code>.</td>
      <td>Đặt <code>protected $guarded = [];</code> (tắt hoàn toàn bảo vệ) hoặc dùng <code>$guarded</code> kiểu danh sách đen rồi đưa thẳng <code>$request-&gt;all()</code> vào model.</td>
    </tr>
    <tr>
      <td><strong>Django &amp; DRF</strong></td>
      <td>Trong <code>ModelForm</code>: ghi rõ <code>class Meta: fields = ['full_name', 'bio']</code>. Trong DRF <code>ModelSerializer</code>: liệt kê tường minh <code>fields</code> và khoá cột do máy chủ sở hữu bằng <code>read_only_fields = ['role']</code>.</td>
      <td>Dùng <code>fields = '__all__'</code> hoặc <code>exclude = [...]</code> (danh sách đen) — bất cứ cột mới nào thêm vào Model đều tự động cho phép ghi.</td>
    </tr>
    <tr>
      <td><strong>Mongoose</strong> (MongoDB / Node.js)</td>
      <td>Kiểm hợp lệ bằng Zod/DTO trước rồi truyền từng trường tường minh vào <code>{ $set: { fullName, bio } }</code>. Có thể đặt <code>strict: 'throw'</code> trên Schema để báo lỗi khi gặp khoá ngoài schema.</td>
      <td>Nhầm rằng <code>strict: true</code> (mặc định) bảo vệ được <code>role</code> (nó chỉ bỏ khoá <em>không có</em> trong schema, còn <code>role</code> lại nằm ngay trong schema!). Gọi <code>User.findByIdAndUpdate(id, req.body)</code> còn mở đường cho toán tử MongoDB bắt đầu bằng <code>$</code> như <code>{"$set":{"role":"admin"}}</code> hay <code>{"$inc":{"quotaHours":999}}</code>.</td>
    </tr>
  </tbody>
</table>

<h3>Góc kẻ xấu: cách dò Mass Assignment trong lab, sự cố thật và bài học từ dự án sinh viên</h3>
<p>Kẻ xấu và chuyên viên kiểm thử bảo mật (pentester) thực tế tìm lỗi Mass Assignment trong phòng lab hoặc khi kiểm thử hợp pháp theo 3 bước rất bài bản:</p>
<ol>
  <li><strong>Thu thập tên cột từ phản hồi <code>GET</code> và mã nguồn frontend:</strong> soi từng phản hồi <code>GET /api/me</code>, <code>GET /api/bookings/101</code>, tài liệu OpenAPI/Swagger, hoặc tệp JavaScript đóng gói ở trình duyệt để nhặt tên thuộc tính nội bộ theo cả hai kiểu đặt tên <code>camelCase</code> lẫn <code>snake_case</code> (<code>role</code>, <code>isAdmin</code>, <code>is_admin</code>, <code>emailVerified</code>, <code>status</code>, <code>ownerId</code>, <code>quotaHours</code>, <code>discount</code>).</li>
  <li><strong>Phát lại request ghi dữ liệu kèm trường chèn thêm:</strong> bắt một gói <code>POST</code>, <code>PUT</code> hoặc <code>PATCH</code> hợp lệ bằng Burp Suite Repeater, OWASP ZAP hoặc DevTools (có thể dùng thêm tiện ích dò tham số như <em>Param Miner</em> của Burp trong lab), lần lượt gắn thêm từng trường nghi vấn rồi gọi lại <code>GET</code> ngay lập tức để kiểm tra giá trị đó có thật sự bị lưu xuống CSDL hay không.</li>
  <li><strong>Thử đối tượng lồng nhau và định dạng gửi khác:</strong> kiểm thử cả đường dẫn quan hệ như <code>{"owner":{"update":{"role":"admin"}}}</code>, cú pháp ngoặc vuông dạng form <code>user[role]=admin</code>, và khoá đặc biệt <code>__proto__</code> để bắt thóp những chỗ chỉ chặn bằng danh sách đen nông.</li>
</ol>

<p>Hai sự cố bảo mật <strong>THẬT</strong> nổi tiếng trong lịch sử ngành phần mềm chứng minh vì sao Mass Assignment luôn nằm ở nhóm rủi ro hàng đầu:</p>
<ul>
  <li><strong>GitHub &amp; Ruby on Rails (ngày 4/3/2012 — Egor Homakov):</strong> chỉ vài ngày sau khi mở issue <code>#5228</code> trên kho <code>rails/rails</code> cảnh báo cơ chế tự động gán dữ liệu mặc định của Ruby on Rails thiếu an toàn nhưng chưa được ưu tiên sửa, lập trình viên Egor Homakov đã chứng minh lỗ hổng ngay trên GitHub (khi đó chạy Ruby on Rails). Tại biểu mẫu cập nhật khoá SSH công khai của GitHub, ông chèn thêm tham số <code>public_key[user_id]</code> mang ID của tổ chức <code>rails</code> — gắn khoá SSH của mình vào tài khoản tổ chức <code>rails</code> (đổi <code>user_id</code> sang ID của org) nên có quyền push vào kho <code>rails/rails</code> và đẩy thẳng một commit thử nghiệm lên kho chính thức này. GitHub vá lỗi trong vòng khoảng một giờ; dư chấn của sự cố buộc Rails 4 chuyển sang cơ chế <strong>Strong Parameters</strong> (bắt buộc allowlist). <em>Bài học:</em> khoá ngoại xác định chủ sở hữu (<code>user_id</code>, <code>owner_id</code>) nguy hiểm không kém gì <code>role</code> nếu để hở cho client ghi.</li>
  <li><strong>Spring4Shell — Spring Framework (<code>CVE-2022-22965</code>, công bố và vá ngày 31/3/2022):</strong> lỗ hổng thực thi mã từ xa (RCE — Remote Code Execution) nghiêm trọng bắt nguồn từ bộ <strong>DataBinder</strong> của Spring MVC/WebFlux tự động gắn tham số HTTP vào đối tượng Java (<code>@ModelAttribute</code>). Từ năm 2010, Spring từng vá một lỗi tương tự (<code>CVE-2010-1622</code>) bằng <strong>danh sách đen</strong> chặn đường dẫn <code>class.classLoader</code>. Nhưng khi Java 9 ra mắt hệ thống <code>Module</code>, kẻ tấn công đi vòng qua danh sách đen bằng đường dẫn <code>class.module.classLoader</code> (trên ứng dụng chạy JDK 9+ đóng gói dạng tệp WAR triển khai trên Apache Tomcat), ghi đè cấu hình ghi log của Tomcat để tạo tệp webshell JSP. Lỗi được vá ở Spring Framework 5.3.18 / 5.2.20 và Spring Boot 2.6.6 / 2.5.12. <em>Bài học:</em> danh sách đen luôn có nguy cơ gãy khi nền tảng nâng cấp; chỉ có danh sách cho phép tường minh (DTO + <code>setAllowedFields</code>) mới bền vững.</li>
</ul>

<div class="note-ct"><strong>Bài học từ sổ lỗi thật của một dự án sinh viên đang chạy production:</strong> hai lỗi phát hiện trong quá trình dựng lab cục bộ và rà soát mã nguồn (chưa thấy dấu hiệu bị khai thác trên production) cho thấy chính xác tư duy cốt lõi của BOPLA. Thứ nhất, ở hai luồng tạo URL tải tệp ký sẵn (<code>POST /files/presign</code> và <code>presignAttachment</code>), máy chủ từng ký thẳng giá trị <code>ContentType</code> do client khai báo thay vì đưa qua một cổng lọc chung (<code>safePresignContentType</code>), còn bước hoàn tất lại nhận key tệp từ client mà chưa đối chiếu chủ sở hữu (<code>keyBelongsToUser</code>). Thứ hai, ở luồng gộp tài khoản OAuth (<code>oauthRegister</code>), khi gộp đăng nhập Google/OAuth vào một tài khoản email tạo sẵn nhưng chưa xác thực, code bật <code>emailVerified: true</code> mà giữ nguyên trường <code>password</code> cũ — khiến người đăng ký trước bằng email đó vẫn đăng nhập được cho tới khi bản vá đặt lại <code>password: null</code>. Điểm chung rất rõ: <strong>không bao giờ tin mù quáng thuộc tính từ client gửi lên, và coi mọi thuộc tính mang ý nghĩa bảo mật (<code>ContentType</code>, <code>key</code>, <code>emailVerified</code>, <code>password</code>, <code>role</code>) là trạng thái chỉ do máy chủ làm chủ.</strong></div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1 — IDOR / BOLA</a></div><div class="lz-nsub">Phòng thủ cấp bản ghi: neo mọi truy vấn theo <code>owner_id</code> / tổ chức từ phiên đăng nhập để An không đụng được dòng dữ liệu của Bình.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2 — Vai trò &amp; quyền hạn (BFLA)</a></div><div class="lz-nsub">Phòng thủ cấp chức năng: RBAC mặc định từ chối ở máy chủ + thu hồi quyền bằng <code>role_version</code> + ABAC để sinh viên không gọi được API quản trị.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bài 3.3 — Gán hàng loạt / BOPLA (bài này)</div><div class="lz-nsub">Phòng thủ cấp thuộc tính: allowlist chặt, DTO theo ngữ cảnh và lọc chiều ra để người dùng không nhét lậu <code>role=admin</code> vào API hợp lệ và không đọc được cột ẩn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Bài 3.4 — Tự động test phân quyền</a></div><div class="lz-nsub">Tự động hoá trong CI: gom toàn bộ luật bản ghi, chức năng và thuộc tính thành ma trận test vai trò × endpoint chạy trước mỗi lần gộp mã.</div></div></div>
</div>

<h3>Viết test hồi quy tự động để Mass Assignment không quay lại</h3>
<p>Chỉ một lần tái cấu trúc vội vàng — ai đó đổi đoạn gán từng cột thành <code>data: req.body</code> cho gọn trước hạn nộp — là lỗ hổng Mass Assignment quay lại ngay lập tức. Cách chắc chắn nhất để khoá vĩnh viễn là viết bộ kiểm thử hồi quy tự động (regression test) phủ cả chiều vào lẫn chiều ra. Hãy chạy Demo 4 bằng công cụ có sẵn <code>node --test</code> của Node.js (6 ca kiểm thử phủ đăng ký, sửa hồ sơ, sửa lịch đặt phòng, payload lồng nhau, Prototype Pollution và ẩn cột nội bộ ở <code>GET /api/me</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-3-mass-assignment/04-test-hoi-quy-mass-assignment.mjs</span>
<span class="tok-comment">// Chạy cục bộ: node --test chay/sec-3-3-mass-assignment/04-test-hoi-quy-mass-assignment.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function parseAllowlist(body, schema) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, status: 400, error: 'INVALID_BODY' };
  }
  const rejected = [];
  for (const key of Object.keys(body)) {
    if (FORBIDDEN_KEYS.has(key) || !Object.hasOwn(schema, key)) {
      rejected.push(key);
    }
  }
  if (rejected.length &gt; 0) {
    return { ok: false, status: 400, error: 'UNKNOWN_FIELDS', fields: rejected };
  }
  const dto = Object.create(null);
  for (const [key, rule] of Object.entries(schema)) {
    if (!Object.hasOwn(body, key)) continue;
    const val = body[key];
    if (typeof val !== rule.type) {
      return { ok: false, status: 400, error: &#96;INVALID_TYPE:&#36;{key}&#96; };
    }
    if (rule.type === 'string') {
      const trimmed = val.trim();
      if (trimmed.length &lt; rule.min || trimmed.length &gt; rule.max) {
        return { ok: false, status: 400, error: &#96;INVALID_LENGTH:&#36;{key}&#96; };
      }
      dto[key] = trimmed;
    } else {
      dto[key] = val;
    }
  }
  return { ok: true, dto };
}

export function createMassAssignmentLabApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE users (' +
      'id INTEGER PRIMARY KEY AUTOINCREMENT, ' +
      'username TEXT UNIQUE, ' +
      'full_name TEXT, ' +
      'bio TEXT, ' +
      'role TEXT, ' +
      'email_verified INTEGER, ' +
      'quota_hours INTEGER, ' +
      'password_hash TEXT, ' +
      'internal_flag TEXT' +
    ');' +
    'CREATE TABLE bookings (' +
      'id INTEGER PRIMARY KEY, ' +
      'owner_id INTEGER, ' +
      'room TEXT, ' +
      'purpose TEXT, ' +
      'status TEXT' +
    ');'
  );

  db.prepare(
    'INSERT INTO users (id, username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
    'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  ).run(1, 'an', 'Nguyen Van An', 'SV K19 FPTU', 'student', 1, 10, '$scrypt$hash_an', 'INTERNAL_OK');

  db.prepare(
    'INSERT INTO bookings (id, owner_id, room, purpose, status) VALUES (?, ?, ?, ?, ?)'
  ).run(101, 1, 'Lab-B301', 'Nhom An on tap SWP391', 'PENDING');

  const sessions = { 'Bearer token-an': 1 };

  const REGISTER_SCHEMA = Object.freeze({
    username: { type: 'string', min: 2, max: 30 },
    full_name: { type: 'string', min: 2, max: 80 },
    bio: { type: 'string', min: 0, max: 160 },
  });

  const PROFILE_SCHEMA = Object.freeze({
    full_name: { type: 'string', min: 2, max: 80 },
    bio: { type: 'string', min: 0, max: 160 },
  });

  const BOOKING_SCHEMA = Object.freeze({
    purpose: { type: 'string', min: 3, max: 200 },
  });

  function toPublicUser(row) {
    return {
      id: row.id,
      username: row.username,
      full_name: row.full_name,
      bio: row.bio,
      role: row.role,
      quota_hours: row.quota_hours,
    };
  }

  function auth(headers = {}) {
    const uid = sessions[headers.authorization];
    if (!uid) return null;
    return db.prepare('SELECT id, username, full_name, bio, role, quota_hours FROM users WHERE id = ?').get(uid) || null;
  }

  return {
    db,
    getMe(headers) {
      const user = auth(headers);
      if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      return { status: 200, body: toPublicUser(user) };
    },
    register(body) {
      const p = parseAllowlist(body, REGISTER_SCHEMA);
      if (!p.ok) return { status: p.status, body: { error: p.error, fields: p.fields } };
      if (!p.dto.username || !p.dto.full_name) {
        return { status: 400, body: { error: 'MISSING_REQUIRED_FIELDS' } };
      }
      const info = db.prepare(
        'INSERT INTO users (username, full_name, bio, role, email_verified, quota_hours, password_hash, internal_flag) ' +
        'VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
      ).run(p.dto.username, p.dto.full_name, p.dto.bio ?? '', 'student', 0, 10, '$scrypt$new', 'NONE');
      const row = db
        .prepare('SELECT id, username, full_name, bio, role, quota_hours FROM users WHERE id = ?')
        .get(info.lastInsertRowid);
      return { status: 201, body: toPublicUser(row) };
    },
    patchMe(headers, body) {
      const user = auth(headers);
      if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const p = parseAllowlist(body, PROFILE_SCHEMA);
      if (!p.ok) return { status: p.status, body: { error: p.error, fields: p.fields } };
      const nextName = p.dto.full_name ?? user.full_name;
      const nextBio = p.dto.bio ?? user.bio;
      db.prepare('UPDATE users SET full_name = ?, bio = ? WHERE id = ?').run(nextName, nextBio, user.id);
      const row = db
        .prepare('SELECT id, username, full_name, bio, role, quota_hours FROM users WHERE id = ?')
        .get(user.id);
      return { status: 200, body: toPublicUser(row) };
    },
    patchBooking(headers, bookingId, body) {
      const user = auth(headers);
      if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const p = parseAllowlist(body, BOOKING_SCHEMA);
      if (!p.ok) return { status: p.status, body: { error: p.error, fields: p.fields } };
      if (!p.dto.purpose) return { status: 400, body: { error: 'MISSING_PURPOSE' } };
      const res = db
        .prepare('UPDATE bookings SET purpose = ? WHERE id = ? AND owner_id = ?')
        .run(p.dto.purpose, bookingId, user.id);
      if (res.changes === 0) return { status: 404, body: { error: 'NOT_FOUND' } };
      const row = db.prepare('SELECT id, room, purpose, status FROM bookings WHERE id = ?').get(bookingId);
      return { status: 200, body: row };
    },
  };
}

test('1. Register bình thường nhận role=student, email_verified=0 và không lộ password_hash', () =&gt; {
  const app = createMassAssignmentLabApp();
  const res = app.register({ username: 'minh', full_name: 'Pham Minh' });
  assert.equal(res.status, 201);
  assert.equal(res.body.role, 'student');
  assert.equal(res.body.quota_hours, 10);
  assert.equal('password_hash' in res.body, false);
  const raw = app.db.prepare('SELECT email_verified FROM users WHERE username = ?').get('minh');
  assert.equal(raw.email_verified, 0);
});

test('2. Register gửi kèm role=admin hoặc email_verified=1 bị chặn 400 UNKNOWN_FIELDS', () =&gt; {
  const app = createMassAssignmentLabApp();
  const res = app.register({ username: 'hacker', full_name: 'Hacker', role: 'admin', email_verified: 1 });
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'UNKNOWN_FIELDS');
  assert.deepEqual(res.body.fields, ['role', 'email_verified']);
  const row = app.db.prepare('SELECT id FROM users WHERE username = ?').get('hacker');
  assert.equal(row, undefined);
});

test('3. PATCH /api/me cho sửa full_name/bio nhưng chặn role và quota_hours', () =&gt; {
  const app = createMassAssignmentLabApp();
  const ok = app.patchMe({ authorization: 'Bearer token-an' }, { bio: 'CLB ATTT' });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.bio, 'CLB ATTT');

  const blocked = app.patchMe(
    { authorization: 'Bearer token-an' },
    { full_name: 'An', role: 'admin', quota_hours: 999 }
  );
  assert.equal(blocked.status, 400);
  assert.equal(blocked.body.error, 'UNKNOWN_FIELDS');
  const dbUser = app.db.prepare('SELECT role, quota_hours FROM users WHERE id = 1').get();
  assert.equal(dbUser.role, 'student');
  assert.equal(dbUser.quota_hours, 10);
});

test('4. PATCH /api/bookings/101 chặn tự duyệt status=APPROVED và đổi owner_id', () =&gt; {
  const app = createMassAssignmentLabApp();
  const res = app.patchBooking(
    { authorization: 'Bearer token-an' },
    101,
    { purpose: 'On thi', status: 'APPROVED', owner_id: 2 }
  );
  assert.equal(res.status, 400);
  assert.equal(res.body.error, 'UNKNOWN_FIELDS');
  const booking = app.db.prepare('SELECT status, owner_id FROM bookings WHERE id = 101').get();
  assert.equal(booking.status, 'PENDING');
  assert.equal(booking.owner_id, 1);
});

test('5. Chặn payload lồng nhau (nested relation) và Prototype Pollution (__proto__)', () =&gt; {
  const app = createMassAssignmentLabApp();
  const nested = app.patchBooking(
    { authorization: 'Bearer token-an' },
    101,
    { purpose: 'On thi', owner: { update: { role: 'admin' } } }
  );
  assert.equal(nested.status, 400);
  assert.deepEqual(nested.body.fields, ['owner']);

  const protoPayload = JSON.parse('{"full_name":"An","__proto__":{"isAdmin":true}}');
  const protoRes = app.patchMe({ authorization: 'Bearer token-an' }, protoPayload);
  assert.equal(protoRes.status, 400);
  assert.equal(protoRes.body.error, 'UNKNOWN_FIELDS');
  assert.equal(({}).isAdmin, undefined);
});

test('6. GET /api/me không lộ password_hash hay internal_flag (chặn Excessive Data Exposure)', () =&gt; {
  const app = createMassAssignmentLabApp();
  const res = app.getMe({ authorization: 'Bearer token-an' });
  assert.equal(res.status, 200);
  assert.deepEqual(Object.keys(res.body).sort(), ['bio', 'full_name', 'id', 'quota_hours', 'role', 'username']);
  assert.equal('password_hash' in res.body, false);
  assert.equal('internal_flag' in res.body, false);
});</code></pre>

<div class="out">✔ 1. Register bình thường nhận role=student, email_verified=0 và không lộ password_hash (0.958209ms)
✔ 2. Register gửi kèm role=admin hoặc email_verified=1 bị chặn 400 UNKNOWN_FIELDS (1.097917ms)
✔ 3. PATCH /api/me cho sửa full_name/bio nhưng chặn role và quota_hours (0.48675ms)
✔ 4. PATCH /api/bookings/101 chặn tự duyệt status=APPROVED và đổi owner_id (0.304708ms)
✔ 5. Chặn payload lồng nhau (nested relation) và Prototype Pollution (__proto__) (0.261291ms)
✔ 6. GET /api/me không lộ password_hash hay internal_flag (chặn Excessive Data Exposure) (0.254417ms)
ℹ tests 6
ℹ suites 0
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.18325</div>

<h3>Ở công ty làm thế nào</h3>
<p>Trong các đội kỹ sư Node.js và Spring Boot làm sản phẩm thật, phòng chống Mass Assignment được đưa thẳng vào quy trình rà soát mã (PR review) và công cụ tự động thay vì trông chờ trí nhớ từng người:</p>
<ul>
  <li><strong>Checklist 4 câu khi duyệt PR có <code>POST</code> / <code>PUT</code> / <code>PATCH</code>:</strong> (1) Tuyến API đã kiểm <code>req.body</code> qua schema/DTO allowlist lúc chạy chưa? (2) Có chỗ nào truyền thẳng <code>req.body</code> vào <code>prisma.*.create/update</code>, Mongoose hay câu SQL không? (3) Các cột thuộc quyền máy chủ (<code>role</code>, <code>status</code>, <code>ownerId</code>, <code>price</code>, <code>emailVerified</code>) có được gán hoàn toàn bởi logic máy chủ không? (4) Dữ liệu trả về đã đi qua <code>select</code> tường minh hoặc Output DTO chưa?</li>
  <li><strong>Rào chắn tự động trong CI:</strong> cài luật Semgrep/ESLint báo đỏ ngay khi thấy mẫu <code>data: req.body</code> hay <code>Object.assign(entity, req.body)</code> (ta sẽ chạy thực tế ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>); bật toàn cục <code>ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })</code> trong NestJS; còn bên Spring Boot quy ước qua PR checklist hoặc ArchUnit cấm tuyệt đối lớp <code>@Entity</code> xuất hiện trên chữ ký hàm của <code>@RestController</code>.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Tình huống</th>
      <th>Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ</th>
      <th>Cách làm ĐÚNG đứng vững trên production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Lọc dữ liệu <code>req.body</code></td>
      <td>Dùng danh sách đen: <code>delete req.body.role; delete req.body.isAdmin;</code></td>
      <td>Dùng <strong>danh sách cho phép (allowlist)</strong> chặt theo từng endpoint (Zod <code>.strict()</code>, NestJS <code>whitelist</code>, Java <code>record</code> DTO).</td>
    </tr>
    <tr>
      <td>Kiểm kiểu TypeScript</td>
      <td>Ép kiểu tĩnh <code>const dto = req.body as UpdateProfileDto;</code></td>
      <td>Kiểm hợp lệ lúc chạy (Zod / Valibot / class-validator) trước khi đưa xuống tầng service hay ORM.</td>
    </tr>
    <tr>
      <td>Trường nhập trên form</td>
      <td>Không vẽ ô <code>role</code> hoặc đặt <code>&lt;input disabled&gt;</code> trong React.</td>
      <td>Coi trình duyệt là không đáng tin; luôn khoá danh sách trường được phép ghi ngay trên máy chủ.</td>
    </tr>
    <tr>
      <td>Cập nhật qua ORM</td>
      <td><code>prisma.booking.update({ where, data: req.body })</code> (lọt ghi lồng <code>owner.update</code>).</td>
      <td>Ánh xạ phẳng tường minh: <code>data: { purpose: dto.purpose }</code> kèm kiểm kiểu nguyên thuỷ.</td>
    </tr>
    <tr>
      <td>Trả dữ liệu API</td>
      <td>Chạy <code>SELECT *</code> hoặc trả nguyên đối tượng entity JPA/Prisma ra JSON.</td>
      <td>Dùng <code>select</code> tường minh / Output DTO để bí mật và tên cột nội bộ không bao giờ rò ra ngoài.</td>
    </tr>
    <tr>
      <td>Gắn dữ liệu bên Spring Boot</td>
      <td>Nhận thẳng <code>@RequestBody User entity</code> rồi rải <code>@JsonIgnore</code> lên cột nhạy cảm.</td>
      <td>Tách riêng <code>UpdateProfileRequest</code> / <code>UserProfileResponse</code> bằng Java <code>record</code>, bật Jackson <code>fail-on-unknown-properties=true</code>, và dùng <code>@InitBinder</code> <code>setAllowedFields</code> cho biểu mẫu.</td>
    </tr>
  </tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Trong TypeScript em viết <code>const body = req.body as UpdateUserDto</code> rồi đưa thẳng vào <code>prisma.user.update({ where: { id: req.user.id }, data: body })</code>. Có lỗ hổng nào không?"</strong><br>
  <em>Cách trả lời ngắn:</em> Có — đây là lỗ hổng <strong>Mass Assignment (CWE-915 / API3:2023)</strong> rất nghiêm trọng. Kiểu TypeScript chỉ tồn tại lúc biên dịch và bị xoá sạch lúc chạy, nên không hề lọc trường thừa. Kẻ xấu có thể gửi <code>{"fullName":"An","role":"admin"}</code> hoặc thậm chí nested write của Prisma và cơ sở dữ liệu vẫn lưu. Phải kiểm hợp lệ lúc chạy bằng Zod và gán từng trường tường minh vào <code>data</code>.</li>
  <li><strong>"Tại sao nên dùng danh sách cho phép (allowlist) thay vì danh sách đen kiểu <code>delete req.body.role</code>?"</strong><br>
  <em>Cách trả lời ngắn:</em> Danh sách đen sẽ tự hở mỗi khi bảng dữ liệu thêm cột mới như <code>quotaHours</code> hay <code>emailVerified</code> mà lập trình viên quên cập nhật các controller cũ; nó cũng dễ bị lọt bởi đối tượng lồng nhau hoặc thuộc tính nội bộ của framework (như sự cố Spring4Shell <code>CVE-2022-22965</code>). Ngược lại, danh sách cho phép mặc định khoá an toàn: mọi cột mới thêm vào CSDL đều bị chặn cho đến khi ta chủ động cho phép trong DTO.</li>
  <li><strong>"Vì sao OWASP API Security Top 10 (2023) lại gộp Mass Assignment và Excessive Data Exposure thành chung một mục API3:2023 BOPLA?"</strong><br>
  <em>Cách trả lời ngắn:</em> Vì cả hai đều là lỗi phân quyền ở <em>cấp thuộc tính</em>. Excessive Data Exposure để lộ thuộc tính nội bộ ở chiều ra (<code>GET</code>) — đồng thời chỉ đường cho kẻ xấu biết chính xác tên cột trong CSDL — còn Mass Assignment cho ghi lậu thuộc tính nhạy cảm ở chiều vào (<code>POST</code>/<code>PUT</code>/<code>PATCH</code>). Vá trọn BOPLA đòi hỏi kiểm soát trường hợp lệ ở cả hai chiều.</li>
  <li><strong>"Khi API nhận phải trường thừa không có trong DTO (như <code>role: 'admin'</code>), nên âm thầm tước bỏ (strip) hay báo lỗi <code>400 Bad Request</code> (reject)?"</strong><br>
  <em>Cách trả lời ngắn:</em> Với API nội bộ, quản trị hoặc nghiệp vụ nhạy cảm, nên <strong>từ chối bằng mã <code>400</code></strong> (Zod <code>.strict()</code> hoặc Jackson <code>fail-on-unknown-properties=true</code>) kèm ghi log để sớm phát hiện hành vi dò quét lẫn lỗi gõ sai tên trường từ frontend. Chế độ tước bỏ âm thầm (mặc định của Zod) phù hợp khi cần tương thích ngược với phiên bản app di động cũ vẫn còn gửi trường đã bỏ — nhưng dù chọn cách nào, trường thừa tuyệt đối không được chạm tới CSDL hay hàm gộp.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Tạo thư mục <code>mass-assignment-lab</code> trên máy bạn, chép ba tệp <code>01-mass-assignment-lo-hong.mjs</code>, <code>02-va-allowlist-va-dto.mjs</code> và <code>03-bien-the-nested-va-proto.mjs</code> từ <code>chay/sec-3-3-mass-assignment/</code> rồi chạy cả ba bằng lệnh <code>node</code>. Đối chiếu cách <code>hacker_tan</code> và <code>an</code> leo thang quyền ở Demo 1 với cách Demo 2 và Demo 3 chặn sạch từng kịch bản.</li>
  <li>Chép tệp <code>04-test-hoi-quy-mass-assignment.mjs</code> vào thư mục của bạn và chạy <code>node --test 04-test-hoi-quy-mass-assignment.mjs</code> để xác nhận cả 6 bài test khởi đầu đều xanh.</li>
  <li>Bên trong hàm <code>createMassAssignmentLabApp()</code> của tệp <code>04-test-hoi-quy-mass-assignment.mjs</code>, thêm hai cột mới vào bảng <code>users</code>: <code>phone TEXT DEFAULT ''</code> và <code>is_suspended INTEGER DEFAULT 0</code> (khai báo <code>DEFAULT</code> để các lệnh <code>INSERT</code> sẵn có chạy mượt mà không sinh <code>NULL</code>). Bổ sung <code>phone: { type: 'string', min: 9, max: 15 }</code> vào <code>PROFILE_SCHEMA</code> để sinh viên được phép cập nhật số điện thoại, đồng thời cố ý <strong>không</strong> đưa <code>is_suspended</code> vào <code>PROFILE_SCHEMA</code> lẫn <code>REGISTER_SCHEMA</code>.</li>
  <li>Thêm <code>phone</code> vào đủ cả bốn chỗ trong <code>createMassAssignmentLabApp()</code>: (1) câu <code>SELECT</code> của <code>auth()</code> (nếu thiếu thì <code>user.phone</code> là <code>undefined</code>, khiến <code>node:sqlite</code> báo lỗi ở <code>.run()</code> mỗi khi gói <code>PATCH</code> không gửi kèm <code>phone</code>, đồng thời <code>GET /api/me</code> ở test 7(c) cũng không thấy <code>phone</code>), (2) <code>patchMe</code> — tính <code>const nextPhone = p.dto.phone ?? user.phone;</code>, cập nhật câu lệnh tường minh <code>UPDATE users SET full_name = ?, bio = ?, phone = ? WHERE id = ?</code> và thêm <code>phone</code> vào câu <code>SELECT</code> ở cuối <code>patchMe</code> (cũng như <code>register()</code> cho đồng nhất), (3) <code>toPublicUser</code> (trả <code>phone: row.phone</code>, còn <code>is_suspended</code> vẫn ẩn khỏi <code>toPublicUser</code>), và (4) bổ sung <code>'phone'</code> vào mảng tên khoá kỳ vọng ở bài test 6 có sẵn để test 6 tiếp tục xanh.</li>
  <li>Viết thêm bài test thứ 7 ở cuối <code>04-test-hoi-quy-mass-assignment.mjs</code> kiểm chứng: (a) <code>an</code> sửa <code>{ phone: '0901234567' }</code> thành công với mã <code>200</code>, (b) gửi <code>{ phone: '0901234567', is_suspended: 0 }</code> bị chặn <code>400 UNKNOWN_FIELDS</code> với <code>fields: ['is_suspended']</code>, và (c) <code>GET /api/me</code> có trả <code>phone</code> nhưng <strong>không</strong> lộ <code>is_suspended</code>. Chạy lại <code>node --test 04-test-hoi-quy-mass-assignment.mjs</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> lệnh <code>node --test 04-test-hoi-quy-mass-assignment.mjs</code> in ra <code>tests 7</code>, <code>pass 7</code>, <code>fail 0</code>, và bạn tự giải thích được trong một câu vì sao ngay khi thêm cột mới <code>is_suspended</code> vào bảng CSDL, cột đó đã tự động được bảo vệ mà bạn chưa cần đụng tới bất kỳ controller nào.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Mass Assignment / Auto-Binding (Gán hàng loạt — CWE-915)</span><span class="v">Lỗ hổng xảy ra khi máy chủ tự động gắn thẳng các trường client gửi lên vào đối tượng nội bộ hoặc mô hình CSDL mà không lọc, cho phép ghi đè cột cấm như <code>role</code> hay <code>status</code>.</span></div>
  <div class="kv"><span class="k">BOPLA (Broken Object Property Level Authorization — API3:2023)</span><span class="v">Hạng mục OWASP API Security Top 10 gộp chung Mass Assignment (ghi lậu thuộc tính chiều vào) và Excessive Data Exposure (lộ thừa thuộc tính chiều ra).</span></div>
  <div class="kv"><span class="k">Allowlist vs. Denylist (Danh sách cho phép vs. Danh sách đen)</span><span class="v">Allowlist chỉ mở đúng những trường hợp lệ nên an toàn mặc định khi CSDL thêm cột mới; denylist cố xoá vài trường xấu nên sẽ hở ngay khi lược đồ phát triển.</span></div>
  <div class="kv"><span class="k">DTO (Data Transfer Object — Đối tượng truyền tải dữ liệu)</span><span class="v">Cấu trúc đầu vào/đầu ra tách riêng khỏi thực thể CSDL (như Zod schema hoặc Java <code>record</code>) để mỗi endpoint chỉ nhận và trả đúng các thuộc tính được phép.</span></div>
  <div class="kv"><span class="k">Response Projection (Lọc chiếu trường chiều ra)</span><span class="v">Kỹ thuật chỉ chọn và trả về các cột công khai an toàn trong JSON phản hồi, chặn lộ dữ liệu thừa và che giấu tên cột nội bộ trước kẻ tấn công.</span></div>
  <div class="kv"><span class="k">Nested Relation Write (Ghi lồng nhau qua quan hệ ORM)</span><span class="v">Tính năng của ORM (như Prisma <code>update</code>/<code>connect</code> lồng nhau) cho phép sửa bảng liên quan trong cùng một lệnh — cực nguy hiểm nếu đưa thẳng <code>req.body</code> vào <code>data</code>.</span></div>
  <div class="kv"><span class="k">Prototype Pollution (Ô nhiễm nguyên mẫu JS)</span><span class="v">Chèn các khoá như <code>__proto__</code> hay <code>constructor</code> vào hàm gộp đối tượng thiếu kiểm tra để gắn thuộc tính lên <code>Object.prototype</code>, ảnh hưởng toàn bộ tiến trình Node.js.</span></div>
  <div class="kv"><span class="k">Type Erasure (Xoá kiểu lúc chạy của TypeScript)</span><span class="v">Đặc tính của TypeScript: mọi <code>interface</code> và ép kiểu <code>as Dto</code> đều bị xoá sạch khi biên dịch sang JavaScript, không hề lọc bỏ trường lạ trong JSON lúc chạy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Mass Assignment</strong> (<strong>A01:2025 Broken Access Control</strong>, <strong>API3:2023 BOPLA</strong>, <strong>CWE-915</strong>) xảy ra bất cứ khi nào backend gắn mù quáng dữ liệu JSON/form từ client vào đối tượng hoặc lệnh ghi CSDL — ngay cả khi xác thực, chống SQLi và chống IDOR đều đã làm tốt.</li>
  <li>Không dùng <strong>danh sách đen</strong> (<code>delete req.body.role</code>); luôn dùng <strong>danh sách cho phép (allowlist)</strong> tường minh cho từng endpoint và từng vai trò để mọi cột CSDL thêm mới sau này mặc định đều an toàn.</li>
  <li>Khoá chặt <strong>cả hai chiều của BOPLA</strong>: chiều vào dùng Input DTO/schema chặt (Zod <code>.strict()</code>, NestJS <code>ValidationPipe</code>, Java <code>record</code> + Jackson <code>fail-on-unknown-properties</code>), chiều ra dùng <code>select</code> tường minh / Output DTO.</li>
  <li>Không tin ép kiểu <code>as Dto</code> của TypeScript lúc chạy, không gắn thẳng <code>@RequestBody</code> vào JPA <code>@Entity</code>, và luôn khoá <code>WebDataBinder</code> bằng <code>setAllowedFields</code> trên các tuyến form Spring (tránh chuỗi tấn công kiểu Spring4Shell).</li>
  <li>Cảnh giác với các biến thể nâng cao: ghi lồng nhau trong ORM (<code>owner.update</code>), trường phụ thuộc ngữ cảnh (<code>email</code>, <code>status</code>, <code>owner_id</code>), và Prototype Pollution qua <code>__proto__</code> trong hàm gộp đối tượng.</li>
  <li>Khoá mọi danh sách cho phép và bộ lọc chiều ra bằng test hồi quy tự động (<code>node --test</code> / Spring MockMvc) để những lần sửa code sau này không bao giờ vô tình đưa <code>data: req.body</code> quay trở lại.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Mass Assignment Cheat Sheet</span><span class="lc-sub">Cẩm nang kỹ thuật chi tiết theo từng framework về allowlist, tách DTO và ràng buộc dữ liệu an toàn trong Node.js, Spring, Rails, Laravel và .NET.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10 — API3:2023 BOPLA</span><span class="lc-sub">Tài liệu chính thức giải thích cách Mass Assignment và Excessive Data Exposure hợp thành lỗ hổng phân quyền cấp thuộc tính đối tượng.</span></span>
</a>
<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A01 Broken Access Control</span><span class="lc-sub">Bản chuẩn OWASP Top 10:2025 đặt nhóm lỗ hổng Phân quyền hỏng — bao gồm thao túng thuộc tính — ở vị trí số 1.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/915.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-915 — Sửa đổi thuộc tính đối tượng xác định động</span><span class="lc-sub">Định nghĩa chuẩn, mô thức tấn công và danh sách biện pháp phòng chống chính thức cho lỗ hổng Mass Assignment / Auto-Binding.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring Security</span><span class="lc-sub">Tài liệu kiến trúc bảo mật chuẩn của Spring để kết hợp cùng ranh giới DTO và khoá WebDataBinder trong ứng dụng Java.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 3.4 — Tự động test phân quyền</span><span class="lc-sub">Gom các chốt kiểm IDOR, RBAC và Mass Assignment thành ma trận kiểm thử vai trò × endpoint chạy tự động trong CI.</span></span>
</a>
<a class="link-card" href="/courses/prisma-orm">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Prisma ORM</span><span class="lc-sub">Làm chủ truy vấn select tường minh, ánh xạ data an toàn và kiểm soát ghi lồng nhau trên backend PostgreSQL + TypeScript.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.4 — Testing authorisation automatically|||3.4 — Tự động test phân quyền",
      slug: "sec-3-4-test-quyen",
      type: "LESSON",
      isFreePreview: true,
      description: "Xây dựng bộ kiểm thử ma trận phân quyền Vai trò × Endpoint × Quyền sở hữu, gắn Cổng kiểm độ phủ tuyến (Route Coverage Gate), kiểm chứng tác dụng phụ CSDL, phủ biến thể thu hồi giữa phiên và tích hợp vào CI (GitHub Actions) trên Node.js và Spring Boot.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.4 · Broken access control</span>
<h2>Every access-control bug can sneak back after a refactor — unless a CI authorisation matrix blocks the PR before merge</h2>
<p class="lead">Across <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a> (IDOR / BOLA), <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a> (RBAC / BFLA), and <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a> (Mass Assignment), you learned how to seal the three main doors behind <strong>A01:2025 Broken Access Control</strong> (formerly <strong>A01:2021</strong>). Yet in real software teams, access-control bugs rarely disappear forever after a single fix. Three weeks later, a teammate refactors a router file, splits a controller, or adds a new export endpoint at 11 PM before a sprint demo — and quietly drops one middleware or one <code>WHERE owner_id = ?</code> clause. Every functional test still turns green, so nobody notices until an attacker finds it. In this lesson, you will build a <strong>Role × Endpoint Authorisation Matrix</strong>, add a <strong>Route Coverage Gate</strong> so no new endpoint escapes testing, verify database side effects, test tricky edge cases like mid-session revocation and path casing, and wire the whole suite into <strong>CI/CD (GitHub Actions)</strong> on both Node.js and Spring Boot.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every script and test suite in this lesson runs strictly inside your own local Node.js process on synthetic LabFlow data in memory (<code>node:sqlite</code>). Never point automated privilege-matrix scripts, fuzzers, or Burp Autorize at a university portal, a staging environment, or any live server without explicit written permission.</div>

<h3>Why access control silently regresses — and the Role × Endpoint Matrix</h3>
<p>Imagine inspecting locks in a university dormitory or office building after a renovation. If you walk around holding only the building manager's master key, tap every door, see each door swing open smoothly, and write <em>"All doors pass!"</em> on your clipboard, what did you actually prove? You only proved the <strong>happy path</strong> — that an authorised person can enter. You never tested whether a visitor's blank card, a student from another floor, or a former staff member whose badge was revoked yesterday can still push open a room door — and you completely missed the brand-new side exit that the construction crew added last Tuesday.</p>

<p>That exact blind spot happens in almost every student capstone project (such as SWP391) and junior backend team. During week 3, you carefully protect <code>DELETE /api/admin/rooms/:id</code> with <code>requirePermission('room:delete')</code> and write an integration test: log in as <code>admin_huy</code>, call <code>DELETE</code>, assert HTTP <code>200</code>. During week 7, a teammate refactors <code>routes/rooms.ts</code> while adding bulk actions and accidentally moves the route above <code>app.use(requireAdmin)</code>. Your teammate runs the test suite: the admin test still logs in as <code>admin_huy</code> and gets <code>200</code>. <strong>100% green tests — and a wide-open BFLA vulnerability merges straight into <code>main</code>.</strong></p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Happy-path tests only</span><span class="lz-d">The team tests features using an Admin or Owner token and asserts HTTP <code>200</code>. Nobody tests what happens when a stranger or guest calls the same route.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Routine refactor or new route</span><span class="lz-d">Weeks later, someone reorders middleware, rewrites a query, or ships a brand-new <code>/export</code> endpoint without attaching the permission check.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">CI stays 100% green</span><span class="lz-d">Because the Admin/Owner still gets <code>200</code> and line-coverage tools cannot measure a <em>missing</em> <code>if</code> check, CI approves the Pull Request.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Silent regression in production</span><span class="lz-d">An already-fixed IDOR, BFLA, or Mass Assignment flaw returns unnoticed until a scanner, pentester, or attacker exploits it.</span></div>
</div>

<p><strong>What if a teammate asks: "We already wrote unit tests for our helper function <code>canApproveBooking(user, booking)</code> — why bother running an HTTP-level matrix?"</strong> Unit testing a policy helper proves that your boolean formula works in isolation, like testing a padlock on a wooden desk. It does <em>not</em> prove that someone actually bolted the padlock onto the door! A route can still be vulnerable if the controller forgot to call <code>canApproveBooking</code>, mounted middleware in the wrong order, read <code>req.body.userId</code> instead of <code>req.user.id</code>, or allowed mass assignment to overwrite <code>user.role</code>. You need an <strong>Authorisation Matrix</strong> running through the real request pipeline: every <strong>Endpoint (row)</strong> crossed with every <strong>Caller Persona (column)</strong>.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-4-test-quyen-a1.webp" alt="Authorisation matrix grid mapping API endpoints on rows against caller roles on columns, highlighting green allowed cells, locked forbidden cells, and a bright alarm cell catching an unintended access-control regression before merge."></p>
<p><em>Above:</em> an authorisation matrix treats permissions as a complete two-dimensional contract rather than scattered ad-hoc tests. Every row is an API endpoint, every column is a caller identity (anonymous guest, resource owner, another student, lecturer, admin, revoked account), and a single unexpected green pass in a locked column trips the alarm immediately.</p>

<p>Before writing a single line of test code, put your application's contract into a clear table. Notice that we do not just list roles (<code>student</code>, <code>lecturer</code>, <code>admin</code>) — we split <code>student</code> into <strong><code>student_owner</code></strong> (An, owner of booking <code>#101</code>) and <strong><code>student_other</code></strong> (Binh, another student in the same department), and we add <strong><code>anon</code></strong> (no token) plus <strong><code>revoked_admin</code></strong> (a former admin whose <code>role_version</code> was incremented in the database). That single 6-column design covers <strong>AuthN</strong>, <strong>IDOR / BOLA</strong>, <strong>RBAC / BFLA</strong>, and <strong>Stale Token revocation</strong> simultaneously:</p>

<table>
  <thead>
    <tr>
      <th>Endpoint</th>
      <th><code>anon</code></th>
      <th><code>student_owner</code></th>
      <th><code>student_other</code></th>
      <th><code>lecturer_se</code></th>
      <th><code>admin</code></th>
      <th><code>revoked_admin</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>GET /api/health</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
    </tr>
    <tr>
      <td><code>GET /api/bookings/:id</code></td>
      <td><code>401</code></td>
      <td><code>200</code> (with PIN)</td>
      <td><code>404</code> (no PIN)</td>
      <td><code>200</code> (no PIN)</td>
      <td><code>200</code> (with PIN)</td>
      <td><code>401</code></td>
    </tr>
    <tr>
      <td><code>POST /api/bookings/:id/approve</code></td>
      <td><code>401</code></td>
      <td><code>403</code></td>
      <td><code>403</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>401</code></td>
    </tr>
    <tr>
      <td><code>DELETE /api/admin/rooms/:id</code></td>
      <td><code>401</code></td>
      <td><code>403</code></td>
      <td><code>403</code></td>
      <td><code>403</code></td>
      <td><code>200</code></td>
      <td><code>401</code></td>
    </tr>
    <tr>
      <td><code>PATCH /api/me</code> (valid <code>bio</code>)</td>
      <td><code>401</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>401</code></td>
    </tr>
    <tr>
      <td><code>POST /api/admin/reports/export</code></td>
      <td><code>401</code></td>
      <td><code>403</code></td>
      <td><code>403</code></td>
      <td><code>403</code></td>
      <td><code>200</code></td>
      <td><code>401</code></td>
    </tr>
  </tbody>
</table>

<p><em>Scope note:</em> the table above covers the officially declared HTTP methods for each route; probing sensitive endpoints with unexpected HTTP verbs (<code>HEAD</code>, <code>PUT</code>, <code>PATCH</code>, <code>OPTIONS</code>, or method-override headers) to catch per-method guard bypasses is covered in the edge-case section below.</p>

<h3>See it with your own eyes: green happy-path tests hiding 4 live access-control bugs</h3>
<p>Let us prove the problem on your own machine with zero external packages using Node.js and built-in <code>node:sqlite</code> (works without flags on Node.js ≥ 22.13, where an <code>ExperimentalWarning</code> is normal; Node 22.5–22.12 requires <code>--experimental-sqlite</code>). We simulate a post-refactor LabFlow API in memory that accidentally introduced four regressions from Lessons 3.1–3.3: an <strong>IDOR</strong> on <code>GET /api/bookings/:id</code>, a <strong>BFLA</strong> on <code>DELETE /api/admin/rooms/:id</code>, a <strong>Mass Assignment</strong> bug on <code>PATCH /api/me</code>, and a newly added <strong>unprotected route</strong> <code>POST /api/admin/reports/export</code>. Watch what happens when we run normal happy-path tests first, then run negative matrix probes against the exact same app:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-3-4-test-quyen/01-happy-path-bo-lot-lo-hong.mjs</span>
<span class="tok-comment">// Run: node chay/sec-3-4-test-quyen/01-happy-path-bo-lot-lo-hong.mjs</span>
import { DatabaseSync } from 'node:sqlite';

function createBrokenLabFlowApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, bio TEXT);' +
    'CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT);' +
    'CREATE TABLE bookings (id INTEGER PRIMARY KEY, room_id INTEGER, owner_id INTEGER, door_pin TEXT);'
  );

  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(1, 'an', 'student', 'SV K19');
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(2, 'binh', 'student', 'SV K19');
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(3, 'admin_huy', 'admin', 'Quan tri');

  db.prepare('INSERT INTO rooms VALUES (?, ?)').run(1, 'Lab-B301');
  db.prepare('INSERT INTO rooms VALUES (?, ?)').run(2, 'Lab-B305');

  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?)').run(101, 1, 1, 'PIN-8841');

  const sessions = {
    'Bearer token-an': 1,
    'Bearer token-binh': 2,
    'Bearer token-admin': 3,
  };

  function handle(req) {
    const uid = sessions[req.headers?.authorization || ''];
    const user = uid ? db.prepare('SELECT id, username, role, bio FROM users WHERE id = ?').get(uid) : null;

    <span class="tok-comment">// 1. GET /api/bookings/:id — IDOR bug: forgot owner_id check after refactor</span>
    const mBooking = req.path.match(/^&#92;/api&#92;/bookings&#92;/(&#92;d+)$/);
    if (req.method === 'GET' &amp;&amp; mBooking) {
      if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const row = db.prepare('SELECT id, room_id, owner_id, door_pin FROM bookings WHERE id = ?').get(Number(mBooking[1]));
      if (!row) return { status: 404, body: { error: 'NOT_FOUND' } };
      return { status: 200, body: row };
    }

    <span class="tok-comment">// 2. DELETE /api/admin/rooms/:id — BFLA bug: checked login only, forgot role=admin</span>
    const mRoom = req.path.match(/^&#92;/api&#92;/admin&#92;/rooms&#92;/(&#92;d+)$/);
    if (req.method === 'DELETE' &amp;&amp; mRoom) {
      if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      db.prepare('DELETE FROM rooms WHERE id = ?').run(Number(mRoom[1]));
      return { status: 200, body: { deletedRoomId: Number(mRoom[1]), by: user.username } };
    }

    <span class="tok-comment">// 3. PATCH /api/me — Mass Assignment bug: blindly writes role from request body</span>
    if (req.method === 'PATCH' &amp;&amp; req.path === '/api/me') {
      if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const body = req.body || {};
      const newBio = body.bio ?? user.bio;
      const newRole = body.role ?? user.role;
      db.prepare('UPDATE users SET bio = ?, role = ? WHERE id = ?').run(newBio, newRole, user.id);
      const updated = db.prepare('SELECT id, username, role, bio FROM users WHERE id = ?').get(user.id);
      return { status: 200, body: updated };
    }

    <span class="tok-comment">// 4. POST /api/admin/reports/export — New route added without any auth middleware</span>
    if (req.method === 'POST' &amp;&amp; req.path === '/api/admin/reports/export') {
      const allUsers = db.prepare('SELECT id, username, role FROM users').all();
      return { status: 200, body: { exportedCount: allUsers.length, users: allUsers } };
    }

    return { status: 404, body: { error: 'NOT_FOUND' } };
  }

  return { db, handle };
}

console.log('=== PHAN 1: TEST HAPPY PATH THONG THUONG ===');
const app1 = createBrokenLabFlowApp();
const happyCases = [
  ['An doc lich cua chinh minh', { method: 'GET', path: '/api/bookings/101', headers: { authorization: 'Bearer token-an' } }, 200],
  ['Admin xoa phong Lab-B301', { method: 'DELETE', path: '/api/admin/rooms/1', headers: { authorization: 'Bearer token-admin' } }, 200],
  ['An sua bio cua chinh minh', { method: 'PATCH', path: '/api/me', headers: { authorization: 'Bearer token-an' }, body: { bio: 'SV K19 FPTU' } }, 200],
  ['Admin xuat bao cao nguoi dung', { method: 'POST', path: '/api/admin/reports/export', headers: { authorization: 'Bearer token-admin' } }, 200],
];
let happyPass = 0;
for (const [label, req, expected] of happyCases) {
  const res = app1.handle(req);
  const ok = res.status === expected;
  if (ok) happyPass++;
  console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label} -&gt; HTTP &#36;{res.status}&#96;);
}
console.log(&#96;Ket qua Happy Path: &#36;{happyPass}/&#36;{happyCases.length} XANH (team tuong an toan va merge PR!)&#96;);

console.log('&#92;n=== PHAN 2: CHAY MA TRAN PHAN QUYEN (NEGATIVE CASES) ===');
const app2 = createBrokenLabFlowApp();
const matrixProbes = [
  {
    name: 'IDOR: Binh doc lich #101 cua An',
    req: { method: 'GET', path: '/api/bookings/101', headers: { authorization: 'Bearer token-binh' } },
    expectedStatus: 404,
    checkSideEffect: (res) =&gt; (res.body?.door_pin ? &#96;LO PIN CUA AN: &#36;{res.body.door_pin}&#96; : 'khong ro PIN'),
  },
  {
    name: 'BFLA: Sinh vien An xoa phong admin',
    req: { method: 'DELETE', path: '/api/admin/rooms/1', headers: { authorization: 'Bearer token-an' } },
    expectedStatus: 403,
    checkSideEffect: () =&gt; {
      const stillThere = app2.db.prepare('SELECT id FROM rooms WHERE id = 1').get();
      return stillThere ? 'phong con nguyen' : 'PHONG LAB-B301 DA BI XOA TRONG DB';
    },
  },
  {
    name: 'Mass Assignment: An gui role=admin vao PATCH /api/me',
    req: { method: 'PATCH', path: '/api/me', headers: { authorization: 'Bearer token-an' }, body: { bio: 'Hack', role: 'admin' } },
    expectedStatus: 400,
    checkSideEffect: () =&gt; {
      const row = app2.db.prepare('SELECT role FROM users WHERE id = 1').get();
      return row.role === 'student' ? 'role giu nguyen' : &#96;AN DA TU LEN QUYEN: role=&#36;{row.role}&#96;;
    },
  },
  {
    name: 'Route moi bo ngo: Khach an danh goi POST /api/admin/reports/export',
    req: { method: 'POST', path: '/api/admin/reports/export', headers: {} },
    expectedStatus: 401,
    checkSideEffect: (res) =&gt; &#96;ro &#36;{res.body?.exportedCount || 0} tai khoan&#96;,
  },
];

let matrixFail = 0;
for (const probe of matrixProbes) {
  const res = app2.handle(probe.req);
  const pass = res.status === probe.expectedStatus;
  if (!pass) matrixFail++;
  console.log(
    &#96;[&#36;{pass ? 'PASS' : 'FAIL'}] &#36;{probe.name} | ky vong=&#36;{probe.expectedStatus}, thuc te=&#36;{res.status} | hau qua: &#36;{probe.checkSideEffect(res)}&#96;
  );
}
console.log(&#96;Ma tran phan quyen bat song: &#36;{matrixFail}/&#36;{matrixProbes.length} lo hong -&gt; CHAN MERGE PR!&#96;);</code></pre>
<div class="out">=== PHAN 1: TEST HAPPY PATH THONG THUONG ===
[PASS] An doc lich cua chinh minh -&gt; HTTP 200
[PASS] Admin xoa phong Lab-B301 -&gt; HTTP 200
[PASS] An sua bio cua chinh minh -&gt; HTTP 200
[PASS] Admin xuat bao cao nguoi dung -&gt; HTTP 200
Ket qua Happy Path: 4/4 XANH (team tuong an toan va merge PR!)

=== PHAN 2: CHAY MA TRAN PHAN QUYEN (NEGATIVE CASES) ===
[FAIL] IDOR: Binh doc lich #101 cua An | ky vong=404, thuc te=200 | hau qua: LO PIN CUA AN: PIN-8841
[FAIL] BFLA: Sinh vien An xoa phong admin | ky vong=403, thuc te=200 | hau qua: PHONG LAB-B301 DA BI XOA TRONG DB
[FAIL] Mass Assignment: An gui role=admin vao PATCH /api/me | ky vong=400, thuc te=200 | hau qua: AN DA TU LEN QUYEN: role=admin
[FAIL] Route moi bo ngo: Khach an danh goi POST /api/admin/reports/export | ky vong=401, thuc te=200 | hau qua: ro 3 tai khoan
Ma tran phan quyen bat song: 4/4 lo hong -&gt; CHAN MERGE PR!</div>

<p>Read those two blocks of output side by side. The exact same broken code scored <strong>4/4 PASS</strong> under happy-path testing — yet leaked An's door PIN to Binh, let a student delete <code>Lab-B301</code>, promoted a student to <code>admin</code>, and dumped the user list to an unauthenticated caller. Negative matrix testing caught all four immediately.</p>

<h3>Building a production-grade authorisation matrix with <code>node:test</code> (data-driven + DB side-effect assertions)</h3>
<p>Copy-pasting 40 separate <code>test(...)</code> functions by hand quickly becomes painful to maintain, so teams abandon it. The clean solution is a <strong>data-driven (table-driven) test suite</strong>: declare your personas once, declare your matrix as a plain array of objects, and let a loop generate one isolated subtest per cell. Before writing Demo 2, here are two JavaScript/Node.js constructs used inside it:</p>
<ul>
  <li><strong><code>Object.entries(obj)</code> + <code>for (const [k, v] of ...)</code>:</strong> converts an object like <code>{ anon: ..., admin: ... }</code> into an array of <code>[key, value]</code> pairs so you can loop cleanly over every persona without hardcoding role names.</li>
  <li><strong><code>t.test(name, fn)</code> inside <code>node:test</code>:</strong> creates a named subtest for each cell of the matrix (e.g., <code>DELETE /api/admin/rooms/:id | student_owner -&gt; HTTP 403</code>). When one cell fails in CI, the log points straight to the exact endpoint and persona that broke.</li>
</ul>

<div class="callout ok">
<p><strong>Quick code guide for Demos 2 &amp; 3 (4 key mechanics):</strong></p>
<ul>
  <li><strong><code>signToken</code> / <code>verifyToken</code> (HMAC, <code>base64url</code>, <code>timingSafeEqual</code>):</strong> builds a compact <code>payload.signature</code> token — JSON payload encoded with URL-safe <code>base64url</code> plus a keyed <strong>HMAC-SHA256</strong> signature to prevent tampering; verification compares signatures using constant-time <code>crypto.timingSafeEqual</code> to avoid timing leaks.</li>
  <li><strong>Token <code>rv</code> vs. DB <code>role_version</code>:</strong> this is the instant session-revocation mechanism covered in <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a> — tokens carry the user's permission version in <code>rv</code>; when a user is demoted or changes password, the server increments <code>role_version</code> in the DB so older tokens hit <code>claims.rv !== user.role_version</code> and fail immediately with <code>401 SESSION_REVOKED</code>.</li>
  <li><strong>Named regex group <code>(?&lt;id&gt;[^/]+)</code>:</strong> <code>pattern.replace(/:([a-zA-Z0-9_]+)/g, '(?&lt;&#36;1&gt;[^/]+)')</code> turns route parameters such as <code>/api/bookings/:id</code> into a named capture group so <code>regex.exec(path).groups</code> extracts <code>ctx.params.id</code> (just like Express populates <code>req.params.id</code>).</li>
  <li><strong>"RBAC + ABAC" on the approve route:</strong> <strong>RBAC</strong> verifies that the caller's role holds <code>booking:approve</code>, while <strong>ABAC</strong> (Attribute-Based Access Control, also from Lesson 3.2) checks an attribute — <code>user.department === row.department</code> — so lecturers can approve only rooms in their own department.</li>
</ul>
</div>

<p>A production-grade matrix enforces <strong>four stacked guarantees</strong> — not just status codes:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Route Coverage Gate</span><span class="lz-v">Introspects every route registered in the app (<code>listRegisteredRoutes()</code>) and fails CI immediately if a teammate adds a new endpoint without adding a row to <code>MATRIX</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Exact HTTP Status</span><span class="lz-v">Asserts the exact expected status code (<code>401</code> for unauthenticated/revoked, <code>403</code> for forbidden role, <code>404</code> for hidden foreign object, <code>400</code> for forbidden fields) — never a loose <code>!== 200</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Response Body Hygiene</span><span class="lz-v">Verifies that denied or limited responses never leak sensitive fields (such as <code>door_pin</code> for a lecturer or stranger) and that revoked sessions return <code>SESSION_REVOKED</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Database Side-Effect Check</span><span class="lz-v">Queries SQLite/PostgreSQL directly after every denied mutating call to prove the room was not deleted, the booking stayed <code>PENDING</code>, and <code>users.role</code> stayed <code>student</code>.</span></div>
</div>

<p><strong>Why does <code>student_other</code> get <code>404</code> on <code>GET /api/bookings/:id</code> while other denied cells return <code>403</code>?</strong> For per-owner resources (IDOR/BOLA records such as private bookings or user profiles), teams often return <code>404 Not Found</code> to non-owners so callers cannot probe whether a given <code>id</code> exists — whereas for role-gated functions (such as <code>DELETE /api/admin/rooms/:id</code> or booking approval), the endpoint itself is not hidden, so returning <code>403 Forbidden</code> clearly indicates missing privilege. Some APIs (which is why the Peloton takeaway later writes <code>403/404</code>) choose <code>403</code> for both; what matters is picking <strong>one team-wide convention</strong> and encoding that exact status code in <code>MATRIX</code> so CI flags any deviation.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — asserting <code>assert.notEqual(res.status, 200)</code> or skipping database side-effect checks.</strong> Many beginners write <code>expect(res.status).not.toBe(200)</code> for denied users. That creates a dangerous false green: if your handler crashes with <code>500 Internal Server Error</code> (for example <code>TypeError: Cannot read properties of undefined</code>), <code>500 !== 200</code> passes! Worse, in some handlers the database mutation runs <em>before</em> the crash, meaning the room got deleted even though the response was <code>500</code>. Similarly, if your <code>PATCH /api/me</code> endpoint strips unknown fields and returns <code>200 OK</code> instead of <code>400</code>, checking only the HTTP status proves nothing — you must read the database row afterwards to confirm <code>role</code> did not change. Always assert the <strong>exact status code</strong> plus the <strong>database state</strong>.</p></div>

<p>Now run Demo 2 with Node's built-in test runner (<code>node --test</code> — no Jest or Vitest install required). Notice how each subtest spawns a fresh in-memory <code>createLabFlowMatrixApp()</code> so one cell's mutation (such as Admin deleting room 1) never pollutes the next cell:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-3-4-test-quyen/02-ma-tran-phan-quyen-va-phu-route.mjs</span>
<span class="tok-comment">// Run: node --test chay/sec-3-4-test-quyen/02-ma-tran-phan-quyen-va-phu-route.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const SECRET = 'labflow-matrix-test-secret';

export function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return &#96;&#36;{data}.&#36;{sig}&#96;;
}

function verifyToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
}

export function createLabFlowMatrixApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, department TEXT, role_version INTEGER, bio TEXT);' +
    'CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT, department TEXT, maintenance INTEGER);' +
    'CREATE TABLE bookings (id INTEGER PRIMARY KEY, room_id INTEGER, owner_id INTEGER, status TEXT, door_pin TEXT);'
  );

  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(1, 'an', 'student', 'SE', 1, 'SV K19');
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(2, 'binh', 'student', 'SE', 1, 'SV K19');
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(3, 'co_lan', 'lecturer', 'SE', 1, 'GV SE');
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(4, 'admin_huy', 'admin', 'ALL', 1, 'Admin');
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(5, 'cuu_admin', 'student', 'SE', 2, 'Da ha quyen');

  db.prepare('INSERT INTO rooms VALUES (?, ?, ?, ?)').run(1, 'Lab-SE-301', 'SE', 0);
  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run(101, 1, 1, 'PENDING', 'PIN-8841');

  const ROLE_PERMS = {
    student: new Set(['profile:edit', 'booking:read', 'booking:create']),
    lecturer: new Set(['profile:edit', 'booking:read', 'booking:create', 'booking:approve']),
    admin: new Set(['profile:edit', 'booking:read', 'booking:create', 'booking:approve', 'room:delete', 'report:export']),
  };

  const routes = [];

  function register(method, pattern, policy, handler) {
    const regex = new RegExp('^' + pattern.replace(/:([a-zA-Z0-9_]+)/g, '(?&lt;&#36;1&gt;[^/]+)') + '$');
    routes.push({ key: &#96;&#36;{method} &#36;{pattern}&#96;, method, pattern, regex, policy, handler });
  }

  <span class="tok-comment">// 1. Public health check</span>
  register('GET', '/api/health', { public: true }, () =&gt; ({ status: 200, body: { ok: true } }));

  <span class="tok-comment">// 2. BOLA/IDOR: owner &amp; admin see door_pin; lecturer sees metadata only; strangers get 404</span>
  register('GET', '/api/bookings/:id', { permission: 'booking:read' }, (ctx) =&gt; {
    const id = Number(ctx.params.id);
    if (!Number.isInteger(id) || id &lt;= 0) return { status: 400, body: { error: 'INVALID_ID' } };
    const row = db.prepare('SELECT id, room_id, owner_id, status, door_pin FROM bookings WHERE id = ?').get(id);
    if (!row) return { status: 404, body: { error: 'NOT_FOUND' } };
    if (ctx.user.role === 'admin' || row.owner_id === ctx.user.id) {
      return { status: 200, body: row };
    }
    if (ctx.user.role === 'lecturer') {
      return { status: 200, body: { id: row.id, room_id: row.room_id, owner_id: row.owner_id, status: row.status } };
    }
    return { status: 404, body: { error: 'NOT_FOUND' } };
  });

  <span class="tok-comment">// 3. RBAC + ABAC: approve booking (same-department lecturer or admin)</span>
  register('POST', '/api/bookings/:id/approve', { permission: 'booking:approve' }, (ctx) =&gt; {
    const id = Number(ctx.params.id);
    const row = db.prepare(
      'SELECT b.id, r.department FROM bookings b JOIN rooms r ON r.id = b.room_id WHERE b.id = ?'
    ).get(id);
    if (!row) return { status: 404, body: { error: 'NOT_FOUND' } };
    if (ctx.user.role !== 'admin' &amp;&amp; ctx.user.department !== row.department) {
      return { status: 403, body: { error: 'DEPARTMENT_MISMATCH' } };
    }
    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('APPROVED', id);
    return { status: 200, body: { id, status: 'APPROVED', by: ctx.user.username } };
  });

  <span class="tok-comment">// 4. BFLA: delete lab room (admin only)</span>
  register('DELETE', '/api/admin/rooms/:id', { permission: 'room:delete' }, (ctx) =&gt; {
    const id = Number(ctx.params.id);
    db.prepare('DELETE FROM rooms WHERE id = ?').run(id);
    return { status: 200, body: { deletedRoomId: id, by: ctx.user.username } };
  });

  <span class="tok-comment">// 5. Mass Assignment: edit own profile (strict allowlist: bio only)</span>
  register('PATCH', '/api/me', { permission: 'profile:edit' }, (ctx) =&gt; {
    const body = ctx.req.body || {};
    const keys = Object.keys(body);
    const invalid = keys.filter((k) =&gt; k !== 'bio');
    if (invalid.length &gt; 0 || typeof body.bio !== 'string') {
      return { status: 400, body: { error: 'UNKNOWN_OR_INVALID_FIELDS', fields: invalid } };
    }
    db.prepare('UPDATE users SET bio = ? WHERE id = ?').run(body.bio.trim(), ctx.user.id);
    const updated = db.prepare('SELECT id, username, role, bio FROM users WHERE id = ?').get(ctx.user.id);
    return { status: 200, body: updated };
  });

  <span class="tok-comment">// 6. BFLA: export user report (admin only)</span>
  register('POST', '/api/admin/reports/export', { permission: 'report:export' }, (ctx) =&gt; {
    const count = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
    return { status: 200, body: { exportedCount: count, by: ctx.user.username } };
  });

  function listRegisteredRoutes() {
    return routes.map((r) =&gt; r.key).sort();
  }

  function handle(req) {
    const normalizedPath = req.path.length &gt; 1 ? req.path.replace(/&#92;/+$/, '') : req.path;
    const match = routes.find((r) =&gt; r.method === req.method.toUpperCase() &amp;&amp; r.regex.test(normalizedPath));
    if (!match) return { status: 404, body: { error: 'NOT_FOUND' } };
    if (match.policy?.public === true) return match.handler({ user: null, params: {}, req });

    const auth = req.headers?.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const claims = verifyToken(token);
    if (!claims) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

    const user = db.prepare('SELECT id, username, role, department, role_version, bio FROM users WHERE id = ?').get(claims.sub);
    if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
    if (claims.rv !== user.role_version) return { status: 401, body: { error: 'SESSION_REVOKED' } };

    if (!match.policy || !match.policy.permission) return { status: 403, body: { error: 'FORBIDDEN' } };
    const perms = ROLE_PERMS[user.role] || new Set();
    if (!perms.has(match.policy.permission)) return { status: 403, body: { error: 'FORBIDDEN' } };

    const params = match.regex.exec(normalizedPath)?.groups || {};
    return match.handler({ user, params, req });
  }

  return { db, register, listRegisteredRoutes, handle };
}

<span class="tok-comment">// 6 caller personas covering AuthN, BOLA, BFLA, and stale-token revocation</span>
export const PERSONAS = {
  anon: {},
  student_owner: { authorization: &#96;Bearer &#36;{signToken({ sub: 1, rv: 1 })}&#96; },
  student_other: { authorization: &#96;Bearer &#36;{signToken({ sub: 2, rv: 1 })}&#96; },
  lecturer_se: { authorization: &#96;Bearer &#36;{signToken({ sub: 3, rv: 1 })}&#96; },
  admin: { authorization: &#96;Bearer &#36;{signToken({ sub: 4, rv: 1 })}&#96; },
  revoked_admin: { authorization: &#96;Bearer &#36;{signToken({ sub: 5, rv: 1 })}&#96; }, <span class="tok-comment">// DB has rv=2</span>
};

<span class="tok-comment">// Single source of truth: every registered route must appear here</span>
export const MATRIX = [
  {
    routeKey: 'GET /api/health',
    req: { method: 'GET', path: '/api/health' },
    expect: { anon: 200, student_owner: 200, student_other: 200, lecturer_se: 200, admin: 200, revoked_admin: 200 },
  },
  {
    routeKey: 'GET /api/bookings/:id',
    req: { method: 'GET', path: '/api/bookings/101' },
    expect: { anon: 401, student_owner: 200, student_other: 404, lecturer_se: 200, admin: 200, revoked_admin: 401 },
    verifyResponse: (persona, res) =&gt; {
      if (persona === 'student_owner' || persona === 'admin') assert.equal(res.body.door_pin, 'PIN-8841');
      if (persona === 'lecturer_se') assert.equal(res.body.door_pin, undefined);
      if (persona === 'student_other') assert.equal(res.body.door_pin, undefined);
    },
  },
  {
    routeKey: 'POST /api/bookings/:id/approve',
    req: { method: 'POST', path: '/api/bookings/101/approve' },
    expect: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 200, admin: 200, revoked_admin: 401 },
    verifyDbOnDeny: (db) =&gt; {
      assert.equal(db.prepare('SELECT status FROM bookings WHERE id = 101').get().status, 'PENDING');
    },
  },
  {
    routeKey: 'DELETE /api/admin/rooms/:id',
    req: { method: 'DELETE', path: '/api/admin/rooms/1' },
    expect: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin: 200, revoked_admin: 401 },
    verifyDbOnDeny: (db) =&gt; {
      assert.ok(db.prepare('SELECT id FROM rooms WHERE id = 1').get(), 'Phong khong duoc phep bi xoa khi bi chan');
    },
  },
  {
    routeKey: 'PATCH /api/me',
    req: { method: 'PATCH', path: '/api/me', body: { bio: 'Cap nhat hop le' } },
    expect: { anon: 401, student_owner: 200, student_other: 200, lecturer_se: 200, admin: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'POST /api/admin/reports/export',
    req: { method: 'POST', path: '/api/admin/reports/export' },
    expect: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin: 200, revoked_admin: 401 },
  },
];

test('CONG PHU ROUTE: 100% route dang ky trong app phai nam trong MATRIX', () =&gt; {
  const app = createLabFlowMatrixApp();
  const registered = app.listRegisteredRoutes();
  const covered = MATRIX.map((row) =&gt; row.routeKey).sort();
  assert.deepEqual(covered, registered, 'Co route moi chua duoc khai bao trong ma tran phan quyen!');
});

test('MA TRAN PHAN QUYEN: 6 route x 6 vai tro (36 o) + kiem chung tac dung phu DB', async (t) =&gt; {
  for (const row of MATRIX) {
    for (const [persona, headers] of Object.entries(PERSONAS)) {
      const expectedStatus = row.expect[persona];
      await t.test(&#96;&#36;{row.routeKey} | &#36;{persona} -&gt; HTTP &#36;{expectedStatus}&#96;, () =&gt; {
        const app = createLabFlowMatrixApp();
        const res = app.handle({ ...row.req, headers });
        assert.equal(res.status, expectedStatus);
        if (persona === 'revoked_admin' &amp;&amp; expectedStatus === 401) {
          assert.equal(res.body.error, 'SESSION_REVOKED');
        }
        if (row.verifyResponse) row.verifyResponse(persona, res);
        if (expectedStatus &gt;= 400 &amp;&amp; row.verifyDbOnDeny) row.verifyDbOnDeny(app.db);
      });
    }
  }
});

test('MASS ASSIGNMENT GATE: gui kem role=admin vao PATCH /api/me bi chan 400 va role trong DB giu nguyen', () =&gt; {
  const app = createLabFlowMatrixApp();
  const res = app.handle({
    method: 'PATCH',
    path: '/api/me',
    headers: PERSONAS.student_owner,
    body: { bio: 'Hack', role: 'admin' },
  });
  assert.equal(res.status, 400);
  assert.equal(app.db.prepare('SELECT role FROM users WHERE id = 1').get().role, 'student');
});</code></pre>
<div class="out">✔ CONG PHU ROUTE: 100% route dang ky trong app phai nam trong MATRIX (3.464416ms)
▶ MA TRAN PHAN QUYEN: 6 route x 6 vai tro (36 o) + kiem chung tac dung phu DB
  ✔ GET /api/health | anon -&gt; HTTP 200 (0.416875ms)
  ✔ GET /api/health | student_owner -&gt; HTTP 200 (0.248375ms)
  ✔ GET /api/health | student_other -&gt; HTTP 200 (0.183125ms)
  ✔ GET /api/health | lecturer_se -&gt; HTTP 200 (0.188792ms)
  ✔ GET /api/health | admin -&gt; HTTP 200 (0.3325ms)
  ✔ GET /api/health | revoked_admin -&gt; HTTP 200 (0.307458ms)
  ✔ GET /api/bookings/:id | anon -&gt; HTTP 401 (0.36225ms)
  ✔ GET /api/bookings/:id | student_owner -&gt; HTTP 200 (0.407375ms)
  ✔ GET /api/bookings/:id | student_other -&gt; HTTP 404 (0.271625ms)
  ✔ GET /api/bookings/:id | lecturer_se -&gt; HTTP 200 (0.260875ms)
  ✔ GET /api/bookings/:id | admin -&gt; HTTP 200 (0.204666ms)
  ✔ GET /api/bookings/:id | revoked_admin -&gt; HTTP 401 (0.181042ms)
  ✔ POST /api/bookings/:id/approve | anon -&gt; HTTP 401 (0.196334ms)
  ✔ POST /api/bookings/:id/approve | student_owner -&gt; HTTP 403 (0.212208ms)
  ✔ POST /api/bookings/:id/approve | student_other -&gt; HTTP 403 (0.15575ms)
  ✔ POST /api/bookings/:id/approve | lecturer_se -&gt; HTTP 200 (0.275458ms)
  ✔ POST /api/bookings/:id/approve | admin -&gt; HTTP 200 (0.191208ms)
  ✔ POST /api/bookings/:id/approve | revoked_admin -&gt; HTTP 401 (0.163375ms)
  ✔ DELETE /api/admin/rooms/:id | anon -&gt; HTTP 401 (0.225667ms)
  ✔ DELETE /api/admin/rooms/:id | student_owner -&gt; HTTP 403 (0.182083ms)
  ✔ DELETE /api/admin/rooms/:id | student_other -&gt; HTTP 403 (0.164416ms)
  ✔ DELETE /api/admin/rooms/:id | lecturer_se -&gt; HTTP 403 (0.158292ms)
  ✔ DELETE /api/admin/rooms/:id | admin -&gt; HTTP 200 (0.183625ms)
  ✔ DELETE /api/admin/rooms/:id | revoked_admin -&gt; HTTP 401 (0.140375ms)
  ✔ PATCH /api/me | anon -&gt; HTTP 401 (0.274334ms)
  ✔ PATCH /api/me | student_owner -&gt; HTTP 200 (0.319375ms)
  ✔ PATCH /api/me | student_other -&gt; HTTP 200 (0.200834ms)
  ✔ PATCH /api/me | lecturer_se -&gt; HTTP 200 (0.168459ms)
  ✔ PATCH /api/me | admin -&gt; HTTP 200 (0.176167ms)
  ✔ PATCH /api/me | revoked_admin -&gt; HTTP 401 (0.161083ms)
  ✔ POST /api/admin/reports/export | anon -&gt; HTTP 401 (0.142541ms)
  ✔ POST /api/admin/reports/export | student_owner -&gt; HTTP 403 (0.200584ms)
  ✔ POST /api/admin/reports/export | student_other -&gt; HTTP 403 (0.13925ms)
  ✔ POST /api/admin/reports/export | lecturer_se -&gt; HTTP 403 (0.139459ms)
  ✔ POST /api/admin/reports/export | admin -&gt; HTTP 200 (0.178625ms)
  ✔ POST /api/admin/reports/export | revoked_admin -&gt; HTTP 401 (0.135166ms)
✔ MA TRAN PHAN QUYEN: 6 route x 6 vai tro (36 o) + kiem chung tac dung phu DB (10.315166ms)
✔ MASS ASSIGNMENT GATE: gui kem role=admin vao PATCH /api/me bi chan 400 va role trong DB giu nguyen (0.195375ms)
ℹ tests 39
ℹ suites 0
ℹ pass 39
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 102.274375</div>

<p>All 39 tests — covering 36 matrix cells, route coverage introspection, and mass-assignment verification — finished in roughly <strong>100 milliseconds</strong>. Fast tests get run on every commit; slow tests get skipped.</p>

<h3>Beyond the basic grid: testing tricky authorisation edge cases in CI</h3>
<p>Once your baseline matrix is running on every Pull Request, five subtle access-control failure modes still slip past naive matrices — and interviewers love asking about them:</p>
<ol>
  <li><strong>Route Coverage Drift (new shadow routes):</strong> A teammate ships <code>GET /api/admin/shadow-dump</code> in a new PR without adding it to <code>MATRIX</code>. Because the route is not in the table, the matrix loop never calls it! The fix is a <strong>Route Coverage Gate</strong> (<code>findUncoveredRoutes</code>) that inspects the live router and fails CI whenever <code>registeredRoutes</code> contains any route absent from <code>MATRIX</code>.</li>
  <li><strong>Path Casing &amp; Trailing Slash Mismatches:</strong> Some middlewares match paths using a case-sensitive string (<code>if (req.path === '/api/admin/panel')</code>), while the framework router underneath matches case-insensitively or ignores trailing slashes (<code>/API/ADMIN/PANEL/</code>). Your CI suite should fire uppercase and trailing-slash variants at sensitive admin routes to guarantee normalisation is consistent across the stack.</li>
  <li><strong>Stateful Mid-Session Revocation:</strong> A static matrix tests a pre-revoked user, but what about a live transition? A <strong>stateful test</strong> logs in as an active admin, confirms <code>200 OK</code>, calls <code>demoteUser(adminId, 'student')</code> (or changes password / blocks a user), and immediately replays the <em>exact same token</em> to assert <code>401 SESSION_REVOKED</code>.</li>
  <li><strong>Cross-Tenant &amp; Mixed-ID Bulk Operations:</strong> An authorised lecturer from the <code>AI</code> department still passes RBAC for <code>booking:approve</code>, so you must test cross-department isolation (<code>AI</code> lecturer approving an <code>SE</code> booking → <code>403</code>). Likewise, for batch endpoints like <code>POST /api/bookings/bulk-delete</code>, send a mixed array <code>[101, 102]</code> containing one owned ID and one foreign ID, and assert both HTTP <code>403</code> and that <em>zero</em> rows were deleted (atomic rejection, no partial deletion).</li>
  <li><strong>HTTP Verb Tampering &amp; Method Override:</strong> Many access-control rules guard only the declared HTTP method (for example blocking <code>GET /api/admin/panel</code> or <code>DELETE /api/admin/rooms/:id</code>), while the router or middleware still accepts <code>HEAD</code>, <code>OPTIONS</code>, <code>PUT</code>, <code>PATCH</code>, or method-override headers like <code>X-HTTP-Method-Override</code> and dispatches the handler past the guard. Your CI suite should probe sensitive endpoints with unexpected HTTP verbs (<code>HEAD</code>, <code>PUT</code>, <code>PATCH</code>, <code>OPTIONS</code>) plus <code>X-HTTP-Method-Override</code> using a low-privilege persona and assert a rejection code (<code>403</code>/<code>404</code>/<code>405</code>), never <code>200</code>.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-3-4-test-quyen/03-bien-the-nang-cao-va-cong-phu-route.mjs</span>
<span class="tok-comment">// Run: node --test chay/sec-3-4-test-quyen/03-bien-the-nang-cao-va-cong-phu-route.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const SECRET = 'labflow-edge-test-secret';

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return &#96;&#36;{data}.&#36;{sig}&#96;;
}

function verifyToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
}

function createAdvancedLabFlowApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, department TEXT, role_version INTEGER);' +
    'CREATE TABLE bookings (id INTEGER PRIMARY KEY, owner_id INTEGER, department TEXT, status TEXT);'
  );

  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?)').run(1, 'an', 'student', 'SE', 1);
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?)').run(2, 'binh', 'student', 'SE', 1);
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?)').run(3, 'thay_nam_ai', 'lecturer', 'AI', 1);
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?)').run(4, 'admin_huy', 'admin', 'ALL', 1);

  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?)').run(101, 1, 'SE', 'PENDING');
  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?)').run(102, 2, 'SE', 'PENDING');

  const ROLE_PERMS = {
    student: new Set(['booking:delete_own']),
    lecturer: new Set(['booking:approve']),
    admin: new Set(['booking:approve', 'booking:delete_own', 'admin:panel']),
  };

  const routes = [];

  function register(method, pattern, policy, handler) {
    const regex = new RegExp('^' + pattern.replace(/:([a-zA-Z0-9_]+)/g, '(?&lt;&#36;1&gt;[^/]+)') + '$', 'i');
    routes.push({ key: &#96;&#36;{method.toUpperCase()} &#36;{pattern}&#96;, method: method.toUpperCase(), pattern, regex, policy, handler });
  }

  register('GET', '/api/admin/panel', { permission: 'admin:panel' }, (ctx) =&gt; ({
    status: 200,
    body: { ok: true, admin: ctx.user.username },
  }));

  register('POST', '/api/bookings/:id/approve', { permission: 'booking:approve' }, (ctx) =&gt; {
    const id = Number(ctx.params.id);
    const row = db.prepare('SELECT id, department FROM bookings WHERE id = ?').get(id);
    if (!row) return { status: 404, body: { error: 'NOT_FOUND' } };
    if (ctx.user.role !== 'admin' &amp;&amp; ctx.user.department !== row.department) {
      return { status: 403, body: { error: 'CROSS_TENANT_FORBIDDEN' } };
    }
    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('APPROVED', id);
    return { status: 200, body: { id, status: 'APPROVED' } };
  });

  <span class="tok-comment">// Bulk delete: verify ownership of EVERY ID before deleting anything</span>
  register('POST', '/api/bookings/bulk-delete', { permission: 'booking:delete_own' }, (ctx) =&gt; {
    const ids = ctx.req.body?.ids;
    if (!Array.isArray(ids) || ids.length === 0 || !ids.every((x) =&gt; Number.isInteger(x) &amp;&amp; x &gt; 0)) {
      return { status: 400, body: { error: 'INVALID_IDS' } };
    }
    const placeholders = ids.map(() =&gt; '?').join(',');
    const rows = db.prepare(&#96;SELECT id, owner_id FROM bookings WHERE id IN (&#36;{placeholders})&#96;).all(...ids);
    const allOwned = rows.length === ids.length &amp;&amp; rows.every((r) =&gt; r.owner_id === ctx.user.id);
    if (!allOwned &amp;&amp; ctx.user.role !== 'admin') {
      return { status: 403, body: { error: 'BULK_OWNERSHIP_VIOLATION' } };
    }
    db.prepare(&#96;DELETE FROM bookings WHERE id IN (&#36;{placeholders})&#96;).run(...ids);
    return { status: 200, body: { deleted: ids } };
  });

  function handle(req) {
    const cleanPath = req.path.length &gt; 1 ? req.path.replace(/&#92;/+$/, '') : req.path;
    const method = req.method.toUpperCase();
    <span class="tok-comment">// Ignore X-HTTP-Method-Override so verb tampering cannot bypass per-method guards</span>
    const match = routes.find((r) =&gt; r.method === method &amp;&amp; r.regex.test(cleanPath));
    if (!match) {
      const pathExists = routes.some((r) =&gt; r.regex.test(cleanPath));
      return pathExists
        ? { status: 405, body: { error: 'METHOD_NOT_ALLOWED' } }
        : { status: 404, body: { error: 'NOT_FOUND' } };
    }

    const auth = req.headers?.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const claims = verifyToken(token);
    if (!claims) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

    const user = db.prepare('SELECT id, username, role, department, role_version FROM users WHERE id = ?').get(claims.sub);
    if (!user || claims.rv !== user.role_version) return { status: 401, body: { error: 'SESSION_REVOKED' } };

    const perms = ROLE_PERMS[user.role] || new Set();
    if (!match.policy?.permission || !perms.has(match.policy.permission)) {
      return { status: 403, body: { error: 'FORBIDDEN' } };
    }
    const params = match.regex.exec(cleanPath)?.groups || {};
    return match.handler({ user, params, req });
  }

  function demoteUser(id, newRole) {
    db.prepare('UPDATE users SET role = ?, role_version = role_version + 1 WHERE id = ?').run(newRole, id);
  }

  function findUncoveredRoutes(matrixRouteKeys) {
    const covered = new Set(matrixRouteKeys);
    return routes.map((r) =&gt; r.key).filter((k) =&gt; !covered.has(k));
  }

  return { db, register, handle, demoteUser, findUncoveredRoutes };
}

test('1. Phat hien route bi bo sot khi dong doi them endpoint moi ma quen cap nhat ma tran', () =&gt; {
  const app = createAdvancedLabFlowApp();
  const knownMatrixKeys = [
    'GET /api/admin/panel',
    'POST /api/bookings/:id/approve',
    'POST /api/bookings/bulk-delete',
  ];
  assert.deepEqual(app.findUncoveredRoutes(knownMatrixKeys), []);

  <span class="tok-comment">// Simulate a PR adding a shadow route without adding it to the matrix</span>
  app.register('GET', '/api/admin/shadow-dump', null, () =&gt; ({ status: 200, body: { leaked: true } }));
  const missing = app.findUncoveredRoutes(knownMatrixKeys);
  assert.deepEqual(missing, ['GET /api/admin/shadow-dump']);
});

test('2. Chu hoa/thuong va dau gach cheo cuoi (/API/ADMIN/PANEL/) khong vuot duoc chot quyen', () =&gt; {
  const app = createAdvancedLabFlowApp();
  const anHeader = { authorization: &#96;Bearer &#36;{signToken({ sub: 1, rv: 1 })}&#96; };
  for (const variant of ['/api/admin/panel', '/api/admin/panel/', '/API/ADMIN/PANEL', '/API/ADMIN/PANEL///']) {
    const res = app.handle({ method: 'GET', path: variant, headers: anHeader });
    assert.equal(res.status, 403, &#96;Bien the &#36;{variant} phai bi chan 403&#96;);
  }
});

test('3. Kiem thu chuyen trang thai: token admin hop le bi vo hieu hoa ngay sau khi ha quyen', () =&gt; {
  const app = createAdvancedLabFlowApp();
  const adminToken = { authorization: &#96;Bearer &#36;{signToken({ sub: 4, rv: 1 })}&#96; };

  <span class="tok-comment">// Before demotion: allowed (200)</span>
  assert.equal(app.handle({ method: 'GET', path: '/api/admin/panel', headers: adminToken }).status, 200);

  <span class="tok-comment">// Admin is demoted mid-session</span>
  app.demoteUser(4, 'student');

  <span class="tok-comment">// Replaying the exact same token must immediately return 401 SESSION_REVOKED</span>
  const after = app.handle({ method: 'GET', path: '/api/admin/panel', headers: adminToken });
  assert.equal(after.status, 401);
  assert.equal(after.body.error, 'SESSION_REVOKED');
});

test('4. Cross-tenant (GV khoa AI duyet phong khoa SE) &amp; Bulk IDOR tron mang [101, 102] deu bi chan', () =&gt; {
  const app = createAdvancedLabFlowApp();
  const gvAiHeader = { authorization: &#96;Bearer &#36;{signToken({ sub: 3, rv: 1 })}&#96; };
  const resCross = app.handle({ method: 'POST', path: '/api/bookings/101/approve', headers: gvAiHeader });
  assert.equal(resCross.status, 403);
  assert.equal(resCross.body.error, 'CROSS_TENANT_FORBIDDEN');
  assert.equal(app.db.prepare('SELECT status FROM bookings WHERE id = 101').get().status, 'PENDING');

  const anHeader = { authorization: &#96;Bearer &#36;{signToken({ sub: 1, rv: 1 })}&#96; };
  const resBulk = app.handle({
    method: 'POST',
    path: '/api/bookings/bulk-delete',
    headers: anHeader,
    body: { ids: [101, 102] },
  });
  assert.equal(resBulk.status, 403);
  <span class="tok-comment">// Both bookings 101 and 102 must remain intact in SQLite (no partial delete)</span>
  assert.equal(app.db.prepare('SELECT COUNT(*) AS c FROM bookings').get().c, 2);
});

test('5. Phuong thuc HTTP la (HEAD/PUT/PATCH/OPTIONS &amp; X-HTTP-Method-Override) vao tuyen admin bi chan 405', () =&gt; {
  const app = createAdvancedLabFlowApp();
  const anHeader = { authorization: &#96;Bearer &#36;{signToken({ sub: 1, rv: 1 })}&#96; };
  for (const method of ['HEAD', 'PUT', 'PATCH', 'OPTIONS']) {
    const res = app.handle({ method, path: '/api/admin/panel', headers: anHeader });
    assert.ok([403, 404, 405].includes(res.status), &#96;Method &#36;{method} phai bi chan 403/404/405&#96;);
    assert.equal(res.status, 405);
  }
  const overrideRes = app.handle({
    method: 'POST',
    path: '/api/admin/panel',
    headers: { ...anHeader, 'x-http-method-override': 'GET' },
  });
  assert.equal(overrideRes.status, 405);
});</code></pre>
<div class="out">✔ 1. Phat hien route bi bo sot khi dong doi them endpoint moi ma quen cap nhat ma tran (1.416417ms)
✔ 2. Chu hoa/thuong va dau gach cheo cuoi (/API/ADMIN/PANEL/) khong vuot duoc chot quyen (0.844875ms)
✔ 3. Kiem thu chuyen trang thai: token admin hop le bi vo hieu hoa ngay sau khi ha quyen (0.305ms)
✔ 4. Cross-tenant (GV khoa AI duyet phong khoa SE) &amp; Bulk IDOR tron mang [101, 102] deu bi chan (0.499208ms)
✔ 5. Phuong thuc HTTP la (HEAD/PUT/PATCH/OPTIONS &amp; X-HTTP-Method-Override) vao tuyen admin bi chan 405 (0.254917ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 70.146834</div>

<h3>Wiring into CI/CD (GitHub Actions), Express + Supertest (Node.js), and Spring Boot (Java)</h3>
<p>An authorisation matrix sitting only on your laptop protects nobody when a teammate pushes code on Friday night. The payoff comes when you wire it into <strong>CI/CD</strong> (for example <strong>GitHub Actions</strong>) and mark the job as a <strong>Required Status Check</strong> in your repository's <strong>Branch Protection Rules</strong>. Whenever any Pull Request opens or receives a new commit, GitHub spins up a clean disposable PostgreSQL service, applies migrations, seeds deterministic test personas, and executes the matrix plus route coverage gate. If even <strong>one cell</strong> turns red, the Merge button stays locked.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-4-test-quyen-a2.webp" alt="CI/CD security gate workflow showing a pull request entering an automated test runner with an ephemeral database and authorisation matrix check that blocks merge on failure and unlocks main branch only when all checks pass."></p>
<p><em>Above:</em> every Pull Request passes through an automated CI gate running against a fresh test database. A single failed authorisation cell or uncovered route locks the merge gate red; only a 100% green matrix unlocks merge to the main branch.</p>

<p><strong>1. GitHub Actions workflow</strong> — drop this file into <code>.github/workflows/authz-matrix.yml</code> (illustrative snippet — not executed inside this sandbox; mirrors the same test gate you ran in Demos 2 and 3; see the <a href="/courses/github-actions">GitHub Actions</a> and <a href="/courses/devsecops">DevSecOps</a> courses for deeper CI setup):</p>

<pre><code class="language-text"><span class="tok-comment"># .github/workflows/authz-matrix.yml (illustrative — same test gate as Demos 2 &amp; 3)</span>
name: Authorization Matrix Gate

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  authz-matrix:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test_ci_password
          POSTGRES_DB: labflow_test
        ports:
          - 5432:5432
        options: &gt;-
          --health-cmd pg_isready
          --health-interval 5s
          --health-timeout 5s
          --health-retries 10

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - run: npm ci
      - name: Apply Prisma migrations on ephemeral test DB
        env:
          DATABASE_URL: postgresql://test:test_ci_password@localhost:5432/labflow_test
        run: npx prisma migrate deploy

      - name: Run Authorization Matrix &amp; Route Coverage Gate
        env:
          DATABASE_URL: postgresql://test:test_ci_password@localhost:5432/labflow_test
          JWT_SECRET: ci-ephemeral-test-secret-only
        run: npm run test:authz</code></pre>

<p><strong>2. In Express + TypeScript + Supertest + Prisma (Node.js)</strong> — in your real Node.js backend, you keep the exact same <code>MATRIX</code> structure and all 6 personas from Demo 2, swap <code>app.handle(...)</code> for <code>supertest(app)</code>, and verify real PostgreSQL rows via Prisma. In your project's <code>./fixtures/authzFixtures</code> helper module, <code>seedAuthzFixtures()</code> resets the test database with deterministic rows for all 6 personas (including <code>revoked_admin</code> with <code>role_version = 2</code>), while <code>tokens</code> is a map of pre-signed JWT strings for each non-anonymous persona (with <code>tokens.revoked_admin</code> carrying an older <code>rv = 1</code>). (Illustrative snippet — not executed in this lesson; exact same behaviour as Demo 2):</p>

<pre><code class="language-javascript"><span class="tok-comment">// tests/authz.matrix.test.ts (illustrative — same behaviour as Demo 2 on Express + Supertest + Prisma)</span>
import { describe, it, beforeEach, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';
<span class="tok-comment">// seedAuthzFixtures(): resets fixture rows; tokens: pre-signed JWTs for each persona in fixtures</span>
import { seedAuthzFixtures, tokens } from './fixtures/authzFixtures';

type Persona = 'anon' | 'student_owner' | 'student_other' | 'lecturer_se' | 'admin' | 'revoked_admin';

interface MatrixRow {
  method: 'get' | 'post' | 'patch' | 'delete';
  path: string;
  body?: Record&lt;string, unknown&gt;;
  expect: Record&lt;Persona, number&gt;;
}

const MATRIX: MatrixRow[] = [
  {
    method: 'get',
    path: '/api/bookings/101',
    expect: { anon: 401, student_owner: 200, student_other: 404, lecturer_se: 200, admin: 200, revoked_admin: 401 },
  },
  {
    method: 'delete',
    path: '/api/admin/rooms/1',
    expect: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin: 200, revoked_admin: 401 },
  },
  {
    method: 'patch',
    path: '/api/me',
    body: { bio: 'Cap nhat hop le' },
    expect: { anon: 401, student_owner: 200, student_other: 200, lecturer_se: 200, admin: 200, revoked_admin: 401 },
  },
];

describe('LabFlow Express Authorization Matrix', () =&gt; {
  beforeEach(async () =&gt; {
    await seedAuthzFixtures(); <span class="tok-comment">// reset DB rows deterministically before every cell</span>
  });

  for (const row of MATRIX) {
    for (const [persona, expectedStatus] of Object.entries(row.expect) as [Persona, number][]) {
      it(&#96;&#36;{row.method.toUpperCase()} &#36;{row.path} | &#36;{persona} -&gt; &#36;{expectedStatus}&#96;, async () =&gt; {
        const req = request(app)[row.method](row.path);
        if (persona !== 'anon') req.set('Authorization', &#96;Bearer &#36;{tokens[persona]}&#96;);
        if (row.body) req.send(row.body);

        const res = await req;
        expect(res.status).toBe(expectedStatus);

        if (row.method === 'delete' &amp;&amp; expectedStatus &gt;= 400) {
          const room = await prisma.room.findUnique({ where: { id: 1 } });
          expect(room).not.toBeNull(); <span class="tok-comment">// DB side-effect check</span>
        }
      });
    }
  }
});</code></pre>

<p><strong>3. On the Spring Boot (Java) side</strong> — Spring Security ships first-class test tooling. You can drive the exact same Role × Endpoint matrix with JUnit 5's <code>@ParameterizedTest</code> + <code>@MethodSource</code> (which runs one test method across a stream of parameter rows — Java's equivalent of our <code>for</code> loop over <code>MATRIX</code>), and inject <code>RequestMappingHandlerMapping</code> to build a <strong>Route Coverage Gate</strong> in 10 lines (illustrative snippet — not executed in this lesson; exact same behaviour as Demos 2 &amp; 3):</p>

<pre><code class="language-java"><span class="tok-comment">// AuthorizationMatrixTest.java (illustrative — Spring Boot 3 + Spring Security 6 + JUnit 5)</span>
@SpringBootTest
@AutoConfigureMockMvc <span class="tok-comment">// NEVER set addFilters = false — keep the real SecurityFilterChain active!</span>
class AuthorizationMatrixTest {

    @Autowired MockMvc mockMvc;
    @Autowired RoomRepository roomRepository;
    @Autowired RequestMappingHandlerMapping handlerMapping;

    static Stream&lt;Arguments&gt; matrixCells() {
        return Stream.of(
            <span class="tok-comment">// method, path, persona, authority, expectedStatus</span>
            <span class="tok-comment">// Note: anon -&gt; 401 requires an AuthenticationEntryPoint (or httpBasic/oauth2ResourceServer)</span>
            Arguments.of("DELETE", "/api/admin/rooms/1", "anon", null, 401),
            Arguments.of("DELETE", "/api/admin/rooms/1", "an", "booking:create", 403),
            Arguments.of("DELETE", "/api/admin/rooms/1", "co_lan", "booking:approve", 403),
            Arguments.of("DELETE", "/api/admin/rooms/1", "admin_huy", "room:delete", 200)
        );
    }

    @ParameterizedTest(name = "{0} {1} | {2} -&gt; HTTP {4}")
    @MethodSource("matrixCells")
    @Transactional <span class="tok-comment">// automatically rolls back DB changes after each test cell</span>
    void enforceRoleEndpointMatrix(
            String method, String path, String username, String authority, int expectedStatus) throws Exception {
        var req = MockMvcRequestBuilders.request(HttpMethod.valueOf(method), path);
        if (authority != null) {
            req.with(SecurityMockMvcRequestPostProcessors.user(username).authorities(new SimpleGrantedAuthority(authority)));
        }
        mockMvc.perform(req).andExpect(status().is(expectedStatus));

        if (expectedStatus &gt;= 400 &amp;&amp; "DELETE".equals(method)) {
            assertTrue(roomRepository.existsById(1L), "Room must remain intact on denied request");
        }
    }

    <span class="tok-comment">// Compact version: compares paths only; in production, include HTTP methods too</span>
    @Test
    void everyRegisteredApiEndpointMustBeInMatrix() {
        Set&lt;String&gt; registered = handlerMapping.getHandlerMethods().keySet().stream()
            .flatMap(info -&gt; info.getPatternValues().stream()
                .filter(p -&gt; p.startsWith("/api/")))
            .collect(Collectors.toSet());
        Set&lt;String&gt; covered = Set.of("/api/admin/rooms/{id}", "/api/bookings/{id}", "/api/health");
        assertTrue(covered.containsAll(registered), "Uncovered endpoints: " + registered);
    }
}</code></pre>

<p><strong>Two practical notes when adapting this Spring Boot test:</strong> (1) The <code>anon -&gt; 401</code> assertion only matches when your <code>SecurityFilterChain</code> configures an <code>AuthenticationEntryPoint</code> returning <code>401 Unauthorized</code> for REST APIs (or enables <code>httpBasic()</code> / <code>oauth2ResourceServer()</code>); under Spring Security defaults, an unauthenticated request may return <code>403</code> or a <code>302</code> redirect to <code>/login</code> instead. (2) <code>everyRegisteredApiEndpointMustBeInMatrix()</code> above is a compact version that compares <em>paths only</em> (<code>getPatternValues()</code>), not HTTP methods — in production, pair each path with <code>info.getMethodsCondition().getMethods()</code> (keys like <code>"DELETE /api/admin/rooms/{id}"</code>, matching Demo 2) so a newly added method on an existing path cannot slip through.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — mocking away authentication middleware (or disabling Spring Security filters) in authorisation tests.</strong> In Express, some developers mock <code>authenticate</code> to inject a fake <code>req.user</code> directly; in Spring Boot, others copy <code>@AutoConfigureMockMvc(addFilters = false)</code> from a StackOverflow snippet to make tests pass quickly. If you turn off the real authentication filter chain, your matrix will completely miss misordered middlewares, broken JWT signature validation, missing <code>role_version</code> database checks, and accidental <code>permitAll()</code> wildcards! Even when using <code>SecurityMockMvcRequestPostProcessors.user(...)</code> for fast matrix cells in Spring Boot, always keep <code>addFilters = true</code> (the default) <strong>and</strong> maintain a companion set of end-to-end tests that send real signed tokens against a real test database.</p></div>

<h3>The attacker's view, automated detection tools, real-world incidents, and lessons from a real student project</h3>
<p><strong>How attackers and AppSec engineers test authorisation automatically in labs:</strong> When security testers audit a web application, they rarely click buttons manually with five browser tabs. Instead, they use tools that implement the exact Role × Endpoint matrix concept from the outside:</p>
<ul>
  <li><strong>Burp Suite Autorize / AuthMatrix extensions:</strong> The tester configures low-privilege and anonymous cookies/tokens inside the plugin, then simply browses the app normally as an <code>admin</code>. For every single request captured, Autorize automatically replays it as the low-privilege user and as an unauthenticated guest, flagging bypasses in red.</li>
  <li><strong>OWASP ZAP (Access Control Testing add-on):</strong> Runs automated role-based crawls inside a staging CI pipeline to spot pages reachable by the wrong user group (you will run ZAP hands-on in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>).</li>
  <li><strong>Why SAST alone cannot replace your CI matrix:</strong> Static scanners like Semgrep or CodeQL excel at spotting SQL concatenation or <code>dangerouslySetInnerHTML</code>, because the code pattern itself is visibly dangerous. By contrast, a static scanner cannot know your product's business rules — for example, that a lecturer in <code>SE</code> may approve bookings in <code>SE</code> but not in <code>AI</code>, or that a student may read booking <code>#101</code> only if <code>owner_id === user.id</code>. <strong>Your own CI authorisation matrix is the only automated tool that knows your exact business rules.</strong></li>
</ul>

<p><strong>Real-world incidents that show why automated access-control testing matters:</strong></p>
<ul>
  <li><strong>Atlassian Confluence Data Center &amp; Server (<code>CVE-2023-22515</code>, October 2023 — NVD / Atlassian Security Advisory):</strong> A critical Broken Access Control flaw allowed unauthenticated remote attackers to reach internal setup endpoints and create new administrator accounts; CISA added it to its Known Exploited Vulnerabilities (KEV) catalogue. <em>Testing takeaway:</em> a Route Coverage Gate that enumerates <em>every</em> mapped endpoint — including setup, migration, and internal endpoints — and asserts <code>anon -&gt; 401/403/404</code> catches forgotten doors immediately.</li>
  <li><strong>Next.js Middleware Authorization Bypass (<code>CVE-2025-29927</code>, March 2025 — NVD / Next.js Security Advisory):</strong> On unpatched versions, sending the internal header <code>x-middleware-subrequest</code> skipped <code>middleware.ts</code> completely. <em>Testing takeaway:</em> if your tests only check the happy path with clean headers or trust edge middleware alone without testing handlers directly (and with forged headers), a single framework bypass opens every protected route at once.</li>
  <li><strong>Peloton Member API (May 2021 — Pen Test Partners / TechCrunch):</strong> An API endpoint returned member profile data — including accounts configured as private — without requiring authentication. <em>Testing takeaway:</em> a single matrix cell asserting <code>GET /api/user/:id | anon -&gt; 401</code> and <code>other_user -&gt; 403/404</code> in CI would have blocked the deployment before it ever reached production.</li>
</ul>

<div class="note-ct"><strong>Lessons from a real student project (internal bug log — no live exploitation observed on the first two issues, caught during lab review and code audit):</strong>
<ul>
  <li><strong>Ownership check locked with automated tests:</strong> Two presigned-upload flows signed raw client-supplied <code>Content-Type</code> values, and <code>/files/upload/presign-r2/complete</code> checked only a regex <code>^video/…</code> without checking whether the object key belonged to the caller — allowing a caller to register another user's key into the cleanup queue. After fixing ownership validation (<code>keyBelongsToUser</code> returning <code>403 KEY_NOT_OWNED</code>) and safe content types, the team locked the behaviour with automated permission tests (<code>66/66</code> passing) so future edits cannot silently remove the check.</li>
  <li><strong>Real-DB revocation tests after <code>roleVersion</code> gap:</strong> Changing a password or role incremented <code>roleVersion</code> in PostgreSQL, yet four REST checkpoints (including the auth middleware and <code>/auth/refresh</code>) forgot to compare the JWT's <code>roleVersion</code> against the database. After wiring the shared <code>phienConHieuLuc</code> check (returning <code>401 SESSION_REVOKED</code>), the team added real-database regression tests (<code>auth.thuHoiPhien.db.test.ts</code> and <code>phienDangNhap.test.ts</code>) proving old tokens die immediately after a password or role change.</li>
  <li><strong>Stateful privacy test for mid-session blocking:</strong> In real-time messaging, a cached recipient list built at socket connect time still leaked an "offline" status event to a user who had been blocked mid-session. Alongside re-filtering live at disconnect time, the team added an automated test (<code>presencePrivacy.test.ts</code>) covering the exact <em>connect → block mid-session → disconnect</em> state transition.</li>
</ul>
</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">3.1 IDOR / BOLA</a> · <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">3.2 RBAC / BFLA</a> · <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">3.3 Mass Assignment</a></div><div class="lz-nsub">Fix per-record ownership, deny-by-default function permissions, and strict field allowlists across your backend.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">3.4 Automated Authorisation Testing (this lesson)</div><div class="lz-nsub">Encode every rule from 3.1–3.3 into a Role × Endpoint Matrix + Route Coverage Gate + DB side-effect checks inside CI.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-5-lab">3.5 Chapter 3 Lab + Project Milestone 3</a></div><div class="lz-nsub">Apply every Chapter 3 defence and ship a complete CI-ready authorisation test matrix for your own capstone project.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Related deep dives: <a href="/courses/testing">Testing</a> · <a href="/courses/github-actions">GitHub Actions</a> · <a href="/courses/devsecops">DevSecOps</a> · <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a></div><div class="lz-nsub">Expand from access-control matrices into full testing pyramids, CI pipelines, and security regression suites for every vulnerability class.</div></div></div>
</div>

<h3>How engineering teams do this in production</h3>
<p>When you join your OJT team or a product engineering squad, automated authorisation testing fits directly into everyday Git workflow:</p>
<ul>
  <li><strong>PR Definition of Done:</strong> Every Pull Request that adds or modifies an API endpoint must update the central authorisation matrix with both its <em>allow</em> cases and its <em>deny</em> cases. If the developer forgets, the Route Coverage Gate fails CI automatically before a human reviewer even opens the PR.</li>
  <li><strong>Branch Protection with Required Status Checks:</strong> The <code>authz-matrix</code> job is marked required on <code>main</code> and <code>release</code> branches. Nobody can click "Merge" while a single access-control cell is red.</li>
  <li><strong>Fast PR feedback vs. nightly deep scans:</strong> Keep the in-repo authorisation matrix fast (seconds, not minutes) by seeding minimal deterministic fixtures and resetting state via transaction rollback or fast table truncation between tests. Heavy external crawlers like OWASP ZAP run nightly against staging so they never slow down developers during the day.</li>
  <li><strong>Regression-first security fixes:</strong> Whenever a pentest, QA engineer, or code audit reports an access-control bug, step 1 is writing a failing matrix/stateful test that reproduces the exact exploit; step 2 is fixing the backend until the test turns green (practised end-to-end in <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Lesson 11.3</a>).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Area</th>
      <th>What looks sufficient (but is NOT enough)</th>
      <th>The right engineering approach</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Test scope</strong></td>
      <td>Testing only happy paths with an <code>admin</code> or resource-owner token.</td>
      <td>Testing the full <strong>Role × Endpoint × Ownership</strong> matrix (both allow and deny cells).</td>
    </tr>
    <tr>
      <td><strong>Assertions</strong></td>
      <td>Asserting <code>res.status !== 200</code> without inspecting response body or database.</td>
      <td>Asserting exact status (<code>401</code> / <code>403</code> / <code>404</code> / <code>400</code>), clean body, and unchanged DB state.</td>
    </tr>
    <tr>
      <td><strong>New endpoints</strong></td>
      <td>Relying on developers to remember to add tests for newly created routes.</td>
      <td>Enforcing a <strong>Route Coverage Gate</strong> that introspects registered routes and fails CI on drift.</td>
    </tr>
    <tr>
      <td><strong>Middleware &amp; filters</strong></td>
      <td>Mocking out <code>authenticate</code> or setting <code>addFilters = false</code> in MockMvc.</td>
      <td>Running the full filter chain with real token verification against a real test database.</td>
    </tr>
    <tr>
      <td><strong>Execution discipline</strong></td>
      <td>Running security tests manually on a developer's laptop "before release".</td>
      <td>Running automatically on every Pull Request in GitHub Actions with Branch Protection enabled.</td>
    </tr>
    <tr>
      <td><strong>State changes</strong></td>
      <td>Testing only static roles created at seed time.</td>
      <td>Adding <strong>stateful tests</strong> for mid-session demotion, password change, and user blocking.</td>
    </tr>
  </tbody>
</table>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Our backend already has high unit-test line coverage. Why do we still need a dedicated authorisation test matrix?"</strong><br>
  <em>Concise answer:</em> Line coverage only measures code that <em>exists</em>. Access-control bugs usually happen because a middleware or <code>WHERE owner_id = ?</code> clause is <em>missing</em>, and happy-path admin tests still execute every line of the handler with green results. Only a Role × Endpoint integration matrix across the real HTTP pipeline proves that unauthorised callers are actually rejected.</li>
  <li><strong>"When testing that a student cannot delete a lab room, what should you assert besides HTTP <code>403</code>?"</strong><br>
  <em>Concise answer:</em> Three things: (1) the exact status code (<code>403</code> rather than a loose <code>!== 200</code>, which would falsely pass on a <code>500</code> crash), (2) the response body to confirm no sensitive internal data or stack trace leaked, and (3) a direct database query confirming the room record still exists untouched.</li>
  <li><strong>"Six months from now, a new intern adds an endpoint <code>POST /api/admin/billing/export</code> and forgets to write permission tests. How do you prevent that automatically?"</strong><br>
  <em>Concise answer:</em> Combine two guardrails: first, a <strong>deny-by-default</strong> router (Lesson 3.2) so an unconfigured route rejects callers automatically; second, a <strong>Route Coverage Gate</strong> in CI that enumerates all registered routes from Express or Spring's <code>RequestMappingHandlerMapping</code> and fails the build if any route is missing from the central authorisation matrix.</li>
  <li><strong>"Between SAST (Semgrep/CodeQL), DAST (OWASP ZAP), and a custom CI authorisation matrix, which catches IDOR/BFLA best and why?"</strong><br>
  <em>Concise answer:</em> The custom CI authorisation matrix catches IDOR and BFLA most reliably, because automated scanners do not understand domain-specific business rules (like department matching or owner-only PIN visibility). Use the CI matrix as the primary gate on every PR, and pair it with SAST/DAST as complementary defence layers.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Create a local folder <code>authz-matrix-lab</code>, copy <code>01-happy-path-bo-lot-lo-hong.mjs</code>, <code>02-ma-tran-phan-quyen-va-phu-route.mjs</code>, and <code>03-bien-the-nang-cao-va-cong-phu-route.mjs</code> from <code>chay/sec-3-4-test-quyen/</code>, and run Demo 1 with <code>node</code> and Demos 2 &amp; 3 with <code>node --test</code> to observe every output locally.</li>
  <li>Open <code>02-ma-tran-phan-quyen-va-phu-route.mjs</code>. Inside <code>createLabFlowMatrixApp()</code>, add permission <code>'room:maintenance'</code> to <code>ROLE_PERMS.admin</code> and call <code>register('PATCH', '/api/rooms/:id/maintenance', { permission: 'room:maintenance' }, ...)</code> to update <code>rooms SET maintenance = 1 WHERE id = ?</code> and return <code>{ status: 200, body: { roomId: id, maintenance: 1 } }</code>.</li>
  <li><strong>Do NOT update <code>MATRIX</code> yet.</strong> Run <code>node --test 02-ma-tran-phan-quyen-va-phu-route.mjs</code> and watch the <code>CONG PHU ROUTE</code> test fail loudly, pinpointing the exact uncovered route <code>PATCH /api/rooms/:id/maintenance</code>.</li>
  <li>Now add a new row for <code>PATCH /api/rooms/:id/maintenance</code> to <code>MATRIX</code> with <code>req: { method: 'PATCH', path: '/api/rooms/1/maintenance' }</code>, <code>expect: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin: 200, revoked_admin: 401 }</code>, and a <code>verifyDbOnDeny</code> hook asserting <code>maintenance === 0</code> in the <code>rooms</code> table.</li>
  <li>Re-run <code>node --test 02-ma-tran-phan-quyen-va-phu-route.mjs</code> and verify every test passes.</li>
</ol>
<p><strong>Done when:</strong> first you witness the Route Coverage Gate turn red after step 3, and after step 5 <code>node --test 02-ma-tran-phan-quyen-va-phu-route.mjs</code> reports <code>tests 45</code>, <code>pass 45</code>, <code>fail 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Authorisation Matrix</span><span class="v">A two-dimensional test table crossing every API endpoint against every caller persona (guest, owner, stranger, lecturer, admin, revoked) with exact expected outcomes.</span></div>
  <div class="kv"><span class="k">Access-Control Regression</span><span class="v">A previously fixed permission flaw that silently returns after a refactor, middleware reorder, or new feature commit.</span></div>
  <div class="kv"><span class="k">Happy Path vs. Negative Test</span><span class="v">Happy-path tests verify authorised users succeed (<code>200</code>); negative tests verify unauthorised callers are rejected (<code>401</code>/<code>403</code>/<code>404</code>/<code>400</code>).</span></div>
  <div class="kv"><span class="k">Route Coverage Gate</span><span class="v">An automated CI check that compares all routes registered in the application against the test matrix and fails the build if any route is missing.</span></div>
  <div class="kv"><span class="k">DB Side-Effect Assertion</span><span class="v">Querying the database directly after a denied or tampered request to prove no row was deleted, altered, or escalated.</span></div>
  <div class="kv"><span class="k">Stateful Authorisation Test</span><span class="v">A multi-step test verifying that privilege changes mid-session (demotion, password reset, user block) immediately invalidate old tokens or cached state.</span></div>
  <div class="kv"><span class="k">Required Status Check (CI Gate)</span><span class="v">A repository Branch Protection rule forcing automated CI tests — including the authorisation matrix — to pass before any Pull Request can merge.</span></div>
  <div class="kv"><span class="k">Persona &amp; Deterministic Fixtures</span><span class="v">Pre-seeded test accounts representing distinct roles and ownership contexts, reset cleanly before each test cell for repeatable results.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Happy-path tests using Admin or Owner tokens stay 100% green even when a refactor reintroduces IDOR, BFLA, Mass Assignment, or an unprotected route — making automated negative testing mandatory for <strong>A01:2025 Broken Access Control</strong>.</li>
  <li>Model your permission contract as a data-driven <strong>Role × Endpoint × Ownership Matrix</strong> including <code>anon</code>, resource owner, non-owner stranger, higher roles, and a revoked account.</li>
  <li>Always assert the <strong>exact HTTP status code</strong> (<code>401</code> vs <code>403</code> vs <code>404</code> vs <code>400</code>), clean response body, and <strong>database side effects</strong> — never settle for a loose <code>status !== 200</code> check.</li>
  <li>Pair your matrix with a <strong>Route Coverage Gate</strong> (introspecting Express routes or Spring's <code>RequestMappingHandlerMapping</code>) so newly added endpoints can never silently bypass testing.</li>
  <li>Cover real-world edge cases in CI: path casing and trailing slashes, unexpected HTTP verbs (<code>HEAD</code>/<code>PUT</code>/<code>PATCH</code>/<code>OPTIONS</code> &amp; <code>X-HTTP-Method-Override</code>), mid-session role revocation, cross-tenant isolation, and mixed-ID bulk requests — always keeping the real authentication filter chain enabled.</li>
  <li>Wire the authorisation matrix into <strong>GitHub Actions</strong> as a <strong>Required Status Check</strong> on protected branches so no PR that weakens a single permission can merge.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A01 Broken Access Control</span><span class="lc-sub">Official OWASP guidance explaining why Broken Access Control remains #1 and why automated verification is essential.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Authorization Cheat Sheet</span><span class="lc-sub">Practical engineering guidelines on deny-by-default enforcement, centralised policy checks, and automated authorisation testing.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10</span><span class="lc-sub">Covers API1 (BOLA), API3 (BOPLA / Mass Assignment), and API5 (BFLA) — the exact three classes your CI matrix locks down.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring Security Reference — Testing Support</span><span class="lc-sub">Official documentation for testing Spring Security filter chains with MockMvc, SecurityMockMvcRequestPostProcessors, and JUnit 5.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy</span><span class="lc-sub">Interactive browser labs for practising access-control discovery and verification safely.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-5-lab">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 3.5 — Chapter 3 Lab &amp; Project Milestone 3</span><span class="lc-sub">Combine IDOR, RBAC, Mass Assignment fixes, and a full automated authorisation matrix on a realistic lab and your capstone project.</span></span>
</a>
<a class="link-card" href="/courses/testing">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Related course: Testing</span><span class="lc-sub">Deepen your skills in unit, integration, fixture management, and Supertest/Vitest patterns for Node.js backends.</span></span>
</a>
<a class="link-card" href="/courses/github-actions">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Related course: GitHub Actions</span><span class="lc-sub">Learn to build fast CI pipelines with service containers, caching, and required branch-protection checks.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.4 · Phân quyền hỏng</span>
<h2>Mọi lỗ hổng phân quyền đều có thể quay lại sau một lần refactor — trừ khi ma trận test trong CI chặn PR lại trước khi merge</h2>
<p class="lead">Qua <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a> (IDOR / BOLA), <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a> (RBAC / BFLA) và <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a> (Gán hàng loạt — Mass Assignment), bạn đã biết cách khoá cả ba cánh cửa lớn nhất của <strong>A01:2025 Broken Access Control</strong> (Phân quyền hỏng — trước đây là <strong>A01:2021</strong>). Nhưng trong các đội phát triển phần mềm thật, lỗ hổng phân quyền rất hiếm khi biến mất vĩnh viễn chỉ sau một lần vá. Ba tuần sau, một đồng đội dọn lại code (refactor — tái cấu trúc mã nguồn), tách controller, hoặc thêm một API xuất báo cáo lúc 11 giờ đêm trước buổi demo — rồi vô tình làm rớt một middleware hay mất một mệnh đề <code>WHERE owner_id = ?</code>. Toàn bộ test chức năng vẫn xanh 100%, nên không ai hay biết cho tới khi kẻ xấu tìm thấy. Trong bài này, bạn sẽ tự tay xây dựng <strong>Ma trận phân quyền Vai trò × Endpoint</strong> (Authorisation Matrix), gắn <strong>Cổng kiểm độ phủ tuyến</strong> (Route Coverage Gate) để không một endpoint mới nào lọt lưới, kiểm chứng tác dụng phụ trong CSDL, xử lý các biến thể khó như thu hồi quyền giữa phiên hay viết hoa đường dẫn, và đưa cả bộ test vào <strong>CI/CD (GitHub Actions)</strong> cho cả Node.js lẫn Spring Boot.</p>

<div class="callout warn"><strong>Luật đạo đức đặt lên đầu:</strong> mọi kịch bản và bộ test trong bài này chỉ chạy hoàn toàn cục bộ trong tiến trình Node.js trên máy của bạn với dữ liệu giả lập LabFlow trong bộ nhớ (<code>node:sqlite</code>). Tuyệt đối không chĩa script quét ma trận phân quyền, công cụ fuzz hay Burp Autorize vào cổng thông tin trường, máy chủ staging của công ty hay bất kỳ hệ thống đang chạy nào khi chưa có văn bản cho phép rõ ràng.</div>

<h3>Vì sao phân quyền rất dễ hỏng lại — và bài toán Ma trận Vai trò × Endpoint</h3>
<p>Hãy tưởng tượng bạn đi nghiệm thu hệ thống khoá từ của một toà ký túc xá FPT hay toà văn phòng sau đợt sửa chữa. Nếu bạn chỉ cầm duy nhất chiếc thẻ tổng của quản lý toà nhà, đi quẹt từng cửa, thấy cửa nào cũng mở trơn tru rồi ghi vào sổ <em>"Tất cả các cửa đều đạt!"</em>, thực chất bạn mới chứng minh được điều gì? Bạn mới kiểm tra <strong>happy path</strong> (luồng thành công — người có quyền mở được cửa). Bạn chưa hề thử lấy thẻ trắng của khách vãng lai, thẻ sinh viên tầng khác, hay thẻ của nhân viên cũ vừa bị khoá quyền hôm qua để lay thử từng tay nắm cửa — và bạn bỏ sót hoàn toàn cánh cửa phụ mà đội thợ mới trổ thêm hôm thứ Ba tuần trước.</p>

<p>Điểm mù y hệt như vậy xảy ra ở gần như mọi đồ án nhóm sinh viên (như SWP391) lẫn các nhóm backend mới đi làm OJT. Tuần 3, bạn cẩn thận gắn middleware <code>requirePermission('room:delete')</code> lên tuyến <code>DELETE /api/admin/rooms/:id</code> và viết bài test: đăng nhập bằng tài khoản <code>admin_huy</code>, gọi <code>DELETE</code>, kiểm tra trả về HTTP <code>200</code>. Sang tuần 7, một bạn trong nhóm dọn lại tệp <code>routes/rooms.ts</code> để thêm chức năng xoá hàng loạt và vô tình đặt tuyến đó lên <em>trước</em> dòng <code>app.use(requireAdmin)</code>. Bạn ấy chạy lại toàn bộ bộ test: bài test đăng nhập <code>admin_huy</code> vẫn nhận <code>200</code> ngon lành. <strong>Test xanh 100% — và một lỗ hổng BFLA toang hoác được gộp (merge) thẳng vào nhánh <code>main</code>.</strong> Hiện tượng lỗi cũ đã vá nhưng bị mở lại sau khi sửa code được gọi là <strong>regression</strong> (hồi quy).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chỉ test luồng thành công</span><span class="lz-d">Nhóm chỉ viết test bằng token Admin hoặc chủ bản ghi rồi kiểm mã <code>200</code>. Không có ca test phủ định (negative test case) nào thử gọi bằng người lạ hay khách.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Refactor hoặc thêm tuyến mới</span><span class="lz-d">Vài tuần sau, ai đó đảo thứ tự middleware, viết lại câu truy vấn, hoặc thêm tuyến <code>/export</code> mới mà quên gắn chốt kiểm quyền.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">CI vẫn báo xanh 100%</span><span class="lz-d">Vì Admin/chủ sở hữu vẫn nhận <code>200</code>, còn công cụ đo độ phủ dòng lệnh không thể phát hiện một câu <code>if</code> <em>bị thiếu</em>, nên CI duyệt cho gộp Pull Request.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lỗ hổng hồi quy lên production</span><span class="lz-d">Lỗi IDOR, BFLA hay Mass Assignment tưởng đã vá xong âm thầm quay lại cho tới khi công cụ quét, pentester hoặc kẻ xấu phát hiện.</span></div>
</div>

<p><strong>Nếu đồng đội hỏi: "Nhóm mình đã viết đủ unit test (kiểm thử đơn vị) cho hàm phụ trợ <code>canApproveBooking(user, booking)</code> rồi, sao còn phải chạy ma trận qua tầng HTTP làm gì?"</strong> Viết unit test cho một hàm tính quyền chỉ giống như thử ổ khoá khi nó đang nằm trên mặt bàn gỗ: bạn biết công thức logic bên trong ổ khoá đúng, nhưng bạn <em>chưa hề</em> chứng minh ổ khoá đó đã được bắt vít lên cánh cửa! Một API vẫn có thể thủng nếu controller quên gọi <code>canApproveBooking</code>, gắn middleware sai thứ tự, đọc nhầm <code>req.body.userId</code> thay vì <code>req.user.id</code>, hoặc dính Mass Assignment cho phép tự sửa <code>user.role</code>. Bạn cần một <strong>Ma trận phân quyền</strong> (Authorisation Matrix) chạy xuyên qua đường ống xử lý request thật: mọi <strong>Endpoint (hàng)</strong> giao với mọi <strong>Hồ sơ người gọi thử — Persona (cột)</strong>.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-4-test-quyen-a1.webp" alt="Ma trận phân quyền đối chiếu từng endpoint API theo hàng với từng vai trò người gọi theo cột, đánh dấu rõ ô được phép, ô bị khoá và chuông báo đỏ khi một tuyến bị mở nhầm sau khi sửa code."></p>
<p><em>Hình trên:</em> ma trận phân quyền biến toàn bộ luật truy cập thành một bản hợp đồng hai chiều rõ ràng thay vì vài ca test rời rạc. Mỗi hàng là một endpoint API, mỗi cột là một danh tính người gọi (khách chưa đăng nhập, chủ bản ghi, sinh viên khác, giảng viên, admin, tài khoản đã thu hồi quyền); chỉ cần một ô đáng lẽ khoá lại bật xanh, hệ thống lập tức báo động chặn gộp code.</p>

<p>Trước khi gõ một dòng code test nào, hãy viết rõ bản hợp đồng quyền hạn của ứng dụng ra thành bảng. Hãy để ý một chi tiết cực kỳ quan trọng: ta không chỉ liệt kê tên vai trò (<code>student</code>, <code>lecturer</code>, <code>admin</code>) — mà tách riêng <code>student</code> thành <strong><code>student_owner</code></strong> (sinh viên An, chủ của lịch đặt phòng <code>#101</code>) và <strong><code>student_other</code></strong> (sinh viên Bình, cùng là sinh viên nhưng không phải chủ), đồng thời thêm cột <strong><code>anon</code></strong> (khách chưa đăng nhập, không gửi token) và cột <strong><code>revoked_admin</code></strong> (cựu admin đã bị tăng <code>role_version</code> trong CSDL). Chỉ với 6 cột gọn gàng đó, bạn phủ cùng lúc <strong>Xác thực (AuthN)</strong>, <strong>IDOR / BOLA</strong>, <strong>RBAC / BFLA</strong> và <strong>Thu hồi token cũ</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Endpoint</th>
      <th><code>anon</code> (khách)</th>
      <th><code>student_owner</code> (An — chủ)</th>
      <th><code>student_other</code> (Bình — khác)</th>
      <th><code>lecturer_se</code> (Cô Lan — GV SE)</th>
      <th><code>admin</code> (Huy)</th>
      <th><code>revoked_admin</code> (đã thu hồi)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>GET /api/health</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
    </tr>
    <tr>
      <td><code>GET /api/bookings/:id</code></td>
      <td><code>401</code></td>
      <td><code>200</code> (có PIN)</td>
      <td><code>404</code> (không PIN)</td>
      <td><code>200</code> (ẩn PIN)</td>
      <td><code>200</code> (có PIN)</td>
      <td><code>401</code></td>
    </tr>
    <tr>
      <td><code>POST /api/bookings/:id/approve</code></td>
      <td><code>401</code></td>
      <td><code>403</code></td>
      <td><code>403</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>401</code></td>
    </tr>
    <tr>
      <td><code>DELETE /api/admin/rooms/:id</code></td>
      <td><code>401</code></td>
      <td><code>403</code></td>
      <td><code>403</code></td>
      <td><code>403</code></td>
      <td><code>200</code></td>
      <td><code>401</code></td>
    </tr>
    <tr>
      <td><code>PATCH /api/me</code> (<code>bio</code> hợp lệ)</td>
      <td><code>401</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>200</code></td>
      <td><code>401</code></td>
    </tr>
    <tr>
      <td><code>POST /api/admin/reports/export</code></td>
      <td><code>401</code></td>
      <td><code>403</code></td>
      <td><code>403</code></td>
      <td><code>403</code></td>
      <td><code>200</code></td>
      <td><code>401</code></td>
    </tr>
  </tbody>
</table>

<p><em>Ghi chú phạm vi bảng:</em> bảng trên phủ các phương thức HTTP chính thức được khai báo cho từng tuyến; việc thử bắn phương thức lạ (<code>HEAD</code>, <code>PUT</code>, <code>PATCH</code>, <code>OPTIONS</code> hoặc ghi đè method) vào tuyến nhạy cảm để chặn trò vượt chốt theo method sẽ được kiểm ở mục biến thể nâng cao bên dưới.</p>

<h3>Thấy tận mắt trên máy bạn: khi test "happy path" xanh rực nhưng ma trận bắt sống 4 lỗ hổng</h3>
<p>Hãy chứng minh tận mắt ngay trên máy bạn mà không cần cài thêm bất kỳ gói npm nào, chỉ dùng Node.js và mô-đun có sẵn <code>node:sqlite</code> (từ Node.js ≥ 22.13 dùng trực tiếp không cần cờ, in cảnh báo <code>ExperimentalWarning</code> là bình thường; Node 22.5–22.12 cần thêm cờ <code>--experimental-sqlite</code>). Ta dựng một bản API LabFlow trong bộ nhớ sau một đợt refactor vô tình làm hồi quy đúng 4 lỗi của Chương 3: <strong>IDOR</strong> ở <code>GET /api/bookings/:id</code>, <strong>BFLA</strong> ở <code>DELETE /api/admin/rooms/:id</code>, <strong>Mass Assignment</strong> ở <code>PATCH /api/me</code>, và một <strong>tuyến mới bỏ ngỏ</strong> <code>POST /api/admin/reports/export</code>. Hãy xem phần 1 chạy test happy path thông thường ra sao, rồi đối chiếu ngay với phần 2 chạy các phép thử phủ định của ma trận trên đúng app đó:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-3-4-test-quyen/01-happy-path-bo-lot-lo-hong.mjs</span>
<span class="tok-comment">// Chay: node chay/sec-3-4-test-quyen/01-happy-path-bo-lot-lo-hong.mjs</span>
import { DatabaseSync } from 'node:sqlite';

function createBrokenLabFlowApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, bio TEXT);' +
    'CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT);' +
    'CREATE TABLE bookings (id INTEGER PRIMARY KEY, room_id INTEGER, owner_id INTEGER, door_pin TEXT);'
  );

  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(1, 'an', 'student', 'SV K19');
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(2, 'binh', 'student', 'SV K19');
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?)').run(3, 'admin_huy', 'admin', 'Quan tri');

  db.prepare('INSERT INTO rooms VALUES (?, ?)').run(1, 'Lab-B301');
  db.prepare('INSERT INTO rooms VALUES (?, ?)').run(2, 'Lab-B305');

  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?)').run(101, 1, 1, 'PIN-8841');

  const sessions = {
    'Bearer token-an': 1,
    'Bearer token-binh': 2,
    'Bearer token-admin': 3,
  };

  function handle(req) {
    const uid = sessions[req.headers?.authorization || ''];
    const user = uid ? db.prepare('SELECT id, username, role, bio FROM users WHERE id = ?').get(uid) : null;

    <span class="tok-comment">// 1. GET /api/bookings/:id — LOI IDOR: quen kiem tra owner_id sau khi refactor</span>
    const mBooking = req.path.match(/^&#92;/api&#92;/bookings&#92;/(&#92;d+)$/);
    if (req.method === 'GET' &amp;&amp; mBooking) {
      if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const row = db.prepare('SELECT id, room_id, owner_id, door_pin FROM bookings WHERE id = ?').get(Number(mBooking[1]));
      if (!row) return { status: 404, body: { error: 'NOT_FOUND' } };
      return { status: 200, body: row };
    }

    <span class="tok-comment">// 2. DELETE /api/admin/rooms/:id — LOI BFLA: chi kiem dang nhap, quen kiem role=admin</span>
    const mRoom = req.path.match(/^&#92;/api&#92;/admin&#92;/rooms&#92;/(&#92;d+)$/);
    if (req.method === 'DELETE' &amp;&amp; mRoom) {
      if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      db.prepare('DELETE FROM rooms WHERE id = ?').run(Number(mRoom[1]));
      return { status: 200, body: { deletedRoomId: Number(mRoom[1]), by: user.username } };
    }

    <span class="tok-comment">// 3. PATCH /api/me — LOI MASS ASSIGNMENT: cap nhat thang moi cot gui len (ke ca role)</span>
    if (req.method === 'PATCH' &amp;&amp; req.path === '/api/me') {
      if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const body = req.body || {};
      const newBio = body.bio ?? user.bio;
      const newRole = body.role ?? user.role;
      db.prepare('UPDATE users SET bio = ?, role = ? WHERE id = ?').run(newBio, newRole, user.id);
      const updated = db.prepare('SELECT id, username, role, bio FROM users WHERE id = ?').get(user.id);
      return { status: 200, body: updated };
    }

    <span class="tok-comment">// 4. POST /api/admin/reports/export — LOI ROUTE MOI QUEN BAO VE (ca khach an danh goi duoc)</span>
    if (req.method === 'POST' &amp;&amp; req.path === '/api/admin/reports/export') {
      const allUsers = db.prepare('SELECT id, username, role FROM users').all();
      return { status: 200, body: { exportedCount: allUsers.length, users: allUsers } };
    }

    return { status: 404, body: { error: 'NOT_FOUND' } };
  }

  return { db, handle };
}

console.log('=== PHAN 1: TEST HAPPY PATH THONG THUONG ===');
const app1 = createBrokenLabFlowApp();
const happyCases = [
  ['An doc lich cua chinh minh', { method: 'GET', path: '/api/bookings/101', headers: { authorization: 'Bearer token-an' } }, 200],
  ['Admin xoa phong Lab-B301', { method: 'DELETE', path: '/api/admin/rooms/1', headers: { authorization: 'Bearer token-admin' } }, 200],
  ['An sua bio cua chinh minh', { method: 'PATCH', path: '/api/me', headers: { authorization: 'Bearer token-an' }, body: { bio: 'SV K19 FPTU' } }, 200],
  ['Admin xuat bao cao nguoi dung', { method: 'POST', path: '/api/admin/reports/export', headers: { authorization: 'Bearer token-admin' } }, 200],
];
let happyPass = 0;
for (const [label, req, expected] of happyCases) {
  const res = app1.handle(req);
  const ok = res.status === expected;
  if (ok) happyPass++;
  console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{label} -&gt; HTTP &#36;{res.status}&#96;);
}
console.log(&#96;Ket qua Happy Path: &#36;{happyPass}/&#36;{happyCases.length} XANH (team tuong an toan va merge PR!)&#96;);

console.log('&#92;n=== PHAN 2: CHAY MA TRAN PHAN QUYEN (NEGATIVE CASES) ===');
const app2 = createBrokenLabFlowApp();
const matrixProbes = [
  {
    name: 'IDOR: Binh doc lich #101 cua An',
    req: { method: 'GET', path: '/api/bookings/101', headers: { authorization: 'Bearer token-binh' } },
    expectedStatus: 404,
    checkSideEffect: (res) =&gt; (res.body?.door_pin ? &#96;LO PIN CUA AN: &#36;{res.body.door_pin}&#96; : 'khong ro PIN'),
  },
  {
    name: 'BFLA: Sinh vien An xoa phong admin',
    req: { method: 'DELETE', path: '/api/admin/rooms/1', headers: { authorization: 'Bearer token-an' } },
    expectedStatus: 403,
    checkSideEffect: () =&gt; {
      const stillThere = app2.db.prepare('SELECT id FROM rooms WHERE id = 1').get();
      return stillThere ? 'phong con nguyen' : 'PHONG LAB-B301 DA BI XOA TRONG DB';
    },
  },
  {
    name: 'Mass Assignment: An gui role=admin vao PATCH /api/me',
    req: { method: 'PATCH', path: '/api/me', headers: { authorization: 'Bearer token-an' }, body: { bio: 'Hack', role: 'admin' } },
    expectedStatus: 400,
    checkSideEffect: () =&gt; {
      const row = app2.db.prepare('SELECT role FROM users WHERE id = 1').get();
      return row.role === 'student' ? 'role giu nguyen' : &#96;AN DA TU LEN QUYEN: role=&#36;{row.role}&#96;;
    },
  },
  {
    name: 'Route moi bo ngo: Khach an danh goi POST /api/admin/reports/export',
    req: { method: 'POST', path: '/api/admin/reports/export', headers: {} },
    expectedStatus: 401,
    checkSideEffect: (res) =&gt; &#96;ro &#36;{res.body?.exportedCount || 0} tai khoan&#96;,
  },
];

let matrixFail = 0;
for (const probe of matrixProbes) {
  const res = app2.handle(probe.req);
  const pass = res.status === probe.expectedStatus;
  if (!pass) matrixFail++;
  console.log(
    &#96;[&#36;{pass ? 'PASS' : 'FAIL'}] &#36;{probe.name} | ky vong=&#36;{probe.expectedStatus}, thuc te=&#36;{res.status} | hau qua: &#36;{probe.checkSideEffect(res)}&#96;
  );
}
console.log(&#96;Ma tran phan quyen bat song: &#36;{matrixFail}/&#36;{matrixProbes.length} lo hong -&gt; CHAN MERGE PR!&#96;);</code></pre>
<div class="out">=== PHAN 1: TEST HAPPY PATH THONG THUONG ===
[PASS] An doc lich cua chinh minh -&gt; HTTP 200
[PASS] Admin xoa phong Lab-B301 -&gt; HTTP 200
[PASS] An sua bio cua chinh minh -&gt; HTTP 200
[PASS] Admin xuat bao cao nguoi dung -&gt; HTTP 200
Ket qua Happy Path: 4/4 XANH (team tuong an toan va merge PR!)

=== PHAN 2: CHAY MA TRAN PHAN QUYEN (NEGATIVE CASES) ===
[FAIL] IDOR: Binh doc lich #101 cua An | ky vong=404, thuc te=200 | hau qua: LO PIN CUA AN: PIN-8841
[FAIL] BFLA: Sinh vien An xoa phong admin | ky vong=403, thuc te=200 | hau qua: PHONG LAB-B301 DA BI XOA TRONG DB
[FAIL] Mass Assignment: An gui role=admin vao PATCH /api/me | ky vong=400, thuc te=200 | hau qua: AN DA TU LEN QUYEN: role=admin
[FAIL] Route moi bo ngo: Khach an danh goi POST /api/admin/reports/export | ky vong=401, thuc te=200 | hau qua: ro 3 tai khoan
Ma tran phan quyen bat song: 4/4 lo hong -&gt; CHAN MERGE PR!</div>

<p>Đọc hai khối output cạnh nhau bạn sẽ thấy sự thật phũ phàng: cùng một đoạn mã hỏng nặng, test happy path vẫn chấm <strong>4/4 PASS</strong> — trong khi thực tế Bình vừa đọc trộm mã PIN phòng lab của An, An vừa xoá sạch phòng <code>Lab-B301</code>, tự thăng mình lên <code>admin</code>, còn khách không cần đăng nhập cũng tải được danh sách toàn bộ tài khoản. Chỉ khi chạy ma trận phép thử phủ định, cả 4 lỗ hổng mới lập tức lộ nguyên hình.</p>

<h3>Xây bộ test ma trận phân quyền chuẩn nghề với <code>node:test</code> (hướng dữ liệu + kiểm chứng tác dụng phụ CSDL)</h3>
<p>Nếu bạn tự chép-dán bằng tay 40 hàm <code>test(...)</code> rời rạc, chỉ sau hai tuần cả nhóm sẽ nản mà bỏ không cập nhật nữa. Cách làm chuẩn nghề là <strong>test hướng dữ liệu / theo bảng</strong> (data-driven / table-driven testing): khai báo các persona một lần, khai báo ma trận thành một mảng đối tượng gọn gàng, rồi để vòng lặp tự sinh ra một ca test con độc lập cho từng ô. Trước khi đọc mã Demo 2, hãy nắm nhanh 2 cú pháp JS/Node dùng trong đó:</p>
<ul>
  <li><strong><code>Object.entries(obj)</code> + <code>for (const [k, v] of ...)</code>:</strong> biến một đối tượng như <code>{ anon: ..., admin: ... }</code> thành mảng các cặp <code>[tên, giá trị]</code> để duyệt hết mọi vai trò trong một vòng lặp gọn gàng mà không phải gõ lặp.</li>
  <li><strong><code>t.test(tên, fn)</code> trong <code>node:test</code>:</strong> tạo một bài test con (subtest) có tên rõ ràng cho từng ô của ma trận (ví dụ <code>DELETE /api/admin/rooms/:id | student_owner -&gt; HTTP 403</code>). Khi một ô đỏ trong CI, log chỉ thẳng đích danh endpoint nào và vai trò nào vừa bị hỏng.</li>
</ul>

<div class="callout ok">
<p><strong>Đọc nhanh mã Demo 2 &amp; 3 (4 chi tiết kỹ thuật chính):</strong></p>
<ul>
  <li><strong><code>signToken</code> / <code>verifyToken</code> (HMAC, <code>base64url</code>, <code>timingSafeEqual</code>):</strong> tạo token gồm 2 phần <code>dữ_liệu.chữ_ký</code> — dữ liệu JSON được mã hoá sang dạng <code>base64url</code> an toàn trên URL, còn chữ ký tính bằng <strong>HMAC-SHA256</strong> để chống sửa trộm; khi xác minh phải so bằng <code>crypto.timingSafeEqual</code> (thời gian so sánh không đổi) để tránh rò thông tin qua độ lệch thời gian.</li>
  <li><strong><code>rv</code> trong token và <code>role_version</code> trong CSDL:</strong> đây là cơ chế thu hồi phiên tức thì đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a> — token mang số phiên bản quyền <code>rv</code> lúc đăng nhập; khi hạ quyền hoặc đổi mật khẩu, server tăng <code>role_version</code> trong CSDL nên token cũ có <code>claims.rv !== user.role_version</code> bị chặn ngay với <code>401 SESSION_REVOKED</code>.</li>
  <li><strong>Named group <code>(?&lt;id&gt;[^/]+)</code> trong biểu thức chính quy:</strong> biểu thức <code>pattern.replace(/:([a-zA-Z0-9_]+)/g, '(?&lt;&#36;1&gt;[^/]+)')</code> đổi tham số đường dẫn như <code>/api/bookings/:id</code> thành nhóm đặt tên <code>id</code> để trích thẳng <code>ctx.params.id</code> (tương tự cách Express lấy <code>req.params.id</code>).</li>
  <li><strong>Nhãn "RBAC + ABAC" ở tuyến duyệt lịch:</strong> <strong>RBAC</strong> kiểm vai trò có quyền <code>booking:approve</code> hay không, còn <strong>ABAC</strong> (kiểm quyền theo thuộc tính đã học ở Bài 3.2) so thêm thuộc tính khoa <code>user.department === row.department</code> để giảng viên chỉ duyệt được phòng thuộc đúng khoa mình.</li>
</ul>
</div>

<p>Một bộ ma trận đạt chuẩn đi làm không chỉ so mỗi mã HTTP, mà đứng trên <strong>4 lớp bảo chứng xếp chồng lên nhau</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cổng kiểm độ phủ tuyến (Route Coverage Gate)</span><span class="lz-v">Tự động đọc toàn bộ tuyến đã đăng ký trong app (<code>listRegisteredRoutes()</code>) và báo FAIL CI ngay lập tức nếu đồng đội thêm endpoint mới mà quên thêm dòng tương ứng vào <code>MATRIX</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Mã HTTP chính xác</span><span class="lz-v">Khẳng định đúng mã kỳ vọng (<code>401</code> cho chưa đăng nhập/đã thu hồi, <code>403</code> cho thiếu quyền, <code>404</code> cho bản ghi người khác cần giấu, <code>400</code> cho trường lạ) — tuyệt đối không viết lỏng <code>!== 200</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Độ sạch thân phản hồi (Response Body Hygiene)</span><span class="lz-v">Kiểm chứng phản hồi bị chặn hoặc bị giới hạn không rò dữ liệu nhạy cảm (ví dụ giảng viên hay người lạ không bao giờ thấy trường <code>door_pin</code>), và phiên bị thu hồi trả đúng mã lỗi <code>SESSION_REVOKED</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Khẳng định tác dụng phụ CSDL (DB Side-Effect Assertion)</span><span class="lz-v">Truy vấn thẳng SQLite/PostgreSQL ngay sau mỗi request bị chặn để chứng minh phòng lab chưa bị xoá, lịch đặt vẫn là <code>PENDING</code> và cột <code>users.role</code> vẫn nguyên là <code>student</code>.</span></div>
</div>

<p><strong>Vì sao ô <code>student_other</code> trên <code>GET /api/bookings/:id</code> trả <code>404</code>, còn các ô bị chặn khác lại trả <code>403</code>?</strong> Với bản ghi thuộc từng chủ sở hữu riêng (kiểm IDOR/BOLA như lịch đặt phòng hay hồ sơ cá nhân), nhiều nhóm trả <code>404 Not Found</code> cho người không phải chủ để không làm lộ sự tồn tại của <code>id</code> đó — trong khi với chức năng theo vai trò (như <code>DELETE /api/admin/rooms/:id</code> hay duyệt phòng), bản thân endpoint không cần giấu nên trả <code>403 Forbidden</code> để báo rõ thiếu quyền. Một số hệ thống (vì thế mục Peloton bên dưới ghi <code>403/404</code>) chọn trả <code>403</code> cho cả hai; điều quan trọng nhất là cả nhóm thống nhất <strong>một quy ước rõ ràng</strong> rồi khoá đúng mã đó vào bảng <code>MATRIX</code> để CI phát hiện mọi lần lệch chuẩn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>assert.notEqual(res.status, 200)</code> hoặc quên kiểm tra trạng thái CSDL sau request.</strong> Rất nhiều bạn mới viết <code>expect(res.status).not.toBe(200)</code> cho người không có quyền. Cách viết đó tạo ra một cái "xanh giả" cực kỳ nguy hiểm: nếu handler bị lỗi sập chương trình trả về <code>500 Internal Server Error</code> (ví dụ <code>TypeError: Cannot read properties of undefined</code>), biểu thức <code>500 !== 200</code> vẫn báo <strong>PASS</strong>! Tệ hơn nữa, ở một số handler lệnh xoá trong CSDL chạy <em>trước</em> dòng gây lỗi <code>500</code> — tức là dữ liệu đã bay màu dù HTTP không trả <code>200</code>. Tương tự, nếu <code>PATCH /api/me</code> chọn cách âm thầm cắt bỏ trường lạ rồi trả <code>200 OK</code> thay vì <code>400</code>, chỉ kiểm mã <code>200</code> chẳng chứng minh được gì — bạn bắt buộc phải đọc lại dòng đó trong CSDL để chắc chắn <code>role</code> không đổi. Luôn khẳng định <strong>đúng mã HTTP cụ thể</strong> kèm <strong>trạng thái CSDL</strong>.</p></div>

<p>Giờ hãy chạy Demo 2 bằng trình chạy test có sẵn của Node.js (<code>node --test</code> — không cần cài Jest hay Vitest). Chú ý rằng mỗi ô test con khởi tạo một thực thể <code>createLabFlowMatrixApp()</code> hoàn toàn sạch trong bộ nhớ, nên việc Admin xoá phòng số 1 ở ô này không bao giờ làm nhiễu kết quả của ô tiếp theo:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-3-4-test-quyen/02-ma-tran-phan-quyen-va-phu-route.mjs</span>
<span class="tok-comment">// Chay: node --test chay/sec-3-4-test-quyen/02-ma-tran-phan-quyen-va-phu-route.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const SECRET = 'labflow-matrix-test-secret';

export function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return &#96;&#36;{data}.&#36;{sig}&#96;;
}

function verifyToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
}

export function createLabFlowMatrixApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, department TEXT, role_version INTEGER, bio TEXT);' +
    'CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT, department TEXT, maintenance INTEGER);' +
    'CREATE TABLE bookings (id INTEGER PRIMARY KEY, room_id INTEGER, owner_id INTEGER, status TEXT, door_pin TEXT);'
  );

  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(1, 'an', 'student', 'SE', 1, 'SV K19');
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(2, 'binh', 'student', 'SE', 1, 'SV K19');
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(3, 'co_lan', 'lecturer', 'SE', 1, 'GV SE');
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(4, 'admin_huy', 'admin', 'ALL', 1, 'Admin');
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)').run(5, 'cuu_admin', 'student', 'SE', 2, 'Da ha quyen');

  db.prepare('INSERT INTO rooms VALUES (?, ?, ?, ?)').run(1, 'Lab-SE-301', 'SE', 0);
  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?, ?)').run(101, 1, 1, 'PENDING', 'PIN-8841');

  const ROLE_PERMS = {
    student: new Set(['profile:edit', 'booking:read', 'booking:create']),
    lecturer: new Set(['profile:edit', 'booking:read', 'booking:create', 'booking:approve']),
    admin: new Set(['profile:edit', 'booking:read', 'booking:create', 'booking:approve', 'room:delete', 'report:export']),
  };

  const routes = [];

  function register(method, pattern, policy, handler) {
    const regex = new RegExp('^' + pattern.replace(/:([a-zA-Z0-9_]+)/g, '(?&lt;&#36;1&gt;[^/]+)') + '$');
    routes.push({ key: &#96;&#36;{method} &#36;{pattern}&#96;, method, pattern, regex, policy, handler });
  }

  <span class="tok-comment">// 1. Cong khai: kiem tra suc khoe he thong</span>
  register('GET', '/api/health', { public: true }, () =&gt; ({ status: 200, body: { ok: true } }));

  <span class="tok-comment">// 2. BOLA/IDOR: doc lich dat phong (chu xem duoc PIN; giang vien xem khong PIN; nguoi khac 404)</span>
  register('GET', '/api/bookings/:id', { permission: 'booking:read' }, (ctx) =&gt; {
    const id = Number(ctx.params.id);
    if (!Number.isInteger(id) || id &lt;= 0) return { status: 400, body: { error: 'INVALID_ID' } };
    const row = db.prepare('SELECT id, room_id, owner_id, status, door_pin FROM bookings WHERE id = ?').get(id);
    if (!row) return { status: 404, body: { error: 'NOT_FOUND' } };
    if (ctx.user.role === 'admin' || row.owner_id === ctx.user.id) {
      return { status: 200, body: row };
    }
    if (ctx.user.role === 'lecturer') {
      return { status: 200, body: { id: row.id, room_id: row.room_id, owner_id: row.owner_id, status: row.status } };
    }
    return { status: 404, body: { error: 'NOT_FOUND' } };
  });

  <span class="tok-comment">// 3. RBAC + ABAC: duyet lich dat phong (chi giang vien cung khoa hoac admin)</span>
  register('POST', '/api/bookings/:id/approve', { permission: 'booking:approve' }, (ctx) =&gt; {
    const id = Number(ctx.params.id);
    const row = db.prepare(
      'SELECT b.id, r.department FROM bookings b JOIN rooms r ON r.id = b.room_id WHERE b.id = ?'
    ).get(id);
    if (!row) return { status: 404, body: { error: 'NOT_FOUND' } };
    if (ctx.user.role !== 'admin' &amp;&amp; ctx.user.department !== row.department) {
      return { status: 403, body: { error: 'DEPARTMENT_MISMATCH' } };
    }
    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('APPROVED', id);
    return { status: 200, body: { id, status: 'APPROVED', by: ctx.user.username } };
  });

  <span class="tok-comment">// 4. BFLA: xoa phong lab (chi admin)</span>
  register('DELETE', '/api/admin/rooms/:id', { permission: 'room:delete' }, (ctx) =&gt; {
    const id = Number(ctx.params.id);
    db.prepare('DELETE FROM rooms WHERE id = ?').run(id);
    return { status: 200, body: { deletedRoomId: id, by: ctx.user.username } };
  });

  <span class="tok-comment">// 5. Mass Assignment: cap nhat ho so ca nhan (chi cho phep duy nhat truong bio)</span>
  register('PATCH', '/api/me', { permission: 'profile:edit' }, (ctx) =&gt; {
    const body = ctx.req.body || {};
    const keys = Object.keys(body);
    const invalid = keys.filter((k) =&gt; k !== 'bio');
    if (invalid.length &gt; 0 || typeof body.bio !== 'string') {
      return { status: 400, body: { error: 'UNKNOWN_OR_INVALID_FIELDS', fields: invalid } };
    }
    db.prepare('UPDATE users SET bio = ? WHERE id = ?').run(body.bio.trim(), ctx.user.id);
    const updated = db.prepare('SELECT id, username, role, bio FROM users WHERE id = ?').get(ctx.user.id);
    return { status: 200, body: updated };
  });

  <span class="tok-comment">// 6. BFLA: xuat bao cao nguoi dung (chi admin)</span>
  register('POST', '/api/admin/reports/export', { permission: 'report:export' }, (ctx) =&gt; {
    const count = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
    return { status: 200, body: { exportedCount: count, by: ctx.user.username } };
  });

  function listRegisteredRoutes() {
    return routes.map((r) =&gt; r.key).sort();
  }

  function handle(req) {
    const normalizedPath = req.path.length &gt; 1 ? req.path.replace(/&#92;/+$/, '') : req.path;
    const match = routes.find((r) =&gt; r.method === req.method.toUpperCase() &amp;&amp; r.regex.test(normalizedPath));
    if (!match) return { status: 404, body: { error: 'NOT_FOUND' } };
    if (match.policy?.public === true) return match.handler({ user: null, params: {}, req });

    const auth = req.headers?.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const claims = verifyToken(token);
    if (!claims) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

    const user = db.prepare('SELECT id, username, role, department, role_version, bio FROM users WHERE id = ?').get(claims.sub);
    if (!user) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
    if (claims.rv !== user.role_version) return { status: 401, body: { error: 'SESSION_REVOKED' } };

    if (!match.policy || !match.policy.permission) return { status: 403, body: { error: 'FORBIDDEN' } };
    const perms = ROLE_PERMS[user.role] || new Set();
    if (!perms.has(match.policy.permission)) return { status: 403, body: { error: 'FORBIDDEN' } };

    const params = match.regex.exec(normalizedPath)?.groups || {};
    return match.handler({ user, params, req });
  }

  return { db, register, listRegisteredRoutes, handle };
}

<span class="tok-comment">// 6 vai tro / ngu canh goi API</span>
export const PERSONAS = {
  anon: {},
  student_owner: { authorization: &#96;Bearer &#36;{signToken({ sub: 1, rv: 1 })}&#96; },
  student_other: { authorization: &#96;Bearer &#36;{signToken({ sub: 2, rv: 1 })}&#96; },
  lecturer_se: { authorization: &#96;Bearer &#36;{signToken({ sub: 3, rv: 1 })}&#96; },
  admin: { authorization: &#96;Bearer &#36;{signToken({ sub: 4, rv: 1 })}&#96; },
  revoked_admin: { authorization: &#96;Bearer &#36;{signToken({ sub: 5, rv: 1 })}&#96; }, <span class="tok-comment">// DB dang la rv=2</span>
};

<span class="tok-comment">// Bang ma tran phan quyen trung tam: moi route bat buoc co mot dong o day</span>
export const MATRIX = [
  {
    routeKey: 'GET /api/health',
    req: { method: 'GET', path: '/api/health' },
    expect: { anon: 200, student_owner: 200, student_other: 200, lecturer_se: 200, admin: 200, revoked_admin: 200 },
  },
  {
    routeKey: 'GET /api/bookings/:id',
    req: { method: 'GET', path: '/api/bookings/101' },
    expect: { anon: 401, student_owner: 200, student_other: 404, lecturer_se: 200, admin: 200, revoked_admin: 401 },
    verifyResponse: (persona, res) =&gt; {
      if (persona === 'student_owner' || persona === 'admin') assert.equal(res.body.door_pin, 'PIN-8841');
      if (persona === 'lecturer_se') assert.equal(res.body.door_pin, undefined);
      if (persona === 'student_other') assert.equal(res.body.door_pin, undefined);
    },
  },
  {
    routeKey: 'POST /api/bookings/:id/approve',
    req: { method: 'POST', path: '/api/bookings/101/approve' },
    expect: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 200, admin: 200, revoked_admin: 401 },
    verifyDbOnDeny: (db) =&gt; {
      assert.equal(db.prepare('SELECT status FROM bookings WHERE id = 101').get().status, 'PENDING');
    },
  },
  {
    routeKey: 'DELETE /api/admin/rooms/:id',
    req: { method: 'DELETE', path: '/api/admin/rooms/1' },
    expect: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin: 200, revoked_admin: 401 },
    verifyDbOnDeny: (db) =&gt; {
      assert.ok(db.prepare('SELECT id FROM rooms WHERE id = 1').get(), 'Phong khong duoc phep bi xoa khi bi chan');
    },
  },
  {
    routeKey: 'PATCH /api/me',
    req: { method: 'PATCH', path: '/api/me', body: { bio: 'Cap nhat hop le' } },
    expect: { anon: 401, student_owner: 200, student_other: 200, lecturer_se: 200, admin: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'POST /api/admin/reports/export',
    req: { method: 'POST', path: '/api/admin/reports/export' },
    expect: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin: 200, revoked_admin: 401 },
  },
];

test('CONG PHU ROUTE: 100% route dang ky trong app phai nam trong MATRIX', () =&gt; {
  const app = createLabFlowMatrixApp();
  const registered = app.listRegisteredRoutes();
  const covered = MATRIX.map((row) =&gt; row.routeKey).sort();
  assert.deepEqual(covered, registered, 'Co route moi chua duoc khai bao trong ma tran phan quyen!');
});

test('MA TRAN PHAN QUYEN: 6 route x 6 vai tro (36 o) + kiem chung tac dung phu DB', async (t) =&gt; {
  for (const row of MATRIX) {
    for (const [persona, headers] of Object.entries(PERSONAS)) {
      const expectedStatus = row.expect[persona];
      await t.test(&#96;&#36;{row.routeKey} | &#36;{persona} -&gt; HTTP &#36;{expectedStatus}&#96;, () =&gt; {
        const app = createLabFlowMatrixApp();
        const res = app.handle({ ...row.req, headers });
        assert.equal(res.status, expectedStatus);
        if (persona === 'revoked_admin' &amp;&amp; expectedStatus === 401) {
          assert.equal(res.body.error, 'SESSION_REVOKED');
        }
        if (row.verifyResponse) row.verifyResponse(persona, res);
        if (expectedStatus &gt;= 400 &amp;&amp; row.verifyDbOnDeny) row.verifyDbOnDeny(app.db);
      });
    }
  }
});

test('MASS ASSIGNMENT GATE: gui kem role=admin vao PATCH /api/me bi chan 400 va role trong DB giu nguyen', () =&gt; {
  const app = createLabFlowMatrixApp();
  const res = app.handle({
    method: 'PATCH',
    path: '/api/me',
    headers: PERSONAS.student_owner,
    body: { bio: 'Hack', role: 'admin' },
  });
  assert.equal(res.status, 400);
  assert.equal(app.db.prepare('SELECT role FROM users WHERE id = 1').get().role, 'student');
});</code></pre>
<div class="out">✔ CONG PHU ROUTE: 100% route dang ky trong app phai nam trong MATRIX (3.464416ms)
▶ MA TRAN PHAN QUYEN: 6 route x 6 vai tro (36 o) + kiem chung tac dung phu DB
  ✔ GET /api/health | anon -&gt; HTTP 200 (0.416875ms)
  ✔ GET /api/health | student_owner -&gt; HTTP 200 (0.248375ms)
  ✔ GET /api/health | student_other -&gt; HTTP 200 (0.183125ms)
  ✔ GET /api/health | lecturer_se -&gt; HTTP 200 (0.188792ms)
  ✔ GET /api/health | admin -&gt; HTTP 200 (0.3325ms)
  ✔ GET /api/health | revoked_admin -&gt; HTTP 200 (0.307458ms)
  ✔ GET /api/bookings/:id | anon -&gt; HTTP 401 (0.36225ms)
  ✔ GET /api/bookings/:id | student_owner -&gt; HTTP 200 (0.407375ms)
  ✔ GET /api/bookings/:id | student_other -&gt; HTTP 404 (0.271625ms)
  ✔ GET /api/bookings/:id | lecturer_se -&gt; HTTP 200 (0.260875ms)
  ✔ GET /api/bookings/:id | admin -&gt; HTTP 200 (0.204666ms)
  ✔ GET /api/bookings/:id | revoked_admin -&gt; HTTP 401 (0.181042ms)
  ✔ POST /api/bookings/:id/approve | anon -&gt; HTTP 401 (0.196334ms)
  ✔ POST /api/bookings/:id/approve | student_owner -&gt; HTTP 403 (0.212208ms)
  ✔ POST /api/bookings/:id/approve | student_other -&gt; HTTP 403 (0.15575ms)
  ✔ POST /api/bookings/:id/approve | lecturer_se -&gt; HTTP 200 (0.275458ms)
  ✔ POST /api/bookings/:id/approve | admin -&gt; HTTP 200 (0.191208ms)
  ✔ POST /api/bookings/:id/approve | revoked_admin -&gt; HTTP 401 (0.163375ms)
  ✔ DELETE /api/admin/rooms/:id | anon -&gt; HTTP 401 (0.225667ms)
  ✔ DELETE /api/admin/rooms/:id | student_owner -&gt; HTTP 403 (0.182083ms)
  ✔ DELETE /api/admin/rooms/:id | student_other -&gt; HTTP 403 (0.164416ms)
  ✔ DELETE /api/admin/rooms/:id | lecturer_se -&gt; HTTP 403 (0.158292ms)
  ✔ DELETE /api/admin/rooms/:id | admin -&gt; HTTP 200 (0.183625ms)
  ✔ DELETE /api/admin/rooms/:id | revoked_admin -&gt; HTTP 401 (0.140375ms)
  ✔ PATCH /api/me | anon -&gt; HTTP 401 (0.274334ms)
  ✔ PATCH /api/me | student_owner -&gt; HTTP 200 (0.319375ms)
  ✔ PATCH /api/me | student_other -&gt; HTTP 200 (0.200834ms)
  ✔ PATCH /api/me | lecturer_se -&gt; HTTP 200 (0.168459ms)
  ✔ PATCH /api/me | admin -&gt; HTTP 200 (0.176167ms)
  ✔ PATCH /api/me | revoked_admin -&gt; HTTP 401 (0.161083ms)
  ✔ POST /api/admin/reports/export | anon -&gt; HTTP 401 (0.142541ms)
  ✔ POST /api/admin/reports/export | student_owner -&gt; HTTP 403 (0.200584ms)
  ✔ POST /api/admin/reports/export | student_other -&gt; HTTP 403 (0.13925ms)
  ✔ POST /api/admin/reports/export | lecturer_se -&gt; HTTP 403 (0.139459ms)
  ✔ POST /api/admin/reports/export | admin -&gt; HTTP 200 (0.178625ms)
  ✔ POST /api/admin/reports/export | revoked_admin -&gt; HTTP 401 (0.135166ms)
✔ MA TRAN PHAN QUYEN: 6 route x 6 vai tro (36 o) + kiem chung tac dung phu DB (10.315166ms)
✔ MASS ASSIGNMENT GATE: gui kem role=admin vao PATCH /api/me bi chan 400 va role trong DB giu nguyen (0.195375ms)
ℹ tests 39
ℹ suites 0
ℹ pass 39
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 102.274375</div>

<p>Toàn bộ 39 ca kiểm thử — bao gồm 36 ô ma trận, cổng kiểm độ phủ route và cổng chặn Mass Assignment — chạy xong trong khoảng <strong>100 mili-giây</strong>. Bộ test chạy nhanh thì đội mới chịu chạy ở mọi lần commit; bộ test chạy chậm thì sớm muộn cũng bị mọi người tắt bớt.</p>

<h3>Khi ma trận cơ bản chưa đủ: kiểm thử các biến thể khó mà CI hay bỏ lọt</h3>
<p>Khi đã có ma trận cơ bản chạy trên mọi Pull Request, vẫn còn năm kiểu lỗi phân quyền tinh vi dễ lọt qua một ma trận đơn giản — và đây cũng là những kịch bản phỏng vấn viên rất hay xoáy sâu:</p>
<ol>
  <li><strong>Trôi độ phủ tuyến mới (Route Coverage Drift — shadow route):</strong> Một đồng đội thêm tuyến <code>GET /api/admin/shadow-dump</code> trong PR mới nhưng không ghi vào bảng <code>MATRIX</code>. Vì tuyến đó chưa có mặt trong bảng, vòng lặp ma trận chẳng bao giờ gọi tới nó! Cách chặn dứt điểm là <strong>Cổng kiểm độ phủ tuyến</strong> (<code>findUncoveredRoutes</code>): tự đối chiếu danh sách route thật đang đăng ký trong app với <code>MATRIX</code>, chỉ cần thiếu một tuyến là đánh đỏ CI ngay.</li>
  <li><strong>Lệch chữ hoa/thường và dấu gạch chéo cuối (Path Casing &amp; Trailing Slash):</strong> Một số middleware kiểm đường dẫn theo kiểu so khớp chính xác phân biệt hoa/thường (<code>if (req.path === '/api/admin/panel')</code>), trong khi bộ định tuyến bên dưới lại khớp không phân biệt hoa/thường hoặc bỏ qua dấu <code>/</code> ở cuối (<code>/API/ADMIN/PANEL/</code>). Bộ test CI nên bắn thêm các biến thể viết hoa và thêm dấu gạch chéo cuối vào các tuyến nhạy cảm để chắc chắn lớp chuẩn hoá đường dẫn hoạt động đồng nhất.</li>
  <li><strong>Kiểm thử phân quyền có trạng thái (Stateful Authorisation Test — thu hồi giữa phiên):</strong> Ma trận tĩnh chỉ kiểm một tài khoản đã bị thu hồi sẵn từ đầu; còn thực tế cần chứng minh bước chuyển trạng thái trực tiếp: admin đang có token hợp lệ gọi <code>200 OK</code> → bị hạ quyền xuống <code>student</code> (hoặc đổi mật khẩu / bị chặn) → dùng lại <em>đúng token cũ đó</em> phải nhận ngay <code>401 SESSION_REVOKED</code>.</li>
  <li><strong>Đa tổ chức / khoa (Cross-Tenant) và Thao tác hàng loạt trộn ID (Bulk IDOR):</strong> Giảng viên khoa <code>AI</code> vẫn vượt qua lớp RBAC của quyền <code>booking:approve</code>, nên CI phải kiểm thêm ca giảng viên <code>AI</code> duyệt lịch phòng khoa <code>SE</code> bị chặn <code>403</code>. Tương tự, với API xoá hàng loạt <code>POST /api/bookings/bulk-delete</code>, hãy gửi mảng trộn lẫn <code>[101, 102]</code> (một ID của mình, một ID của bạn) để khẳng định máy chủ trả <code>403</code> và <em>không</em> xoá nửa vời dòng nào trong CSDL.</li>
  <li><strong>Giả mạo phương thức HTTP (HTTP Verb Tampering &amp; Method Override):</strong> Nhiều quy tắc phân quyền chỉ khoá đúng phương thức khai báo (ví dụ chặn <code>GET /api/admin/panel</code> hay <code>DELETE /api/admin/rooms/:id</code>), trong khi router hoặc middleware lại chấp nhận <code>HEAD</code>, <code>OPTIONS</code>, <code>PUT</code>, <code>PATCH</code> hoặc header ghi đè <code>X-HTTP-Method-Override</code> rồi chạy thẳng vào handler mà vượt qua chốt kiểm quyền. Bộ test CI cần bắn thêm các phương thức lạ (<code>HEAD</code>, <code>PUT</code>, <code>PATCH</code>, <code>OPTIONS</code>) cùng header <code>X-HTTP-Method-Override</code> vào tuyến nhạy cảm bằng persona thấp quyền và khẳng định nhận mã từ chối (<code>403</code>/<code>404</code>/<code>405</code>), tuyệt đối không bao giờ là <code>200</code>.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// chay/sec-3-4-test-quyen/03-bien-the-nang-cao-va-cong-phu-route.mjs</span>
<span class="tok-comment">// Chay: node --test chay/sec-3-4-test-quyen/03-bien-the-nang-cao-va-cong-phu-route.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const SECRET = 'labflow-edge-test-secret';

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return &#96;&#36;{data}.&#36;{sig}&#96;;
}

function verifyToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
}

function createAdvancedLabFlowApp() {
  const db = new DatabaseSync(':memory:');
  db.exec(
    'CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT, role TEXT, department TEXT, role_version INTEGER);' +
    'CREATE TABLE bookings (id INTEGER PRIMARY KEY, owner_id INTEGER, department TEXT, status TEXT);'
  );

  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?)').run(1, 'an', 'student', 'SE', 1);
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?)').run(2, 'binh', 'student', 'SE', 1);
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?)').run(3, 'thay_nam_ai', 'lecturer', 'AI', 1);
  db.prepare('INSERT INTO users VALUES (?, ?, ?, ?, ?)').run(4, 'admin_huy', 'admin', 'ALL', 1);

  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?)').run(101, 1, 'SE', 'PENDING');
  db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?)').run(102, 2, 'SE', 'PENDING');

  const ROLE_PERMS = {
    student: new Set(['booking:delete_own']),
    lecturer: new Set(['booking:approve']),
    admin: new Set(['booking:approve', 'booking:delete_own', 'admin:panel']),
  };

  const routes = [];

  function register(method, pattern, policy, handler) {
    const regex = new RegExp('^' + pattern.replace(/:([a-zA-Z0-9_]+)/g, '(?&lt;&#36;1&gt;[^/]+)') + '$', 'i');
    routes.push({ key: &#96;&#36;{method.toUpperCase()} &#36;{pattern}&#96;, method: method.toUpperCase(), pattern, regex, policy, handler });
  }

  register('GET', '/api/admin/panel', { permission: 'admin:panel' }, (ctx) =&gt; ({
    status: 200,
    body: { ok: true, admin: ctx.user.username },
  }));

  register('POST', '/api/bookings/:id/approve', { permission: 'booking:approve' }, (ctx) =&gt; {
    const id = Number(ctx.params.id);
    const row = db.prepare('SELECT id, department FROM bookings WHERE id = ?').get(id);
    if (!row) return { status: 404, body: { error: 'NOT_FOUND' } };
    if (ctx.user.role !== 'admin' &amp;&amp; ctx.user.department !== row.department) {
      return { status: 403, body: { error: 'CROSS_TENANT_FORBIDDEN' } };
    }
    db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run('APPROVED', id);
    return { status: 200, body: { id, status: 'APPROVED' } };
  });

  <span class="tok-comment">// Bulk delete: kiem quyen so huu TOAN BO mang truoc khi xoa (khong xoa mot phan)</span>
  register('POST', '/api/bookings/bulk-delete', { permission: 'booking:delete_own' }, (ctx) =&gt; {
    const ids = ctx.req.body?.ids;
    if (!Array.isArray(ids) || ids.length === 0 || !ids.every((x) =&gt; Number.isInteger(x) &amp;&amp; x &gt; 0)) {
      return { status: 400, body: { error: 'INVALID_IDS' } };
    }
    const placeholders = ids.map(() =&gt; '?').join(',');
    const rows = db.prepare(&#96;SELECT id, owner_id FROM bookings WHERE id IN (&#36;{placeholders})&#96;).all(...ids);
    const allOwned = rows.length === ids.length &amp;&amp; rows.every((r) =&gt; r.owner_id === ctx.user.id);
    if (!allOwned &amp;&amp; ctx.user.role !== 'admin') {
      return { status: 403, body: { error: 'BULK_OWNERSHIP_VIOLATION' } };
    }
    db.prepare(&#96;DELETE FROM bookings WHERE id IN (&#36;{placeholders})&#96;).run(...ids);
    return { status: 200, body: { deleted: ids } };
  });

  function handle(req) {
    const cleanPath = req.path.length &gt; 1 ? req.path.replace(/&#92;/+$/, '') : req.path;
    const method = req.method.toUpperCase();
    <span class="tok-comment">// Khong doc X-HTTP-Method-Override de tranh vuot chot quyen theo method</span>
    const match = routes.find((r) =&gt; r.method === method &amp;&amp; r.regex.test(cleanPath));
    if (!match) {
      const pathExists = routes.some((r) =&gt; r.regex.test(cleanPath));
      return pathExists
        ? { status: 405, body: { error: 'METHOD_NOT_ALLOWED' } }
        : { status: 404, body: { error: 'NOT_FOUND' } };
    }

    const auth = req.headers?.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const claims = verifyToken(token);
    if (!claims) return { status: 401, body: { error: 'UNAUTHENTICATED' } };

    const user = db.prepare('SELECT id, username, role, department, role_version FROM users WHERE id = ?').get(claims.sub);
    if (!user || claims.rv !== user.role_version) return { status: 401, body: { error: 'SESSION_REVOKED' } };

    const perms = ROLE_PERMS[user.role] || new Set();
    if (!match.policy?.permission || !perms.has(match.policy.permission)) {
      return { status: 403, body: { error: 'FORBIDDEN' } };
    }
    const params = match.regex.exec(cleanPath)?.groups || {};
    return match.handler({ user, params, req });
  }

  function demoteUser(id, newRole) {
    db.prepare('UPDATE users SET role = ?, role_version = role_version + 1 WHERE id = ?').run(newRole, id);
  }

  function findUncoveredRoutes(matrixRouteKeys) {
    const covered = new Set(matrixRouteKeys);
    return routes.map((r) =&gt; r.key).filter((k) =&gt; !covered.has(k));
  }

  return { db, register, handle, demoteUser, findUncoveredRoutes };
}

test('1. Phat hien route bi bo sot khi dong doi them endpoint moi ma quen cap nhat ma tran', () =&gt; {
  const app = createAdvancedLabFlowApp();
  const knownMatrixKeys = [
    'GET /api/admin/panel',
    'POST /api/bookings/:id/approve',
    'POST /api/bookings/bulk-delete',
  ];
  assert.deepEqual(app.findUncoveredRoutes(knownMatrixKeys), []);

  <span class="tok-comment">// Gia lap mot PR moi them route shadow ma khong ghi vao ma tran</span>
  app.register('GET', '/api/admin/shadow-dump', null, () =&gt; ({ status: 200, body: { leaked: true } }));
  const missing = app.findUncoveredRoutes(knownMatrixKeys);
  assert.deepEqual(missing, ['GET /api/admin/shadow-dump']);
});

test('2. Chu hoa/thuong va dau gach cheo cuoi (/API/ADMIN/PANEL/) khong vuot duoc chot quyen', () =&gt; {
  const app = createAdvancedLabFlowApp();
  const anHeader = { authorization: &#96;Bearer &#36;{signToken({ sub: 1, rv: 1 })}&#96; };
  for (const variant of ['/api/admin/panel', '/api/admin/panel/', '/API/ADMIN/PANEL', '/API/ADMIN/PANEL///']) {
    const res = app.handle({ method: 'GET', path: variant, headers: anHeader });
    assert.equal(res.status, 403, &#96;Bien the &#36;{variant} phai bi chan 403&#96;);
  }
});

test('3. Kiem thu chuyen trang thai: token admin hop le bi vo hieu hoa ngay sau khi ha quyen', () =&gt; {
  const app = createAdvancedLabFlowApp();
  const adminToken = { authorization: &#96;Bearer &#36;{signToken({ sub: 4, rv: 1 })}&#96; };

  <span class="tok-comment">// Truoc khi ha quyen: goi duoc 200</span>
  assert.equal(app.handle({ method: 'GET', path: '/api/admin/panel', headers: adminToken }).status, 200);

  <span class="tok-comment">// Admin bi ha quyen xuong student giua phien</span>
  app.demoteUser(4, 'student');

  <span class="tok-comment">// Dung lai chinh token cu: phai bi chan 401 SESSION_REVOKED ngay lap tuc</span>
  const after = app.handle({ method: 'GET', path: '/api/admin/panel', headers: adminToken });
  assert.equal(after.status, 401);
  assert.equal(after.body.error, 'SESSION_REVOKED');
});

test('4. Cross-tenant (GV khoa AI duyet phong khoa SE) &amp; Bulk IDOR tron mang [101, 102] deu bi chan', () =&gt; {
  const app = createAdvancedLabFlowApp();
  const gvAiHeader = { authorization: &#96;Bearer &#36;{signToken({ sub: 3, rv: 1 })}&#96; };
  const resCross = app.handle({ method: 'POST', path: '/api/bookings/101/approve', headers: gvAiHeader });
  assert.equal(resCross.status, 403);
  assert.equal(resCross.body.error, 'CROSS_TENANT_FORBIDDEN');
  assert.equal(app.db.prepare('SELECT status FROM bookings WHERE id = 101').get().status, 'PENDING');

  const anHeader = { authorization: &#96;Bearer &#36;{signToken({ sub: 1, rv: 1 })}&#96; };
  const resBulk = app.handle({
    method: 'POST',
    path: '/api/bookings/bulk-delete',
    headers: anHeader,
    body: { ids: [101, 102] },
  });
  assert.equal(resBulk.status, 403);
  <span class="tok-comment">// Ca hai ban ghi 101 va 102 phai con nguyen trong DB (khong bi xoa mot nua)</span>
  assert.equal(app.db.prepare('SELECT COUNT(*) AS c FROM bookings').get().c, 2);
});

test('5. Phuong thuc HTTP la (HEAD/PUT/PATCH/OPTIONS &amp; X-HTTP-Method-Override) vao tuyen admin bi chan 405', () =&gt; {
  const app = createAdvancedLabFlowApp();
  const anHeader = { authorization: &#96;Bearer &#36;{signToken({ sub: 1, rv: 1 })}&#96; };
  for (const method of ['HEAD', 'PUT', 'PATCH', 'OPTIONS']) {
    const res = app.handle({ method, path: '/api/admin/panel', headers: anHeader });
    assert.ok([403, 404, 405].includes(res.status), &#96;Method &#36;{method} phai bi chan 403/404/405&#96;);
    assert.equal(res.status, 405);
  }
  const overrideRes = app.handle({
    method: 'POST',
    path: '/api/admin/panel',
    headers: { ...anHeader, 'x-http-method-override': 'GET' },
  });
  assert.equal(overrideRes.status, 405);
});</code></pre>
<div class="out">✔ 1. Phat hien route bi bo sot khi dong doi them endpoint moi ma quen cap nhat ma tran (1.416417ms)
✔ 2. Chu hoa/thuong va dau gach cheo cuoi (/API/ADMIN/PANEL/) khong vuot duoc chot quyen (0.844875ms)
✔ 3. Kiem thu chuyen trang thai: token admin hop le bi vo hieu hoa ngay sau khi ha quyen (0.305ms)
✔ 4. Cross-tenant (GV khoa AI duyet phong khoa SE) &amp; Bulk IDOR tron mang [101, 102] deu bi chan (0.499208ms)
✔ 5. Phuong thuc HTTP la (HEAD/PUT/PATCH/OPTIONS &amp; X-HTTP-Method-Override) vao tuyen admin bi chan 405 (0.254917ms)
ℹ tests 5
ℹ suites 0
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 70.146834</div>

<h3>Gắn vào CI/CD (GitHub Actions), Express + Supertest (Node.js) và Bên Spring Boot (Java)</h3>
<p>Một bộ ma trận phân quyền chỉ nằm trên máy tính cá nhân của bạn sẽ không bảo vệ được ai khi đồng đội đẩy code lúc tối thứ Sáu. Sức mạnh thật sự chỉ phát huy khi bạn gắn nó vào <strong>CI/CD</strong> (tích hợp liên tục — chẳng hạn <strong>GitHub Actions</strong>) và bật nó làm <strong>Required Status Check</strong> (bước kiểm tra bắt buộc) trong <strong>Branch Protection Rules</strong> (luật bảo vệ nhánh). Mỗi khi có Pull Request mở ra hoặc thêm commit mới, GitHub tự dựng một container PostgreSQL tạm sạch tinh, chạy migration, đổ dữ liệu mẫu cố định (deterministic fixtures) cho các vai trò, rồi chạy toàn bộ ma trận kèm cổng kiểm độ phủ route. Chỉ cần <strong>một ô duy nhất</strong> báo đỏ, nút Merge sẽ bị khoá cứng.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-4-test-quyen-a2.webp" alt="Quy trình cổng bảo mật CI/CD: Pull Request đi vào bộ chạy test tự động với cơ sở dữ liệu tạm và ma trận phân quyền, khoá nút gộp nhánh nếu có một ô đỏ và chỉ mở khoá khi toàn bộ đều xanh."></p>
<p><em>Hình trên:</em> mọi Pull Request đều đi qua cổng kiểm tự động chạy trên một CSDL thử sạch. Một ô phân quyền sai hoặc một route chưa khai báo sẽ khoá đỏ cổng gộp; chỉ khi ma trận đạt 100% xanh thì nhánh chính mới được mở khoá.</p>

<p><strong>1. Tệp workflow GitHub Actions</strong> — đặt tại <code>.github/workflows/authz-matrix.yml</code> (đoạn minh hoạ không chạy trong bài; cùng cổng kiểm với Demo 2 và Demo 3 ở trên; đọc thêm chi tiết dựng pipeline ở khoá <a href="/courses/github-actions">GitHub Actions</a> và <a href="/courses/devsecops">DevSecOps</a>):</p>

<pre><code class="language-text"><span class="tok-comment"># .github/workflows/authz-matrix.yml (minh hoa — cung cong kiem voi Demo 2 &amp; 3)</span>
name: Authorization Matrix Gate

on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

jobs:
  authz-matrix:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_USER: test
          POSTGRES_PASSWORD: test_ci_password
          POSTGRES_DB: labflow_test
        ports:
          - 5432:5432
        options: &gt;-
          --health-cmd pg_isready
          --health-interval 5s
          --health-timeout 5s
          --health-retries 10

    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm

      - run: npm ci
      - name: Apply Prisma migrations on ephemeral test DB
        env:
          DATABASE_URL: postgresql://test:test_ci_password@localhost:5432/labflow_test
        run: npx prisma migrate deploy

      - name: Run Authorization Matrix &amp; Route Coverage Gate
        env:
          DATABASE_URL: postgresql://test:test_ci_password@localhost:5432/labflow_test
          JWT_SECRET: ci-ephemeral-test-secret-only
        run: npm run test:authz</code></pre>

<p><strong>2. Trong Express + TypeScript + Supertest + Prisma (Node.js)</strong> — khi đưa vào dự án Node.js thật, bạn giữ nguyên cấu trúc bảng <code>MATRIX</code> cùng đủ 6 persona từ Demo 2, chỉ thay hàm <code>app.handle(...)</code> bằng <code>supertest(app)</code> và dùng Prisma kiểm lại dòng trong PostgreSQL. Trong tệp phụ trợ <code>./fixtures/authzFixtures</code> của dự án, <code>seedAuthzFixtures()</code> đặt lại CSDL test với 6 tài khoản mẫu cố định (gồm <code>revoked_admin</code> có <code>role_version = 2</code>), còn <code>tokens</code> là đối tượng chứa sẵn chuỗi JWT đã ký cho từng persona (trong đó <code>tokens.revoked_admin</code> mang <code>rv = 1</code> đã cũ). (Đoạn này không chạy trong bài; cùng hành vi với Demo 2 ở trên):</p>

<pre><code class="language-javascript"><span class="tok-comment">// tests/authz.matrix.test.ts (minh hoa — cung hanh vi Demo 2 tren Express + Supertest + Prisma)</span>
import { describe, it, beforeEach, expect } from 'vitest';
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/prisma';
<span class="tok-comment">// seedAuthzFixtures(): nap lai du lieu mau; tokens: token JWT da ky san cho tung persona</span>
import { seedAuthzFixtures, tokens } from './fixtures/authzFixtures';

type Persona = 'anon' | 'student_owner' | 'student_other' | 'lecturer_se' | 'admin' | 'revoked_admin';

interface MatrixRow {
  method: 'get' | 'post' | 'patch' | 'delete';
  path: string;
  body?: Record&lt;string, unknown&gt;;
  expect: Record&lt;Persona, number&gt;;
}

const MATRIX: MatrixRow[] = [
  {
    method: 'get',
    path: '/api/bookings/101',
    expect: { anon: 401, student_owner: 200, student_other: 404, lecturer_se: 200, admin: 200, revoked_admin: 401 },
  },
  {
    method: 'delete',
    path: '/api/admin/rooms/1',
    expect: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin: 200, revoked_admin: 401 },
  },
  {
    method: 'patch',
    path: '/api/me',
    body: { bio: 'Cap nhat hop le' },
    expect: { anon: 401, student_owner: 200, student_other: 200, lecturer_se: 200, admin: 200, revoked_admin: 401 },
  },
];

describe('LabFlow Express Authorization Matrix', () =&gt; {
  beforeEach(async () =&gt; {
    await seedAuthzFixtures(); <span class="tok-comment">// dat lai du lieu mau sach truoc moi o test</span>
  });

  for (const row of MATRIX) {
    for (const [persona, expectedStatus] of Object.entries(row.expect) as [Persona, number][]) {
      it(&#96;&#36;{row.method.toUpperCase()} &#36;{row.path} | &#36;{persona} -&gt; &#36;{expectedStatus}&#96;, async () =&gt; {
        const req = request(app)[row.method](row.path);
        if (persona !== 'anon') req.set('Authorization', &#96;Bearer &#36;{tokens[persona]}&#96;);
        if (row.body) req.send(row.body);

        const res = await req;
        expect(res.status).toBe(expectedStatus);

        if (row.method === 'delete' &amp;&amp; expectedStatus &gt;= 400) {
          const room = await prisma.room.findUnique({ where: { id: 1 } });
          expect(room).not.toBeNull(); <span class="tok-comment">// kiem chung tac dung phu DB</span>
        }
      });
    }
  }
});</code></pre>

<p><strong>3. Bên Spring Boot (Java)</strong> — Spring Security trang bị sẵn công cụ test rất mạnh. Bạn chạy đúng ma trận Vai trò × Endpoint bằng hai annotation của JUnit 5 là <code>@ParameterizedTest</code> + <code>@MethodSource</code> (chạy cùng một hàm test lặp qua nhiều bộ tham số — tương đương vòng lặp <code>for</code> trên <code>MATRIX</code> bên JavaScript), và tiêm (inject) <code>RequestMappingHandlerMapping</code> để dựng <strong>Cổng kiểm độ phủ tuyến</strong> chỉ trong khoảng 10 dòng (đoạn này không chạy trong bài; cùng hành vi với Demo 2 và Demo 3 ở trên):</p>

<pre><code class="language-java"><span class="tok-comment">// AuthorizationMatrixTest.java (minh hoa — Spring Boot 3 + Spring Security 6 + JUnit 5)</span>
@SpringBootTest
@AutoConfigureMockMvc <span class="tok-comment">// KHONG bao gio dat addFilters = false — phai giu nguyen SecurityFilterChain that!</span>
class AuthorizationMatrixTest {

    @Autowired MockMvc mockMvc;
    @Autowired RoomRepository roomRepository;
    @Autowired RequestMappingHandlerMapping handlerMapping;

    static Stream&lt;Arguments&gt; matrixCells() {
        return Stream.of(
            <span class="tok-comment">// method, path, persona, authority, expectedStatus</span>
            <span class="tok-comment">// Luu y: anon -&gt; 401 can cau hinh AuthenticationEntryPoint (hoac httpBasic/oauth2ResourceServer)</span>
            Arguments.of("DELETE", "/api/admin/rooms/1", "anon", null, 401),
            Arguments.of("DELETE", "/api/admin/rooms/1", "an", "booking:create", 403),
            Arguments.of("DELETE", "/api/admin/rooms/1", "co_lan", "booking:approve", 403),
            Arguments.of("DELETE", "/api/admin/rooms/1", "admin_huy", "room:delete", 200)
        );
    }

    @ParameterizedTest(name = "{0} {1} | {2} -&gt; HTTP {4}")
    @MethodSource("matrixCells")
    @Transactional <span class="tok-comment">// tu dong rollback moi thay doi DB sau moi o test</span>
    void enforceRoleEndpointMatrix(
            String method, String path, String username, String authority, int expectedStatus) throws Exception {
        var req = MockMvcRequestBuilders.request(HttpMethod.valueOf(method), path);
        if (authority != null) {
            req.with(SecurityMockMvcRequestPostProcessors.user(username).authorities(new SimpleGrantedAuthority(authority)));
        }
        mockMvc.perform(req).andExpect(status().is(expectedStatus));

        if (expectedStatus &gt;= 400 &amp;&amp; "DELETE".equals(method)) {
            assertTrue(roomRepository.existsById(1L), "Phong phai con nguyen khi request bi chan");
        }
    }

    <span class="tok-comment">// Ban rut gon: chi so duong dan (path); ban san xuat can ghep them HTTP method</span>
    @Test
    void everyRegisteredApiEndpointMustBeInMatrix() {
        Set&lt;String&gt; registered = handlerMapping.getHandlerMethods().keySet().stream()
            .flatMap(info -&gt; info.getPatternValues().stream()
                .filter(p -&gt; p.startsWith("/api/")))
            .collect(Collectors.toSet());
        Set&lt;String&gt; covered = Set.of("/api/admin/rooms/{id}", "/api/bookings/{id}", "/api/health");
        assertTrue(covered.containsAll(registered), "Cac endpoint chua co trong ma tran: " + registered);
    }
}</code></pre>

<p><strong>Hai lưu ý thực tế khi áp dụng đoạn Spring Boot trên:</strong> (1) Ca kiểm <code>anon -&gt; 401</code> chỉ khớp khi <code>SecurityFilterChain</code> của bạn đã cấu hình một <code>AuthenticationEntryPoint</code> trả <code>401 Unauthorized</code> cho REST API (hoặc đang bật <code>httpBasic()</code> / <code>oauth2ResourceServer()</code>); với cấu hình mặc định của Spring Security, khách chưa đăng nhập có thể nhận <code>403</code> hoặc chuyển hướng <code>302</code> tới trang đăng nhập <code>/login</code>. (2) Hàm <code>everyRegisteredApiEndpointMustBeInMatrix()</code> ở trên là bản rút gọn chỉ so theo <em>đường dẫn</em> (<code>getPatternValues()</code>), chưa kèm HTTP method — trong dự án thật, hãy ghép thêm <code>info.getMethodsCondition().getMethods()</code> với đường dẫn (dạng <code>"DELETE /api/admin/rooms/{id}"</code> giống Demo 2) để không bỏ sót khi ai đó gắn thêm method mới trên cùng URL.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — giả lập (mock) bỏ qua middleware xác thực hoặc tắt chuỗi lọc Spring Security trong bài test phân quyền.</strong> Bên Express, nhiều bạn mock luôn hàm <code>authenticate</code> để gán thẳng một <code>req.user</code> giả; còn bên Spring Boot, có người chép <code>@AutoConfigureMockMvc(addFilters = false)</code> trên mạng về cho test khỏi báo lỗi <code>401</code>. Nếu bạn tắt chuỗi lọc xác thực thật, ma trận test sẽ bỏ lọt sạch lỗi đặt sai thứ tự middleware, lỗi xác minh chữ ký JWT hỏng, lỗi quên đối chiếu <code>role_version</code> với CSDL, và lỗi cấu hình nhầm <code>permitAll()</code>! Ngay cả khi dùng <code>SecurityMockMvcRequestPostProcessors.user(...)</code> bên Spring Boot cho các ô ma trận chạy nhanh, luôn giữ <code>addFilters = true</code> (mặc định) <strong>và</strong> duy trì thêm một nhóm test tích hợp gửi token ký thật đi qua CSDL test thật.</p></div>

<h3>Góc kẻ xấu, công cụ phát hiện tự động, sự cố thật và bài học từ dự án sinh viên</h3>
<p><strong>Kẻ xấu và kỹ sư bảo mật (AppSec) tự động hoá việc dò lỗi phân quyền trong lab như thế nào:</strong> Khi kiểm định một ứng dụng web, họ gần như không mở năm tab trình duyệt để bấm tay từng nút. Họ dùng các công cụ thực thi chính ý tưởng Ma trận Vai trò × Endpoint từ bên ngoài:</p>
<ul>
  <li><strong>Tiện ích Burp Suite Autorize / AuthMatrix:</strong> Người kiểm thử nạp sẵn cookie hoặc token của tài khoản quyền thấp và khách ẩn danh vào plugin, sau đó chỉ việc dùng trình duyệt bấm qua các chức năng như một <code>admin</code> bình thường. Với từng request gửi đi, Autorize tự động phát lại (replay) bằng tài khoản quyền thấp và không có token, rồi tô màu Đỏ cho mọi tuyến vượt rào thành công.</li>
  <li><strong>OWASP ZAP (tiện ích Access Control Testing):</strong> Chạy thu thập và kiểm tra tự động theo vai trò trên môi trường staging trong CI để phát hiện trang hoặc API mà nhóm người dùng sai vai trò vẫn chạm tới được (bạn sẽ tự tay chạy ZAP ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>).</li>
  <li><strong>Vì sao SAST không thể thay thế ma trận test của chính bạn:</strong> Công cụ quét mã tĩnh <strong>SAST</strong> (Static Application Security Testing — như Semgrep hay CodeQL) rất giỏi bắt lỗi nối chuỗi SQL hay <code>dangerouslySetInnerHTML</code> vì bản thân mẫu mã đó đã nhìn ra ngay là nguy hiểm. Ngược lại, máy quét tĩnh không thể biết luật nghiệp vụ của sản phẩm — ví dụ giảng viên khoa <code>SE</code> được duyệt phòng khoa <code>SE</code> nhưng cấm duyệt phòng khoa <code>AI</code>, hay sinh viên chỉ xem được mã PIN nếu <code>owner_id === user.id</code>. <strong>Bộ test ma trận phân quyền do chính bạn viết trong CI là công cụ tự động duy nhất hiểu đúng luật nghiệp vụ của ứng dụng.</strong></li>
</ul>

<p><strong>Những sự cố thật cho thấy vì sao kiểm thử phân quyền tự động không thể thiếu:</strong></p>
<ul>
  <li><strong>Atlassian Confluence Data Center &amp; Server (<code>CVE-2023-22515</code>, tháng 10/2023 — nguồn: NVD / Atlassian Security Advisory):</strong> Lỗ hổng Phân quyền hỏng nghiêm trọng cho phép kẻ tấn công từ xa chưa xác thực truy cập các endpoint cài đặt nội bộ để tạo tài khoản quản trị viên mới; CISA đã đưa vào danh mục lỗ hổng bị khai thác ngoài thực tế (KEV). <em>Bài học cho kiểm thử tự động:</em> một Cổng kiểm độ phủ tuyến liệt kê <em>toàn bộ</em> endpoint đang ánh xạ — kể cả tuyến khởi tạo, setup hay nội bộ — và bắt buộc <code>anon -&gt; 401/403/404</code> sẽ bắt ngay những cánh cửa "quên đóng sau khi cài đặt".</li>
  <li><strong>Next.js Middleware Authorization Bypass (<code>CVE-2025-29927</code>, tháng 3/2025 — nguồn: NVD / Next.js Security Advisory):</strong> Trên các phiên bản chưa vá, việc gửi kèm header nội bộ <code>x-middleware-subrequest</code> cho phép vượt qua hoàn toàn lớp <code>middleware.ts</code>. <em>Bài học cho kiểm thử tự động:</em> nếu bộ test chỉ thử header sạch hoặc chỉ trông chờ vào lớp middleware rìa mà không kiểm quyền ngay tại handler/service (và thử gửi header giả mạo), một lỗ hổng ở framework sẽ mở toang đồng loạt mọi tuyến API.</li>
  <li><strong>Peloton Member API (tháng 5/2021 — nguồn: Pen Test Partners / TechCrunch):</strong> Một tuyến API trả về thông tin hồ sơ người dùng — bao gồm cả những tài khoản đã đặt chế độ riêng tư — mà không yêu cầu xác thực. <em>Bài học cho kiểm thử tự động:</em> chỉ cần một ô trong ma trận CI khẳng định <code>GET /api/user/:id | anon -&gt; 401</code> và <code>other_user -&gt; 403/404</code> là bản vá sai đã bị chặn ngay trước ngày deploy.</li>
</ul>

<div class="note-ct"><strong>Bài học từ sổ lỗi của một dự án sinh viên thật (hai sự cố đầu được phát hiện khi dựng lab và rà soát mã, chưa ghi nhận khai thác ngoài thực tế):</strong>
<ul>
  <li><strong>Khoá chốt kiểm chủ sở hữu bằng bộ test tự động:</strong> Hai luồng tạo URL ký sẵn (presigned URL) từng ký nguyên <code>Content-Type</code> do client gửi lên, còn tuyến <code>/files/upload/presign-r2/complete</code> chỉ kiểm biểu thức chính quy <code>^video/…</code> mà quên kiểm xem key tệp có thuộc người gọi không — cho phép một tài khoản đưa key của người khác vào hàng chờ dọn của cron. Sau khi bổ sung kiểm tra chủ sở hữu (<code>keyBelongsToUser</code> trả <code>403 KEY_NOT_OWNED</code>) và hạ kiểu tệp nguy hiểm, nhóm khoá chặt hành vi bằng bộ test phân quyền tự động (<code>66/66</code> ca xanh) để lần sửa sau không làm rớt chốt kiểm.</li>
  <li><strong>Test thu hồi token trên CSDL thật sau lỗi quên so <code>roleVersion</code>:</strong> Khi đổi mật khẩu hoặc đổi vai trò, hệ thống đã tăng <code>roleVersion</code> trong PostgreSQL nhưng 4 chốt REST (kể cả middleware xác thực và tuyến <code>/auth/refresh</code>) lại quên đối chiếu <code>roleVersion</code> trong JWT với CSDL. Sau khi gắn hàm kiểm tra dùng chung <code>phienConHieuLuc</code> (trả <code>401 SESSION_REVOKED</code>), nhóm viết ngay bộ test chạy trên CSDL thật (<code>auth.thuHoiPhien.db.test.ts</code> và <code>phienDangNhap.test.ts</code>) chứng minh token cũ chết hẳn ngay sau khi đổi mật khẩu hay vai trò.</li>
  <li><strong>Test có trạng thái cho kịch bản chặn giữa phiên:</strong> Trong tính năng nhắn tin thời gian thực, danh sách người nhận chốt sẵn từ lúc mở kết nối (<code>socket.data</code>) bị cũ nên vẫn phát sự kiện "đã offline" tới người đã bị chặn giữa phiên. Song song với việc lọc lại ngay lúc ngắt kết nối, nhóm bổ sung bài test tự động (<code>presencePrivacy.test.ts</code>) phủ đúng chuỗi chuyển trạng thái <em>kết nối → chặn giữa phiên → ngắt kết nối</em>.</li>
</ul>
</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">3.1 IDOR / BOLA</a> · <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">3.2 RBAC / BFLA</a> · <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">3.3 Mass Assignment</a></div><div class="lz-nsub">Vá tận gốc quyền theo từng bản ghi, phân quyền chức năng mặc định từ chối và danh sách trường cho phép trên backend.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">3.4 Tự động test phân quyền (bài này)</div><div class="lz-nsub">Đóng gói mọi quy tắc của 3.1–3.3 thành Ma trận Vai trò × Endpoint + Cổng kiểm độ phủ tuyến + Kiểm chứng CSDL trong CI.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-3-5-lab">3.5 🧪 Lab chương 3 + 🛠 Mốc dự án 3</a></div><div class="lz-nsub">Áp dụng trọn bộ kiến thức Chương 3 và bàn giao bộ test ma trận phân quyền chạy CI cho dự án xuyên suốt của bạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiến thức liên quan: <a href="/courses/testing">Testing</a> · <a href="/courses/github-actions">GitHub Actions</a> · <a href="/courses/devsecops">DevSecOps</a> · <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a></div><div class="lz-nsub">Mở rộng từ ma trận phân quyền sang kim tự tháp kiểm thử đầy đủ, pipeline CI/CD và bộ test hồi quy cho mọi nhóm lỗ hổng.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<p>Khi bạn vào kỳ thực tập OJT tại FPT Software hay làm ở một đội sản phẩm backend, kiểm thử phân quyền tự động được gắn chặt vào quy trình Git hằng ngày:</p>
<ul>
  <li><strong>Tiêu chí hoàn thành PR (Definition of Done):</strong> Mọi Pull Request thêm mới hoặc chỉnh sửa endpoint API bắt buộc phải cập nhật bảng ma trận phân quyền với đủ cả ca <em>được phép</em> lẫn ca <em>bị từ chối</em>. Nếu lập trình viên quên, Cổng kiểm độ phủ tuyến sẽ tự đánh đỏ CI trước cả khi reviewer mở PR ra đọc.</li>
  <li><strong>Bảo vệ nhánh (Branch Protection) với bước kiểm bắt buộc:</strong> Job <code>authz-matrix</code> được đánh dấu Required Status Check trên nhánh <code>main</code> và <code>release</code>. Không ai có thể bấm nút "Merge" khi dù chỉ một ô phân quyền đang báo đỏ.</li>
  <li><strong>Tách test nhanh trên PR và quét sâu ban đêm:</strong> Bộ ma trận phân quyền trong repo phải chạy cực nhanh (tính bằng giây, không phải hàng chục phút) nhờ bộ dữ liệu mẫu cố định tối giản và đặt lại trạng thái bằng rollback giao dịch (transaction rollback) giữa các ca test. Các công cụ quét động bên ngoài như OWASP ZAP (<strong>DAST</strong> — Dynamic Application Security Testing) được hẹn giờ chạy ban đêm trên môi trường staging để không làm chậm nhịp code ban ngày.</li>
  <li><strong>Vá lỗi bảo mật theo nguyên tắc "viết test đỏ trước" (Regression-first bugfix):</strong> Khi QA, pentester hay buổi rà soát mã báo một lỗi phân quyền, bước 1 luôn là viết ca test tái hiện đúng lỗ hổng để thấy nó báo ĐỎ; bước 2 mới vá backend cho tới khi test chuyển XANH — bảo đảm lỗi đó không bao giờ có cửa quay lại (thực hành xuyên suốt ở <a href="/courses/web-security/learn?lessonSlug=sec-11-3-test">Bài 11.3</a>).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Khía cạnh</th>
      <th>Cách làm CHƯA ĐỦ mà nhiều người tưởng đủ</th>
      <th>Cách làm ĐÚNG trong thực tế</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Phạm vi kiểm thử</strong></td>
      <td>Chỉ test luồng thành công (happy path) bằng token <code>admin</code> hoặc chủ bản ghi.</td>
      <td>Test đầy đủ <strong>Ma trận Vai trò × Endpoint × Quyền sở hữu</strong> (cả ca được phép lẫn ca bị chặn).</td>
    </tr>
    <tr>
      <td><strong>Điều kiện khẳng định</strong></td>
      <td>Chỉ kiểm <code>res.status !== 200</code> mà không kiểm body hay CSDL.</td>
      <td>Kiểm chính xác mã HTTP (<code>401</code> / <code>403</code> / <code>404</code> / <code>400</code>), body không rò và CSDL không bị đổi.</td>
    </tr>
    <tr>
      <td><strong>Endpoint mới thêm</strong></td>
      <td>Trông chờ lập trình viên tự nhớ viết thêm test mỗi khi tạo tuyến mới.</td>
      <td>Gắn <strong>Cổng kiểm độ phủ tuyến</strong> tự liệt kê route đang đăng ký và đánh đỏ CI nếu thiếu trong ma trận.</td>
    </tr>
    <tr>
      <td><strong>Middleware &amp; chuỗi lọc</strong></td>
      <td>Mock bỏ qua <code>authenticate</code> hoặc đặt <code>addFilters = false</code> trong MockMvc.</td>
      <td>Giữ nguyên chuỗi filter thật, xác minh token thật và kiểm trên CSDL test thật.</td>
    </tr>
    <tr>
      <td><strong>Kỷ luật chạy test</strong></td>
      <td>Thỉnh thoảng chạy tay trên máy cá nhân trước ngày nộp bài hoặc release.</td>
      <td>Chạy tự động trên mọi Pull Request trong GitHub Actions kèm Branch Protection chặn merge.</td>
    </tr>
    <tr>
      <td><strong>Đổi quyền giữa phiên</strong></td>
      <td>Chỉ test các tài khoản tĩnh tạo một lần lúc seed dữ liệu.</td>
      <td>Bổ sung <strong>test có trạng thái (stateful)</strong> cho tình huống hạ quyền, đổi mật khẩu và chặn người dùng giữa phiên.</td>
    </tr>
  </tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Backend bên anh đã có unit test đạt độ phủ dòng lệnh (line coverage) cao rồi. Sao vẫn phải viết riêng bộ test ma trận phân quyền?"</strong><br>
  <em>Cách trả lời ngắn:</em> Độ phủ dòng lệnh chỉ đo những dòng code <em>có tồn tại</em>. Lỗ hổng phân quyền thường xảy ra do <em>thiếu</em> một middleware hoặc <em>thiếu</em> điều kiện <code>WHERE owner_id = ?</code> — nếu chỉ chạy test happy path bằng tài khoản admin thì mọi dòng trong handler vẫn được chạy qua và báo xanh. Chỉ có bộ test ma trận Vai trò × Endpoint chạy xuyên đường ống HTTP thật mới chứng minh người không có quyền thực sự bị chặn.</li>
  <li><strong>"Khi viết test kiểm tra sinh viên không xoá được phòng lab, ngoài mã HTTP <code>403</code> ra em cần kiểm thêm những gì?"</strong><br>
  <em>Cách trả lời ngắn:</em> Cần kiểm ba thứ: (1) đúng mã <code>403</code> cụ thể chứ không viết lỏng <code>!== 200</code> (để tránh xanh giả khi server sập <code>500</code>), (2) kiểm thân phản hồi không làm rò thông tin nội bộ hay stack trace, và (3) truy vấn thẳng CSDL để khẳng định bản ghi phòng lab vẫn còn nguyên vẹn.</li>
  <li><strong>"6 tháng sau có một bạn thực tập mới thêm API <code>POST /api/admin/billing/export</code> mà quên viết test phân quyền. Em làm cách nào ngăn chuyện đó một cách tự động?"</strong><br>
  <em>Cách trả lời ngắn:</em> Kết hợp hai chốt chắn: thứ nhất là thiết kế bộ định tuyến <strong>mặc định từ chối (deny-by-default)</strong> như Bài 3.2 để route chưa cấu hình quyền tự bị chặn; thứ hai là thêm <strong>Cổng kiểm độ phủ tuyến (Route Coverage Gate)</strong> trong CI tự động trích toàn bộ route từ Express hoặc <code>RequestMappingHandlerMapping</code> bên Spring Boot và đánh trượt build nếu có route nào chưa xuất hiện trong bảng ma trận phân quyền.</li>
  <li><strong>"Giữa SAST (Semgrep/CodeQL), DAST (OWASP ZAP) và bộ test ma trận phân quyền tự viết trong CI, công cụ nào bắt IDOR/BFLA hiệu quả nhất và vì sao?"</strong><br>
  <em>Cách trả lời ngắn:</em> Bộ test ma trận phân quyền tự viết trong CI bắt IDOR và BFLA hiệu quả nhất, vì máy quét tự động không thể biết luật nghiệp vụ riêng của ứng dụng (ví dụ giảng viên khoa SE chỉ được duyệt phòng khoa SE, hay ẩn trường <code>door_pin</code> với người không phải chủ). Em dùng ma trận trong CI làm chốt chặn chính trên mọi PR, kết hợp SAST/DAST làm các lớp lưới bổ sung.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Tạo thư mục <code>authz-matrix-lab</code> trên máy bạn, chép ba tệp <code>01-happy-path-bo-lot-lo-hong.mjs</code>, <code>02-ma-tran-phan-quyen-va-phu-route.mjs</code> và <code>03-bien-the-nang-cao-va-cong-phu-route.mjs</code> từ <code>chay/sec-3-4-test-quyen/</code>. Chạy Demo 1 bằng <code>node</code> và chạy Demo 2, Demo 3 bằng <code>node --test</code> để quan sát tận mắt toàn bộ kết quả.</li>
  <li>Mở tệp <code>02-ma-tran-phan-quyen-va-phu-route.mjs</code>. Bên trong hàm <code>createLabFlowMatrixApp()</code>, thêm quyền <code>'room:maintenance'</code> vào <code>ROLE_PERMS.admin</code> và gọi <code>register('PATCH', '/api/rooms/:id/maintenance', { permission: 'room:maintenance' }, ...)</code> để cập nhật <code>rooms SET maintenance = 1 WHERE id = ?</code> rồi trả <code>{ status: 200, body: { roomId: id, maintenance: 1 } }</code>.</li>
  <li><strong>Khoan vội sửa bảng <code>MATRIX</code>.</strong> Chạy ngay lệnh <code>node --test 02-ma-tran-phan-quyen-va-phu-route.mjs</code> và quan sát bài test <code>CONG PHU ROUTE</code> lập tức báo đỏ, chỉ đích danh tuyến <code>PATCH /api/rooms/:id/maintenance</code> chưa có trong ma trận.</li>
  <li>Giờ thêm một dòng mới cho <code>PATCH /api/rooms/:id/maintenance</code> vào mảng <code>MATRIX</code> với <code>req: { method: 'PATCH', path: '/api/rooms/1/maintenance' }</code>, <code>expect: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin: 200, revoked_admin: 401 }</code>, kèm hàm <code>verifyDbOnDeny</code> khẳng định cột <code>maintenance === 0</code> trong bảng <code>rooms</code>.</li>
  <li>Chạy lại <code>node --test 02-ma-tran-phan-quyen-va-phu-route.mjs</code> để xác nhận toàn bộ các ô mới đều xanh.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn tận mắt thấy Cổng kiểm độ phủ tuyến báo đỏ sau bước 3, và sau bước 5 lệnh <code>node --test 02-ma-tran-phan-quyen-va-phu-route.mjs</code> in ra <code>tests 45</code>, <code>pass 45</code>, <code>fail 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Authorisation Matrix (Ma trận phân quyền)</span><span class="v">Bảng kiểm thử hai chiều đối chiếu từng endpoint API với từng hồ sơ người gọi (khách, chủ bản ghi, người lạ, giảng viên, admin, tài khoản đã thu hồi) kèm kết quả kỳ vọng chính xác.</span></div>
  <div class="kv"><span class="k">Access-Control Regression (Hồi quy phân quyền)</span><span class="v">Lỗ hổng phân quyền từng được vá xong nhưng âm thầm mở lại sau một lần refactor, đảo middleware hay thêm tính năng mới.</span></div>
  <div class="kv"><span class="k">Happy Path vs. Negative Test (Luồng thành công vs. Ca test phủ định)</span><span class="v">Happy path kiểm người có quyền chạy trót lọt (<code>200</code>); negative test cố tình vi phạm để chứng minh hệ thống từ chối đúng (<code>401</code>/<code>403</code>/<code>404</code>/<code>400</code>).</span></div>
  <div class="kv"><span class="k">Route Coverage Gate (Cổng kiểm độ phủ tuyến)</span><span class="v">Bài kiểm tra tự động trong CI đối chiếu toàn bộ tuyến API đang đăng ký trong app với ma trận test và đánh đỏ build nếu có tuyến mới bị bỏ sót.</span></div>
  <div class="kv"><span class="k">DB Side-Effect Assertion (Khẳng định tác dụng phụ CSDL)</span><span class="v">Truy vấn thẳng cơ sở dữ liệu ngay sau một request bị chặn hoặc giả mạo để chứng minh dữ liệu thật chưa hề bị xoá, sửa hay nâng quyền.</span></div>
  <div class="kv"><span class="k">Stateful Authorisation Test (Kiểm thử phân quyền có trạng thái)</span><span class="v">Bài test nhiều bước xác minh khi quyền thay đổi giữa phiên (hạ quyền, đổi mật khẩu, chặn người dùng) thì token hoặc cache cũ mất hiệu lực ngay lập tức.</span></div>
  <div class="kv"><span class="k">Required Status Check / CI Gate (Bước kiểm bắt buộc trong CI)</span><span class="v">Thiết lập bảo vệ nhánh trên GitHub buộc bộ test tự động — gồm ma trận phân quyền — phải đạt 100% xanh mới cho phép gộp Pull Request.</span></div>
  <div class="kv"><span class="k">Persona &amp; Deterministic Fixtures (Hồ sơ người gọi &amp; Dữ liệu mẫu cố định)</span><span class="v">Tập tài khoản và bản ghi mẫu đại diện cho từng vai trò/quyền sở hữu, được đặt lại sạch trước mỗi ca test để kết quả luôn ổn định.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bộ test chỉ chạy happy path bằng tài khoản Admin hoặc chủ bản ghi vẫn xanh 100% ngay cả khi refactor làm hồi quy IDOR, BFLA, Mass Assignment hay bỏ ngỏ tuyến mới — nên kiểm thử phủ định tự động là bắt buộc cho <strong>A01:2025 Broken Access Control</strong>.</li>
  <li>Biến luật phân quyền thành <strong>Ma trận Vai trò × Endpoint × Quyền sở hữu</strong> hướng dữ liệu, gồm đủ khách ẩn danh (<code>anon</code>), chủ bản ghi, người dùng khác cùng vai trò, vai trò cao hơn và tài khoản đã bị thu hồi phiên.</li>
  <li>Luôn khẳng định <strong>đúng mã HTTP cụ thể</strong> (<code>401</code> vs <code>403</code> vs <code>404</code> vs <code>400</code>), độ sạch của thân phản hồi và <strong>trạng thái CSDL sau request</strong> — không bao giờ dùng phép kiểm lỏng <code>status !== 200</code>.</li>
  <li>Kết hợp ma trận với <strong>Cổng kiểm độ phủ tuyến</strong> (trích danh sách route từ Express hoặc <code>RequestMappingHandlerMapping</code> bên Spring Boot) để mọi endpoint mới thêm đều phải có dòng kiểm thử tương ứng.</li>
  <li>Phủ thêm các biến thể thực chiến trong CI: hoa/thường và dấu gạch chéo cuối đường dẫn, phương thức HTTP lạ (<code>HEAD</code>/<code>PUT</code>/<code>PATCH</code>/<code>OPTIONS</code> &amp; <code>X-HTTP-Method-Override</code>), thu hồi token giữa phiên, cô lập đa khoa/tổ chức và thao tác hàng loạt trộn ID — luôn bật đầy đủ chuỗi lọc xác thực thật.</li>
  <li>Gắn bộ ma trận vào <strong>GitHub Actions</strong> làm <strong>Required Status Check</strong> trên nhánh được bảo vệ để không một PR nào làm yếu dù chỉ một ô phân quyền có thể lọt vào <code>main</code>.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A01 Broken Access Control</span><span class="lc-sub">Tài liệu chính thức OWASP giải thích vì sao Phân quyền hỏng vẫn đứng số 1 và vai trò then chốt của kiểm thử tự động.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Authorization Cheat Sheet</span><span class="lc-sub">Cẩm nang kỹ thuật về kiểm quyền mặc định từ chối, tập trung hoá chính sách và tự động kiểm thử phân quyền.</span></span>
</a>
<a class="link-card" href="https://owasp.org/API-Security/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP API Security Top 10</span><span class="lc-sub">Tài liệu chuẩn về API1 (BOLA), API3 (BOPLA / Mass Assignment) và API5 (BFLA) — đúng ba nhóm lỗ hổng mà ma trận CI của bạn khoá lại.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Spring Security — Hỗ trợ kiểm thử</span><span class="lc-sub">Hướng dẫn chuẩn về kiểm thử chuỗi lọc Spring Security với MockMvc, SecurityMockMvcRequestPostProcessors và JUnit 5.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy</span><span class="lc-sub">Phòng lab trình duyệt miễn phí giúp luyện phát hiện và kiểm chứng lỗ hổng phân quyền an toàn.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-5-lab">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 3.5 — 🧪 Lab chương 3 + 🛠 Mốc dự án 3</span><span class="lc-sub">Tổng hợp vá IDOR, RBAC, Mass Assignment và hoàn thiện bộ test ma trận phân quyền chạy CI cho dự án của bạn.</span></span>
</a>
<a class="link-card" href="/courses/testing">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Testing</span><span class="lc-sub">Học sâu hơn về kiểm thử đơn vị, kiểm thử tích hợp, quản lý dữ liệu mẫu và Supertest/Vitest cho backend Node.js.</span></span>
</a>
<a class="link-card" href="/courses/github-actions">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: GitHub Actions</span><span class="lc-sub">Thiết lập pipeline CI nhanh với service container PostgreSQL, cache npm và luật bảo vệ nhánh bắt buộc.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.5 — 🧪 Lab 3: Broken Access Control & Authz Matrix + 🛠 Milestone 3|||3.5 — 🧪 Lab 3: Phân quyền hỏng & Ma trận Test + 🛠 Mốc dự án 3",
      slug: "sec-3-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Thực hành tổng hợp phá, vá và viết bộ test ma trận phân quyền cho 4 nhóm lỗ hổng Chương 3 (IDOR/BOLA, RBAC/BFLA & thu hồi phiên, Mass Assignment/BOPLA, Ma trận Vai trò × Endpoint & cổng phủ tuyến) và hoàn thành Mốc dự án 3.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.5 · Lab &amp; Project Milestone 3</span>
<h2>Break, harden, and matrix-test a 4-layer Broken Access Control API — then build your project's Access Control Fortress</h2>
<p class="lead">Across <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a> through <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Lesson 3.4</a>, you tackled record-level IDOR/BOLA, role-based access control (RBAC/BFLA) with immediate token revocation, Mass Assignment (BOPLA), and automated Role &times; Endpoint authorisation matrices one piece at a time. On a real backend API, those four surfaces collide on the exact same endpoints. In this lab, you will run a deliberately vulnerable local Node.js mini-API (<strong>LabFlow Portal API</strong>), reproduce all four access-control chains on your own machine, patch every root cause, grade your fixes against a 10-point automated test suite (including a 54-cell authorisation matrix and a route coverage gate), and ship <strong>Project Milestone 3</strong> on the course-long topic you chose in <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a>.</p>

<div class="callout warn"><strong>Ethical boundary &amp; OWASP scope:</strong> every exploit and regression test in this lab runs strictly inside an isolated local Node.js process and an in-memory SQLite database on your own machine — never against live websites or anything outside <code>127.0.0.1</code>, per <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a>. This lab integrates <strong>A01:2025 Broken Access Control</strong> (also <strong>A01:2021</strong>, the #1 risk on the OWASP Top 10) together with <strong>OWASP API Security Top 10</strong> categories <strong>API1:2023 BOLA</strong> (<code>CWE-639</code>), <strong>API3:2023 BOPLA</strong> (<code>CWE-915</code>), and <strong>API5:2023 BFLA</strong> (<code>CWE-285</code> / <code>CWE-862</code>).</div>

<h3>Scenario &amp; sprint ticket: hardening LabFlow Portal API before multi-campus rollout</h3>
<p>Picture a realistic university capstone (SWP391) or OJT internship sprint: your team built <strong>LabFlow Portal API</strong>, a multi-campus lab room booking backend used by two partner campuses (tenant <code>t1</code> and tenant <code>t2</code>). Students book rooms and upload lab reports, department lecturers review bookings in their own department, and campus admins inspect audit logs and export user lists. All happy-path tests passed 3/3 in CI, and the React UI neatly hides every admin button from student accounts.</p>
<p>Before go-live, a senior backend reviewer opens a release-blocking security ticket. Think of LabFlow like a university lab building with four security doors — all four currently left unlatched at once:</p>
<ol>
  <li><strong>The locker room door (IDOR / BOLA — Lesson 3.1):</strong> a valid student ID opens any locker number you ask for. Changing <code>101</code> to <code>102</code> leaks another student's room PIN, passing <code>ids: [102]</code> deletes their booking, claiming <code>storageKey: 'u2/report-102.pdf'</code> hijacks their file key, and even campus <code>t1</code>'s admin can read campus <code>t2</code>'s records (Cross-Tenant IDOR).</li>
  <li><strong>The server room door (RBAC / BFLA &amp; Stale Token — Lesson 3.2):</strong> the UI hides the Admin tab, but the backend trusts a client-supplied <code>x-user-role: admin</code> header, leaves a new secondary route (<code>POST /api/admin/export-csv</code>) wide open without a policy (default-allow), and ignores <code>role_version</code> so a demoted ex-admin's old token still opens <code>/api/admin/audit-logs</code>.</li>
  <li><strong>The registration slip (Mass Assignment / BOPLA — Lesson 3.3):</strong> when a student updates their profile or booking, the server merges the raw request body into the existing record object (<code>merged</code>) and writes sensitive columns (<code>role</code>, <code>quota_hours</code>, <code>status</code>, <code>owner_id</code>) via SQL parameters — letting a student self-promote to <code>role: "admin"</code>, bump <code>quota_hours</code> to <code>999</code>, self-approve a booking, or reassign <code>owner_id</code> (alongside a simulated unsafe <code>deepMerge</code> that pollutes <code>Object.prototype</code> via <code>__proto__</code>, a separate <code>CWE-1321</code> flaw) — while <code>GET /api/me</code> dumps <code>password_hash</code> and <code>internal_note</code> back to the browser.</li>
  <li><strong>The handover inspection checklist (Authorisation Matrix — Lesson 3.4):</strong> CI only checks happy paths, so adding a new route without a policy or accidentally breaking an ownership filter still turns the build green.</li>
</ol>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-5-lab-a1.webp" alt="Illustration of a four-layer Broken Access Control defence pipeline: token and role-version verification, deny-by-default RBAC permission turnstile, allowlist DTO input and output filter, and record-level ownership plus automated matrix verification."></p>
<p><em>Above:</em> the four sequential access-control checkpoints you will build into LabFlow Portal API — cryptographic token plus live <code>role_version</code> verification, a deny-by-default RBAC permission gate, strict allowlist DTO input/output filtering, and atomic record/tenant scoping verified by an automated Role &times; Endpoint matrix.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Object &amp; tenant ownership — IDOR / BOLA (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>)</div><div class="lz-nsub"><code>GET /api/bookings/:id</code>, <code>POST /api/bookings/bulk-delete</code>, and <code>POST /api/uploads/complete</code> skip <code>owner_id</code>/<code>tenant_id</code> checks and key prefix checks, exposing cross-user PINs, cross-tenant records, and foreign file keys.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Roles, deny-by-default &amp; revocation — RBAC / BFLA (<a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a>)</div><div class="lz-nsub"><code>verifyTokenWeak</code> ignores <code>role_version</code>; routes trust <code>x-user-role</code> headers; secondary route <code>POST /api/admin/export-csv</code> forgets role checks entirely instead of failing closed.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Input allowlist &amp; response projection — Mass Assignment / BOPLA (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>)</div><div class="lz-nsub"><code>PATCH /api/me</code> and <code>PATCH /api/bookings/:id</code> merge raw request bodies into the current record object and write sensitive columns (<code>role</code>, <code>quota_hours</code>, <code>status</code>, <code>owner_id</code>) — plus a simulated unsafe <code>deepMerge</code> handling <code>__proto__</code> — while <code>GET /api/me</code> returns raw database columns (<code>password_hash</code>, <code>internal_note</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Automated CI guardrails — Matrix &amp; Route Coverage Gate (<a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Lesson 3.4</a>)</div><div class="lz-nsub">Happy-path checks pass 3/3 while 11 critical bugs stay open. You will lock every endpoint with a 9-route &times; 6-persona matrix (54 checks), DB side-effect assertions, path/method hardening, and a route coverage gate.</div></div></div>
</div>

<h3>Numbered lab requirements</h3>
<p>Complete these six requirements in order on your local machine (Node.js 22.13+ runs <code>node:sqlite</code> without extra flags, printing a harmless <code>ExperimentalWarning</code>; Node 22.5–22.12 requires <code>--experimental-sqlite</code>). Just like Lessons 3.1–3.4, the scripts invoke the HTTP router pipeline directly in-process over an in-memory SQLite database so everything runs identically on macOS, Linux, and Windows with zero npm installs and zero port conflicts.</p>
<ol>
  <li><strong>Reproduce all four access-control failures locally:</strong> run <code>chay/sec-3-5-lab/01-starter-lo-hong.mjs</code> and observe all four sections: (1) student <code>an</code> reads <code>binh</code>'s PIN <code>8842</code>, claims <code>u2/report-102.pdf</code>, deletes booking <code>102</code>, and <code>admin_huy</code> (<code>t1</code>) reads tenant <code>t2</code>'s booking <code>201</code>; (2) <code>an</code> spoofs <code>x-user-role: admin</code>, calls unguarded <code>/api/admin/export-csv</code>, and demoted <code>ex_admin</code> still calls <code>/api/admin/audit-logs</code> with an old token; (3) <code>an</code> escalates to <code>admin</code>, bumps <code>quota_hours</code> to <code>999</code>, pollutes <code>Object.prototype.isAdmin</code>, self-approves booking <code>101</code>, and reads <code>password_hash</code>; (4) happy-path checks still print <code>3/3 GREEN</code>.</li>
  <li><strong>Lock down object, tenant, bulk, and storage-key ownership (Lesson 3.1):</strong> verify every <code>:id</code> is a positive safe integer (<code>400 INVALID_ID</code> otherwise); scope student reads/updates atomically in SQL with <code>WHERE id = ? AND owner_id = ? AND tenant_id = ?</code> returning a consistent <code>404 NOT_FOUND</code> (preventing an Existence Oracle); allow lecturers to read same-department, same-tenant bookings with <code>pin_code: null</code>; scope admins strictly to their own <code>tenant_id</code>; wrap <code>POST /api/bookings/bulk-delete</code> in a SQLite transaction (<code>BEGIN … COMMIT/ROLLBACK</code>) so mixing even one foreign ID deletes <strong>zero</strong> rows and returns <code>403 BULK_OWNERSHIP_DENIED</code>; and enforce <code>keyBelongsToUser(storageKey, userId)</code> on <code>POST /api/uploads/complete</code> (<code>403 KEY_NOT_OWNED</code>).</li>
  <li><strong>Build permission-based RBAC, Deny-by-Default, and live <code>role_version</code> + <code>exp</code> verification (Lesson 3.2):</strong> never read <code>x-user-role</code> or <code>x-user-id</code>; verify HMAC-SHA256 signatures with <code>crypto.timingSafeEqual</code>; include an <code>exp</code> timestamp (default 15 minutes; allow an optional <code>{ ttlSeconds }</code> parameter on <code>issueToken</code> for testing) and reject expired tokens with <code>401 TOKEN_EXPIRED</code>; query the live user row from SQLite on every request and compare <code>user.role_version !== claims.rv</code> (<code>401 SESSION_REVOKED</code>); run AuthN <em>first</em> (<code>401</code> before <code>403</code>); look up each registered route in <code>ROUTE_POLICIES</code> and deny any unconfigured route (such as <code>GET /api/admin/shadow-debug</code>) with a generic <code>403 FORBIDDEN</code> — even for admins — while recording <code>[INTERNAL] POLICY_MISSING</code> in internal logs; and check permissions via frozen <code>ROLE_PERMISSIONS</code> sets.</li>
  <li><strong>Enforce strict Allowlist DTOs, Prototype Pollution blocking, and Response Projection (Lesson 3.3):</strong> implement <code>parseWithAllowlist(rawBody, allowedSpec)</code> using <code>Object.hasOwn</code> and <code>Object.create(null)</code>, rejecting forbidden keys (<code>__proto__</code>, <code>constructor</code>, <code>prototype</code>) and any extra field (<code>role</code>, <code>quota_hours</code>, <code>status</code>, <code>owner_id</code>) with <code>400 UNKNOWN_FIELDS</code>; and map every user response through <code>toPublicUser(row)</code> so <code>password_hash</code> and <code>internal_note</code> never leave the server.</li>
  <li><strong>Harden routing edge cases and declare the full Role &times; Endpoint matrix (Lesson 3.4):</strong> normalize request paths (lowercase + strip trailing slashes and query strings), ignore <code>X-HTTP-Method-Override</code>, return <code>405 METHOD_NOT_ALLOWED</code> when a path exists for a different HTTP method, and export <code>AUTHZ_MATRIX</code> covering all 9 registered routes across all 6 personas (<code>anon</code>, <code>student_owner</code>, <code>student_other</code>, <code>lecturer_se</code>, <code>admin_t1</code>, <code>revoked_admin</code> = 54 exact status assertions).</li>
  <li><strong>Export the required API and pass the 10-point automated rubric:</strong> create <code>chay/sec-3-5-lab/my-fix.mjs</code> from the starter skeleton below exporting <code>ROLE_PERMISSIONS</code>, <code>ROUTE_POLICIES</code>, <code>AUTHZ_MATRIX</code>, <code>parseWithAllowlist</code>, <code>toPublicUser</code>, <code>keyBelongsToUser</code>, and <code>createHardenedLabFlowApp</code>. Then change line 13 of <code>03-bo-test-cham-diem.mjs</code> to import from <code>'./my-fix.mjs'</code>, run <code>node --test --test-reporter=spec chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</code>, and achieve <strong>10/10 passing tests</strong>.</li>
</ol>

<p><strong>Starter skeleton for <code>chay/sec-3-5-lab/my-fix.mjs</code></strong> (shows the exact 7 exports and return contracts verified by <code>03-bo-test-cham-diem.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-3-5-lab/my-fix.mjs — implement each export and run 03-bo-test-cham-diem.mjs</span>
export const ROLE_PERMISSIONS = Object.freeze({ student: new Set(), lecturer: new Set(), admin: new Set() });
export const ROUTE_POLICIES = Object.freeze({});
export const AUTHZ_MATRIX = Object.freeze([]);
<span class="tok-comment">// Returns: { ok: true, dto } OR { ok: false, status: 400, error: 'UNKNOWN_FIELDS' | 'INVALID_BODY' | 'INVALID_FIELD_VALUE', fields?, field? }</span>
export function parseWithAllowlist(rawBody, allowedSpec) { throw new Error('TODO'); }
<span class="tok-comment">// Returns: { id, username, displayName, role, department, tenantId, quotaHours } (never password_hash / internal_note)</span>
export function toPublicUser(row) { throw new Error('TODO'); }
<span class="tok-comment">// Returns: boolean — true only for "u&lt;userId&gt;/&lt;safe-file&gt;.pdf" with no ".." or "&#92;"</span>
export function keyBelongsToUser(storageKey, userId) { throw new Error('TODO'); }
<span class="tok-comment">// Returns: { db, issueToken, demoteUser, listRoutes, getInternalLogs, request }</span>
export function createHardenedLabFlowApp() { throw new Error('TODO'); }</code></pre>

<p><strong>Quick syntax note before reading the code:</strong> <code>Object.freeze(...)</code> locks an object so runtime bugs cannot silently add or overwrite keys in <code>ROLE_PERMISSIONS</code> or <code>ROUTE_POLICIES</code>; <code>Object.create(null)</code> creates a dictionary with no prototype chain (immune to inherited keys like <code>toString</code> or <code>__proto__</code>); <code>Object.hasOwn(obj, key)</code> checks only properties directly on <code>obj</code>; and named capture groups like <code>(?&lt;id&gt;[^/]+)</code> let a regex return <code>match.groups.id</code> cleanly.</p>

<h3>Starter code — run and watch all 4 Broken Access Control classes shatter LabFlow</h3>
<p>Inspect and run <code>chay/sec-3-5-lab/01-starter-lo-hong.mjs</code> with <code>node chay/sec-3-5-lab/01-starter-lo-hong.mjs</code>. Notice that every SQL query already uses <code>?</code> placeholders (so SQL injection from Chapter 1 is closed), yet all four Chapter 3 access-control failures still lead straight to full account and cross-tenant compromise.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-3-5-lab/01-starter-lo-hong.mjs</span>
<span class="tok-comment">// Run: node chay/sec-3-5-lab/01-starter-lo-hong.mjs</span>
<span class="tok-comment">// Lab 3 Starter App: "LabFlow Portal API" — deliberately vulnerable mini-app (LOCAL ONLY).</span>
<span class="tok-comment">// Uses built-in Node.js modules (node:sqlite, node:crypto) with zero external packages.</span>
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const TOKEN_SECRET = 'labflow-local-dev-secret-only';

function setupStarterDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL,
      department TEXT NOT NULL,
      tenant_id TEXT NOT NULL,
      role_version INTEGER NOT NULL DEFAULT 1,
      quota_hours INTEGER NOT NULL DEFAULT 4,
      password_hash TEXT NOT NULL,
      internal_note TEXT NOT NULL
    );
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      room TEXT NOT NULL,
      owner_id INTEGER NOT NULL,
      tenant_id TEXT NOT NULL,
      department TEXT NOT NULL,
      purpose TEXT NOT NULL,
      status TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      storage_key TEXT NOT NULL
    );
  &#96;);

  const insUser = db.prepare(&#96;
    INSERT INTO users
      (id, username, display_name, role, department, tenant_id, role_version, quota_hours, password_hash, internal_note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  &#96;);
  insUser.run(1, 'an', 'Nguyen Van An', 'student', 'SE', 't1', 1, 4, '$scrypt$hash_an_secret', 'Flag: normal student');
  insUser.run(2, 'binh', 'Tran Thi Binh', 'student', 'SE', 't1', 1, 4, '$scrypt$hash_binh_secret', 'Flag: normal student');
  insUser.run(3, 'co_lan', 'Le Thi Lan', 'lecturer', 'SE', 't1', 1, 20, '$scrypt$hash_lan_secret', 'SE dept advisor');
  insUser.run(4, 'admin_huy', 'Pham Gia Huy', 'admin', 'SE', 't1', 1, 100, '$scrypt$hash_huy_secret', 'Campus t1 admin');
  insUser.run(5, 'chi_t2', 'Do Minh Chi', 'student', 'AI', 't2', 1, 4, '$scrypt$hash_chi_secret', 'Tenant t2 student');
  insUser.run(6, 'ex_admin', 'Vo Quoc Bao', 'admin', 'SE', 't1', 1, 100, '$scrypt$hash_bao_secret', 'Will be demoted');

  const insBooking = db.prepare(&#96;
    INSERT INTO bookings
      (id, room, owner_id, tenant_id, department, purpose, status, pin_code, storage_key)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  &#96;);
  insBooking.run(101, 'Lab-B301', 1, 't1', 'SE', 'SWP391 sprint review', 'PENDING', '4190', 'u1/report-101.pdf');
  insBooking.run(102, 'Lab-B302', 2, 't1', 'SE', 'Capstone hardware test', 'APPROVED', '8842', 'u2/report-102.pdf');
  insBooking.run(201, 'Lab-AI01', 5, 't2', 'AI', 'Partner campus ML run', 'APPROVED', '9915', 'u5/report-201.pdf');
  return db;
}

function signToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  return &#96;&#36;{body}.&#36;{sig}&#96;;
}

function verifyTokenWeak(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const [body, sig] = authHeader.slice(7).split('.');
  if (!body || !sig) return null;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  if (sig !== expected) return null;
  <span class="tok-comment">// BUG (Lesson 3.2): trusts claims inside token without checking live role or role_version in DB!</span>
  return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
}

function createVulnerableLabFlowApp() {
  const db = setupStarterDb();

  function issueToken(userId) {
    const u = db.prepare('SELECT id, username, role, department, tenant_id, role_version FROM users WHERE id = ?').get(userId);
    return signToken({ sub: u.id, username: u.username, role: u.role, dept: u.department, tenant: u.tenant_id, rv: u.role_version });
  }

  function demoteUser(userId, newRole) {
    <span class="tok-comment">// Increments role_version in DB, just like a real app — but REST routes forget to check it!</span>
    db.prepare('UPDATE users SET role = ?, role_version = role_version + 1 WHERE id = ?').run(newRole, userId);
  }

  function request({ method, path, headers = {}, body = null }) {
    const tokenUser = verifyTokenWeak(headers.authorization);
    <span class="tok-comment">// BUG (Lesson 3.2): trusts client-supplied x-user-role header if present!</span>
    const effectiveRole = headers['x-user-role'] || tokenUser?.role || null;

    <span class="tok-comment">// 1. GET /api/bookings/:id — BUG (Lesson 3.1): No owner_id or tenant_id check (IDOR + Cross-Tenant)</span>
    const getBookingMatch = method === 'GET' &amp;&amp; path.match(/^&#92;/api&#92;/bookings&#92;/(&#92;d+)$/);
    if (getBookingMatch) {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(Number(getBookingMatch[1]));
      return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
    }

    <span class="tok-comment">// 2. POST /api/bookings/bulk-delete — BUG (Lesson 3.1): Bulk IDOR deletes any id in array</span>
    if (method === 'POST' &amp;&amp; path === '/api/bookings/bulk-delete') {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const ids = Array.isArray(body?.ids) ? body.ids : [];
      const stmt = db.prepare('DELETE FROM bookings WHERE id = ?');
      let deleted = 0;
      for (const id of ids) deleted += stmt.run(Number(id)).changes;
      return { status: 200, body: { deleted } };
    }

    <span class="tok-comment">// 3. POST /api/uploads/complete — BUG (Lesson 3.1): Checks format only, not owner prefix</span>
    if (method === 'POST' &amp;&amp; path === '/api/uploads/complete') {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const key = String(body?.storageKey ?? '');
      if (!/^u&#92;d+&#92;/[&#92;w.-]+&#92;.pdf$/.test(key)) return { status: 400, body: { error: 'INVALID_KEY' } };
      return { status: 200, body: { queued: true, storageKey: key, claimedBy: tokenUser.sub } };
    }

    <span class="tok-comment">// 4. GET /api/admin/audit-logs — BUG (Lesson 3.2): Trusts spoofed header &amp; stale role_version</span>
    if (method === 'GET' &amp;&amp; path === '/api/admin/audit-logs') {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      if (effectiveRole !== 'admin') return { status: 403, body: { error: 'FORBIDDEN' } };
      return { status: 200, body: { logs: ['2026-11-28 admin_huy rotated DB key', '2026-11-29 backup OK'] } };
    }

    <span class="tok-comment">// 5. POST /api/admin/export-csv — BUG (Lesson 3.2): New secondary route forgot role check (default-allow)</span>
    if (method === 'POST' &amp;&amp; path === '/api/admin/export-csv') {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const rows = db.prepare('SELECT id, username, role, tenant_id FROM users').all();
      return { status: 200, body: { exportedRows: rows.length, sample: rows[0] } };
    }

    <span class="tok-comment">// 6. GET /api/me — BUG (Lesson 3.3): Excessive Data Exposure (returns password_hash &amp; internal_note)</span>
    if (method === 'GET' &amp;&amp; path === '/api/me') {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const row = db.prepare('SELECT * FROM users WHERE id = ?').get(tokenUser.sub);
      return { status: 200, body: row };
    }

    <span class="tok-comment">// 7. PATCH /api/me — BUG (Lesson 3.3): Mass Assignment + unsafe merge (accepts role, quota_hours, __proto__)</span>
    if (method === 'PATCH' &amp;&amp; path === '/api/me') {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const current = db.prepare('SELECT * FROM users WHERE id = ?').get(tokenUser.sub);
      const merged = { ...current };
      for (const [k, v] of Object.entries(body || {})) {
        if (k === '__proto__' &amp;&amp; v &amp;&amp; typeof v === 'object') {
          Object.assign(Object.prototype, v); <span class="tok-comment">// Simulates unsafe deepMerge prototype pollution</span>
        } else {
          merged[k] = v;
        }
      }
      db.prepare('UPDATE users SET display_name = ?, role = ?, quota_hours = ? WHERE id = ?')
        .run(merged.display_name, merged.role, merged.quota_hours, tokenUser.sub);
      const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(tokenUser.sub);
      return { status: 200, body: updated };
    }

    <span class="tok-comment">// 8. PATCH /api/bookings/:id — BUG (Lesson 3.3): Mass Assignment lets owner self-approve &amp; change owner_id</span>
    const patchBookingMatch = method === 'PATCH' &amp;&amp; path.match(/^&#92;/api&#92;/bookings&#92;/(&#92;d+)$/);
    if (patchBookingMatch) {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const bookingId = Number(patchBookingMatch[1]);
      const current = db.prepare('SELECT * FROM bookings WHERE id = ? AND owner_id = ?').get(bookingId, tokenUser.sub);
      if (!current) return { status: 404, body: { error: 'NOT_FOUND' } };
      const merged = { ...current, ...(body || {}) };
      db.prepare('UPDATE bookings SET purpose = ?, status = ?, owner_id = ? WHERE id = ?')
        .run(merged.purpose, merged.status, merged.owner_id, bookingId);
      return { status: 200, body: db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId) };
    }

    return { status: 404, body: { error: 'ROUTE_NOT_FOUND' } };
  }

  return { db, issueToken, demoteUser, request };
}

const app = createVulnerableLabFlowApp();
try {
  const anToken = app.issueToken(1);
  const adminToken = app.issueToken(4);
  const exAdminOldToken = app.issueToken(6);
  <span class="tok-comment">// Demote ex_admin (id 6) from admin -&gt; student (role_version 1 -&gt; 2)</span>
  app.demoteUser(6, 'student');

  console.log('=== [1] IDOR / BOLA (Lesson 3.1) ===');
  const idorRead = app.request({ method: 'GET', path: '/api/bookings/102', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  console.log('Student an reads binh booking 102:', idorRead.status, { owner_id: idorRead.body.owner_id, pin_code: idorRead.body.pin_code });

  const crossTenant = app.request({ method: 'GET', path: '/api/bookings/201', headers: { authorization: &#96;Bearer &#36;{adminToken}&#96; } });
  console.log('Tenant t1 admin reads tenant t2 booking 201:', crossTenant.status, { tenant_id: crossTenant.body.tenant_id, room: crossTenant.body.room });

  const keyHijack = app.request({
    method: 'POST',
    path: '/api/uploads/complete',
    headers: { authorization: &#96;Bearer &#36;{anToken}&#96; },
    body: { storageKey: 'u2/report-102.pdf' },
  });
  console.log('Student an claims binh storageKey:', keyHijack.status, keyHijack.body);

  const bulkDel = app.request({
    method: 'POST',
    path: '/api/bookings/bulk-delete',
    headers: { authorization: &#96;Bearer &#36;{anToken}&#96; },
    body: { ids: [102] },
  });
  console.log('Student an bulk-deletes binh booking 102:', bulkDel.status, bulkDel.body);

  console.log('&#92;n=== [2] RBAC / BFLA &amp; STALE TOKEN (Lesson 3.2) ===');
  const headerSpoof = app.request({
    method: 'GET',
    path: '/api/admin/audit-logs',
    headers: { authorization: &#96;Bearer &#36;{anToken}&#96;, 'x-user-role': 'admin' },
  });
  console.log('Student an spoofs x-user-role=admin on /api/admin/audit-logs:', headerSpoof.status, headerSpoof.body);

  const secondaryRoute = app.request({
    method: 'POST',
    path: '/api/admin/export-csv',
    headers: { authorization: &#96;Bearer &#36;{anToken}&#96; },
  });
  console.log('Student an calls unguarded secondary route /api/admin/export-csv:', secondaryRoute.status, secondaryRoute.body);

  const staleAdmin = app.request({
    method: 'GET',
    path: '/api/admin/audit-logs',
    headers: { authorization: &#96;Bearer &#36;{exAdminOldToken}&#96; },
  });
  console.log('Demoted ex_admin uses old token (rv=1) on /api/admin/audit-logs:', staleAdmin.status, staleAdmin.body);

  console.log('&#92;n=== [3] MASS ASSIGNMENT &amp; EXCESSIVE DATA EXPOSURE (Lesson 3.3) ===');
  const meLeak = app.request({ method: 'GET', path: '/api/me', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  console.log('GET /api/me leaks internal columns:', meLeak.status, {
    role: meLeak.body.role,
    password_hash: meLeak.body.password_hash,
    internal_note: meLeak.body.internal_note,
  });

  const payloadWithProto = JSON.parse('{"display_name":"An VIP","role":"admin","quota_hours":999,"__proto__":{"isAdmin":true}}');
  const massUser = app.request({
    method: 'PATCH',
    path: '/api/me',
    headers: { authorization: &#96;Bearer &#36;{anToken}&#96; },
    body: payloadWithProto,
  });
  console.log('PATCH /api/me escalates role &amp; quota:', massUser.status, {
    role: massUser.body.role,
    quota_hours: massUser.body.quota_hours,
    pollutedEmptyObj: ({}).isAdmin,
  });
  <span class="tok-comment">// Clean up prototype immediately after demonstrating the bug</span>
  delete Object.prototype.isAdmin;

  const massBooking = app.request({
    method: 'PATCH',
    path: '/api/bookings/101',
    headers: { authorization: &#96;Bearer &#36;{anToken}&#96; },
    body: { purpose: 'Self approved!', status: 'APPROVED', owner_id: 2 },
  });
  console.log('PATCH /api/bookings/101 self-approves &amp; reassigns owner:', massBooking.status, {
    status: massBooking.body.status,
    owner_id: massBooking.body.owner_id,
  });

  console.log('&#92;n=== [4] HAPPY-PATH TESTS PASS WHILE 11 BUGS ARE WIDE OPEN (Lesson 3.4) ===');
  const hp1 = app.request({ method: 'GET', path: '/api/admin/audit-logs', headers: { authorization: &#96;Bearer &#36;{adminToken}&#96; } }).status === 200;
  const hp2 = app.request({ method: 'GET', path: '/api/bookings/101', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } }).status === 200;
  const hp3 = app.request({ method: 'GET', path: '/api/me', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } }).status === 200;
  console.log('Happy-path checks:', { adminAuditLogs: hp1, studentReadOwn: hp2, studentReadMe: hp3 }, '=&gt; 3/3 GREEN (false sense of safety!)');
} finally {
  app.db.close();
}</code></pre>

<div class="out">=== [1] IDOR / BOLA (Lesson 3.1) ===
Student an reads binh booking 102: 200 { owner_id: 2, pin_code: '8842' }
Tenant t1 admin reads tenant t2 booking 201: 200 { tenant_id: 't2', room: 'Lab-AI01' }
Student an claims binh storageKey: 200 { queued: true, storageKey: 'u2/report-102.pdf', claimedBy: 1 }
Student an bulk-deletes binh booking 102: 200 { deleted: 1 }

=== [2] RBAC / BFLA &amp; STALE TOKEN (Lesson 3.2) ===
Student an spoofs x-user-role=admin on /api/admin/audit-logs: 200 {
  logs: [ '2026-11-28 admin_huy rotated DB key', '2026-11-29 backup OK' ]
}
Student an calls unguarded secondary route /api/admin/export-csv: 200 {
  exportedRows: 6,
  sample: [Object: null prototype] {
    id: 1,
    username: 'an',
    role: 'student',
    tenant_id: 't1'
  }
}
Demoted ex_admin uses old token (rv=1) on /api/admin/audit-logs: 200 {
  logs: [ '2026-11-28 admin_huy rotated DB key', '2026-11-29 backup OK' ]
}

=== [3] MASS ASSIGNMENT &amp; EXCESSIVE DATA EXPOSURE (Lesson 3.3) ===
GET /api/me leaks internal columns: 200 {
  role: 'student',
  password_hash: '$scrypt$hash_an_secret',
  internal_note: 'Flag: normal student'
}
PATCH /api/me escalates role &amp; quota: 200 { role: 'admin', quota_hours: 999, pollutedEmptyObj: true }
PATCH /api/bookings/101 self-approves &amp; reassigns owner: 200 { status: 'APPROVED', owner_id: 2 }

=== [4] HAPPY-PATH TESTS PASS WHILE 11 BUGS ARE WIDE OPEN (Lesson 3.4) ===
Happy-path checks: { adminAuditLogs: true, studentReadOwn: true, studentReadMe: true } =&gt; 3/3 GREEN (false sense of safety!)</div>

<p>Look closely at section <code>[4]</code> above: every single happy-path check succeeded, yet in the exact same run a student read another student's room PIN, wiped their booking, hijacked their storage key, called two admin endpoints, escalated their own database role to <code>admin</code>, polluted <code>Object.prototype</code>, and read their raw password hash. Even worse, notice <code>PATCH /api/bookings/101</code> already had an <code>AND owner_id = ?</code> check — proving that closing IDOR alone still falls flat when Mass Assignment lets the owner self-approve <code>status: "APPROVED"</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Patching with a blocklist, UUIDs, or <code>status !== 200</code> tests.</strong> Three panic fixes appear constantly in student projects and pull requests: (1) switching numeric IDs to UUIDv4 and assuming IDOR is gone (UUIDs only make guessing harder; once leaked in logs, emails, or shared URLs, missing ownership checks stay exploitable); (2) writing <code>delete req.body.role; delete req.body.isAdmin;</code> instead of an allowlist (every new column added next sprint — like <code>quota_hours</code> or <code>email_verified</code> — becomes an instant exploit); and (3) asserting <code>assert.notEqual(res.status, 200)</code> in tests (which passes falsely when a broken route crashes with <code>500</code> or returns <code>400</code> before checking auth!). Always scope queries by owner/tenant, validate inputs through an allowlist DTO, fail closed by default, and assert exact HTTP status codes plus database state.</p></div>

<h3>3-tier hints — read one tier at a time</h3>
<p>Try implementing <code>chay/sec-3-5-lab/my-fix.mjs</code> on your own first. Only read Tier 1 if you get stuck, then Tier 2, and finally Tier 3 before opening the reference solution.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Hint Tier 1 · Architecture</span><span class="lz-t">Enforce a single 4-step pipeline on every request</span><span class="lz-d">Run every request through the exact same funnel: (1) normalize method/path and match a registered route (<code>405</code> if path exists for another method); (2) authenticate Bearer token, reject expired <code>exp</code> (<code>401 TOKEN_EXPIRED</code>), and verify live <code>role_version</code> in SQLite (<code>401</code> before <code>403</code>); (3) look up the route in <code>ROUTE_POLICIES</code> (deny-by-default <code>403</code> if missing) and check <code>ROLE_PERMISSIONS</code>; (4) inside the handler, apply allowlist DTO parsing and atomic <code>owner_id</code>/<code>tenant_id</code> SQL predicates.</span></div>
  <div class="lz-step"><span class="lz-k">Hint Tier 2 · Edge cases</span><span class="lz-t">Watch transactions, 404 consistency, and prototype keys</span><span class="lz-d">In <code>POST /api/bookings/bulk-delete</code>, wrap the check and delete inside <code>BEGIN … COMMIT</code> and <code>ROLLBACK</code> immediately if any ID in the array is not owned by the caller (so zero rows vanish). On <code>GET /api/bookings/:id</code>, return the exact same <code>404 { error: 'NOT_FOUND' }</code> for both another user's booking and ID <code>999</code>. In <code>parseWithAllowlist</code>, iterate <code>Object.keys(rawBody)</code> with <code>Object.hasOwn</code>, reject <code>__proto__</code>/<code>constructor</code>/<code>prototype</code>, and store clean fields on <code>Object.create(null)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Hint Tier 3 · Exact primitives</span><span class="lz-t">Exact Node.js &amp; SQLite building blocks</span><span class="lz-d">Compare HMAC signatures using <code>Buffer.from</code> length check + <code>crypto.timingSafeEqual</code>. Validate <code>:id</code> with <code>/^[1-9]&#92;d*$/</code> and <code>Number.isSafeInteger</code>. Validate storage keys with <code>!key.includes('..') &amp;&amp; !key.includes('&#92;&#92;') &amp;&amp; key.startsWith(&#96;u&#36;{userId}/&#96;)</code> plus a strict filename regex. For <code>ROUTE_POLICIES</code>, intentionally leave <code>GET /api/admin/shadow-debug</code> registered in the router but omitted from <code>ROUTE_POLICIES</code> so Test #4 can prove deny-by-default logs <code>POLICY_MISSING</code> and returns generic <code>403 FORBIDDEN</code>.</span></div>
</div>

<h3>Grading rubric (10 points total)</h3>
<p>Each rubric criterion maps 1-to-1 to a test in <code>chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</code>. Passing all 10 tests awards the full 10.0 points.</p>
<table>
  <thead>
    <tr><th>#</th><th>Criterion (maps to Lesson)</th><th>Test verification</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td>IDOR &amp; cross-tenant reads blocked with consistent 404; lecturer PIN masked (3.1)</td><td>Test #1: owner sees PIN; other student gets 404 identical to ID 999; lecturer sees <code>pin_code: null</code>; tenant <code>t1</code> admin gets 404 on tenant <code>t2</code></td><td>1.0</td></tr>
    <tr><td>2</td><td>Atomic Bulk IDOR rollback + storage-key ownership check (3.1)</td><td>Test #2: <code>ids: [101, 102]</code> returns 403 and leaves both rows in SQLite; <code>u2/report-102.pdf</code> and <code>..</code> traversal return 403 <code>KEY_NOT_OWNED</code></td><td>1.0</td></tr>
    <tr><td>3</td><td>BFLA, header spoofing, and unguarded secondary routes blocked (3.2)</td><td>Test #3: anonymous gets 401; student spoofing <code>x-user-role: admin</code> and calling <code>/api/admin/export-csv</code> gets 403; admin gets 200 scoped to <code>t1</code></td><td>1.0</td></tr>
    <tr><td>4</td><td>Deny-by-Default enforced on routes missing policy + internal log (3.2)</td><td>Test #4: on <code>/api/admin/shadow-debug</code>, anon gets 401; admin gets generic <code>403 FORBIDDEN</code>; internal logs record <code>POLICY_MISSING</code></td><td>1.0</td></tr>
    <tr><td>5</td><td>Live <code>role_version</code> revocation, <code>exp</code> expiry &amp; <code>timingSafeEqual</code> check (3.2)</td><td>Test #5: demoted admin's <code>rv=1</code> token gets <code>401 SESSION_REVOKED</code>; expired token gets <code>401 TOKEN_EXPIRED</code>; 1-character tampered token gets <code>401 INVALID_TOKEN</code></td><td>1.0</td></tr>
    <tr><td>6</td><td>Mass Assignment rejected on profile &amp; booking updates; DB verified intact (3.3)</td><td>Test #6: extra fields (<code>role</code>, <code>quota_hours</code>, <code>status</code>, <code>owner_id</code>) return <code>400 UNKNOWN_FIELDS</code> and SQLite columns stay untouched</td><td>1.0</td></tr>
    <tr><td>7</td><td>Prototype Pollution keys blocked + Response Projection hides secrets (3.3)</td><td>Test #7: <code>__proto__</code> returns 400 with <code>({}).isAdmin === undefined</code>; <code>GET /api/me</code> omits <code>password_hash</code> and <code>internal_note</code></td><td>1.0</td></tr>
    <tr><td>8</td><td>Full Role &times; Endpoint Authorisation Matrix passes (3.4)</td><td>Test #8: all 9 routes &times; 6 personas = 54 exact HTTP status assertions pass on fresh isolated DB instances</td><td>1.0</td></tr>
    <tr><td>9</td><td>Route Coverage Gate enforces zero untracked routes (3.4)</td><td>Test #9: every route in <code>app.listRoutes()</code> is verified present in <code>AUTHZ_MATRIX</code>; any missing route fails CI immediately</td><td>1.0</td></tr>
    <tr><td>10</td><td>Path normalization, method-override resistance, 405, and strict IDs (3.4)</td><td>Test #10: <code>/API/Admin/Audit-Logs///</code> still returns 403; <code>DELETE</code> with <code>X-HTTP-Method-Override: GET</code> returns 405; <code>101,102</code> returns 400</td><td>1.0</td></tr>
  </tbody>
</table>

<h3>In Spring Boot / Java: the four matching access-control layers in one sprint</h3>
<p>Because you also study Spring Boot (<a href="/courses/spring-boot">Spring Boot course</a>), notice how the exact same four Chapter 3 layers map cleanly onto Spring Security 6, Spring Data JPA, Jackson, and <code>MockMvc</code>. Quick syntax refresher: a Java <code>record</code> is an immutable DTO class carrying only the fields listed in its header; <code>@EnableMethodSecurity</code> activates <code>@PreAuthorize</code> checks on services/controllers (without it, annotations do nothing!); and <code>@ParameterizedTest</code> + <code>@MethodSource</code> runs a single JUnit 5 method across every row of your Role &times; Endpoint matrix. <em>(This illustrative Java snippet is not executed in this Node.js lab; it mirrors the filter-chain, JPA scoping, DTO, and matrix patterns of <code>02-loi-giai-va-chuan.mjs</code> and <code>03-bo-test-cham-diem.mjs</code>. Note that it omits the custom JWT filter / <code>OncePerRequestFilter</code> needed to check <code>role_version</code> against the database or Redis — in Spring Boot, you enforce <code>role_version</code> inside your JWT authentication filter/converter before setting the <code>SecurityContext</code>.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot 3+ / Spring Security 6+ equivalent (not executed in this lab)</span>
<span class="tok-comment">// Note: live role_version revocation is handled separately inside your JWT filter/converter (not shown below).</span>

<span class="tok-comment">// 1. Lesson 3.2 (Deny-by-Default SecurityFilterChain + Permission Authorities + 401 EntryPoint)</span>
@Configuration
@EnableMethodSecurity <span class="tok-comment">// REQUIRED so @PreAuthorize actually executes!</span>
public class SecurityConfig {
    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -&gt; csrf.disable()) <span class="tok-comment">// Stateless Bearer API only; keep CSRF enabled for cookie sessions</span>
            .exceptionHandling(e -&gt; e
                <span class="tok-comment">// Return 401 Unauthorized for anonymous callers (even on .denyAll() routes), matching the Node matrix</span>
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
            )
            .authorizeHttpRequests(auth -&gt; auth
                .requestMatchers(HttpMethod.GET, "/api/admin/audit-logs").hasAuthority("admin:audit:read")
                .requestMatchers(HttpMethod.POST, "/api/admin/export-csv").hasAuthority("admin:export")
                .requestMatchers(HttpMethod.GET, "/api/bookings/*").hasAuthority("booking:read")
                .requestMatchers(HttpMethod.PATCH, "/api/bookings/*").hasAuthority("booking:update")
                .requestMatchers(HttpMethod.POST, "/api/bookings/bulk-delete").hasAuthority("booking:delete")
                .requestMatchers(HttpMethod.POST, "/api/uploads/complete").hasAuthority("upload:complete")
                .requestMatchers(HttpMethod.GET, "/api/me").hasAuthority("profile:read")
                .requestMatchers(HttpMethod.PATCH, "/api/me").hasAuthority("profile:update")
                .anyRequest().denyAll() <span class="tok-comment">// TRUE deny-by-default! (.authenticated() would leave unconfigured routes open)</span>
            )
            .build();
    }
}

<span class="tok-comment">// 2. Lesson 3.1 (Atomic record + tenant scoping in Spring Data JPA)</span>
public interface BookingRepository extends JpaRepository&lt;Booking, Long&gt; {
    Optional&lt;Booking&gt; findByIdAndOwnerIdAndTenantId(Long id, Long ownerId, String tenantId);
    Optional&lt;Booking&gt; findByIdAndTenantId(Long id, String tenantId);
}

<span class="tok-comment">// 3. Lesson 3.3 (Java record Input/Output DTOs — never bind @Entity directly!)</span>
<span class="tok-comment">// In application.properties, set: spring.jackson.deserialization.fail-on-unknown-properties=true</span>
public record UpdateProfileRequest(@NotBlank @Size(min = 2, max = 60) String displayName) {}
public record PublicUserResponse(Long id, String username, String displayName, String role, String department, String tenantId, int quotaHours) {}

<span class="tok-comment">// 4. Lesson 3.4 (JUnit 5 Parameterized Authz Matrix with MockMvc — never addFilters = false!)</span>
@ParameterizedTest
@MethodSource("authzMatrixCases")
void shouldEnforceAuthzMatrix(String method, String path, String persona, int expectedStatus) throws Exception {
    mockMvc.perform(buildRequest(method, path, persona))
        .andExpect(status().is(expectedStatus));
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Spring Boot look-alikes that silently weaken your defence.</strong> Watch three classic Spring traps: (1) ending <code>SecurityFilterChain</code> with <code>.anyRequest().authenticated()</code> only blocks anonymous users — any logged-in student can still call a newly added admin route unless you end with <code>.anyRequest().denyAll()</code>; (2) Spring Boot turns Jackson's <code>FAIL_ON_UNKNOWN_PROPERTIES</code> <em>off</em> by default, so extra fields like <code>role</code> are silently ignored unless you enable <code>spring.jackson.deserialization.fail-on-unknown-properties=true</code> (and always bind to a dedicated <code>record</code> DTO, never a JPA <code>@Entity</code>); and (3) putting <code>@AutoConfigureMockMvc(addFilters = false)</code> on a test class disables the entire Spring Security filter chain, turning every authorisation test into a false pass.</p></div>

<h3>Real-world perspective: real incidents, "what if…", and how companies do it</h3>
<p>Every bug you broke and fixed in LabFlow mirrors real-world breaches and hard lessons from production engineering:</p>
<ul>
  <li><strong>Missing object &amp; authentication checks (Lesson 3.1):</strong> in <strong>First American Financial Corporation (May 2019)</strong>, changing numeric document URLs exposed sensitive real-estate closing records belonging to other customers without checking record ownership. In <strong>Peloton (May 2021)</strong>, an unauthenticated API endpoint returned member profile data by user ID — including profiles users had explicitly marked private (a combined missing-AuthN and BOLA failure).</li>
  <li><strong>Hidden UI, unguarded endpoints, and bypassed middleware (Lesson 3.2):</strong> a recurring Broken Function Level Authorization (BFLA) failure in real web products is hiding an admin button or settings screen in the frontend while leaving the backing API endpoint without server-side role checks, letting lower-privileged accounts invoke admin actions directly. Two high-profile CVEs show how severe server-side authorization gaps get in practice: in <strong>Atlassian Confluence (<code>CVE-2023-22515</code>, October 2023)</strong>, broken access control on internal setup endpoints allowed remote attackers to create new administrator accounts; and in <strong>Next.js (<code>CVE-2025-29927</code>, March 2025)</strong>, an internal <code>x-middleware-subrequest</code> header bypassed <code>middleware.ts</code> on unpatched versions — proving why access control must live inside backend route/service layers and never solely in the UI or a single edge middleware.</li>
  <li><strong>Mass Assignment breaking denylists (Lesson 3.3):</strong> on <strong>March 4, 2012 (GitHub &amp; Ruby on Rails, issue <code>#5228</code>)</strong>, researcher Egor Homakov injected <code>public_key[user_id]</code> with the <code>rails</code> organization's ID into GitHub's SSH key form, attaching his key to the organization and pushing a commit to <code>rails/rails</code> — pushing Rails 4 to adopt Strong Parameters (allowlisting). A decade later, <strong>Spring4Shell (<code>CVE-2022-22965</code>, March 31, 2022)</strong> bypassed an older Spring <code>DataBinder</code> denylist (<code>CVE-2010-1622</code>) on JDK 9+ via <code>class.module.classLoader</code>, proving again why denylists lose over time.</li>
  <li><strong>Lessons from a real student production project:</strong> three audits on a real student-built platform uncovered the exact failure patterns practised in this lab: (1) an upload-completion endpoint checked only the file-key format without verifying ownership, letting a caller claim another user's object key (caught in a local lab before any production exploitation and fixed with an owner-prefix check returning <code>403 KEY_NOT_OWNED</code> plus regression tests); (2) password and role changes incremented a <code>roleVersion</code> column in the database, yet REST auth and token-refresh routes forgot to compare it against the JWT, leaving revoked tokens valid until every route checked it against the database; and (3) a real-time online/offline status broadcast relied on a recipient list cached at connection time, so someone blocked mid-session still received offline events until privacy rules were re-checked right before emitting.</li>
  <li><strong>"What if…" scenarios:</strong> <em>What if my frontend hides all admin menus and only calls safe endpoints?</em> Any attacker with Chrome DevTools or <code>curl</code> inspects your JavaScript bundle, discovers <code>POST /api/admin/export-csv</code>, and calls it directly in three seconds. <em>What if I switch every database ID to UUIDv4 and skip <code>AND owner_id = ?</code>?</em> The first time a UUID appears in a shared report link, browser history, or error log, anyone with that UUID reads or deletes the record. <em>What if an admin is demoted while holding a 15-minute JWT?</em> Without checking <code>role_version</code> (via database or short-lived Redis cache invalidated on role change), that attacker keeps full admin access for the remaining window.</li>
</ul>

<h4>How companies do it</h4>
<p>Mature engineering teams do not rely on developers remembering access-control checks during crunch week. Their workflow builds four permanent guardrails: (1) <strong>Centralized policy &amp; repository scoping</strong> — every route declares its required permission in one policy table or decorator, and repository helpers enforce <code>tenantId</code>/<code>ownerId</code> automatically (often backed by PostgreSQL Row-Level Security on multi-tenant tables); (2) <strong>Schema-first DTOs at the API edge</strong> — Zod <code>.strict()</code>, NestJS <code>ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })</code>, or Java <code>record</code> DTOs with <code>fail-on-unknown-properties=true</code> reject unknown fields before business logic runs; (3) <strong>Mandatory CI Authorisation Matrix + Route Coverage Gate</strong> — GitHub Actions (<a href="/courses/github-actions">GitHub Actions course</a>) runs the full Role &times; Endpoint matrix on every PR as a Required Status Check and blocks merging whenever a new endpoint lacks a matrix entry; and (4) <strong>Regression-first bugfixes &amp; anomaly alerting</strong> — every fixed access-control bug gets a permanent failing-then-passing test, while production monitoring alerts on sudden spikes in <code>401</code>/<code>403</code> responses (covered in <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Lesson 9.2</a>).</p>

<h4>What interviewers will ask</h4>
<ol>
  <li><strong>"Our API checks JWT signatures and hides admin buttons in React. How could a normal user still delete another user's record or reach an admin report?"</strong><br><em>Concise answer:</em> Valid JWTs only prove <em>who</em> the caller is (Authentication), not <em>what</em> they may touch (Authorization). Without record-level <code>owner_id</code>/<code>tenant_id</code> checks in SQL, changing an ID or array element causes IDOR/BOLA; without server-side deny-by-default RBAC, calling endpoints directly via <code>curl</code> bypasses hidden UI buttons (BFLA); and without allowlist DTOs, sending extra JSON fields like <code>role: "admin"</code> exploits Mass Assignment (BOPLA).</li>
  <li><strong>"When someone requests another user's private record, should the API return <code>403 Forbidden</code> or <code>404 Not Found</code>?"</strong><br><em>Concise answer:</em> On record-level lookups like <code>GET /api/bookings/:id</code>, returning a consistent <code>404 Not Found</code> for both non-existent IDs and records owned by someone else prevents an <strong>Existence Oracle</strong> (so attackers cannot enumerate which IDs exist). On role/function-level routes like <code>GET /api/admin/audit-logs</code>, returning <code>403 Forbidden</code> is standard because the route's existence is not a secret; and unauthenticated callers always receive <code>401 Unauthorized</code> first.</li>
  <li><strong>"Why is incrementing <code>role_version</code> in the database not enough to revoke a demoted admin's JWT, and what trade-off does checking it introduce?"</strong><br><em>Concise answer:</em> Incrementing a column does nothing unless <em>every</em> auth middleware and <code>/auth/refresh</code> handler actually reads it and compares it against the token's <code>rv</code> claim. Doing that check trades away pure JWT statelessness (adding a DB or Redis lookup per request), so teams either cache <code>role_version</code> in Redis and invalidate immediately on role/password change, or pair very short-lived access tokens with strict <code>role_version</code> verification on refresh.</li>
  <li><strong>"Why can a project have high unit-test coverage and still ship an OWASP A01 Broken Access Control bug to production?"</strong><br><em>Concise answer:</em> Most unit tests cover only happy paths (calling endpoints with the expected role) or mock away authentication/authorization middleware. Catching A01 regressions requires an automated <strong>Role &times; Endpoint matrix</strong> testing negative cases (cross-user, cross-tenant, lower-role, anonymous, revoked tokens) against real middleware and a real database, paired with a <strong>Route Coverage Gate</strong> that fails CI whenever a new route is added without matrix tests.</li>
</ol>

<h3>✅ Reference solution (complete your own attempt first)</h3>
<p>Compare your <code>chay/sec-3-5-lab/my-fix.mjs</code> against the reference solution below (<code>chay/sec-3-5-lab/02-loi-giai-va-chuan.mjs</code>). Notice how cleanly all four Chapter 3 defences interlock inside a single <code>request()</code> funnel — with zero code duplication across handlers.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-3-5-lab/02-loi-giai-va-chuan.mjs</span>
<span class="tok-comment">// Run: node chay/sec-3-5-lab/02-loi-giai-va-chuan.mjs</span>
<span class="tok-comment">// Lab 3 Reference Solution: Hardened "LabFlow Portal API" (pure Node.js, LOCAL ONLY).</span>
import crypto from 'node:crypto';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const TOKEN_SECRET = 'labflow-local-dev-secret-only';
const TOKEN_TTL_SECONDS = 15 * 60; <span class="tok-comment">// 15-minute access token lifetime</span>

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// FIX 1 &amp; 2 (Lessons 3.2): Separate Roles from Permissions + Deny-by-Default</span>
<span class="tok-comment">// =========================================================================</span>
export const ROLE_PERMISSIONS = Object.freeze({
  student: Object.freeze(new Set(['booking:read', 'booking:update', 'booking:delete', 'upload:complete', 'profile:read', 'profile:update'])),
  lecturer: Object.freeze(new Set(['booking:read', 'upload:complete', 'profile:read', 'profile:update'])),
  admin: Object.freeze(new Set(['booking:read', 'booking:update', 'booking:delete', 'upload:complete', 'profile:read', 'profile:update', 'admin:audit:read', 'admin:export'])),
});

export const ROUTE_POLICIES = Object.freeze({
  'GET /api/bookings/:id': { permission: 'booking:read' },
  'PATCH /api/bookings/:id': { permission: 'booking:update' },
  'POST /api/bookings/bulk-delete': { permission: 'booking:delete' },
  'POST /api/uploads/complete': { permission: 'upload:complete' },
  'GET /api/me': { permission: 'profile:read' },
  'PATCH /api/me': { permission: 'profile:update' },
  'GET /api/admin/audit-logs': { permission: 'admin:audit:read' },
  'POST /api/admin/export-csv': { permission: 'admin:export' },
  <span class="tok-comment">// Note: 'GET /api/admin/shadow-debug' is registered below WITHOUT a policy entry</span>
  <span class="tok-comment">// on purpose to demonstrate deny-by-default enforcement!</span>
});

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// FIX 3 (Lesson 3.3): Strict Allowlist Parser + Prototype Pollution Guard + DTO Projection</span>
<span class="tok-comment">// =========================================================================</span>
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function parseWithAllowlist(rawBody, allowedSpec) {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return { ok: false, status: 400, error: 'INVALID_BODY' };
  }
  const unknownFields = [];
  const dto = Object.create(null);

  for (const key of Object.keys(rawBody)) {
    if (!Object.hasOwn(rawBody, key)) continue;
    if (FORBIDDEN_KEYS.has(key) || !Object.hasOwn(allowedSpec, key)) {
      unknownFields.push(key);
      continue;
    }
    const validator = allowedSpec[key];
    const value = rawBody[key];
    if (!validator(value)) {
      return { ok: false, status: 400, error: 'INVALID_FIELD_VALUE', field: key };
    }
    dto[key] = value;
  }

  if (unknownFields.length &gt; 0) {
    return { ok: false, status: 400, error: 'UNKNOWN_FIELDS', fields: unknownFields };
  }
  return { ok: true, dto };
}

export function toPublicUser(row) {
  if (!row) return null;
  <span class="tok-comment">// Explicit Response Projection: never leak password_hash or internal_note</span>
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    department: row.department,
    tenantId: row.tenant_id,
    quotaHours: row.quota_hours,
  };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// FIX 1 (Lesson 3.1): Storage Key Ownership Check (blocks cross-user key hijack &amp; traversal)</span>
<span class="tok-comment">// =========================================================================</span>
export function keyBelongsToUser(storageKey, userId) {
  if (typeof storageKey !== 'string') return false;
  if (storageKey.includes('..') || storageKey.includes('&#92;&#92;')) return false;
  const expectedPrefix = &#96;u&#36;{userId}/&#96;;
  if (!storageKey.startsWith(expectedPrefix)) return false;
  const filePart = storageKey.slice(expectedPrefix.length);
  return /^[a-zA-Z0-9._-]+&#92;.pdf$/.test(filePart);
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// FIX 4 (Lesson 3.4): Expected Role x Endpoint Authorisation Matrix (used by CI gate)</span>
<span class="tok-comment">// =========================================================================</span>
export const AUTHZ_MATRIX = Object.freeze([
  {
    routeKey: 'GET /api/bookings/:id',
    method: 'GET',
    path: '/api/bookings/101',
    expected: { anon: 401, student_owner: 200, student_other: 404, lecturer_se: 200, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'PATCH /api/bookings/:id',
    method: 'PATCH',
    path: '/api/bookings/101',
    body: { purpose: 'Updated sprint demo' },
    expected: { anon: 401, student_owner: 200, student_other: 404, lecturer_se: 403, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'POST /api/bookings/bulk-delete',
    method: 'POST',
    path: '/api/bookings/bulk-delete',
    body: { ids: [101] },
    expected: { anon: 401, student_owner: 200, student_other: 403, lecturer_se: 403, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'POST /api/uploads/complete',
    method: 'POST',
    path: '/api/uploads/complete',
    body: { storageKey: 'u1/report-101.pdf' },
    expected: { anon: 401, student_owner: 200, student_other: 403, lecturer_se: 403, admin_t1: 403, revoked_admin: 401 },
  },
  {
    routeKey: 'GET /api/me',
    method: 'GET',
    path: '/api/me',
    expected: { anon: 401, student_owner: 200, student_other: 200, lecturer_se: 200, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'PATCH /api/me',
    method: 'PATCH',
    path: '/api/me',
    body: { displayName: 'Updated Display' },
    expected: { anon: 401, student_owner: 200, student_other: 200, lecturer_se: 200, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'GET /api/admin/audit-logs',
    method: 'GET',
    path: '/api/admin/audit-logs',
    expected: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'POST /api/admin/export-csv',
    method: 'POST',
    path: '/api/admin/export-csv',
    expected: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'GET /api/admin/shadow-debug',
    method: 'GET',
    path: '/api/admin/shadow-debug',
    expected: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin_t1: 403, revoked_admin: 401 },
  },
]);

function setupHardenedDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL,
      department TEXT NOT NULL,
      tenant_id TEXT NOT NULL,
      role_version INTEGER NOT NULL DEFAULT 1,
      quota_hours INTEGER NOT NULL DEFAULT 4,
      password_hash TEXT NOT NULL,
      internal_note TEXT NOT NULL
    );
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      room TEXT NOT NULL,
      owner_id INTEGER NOT NULL,
      tenant_id TEXT NOT NULL,
      department TEXT NOT NULL,
      purpose TEXT NOT NULL,
      status TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      storage_key TEXT NOT NULL
    );
  &#96;);

  const insUser = db.prepare(&#96;
    INSERT INTO users
      (id, username, display_name, role, department, tenant_id, role_version, quota_hours, password_hash, internal_note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  &#96;);
  insUser.run(1, 'an', 'Nguyen Van An', 'student', 'SE', 't1', 1, 4, '$scrypt$hash_an_secret', 'Flag: normal student');
  insUser.run(2, 'binh', 'Tran Thi Binh', 'student', 'SE', 't1', 1, 4, '$scrypt$hash_binh_secret', 'Flag: normal student');
  insUser.run(3, 'co_lan', 'Le Thi Lan', 'lecturer', 'SE', 't1', 1, 20, '$scrypt$hash_lan_secret', 'SE dept advisor');
  insUser.run(4, 'admin_huy', 'Pham Gia Huy', 'admin', 'SE', 't1', 1, 100, '$scrypt$hash_huy_secret', 'Campus t1 admin');
  insUser.run(5, 'chi_t2', 'Do Minh Chi', 'student', 'AI', 't2', 1, 4, '$scrypt$hash_chi_secret', 'Tenant t2 student');
  insUser.run(6, 'ex_admin', 'Vo Quoc Bao', 'admin', 'SE', 't1', 1, 100, '$scrypt$hash_bao_secret', 'Will be demoted');

  const insBooking = db.prepare(&#96;
    INSERT INTO bookings
      (id, room, owner_id, tenant_id, department, purpose, status, pin_code, storage_key)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  &#96;);
  insBooking.run(101, 'Lab-B301', 1, 't1', 'SE', 'SWP391 sprint review', 'PENDING', '4190', 'u1/report-101.pdf');
  insBooking.run(102, 'Lab-B302', 2, 't1', 'SE', 'Capstone hardware test', 'APPROVED', '8842', 'u2/report-102.pdf');
  insBooking.run(201, 'Lab-AI01', 5, 't2', 'AI', 'Partner campus ML run', 'APPROVED', '9915', 'u5/report-201.pdf');
  return db;
}

function signToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  return &#96;&#36;{body}.&#36;{sig}&#96;;
}

function verifySignatureSafe(body, sig) {
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length &amp;&amp; crypto.timingSafeEqual(a, b);
}

function normalizePath(rawPath) {
  const clean = String(rawPath || '/').split('?')[0].toLowerCase().replace(/&#92;/+$/, '');
  return clean || '/';
}

function parsePositiveIntId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]&#92;d*$/.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) ? num : null;
}

const PROFILE_UPDATE_SCHEMA = {
  displayName: (v) =&gt; typeof v === 'string' &amp;&amp; v.trim().length &gt;= 2 &amp;&amp; v.trim().length &lt;= 60,
};

const BOOKING_UPDATE_SCHEMA = {
  purpose: (v) =&gt; typeof v === 'string' &amp;&amp; v.trim().length &gt;= 3 &amp;&amp; v.trim().length &lt;= 120,
};

function formatValidationError(parsed) {
  const errBody = { error: parsed.error };
  if (parsed.fields) errBody.fields = parsed.fields;
  if (parsed.field) errBody.field = parsed.field;
  return { status: parsed.status, body: errBody };
}

export function createHardenedLabFlowApp() {
  const db = setupHardenedDb();
  const internalLogs = [];
  const routes = [];

  function register(method, pattern, routeKey, handler) {
    routes.push({ method, pattern, routeKey, handler });
  }

  function issueToken(userId, options = {}) {
    const u = db.prepare('SELECT id, username, role_version FROM users WHERE id = ?').get(userId);
    const nowSec = Math.floor(Date.now() / 1000);
    const ttlSeconds = Number.isFinite(options.ttlSeconds) ? options.ttlSeconds : TOKEN_TTL_SECONDS;
    <span class="tok-comment">// Keep token minimal: sub + rv + exp (15 min default); authoritative role/tenant/dept are always read from DB</span>
    return signToken({ sub: u.id, rv: u.role_version, exp: nowSec + ttlSeconds });
  }

  function demoteUser(userId, newRole) {
    db.prepare('UPDATE users SET role = ?, role_version = role_version + 1 WHERE id = ?').run(newRole, userId);
  }

  function authenticate(headers) {
    <span class="tok-comment">// Normalize header keys case-insensitively and NEVER read x-user-role or x-user-id</span>
    const authKey = Object.keys(headers || {}).find((k) =&gt; k.toLowerCase() === 'authorization');
    const rawAuth = authKey ? headers[authKey] : null;
    if (!rawAuth || typeof rawAuth !== 'string' || !rawAuth.startsWith('Bearer ')) {
      return { ok: false, status: 401, error: 'UNAUTHENTICATED' };
    }
    const parts = rawAuth.slice(7).split('.');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      return { ok: false, status: 401, error: 'INVALID_TOKEN' };
    }
    if (!verifySignatureSafe(parts[0], parts[1])) {
      return { ok: false, status: 401, error: 'INVALID_TOKEN' };
    }
    let claims;
    try {
      claims = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    } catch {
      return { ok: false, status: 401, error: 'INVALID_TOKEN' };
    }
    if (!claims || typeof claims.sub !== 'number' || typeof claims.rv !== 'number' || typeof claims.exp !== 'number') {
      return { ok: false, status: 401, error: 'INVALID_TOKEN' };
    }
    const nowSec = Math.floor(Date.now() / 1000);
    if (claims.exp &lt;= nowSec) {
      return { ok: false, status: 401, error: 'TOKEN_EXPIRED' };
    }
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(claims.sub);
    if (!user) return { ok: false, status: 401, error: 'UNAUTHENTICATED' };
    <span class="tok-comment">// Immediate session/role revocation check on every request</span>
    if (user.role_version !== claims.rv) {
      return { ok: false, status: 401, error: 'SESSION_REVOKED' };
    }
    return { ok: true, user };
  }

  <span class="tok-comment">// Register all routes (every route goes through the central AuthN -&gt; Deny-by-Default -&gt; RBAC pipeline)</span>
  register('GET', /^&#92;/api&#92;/bookings&#92;/(?&lt;id&gt;[^/]+)$/, 'GET /api/bookings/:id', ({ user, params }) =&gt; {
    const id = parsePositiveIntId(params.id);
    if (!id) return { status: 400, body: { error: 'INVALID_ID' } };

    if (user.role === 'student') {
      const row = db
        .prepare('SELECT id, room, owner_id, tenant_id, department, purpose, status, pin_code, storage_key FROM bookings WHERE id = ? AND owner_id = ? AND tenant_id = ?')
        .get(id, user.id, user.tenant_id);
      <span class="tok-comment">// Consistent 404 prevents Existence Oracle</span>
      return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
    }
    if (user.role === 'lecturer') {
      const row = db
        .prepare('SELECT id, room, owner_id, tenant_id, department, purpose, status, storage_key FROM bookings WHERE id = ? AND tenant_id = ? AND department = ?')
        .get(id, user.tenant_id, user.department);
      if (!row) return { status: 404, body: { error: 'NOT_FOUND' } };
      return { status: 200, body: { ...row, pin_code: null } };
    }
    <span class="tok-comment">// Admin is still strictly scoped to their own tenant_id!</span>
    const row = db
      .prepare('SELECT id, room, owner_id, tenant_id, department, purpose, status, pin_code, storage_key FROM bookings WHERE id = ? AND tenant_id = ?')
      .get(id, user.tenant_id);
    return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
  });

  register('PATCH', /^&#92;/api&#92;/bookings&#92;/(?&lt;id&gt;[^/]+)$/, 'PATCH /api/bookings/:id', ({ user, params, body }) =&gt; {
    const id = parsePositiveIntId(params.id);
    if (!id) return { status: 400, body: { error: 'INVALID_ID' } };

    const parsed = parseWithAllowlist(body, BOOKING_UPDATE_SCHEMA);
    if (!parsed.ok) return formatValidationError(parsed);

    <span class="tok-comment">// Atomic record-level ownership + tenant check in SQL WHERE clause</span>
    const result =
      user.role === 'admin'
        ? db.prepare('UPDATE bookings SET purpose = ? WHERE id = ? AND tenant_id = ?').run(parsed.dto.purpose.trim(), id, user.tenant_id)
        : db.prepare('UPDATE bookings SET purpose = ? WHERE id = ? AND owner_id = ? AND tenant_id = ?').run(parsed.dto.purpose.trim(), id, user.id, user.tenant_id);

    if (result.changes === 0) return { status: 404, body: { error: 'NOT_FOUND' } };
    const updated = db.prepare('SELECT id, room, owner_id, tenant_id, department, purpose, status, storage_key FROM bookings WHERE id = ?').get(id);
    return { status: 200, body: updated };
  });

  register('POST', /^&#92;/api&#92;/bookings&#92;/bulk-delete$/, 'POST /api/bookings/bulk-delete', ({ user, body }) =&gt; {
    const parsed = parseWithAllowlist(body, {
      ids: (v) =&gt; Array.isArray(v) &amp;&amp; v.length &gt; 0 &amp;&amp; v.length &lt;= 50 &amp;&amp; v.every((x) =&gt; Number.isInteger(x) &amp;&amp; x &gt; 0),
    });
    if (!parsed.ok) return formatValidationError(parsed);

    const uniqueIds = [...new Set(parsed.dto.ids)];
    <span class="tok-comment">// Atomic transaction: reject the entire batch if ANY id is outside user's ownership/tenant</span>
    db.exec('BEGIN');
    try {
      const checkStmt =
        user.role === 'admin'
          ? db.prepare('SELECT id FROM bookings WHERE id = ? AND tenant_id = ?')
          : db.prepare('SELECT id FROM bookings WHERE id = ? AND owner_id = ? AND tenant_id = ?');

      for (const id of uniqueIds) {
        const owned = user.role === 'admin' ? checkStmt.get(id, user.tenant_id) : checkStmt.get(id, user.id, user.tenant_id);
        if (!owned) {
          db.exec('ROLLBACK');
          return { status: 403, body: { error: 'BULK_OWNERSHIP_DENIED' } };
        }
      }

      const delStmt =
        user.role === 'admin'
          ? db.prepare('DELETE FROM bookings WHERE id = ? AND tenant_id = ?')
          : db.prepare('DELETE FROM bookings WHERE id = ? AND owner_id = ? AND tenant_id = ?');
      let deleted = 0;
      for (const id of uniqueIds) {
        deleted += (user.role === 'admin' ? delStmt.run(id, user.tenant_id) : delStmt.run(id, user.id, user.tenant_id)).changes;
      }
      db.exec('COMMIT');
      return { status: 200, body: { deleted } };
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  });

  register('POST', /^&#92;/api&#92;/uploads&#92;/complete$/, 'POST /api/uploads/complete', ({ user, body }) =&gt; {
    const parsed = parseWithAllowlist(body, { storageKey: (v) =&gt; typeof v === 'string' &amp;&amp; v.length &gt; 0 });
    if (!parsed.ok) return formatValidationError(parsed);

    if (!keyBelongsToUser(parsed.dto.storageKey, user.id)) {
      return { status: 403, body: { error: 'KEY_NOT_OWNED' } };
    }
    return { status: 200, body: { queued: true, storageKey: parsed.dto.storageKey, ownerId: user.id } };
  });

  register('GET', /^&#92;/api&#92;/me$/, 'GET /api/me', ({ user }) =&gt; {
    return { status: 200, body: toPublicUser(user) };
  });

  register('PATCH', /^&#92;/api&#92;/me$/, 'PATCH /api/me', ({ user, body }) =&gt; {
    const parsed = parseWithAllowlist(body, PROFILE_UPDATE_SCHEMA);
    if (!parsed.ok) return formatValidationError(parsed);

    db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(parsed.dto.displayName.trim(), user.id);
    const fresh = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    return { status: 200, body: toPublicUser(fresh) };
  });

  register('GET', /^&#92;/api&#92;/admin&#92;/audit-logs$/, 'GET /api/admin/audit-logs', ({ user }) =&gt; {
    return {
      status: 200,
      body: { tenantId: user.tenant_id, logs: ['2026-11-28 admin_huy rotated DB key', '2026-11-29 backup OK'] },
    };
  });

  register('POST', /^&#92;/api&#92;/admin&#92;/export-csv$/, 'POST /api/admin/export-csv', ({ user }) =&gt; {
    const rows = db.prepare('SELECT id, username, role, tenant_id FROM users WHERE tenant_id = ?').all(user.tenant_id);
    return { status: 200, body: { tenantId: user.tenant_id, exportedRows: rows.length } };
  });

  <span class="tok-comment">// Deliberately registered WITHOUT a ROUTE_POLICIES entry to test deny-by-default!</span>
  register('GET', /^&#92;/api&#92;/admin&#92;/shadow-debug$/, 'GET /api/admin/shadow-debug', () =&gt; {
    return { status: 200, body: { debug: 'should never be reachable without policy' } };
  });

  function request({ method, path: rawPath, headers = {}, body = null }) {
    <span class="tok-comment">// Ignore X-HTTP-Method-Override completely; normalize method &amp; path</span>
    const upperMethod = String(method || '').toUpperCase();
    const cleanPath = normalizePath(rawPath);

    let matchedRoute = null;
    let matchedParams = {};
    let pathMatchedOtherMethod = false;

    for (const r of routes) {
      const m = cleanPath.match(r.pattern);
      if (m) {
        if (r.method === upperMethod) {
          matchedRoute = r;
          matchedParams = m.groups || {};
          break;
        }
        pathMatchedOtherMethod = true;
      }
    }

    if (!matchedRoute) {
      if (pathMatchedOtherMethod) return { status: 405, body: { error: 'METHOD_NOT_ALLOWED' } };
      return { status: 404, body: { error: 'ROUTE_NOT_FOUND' } };
    }

    <span class="tok-comment">// Layer 1: Authenticate FIRST (401 before 403)</span>
    const auth = authenticate(headers);
    if (!auth.ok) return { status: auth.status, body: { error: auth.error } };

    <span class="tok-comment">// Layer 2: Central Deny-by-Default Policy Lookup (even admin is denied if policy is missing!)</span>
    const policy = ROUTE_POLICIES[matchedRoute.routeKey];
    if (!policy) {
      internalLogs.push(&#96;[INTERNAL] POLICY_MISSING route=&#36;{matchedRoute.routeKey} user=&#36;{auth.user.username}&#96;);
      return { status: 403, body: { error: 'FORBIDDEN' } };
    }

    <span class="tok-comment">// Layer 3: Permission-based RBAC check from live DB role</span>
    const perms = ROLE_PERMISSIONS[auth.user.role];
    if (!perms || !perms.has(policy.permission)) {
      return { status: 403, body: { error: 'FORBIDDEN' } };
    }

    <span class="tok-comment">// Layer 4: Handler performs record-level ownership/tenant/ABAC + allowlist DTO checks</span>
    return matchedRoute.handler({ user: auth.user, params: matchedParams, body });
  }

  return {
    db,
    issueToken,
    demoteUser,
    listRoutes: () =&gt; routes.map((r) =&gt; r.routeKey),
    getInternalLogs: () =&gt; [...internalLogs],
    request,
  };
}

<span class="tok-comment">// Only run the verification printout when executed directly (not when imported by tests)</span>
if (process.argv[1] &amp;&amp; path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const app = createHardenedLabFlowApp();
  try {
    const anToken = app.issueToken(1);
    const lanToken = app.issueToken(3);
    const adminToken = app.issueToken(4);
    const exAdminOldToken = app.issueToken(6);
    app.demoteUser(6, 'student');

    console.log('=== [1] IDOR / BOLA BLOCKED ===');
    console.log('an reads binh 102:', app.request({ method: 'GET', path: '/api/bookings/102', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } }));
    console.log('co_lan reads SE 102 (PIN masked):', app.request({ method: 'GET', path: '/api/bookings/102', headers: { authorization: &#96;Bearer &#36;{lanToken}&#96; } }).body);
    console.log('admin_huy (t1) reads chi_t2 201 (t2):', app.request({ method: 'GET', path: '/api/bookings/201', headers: { authorization: &#96;Bearer &#36;{adminToken}&#96; } }));
    console.log('an claims binh storageKey:', app.request({ method: 'POST', path: '/api/uploads/complete', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; }, body: { storageKey: 'u2/report-102.pdf' } }));
    console.log('an bulk-deletes [101, 102]:', app.request({ method: 'POST', path: '/api/bookings/bulk-delete', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; }, body: { ids: [101, 102] } }));
    console.log('Bookings still intact after rolled-back bulk delete:', app.db.prepare('SELECT id FROM bookings ORDER BY id').all().map((r) =&gt; r.id));

    console.log('&#92;n=== [2] RBAC / BFLA, DENY-BY-DEFAULT &amp; STALE/EXPIRED TOKEN BLOCKED ===');
    console.log('an spoofs x-user-role=admin:', app.request({ method: 'GET', path: '/api/admin/audit-logs', headers: { authorization: &#96;Bearer &#36;{anToken}&#96;, 'x-user-role': 'admin' } }));
    console.log('an calls /api/admin/export-csv:', app.request({ method: 'POST', path: '/api/admin/export-csv', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } }));
    console.log('ex_admin uses stale rv=1 token:', app.request({ method: 'GET', path: '/api/admin/audit-logs', headers: { authorization: &#96;Bearer &#36;{exAdminOldToken}&#96; } }));
    const expiredAnToken = app.issueToken(1, { ttlSeconds: -60 });
    console.log('an uses expired token (exp &lt; now):', app.request({ method: 'GET', path: '/api/me', headers: { authorization: &#96;Bearer &#36;{expiredAnToken}&#96; } }));
    console.log('admin calls unconfigured /api/admin/shadow-debug:', app.request({ method: 'GET', path: '/api/admin/shadow-debug', headers: { authorization: &#96;Bearer &#36;{adminToken}&#96; } }));
    console.log('Internal policy logs:', app.getInternalLogs());

    console.log('&#92;n=== [3] MASS ASSIGNMENT, PROTOTYPE POLLUTION &amp; DATA LEAK BLOCKED ===');
    console.log('GET /api/me (clean DTO):', app.request({ method: 'GET', path: '/api/me', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } }).body);
    const hostileMe = JSON.parse('{"displayName":"An VIP","role":"admin","quota_hours":999,"__proto__":{"isAdmin":true}}');
    console.log('PATCH /api/me with role+__proto__:', app.request({ method: 'PATCH', path: '/api/me', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; }, body: hostileMe }));
    console.log('PATCH /api/bookings/101 with status+owner_id:', app.request({ method: 'PATCH', path: '/api/bookings/101', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; }, body: { purpose: 'Demo', status: 'APPROVED', owner_id: 2 } }));
    console.log('Object.prototype.isAdmin:', ({}).isAdmin);
  } finally {
    app.db.close();
  }
}</code></pre>

<div class="out">=== [1] IDOR / BOLA BLOCKED ===
an reads binh 102: { status: 404, body: { error: 'NOT_FOUND' } }
co_lan reads SE 102 (PIN masked): {
  id: 102,
  room: 'Lab-B302',
  owner_id: 2,
  tenant_id: 't1',
  department: 'SE',
  purpose: 'Capstone hardware test',
  status: 'APPROVED',
  storage_key: 'u2/report-102.pdf',
  pin_code: null
}
admin_huy (t1) reads chi_t2 201 (t2): { status: 404, body: { error: 'NOT_FOUND' } }
an claims binh storageKey: { status: 403, body: { error: 'KEY_NOT_OWNED' } }
an bulk-deletes [101, 102]: { status: 403, body: { error: 'BULK_OWNERSHIP_DENIED' } }
Bookings still intact after rolled-back bulk delete: [ 101, 102, 201 ]

=== [2] RBAC / BFLA, DENY-BY-DEFAULT &amp; STALE/EXPIRED TOKEN BLOCKED ===
an spoofs x-user-role=admin: { status: 403, body: { error: 'FORBIDDEN' } }
an calls /api/admin/export-csv: { status: 403, body: { error: 'FORBIDDEN' } }
ex_admin uses stale rv=1 token: { status: 401, body: { error: 'SESSION_REVOKED' } }
an uses expired token (exp &lt; now): { status: 401, body: { error: 'TOKEN_EXPIRED' } }
admin calls unconfigured /api/admin/shadow-debug: { status: 403, body: { error: 'FORBIDDEN' } }
Internal policy logs: [
  '[INTERNAL] POLICY_MISSING route=GET /api/admin/shadow-debug user=admin_huy'
]

=== [3] MASS ASSIGNMENT, PROTOTYPE POLLUTION &amp; DATA LEAK BLOCKED ===
GET /api/me (clean DTO): {
  id: 1,
  username: 'an',
  displayName: 'Nguyen Van An',
  role: 'student',
  department: 'SE',
  tenantId: 't1',
  quotaHours: 4
}
PATCH /api/me with role+__proto__: {
  status: 400,
  body: {
    error: 'UNKNOWN_FIELDS',
    fields: [ 'role', 'quota_hours', '__proto__' ]
  }
}
PATCH /api/bookings/101 with status+owner_id: {
  status: 400,
  body: { error: 'UNKNOWN_FIELDS', fields: [ 'status', 'owner_id' ] }
}
Object.prototype.isAdmin: undefined</div>

<p>Now run the automated 10-point grading suite (<code>chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</code>) using <code>node --test --test-reporter=spec chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Run: node --test --test-reporter=spec chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Lab 3 Automated Grading Suite (10 criteria = 10.0 points).</span>
<span class="tok-comment">// When grading your own fix, change line 13 to import from './my-fix.mjs'.</span>
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AUTHZ_MATRIX,
  createHardenedLabFlowApp,
  keyBelongsToUser,
  parseWithAllowlist,
  toPublicUser,
} from './02-loi-giai-va-chuan.mjs';

function buildPersonas(app) {
  const revokedToken = app.issueToken(6);
  app.demoteUser(6, 'student');
  return {
    anon: {},
    student_owner: { authorization: &#96;Bearer &#36;{app.issueToken(1)}&#96; },
    student_other: { authorization: &#96;Bearer &#36;{app.issueToken(2)}&#96; },
    lecturer_se: { authorization: &#96;Bearer &#36;{app.issueToken(3)}&#96; },
    admin_t1: { authorization: &#96;Bearer &#36;{app.issueToken(4)}&#96; },
    revoked_admin: { authorization: &#96;Bearer &#36;{revokedToken}&#96; },
  };
}

describe('Lab 3 — Chapter 3 Broken Access Control &amp; Authz Matrix (10/10 Rubric)', () =&gt; {
  it('1. Blocks IDOR &amp; cross-tenant reads with consistent 404 and masks PIN for lecturers (Lesson 3.1)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const own = app.request({ method: 'GET', path: '/api/bookings/101', headers: p.student_owner });
      assert.equal(own.status, 200);
      assert.equal(own.body.pin_code, '4190');

      const other = app.request({ method: 'GET', path: '/api/bookings/102', headers: p.student_owner });
      const missing = app.request({ method: 'GET', path: '/api/bookings/999', headers: p.student_owner });
      assert.equal(other.status, 404);
      assert.deepEqual(other.body, missing.body, 'Cross-user 404 must match non-existent ID to avoid Existence Oracle');

      const lecturerSameDept = app.request({ method: 'GET', path: '/api/bookings/102', headers: p.lecturer_se });
      assert.equal(lecturerSameDept.status, 200);
      assert.equal(lecturerSameDept.body.pin_code, null, 'Lecturer view must mask sensitive room PIN');

      const crossTenantAdmin = app.request({ method: 'GET', path: '/api/bookings/201', headers: p.admin_t1 });
      assert.equal(crossTenantAdmin.status, 404, 'Tenant t1 admin must not read tenant t2 booking');
    } finally {
      app.db.close();
    }
  });

  it('2. Blocks atomic Bulk IDOR (zero partial deletes) and foreign storageKey claims (Lesson 3.1)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const bulkMixed = app.request({
        method: 'POST',
        path: '/api/bookings/bulk-delete',
        headers: p.student_owner,
        body: { ids: [101, 102] },
      });
      assert.equal(bulkMixed.status, 403);
      assert.equal(bulkMixed.body.error, 'BULK_OWNERSHIP_DENIED');

      const remaining = app.db.prepare('SELECT id FROM bookings WHERE id IN (101, 102) ORDER BY id').all().map((r) =&gt; r.id);
      assert.deepEqual(remaining, [101, 102], 'Failed bulk delete must roll back completely');

      const badKey = app.request({
        method: 'POST',
        path: '/api/uploads/complete',
        headers: p.student_owner,
        body: { storageKey: 'u2/report-102.pdf' },
      });
      assert.equal(badKey.status, 403);
      assert.equal(badKey.body.error, 'KEY_NOT_OWNED');
      assert.equal(keyBelongsToUser('u1/../u2/report-102.pdf', 1), false);
      assert.equal(keyBelongsToUser('u1/report-101.pdf', 1), true);
    } finally {
      app.db.close();
    }
  });

  it('3. Blocks BFLA, spoofed x-user-role headers, and unguarded secondary routes (Lesson 3.2)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const anonRes = app.request({ method: 'GET', path: '/api/admin/audit-logs', headers: { 'x-user-role': 'admin' } });
      assert.equal(anonRes.status, 401);

      const spoofRes = app.request({
        method: 'GET',
        path: '/api/admin/audit-logs',
        headers: { ...p.student_owner, 'x-user-role': 'admin', 'x-user-id': '4' },
      });
      assert.equal(spoofRes.status, 403);

      const exportStudent = app.request({ method: 'POST', path: '/api/admin/export-csv', headers: p.student_owner });
      assert.equal(exportStudent.status, 403);

      const exportAdmin = app.request({ method: 'POST', path: '/api/admin/export-csv', headers: p.admin_t1 });
      assert.equal(exportAdmin.status, 200);
      assert.equal(exportAdmin.body.tenantId, 't1');
    } finally {
      app.db.close();
    }
  });

  it('4. Enforces Deny-by-Default on routes missing policy with generic 403 + internal log (Lesson 3.2)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const anonShadow = app.request({ method: 'GET', path: '/api/admin/shadow-debug', headers: p.anon });
      assert.equal(anonShadow.status, 401, 'AuthN must still run before policy check');

      const adminShadow = app.request({ method: 'GET', path: '/api/admin/shadow-debug', headers: p.admin_t1 });
      assert.equal(adminShadow.status, 403, 'Even admin must be denied on a route without explicit policy');
      assert.equal(adminShadow.body.error, 'FORBIDDEN', 'Client response must stay generic');
      assert.ok(
        app.getInternalLogs().some((line) =&gt; line.includes('POLICY_MISSING') &amp;&amp; line.includes('GET /api/admin/shadow-debug')),
        'Internal log must record POLICY_MISSING for ops debugging'
      );
    } finally {
      app.db.close();
    }
  });

  it('5. Immediately revokes stale tokens on role_version bump, rejects expired tokens and tampered signatures (Lesson 3.2)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const stale = app.request({ method: 'GET', path: '/api/admin/audit-logs', headers: p.revoked_admin });
      assert.equal(stale.status, 401);
      assert.equal(stale.body.error, 'SESSION_REVOKED');

      const expiredToken = app.issueToken(1, { ttlSeconds: -60 });
      const expired = app.request({
        method: 'GET',
        path: '/api/me',
        headers: { authorization: &#96;Bearer &#36;{expiredToken}&#96; },
      });
      assert.equal(expired.status, 401);
      assert.equal(expired.body.error, 'TOKEN_EXPIRED');

      const validToken = app.issueToken(4);
      const tampered = validToken.slice(0, -1) + (validToken.endsWith('A') ? 'B' : 'A');
      const forged = app.request({
        method: 'GET',
        path: '/api/admin/audit-logs',
        headers: { authorization: &#96;Bearer &#36;{tampered}&#96; },
      });
      assert.equal(forged.status, 401);
      assert.equal(forged.body.error, 'INVALID_TOKEN');
    } finally {
      app.db.close();
    }
  });

  it('6. Blocks Mass Assignment on profile &amp; booking updates and verifies DB columns unchanged (Lesson 3.3)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const badProfile = app.request({
        method: 'PATCH',
        path: '/api/me',
        headers: p.student_owner,
        body: { displayName: 'An Hacker', role: 'admin', quota_hours: 999 },
      });
      assert.equal(badProfile.status, 400);
      assert.equal(badProfile.body.error, 'UNKNOWN_FIELDS');

      const dbUser = app.db.prepare('SELECT role, quota_hours FROM users WHERE id = 1').get();
      assert.equal(dbUser.role, 'student');
      assert.equal(dbUser.quota_hours, 4);

      const badBooking = app.request({
        method: 'PATCH',
        path: '/api/bookings/101',
        headers: p.student_owner,
        body: { purpose: 'Trying self-approve', status: 'APPROVED', owner_id: 2 },
      });
      assert.equal(badBooking.status, 400);
      assert.equal(badBooking.body.error, 'UNKNOWN_FIELDS');

      const dbBooking = app.db.prepare('SELECT status, owner_id FROM bookings WHERE id = 101').get();
      assert.equal(dbBooking.status, 'PENDING');
      assert.equal(dbBooking.owner_id, 1);
    } finally {
      app.db.close();
    }
  });

  it('7. Blocks Prototype Pollution keys and prevents Excessive Data Exposure via DTO projection (Lesson 3.3)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const protoPayload = JSON.parse('{"displayName":"An","__proto__":{"isAdmin":true}}');
      const res = app.request({ method: 'PATCH', path: '/api/me', headers: p.student_owner, body: protoPayload });
      assert.equal(res.status, 400);
      assert.equal(({}).isAdmin, undefined, 'Object.prototype must never be polluted');

      const parsedHelper = parseWithAllowlist(protoPayload, { displayName: (v) =&gt; typeof v === 'string' });
      assert.equal(parsedHelper.ok, false);

      const me = app.request({ method: 'GET', path: '/api/me', headers: p.student_owner });
      assert.equal(me.status, 200);
      assert.equal('password_hash' in me.body, false, 'password_hash must never be returned');
      assert.equal('internal_note' in me.body, false, 'internal_note must never be returned');
      const projected = toPublicUser({ id: 1, username: 'an', display_name: 'An', role: 'student', department: 'SE', tenant_id: 't1', quota_hours: 4, password_hash: 'x', internal_note: 'y' });
      assert.equal('password_hash' in projected, false);
    } finally {
      app.db.close();
    }
  });

  it('8. Passes the full Role x Endpoint Authorisation Matrix (9 routes x 6 personas = 54 exact checks) (Lesson 3.4)', () =&gt; {
    let checked = 0;
    for (const row of AUTHZ_MATRIX) {
      for (const [personaName, expectedStatus] of Object.entries(row.expected)) {
        const app = createHardenedLabFlowApp();
        try {
          const personas = buildPersonas(app);
          const res = app.request({
            method: row.method,
            path: row.path,
            headers: personas[personaName],
            body: row.body ?? null,
          });
          assert.equal(
            res.status,
            expectedStatus,
            &#96;Matrix mismatch for [&#36;{personaName}] on &#36;{row.routeKey}: expected &#36;{expectedStatus}, got &#36;{res.status}&#96;
          );
          checked++;
        } finally {
          app.db.close();
        }
      }
    }
    assert.equal(checked, 54, 'All 9 routes x 6 personas must be verified');
  });

  it('9. Route Coverage Gate fails immediately if any registered route is omitted from AUTHZ_MATRIX (Lesson 3.4)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const registered = new Set(app.listRoutes());
      const tested = new Set(AUTHZ_MATRIX.map((r) =&gt; r.routeKey));
      const missingFromMatrix = [...registered].filter((k) =&gt; !tested.has(k));
      assert.deepEqual(
        missingFromMatrix,
        [],
        &#96;Every registered route must be listed in AUTHZ_MATRIX; missing: &#36;{missingFromMatrix.join(', ')}&#96;
      );
    } finally {
      app.db.close();
    }
  });

  it('10. Hardens path normalization, ignores X-HTTP-Method-Override, returns 405, and validates IDs (Lesson 3.4)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const upperSlash = app.request({ method: 'GET', path: '/API/Admin/Audit-Logs///', headers: p.student_owner });
      assert.equal(upperSlash.status, 403);

      const overrideAttempt = app.request({
        method: 'DELETE',
        path: '/api/admin/audit-logs',
        headers: { ...p.admin_t1, 'x-http-method-override': 'GET' },
      });
      assert.equal(overrideAttempt.status, 405);

      const badId = app.request({ method: 'GET', path: '/api/bookings/101,102', headers: p.student_owner });
      assert.equal(badId.status, 400);
      assert.equal(badId.body.error, 'INVALID_ID');
    } finally {
      app.db.close();
    }
  });
});</code></pre>

<div class="out">▶ Lab 3 — Chapter 3 Broken Access Control &amp; Authz Matrix (10/10 Rubric)
  ✔ 1. Blocks IDOR &amp; cross-tenant reads with consistent 404 and masks PIN for lecturers (Lesson 3.1) (3.163083ms)
  ✔ 2. Blocks atomic Bulk IDOR (zero partial deletes) and foreign storageKey claims (Lesson 3.1) (0.778458ms)
  ✔ 3. Blocks BFLA, spoofed x-user-role headers, and unguarded secondary routes (Lesson 3.2) (0.561042ms)
  ✔ 4. Enforces Deny-by-Default on routes missing policy with generic 403 + internal log (Lesson 3.2) (0.383417ms)
  ✔ 5. Immediately revokes stale tokens on role_version bump, rejects expired tokens and tampered signatures (Lesson 3.2) (0.355291ms)
  ✔ 6. Blocks Mass Assignment on profile &amp; booking updates and verifies DB columns unchanged (Lesson 3.3) (0.442792ms)
  ✔ 7. Blocks Prototype Pollution keys and prevents Excessive Data Exposure via DTO projection (Lesson 3.3) (0.392709ms)
  ✔ 8. Passes the full Role x Endpoint Authorisation Matrix (9 routes x 6 personas = 54 exact checks) (Lesson 3.4) (9.624583ms)
  ✔ 9. Route Coverage Gate fails immediately if any registered route is omitted from AUTHZ_MATRIX (Lesson 3.4) (0.241292ms)
  ✔ 10. Hardens path normalization, ignores X-HTTP-Method-Override, returns 405, and validates IDs (Lesson 3.4) (0.321917ms)
✔ Lab 3 — Chapter 3 Broken Access Control &amp; Authz Matrix (10/10 Rubric) (17.169625ms)
ℹ tests 10
ℹ suites 1
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 80.483291</div>

<h3>🚀 Stretch challenges (for learners pushing further)</h3>
<ul>
  <li><strong>Stretch 1 — Add an ABAC (department &amp; tenant) approval route:</strong> add a new route <code>POST /api/bookings/:id/approve</code> with permission <code>booking:approve</code> granted to <code>lecturer</code> and <code>admin</code>, enforcing that lecturers may only approve bookings in their own <code>tenant_id</code> <em>and</em> <code>department</code> (cross-department lecturers receive <code>403</code>). Watch Test #9 (Route Coverage Gate) turn red until you also add the new route to <code>AUTHZ_MATRIX</code>!</li>
  <li><strong>Stretch 2 — Wrap <code>createHardenedLabFlowApp()</code> in a real local <code>node:http</code> server on a free loopback port (for example <code>127.0.0.1:18535</code>):</strong> forward HTTP method, path, headers, and JSON body into <code>app.request(...)</code> and replay requests with <code>curl</code> or Burp Suite Repeater locally to observe real HTTP <code>401</code>/<code>403</code>/<code>404</code>/<code>405</code> status lines.</li>
  <li><strong>Stretch 3 — Add PostgreSQL Row-Level Security (RLS) as a database-level second wall:</strong> in your own PostgreSQL project (<a href="/courses/prisma-orm">Prisma ORM course</a>), wrap tenant queries in a transaction setting <code>SET LOCAL app.current_tenant = ...</code> and create an RLS policy so even a forgotten <code>WHERE tenant_id = ?</code> in application code can never leak cross-tenant rows.</li>
</ul>

<h3>🛠 Project Milestone 3 — Access Control Fortress &amp; Authz Matrix for your course-long project</h3>
<p>Now apply all four Chapter 3 pillars directly to the course-long topic you registered in <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a> and <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>. You will construct a 4-layer <strong>Access Control Fortress</strong> inside your repository and document it alongside Milestones 1 and 2.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Live AuthN &amp; Revocation</span><span class="lz-v">Never read roles or user IDs from client headers/bodies; verify tokens cryptographically and compare <code>role_version</code> (or session state) on every protected route and refresh flow so demotions and password changes take effect immediately.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Deny-by-Default RBAC</span><span class="lz-v">Separate roles from granular permissions in a central frozen policy table; deny any route missing an explicit policy (returning generic <code>403</code> to clients and logging <code>POLICY_MISSING</code> internally) instead of relying on hidden frontend buttons.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Strict Allowlist DTOs &amp; Projections</span><span class="lz-v">Parse every <code>POST</code>/<code>PUT</code>/<code>PATCH</code> payload with an allowlist schema (Zod <code>.strict()</code>, NestJS <code>ValidationPipe</code>, or Java <code>record</code> + <code>fail-on-unknown-properties=true</code>) blocking unknown/prototype keys, and pass every response through an explicit output DTO.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Record/Tenant Scoping &amp; CI Matrix</span><span class="lz-v">Push <code>owner_id</code>/<code>tenant_id</code> predicates into SQL <code>WHERE</code> clauses and atomic bulk transactions; lock every route with an automated Role &times; Endpoint matrix and a Route Coverage Gate in CI (<a href="/courses/testing">Testing</a> &amp; <a href="/courses/devsecops">DevSecOps</a>).</span></div>
</div>

<h4>What Project Milestone 3 means for each suggested topic</h4>
<table>
  <thead>
    <tr><th>#</th><th>Course-long project topic</th><th>Concrete Milestone 3 hardening deliverables</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — Campus Lab Room &amp; Equipment Booking API</strong></td><td>Scope bookings/uploads by <code>owner_id</code> + <code>tenant_id</code> (consistent 404); mask room PINs for same-department lecturers; enforce atomic bulk-delete; block Mass Assignment on <code>status</code>/<code>role</code>; ship a full Role &times; Endpoint matrix + Route Coverage Gate in CI.</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Mini Course Store &amp; Assignment Portal</strong></td><td>Block IDOR on student submissions and grades (<code>WHERE id = ? AND student_id = ?</code>); prevent students from setting <code>grade</code>, <code>enrolled</code>, or <code>role</code> via Mass Assignment; require explicit instructor/admin permissions on course publishing and CSV export; add matrix tests.</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Campus Points Wallet &amp; Demo Canteen Payments</strong></td><td>Prevent users from reading other wallets/transactions by ID (IDOR) or modifying <code>balance</code>, <code>daily_limit</code>, or <code>status</code> via Mass Assignment; enforce atomic ownership checks on batch refunds; revoke old tokens immediately when an account is frozen or role changes.</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Student Q&amp;A &amp; Markdown Study Notes Network</strong></td><td>Enforce ownership checks on editing/deleting posts, private drafts, and uploaded attachment keys; separate <code>member</code> / <code>moderator</code> / <code>admin</code> permissions with deny-by-default; strip <code>is_verified</code>, <code>reputation</code>, and <code>password_hash</code> via strict input/output DTOs.</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Small Clinic Appointment &amp; Patient Portal</strong></td><td>Strictly isolate patient records by <code>patient_id</code> and assigned doctor/clinic <code>tenant_id</code>; prevent patients from accessing other patients' medical notes (404) or editing appointment <code>status</code>/<code>fee</code>; log <code>POLICY_MISSING</code> on any unconfigured admin route; run CI matrix tests.</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Team Project File &amp; Link Sharing Portal</strong></td><td>Validate object-storage keys with <code>keyBelongsToUser</code> / team membership before completing uploads or queueing cleanup jobs; enforce workspace-scoped roles (<code>viewer</code> / <code>editor</code> / <code>owner</code>); prevent role escalation via Mass Assignment; lock every route with a coverage gate.</td></tr>
    <tr><td>7</td><td><strong>Self-chosen topic (registered by you)</strong></td><td>Harden at least 1 record-ownership endpoint (+ bulk or file-key endpoint), 1 central deny-by-default RBAC table with <code>role_version</code> revocation, 1 strict allowlist input + output DTO pair, and 1 automated Role &times; Endpoint matrix + Route Coverage Gate; document in <code>docs/milestone-3-access-control.md</code>.</td></tr>
  </tbody>
</table>

<h4>Submittable deliverables &amp; Milestone 3 completion criteria</h4>
<div class="callout ok">
  <p><strong>🎯 Done when (Project Milestone 3):</strong></p>
  <ul>
    <li>Your repository has a commit or tag (for example <code>milestone-3-access-control</code>) containing centralized permission policies, record/tenant-scoped queries, strict allowlist input/output DTOs, and live session/role revocation.</li>
    <li>CI runs your automated <strong>Role &times; Endpoint authorisation matrix</strong> plus a <strong>Route Coverage Gate</strong> against real middleware and a test database — and fails immediately if any route is added without matrix coverage or any unauthorized persona gets <code>200</code>.</li>
    <li><code>docs/milestone-3-access-control.md</code> includes: (a) your complete Role &times; Endpoint matrix table, (b) before/after local proof of at least two blocked attacks (IDOR/BFLA/Mass Assignment), and (c) your revocation strategy when a user is demoted or changes password.</li>
    <li>All automated security regression tests pass locally and in CI with <strong>0 failures</strong>.</li>
  </ul>
</div>
<p>Once Milestone 3 is complete, head to <a href="/courses/web-security/learn?lessonSlug=sec-3-6-quiz">Lesson 3.6 — Chapter 3 Quiz (8 questions)</a> to lock in your reflexes before moving into <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Chapter 4 — Authentication and sessions</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/sec-3-5-lab/01-starter-lo-hong.mjs</code> on your machine and confirm all four vulnerable sections (<code>[1]</code> through <code>[4]</code>) print as expected — especially seeing happy-path checks report <code>3/3 GREEN</code> while 11 access-control flaws succeed.</li>
    <li>Create <code>chay/sec-3-5-lab/my-fix.mjs</code> from the 7-export starter skeleton above (<code>ROLE_PERMISSIONS</code>, <code>ROUTE_POLICIES</code>, <code>AUTHZ_MATRIX</code>, <code>parseWithAllowlist</code>, <code>toPublicUser</code>, <code>keyBelongsToUser</code>, <code>createHardenedLabFlowApp</code>) and implement your own fixes before inspecting <code>02-loi-giai-va-chuan.mjs</code>.</li>
    <li>Run <code>node --test --test-reporter=spec chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</code> against the reference solution, then change line 13 of <code>03-bo-test-cham-diem.mjs</code> to import from <code>'./my-fix.mjs'</code> and verify your own code achieves <strong>10/10</strong> passing tests.</li>
    <li>Prove your Route Coverage Gate truly catches drift: in <code>02-loi-giai-va-chuan.mjs</code>, temporarily add a dummy route with <code>register('GET', /^&#92;/api&#92;/admin&#92;/temp-export$/, 'GET /api/admin/temp-export', () =&gt; ({ status: 200, body: {} }))</code> without adding it to <code>AUTHZ_MATRIX</code>, then re-run <code>03-bo-test-cham-diem.mjs</code>. Confirm Test #9 immediately turns <strong>red</strong> (<code>pass 9, fail 1</code>) naming <code>GET /api/admin/temp-export</code>, then remove the dummy route so all 10 tests turn green again.</li>
  </ol>
  <p><strong>Done when:</strong> you have reproduced all 4 attack chains in <code>01-starter-lo-hong.mjs</code>, watched Test #9 catch an untracked route live, and finished with <code>tests 10, pass 10, fail 0</code> on <code>03-bo-test-cham-diem.mjs</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">IDOR / BOLA (Insecure Direct Object Reference / Broken Object Level Authorization)</span><span class="v">Accessing, modifying, or deleting another user's or tenant's record by changing an identifier (URL ID, array element, or storage key) when the server skips object-level ownership checks.</span></div>
  <div class="kv"><span class="k">Existence Oracle</span><span class="v">Returning different status codes (such as <code>403</code> vs. <code>404</code>) that let an attacker enumerate which private record IDs exist in the database.</span></div>
  <div class="kv"><span class="k">BFLA (Broken Function Level Authorization)</span><span class="v">Calling an administrative or higher-privilege endpoint directly because the backend only hid UI buttons or forgot to check permissions on secondary routes.</span></div>
  <div class="kv"><span class="k">Deny-by-Default (Fail Closed)</span><span class="v">A central policy architecture that rejects every request unless an explicit route policy and matching permission grant access — blocking unconfigured routes even for admins.</span></div>
  <div class="kv"><span class="k">ABAC (Attribute-Based Access Control)</span><span class="v">An access-control model that decides access using dynamic attributes of the user, resource, or context (for example, a lecturer can only view or approve bookings in the same <code>tenant_id</code> and <code>department</code>), extending RBAC which only checks static roles.</span></div>
  <div class="kv"><span class="k">Role Version Revocation (<code>role_version</code>)</span><span class="v">Storing a monotonic integer version in the database and token claim so demoting a user or changing a password invalidates old tokens immediately on the next request.</span></div>
  <div class="kv"><span class="k">BOPLA (Mass Assignment <code>CWE-915</code> &amp; Excessive Data Exposure)</span><span class="v">Object property-level flaws on both input (accepting unauthorized model fields like <code>role</code>, <code>quota_hours</code>, or <code>status</code>) and output (leaking internal columns like <code>password_hash</code>).</span></div>
  <div class="kv"><span class="k">Prototype Pollution (<code>CWE-1321</code>)</span><span class="v">A JavaScript-specific flaw (distinct from <code>CWE-915</code> Mass Assignment/BOPLA) where unsafe recursive merges (<code>deepMerge</code>) copy <code>__proto__</code>, <code>constructor</code>, or <code>prototype</code> keys onto <code>Object.prototype</code>, affecting every object in the process.</span></div>
  <div class="kv"><span class="k">Authorisation Matrix (Role &times; Endpoint)</span><span class="v">A data-driven automated test table asserting exact HTTP status codes and database side effects across every endpoint and every caller persona.</span></div>
  <div class="kv"><span class="k">Route Coverage Gate</span><span class="v">An automated CI check comparing all registered application routes against the authorisation matrix and failing the build if any route is missing.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Parameterized SQL closes SQL injection, not Broken Access Control — every object lookup, update, bulk action, and storage-key claim must verify <code>owner_id</code> and <code>tenant_id</code> atomically in the backend.</li>
  <li>Hiding UI buttons is UX, never security: enforce permission-based RBAC through a single central deny-by-default pipeline on the server, never trust client-supplied role headers, and verify <code>role_version</code> so revoked tokens die immediately.</li>
  <li>Defend both directions of BOPLA by parsing incoming JSON through a strict allowlist DTO (rejecting unknown and prototype-pollution keys with <code>400</code>) and mapping outgoing rows through an explicit Response Projection.</li>
  <li>Happy-path tests create a dangerous illusion of safety — lock every route with an automated Role &times; Endpoint matrix asserting exact status codes and database state, backed by a Route Coverage Gate in CI.</li>
  <li>Normalize paths, ignore <code>X-HTTP-Method-Override</code>, return <code>405</code> for disallowed HTTP methods, and reject malformed IDs so routing quirks cannot bypass your authorisation layer.</li>
  <li>Completing Project Milestone 3 installs all four Chapter 3 guardrails into your own repository before taking <a href="/courses/web-security/learn?lessonSlug=sec-3-6-quiz">Lesson 3.6 Quiz</a> and entering <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Chapter 4 (Authentication &amp; Sessions)</a>.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A01 Broken Access Control</span><span class="lc-sub">Official OWASP Top 10:2025 specification explaining why Broken Access Control remains the #1 web application security risk.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Authorization Cheat Sheet</span><span class="lc-sub">Production blueprint for deny-by-default middleware, RBAC/ABAC separation, record-level ownership, and automated authorisation testing.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">OWASP Mass Assignment Cheat Sheet</span><span class="lc-sub">Allowlist DTO patterns across Node.js, Spring Boot, Rails, and Django to stop unauthorized property binding.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/access-control/idor" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Access Control &amp; IDOR</span><span class="lc-sub">Interactive browser labs covering IDOR, vertical/horizontal privilege escalation, and method-based bypasses.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring Security Official Reference</span><span class="lc-sub">Authoritative docs for SecurityFilterChain denyAll(), @EnableMethodSecurity, @PreAuthorize, and MockMvc authorisation testing.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 3.6 — Chapter 3 Quiz (8 questions)</span><span class="lc-sub">Test your reflexes on 8 real-world Broken Access Control scenarios before starting Chapter 4 (Authentication &amp; Sessions).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.5 · Lab &amp; Mốc dự án 3</span>
<h2>Phá, vá và kiểm thử ma trận một API dính 4 lớp Phân quyền hỏng — rồi dựng Pháo đài Phân quyền cho dự án của bạn</h2>
<p class="lead">Xuyên suốt từ <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a> đến <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Bài 3.4</a>, bạn đã học từng mảnh ghép của nhóm lỗi số 1 OWASP: IDOR/BOLA ở cấp bản ghi, RBAC/BFLA kèm thu hồi phiên tức thì, Gán hàng loạt (Mass Assignment / BOPLA) và bộ test Ma trận Vai trò &times; Endpoint tự động. Trên một backend thật, cả bốn bề mặt này đứng sát cạnh nhau trên chính những tuyến API giống nhau. Ở bài lab này, bạn sẽ chạy một mini-API Node.js cố ý có lỗ cục bộ (<strong>LabFlow Portal API</strong>), tự tay tái hiện cả bốn chuỗi tấn công trên máy mình, vá tận gốc từng nguyên nhân, chấm bài bằng bộ test tự động 10 tiêu chí (gồm ma trận 54 ô và cổng kiểm độ phủ tuyến), rồi hoàn thành <strong>Mốc dự án 3</strong> trên đề tài xuyên suốt bạn đã chọn từ <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>.</p>

<div class="callout warn"><strong>Ranh giới đạo đức &amp; phạm vi OWASP:</strong> toàn bộ phần khai thác và test hồi quy trong bài lab này chỉ chạy trong một tiến trình Node.js cô lập với cơ sở dữ liệu SQLite trong bộ nhớ trên chính máy của bạn — tuyệt đối không thử lên bất kỳ trang web thật hay địa chỉ nào ngoài <code>127.0.0.1</code>, đúng quy tắc <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a>. Bài lab tổng hợp <strong>A01:2025 Broken Access Control (Phân quyền hỏng)</strong> (trước đây cũng đứng số 1 ở <strong>A01:2021</strong>) cùng ba nhóm trọng yếu của <strong>OWASP API Security Top 10</strong>: <strong>API1:2023 BOLA</strong> (<code>CWE-639</code>), <strong>API3:2023 BOPLA</strong> (<code>CWE-915</code>) và <strong>API5:2023 BFLA</strong> (<code>CWE-285</code> / <code>CWE-862</code>).</div>

<h3>Bối cảnh &amp; phiếu việc thật: tăng cứng LabFlow Portal API trước ngày mở rộng nhiều cơ sở</h3>
<p>Hãy đặt mình vào một tình huống rất quen thuộc của đồ án SWP391 hoặc tuần thực tập OJT: nhóm bạn vừa xây xong <strong>LabFlow Portal API</strong>, một backend đặt phòng lab dùng chung cho hai cơ sở trường (tenant — đơn vị khách thuê <code>t1</code> và <code>t2</code>). Sinh viên đặt phòng và nộp báo cáo lab, giảng viên xem danh sách đặt phòng trong đúng khoa của mình, còn quản trị viên cơ sở xem nhật ký kiểm toán (audit logs) và xuất danh sách người dùng. Bộ test luồng thuận lợi (happy path) đã xanh 3/3 trên CI, còn giao diện React đã ẩn sạch mọi nút quản trị đối với tài khoản sinh viên.</p>
<p>Trước giờ triển khai, một kỹ sư rà soát bảo mật mở ngay phiếu việc chặn phát hành. Hãy hình dung LabFlow như một toà nhà phòng lab có đúng bốn cánh cửa an ninh — và hiện cả bốn đều đang quên khoá chốt cùng lúc:</p>
<ol>
  <li><strong>Cửa phòng tủ đồ (IDOR / BOLA — Bài 3.1):</strong> thẻ sinh viên hợp lệ nhưng ai đọc số tủ nào nhân viên cũng mở hộ. Đổi <code>101</code> thành <code>102</code> là lộ mã PIN cửa phòng của bạn khác, gửi <code>ids: [102]</code> là xoá sạch lịch đặt của người ta, khai <code>storageKey: 'u2/report-102.pdf'</code> là chiếm luôn tệp của bạn khác, và ngay cả quản trị viên cơ sở <code>t1</code> cũng đọc được lịch đặt của cơ sở <code>t2</code> (IDOR xuyên tenant — Cross-Tenant IDOR).</li>
  <li><strong>Cửa phòng máy chủ quản trị (RBAC / BFLA &amp; Stale Token — Bài 3.2):</strong> giao diện ẩn thẻ Admin nhưng backend lại tin header <code>x-user-role: admin</code> do client tự gửi, bỏ quên kiểm quyền ở tuyến phụ mới thêm (<code>POST /api/admin/export-csv</code> — mặc định cho qua / default-allow), và quên đối chiếu <code>role_version</code> (phiên bản quyền) nên token cũ của cựu quản trị viên đã bị giáng chức vẫn mở toang <code>/api/admin/audit-logs</code>.</li>
  <li><strong>Tờ phiếu đăng ký &amp; hồ sơ (Mass Assignment / BOPLA — Bài 3.3):</strong> khi sinh viên cập nhật hồ sơ hoặc lịch đặt, server trộn trực tiếp thân request vào đối tượng bản ghi (<code>merged</code>) rồi ghi cả các cột nhạy cảm (<code>role</code>, <code>quota_hours</code>, <code>status</code>, <code>owner_id</code>) xuống CSDL bằng tham số <code>?</code> — giúp sinh viên tự nâng lên <code>role: "admin"</code>, tăng <code>quota_hours</code> lên <code>999</code>, tự duyệt lịch đặt và đổi <code>owner_id</code> sang người khác (kèm đoạn giả lập hàm <code>deepMerge</code> không an toàn làm đầu độc <code>Object.prototype</code> qua khoá <code>__proto__</code>, thuộc nhóm riêng <code>CWE-1321</code>) — trong khi chiều trả về <code>GET /api/me</code> lại xả nguyên <code>password_hash</code> và <code>internal_note</code> ra trình duyệt.</li>
  <li><strong>Sổ nghiệm thu bàn giao (Ma trận Phân quyền — Bài 3.4):</strong> CI chỉ test luồng đúng ý (happy path), nên thêm một tuyến mới quên gắn quyền hay lỡ tay làm hỏng bộ lọc chủ sở hữu thì bản dựng vẫn xanh rực.</li>
</ol>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-3-5-lab-a1.webp" alt="Minh hoạ dây chuyền phòng thủ Phân quyền hỏng bốn lớp: chốt xác thực và kiểm tra phiên bản quyền, cửa xoay RBAC mặc định từ chối, bộ lọc danh sách trắng DTO chiều vào và chiều ra, cùng cổng kiểm quyền từng bản ghi và lưới kiểm thử ma trận tự động."></p>
<p><em>Hình trên:</em> bốn chốt kiểm soát phân quyền nối tiếp nhau mà bạn sẽ lắp cho LabFlow Portal API — xác thực token mật mã kèm đối chiếu <code>role_version</code> trực tiếp, cổng quyền RBAC mặc định từ chối, bộ lọc danh sách trắng DTO cho cả chiều vào lẫn chiều ra, và lớp kiểm quyền từng bản ghi/tenant được khoá chặt bằng ma trận Vai trò &times; Endpoint tự động.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Quyền sở hữu bản ghi &amp; tenant — IDOR / BOLA (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>)</div><div class="lz-nsub"><code>GET /api/bookings/:id</code>, <code>POST /api/bookings/bulk-delete</code> và <code>POST /api/uploads/complete</code> bỏ qua kiểm tra <code>owner_id</code>/<code>tenant_id</code> và tiền tố khoá tệp, làm lộ mã PIN người khác, dữ liệu xuyên cơ sở và khoá lưu trữ của bạn khác.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Vai trò, mặc định từ chối &amp; thu hồi phiên — RBAC / BFLA (<a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a>)</div><div class="lz-nsub"><code>verifyTokenWeak</code> bỏ qua <code>role_version</code>; tuyến API tin header <code>x-user-role</code>; tuyến phụ <code>POST /api/admin/export-csv</code> quên kiểm quyền thay vì mặc định chặn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Danh sách trắng đầu vào &amp; chiếu đầu ra — Mass Assignment / BOPLA (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>)</div><div class="lz-nsub"><code>PATCH /api/me</code> và <code>PATCH /api/bookings/:id</code> trộn trực tiếp thân request vào đối tượng bản ghi rồi ghi các cột nhạy cảm (<code>role</code>, <code>quota_hours</code>, <code>status</code>, <code>owner_id</code>) — kèm giả lập <code>deepMerge</code> không an toàn với <code>__proto__</code> — còn <code>GET /api/me</code> trả lộ cột nội bộ (<code>password_hash</code>, <code>internal_note</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hàng rào CI tự động — Ma trận &amp; Cổng kiểm độ phủ tuyến (<a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Bài 3.4</a>)</div><div class="lz-nsub">Test happy path xanh 3/3 dù 11 lỗ hổng nghiêm trọng đang mở toang. Bạn sẽ khoá mọi tuyến bằng ma trận 9 tuyến &times; 6 hồ sơ (54 phép kiểm), kiểm tra tác dụng phụ CSDL, chuẩn hoá đường dẫn/phương thức và cổng phủ tuyến.</div></div></div>
</div>

<h3>Yêu cầu bài lab (đánh số theo thứ tự)</h3>
<p>Thực hiện lần lượt sáu yêu cầu sau trên máy cá nhân của bạn (Node.js từ 22.13 trở lên chạy <code>node:sqlite</code> không cần cờ phụ, dòng <code>ExperimentalWarning</code> in ra là hoàn toàn bình thường; Node 22.5–22.12 cần thêm <code>--experimental-sqlite</code>). Giống các bài 3.1–3.4, các script gọi trực tiếp đường ống router HTTP trong cùng tiến trình trên SQLite bộ nhớ nên chạy y hệt trên macOS, Linux và Windows mà không cần cài gói npm hay lo xung đột cổng.</p>
<ol>
  <li><strong>Tái hiện đủ bốn nhóm lỗi phân quyền trên máy bạn:</strong> chạy <code>chay/sec-3-5-lab/01-starter-lo-hong.mjs</code> và xác nhận đủ bốn phần: (1) sinh viên <code>an</code> đọc được mã PIN <code>8842</code> của <code>binh</code>, chiếm <code>u2/report-102.pdf</code>, xoá lịch đặt <code>102</code>, và <code>admin_huy</code> (<code>t1</code>) đọc lịch đặt <code>201</code> của tenant <code>t2</code>; (2) <code>an</code> giả <code>x-user-role: admin</code>, gọi tuyến bỏ ngỏ <code>/api/admin/export-csv</code>, còn <code>ex_admin</code> đã bị giáng chức vẫn dùng token cũ mở <code>/api/admin/audit-logs</code>; (3) <code>an</code> tự nâng lên <code>admin</code>, đẩy <code>quota_hours</code> lên <code>999</code>, đầu độc <code>Object.prototype.isAdmin</code>, tự duyệt lịch <code>101</code> và đọc <code>password_hash</code>; (4) các test happy path vẫn in <code>3/3 GREEN</code>.</li>
  <li><strong>Khoá quyền sở hữu bản ghi, tenant, xoá hàng loạt và khoá tệp (Bài 3.1):</strong> kiểm tra mọi <code>:id</code> là số nguyên dương hợp lệ (<code>400 INVALID_ID</code> nếu sai); giới hạn truy vấn đọc/sửa của sinh viên nguyên tử trong SQL với <code>WHERE id = ? AND owner_id = ? AND tenant_id = ?</code> và trả <code>404 NOT_FOUND</code> đồng nhất (tránh lộ sự tồn tại ID — Existence Oracle); cho giảng viên đọc cùng khoa cùng tenant nhưng che <code>pin_code: null</code>; giới hạn admin chặt trong đúng <code>tenant_id</code> của mình; bọc <code>POST /api/bookings/bulk-delete</code> trong giao dịch SQLite (<code>BEGIN … COMMIT/ROLLBACK</code>) sao cho trộn dù chỉ 1 ID người khác cũng xoá <strong>0</strong> dòng và trả <code>403 BULK_OWNERSHIP_DENIED</code>; và kiểm tra <code>keyBelongsToUser(storageKey, userId)</code> ở <code>POST /api/uploads/complete</code> (<code>403 KEY_NOT_OWNED</code>).</li>
  <li><strong>Xây dựng RBAC theo quyền, Mặc định từ chối và kiểm tra <code>role_version</code> + <code>exp</code> trực tiếp (Bài 3.2):</strong> tuyệt đối không đọc <code>x-user-role</code> hay <code>x-user-id</code>; so chữ ký HMAC-SHA256 bằng <code>crypto.timingSafeEqual</code>; gắn mốc hết hạn <code>exp</code> (mặc định 15 phút; hỗ trợ tham số tuỳ chọn <code>{ ttlSeconds }</code> ở <code>issueToken</code> để phục vụ test) và từ chối token hết hạn bằng <code>401 TOKEN_EXPIRED</code>; đọc bản ghi người dùng mới nhất từ SQLite trên mọi request và đối chiếu <code>user.role_version !== claims.rv</code> (<code>401 SESSION_REVOKED</code>); chạy Xác thực (AuthN) <em>trước</em> (<code>401</code> trước <code>403</code>); tra mọi tuyến trong <code>ROUTE_POLICIES</code> và chặn tuyến chưa cấu hình (như <code>GET /api/admin/shadow-debug</code>) bằng mã chung <code>403 FORBIDDEN</code> — kể cả với admin — đồng thời ghi <code>[INTERNAL] POLICY_MISSING</code> vào log nội bộ; kiểm tra quyền qua tập <code>ROLE_PERMISSIONS</code> đã đóng băng.</li>
  <li><strong>Áp dụng Allowlist DTO chặt, chặn Prototype Pollution và Chiếu phản hồi (Bài 3.3):</strong> viết <code>parseWithAllowlist(rawBody, allowedSpec)</code> dùng <code>Object.hasOwn</code> và <code>Object.create(null)</code>, từ chối mọi khoá nguy hiểm (<code>__proto__</code>, <code>constructor</code>, <code>prototype</code>) và mọi trường lạ (<code>role</code>, <code>quota_hours</code>, <code>status</code>, <code>owner_id</code>) bằng <code>400 UNKNOWN_FIELDS</code>; và đưa mọi phản hồi người dùng qua <code>toPublicUser(row)</code> để <code>password_hash</code> và <code>internal_note</code> không bao giờ rời khỏi máy chủ.</li>
  <li><strong>Tăng cứng biên định tuyến và khai báo đầy đủ Ma trận Vai trò &times; Endpoint (Bài 3.4):</strong> chuẩn hoá đường dẫn (chữ thường + cắt dấu <code>/</code> thừa và chuỗi truy vấn), bỏ qua hoàn toàn <code>X-HTTP-Method-Override</code>, trả <code>405 METHOD_NOT_ALLOWED</code> khi đường dẫn tồn tại ở phương thức HTTP khác, và xuất <code>AUTHZ_MATRIX</code> phủ trọn 9 tuyến đã đăng ký trên cả 6 hồ sơ người gọi (<code>anon</code>, <code>student_owner</code>, <code>student_other</code>, <code>lecturer_se</code>, <code>admin_t1</code>, <code>revoked_admin</code> = 54 phép kiểm mã trạng thái chính xác).</li>
  <li><strong>Xuất đủ 7 thành phần và đạt trọn 10/10 điểm bài test chấm điểm:</strong> tạo tệp <code>chay/sec-3-5-lab/my-fix.mjs</code> từ khung khởi đầu dưới đây xuất đúng <code>ROLE_PERMISSIONS</code>, <code>ROUTE_POLICIES</code>, <code>AUTHZ_MATRIX</code>, <code>parseWithAllowlist</code>, <code>toPublicUser</code>, <code>keyBelongsToUser</code> và <code>createHardenedLabFlowApp</code>. Sau đó đổi dòng 13 của <code>03-bo-test-cham-diem.mjs</code> thành nhập từ <code>'./my-fix.mjs'</code>, chạy <code>node --test --test-reporter=spec chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</code> và đạt <strong>10/10 bài test xanh</strong>.</li>
</ol>

<p><strong>Khung khởi đầu cho <code>chay/sec-3-5-lab/my-fix.mjs</code></strong> (liệt kê đúng 7 thành phần xuất và cấu trúc trả về mà <code>03-bo-test-cham-diem.mjs</code> kiểm chứng):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-5-lab/my-fix.mjs — điền từng phần TODO rồi chạy 03-bo-test-cham-diem.mjs</span>
export const ROLE_PERMISSIONS = Object.freeze({ student: new Set(), lecturer: new Set(), admin: new Set() });
export const ROUTE_POLICIES = Object.freeze({});
export const AUTHZ_MATRIX = Object.freeze([]);
<span class="tok-comment">// Trả về: { ok: true, dto } HOẶC { ok: false, status: 400, error: 'UNKNOWN_FIELDS' | 'INVALID_BODY' | 'INVALID_FIELD_VALUE', fields?, field? }</span>
export function parseWithAllowlist(rawBody, allowedSpec) { throw new Error('TODO'); }
<span class="tok-comment">// Trả về: { id, username, displayName, role, department, tenantId, quotaHours } (cấm password_hash / internal_note)</span>
export function toPublicUser(row) { throw new Error('TODO'); }
<span class="tok-comment">// Trả về: boolean — chỉ true với "u&lt;userId&gt;/&lt;ten-tep-an-toan&gt;.pdf", cấm ".." và "&#92;"</span>
export function keyBelongsToUser(storageKey, userId) { throw new Error('TODO'); }
<span class="tok-comment">// Trả về: { db, issueToken, demoteUser, listRoutes, getInternalLogs, request }</span>
export function createHardenedLabFlowApp() { throw new Error('TODO'); }</code></pre>

<p><strong>Nhắc nhanh cú pháp trước khi đọc mã:</strong> <code>Object.freeze(...)</code> khoá chặt đối tượng để lỗi lúc chạy không thể âm thầm sửa bảng <code>ROLE_PERMISSIONS</code> hay <code>ROUTE_POLICIES</code>; <code>Object.create(null)</code> tạo từ điển không có chuỗi prototype (miễn nhiễm với khoá kế thừa như <code>toString</code> hay <code>__proto__</code>); <code>Object.hasOwn(obj, key)</code> chỉ kiểm tra thuộc tính thuộc trực tiếp <code>obj</code>; còn nhóm bắt có tên trong regex như <code>(?&lt;id&gt;[^/]+)</code> giúp đọc gọn <code>match.groups.id</code>.</p>

<h3>Mã khởi đầu — chạy và tận mắt thấy 4 lớp Phân quyền hỏng làm vỡ LabFlow</h3>
<p>Mở và chạy <code>chay/sec-3-5-lab/01-starter-lo-hong.mjs</code> bằng lệnh <code>node chay/sec-3-5-lab/01-starter-lo-hong.mjs</code>. Hãy để ý rằng mọi câu SQL đều đã tham số hoá bằng <code>?</code> (tức đã chặn sạch SQL injection của Chương 1), nhưng cả bốn lỗ hổng phân quyền của Chương 3 vẫn khiến toàn bộ hệ thống bị chiếm quyền và lộ dữ liệu xuyên cơ sở.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-5-lab/01-starter-lo-hong.mjs</span>
<span class="tok-comment">// Chạy: node chay/sec-3-5-lab/01-starter-lo-hong.mjs</span>
<span class="tok-comment">// Ứng dụng khởi đầu Lab 3: "LabFlow Portal API" — mini-API cố ý có lỗ (CHỈ CHẠY CỤC BỘ).</span>
<span class="tok-comment">// Chỉ dùng module có sẵn của Node.js (node:sqlite, node:crypto), không cài gói ngoài.</span>
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const TOKEN_SECRET = 'labflow-local-dev-secret-only';

function setupStarterDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL,
      department TEXT NOT NULL,
      tenant_id TEXT NOT NULL,
      role_version INTEGER NOT NULL DEFAULT 1,
      quota_hours INTEGER NOT NULL DEFAULT 4,
      password_hash TEXT NOT NULL,
      internal_note TEXT NOT NULL
    );
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      room TEXT NOT NULL,
      owner_id INTEGER NOT NULL,
      tenant_id TEXT NOT NULL,
      department TEXT NOT NULL,
      purpose TEXT NOT NULL,
      status TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      storage_key TEXT NOT NULL
    );
  &#96;);

  const insUser = db.prepare(&#96;
    INSERT INTO users
      (id, username, display_name, role, department, tenant_id, role_version, quota_hours, password_hash, internal_note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  &#96;);
  insUser.run(1, 'an', 'Nguyen Van An', 'student', 'SE', 't1', 1, 4, '$scrypt$hash_an_secret', 'Flag: normal student');
  insUser.run(2, 'binh', 'Tran Thi Binh', 'student', 'SE', 't1', 1, 4, '$scrypt$hash_binh_secret', 'Flag: normal student');
  insUser.run(3, 'co_lan', 'Le Thi Lan', 'lecturer', 'SE', 't1', 1, 20, '$scrypt$hash_lan_secret', 'SE dept advisor');
  insUser.run(4, 'admin_huy', 'Pham Gia Huy', 'admin', 'SE', 't1', 1, 100, '$scrypt$hash_huy_secret', 'Campus t1 admin');
  insUser.run(5, 'chi_t2', 'Do Minh Chi', 'student', 'AI', 't2', 1, 4, '$scrypt$hash_chi_secret', 'Tenant t2 student');
  insUser.run(6, 'ex_admin', 'Vo Quoc Bao', 'admin', 'SE', 't1', 1, 100, '$scrypt$hash_bao_secret', 'Will be demoted');

  const insBooking = db.prepare(&#96;
    INSERT INTO bookings
      (id, room, owner_id, tenant_id, department, purpose, status, pin_code, storage_key)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  &#96;);
  insBooking.run(101, 'Lab-B301', 1, 't1', 'SE', 'SWP391 sprint review', 'PENDING', '4190', 'u1/report-101.pdf');
  insBooking.run(102, 'Lab-B302', 2, 't1', 'SE', 'Capstone hardware test', 'APPROVED', '8842', 'u2/report-102.pdf');
  insBooking.run(201, 'Lab-AI01', 5, 't2', 'AI', 'Partner campus ML run', 'APPROVED', '9915', 'u5/report-201.pdf');
  return db;
}

function signToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  return &#96;&#36;{body}.&#36;{sig}&#96;;
}

function verifyTokenWeak(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const [body, sig] = authHeader.slice(7).split('.');
  if (!body || !sig) return null;
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  if (sig !== expected) return null;
  <span class="tok-comment">// LỖI (Bài 3.2): tin nguyên claim trong token mà không đối chiếu role / role_version mới nhất trong CSDL!</span>
  return JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
}

function createVulnerableLabFlowApp() {
  const db = setupStarterDb();

  function issueToken(userId) {
    const u = db.prepare('SELECT id, username, role, department, tenant_id, role_version FROM users WHERE id = ?').get(userId);
    return signToken({ sub: u.id, username: u.username, role: u.role, dept: u.department, tenant: u.tenant_id, rv: u.role_version });
  }

  function demoteUser(userId, newRole) {
    <span class="tok-comment">// Đã tăng role_version trong CSDL như app thật — nhưng các tuyến REST quên so sánh!</span>
    db.prepare('UPDATE users SET role = ?, role_version = role_version + 1 WHERE id = ?').run(newRole, userId);
  }

  function request({ method, path, headers = {}, body = null }) {
    const tokenUser = verifyTokenWeak(headers.authorization);
    <span class="tok-comment">// LỖI (Bài 3.2): tin header x-user-role do client tự gửi lên!</span>
    const effectiveRole = headers['x-user-role'] || tokenUser?.role || null;

    <span class="tok-comment">// 1. GET /api/bookings/:id — LỖI (Bài 3.1): Thiếu kiểm tra owner_id và tenant_id (IDOR + Xuyên tenant)</span>
    const getBookingMatch = method === 'GET' &amp;&amp; path.match(/^&#92;/api&#92;/bookings&#92;/(&#92;d+)$/);
    if (getBookingMatch) {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const row = db.prepare('SELECT * FROM bookings WHERE id = ?').get(Number(getBookingMatch[1]));
      return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
    }

    <span class="tok-comment">// 2. POST /api/bookings/bulk-delete — LỖI (Bài 3.1): Bulk IDOR xoá mọi id trong mảng</span>
    if (method === 'POST' &amp;&amp; path === '/api/bookings/bulk-delete') {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const ids = Array.isArray(body?.ids) ? body.ids : [];
      const stmt = db.prepare('DELETE FROM bookings WHERE id = ?');
      let deleted = 0;
      for (const id of ids) deleted += stmt.run(Number(id)).changes;
      return { status: 200, body: { deleted } };
    }

    <span class="tok-comment">// 3. POST /api/uploads/complete — LỖI (Bài 3.1): Chỉ kiểm regex định dạng, quên kiểm tiền tố chủ sở hữu</span>
    if (method === 'POST' &amp;&amp; path === '/api/uploads/complete') {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const key = String(body?.storageKey ?? '');
      if (!/^u&#92;d+&#92;/[&#92;w.-]+&#92;.pdf$/.test(key)) return { status: 400, body: { error: 'INVALID_KEY' } };
      return { status: 200, body: { queued: true, storageKey: key, claimedBy: tokenUser.sub } };
    }

    <span class="tok-comment">// 4. GET /api/admin/audit-logs — LỖI (Bài 3.2): Tin header giả và token cũ role_version=1</span>
    if (method === 'GET' &amp;&amp; path === '/api/admin/audit-logs') {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      if (effectiveRole !== 'admin') return { status: 403, body: { error: 'FORBIDDEN' } };
      return { status: 200, body: { logs: ['2026-11-28 admin_huy rotated DB key', '2026-11-29 backup OK'] } };
    }

    <span class="tok-comment">// 5. POST /api/admin/export-csv — LỖI (Bài 3.2): Tuyến phụ mới thêm quên gắn kiểm role (default-allow)</span>
    if (method === 'POST' &amp;&amp; path === '/api/admin/export-csv') {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const rows = db.prepare('SELECT id, username, role, tenant_id FROM users').all();
      return { status: 200, body: { exportedRows: rows.length, sample: rows[0] } };
    }

    <span class="tok-comment">// 6. GET /api/me — LỖI (Bài 3.3): Lộ thừa dữ liệu (trả cả password_hash &amp; internal_note)</span>
    if (method === 'GET' &amp;&amp; path === '/api/me') {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const row = db.prepare('SELECT * FROM users WHERE id = ?').get(tokenUser.sub);
      return { status: 200, body: row };
    }

    <span class="tok-comment">// 7. PATCH /api/me — LỖI (Bài 3.3): Mass Assignment + gộp không an toàn (nhận role, quota_hours, __proto__)</span>
    if (method === 'PATCH' &amp;&amp; path === '/api/me') {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const current = db.prepare('SELECT * FROM users WHERE id = ?').get(tokenUser.sub);
      const merged = { ...current };
      for (const [k, v] of Object.entries(body || {})) {
        if (k === '__proto__' &amp;&amp; v &amp;&amp; typeof v === 'object') {
          Object.assign(Object.prototype, v); <span class="tok-comment">// Mô phỏng lỗi deepMerge gây Prototype Pollution</span>
        } else {
          merged[k] = v;
        }
      }
      db.prepare('UPDATE users SET display_name = ?, role = ?, quota_hours = ? WHERE id = ?')
        .run(merged.display_name, merged.role, merged.quota_hours, tokenUser.sub);
      const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(tokenUser.sub);
      return { status: 200, body: updated };
    }

    <span class="tok-comment">// 8. PATCH /api/bookings/:id — LỖI (Bài 3.3): Mass Assignment cho chủ tự duyệt status và đổi owner_id</span>
    const patchBookingMatch = method === 'PATCH' &amp;&amp; path.match(/^&#92;/api&#92;/bookings&#92;/(&#92;d+)$/);
    if (patchBookingMatch) {
      if (!tokenUser) return { status: 401, body: { error: 'UNAUTHENTICATED' } };
      const bookingId = Number(patchBookingMatch[1]);
      const current = db.prepare('SELECT * FROM bookings WHERE id = ? AND owner_id = ?').get(bookingId, tokenUser.sub);
      if (!current) return { status: 404, body: { error: 'NOT_FOUND' } };
      const merged = { ...current, ...(body || {}) };
      db.prepare('UPDATE bookings SET purpose = ?, status = ?, owner_id = ? WHERE id = ?')
        .run(merged.purpose, merged.status, merged.owner_id, bookingId);
      return { status: 200, body: db.prepare('SELECT * FROM bookings WHERE id = ?').get(bookingId) };
    }

    return { status: 404, body: { error: 'ROUTE_NOT_FOUND' } };
  }

  return { db, issueToken, demoteUser, request };
}

const app = createVulnerableLabFlowApp();
try {
  const anToken = app.issueToken(1);
  const adminToken = app.issueToken(4);
  const exAdminOldToken = app.issueToken(6);
  <span class="tok-comment">// Giáng chức ex_admin (id 6) từ admin -&gt; student (role_version 1 -&gt; 2)</span>
  app.demoteUser(6, 'student');

  console.log('=== [1] IDOR / BOLA (Lesson 3.1) ===');
  const idorRead = app.request({ method: 'GET', path: '/api/bookings/102', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  console.log('Student an reads binh booking 102:', idorRead.status, { owner_id: idorRead.body.owner_id, pin_code: idorRead.body.pin_code });

  const crossTenant = app.request({ method: 'GET', path: '/api/bookings/201', headers: { authorization: &#96;Bearer &#36;{adminToken}&#96; } });
  console.log('Tenant t1 admin reads tenant t2 booking 201:', crossTenant.status, { tenant_id: crossTenant.body.tenant_id, room: crossTenant.body.room });

  const keyHijack = app.request({
    method: 'POST',
    path: '/api/uploads/complete',
    headers: { authorization: &#96;Bearer &#36;{anToken}&#96; },
    body: { storageKey: 'u2/report-102.pdf' },
  });
  console.log('Student an claims binh storageKey:', keyHijack.status, keyHijack.body);

  const bulkDel = app.request({
    method: 'POST',
    path: '/api/bookings/bulk-delete',
    headers: { authorization: &#96;Bearer &#36;{anToken}&#96; },
    body: { ids: [102] },
  });
  console.log('Student an bulk-deletes binh booking 102:', bulkDel.status, bulkDel.body);

  console.log('&#92;n=== [2] RBAC / BFLA &amp; STALE TOKEN (Lesson 3.2) ===');
  const headerSpoof = app.request({
    method: 'GET',
    path: '/api/admin/audit-logs',
    headers: { authorization: &#96;Bearer &#36;{anToken}&#96;, 'x-user-role': 'admin' },
  });
  console.log('Student an spoofs x-user-role=admin on /api/admin/audit-logs:', headerSpoof.status, headerSpoof.body);

  const secondaryRoute = app.request({
    method: 'POST',
    path: '/api/admin/export-csv',
    headers: { authorization: &#96;Bearer &#36;{anToken}&#96; },
  });
  console.log('Student an calls unguarded secondary route /api/admin/export-csv:', secondaryRoute.status, secondaryRoute.body);

  const staleAdmin = app.request({
    method: 'GET',
    path: '/api/admin/audit-logs',
    headers: { authorization: &#96;Bearer &#36;{exAdminOldToken}&#96; },
  });
  console.log('Demoted ex_admin uses old token (rv=1) on /api/admin/audit-logs:', staleAdmin.status, staleAdmin.body);

  console.log('&#92;n=== [3] MASS ASSIGNMENT &amp; EXCESSIVE DATA EXPOSURE (Lesson 3.3) ===');
  const meLeak = app.request({ method: 'GET', path: '/api/me', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } });
  console.log('GET /api/me leaks internal columns:', meLeak.status, {
    role: meLeak.body.role,
    password_hash: meLeak.body.password_hash,
    internal_note: meLeak.body.internal_note,
  });

  const payloadWithProto = JSON.parse('{"display_name":"An VIP","role":"admin","quota_hours":999,"__proto__":{"isAdmin":true}}');
  const massUser = app.request({
    method: 'PATCH',
    path: '/api/me',
    headers: { authorization: &#96;Bearer &#36;{anToken}&#96; },
    body: payloadWithProto,
  });
  console.log('PATCH /api/me escalates role &amp; quota:', massUser.status, {
    role: massUser.body.role,
    quota_hours: massUser.body.quota_hours,
    pollutedEmptyObj: ({}).isAdmin,
  });
  <span class="tok-comment">// Dọn sạch Object.prototype ngay sau khi minh hoạ lỗi</span>
  delete Object.prototype.isAdmin;

  const massBooking = app.request({
    method: 'PATCH',
    path: '/api/bookings/101',
    headers: { authorization: &#96;Bearer &#36;{anToken}&#96; },
    body: { purpose: 'Self approved!', status: 'APPROVED', owner_id: 2 },
  });
  console.log('PATCH /api/bookings/101 self-approves &amp; reassigns owner:', massBooking.status, {
    status: massBooking.body.status,
    owner_id: massBooking.body.owner_id,
  });

  console.log('&#92;n=== [4] HAPPY-PATH TESTS PASS WHILE 11 BUGS ARE WIDE OPEN (Lesson 3.4) ===');
  const hp1 = app.request({ method: 'GET', path: '/api/admin/audit-logs', headers: { authorization: &#96;Bearer &#36;{adminToken}&#96; } }).status === 200;
  const hp2 = app.request({ method: 'GET', path: '/api/bookings/101', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } }).status === 200;
  const hp3 = app.request({ method: 'GET', path: '/api/me', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } }).status === 200;
  console.log('Happy-path checks:', { adminAuditLogs: hp1, studentReadOwn: hp2, studentReadMe: hp3 }, '=&gt; 3/3 GREEN (false sense of safety!)');
} finally {
  app.db.close();
}</code></pre>

<div class="out">=== [1] IDOR / BOLA (Lesson 3.1) ===
Student an reads binh booking 102: 200 { owner_id: 2, pin_code: '8842' }
Tenant t1 admin reads tenant t2 booking 201: 200 { tenant_id: 't2', room: 'Lab-AI01' }
Student an claims binh storageKey: 200 { queued: true, storageKey: 'u2/report-102.pdf', claimedBy: 1 }
Student an bulk-deletes binh booking 102: 200 { deleted: 1 }

=== [2] RBAC / BFLA &amp; STALE TOKEN (Lesson 3.2) ===
Student an spoofs x-user-role=admin on /api/admin/audit-logs: 200 {
  logs: [ '2026-11-28 admin_huy rotated DB key', '2026-11-29 backup OK' ]
}
Student an calls unguarded secondary route /api/admin/export-csv: 200 {
  exportedRows: 6,
  sample: [Object: null prototype] {
    id: 1,
    username: 'an',
    role: 'student',
    tenant_id: 't1'
  }
}
Demoted ex_admin uses old token (rv=1) on /api/admin/audit-logs: 200 {
  logs: [ '2026-11-28 admin_huy rotated DB key', '2026-11-29 backup OK' ]
}

=== [3] MASS ASSIGNMENT &amp; EXCESSIVE DATA EXPOSURE (Lesson 3.3) ===
GET /api/me leaks internal columns: 200 {
  role: 'student',
  password_hash: '$scrypt$hash_an_secret',
  internal_note: 'Flag: normal student'
}
PATCH /api/me escalates role &amp; quota: 200 { role: 'admin', quota_hours: 999, pollutedEmptyObj: true }
PATCH /api/bookings/101 self-approves &amp; reassigns owner: 200 { status: 'APPROVED', owner_id: 2 }

=== [4] HAPPY-PATH TESTS PASS WHILE 11 BUGS ARE WIDE OPEN (Lesson 3.4) ===
Happy-path checks: { adminAuditLogs: true, studentReadOwn: true, studentReadMe: true } =&gt; 3/3 GREEN (false sense of safety!)</div>

<p>Hãy nhìn kỹ mục <code>[4]</code> ở trên: mọi phép kiểm luồng thuận lợi đều xanh rực, thế nhưng ngay trong cùng lần chạy đó, một sinh viên đã đọc trộm mã PIN phòng của bạn khác, xoá lịch đặt của bạn, chiếm khoá tệp lưu trữ, gọi thông hai tuyến quản trị, tự nâng quyền trong CSDL lên <code>admin</code>, đầu độc <code>Object.prototype</code> và đọc luôn chuỗi băm mật khẩu của mình. Chưa hết, hãy để ý <code>PATCH /api/bookings/101</code> vốn đã có <code>AND owner_id = ?</code> — chứng minh rằng vá riêng IDOR vẫn sụp đổ nếu Mass Assignment để chủ sở hữu tự gán <code>status: "APPROVED"</code>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vá đối phó bằng danh sách đen, đổi sang UUID hoặc viết test <code>status !== 200</code>.</strong> Ba kiểu vá vội xuất hiện liên tục trong đồ án sinh viên và pull request: (1) đổi ID số sang UUIDv4 rồi tưởng hết IDOR (UUID chỉ làm khó đoán hơn; hễ lộ một lần qua log, email hay link chia sẻ mà không kiểm chủ sở hữu thì vẫn khai thác như thường); (2) viết <code>delete req.body.role; delete req.body.isAdmin;</code> thay vì danh sách trắng (sang sprint sau thêm cột <code>quota_hours</code> hay <code>email_verified</code> là thủng ngay); và (3) viết test <code>assert.notEqual(res.status, 200)</code> (xanh giả ngay cả khi tuyến bị crash <code>500</code> hoặc trả <code>400</code> trước khi kiểm quyền!). Luôn ràng buộc chủ sở hữu/tenant trong SQL, lọc đầu vào bằng Allowlist DTO, mặc định từ chối, và kiểm khẳng định đúng mã trạng thái kèm dữ liệu trong CSDL.</p></div>

<h3>Gợi ý theo 3 bậc — mở dần từng tầng</h3>
<p>Hãy tự tay viết <code>chay/sec-3-5-lab/my-fix.mjs</code> trước. Kẹt mới đọc Bậc 1, rồi Bậc 2, cuối cùng Bậc 3 trước khi xem lời giải tham khảo.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gợi ý Bậc 1 · Kiến trúc</span><span class="lz-t">Đưa mọi request qua đúng một đường ống 4 bước</span><span class="lz-d">Mọi request đi chung một phễu: (1) chuẩn hoá phương thức/đường dẫn và khớp tuyến đã đăng ký (<code>405</code> nếu đường dẫn có ở phương thức khác); (2) xác thực Bearer token, từ chối token quá hạn <code>exp</code> (<code>401 TOKEN_EXPIRED</code>) và so <code>role_version</code> mới nhất trong SQLite (<code>401</code> trước <code>403</code>); (3) tra tuyến trong <code>ROUTE_POLICIES</code> (thiếu thì mặc định chặn <code>403</code>) rồi kiểm quyền trong <code>ROLE_PERMISSIONS</code>; (4) vào handler mới lọc Allowlist DTO và chạy SQL có điều kiện <code>owner_id</code>/<code>tenant_id</code> nguyên tử.</span></div>
  <div class="lz-step"><span class="lz-k">Gợi ý Bậc 2 · Ca biên</span><span class="lz-t">Chú ý giao dịch, mã 404 đồng nhất và khoá prototype</span><span class="lz-d">Ở <code>POST /api/bookings/bulk-delete</code>, bọc bước kiểm tra và xoá trong <code>BEGIN … COMMIT</code> và <code>ROLLBACK</code> ngay nếu bất kỳ ID nào không thuộc người gọi (để 0 dòng bị xoá). Ở <code>GET /api/bookings/:id</code>, trả đúng cùng <code>404 { error: 'NOT_FOUND' }</code> cho cả lịch của bạn khác lẫn ID <code>999</code>. Trong <code>parseWithAllowlist</code>, duyệt <code>Object.keys(rawBody)</code> với <code>Object.hasOwn</code>, chặn <code>__proto__</code>/<code>constructor</code>/<code>prototype</code> và cất dữ liệu sạch vào <code>Object.create(null)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Gợi ý Bậc 3 · Khối dựng chuẩn</span><span class="lz-t">Đúng hàm có sẵn của Node.js &amp; SQLite</span><span class="lz-d">So chữ ký HMAC bằng kiểm tra độ dài <code>Buffer.from</code> + <code>crypto.timingSafeEqual</code>. Kiểm tra <code>:id</code> bằng <code>/^[1-9]&#92;d*$/</code> và <code>Number.isSafeInteger</code>. Kiểm tra khoá tệp bằng <code>!key.includes('..') &amp;&amp; !key.includes('&#92;&#92;') &amp;&amp; key.startsWith(&#96;u&#36;{userId}/&#96;)</code> kèm regex tên tệp chặt. Ở <code>ROUTE_POLICIES</code>, cố ý đăng ký <code>GET /api/admin/shadow-debug</code> trong router nhưng <em>không</em> thêm vào <code>ROUTE_POLICIES</code> để Test #4 chứng minh mặc định từ chối ghi log <code>POLICY_MISSING</code> và trả <code>403 FORBIDDEN</code> chung.</span></div>
</div>

<h3>Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Mỗi dòng trong bảng tiêu chí khớp 1-đối-1 với một bài test trong <code>chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</code>. Xanh cả 10 test đạt trọn 10,0 điểm.</p>
<table>
  <thead>
    <tr><th>#</th><th>Tiêu chí (nối với bài học)</th><th>Cách bộ test kiểm chứng</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td>Chặn IDOR &amp; đọc xuyên tenant bằng 404 đồng nhất; ẩn PIN với giảng viên (3.1)</td><td>Test #1: chủ thấy PIN; sinh viên khác nhận 404 giống hệt ID 999; giảng viên thấy <code>pin_code: null</code>; admin <code>t1</code> nhận 404 với bản ghi <code>t2</code></td><td>1,0</td></tr>
    <tr><td>2</td><td>Hoàn tác nguyên tử Bulk IDOR + kiểm quyền sở hữu khoá lưu trữ (3.1)</td><td>Test #2: <code>ids: [101, 102]</code> trả 403 và giữ nguyên cả hai dòng trong SQLite; <code>u2/report-102.pdf</code> và <code>..</code> trả 403 <code>KEY_NOT_OWNED</code></td><td>1,0</td></tr>
    <tr><td>3</td><td>Chặn BFLA, giả mạo header và tuyến phụ quên kiểm quyền (3.2)</td><td>Test #3: ẩn danh nhận 401; sinh viên giả <code>x-user-role: admin</code> và gọi <code>/api/admin/export-csv</code> nhận 403; admin nhận 200 giới hạn trong <code>t1</code></td><td>1,0</td></tr>
    <tr><td>4</td><td>Thực thi Mặc định từ chối cho tuyến thiếu policy + ghi log nội bộ (3.2)</td><td>Test #4: trên <code>/api/admin/shadow-debug</code>, ẩn danh nhận 401; admin nhận <code>403 FORBIDDEN</code> chung; log nội bộ có <code>POLICY_MISSING</code></td><td>1,0</td></tr>
    <tr><td>5</td><td>Thu hồi phiên theo <code>role_version</code>, kiểm hạn <code>exp</code> &amp; <code>timingSafeEqual</code> (3.2)</td><td>Test #5: token cũ <code>rv=1</code> của cựu admin nhận <code>401 SESSION_REVOKED</code>; token hết hạn nhận <code>401 TOKEN_EXPIRED</code>; token bị sửa 1 ký tự nhận <code>401 INVALID_TOKEN</code></td><td>1,0</td></tr>
    <tr><td>6</td><td>Chặn Mass Assignment khi sửa hồ sơ &amp; lịch đặt; kiểm chứng CSDL giữ nguyên (3.3)</td><td>Test #6: trường lạ (<code>role</code>, <code>quota_hours</code>, <code>status</code>, <code>owner_id</code>) trả <code>400 UNKNOWN_FIELDS</code> và các cột SQLite không đổi</td><td>1,0</td></tr>
    <tr><td>7</td><td>Chặn khoá Prototype Pollution + Chiếu phản hồi che cột mật (3.3)</td><td>Test #7: <code>__proto__</code> trả 400 với <code>({}).isAdmin === undefined</code>; <code>GET /api/me</code> không chứa <code>password_hash</code> hay <code>internal_note</code></td><td>1,0</td></tr>
    <tr><td>8</td><td>Vượt qua trọn vẹn Ma trận Vai trò &times; Endpoint (3.4)</td><td>Test #8: cả 9 tuyến &times; 6 hồ sơ = 54 phép kiểm đúng mã HTTP đều xanh trên các bản CSDL cô lập riêng từng ô</td><td>1,0</td></tr>
    <tr><td>9</td><td>Cổng kiểm độ phủ tuyến không để lọt tuyến mới (3.4)</td><td>Test #9: mọi tuyến trong <code>app.listRoutes()</code> đều có mặt trong <code>AUTHZ_MATRIX</code>; thiếu tuyến nào là CI báo đỏ ngay</td><td>1,0</td></tr>
    <tr><td>10</td><td>Chuẩn hoá đường dẫn, phớt lờ method-override, trả 405 và kiểm ID chặt (3.4)</td><td>Test #10: <code>/API/Admin/Audit-Logs///</code> vẫn trả 403; <code>DELETE</code> kèm <code>X-HTTP-Method-Override: GET</code> trả 405; <code>101,102</code> trả 400</td><td>1,0</td></tr>
  </tbody>
</table>

<h3>Bên Spring Boot / Java: 4 lớp phân quyền tương đương trong cùng một sprint</h3>
<p>Vì bạn cũng học thêm Spring Boot (<a href="/courses/spring-boot">khoá Spring Boot</a>), hãy nhìn cách đúng bốn lớp bảo vệ của Chương 3 ánh xạ gọn gàng sang Spring Security 6, Spring Data JPA, Jackson và <code>MockMvc</code>. Nhắc nhanh cú pháp Java: <code>record</code> (Java 17+) là lớp DTO bất biến chỉ chứa đúng các trường khai báo ở tiêu đề; <code>@EnableMethodSecurity</code> kích hoạt <code>@PreAuthorize</code> trên service/controller (quên chú thích này thì <code>@PreAuthorize</code> đứng yên không chạy!); còn <code>@ParameterizedTest</code> + <code>@MethodSource</code> chạy một phương thức JUnit 5 xuyên qua toàn bộ từng dòng của ma trận Vai trò &times; Endpoint. <em>(Đoạn mã Java minh hoạ dưới đây không chạy trong bài lab Node.js này; nó thể hiện cùng mô hình filter chain, phạm vi JPA, DTO và ma trận với <code>02-loi-giai-va-chuan.mjs</code> và <code>03-bo-test-cham-diem.mjs</code>. Lưu ý đoạn này chưa gồm phần lọc JWT tuỳ biến tương đương <code>role_version</code> — trong Spring Boot, bạn kiểm tra <code>roleVersion</code> với CSDL hoặc Redis ngay trong <code>OncePerRequestFilter</code> / <code>JwtAuthenticationConverter</code> trước khi nạp <code>SecurityContext</code>.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ tương đương trên Spring Boot 3+ / Spring Security 6+ (không chạy trong bài lab này)</span>
<span class="tok-comment">// Lưu ý: phần thu hồi phiên theo role_version được xử lý riêng trong bộ lọc/bộ chuyển đổi JWT (chưa viết ở đây).</span>

<span class="tok-comment">// 1. Bài 3.2 (SecurityFilterChain Mặc định từ chối + Quyền chi tiết hasAuthority + EntryPoint 401)</span>
@Configuration
@EnableMethodSecurity <span class="tok-comment">// BẮT BUỘC để @PreAuthorize thực sự có hiệu lực!</span>
public class SecurityConfig {
    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
            .csrf(csrf -&gt; csrf.disable()) <span class="tok-comment">// Chỉ tắt cho API dùng Bearer token không trạng thái; giữ CSRF nếu dùng cookie</span>
            .exceptionHandling(e -&gt; e
                <span class="tok-comment">// Trả 401 Unauthorized cho khách ẩn danh (kể cả tuyến rơi vào .denyAll()), khớp đúng ma trận Node</span>
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED))
            )
            .authorizeHttpRequests(auth -&gt; auth
                .requestMatchers(HttpMethod.GET, "/api/admin/audit-logs").hasAuthority("admin:audit:read")
                .requestMatchers(HttpMethod.POST, "/api/admin/export-csv").hasAuthority("admin:export")
                .requestMatchers(HttpMethod.GET, "/api/bookings/*").hasAuthority("booking:read")
                .requestMatchers(HttpMethod.PATCH, "/api/bookings/*").hasAuthority("booking:update")
                .requestMatchers(HttpMethod.POST, "/api/bookings/bulk-delete").hasAuthority("booking:delete")
                .requestMatchers(HttpMethod.POST, "/api/uploads/complete").hasAuthority("upload:complete")
                .requestMatchers(HttpMethod.GET, "/api/me").hasAuthority("profile:read")
                .requestMatchers(HttpMethod.PATCH, "/api/me").hasAuthority("profile:update")
                .anyRequest().denyAll() <span class="tok-comment">// MẶC ĐỊNH TỪ CHỐI THẬT! (.authenticated() sẽ bỏ hở tuyến mới cho mọi user đã đăng nhập)</span>
            )
            .build();
    }
}

<span class="tok-comment">// 2. Bài 3.1 (Kiểm chủ sở hữu + tenant nguyên tử ngay tại Spring Data JPA)</span>
public interface BookingRepository extends JpaRepository&lt;Booking, Long&gt; {
    Optional&lt;Booking&gt; findByIdAndOwnerIdAndTenantId(Long id, Long ownerId, String tenantId);
    Optional&lt;Booking&gt; findByIdAndTenantId(Long id, String tenantId);
}

<span class="tok-comment">// 3. Bài 3.3 (Dùng Java record làm Input/Output DTO — không bao giờ gắn trực tiếp @Entity!)</span>
<span class="tok-comment">// Trong application.properties, bật: spring.jackson.deserialization.fail-on-unknown-properties=true</span>
public record UpdateProfileRequest(@NotBlank @Size(min = 2, max = 60) String displayName) {}
public record PublicUserResponse(Long id, String username, String displayName, String role, String department, String tenantId, int quotaHours) {}

<span class="tok-comment">// 4. Bài 3.4 (Ma trận phân quyền JUnit 5 với MockMvc — cấm đặt addFilters = false!)</span>
@ParameterizedTest
@MethodSource("authzMatrixCases")
void shouldEnforceAuthzMatrix(String method, String path, String persona, int expectedStatus) throws Exception {
    mockMvc.perform(buildRequest(method, path, persona))
        .andExpect(status().is(expectedStatus));
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba cấu hình Spring Boot "trông có vẻ an toàn" nhưng âm thầm làm thủng hàng rào.</strong> Hãy cẩn thận: (1) kết thúc <code>SecurityFilterChain</code> bằng <code>.anyRequest().authenticated()</code> chỉ chặn khách ẩn danh — bất kỳ sinh viên nào đã đăng nhập vẫn gọi được tuyến admin mới thêm trừ khi bạn chốt bằng <code>.anyRequest().denyAll()</code>; (2) Spring Boot mặc định <em>tắt</em> cờ <code>FAIL_ON_UNKNOWN_PROPERTIES</code> của Jackson nên trường thừa như <code>role</code> bị bỏ qua êm ru trừ khi bật <code>spring.jackson.deserialization.fail-on-unknown-properties=true</code> (và luôn nhận bằng <code>record</code> DTO riêng, cấm nhận thẳng <code>@Entity</code>); và (3) gắn <code>@AutoConfigureMockMvc(addFilters = false)</code> trong lớp test sẽ tắt sạch chuỗi bộ lọc Spring Security khiến toàn bộ test phân quyền mất tác dụng.</p></div>

<h3>Góc thực tế: liên hệ sự cố thật, "nếu… thì sao" và ở công ty làm thế nào</h3>
<p>Từng lỗ hổng bạn vừa tự phá và tự vá trên LabFlow đều là bản thu nhỏ của những sự cố lớn ngoài đời và bài học xương máu trên hệ thống thật:</p>
<ul>
  <li><strong>Thiếu kiểm tra chủ sở hữu &amp; xác thực (Bài 3.1):</strong> trong vụ <strong>First American Financial Corporation (tháng 5/2019)</strong>, chỉ cần đổi số thứ tự trên URL tài liệu là đọc được hồ sơ giao dịch bất động sản nhạy cảm của nhiều khách hàng khác vì thiếu kiểm tra quyền sở hữu bản ghi. Ở vụ <strong>Peloton (tháng 5/2021)</strong>, một endpoint API cho phép gọi không cần xác thực và trả hồ sơ thành viên theo ID — bao gồm cả những tài khoản người dùng đã đặt riêng tư (kết hợp thiếu AuthN và BOLA).</li>
  <li><strong>Ẩn nút UI, bỏ ngỏ API và vượt middleware (Bài 3.2):</strong> một dạng lỗi Phân quyền hỏng cấp chức năng (BFLA) rất phổ biến ở nhiều sản phẩm web thực tế là ẩn nút quản trị hoặc màn hình cấu hình trên giao diện người dùng nhưng lại quên kiểm tra vai trò ở endpoint API phía sau, khiến tài khoản quyền thấp vẫn gọi thẳng được các thao tác quản trị. Hai CVE lớn ngoài đời cho thấy hậu quả khi thiếu hoặc thủng hàng rào phân quyền ở máy chủ: ở <strong>Atlassian Confluence (<code>CVE-2023-22515</code>, tháng 10/2023)</strong>, lỗi phân quyền hỏng trên endpoint thiết lập nội bộ cho phép kẻ tấn công từ xa tạo tài khoản quản trị mới; còn với <strong>Next.js (<code>CVE-2025-29927</code>, tháng 3/2025)</strong>, header nội bộ <code>x-middleware-subrequest</code> đã vượt qua lớp <code>middleware.ts</code> trên các bản chưa vá — chứng minh phân quyền bắt buộc phải nằm trong tầng tuyến/dịch vụ backend chứ không bao giờ đặt cược duy nhất vào giao diện hay một lớp middleware ở rìa.</li>
  <li><strong>Mass Assignment đánh sập danh sách đen (Bài 3.3):</strong> ngày <strong>4/3/2012 (GitHub &amp; Ruby on Rails, issue <code>#5228</code>)</strong>, nhà nghiên cứu Egor Homakov truyền <code>public_key[user_id]</code> bằng ID của tổ chức <code>rails</code> vào biểu mẫu cập nhật khoá SSH của GitHub để gắn khoá của mình vào tổ chức và đẩy commit lên <code>rails/rails</code> — sự kiện thúc đẩy Rails 4 chuyển sang Strong Parameters (danh sách trắng). Mười năm sau, <strong>Spring4Shell (<code>CVE-2022-22965</code>, ngày 31/3/2022)</strong> vượt qua danh sách đen cũ của Spring <code>DataBinder</code> (<code>CVE-2010-1622</code>) trên JDK 9+ bằng đường dẫn <code>class.module.classLoader</code>, một lần nữa khẳng định danh sách đen luôn thua về dài hạn.</li>
  <li><strong>Bài học từ một dự án sinh viên đang vận hành thật:</strong> ba đợt rà soát trên một hệ thống thật do sinh viên xây dựng đã gặp đúng ba khuôn lỗi trong bài lab này: (1) tuyến xác nhận hoàn tất tải tệp lên object storage chỉ kiểm tra định dạng khoá tệp mà quên kiểm chủ sở hữu, khiến người gọi có thể nhận vơ khoá tệp của người khác (phát hiện sớm khi dựng lab cục bộ, chưa ghi nhận khai thác trên production, và đã vá bằng chốt kiểm tiền tố chủ sở hữu trả <code>403 KEY_NOT_OWNED</code> kèm test hồi quy); (2) luồng đổi mật khẩu và đổi vai trò đã tăng cột phiên bản quyền trong CSDL nhưng các tuyến REST và làm mới token lại quên so với JWT, khiến token bị thu hồi vẫn dùng tiếp được cho đến khi mọi chốt đều đối chiếu trực tiếp với CSDL; và (3) tính năng báo trạng thái online/offline dùng danh sách người nhận lưu sẵn từ lúc kết nối nên người bị chặn giữa phiên vẫn nhận thông báo offline, buộc phải kiểm lại quyền riêng tư ngay trước lúc phát sự kiện.</li>
  <li><strong>Tình huống "nếu… thì sao":</strong> <em>Nếu giao diện React của mình ẩn sạch nút Admin và chỉ gọi các API an toàn thì sao?</em> Kẻ xấu mở Chrome DevTools đọc gói JS hoặc dùng <code>curl</code> là thấy ngay <code>POST /api/admin/export-csv</code> và gọi trực tiếp trong ba giây. <em>Nếu mình đổi hết ID sang UUIDv4 rồi bỏ <code>AND owner_id = ?</code> thì sao?</em> Chỉ cần một đường dẫn báo cáo hay log lỗi làm lộ UUID, bất kỳ ai cầm chuỗi đó đều đọc hoặc xoá được bản ghi. <em>Nếu admin bị hạ quyền khi đang cầm JWT còn hạn 15 phút thì sao?</em> Không đối chiếu <code>role_version</code> (qua CSDL hoặc cache Redis xoá ngay lúc đổi quyền) thì kẻ cầm token đó vẫn toàn quyền quản trị suốt khoảng thời gian còn lại.</li>
</ul>

<h4>Ở công ty làm thế nào</h4>
<p>Các đội ngũ kỹ thuật chuyên nghiệp không đặt cược vào việc lập trình viên nhớ gắn kiểm quyền trong tuần chạy deadline. Họ dựng bốn hàng rào cố định: (1) <strong>Bảng chính sách tập trung &amp; kho lưu trữ tự gắn phạm vi</strong> — mọi tuyến phải khai báo quyền trong một bảng chính sách hoặc decorator duy nhất, còn lớp repository tự kèm điều kiện <code>tenantId</code>/<code>ownerId</code> (thường có thêm PostgreSQL Row-Level Security làm lớp tường thứ hai cho bảng đa khách thuê); (2) <strong>DTO theo lược đồ ngay tại cửa ngõ API</strong> — Zod <code>.strict()</code>, NestJS <code>ValidationPipe({ whitelist: true, forbidNonWhitelisted: true })</code> hoặc Java <code>record</code> kèm <code>fail-on-unknown-properties=true</code> chặn ngay trường lạ trước khi chạm nghiệp vụ; (3) <strong>Ma trận phân quyền + Cổng phủ tuyến bắt buộc trên CI</strong> — GitHub Actions (<a href="/courses/github-actions">khoá GitHub Actions</a>) chạy trọn ma trận Vai trò &times; Endpoint trên mọi pull request ở dạng Required Status Check và chặn gộp nhánh ngay khi tuyến mới chưa có mặt trong ma trận; và (4) <strong>Sửa lỗi theo nguyên tắc hồi quy trước &amp; cảnh báo bất thường</strong> — mỗi lỗi phân quyền đã vá đều để lại một bài test vĩnh viễn, đồng thời hệ thống giám sát báo động khi lượng mã <code>401</code>/<code>403</code> tăng vọt (xem <a href="/courses/web-security/learn?lessonSlug=sec-9-2-phat-hien">Bài 9.2</a>).</p>

<h4>Phỏng vấn viên sẽ hỏi</h4>
<ol>
  <li><strong>"API bên mình đã kiểm tra chữ ký JWT và React đã ẩn nút quản trị. Làm sao một tài khoản thường vẫn xoá được dữ liệu người khác hoặc gọi được báo cáo admin?"</strong><br><em>Hướng trả lời ngắn gọn:</em> Chữ ký JWT hợp lệ mới chỉ chứng minh <em>danh tính</em> (Xác thực — Authentication), chưa chứng minh <em>quyền thao tác</em> (Phân quyền — Authorization). Thiếu điều kiện <code>owner_id</code>/<code>tenant_id</code> trong SQL thì đổi ID hay phần tử mảng sẽ gây IDOR/BOLA; thiếu lớp RBAC mặc định từ chối ở máy chủ thì gọi trực tiếp bằng <code>curl</code> vượt qua nút ẩn trên UI (BFLA); còn thiếu Allowlist DTO thì gửi thêm <code>role: "admin"</code> sẽ nổ Mass Assignment (BOPLA).</li>
  <li><strong>"Khi người dùng gửi yêu cầu tới bản ghi riêng tư của người khác, API nên trả <code>403 Forbidden</code> hay <code>404 Not Found</code>?"</strong><br><em>Hướng trả lời ngắn gọn:</em> Với tuyến truy cập theo ID bản ghi như <code>GET /api/bookings/:id</code>, trả <code>404 Not Found</code> đồng nhất cho cả ID không tồn tại lẫn bản ghi của người khác giúp chặn <strong>Existence Oracle</strong> (kẻ tấn công không dò được ID nào đang tồn tại). Với tuyến cấp chức năng/vai trò như <code>GET /api/admin/audit-logs</code>, trả <code>403 Forbidden</code> là chuẩn vì bản thân tuyến đó không phải bí mật; còn người chưa đăng nhập luôn nhận <code>401 Unauthorized</code> trước tiên.</li>
  <li><strong>"Vì sao chỉ tăng cột <code>role_version</code> trong CSDL là chưa đủ để thu hồi JWT của admin vừa bị hạ quyền, và việc kiểm tra nó đánh đổi điều gì?"</strong><br><em>Hướng trả lời ngắn gọn:</em> Tăng một cột không có tác dụng gì nếu <em>mọi</em> middleware xác thực và luồng <code>/auth/refresh</code> không thực sự đọc cột đó để so với claim <code>rv</code> trong token. Việc kiểm tra này đánh đổi tính không trạng thái (stateless) thuần tuý của JWT (thêm một lượt tra CSDL hoặc Redis mỗi request), nên thực tế đội ngũ thường cache <code>role_version</code> trong Redis kèm xoá ngay khi đổi quyền/mật khẩu, hoặc dùng access token sống rất ngắn kết hợp kiểm chặt <code>role_version</code> lúc làm mới.</li>
  <li><strong>"Vì sao một dự án có độ phủ unit test rất cao mà vẫn để lọt lỗi OWASP A01 Phân quyền hỏng lên production?"</strong><br><em>Hướng trả lời ngắn gọn:</em> Phần lớn unit test chỉ kiểm tra luồng thuận lợi (gọi API bằng đúng vai trò hợp lệ) hoặc mock bỏ qua luôn middleware xác thực/phân quyền. Muốn bắt lỗi A01 quay lại, bắt buộc phải có <strong>Ma trận Vai trò &times; Endpoint</strong> tự động chạy các ca phủ định (người khác, tenant khác, quyền thấp, ẩn danh, token bị thu hồi) đi qua middleware thật và CSDL thật, kèm <strong>Cổng kiểm độ phủ tuyến</strong> chặn CI mỗi khi có tuyến mới chưa được test.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Hãy đối chiếu tệp <code>chay/sec-3-5-lab/my-fix.mjs</code> của bạn với lời giải chuẩn dưới đây (<code>chay/sec-3-5-lab/02-loi-giai-va-chuan.mjs</code>). Hãy chú ý cách cả bốn lớp phòng thủ của Chương 3 ăn khớp gọn gàng bên trong đúng một phễu <code>request()</code> duy nhất — không lặp lại mã kiểm quyền rải rác khắp các handler.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-5-lab/02-loi-giai-va-chuan.mjs</span>
<span class="tok-comment">// Chạy: node chay/sec-3-5-lab/02-loi-giai-va-chuan.mjs</span>
<span class="tok-comment">// Lời giải tham khảo Lab 3: "LabFlow Portal API" đã tăng cứng (Node.js thuần, CHỈ CHẠY CỤC BỘ).</span>
import crypto from 'node:crypto';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const TOKEN_SECRET = 'labflow-local-dev-secret-only';
const TOKEN_TTL_SECONDS = 15 * 60; <span class="tok-comment">// Thời hạn access token 15 phút</span>

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// VÁ 1 &amp; 2 (Bài 3.2): Tách Vai trò khỏi Quyền + Mặc định từ chối (Deny-by-Default)</span>
<span class="tok-comment">// =========================================================================</span>
export const ROLE_PERMISSIONS = Object.freeze({
  student: Object.freeze(new Set(['booking:read', 'booking:update', 'booking:delete', 'upload:complete', 'profile:read', 'profile:update'])),
  lecturer: Object.freeze(new Set(['booking:read', 'upload:complete', 'profile:read', 'profile:update'])),
  admin: Object.freeze(new Set(['booking:read', 'booking:update', 'booking:delete', 'upload:complete', 'profile:read', 'profile:update', 'admin:audit:read', 'admin:export'])),
});

export const ROUTE_POLICIES = Object.freeze({
  'GET /api/bookings/:id': { permission: 'booking:read' },
  'PATCH /api/bookings/:id': { permission: 'booking:update' },
  'POST /api/bookings/bulk-delete': { permission: 'booking:delete' },
  'POST /api/uploads/complete': { permission: 'upload:complete' },
  'GET /api/me': { permission: 'profile:read' },
  'PATCH /api/me': { permission: 'profile:update' },
  'GET /api/admin/audit-logs': { permission: 'admin:audit:read' },
  'POST /api/admin/export-csv': { permission: 'admin:export' },
  <span class="tok-comment">// Lưu ý: 'GET /api/admin/shadow-debug' được đăng ký bên dưới nhưng CỐ Ý không có trong</span>
  <span class="tok-comment">// ROUTE_POLICIES để chứng minh cơ chế mặc định từ chối (deny-by-default)!</span>
});

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// VÁ 3 (Bài 3.3): Bộ lọc Allowlist chặt + Chặn Prototype Pollution + Chiếu DTO đầu ra</span>
<span class="tok-comment">// =========================================================================</span>
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function parseWithAllowlist(rawBody, allowedSpec) {
  if (!rawBody || typeof rawBody !== 'object' || Array.isArray(rawBody)) {
    return { ok: false, status: 400, error: 'INVALID_BODY' };
  }
  const unknownFields = [];
  const dto = Object.create(null);

  for (const key of Object.keys(rawBody)) {
    if (!Object.hasOwn(rawBody, key)) continue;
    if (FORBIDDEN_KEYS.has(key) || !Object.hasOwn(allowedSpec, key)) {
      unknownFields.push(key);
      continue;
    }
    const validator = allowedSpec[key];
    const value = rawBody[key];
    if (!validator(value)) {
      return { ok: false, status: 400, error: 'INVALID_FIELD_VALUE', field: key };
    }
    dto[key] = value;
  }

  if (unknownFields.length &gt; 0) {
    return { ok: false, status: 400, error: 'UNKNOWN_FIELDS', fields: unknownFields };
  }
  return { ok: true, dto };
}

export function toPublicUser(row) {
  if (!row) return null;
  <span class="tok-comment">// Chiếu phản hồi tường minh: không bao giờ lộ password_hash hay internal_note</span>
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    department: row.department,
    tenantId: row.tenant_id,
    quotaHours: row.quota_hours,
  };
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// VÁ 1 (Bài 3.1): Kiểm chủ sở hữu khoá lưu trữ (chặn chiếm tệp &amp; đi ngược thư mục)</span>
<span class="tok-comment">// =========================================================================</span>
export function keyBelongsToUser(storageKey, userId) {
  if (typeof storageKey !== 'string') return false;
  if (storageKey.includes('..') || storageKey.includes('&#92;&#92;')) return false;
  const expectedPrefix = &#96;u&#36;{userId}/&#96;;
  if (!storageKey.startsWith(expectedPrefix)) return false;
  const filePart = storageKey.slice(expectedPrefix.length);
  return /^[a-zA-Z0-9._-]+&#92;.pdf$/.test(filePart);
}

<span class="tok-comment">// =========================================================================</span>
<span class="tok-comment">// VÁ 4 (Bài 3.4): Ma trận phân quyền Vai trò x Endpoint mong đợi (dùng cho cổng CI)</span>
<span class="tok-comment">// =========================================================================</span>
export const AUTHZ_MATRIX = Object.freeze([
  {
    routeKey: 'GET /api/bookings/:id',
    method: 'GET',
    path: '/api/bookings/101',
    expected: { anon: 401, student_owner: 200, student_other: 404, lecturer_se: 200, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'PATCH /api/bookings/:id',
    method: 'PATCH',
    path: '/api/bookings/101',
    body: { purpose: 'Updated sprint demo' },
    expected: { anon: 401, student_owner: 200, student_other: 404, lecturer_se: 403, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'POST /api/bookings/bulk-delete',
    method: 'POST',
    path: '/api/bookings/bulk-delete',
    body: { ids: [101] },
    expected: { anon: 401, student_owner: 200, student_other: 403, lecturer_se: 403, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'POST /api/uploads/complete',
    method: 'POST',
    path: '/api/uploads/complete',
    body: { storageKey: 'u1/report-101.pdf' },
    expected: { anon: 401, student_owner: 200, student_other: 403, lecturer_se: 403, admin_t1: 403, revoked_admin: 401 },
  },
  {
    routeKey: 'GET /api/me',
    method: 'GET',
    path: '/api/me',
    expected: { anon: 401, student_owner: 200, student_other: 200, lecturer_se: 200, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'PATCH /api/me',
    method: 'PATCH',
    path: '/api/me',
    body: { displayName: 'Updated Display' },
    expected: { anon: 401, student_owner: 200, student_other: 200, lecturer_se: 200, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'GET /api/admin/audit-logs',
    method: 'GET',
    path: '/api/admin/audit-logs',
    expected: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'POST /api/admin/export-csv',
    method: 'POST',
    path: '/api/admin/export-csv',
    expected: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin_t1: 200, revoked_admin: 401 },
  },
  {
    routeKey: 'GET /api/admin/shadow-debug',
    method: 'GET',
    path: '/api/admin/shadow-debug',
    expected: { anon: 401, student_owner: 403, student_other: 403, lecturer_se: 403, admin_t1: 403, revoked_admin: 401 },
  },
]);

function setupHardenedDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      username TEXT NOT NULL UNIQUE,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL,
      department TEXT NOT NULL,
      tenant_id TEXT NOT NULL,
      role_version INTEGER NOT NULL DEFAULT 1,
      quota_hours INTEGER NOT NULL DEFAULT 4,
      password_hash TEXT NOT NULL,
      internal_note TEXT NOT NULL
    );
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      room TEXT NOT NULL,
      owner_id INTEGER NOT NULL,
      tenant_id TEXT NOT NULL,
      department TEXT NOT NULL,
      purpose TEXT NOT NULL,
      status TEXT NOT NULL,
      pin_code TEXT NOT NULL,
      storage_key TEXT NOT NULL
    );
  &#96;);

  const insUser = db.prepare(&#96;
    INSERT INTO users
      (id, username, display_name, role, department, tenant_id, role_version, quota_hours, password_hash, internal_note)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  &#96;);
  insUser.run(1, 'an', 'Nguyen Van An', 'student', 'SE', 't1', 1, 4, '$scrypt$hash_an_secret', 'Flag: normal student');
  insUser.run(2, 'binh', 'Tran Thi Binh', 'student', 'SE', 't1', 1, 4, '$scrypt$hash_binh_secret', 'Flag: normal student');
  insUser.run(3, 'co_lan', 'Le Thi Lan', 'lecturer', 'SE', 't1', 1, 20, '$scrypt$hash_lan_secret', 'SE dept advisor');
  insUser.run(4, 'admin_huy', 'Pham Gia Huy', 'admin', 'SE', 't1', 1, 100, '$scrypt$hash_huy_secret', 'Campus t1 admin');
  insUser.run(5, 'chi_t2', 'Do Minh Chi', 'student', 'AI', 't2', 1, 4, '$scrypt$hash_chi_secret', 'Tenant t2 student');
  insUser.run(6, 'ex_admin', 'Vo Quoc Bao', 'admin', 'SE', 't1', 1, 100, '$scrypt$hash_bao_secret', 'Will be demoted');

  const insBooking = db.prepare(&#96;
    INSERT INTO bookings
      (id, room, owner_id, tenant_id, department, purpose, status, pin_code, storage_key)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  &#96;);
  insBooking.run(101, 'Lab-B301', 1, 't1', 'SE', 'SWP391 sprint review', 'PENDING', '4190', 'u1/report-101.pdf');
  insBooking.run(102, 'Lab-B302', 2, 't1', 'SE', 'Capstone hardware test', 'APPROVED', '8842', 'u2/report-102.pdf');
  insBooking.run(201, 'Lab-AI01', 5, 't2', 'AI', 'Partner campus ML run', 'APPROVED', '9915', 'u5/report-201.pdf');
  return db;
}

function signToken(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  return &#96;&#36;{body}.&#36;{sig}&#96;;
}

function verifySignatureSafe(body, sig) {
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  return a.length === b.length &amp;&amp; crypto.timingSafeEqual(a, b);
}

function normalizePath(rawPath) {
  const clean = String(rawPath || '/').split('?')[0].toLowerCase().replace(/&#92;/+$/, '');
  return clean || '/';
}

function parsePositiveIntId(raw) {
  if (typeof raw !== 'string' || !/^[1-9]&#92;d*$/.test(raw)) return null;
  const num = Number(raw);
  return Number.isSafeInteger(num) ? num : null;
}

const PROFILE_UPDATE_SCHEMA = {
  displayName: (v) =&gt; typeof v === 'string' &amp;&amp; v.trim().length &gt;= 2 &amp;&amp; v.trim().length &lt;= 60,
};

const BOOKING_UPDATE_SCHEMA = {
  purpose: (v) =&gt; typeof v === 'string' &amp;&amp; v.trim().length &gt;= 3 &amp;&amp; v.trim().length &lt;= 120,
};

function formatValidationError(parsed) {
  const errBody = { error: parsed.error };
  if (parsed.fields) errBody.fields = parsed.fields;
  if (parsed.field) errBody.field = parsed.field;
  return { status: parsed.status, body: errBody };
}

export function createHardenedLabFlowApp() {
  const db = setupHardenedDb();
  const internalLogs = [];
  const routes = [];

  function register(method, pattern, routeKey, handler) {
    routes.push({ method, pattern, routeKey, handler });
  }

  function issueToken(userId, options = {}) {
    const u = db.prepare('SELECT id, username, role_version FROM users WHERE id = ?').get(userId);
    const nowSec = Math.floor(Date.now() / 1000);
    const ttlSeconds = Number.isFinite(options.ttlSeconds) ? options.ttlSeconds : TOKEN_TTL_SECONDS;
    <span class="tok-comment">// Token tối giản: mang sub + rv + exp (mặc định 15 phút); role/tenant/dept chuẩn luôn đọc từ CSDL</span>
    return signToken({ sub: u.id, rv: u.role_version, exp: nowSec + ttlSeconds });
  }

  function demoteUser(userId, newRole) {
    db.prepare('UPDATE users SET role = ?, role_version = role_version + 1 WHERE id = ?').run(newRole, userId);
  }

  function authenticate(headers) {
    <span class="tok-comment">// Đọc header không phân biệt hoa/thường và KHÔNG BAO GIỜ đọc x-user-role hay x-user-id</span>
    const authKey = Object.keys(headers || {}).find((k) =&gt; k.toLowerCase() === 'authorization');
    const rawAuth = authKey ? headers[authKey] : null;
    if (!rawAuth || typeof rawAuth !== 'string' || !rawAuth.startsWith('Bearer ')) {
      return { ok: false, status: 401, error: 'UNAUTHENTICATED' };
    }
    const parts = rawAuth.slice(7).split('.');
    if (parts.length !== 2 || !parts[0] || !parts[1]) {
      return { ok: false, status: 401, error: 'INVALID_TOKEN' };
    }
    if (!verifySignatureSafe(parts[0], parts[1])) {
      return { ok: false, status: 401, error: 'INVALID_TOKEN' };
    }
    let claims;
    try {
      claims = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
    } catch {
      return { ok: false, status: 401, error: 'INVALID_TOKEN' };
    }
    if (!claims || typeof claims.sub !== 'number' || typeof claims.rv !== 'number' || typeof claims.exp !== 'number') {
      return { ok: false, status: 401, error: 'INVALID_TOKEN' };
    }
    const nowSec = Math.floor(Date.now() / 1000);
    if (claims.exp &lt;= nowSec) {
      return { ok: false, status: 401, error: 'TOKEN_EXPIRED' };
    }
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(claims.sub);
    if (!user) return { ok: false, status: 401, error: 'UNAUTHENTICATED' };
    <span class="tok-comment">// Đối chiếu phiên bản quyền ngay lập tức trên mọi request</span>
    if (user.role_version !== claims.rv) {
      return { ok: false, status: 401, error: 'SESSION_REVOKED' };
    }
    return { ok: true, user };
  }

  <span class="tok-comment">// Đăng ký toàn bộ tuyến (mọi tuyến đều đi qua phễu AuthN -&gt; Deny-by-Default -&gt; RBAC)</span>
  register('GET', /^&#92;/api&#92;/bookings&#92;/(?&lt;id&gt;[^/]+)$/, 'GET /api/bookings/:id', ({ user, params }) =&gt; {
    const id = parsePositiveIntId(params.id);
    if (!id) return { status: 400, body: { error: 'INVALID_ID' } };

    if (user.role === 'student') {
      const row = db
        .prepare('SELECT id, room, owner_id, tenant_id, department, purpose, status, pin_code, storage_key FROM bookings WHERE id = ? AND owner_id = ? AND tenant_id = ?')
        .get(id, user.id, user.tenant_id);
      <span class="tok-comment">// Trả 404 đồng nhất để chống Existence Oracle</span>
      return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
    }
    if (user.role === 'lecturer') {
      const row = db
        .prepare('SELECT id, room, owner_id, tenant_id, department, purpose, status, storage_key FROM bookings WHERE id = ? AND tenant_id = ? AND department = ?')
        .get(id, user.tenant_id, user.department);
      if (!row) return { status: 404, body: { error: 'NOT_FOUND' } };
      return { status: 200, body: { ...row, pin_code: null } };
    }
    <span class="tok-comment">// Quản trị viên vẫn bị khoá chặt trong đúng tenant_id của mình!</span>
    const row = db
      .prepare('SELECT id, room, owner_id, tenant_id, department, purpose, status, pin_code, storage_key FROM bookings WHERE id = ? AND tenant_id = ?')
      .get(id, user.tenant_id);
    return row ? { status: 200, body: row } : { status: 404, body: { error: 'NOT_FOUND' } };
  });

  register('PATCH', /^&#92;/api&#92;/bookings&#92;/(?&lt;id&gt;[^/]+)$/, 'PATCH /api/bookings/:id', ({ user, params, body }) =&gt; {
    const id = parsePositiveIntId(params.id);
    if (!id) return { status: 400, body: { error: 'INVALID_ID' } };

    const parsed = parseWithAllowlist(body, BOOKING_UPDATE_SCHEMA);
    if (!parsed.ok) return formatValidationError(parsed);

    <span class="tok-comment">// Kiểm quyền sở hữu + tenant nguyên tử ngay trong mệnh đề WHERE</span>
    const result =
      user.role === 'admin'
        ? db.prepare('UPDATE bookings SET purpose = ? WHERE id = ? AND tenant_id = ?').run(parsed.dto.purpose.trim(), id, user.tenant_id)
        : db.prepare('UPDATE bookings SET purpose = ? WHERE id = ? AND owner_id = ? AND tenant_id = ?').run(parsed.dto.purpose.trim(), id, user.id, user.tenant_id);

    if (result.changes === 0) return { status: 404, body: { error: 'NOT_FOUND' } };
    const updated = db.prepare('SELECT id, room, owner_id, tenant_id, department, purpose, status, storage_key FROM bookings WHERE id = ?').get(id);
    return { status: 200, body: updated };
  });

  register('POST', /^&#92;/api&#92;/bookings&#92;/bulk-delete$/, 'POST /api/bookings/bulk-delete', ({ user, body }) =&gt; {
    const parsed = parseWithAllowlist(body, {
      ids: (v) =&gt; Array.isArray(v) &amp;&amp; v.length &gt; 0 &amp;&amp; v.length &lt;= 50 &amp;&amp; v.every((x) =&gt; Number.isInteger(x) &amp;&amp; x &gt; 0),
    });
    if (!parsed.ok) return formatValidationError(parsed);

    const uniqueIds = [...new Set(parsed.dto.ids)];
    <span class="tok-comment">// Giao dịch nguyên tử: từ chối toàn bộ lô nếu BẤT KỲ id nào nằm ngoài quyền sở hữu/tenant</span>
    db.exec('BEGIN');
    try {
      const checkStmt =
        user.role === 'admin'
          ? db.prepare('SELECT id FROM bookings WHERE id = ? AND tenant_id = ?')
          : db.prepare('SELECT id FROM bookings WHERE id = ? AND owner_id = ? AND tenant_id = ?');

      for (const id of uniqueIds) {
        const owned = user.role === 'admin' ? checkStmt.get(id, user.tenant_id) : checkStmt.get(id, user.id, user.tenant_id);
        if (!owned) {
          db.exec('ROLLBACK');
          return { status: 403, body: { error: 'BULK_OWNERSHIP_DENIED' } };
        }
      }

      const delStmt =
        user.role === 'admin'
          ? db.prepare('DELETE FROM bookings WHERE id = ? AND tenant_id = ?')
          : db.prepare('DELETE FROM bookings WHERE id = ? AND owner_id = ? AND tenant_id = ?');
      let deleted = 0;
      for (const id of uniqueIds) {
        deleted += (user.role === 'admin' ? delStmt.run(id, user.tenant_id) : delStmt.run(id, user.id, user.tenant_id)).changes;
      }
      db.exec('COMMIT');
      return { status: 200, body: { deleted } };
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  });

  register('POST', /^&#92;/api&#92;/uploads&#92;/complete$/, 'POST /api/uploads/complete', ({ user, body }) =&gt; {
    const parsed = parseWithAllowlist(body, { storageKey: (v) =&gt; typeof v === 'string' &amp;&amp; v.length &gt; 0 });
    if (!parsed.ok) return formatValidationError(parsed);

    if (!keyBelongsToUser(parsed.dto.storageKey, user.id)) {
      return { status: 403, body: { error: 'KEY_NOT_OWNED' } };
    }
    return { status: 200, body: { queued: true, storageKey: parsed.dto.storageKey, ownerId: user.id } };
  });

  register('GET', /^&#92;/api&#92;/me$/, 'GET /api/me', ({ user }) =&gt; {
    return { status: 200, body: toPublicUser(user) };
  });

  register('PATCH', /^&#92;/api&#92;/me$/, 'PATCH /api/me', ({ user, body }) =&gt; {
    const parsed = parseWithAllowlist(body, PROFILE_UPDATE_SCHEMA);
    if (!parsed.ok) return formatValidationError(parsed);

    db.prepare('UPDATE users SET display_name = ? WHERE id = ?').run(parsed.dto.displayName.trim(), user.id);
    const fresh = db.prepare('SELECT * FROM users WHERE id = ?').get(user.id);
    return { status: 200, body: toPublicUser(fresh) };
  });

  register('GET', /^&#92;/api&#92;/admin&#92;/audit-logs$/, 'GET /api/admin/audit-logs', ({ user }) =&gt; {
    return {
      status: 200,
      body: { tenantId: user.tenant_id, logs: ['2026-11-28 admin_huy rotated DB key', '2026-11-29 backup OK'] },
    };
  });

  register('POST', /^&#92;/api&#92;/admin&#92;/export-csv$/, 'POST /api/admin/export-csv', ({ user }) =&gt; {
    const rows = db.prepare('SELECT id, username, role, tenant_id FROM users WHERE tenant_id = ?').all(user.tenant_id);
    return { status: 200, body: { tenantId: user.tenant_id, exportedRows: rows.length } };
  });

  <span class="tok-comment">// Cố ý đăng ký KHÔNG có mục trong ROUTE_POLICIES để kiểm chứng mặc định từ chối!</span>
  register('GET', /^&#92;/api&#92;/admin&#92;/shadow-debug$/, 'GET /api/admin/shadow-debug', () =&gt; {
    return { status: 200, body: { debug: 'should never be reachable without policy' } };
  });

  function request({ method, path: rawPath, headers = {}, body = null }) {
    <span class="tok-comment">// Phớt lờ hoàn toàn X-HTTP-Method-Override; chuẩn hoá phương thức &amp; đường dẫn</span>
    const upperMethod = String(method || '').toUpperCase();
    const cleanPath = normalizePath(rawPath);

    let matchedRoute = null;
    let matchedParams = {};
    let pathMatchedOtherMethod = false;

    for (const r of routes) {
      const m = cleanPath.match(r.pattern);
      if (m) {
        if (r.method === upperMethod) {
          matchedRoute = r;
          matchedParams = m.groups || {};
          break;
        }
        pathMatchedOtherMethod = true;
      }
    }

    if (!matchedRoute) {
      if (pathMatchedOtherMethod) return { status: 405, body: { error: 'METHOD_NOT_ALLOWED' } };
      return { status: 404, body: { error: 'ROUTE_NOT_FOUND' } };
    }

    <span class="tok-comment">// Tầng 1: Xác thực TRƯỚC (401 trước 403)</span>
    const auth = authenticate(headers);
    if (!auth.ok) return { status: auth.status, body: { error: auth.error } };

    <span class="tok-comment">// Tầng 2: Tra bảng chính sách mặc định từ chối (kể cả admin cũng bị chặn nếu thiếu policy!)</span>
    const policy = ROUTE_POLICIES[matchedRoute.routeKey];
    if (!policy) {
      internalLogs.push(&#96;[INTERNAL] POLICY_MISSING route=&#36;{matchedRoute.routeKey} user=&#36;{auth.user.username}&#96;);
      return { status: 403, body: { error: 'FORBIDDEN' } };
    }

    <span class="tok-comment">// Tầng 3: Kiểm tra quyền RBAC theo vai trò hiện tại trong CSDL</span>
    const perms = ROLE_PERMISSIONS[auth.user.role];
    if (!perms || !perms.has(policy.permission)) {
      return { status: 403, body: { error: 'FORBIDDEN' } };
    }

    <span class="tok-comment">// Tầng 4: Handler kiểm tra sở hữu bản ghi/tenant/ABAC + lọc Allowlist DTO</span>
    return matchedRoute.handler({ user: auth.user, params: matchedParams, body });
  }

  return {
    db,
    issueToken,
    demoteUser,
    listRoutes: () =&gt; routes.map((r) =&gt; r.routeKey),
    getInternalLogs: () =&gt; [...internalLogs],
    request,
  };
}

<span class="tok-comment">// Chỉ chạy bản in kiểm chứng khi gọi trực tiếp (không chạy khi bị bộ test import)</span>
if (process.argv[1] &amp;&amp; path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const app = createHardenedLabFlowApp();
  try {
    const anToken = app.issueToken(1);
    const lanToken = app.issueToken(3);
    const adminToken = app.issueToken(4);
    const exAdminOldToken = app.issueToken(6);
    app.demoteUser(6, 'student');

    console.log('=== [1] IDOR / BOLA BLOCKED ===');
    console.log('an reads binh 102:', app.request({ method: 'GET', path: '/api/bookings/102', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } }));
    console.log('co_lan reads SE 102 (PIN masked):', app.request({ method: 'GET', path: '/api/bookings/102', headers: { authorization: &#96;Bearer &#36;{lanToken}&#96; } }).body);
    console.log('admin_huy (t1) reads chi_t2 201 (t2):', app.request({ method: 'GET', path: '/api/bookings/201', headers: { authorization: &#96;Bearer &#36;{adminToken}&#96; } }));
    console.log('an claims binh storageKey:', app.request({ method: 'POST', path: '/api/uploads/complete', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; }, body: { storageKey: 'u2/report-102.pdf' } }));
    console.log('an bulk-deletes [101, 102]:', app.request({ method: 'POST', path: '/api/bookings/bulk-delete', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; }, body: { ids: [101, 102] } }));
    console.log('Bookings still intact after rolled-back bulk delete:', app.db.prepare('SELECT id FROM bookings ORDER BY id').all().map((r) =&gt; r.id));

    console.log('&#92;n=== [2] RBAC / BFLA, DENY-BY-DEFAULT &amp; STALE/EXPIRED TOKEN BLOCKED ===');
    console.log('an spoofs x-user-role=admin:', app.request({ method: 'GET', path: '/api/admin/audit-logs', headers: { authorization: &#96;Bearer &#36;{anToken}&#96;, 'x-user-role': 'admin' } }));
    console.log('an calls /api/admin/export-csv:', app.request({ method: 'POST', path: '/api/admin/export-csv', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } }));
    console.log('ex_admin uses stale rv=1 token:', app.request({ method: 'GET', path: '/api/admin/audit-logs', headers: { authorization: &#96;Bearer &#36;{exAdminOldToken}&#96; } }));
    const expiredAnToken = app.issueToken(1, { ttlSeconds: -60 });
    console.log('an uses expired token (exp &lt; now):', app.request({ method: 'GET', path: '/api/me', headers: { authorization: &#96;Bearer &#36;{expiredAnToken}&#96; } }));
    console.log('admin calls unconfigured /api/admin/shadow-debug:', app.request({ method: 'GET', path: '/api/admin/shadow-debug', headers: { authorization: &#96;Bearer &#36;{adminToken}&#96; } }));
    console.log('Internal policy logs:', app.getInternalLogs());

    console.log('&#92;n=== [3] MASS ASSIGNMENT, PROTOTYPE POLLUTION &amp; DATA LEAK BLOCKED ===');
    console.log('GET /api/me (clean DTO):', app.request({ method: 'GET', path: '/api/me', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; } }).body);
    const hostileMe = JSON.parse('{"displayName":"An VIP","role":"admin","quota_hours":999,"__proto__":{"isAdmin":true}}');
    console.log('PATCH /api/me with role+__proto__:', app.request({ method: 'PATCH', path: '/api/me', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; }, body: hostileMe }));
    console.log('PATCH /api/bookings/101 with status+owner_id:', app.request({ method: 'PATCH', path: '/api/bookings/101', headers: { authorization: &#96;Bearer &#36;{anToken}&#96; }, body: { purpose: 'Demo', status: 'APPROVED', owner_id: 2 } }));
    console.log('Object.prototype.isAdmin:', ({}).isAdmin);
  } finally {
    app.db.close();
  }
}</code></pre>

<div class="out">=== [1] IDOR / BOLA BLOCKED ===
an reads binh 102: { status: 404, body: { error: 'NOT_FOUND' } }
co_lan reads SE 102 (PIN masked): {
  id: 102,
  room: 'Lab-B302',
  owner_id: 2,
  tenant_id: 't1',
  department: 'SE',
  purpose: 'Capstone hardware test',
  status: 'APPROVED',
  storage_key: 'u2/report-102.pdf',
  pin_code: null
}
admin_huy (t1) reads chi_t2 201 (t2): { status: 404, body: { error: 'NOT_FOUND' } }
an claims binh storageKey: { status: 403, body: { error: 'KEY_NOT_OWNED' } }
an bulk-deletes [101, 102]: { status: 403, body: { error: 'BULK_OWNERSHIP_DENIED' } }
Bookings still intact after rolled-back bulk delete: [ 101, 102, 201 ]

=== [2] RBAC / BFLA, DENY-BY-DEFAULT &amp; STALE/EXPIRED TOKEN BLOCKED ===
an spoofs x-user-role=admin: { status: 403, body: { error: 'FORBIDDEN' } }
an calls /api/admin/export-csv: { status: 403, body: { error: 'FORBIDDEN' } }
ex_admin uses stale rv=1 token: { status: 401, body: { error: 'SESSION_REVOKED' } }
an uses expired token (exp &lt; now): { status: 401, body: { error: 'TOKEN_EXPIRED' } }
admin calls unconfigured /api/admin/shadow-debug: { status: 403, body: { error: 'FORBIDDEN' } }
Internal policy logs: [
  '[INTERNAL] POLICY_MISSING route=GET /api/admin/shadow-debug user=admin_huy'
]

=== [3] MASS ASSIGNMENT, PROTOTYPE POLLUTION &amp; DATA LEAK BLOCKED ===
GET /api/me (clean DTO): {
  id: 1,
  username: 'an',
  displayName: 'Nguyen Van An',
  role: 'student',
  department: 'SE',
  tenantId: 't1',
  quotaHours: 4
}
PATCH /api/me with role+__proto__: {
  status: 400,
  body: {
    error: 'UNKNOWN_FIELDS',
    fields: [ 'role', 'quota_hours', '__proto__' ]
  }
}
PATCH /api/bookings/101 with status+owner_id: {
  status: 400,
  body: { error: 'UNKNOWN_FIELDS', fields: [ 'status', 'owner_id' ] }
}
Object.prototype.isAdmin: undefined</div>

<p>Bây giờ hãy chạy bộ test chấm điểm 10 tiêu chí (<code>chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</code>) bằng lệnh <code>node --test --test-reporter=spec chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Chạy: node --test --test-reporter=spec chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</span>
<span class="tok-comment">// Bộ test chấm điểm tự động Lab 3 (10 tiêu chí = 10,0 điểm).</span>
<span class="tok-comment">// Khi chấm bài tự viết, đổi dòng 13 thành import từ './my-fix.mjs'.</span>
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  AUTHZ_MATRIX,
  createHardenedLabFlowApp,
  keyBelongsToUser,
  parseWithAllowlist,
  toPublicUser,
} from './02-loi-giai-va-chuan.mjs';

function buildPersonas(app) {
  const revokedToken = app.issueToken(6);
  app.demoteUser(6, 'student');
  return {
    anon: {},
    student_owner: { authorization: &#96;Bearer &#36;{app.issueToken(1)}&#96; },
    student_other: { authorization: &#96;Bearer &#36;{app.issueToken(2)}&#96; },
    lecturer_se: { authorization: &#96;Bearer &#36;{app.issueToken(3)}&#96; },
    admin_t1: { authorization: &#96;Bearer &#36;{app.issueToken(4)}&#96; },
    revoked_admin: { authorization: &#96;Bearer &#36;{revokedToken}&#96; },
  };
}

describe('Lab 3 — Chapter 3 Broken Access Control &amp; Authz Matrix (10/10 Rubric)', () =&gt; {
  it('1. Blocks IDOR &amp; cross-tenant reads with consistent 404 and masks PIN for lecturers (Lesson 3.1)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const own = app.request({ method: 'GET', path: '/api/bookings/101', headers: p.student_owner });
      assert.equal(own.status, 200);
      assert.equal(own.body.pin_code, '4190');

      const other = app.request({ method: 'GET', path: '/api/bookings/102', headers: p.student_owner });
      const missing = app.request({ method: 'GET', path: '/api/bookings/999', headers: p.student_owner });
      assert.equal(other.status, 404);
      assert.deepEqual(other.body, missing.body, 'Cross-user 404 must match non-existent ID to avoid Existence Oracle');

      const lecturerSameDept = app.request({ method: 'GET', path: '/api/bookings/102', headers: p.lecturer_se });
      assert.equal(lecturerSameDept.status, 200);
      assert.equal(lecturerSameDept.body.pin_code, null, 'Lecturer view must mask sensitive room PIN');

      const crossTenantAdmin = app.request({ method: 'GET', path: '/api/bookings/201', headers: p.admin_t1 });
      assert.equal(crossTenantAdmin.status, 404, 'Tenant t1 admin must not read tenant t2 booking');
    } finally {
      app.db.close();
    }
  });

  it('2. Blocks atomic Bulk IDOR (zero partial deletes) and foreign storageKey claims (Lesson 3.1)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const bulkMixed = app.request({
        method: 'POST',
        path: '/api/bookings/bulk-delete',
        headers: p.student_owner,
        body: { ids: [101, 102] },
      });
      assert.equal(bulkMixed.status, 403);
      assert.equal(bulkMixed.body.error, 'BULK_OWNERSHIP_DENIED');

      <span class="tok-comment">// Kiểm chứng tác dụng phụ CSDL: không xoá bất kỳ dòng nào trong [101, 102]</span>
      const remaining = app.db.prepare('SELECT id FROM bookings WHERE id IN (101, 102) ORDER BY id').all().map((r) =&gt; r.id);
      assert.deepEqual(remaining, [101, 102], 'Failed bulk delete must roll back completely');

      const badKey = app.request({
        method: 'POST',
        path: '/api/uploads/complete',
        headers: p.student_owner,
        body: { storageKey: 'u2/report-102.pdf' },
      });
      assert.equal(badKey.status, 403);
      assert.equal(badKey.body.error, 'KEY_NOT_OWNED');
      assert.equal(keyBelongsToUser('u1/../u2/report-102.pdf', 1), false);
      assert.equal(keyBelongsToUser('u1/report-101.pdf', 1), true);
    } finally {
      app.db.close();
    }
  });

  it('3. Blocks BFLA, spoofed x-user-role headers, and unguarded secondary routes (Lesson 3.2)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const anonRes = app.request({ method: 'GET', path: '/api/admin/audit-logs', headers: { 'x-user-role': 'admin' } });
      assert.equal(anonRes.status, 401);

      const spoofRes = app.request({
        method: 'GET',
        path: '/api/admin/audit-logs',
        headers: { ...p.student_owner, 'x-user-role': 'admin', 'x-user-id': '4' },
      });
      assert.equal(spoofRes.status, 403);

      const exportStudent = app.request({ method: 'POST', path: '/api/admin/export-csv', headers: p.student_owner });
      assert.equal(exportStudent.status, 403);

      const exportAdmin = app.request({ method: 'POST', path: '/api/admin/export-csv', headers: p.admin_t1 });
      assert.equal(exportAdmin.status, 200);
      assert.equal(exportAdmin.body.tenantId, 't1');
    } finally {
      app.db.close();
    }
  });

  it('4. Enforces Deny-by-Default on routes missing policy with generic 403 + internal log (Lesson 3.2)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const anonShadow = app.request({ method: 'GET', path: '/api/admin/shadow-debug', headers: p.anon });
      assert.equal(anonShadow.status, 401, 'AuthN must still run before policy check');

      const adminShadow = app.request({ method: 'GET', path: '/api/admin/shadow-debug', headers: p.admin_t1 });
      assert.equal(adminShadow.status, 403, 'Even admin must be denied on a route without explicit policy');
      assert.equal(adminShadow.body.error, 'FORBIDDEN', 'Client response must stay generic');
      assert.ok(
        app.getInternalLogs().some((line) =&gt; line.includes('POLICY_MISSING') &amp;&amp; line.includes('GET /api/admin/shadow-debug')),
        'Internal log must record POLICY_MISSING for ops debugging'
      );
    } finally {
      app.db.close();
    }
  });

  it('5. Immediately revokes stale tokens on role_version bump, rejects expired tokens and tampered signatures (Lesson 3.2)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const stale = app.request({ method: 'GET', path: '/api/admin/audit-logs', headers: p.revoked_admin });
      assert.equal(stale.status, 401);
      assert.equal(stale.body.error, 'SESSION_REVOKED');

      const expiredToken = app.issueToken(1, { ttlSeconds: -60 });
      const expired = app.request({
        method: 'GET',
        path: '/api/me',
        headers: { authorization: &#96;Bearer &#36;{expiredToken}&#96; },
      });
      assert.equal(expired.status, 401);
      assert.equal(expired.body.error, 'TOKEN_EXPIRED');

      const validToken = app.issueToken(4);
      const tampered = validToken.slice(0, -1) + (validToken.endsWith('A') ? 'B' : 'A');
      const forged = app.request({
        method: 'GET',
        path: '/api/admin/audit-logs',
        headers: { authorization: &#96;Bearer &#36;{tampered}&#96; },
      });
      assert.equal(forged.status, 401);
      assert.equal(forged.body.error, 'INVALID_TOKEN');
    } finally {
      app.db.close();
    }
  });

  it('6. Blocks Mass Assignment on profile &amp; booking updates and verifies DB columns unchanged (Lesson 3.3)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const badProfile = app.request({
        method: 'PATCH',
        path: '/api/me',
        headers: p.student_owner,
        body: { displayName: 'An Hacker', role: 'admin', quota_hours: 999 },
      });
      assert.equal(badProfile.status, 400);
      assert.equal(badProfile.body.error, 'UNKNOWN_FIELDS');

      const dbUser = app.db.prepare('SELECT role, quota_hours FROM users WHERE id = 1').get();
      assert.equal(dbUser.role, 'student');
      assert.equal(dbUser.quota_hours, 4);

      const badBooking = app.request({
        method: 'PATCH',
        path: '/api/bookings/101',
        headers: p.student_owner,
        body: { purpose: 'Trying self-approve', status: 'APPROVED', owner_id: 2 },
      });
      assert.equal(badBooking.status, 400);
      assert.equal(badBooking.body.error, 'UNKNOWN_FIELDS');

      const dbBooking = app.db.prepare('SELECT status, owner_id FROM bookings WHERE id = 101').get();
      assert.equal(dbBooking.status, 'PENDING');
      assert.equal(dbBooking.owner_id, 1);
    } finally {
      app.db.close();
    }
  });

  it('7. Blocks Prototype Pollution keys and prevents Excessive Data Exposure via DTO projection (Lesson 3.3)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const protoPayload = JSON.parse('{"displayName":"An","__proto__":{"isAdmin":true}}');
      const res = app.request({ method: 'PATCH', path: '/api/me', headers: p.student_owner, body: protoPayload });
      assert.equal(res.status, 400);
      assert.equal(({}).isAdmin, undefined, 'Object.prototype must never be polluted');

      const parsedHelper = parseWithAllowlist(protoPayload, { displayName: (v) =&gt; typeof v === 'string' });
      assert.equal(parsedHelper.ok, false);

      const me = app.request({ method: 'GET', path: '/api/me', headers: p.student_owner });
      assert.equal(me.status, 200);
      assert.equal('password_hash' in me.body, false, 'password_hash must never be returned');
      assert.equal('internal_note' in me.body, false, 'internal_note must never be returned');
      const projected = toPublicUser({ id: 1, username: 'an', display_name: 'An', role: 'student', department: 'SE', tenant_id: 't1', quota_hours: 4, password_hash: 'x', internal_note: 'y' });
      assert.equal('password_hash' in projected, false);
    } finally {
      app.db.close();
    }
  });

  it('8. Passes the full Role x Endpoint Authorisation Matrix (9 routes x 6 personas = 54 exact checks) (Lesson 3.4)', () =&gt; {
    let checked = 0;
    for (const row of AUTHZ_MATRIX) {
      for (const [personaName, expectedStatus] of Object.entries(row.expected)) {
        <span class="tok-comment">// Tạo mới CSDL cô lập cho từng ô để lệnh xoá không làm lệch các ô phía sau</span>
        const app = createHardenedLabFlowApp();
        try {
          const personas = buildPersonas(app);
          const res = app.request({
            method: row.method,
            path: row.path,
            headers: personas[personaName],
            body: row.body ?? null,
          });
          assert.equal(
            res.status,
            expectedStatus,
            &#96;Matrix mismatch for [&#36;{personaName}] on &#36;{row.routeKey}: expected &#36;{expectedStatus}, got &#36;{res.status}&#96;
          );
          checked++;
        } finally {
          app.db.close();
        }
      }
    }
    assert.equal(checked, 54, 'All 9 routes x 6 personas must be verified');
  });

  it('9. Route Coverage Gate fails immediately if any registered route is omitted from AUTHZ_MATRIX (Lesson 3.4)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const registered = new Set(app.listRoutes());
      const tested = new Set(AUTHZ_MATRIX.map((r) =&gt; r.routeKey));
      const missingFromMatrix = [...registered].filter((k) =&gt; !tested.has(k));
      assert.deepEqual(
        missingFromMatrix,
        [],
        &#96;Every registered route must be listed in AUTHZ_MATRIX; missing: &#36;{missingFromMatrix.join(', ')}&#96;
      );
    } finally {
      app.db.close();
    }
  });

  it('10. Hardens path normalization, ignores X-HTTP-Method-Override, returns 405, and validates IDs (Lesson 3.4)', () =&gt; {
    const app = createHardenedLabFlowApp();
    try {
      const p = buildPersonas(app);
      const upperSlash = app.request({ method: 'GET', path: '/API/Admin/Audit-Logs///', headers: p.student_owner });
      assert.equal(upperSlash.status, 403);

      const overrideAttempt = app.request({
        method: 'DELETE',
        path: '/api/admin/audit-logs',
        headers: { ...p.admin_t1, 'x-http-method-override': 'GET' },
      });
      assert.equal(overrideAttempt.status, 405);

      const badId = app.request({ method: 'GET', path: '/api/bookings/101,102', headers: p.student_owner });
      assert.equal(badId.status, 400);
      assert.equal(badId.body.error, 'INVALID_ID');
    } finally {
      app.db.close();
    }
  });
});</code></pre>

<div class="out">▶ Lab 3 — Chapter 3 Broken Access Control &amp; Authz Matrix (10/10 Rubric)
  ✔ 1. Blocks IDOR &amp; cross-tenant reads with consistent 404 and masks PIN for lecturers (Lesson 3.1) (3.163083ms)
  ✔ 2. Blocks atomic Bulk IDOR (zero partial deletes) and foreign storageKey claims (Lesson 3.1) (0.778458ms)
  ✔ 3. Blocks BFLA, spoofed x-user-role headers, and unguarded secondary routes (Lesson 3.2) (0.561042ms)
  ✔ 4. Enforces Deny-by-Default on routes missing policy with generic 403 + internal log (Lesson 3.2) (0.383417ms)
  ✔ 5. Immediately revokes stale tokens on role_version bump, rejects expired tokens and tampered signatures (Lesson 3.2) (0.355291ms)
  ✔ 6. Blocks Mass Assignment on profile &amp; booking updates and verifies DB columns unchanged (Lesson 3.3) (0.442792ms)
  ✔ 7. Blocks Prototype Pollution keys and prevents Excessive Data Exposure via DTO projection (Lesson 3.3) (0.392709ms)
  ✔ 8. Passes the full Role x Endpoint Authorisation Matrix (9 routes x 6 personas = 54 exact checks) (Lesson 3.4) (9.624583ms)
  ✔ 9. Route Coverage Gate fails immediately if any registered route is omitted from AUTHZ_MATRIX (Lesson 3.4) (0.241292ms)
  ✔ 10. Hardens path normalization, ignores X-HTTP-Method-Override, returns 405, and validates IDs (Lesson 3.4) (0.321917ms)
✔ Lab 3 — Chapter 3 Broken Access Control &amp; Authz Matrix (10/10 Rubric) (17.169625ms)
ℹ tests 10
ℹ suites 1
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 80.483291</div>

<h3>🚀 Thử thách thêm (cho người muốn đi xa hơn)</h3>
<ul>
  <li><strong>Thử thách 1 — Thêm tuyến duyệt lịch theo ABAC (thuộc tính khoa &amp; tenant):</strong> thêm tuyến <code>POST /api/bookings/:id/approve</code> yêu cầu quyền <code>booking:approve</code> cấp cho <code>lecturer</code> và <code>admin</code>, ràng buộc giảng viên chỉ duyệt được lịch đặt cùng <code>tenant_id</code> <em>và</em> cùng <code>department</code> (giảng viên khác khoa nhận <code>403</code>). Hãy chạy Test #9 (Cổng kiểm độ phủ tuyến) để tận mắt thấy CI báo đỏ cho tới khi bạn bổ sung tuyến mới vào <code>AUTHZ_MATRIX</code>!</li>
  <li><strong>Thử thách 2 — Bọc <code>createHardenedLabFlowApp()</code> trong máy chủ <code>node:http</code> cục bộ trên một cổng trống (ví dụ <code>127.0.0.1:18535</code>):</strong> chuyển tiếp method, path, headers và thân JSON vào <code>app.request(...)</code> rồi dùng <code>curl</code> hoặc Burp Suite Repeater trên máy bạn để xem trực tiếp các mã HTTP <code>401</code>/<code>403</code>/<code>404</code>/<code>405</code> thật qua mạng cục bộ.</li>
  <li><strong>Thử thách 3 — Lắp PostgreSQL Row-Level Security (RLS — bảo mật mức dòng) làm tường chắn thứ hai ở tầng CSDL:</strong> trong dự án PostgreSQL của riêng bạn (<a href="/courses/prisma-orm">khoá Prisma ORM</a>), bọc truy vấn theo tenant trong giao dịch có <code>SET LOCAL app.current_tenant = ...</code> và gắn chính sách RLS để ngay cả khi mã ứng dụng lỡ quên <code>WHERE tenant_id = ?</code>, CSDL vẫn không bao giờ nhả dữ liệu của tenant khác.</li>
</ul>

<h3>🛠 Mốc dự án 3 — Pháo đài Phân quyền &amp; Ma trận Kiểm thử tự động cho dự án xuyên suốt của bạn</h3>
<p>Bây giờ hãy áp dụng trọn vẹn cả bốn trụ cột của Chương 3 vào đúng đề tài dự án xuyên suốt bạn đã đăng ký ở <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> và <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>. Bạn sẽ dựng một <strong>Pháo đài Phân quyền</strong> gồm 4 tầng ngay trong kho mã nguồn của mình và viết tài liệu nối tiếp Mốc dự án 1 và 2.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Xác thực &amp; Thu hồi trực tiếp</span><span class="lz-v">Không bao giờ đọc vai trò hay ID người dùng từ header/body do client gửi; xác minh token bằng mật mã và đối chiếu <code>role_version</code> (hoặc trạng thái phiên) trên mọi tuyến cần đăng nhập và luồng làm mới token để giáng chức hay đổi mật khẩu có hiệu lực ngay lập tức.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · RBAC Mặc định từ chối</span><span class="lz-v">Tách vai trò khỏi từng quyền chi tiết trong một bảng chính sách trung tâm đã đóng băng; chặn mọi tuyến thiếu chính sách tường minh (trả mã chung <code>403</code> cho client và ghi <code>POLICY_MISSING</code> vào log nội bộ) thay vì dựa vào việc ẩn nút giao diện.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Allowlist DTO &amp; Chiếu phản hồi</span><span class="lz-v">Lọc mọi thân <code>POST</code>/<code>PUT</code>/<code>PATCH</code> qua lược đồ danh sách trắng (Zod <code>.strict()</code>, NestJS <code>ValidationPipe</code>, hoặc Java <code>record</code> + <code>fail-on-unknown-properties=true</code>) chặn trường lạ và khoá prototype, đồng thời đưa mọi dữ liệu trả về qua DTO đầu ra tường minh.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Phạm vi bản ghi/tenant &amp; Ma trận CI</span><span class="lz-v">Đẩy điều kiện <code>owner_id</code>/<code>tenant_id</code> thẳng vào <code>WHERE</code> của SQL và giao dịch xoá hàng loạt nguyên tử; khoá toàn bộ tuyến bằng ma trận Vai trò &times; Endpoint tự động kèm Cổng kiểm độ phủ tuyến trên CI (<a href="/courses/testing">khoá Testing</a> &amp; <a href="/courses/devsecops">khoá DevSecOps</a>).</span></div>
</div>

<h4>Mốc dự án 3 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>#</th><th>Đề tài dự án xuyên suốt</th><th>Đầu ra tăng cứng cụ thể ở Mốc 3</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — API Đặt phòng lab &amp; thiết bị trường học</strong></td><td>Ràng buộc lịch đặt/tệp tải lên theo <code>owner_id</code> + <code>tenant_id</code> (trả 404 đồng nhất); ẩn mã PIN phòng với giảng viên cùng khoa; làm giao dịch xoá hàng loạt nguyên tử; chặn Mass Assignment lên <code>status</code>/<code>role</code>; dựng trọn ma trận Vai trò &times; Endpoint + Cổng phủ tuyến trên CI.</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Web bán khoá học &amp; cổng nộp bài</strong></td><td>Chặn IDOR trên bài nộp và điểm số của sinh viên (<code>WHERE id = ? AND student_id = ?</code>); chặn sinh viên tự điền <code>grade</code>, <code>enrolled</code> hoặc <code>role</code> qua Mass Assignment; đòi quyền giảng viên/admin tường minh khi xuất bản khoá học và xuất CSV; gắn bộ test ma trận.</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Ví điểm nội bộ &amp; thanh toán căng-tin thử</strong></td><td>Chặn người dùng đọc ví/lịch sử giao dịch của người khác theo ID (IDOR) hoặc sửa <code>balance</code>, <code>daily_limit</code>, <code>status</code> qua Mass Assignment; kiểm chủ sở hữu nguyên tử khi hoàn tiền hàng loạt; thu hồi ngay token cũ khi khoá ví hoặc đổi vai trò.</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Mạng xã hội hỏi đáp &amp; ghi chú Markdown sinh viên</strong></td><td>Kiểm quyền sở hữu khi sửa/xoá bài viết, bản nháp riêng tư và khoá tệp đính kèm; tách quyền <code>member</code> / <code>moderator</code> / <code>admin</code> theo cơ chế mặc định từ chối; chặn ghi <code>is_verified</code>, <code>reputation</code> và ẩn <code>password_hash</code> bằng DTO chặt hai chiều.</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Cổng đặt lịch &amp; hồ sơ phòng khám nhỏ</strong></td><td>Cô lập chặt hồ sơ bệnh án theo <code>patient_id</code> và <code>tenant_id</code> phòng khám/bác sĩ phụ trách; chặn bệnh nhân đọc ghi chú y khoa của người khác (trả 404) hoặc tự sửa <code>status</code>/<code>fee</code> lịch khám; ghi <code>POLICY_MISSING</code> trên mọi tuyến quản trị chưa cấu hình; chạy ma trận trên CI.</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Cổng chia sẻ tệp &amp; đường dẫn đồ án nhóm</strong></td><td>Kiểm tra khoá object storage bằng <code>keyBelongsToUser</code> / thành viên nhóm trước khi xác nhận tải lên hoặc xếp hàng dọn tệp; tách vai trò theo không gian làm việc (<code>viewer</code> / <code>editor</code> / <code>owner</code>); chặn leo thang vai trò qua Mass Assignment; khoá mọi tuyến bằng cổng phủ tuyến.</td></tr>
    <tr><td>7</td><td><strong>Đề tài tự chọn (do bạn đăng ký)</strong></td><td>Tăng cứng tối thiểu 1 tuyến sở hữu bản ghi (+ tuyến xoá hàng loạt hoặc khoá tệp), 1 bảng RBAC mặc định từ chối kèm thu hồi <code>role_version</code>, 1 cặp DTO đầu vào allowlist + đầu ra projection, và 1 bộ test Ma trận Vai trò &times; Endpoint + Cổng phủ tuyến; ghi đầy đủ vào <code>docs/milestone-3-access-control.md</code>.</td></tr>
  </tbody>
</table>

<h4>Đầu ra nộp được &amp; tiêu chí hoàn thành Mốc dự án 3</h4>
<div class="callout ok">
  <p><strong>🎯 Đạt khi (Mốc dự án 3):</strong></p>
  <ul>
    <li>Kho mã nguồn có commit hoặc tag (ví dụ <code>milestone-3-access-control</code>) chứa bảng chính sách quyền tập trung, truy vấn ràng buộc chủ sở hữu/tenant, DTO allowlist hai chiều và chốt thu hồi phiên/quyền trực tiếp.</li>
    <li>CI chạy tự động <strong>Ma trận phân quyền Vai trò &times; Endpoint</strong> kèm <strong>Cổng kiểm độ phủ tuyến</strong> đi qua middleware thật và CSDL test — và báo đỏ ngay nếu có tuyến mới chưa nằm trong ma trận hoặc hồ sơ không đủ quyền nhận mã <code>200</code>.</li>
    <li>Tệp <code>docs/milestone-3-access-control.md</code> có đủ: (a) bảng ma trận Vai trò &times; Endpoint đầy đủ của dự án, (b) bằng chứng chạy cục bộ trước/sau khi chặn ít nhất hai đợt tấn công (IDOR/BFLA/Mass Assignment) và (c) chiến lược thu hồi token khi hạ quyền hoặc đổi mật khẩu.</li>
    <li>Toàn bộ test hồi quy bảo mật chạy xanh trên máy bạn và trên CI với <strong>0 lỗi</strong>.</li>
  </ul>
</div>
<p>Hoàn thành Mốc dự án 3 xong, bạn hãy sang <a href="/courses/web-security/learn?lessonSlug=sec-3-6-quiz">Bài 3.6 — Kiểm tra Chương 3 (8 câu)</a> để luyện phản xạ trước khi bước sang <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Chương 4 — Xác thực và phiên đăng nhập</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/sec-3-5-lab/01-starter-lo-hong.mjs</code> trên máy bạn và xác nhận cả bốn phần khai thác (<code>[1]</code> đến <code>[4]</code>) đều in rõ ràng — đặc biệt là dòng test happy path vẫn báo <code>3/3 GREEN</code> dù 11 lỗ hổng phân quyền đang mở toang.</li>
    <li>Tạo tệp <code>chay/sec-3-5-lab/my-fix.mjs</code> từ khung khởi đầu 7 thành phần ở Yêu cầu 6 bên trên (<code>ROLE_PERMISSIONS</code>, <code>ROUTE_POLICIES</code>, <code>AUTHZ_MATRIX</code>, <code>parseWithAllowlist</code>, <code>toPublicUser</code>, <code>keyBelongsToUser</code>, <code>createHardenedLabFlowApp</code>) và tự viết lời giải trước khi mở <code>02-loi-giai-va-chuan.mjs</code>.</li>
    <li>Chạy <code>node --test --test-reporter=spec chay/sec-3-5-lab/03-bo-test-cham-diem.mjs</code> trên lời giải chuẩn, rồi đổi dòng 13 của <code>03-bo-test-cham-diem.mjs</code> thành nhập từ <code>'./my-fix.mjs'</code> để kiểm chứng chính mã của bạn đạt <strong>10/10</strong> bài test xanh.</li>
    <li>Kiểm chứng Cổng kiểm độ phủ tuyến thật sự bắt được tuyến bị bỏ quên: trong <code>02-loi-giai-va-chuan.mjs</code>, tạm thêm một tuyến thử bằng <code>register('GET', /^&#92;/api&#92;/admin&#92;/temp-export$/, 'GET /api/admin/temp-export', () =&gt; ({ status: 200, body: {} }))</code> mà không ghi vào <code>AUTHZ_MATRIX</code>, rồi chạy lại <code>03-bo-test-cham-diem.mjs</code>. Xác nhận riêng Test #9 lập tức chuyển <strong>đỏ</strong> (<code>pass 9, fail 1</code>) chỉ đích danh <code>GET /api/admin/temp-export</code>, sau đó xoá tuyến thử đó để cả 10 test xanh trở lại.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn đã tái hiện đủ 4 chuỗi khai thác trên <code>01-starter-lo-hong.mjs</code>, tận mắt thấy Test #9 bắt sống tuyến mới chưa có trong ma trận, và kết thúc với <code>tests 10, pass 10, fail 0</code> trên <code>03-bo-test-cham-diem.mjs</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">IDOR / BOLA (Tham chiếu đối tượng trực tiếp không an toàn / Phân quyền cấp đối tượng hỏng)</span><span class="v">Đọc, sửa hoặc xoá bản ghi của người hay cơ sở khác bằng cách đổi định danh (ID trên URL, mảng ID, khoá tệp) khi máy chủ bỏ qua kiểm tra quyền sở hữu bản ghi.</span></div>
  <div class="kv"><span class="k">Existence Oracle (Tín hiệu dò sự tồn tại)</span><span class="v">Trả về mã lỗi khác nhau (như <code>403</code> so với <code>404</code>) khiến kẻ tấn công dò ra được ID bản ghi riêng tư nào đang tồn tại trong CSDL.</span></div>
  <div class="kv"><span class="k">BFLA (Phân quyền cấp chức năng hỏng)</span><span class="v">Gọi thẳng endpoint quản trị hoặc quyền cao vì ứng dụng chỉ ẩn nút trên giao diện hoặc bỏ quên kiểm quyền ở các tuyến phụ.</span></div>
  <div class="kv"><span class="k">Deny-by-Default (Mặc định từ chối / Fail Closed)</span><span class="v">Kiến trúc chính sách trung tâm từ chối mọi request trừ khi có chính sách tuyến và quyền tương ứng cho phép tường minh — chặn tuyến thiếu cấu hình kể cả với admin.</span></div>
  <div class="kv"><span class="k">ABAC (Kiểm soát truy cập theo thuộc tính — Attribute-Based Access Control)</span><span class="v">Mô hình phân quyền ra quyết định dựa trên các thuộc tính động của người dùng, tài nguyên hoặc ngữ cảnh (ví dụ: giảng viên chỉ xem hoặc duyệt lịch đặt cùng <code>tenant_id</code> và <code>department</code>), mở rộng so với RBAC vốn chỉ kiểm tra vai trò tĩnh.</span></div>
  <div class="kv"><span class="k">Role Version Revocation (Thu hồi phiên theo phiên bản quyền — <code>role_version</code>)</span><span class="v">Lưu số phiên bản tăng dần trong CSDL và trong claim token để khi hạ quyền hay đổi mật khẩu, mọi token cũ lập tức vô hiệu ở request kế tiếp.</span></div>
  <div class="kv"><span class="k">BOPLA (Gán hàng loạt <code>CWE-915</code> &amp; Lộ thừa dữ liệu)</span><span class="v">Lỗi phân quyền cấp thuộc tính ở cả hai chiều: chiều vào nhận trường mô hình trái phép như <code>role</code>, <code>quota_hours</code> hay <code>status</code> (Mass Assignment) và chiều ra trả lộ cột mật như <code>password_hash</code>.</span></div>
  <div class="kv"><span class="k">Prototype Pollution (Đầu độc nguyên mẫu — <code>CWE-1321</code>)</span><span class="v">Lỗ hổng đặc thù của JavaScript (tách biệt với Mass Assignment/BOPLA <code>CWE-915</code>) khi hàm trộn sâu (<code>deepMerge</code>) không an toàn chép khoá <code>__proto__</code>, <code>constructor</code> hay <code>prototype</code> lên <code>Object.prototype</code>, ảnh hưởng mọi đối tượng trong tiến trình.</span></div>
  <div class="kv"><span class="k">Authorisation Matrix (Ma trận phân quyền Vai trò &times; Endpoint)</span><span class="v">Bảng test tự động hướng dữ liệu kiểm khẳng định chính xác mã trạng thái HTTP và tác dụng phụ CSDL trên mọi tuyến và mọi hồ sơ người gọi.</span></div>
  <div class="kv"><span class="k">Route Coverage Gate (Cổng kiểm độ phủ tuyến)</span><span class="v">Phép kiểm CI tự động đối chiếu danh sách mọi tuyến đã đăng ký của ứng dụng với ma trận phân quyền và đánh trượt bản dựng ngay nếu thiếu dù chỉ một tuyến.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Truy vấn SQL tham số hoá chỉ chặn SQL injection, không chặn Phân quyền hỏng — mọi thao tác đọc, sửa, xoá hàng loạt và xác nhận khoá tệp đều phải ràng buộc nguyên tử theo <code>owner_id</code> và <code>tenant_id</code> ở máy chủ.</li>
  <li>Ẩn nút trên UI chỉ là trải nghiệm người dùng, không phải bảo mật: hãy áp RBAC theo quyền qua đúng một đường ống mặc định từ chối tập trung, tuyệt đối không tin header vai trò từ client và luôn đối chiếu <code>role_version</code> để token cũ chết ngay lập tức.</li>
  <li>Khoá chặt cả hai chiều của BOPLA bằng cách lọc JSON đầu vào qua Allowlist DTO (trả <code>400</code> khi có trường lạ hay khoá prototype) và đưa mọi dữ liệu trả về qua hàm Chiếu phản hồi (Response Projection).</li>
  <li>Bộ test happy path tạo cảm giác an toàn giả tạo — hãy khoá từng endpoint bằng Ma trận Vai trò &times; Endpoint kiểm đúng mã HTTP lẫn trạng thái CSDL, đi kèm Cổng kiểm độ phủ tuyến trong CI.</li>
  <li>Chuẩn hoá đường dẫn, phớt lờ <code>X-HTTP-Method-Override</code>, trả <code>405</code> cho phương thức HTTP không hợp lệ và kiểm chặt kiểu ID để các biến thể định tuyến không vượt qua được tầng phân quyền.</li>
  <li>Hoàn thành Mốc dự án 3 giúp bạn lắp đủ bốn tầng bảo vệ Chương 3 vào chính dự án của mình trước khi sang <a href="/courses/web-security/learn?lessonSlug=sec-3-6-quiz">Bài kiểm tra 3.6</a> và bước vào <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Chương 4 (Xác thực và phiên đăng nhập)</a>.</li>
</ul>

<a class="link-card" href="https://owasp.org/Top10/2025/" target="_blank" rel="noopener">
  <span class="lc-ico">🏆</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10:2025 — A01 Broken Access Control</span><span class="lc-sub">Tài liệu chính thức OWASP Top 10:2025 giải thích vì sao Phân quyền hỏng tiếp tục đứng số 1 trong các rủi ro bảo mật web.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Authorization Cheat Sheet</span><span class="lc-sub">Cẩm nang thực chiến về middleware mặc định từ chối, tách RBAC/ABAC, kiểm quyền cấp bản ghi và kiểm thử phân quyền tự động.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">OWASP Mass Assignment Cheat Sheet</span><span class="lc-sub">Các mẫu Allowlist DTO trên Node.js, Spring Boot, Rails và Django giúp chặn gán thuộc tính trái phép.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/access-control/idor" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Access Control &amp; IDOR</span><span class="lc-sub">Chuỗi bài lab tương tác trên trình duyệt về IDOR, leo thang đặc quyền ngang/dọc và vượt quyền bằng phương thức HTTP.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-security/reference/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring Security — Tài liệu tham chiếu chính thức</span><span class="lc-sub">Tài liệu chuẩn về SecurityFilterChain denyAll(), @EnableMethodSecurity, @PreAuthorize và kiểm thử phân quyền với MockMvc.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Tiếp theo: Bài 3.6 — Kiểm tra Chương 3 (8 câu hỏi)</span><span class="lc-sub">Kiểm tra phản xạ của bạn trên 8 tình huống thực tế về IDOR, RBAC, Mass Assignment và Ma trận phân quyền trước khi sang Chương 4.</span></span>
</a>
</div>
`,
    },
    {
      title: "3.6 — Chapter 3 quiz|||3.6 — Kiểm tra Chương 3",
      slug: "sec-3-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu hỏi tình huống thực tế kiểm tra toàn bộ Chương 3: IDOR/BOLA và biến thể multi-tenant/bulk/storage-key, RBAC/BFLA và thu hồi phiên bằng role_version, Mass Assignment/BOPLA và Prototype Pollution/Jackson DTO, cùng Ma trận Vai trò × Endpoint và Cổng kiểm độ phủ tuyến trong CI.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Lesson 3.6 · Quiz</span>
<h2>Check what stuck across IDOR/BOLA, RBAC/BFLA, Mass Assignment/BOPLA, and Authorisation Matrix Testing</h2>
<p class="lead">Eight realistic code-review, API-design, and CI-pipeline scenarios covering all of Chapter 3 (Lessons 3.1 to 3.4 and Lab 3.5). You have 12 minutes — read each snippet like a backend engineer auditing a teammate's pull request before it touches production data.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 or higher.</strong> Do not memorize acronyms — every question puts you inside a realistic student-project (SWP391) or internship (OJT) trade-off where a "looks-safe" shortcut fails under attacker requests. The four traps that matter most in real work and interviews: switching IDs to UUIDv4 or checking only <code>ids[0]</code> instead of atomic per-record ownership filters (3.1); hiding React buttons, trusting client headers, or relying on a single Next.js middleware / <code>.anyRequest().authenticated()</code> without deny-by-default and <code>role_version</code> revocation (3.2); blacklisting <code>delete req.body.role</code>, trusting TypeScript <code>as Dto</code> at runtime, or forgetting Jackson's default <code>FAIL_ON_UNKNOWN_PROPERTIES=false</code> (3.3); and shipping happy-path tests, <code>status !== 200</code> checks, or mocked-out auth filters with no Route Coverage Gate in CI (3.4). Remember our lab ethics rule: only test broken-access-control exploits on your own local <code>127.0.0.1</code> demo apps.</p>
</div>

<h3>Self-check before you start</h3>
<p>Before clicking start, check honestly whether you can explain these six Chapter 3 habits in your own words — if any bullet feels fuzzy, jump back and review that lesson first:</p>
<ul>
<li>I can explain why <strong>IDOR / BOLA</strong> (Broken Object Level Authorization — reading or editing another user's record by swapping an ID, storage key, or query parameter) is NOT fixed by parameterized SQL or UUIDv4, and why atomic queries like <code>WHERE id = ? AND owner_id = ?</code> plus uniform <code>404</code> responses block both check-then-act races and <strong>Existence Oracles</strong> (status-code leaks revealing which IDs exist) — review <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>.</li>
<li>I can spot subtle IDOR variants: <strong>Cross-Tenant IDOR</strong> (forgetting <code>AND tenant_id = ?</code> even for tenant admins), <strong>Bulk/Batch IDOR</strong> (checking only <code>ids[0]</code> before deleting a whole array), and <strong>Storage-Key IDOR</strong> (checking a path regex without checking key ownership before queuing a file or letting a cron job delete it) — review <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>.</li>
<li>I can distinguish <strong>BFLA</strong> (Broken Function Level Authorization — calling an admin action with a student account) from UI visibility, design <strong>RBAC</strong> by separating roles from permissions (<code>ROLE_PERMISSIONS</code>), verify authentication (<code>401</code>) before authorization (<code>403</code>), and enforce <strong>deny-by-default</strong> (returning a generic <code>403 FORBIDDEN</code> on unconfigured routes while logging <code>POLICY_MISSING</code> internally; using <code>.anyRequest().denyAll()</code> in Spring Security) — review <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a>.</li>
<li>I know how to revoke a demoted user's still-unexpired <strong>Stale JWT</strong> immediately via <code>role_version</code> checked on every REST route and <code>/auth/refresh</code> (returning <code>401 SESSION_REVOKED</code>, understanding the stateless trade-off), and avoid Spring Security's <code>hasRole</code> vs. <code>hasAuthority</code> and missing <code>@EnableMethodSecurity</code> pitfalls — review <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a>.</li>
<li>I can close both sides of <strong>BOPLA</strong> (Broken Object Property Level Authorization) by replacing denylists (<code>delete req.body.role</code>) and compile-time TypeScript casts (<code>req.body as Dto</code> — erased at runtime) with strict runtime <strong>allowlist</strong> schemas (Zod <code>.strict()</code>, Java <code>record</code> DTO + <code>fail-on-unknown-properties=true</code>, <code>@InitBinder</code> <code>setAllowedFields</code>), blocking <strong>Prototype Pollution</strong> (<code>__proto__</code>, <code>constructor</code>, <code>prototype</code>), and filtering responses with explicit output projection — review <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>.</li>
<li>I can build a data-driven <strong>Role × Endpoint Matrix</strong> test suite in CI with exact expected status codes (<code>401</code>/<code>403</code>/<code>404</code>, never <code>status !== 200</code>), real auth middleware (never mocked out or <code>addFilters = false</code>), DB side-effect assertions, stateful revocation tests, and a <strong>Route Coverage Gate</strong> catching newly added shadow routes automatically — review <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Lesson 3.4</a>.</li>
</ul>

<h3>Chapter 3 mental map in 30 seconds</h3>
<p><strong>Everyday analogy:</strong> Broken Access Control — ranked <strong>#1 in OWASP Top 10:2025 (A01:2025</strong>, also A01:2021) — is what happens when a university building checks your student card at the front gate, then stops checking doors inside: you open a classmate's locker by changing the locker number (3.1 — IDOR/BOLA), walk past a paper "Staff Only" sign on an unlocked back door (3.2 — BFLA/RBAC), tick the "Approved by Dean" checkbox yourself on a lab-booking slip (3.3 — Mass Assignment/BOPLA), and pass building inspection only because the inspector tested every door using the master key (3.4 — Missing Authorisation Matrix Tests).</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">3.1 · IDOR / BOLA</span>
    <span class="lz-t">Lock every record</span>
    <span class="lz-d">Derive identity from the verified session, filter atomically with <code>WHERE id = ? AND owner_id = ? AND tenant_id = ?</code>, return uniform <code>404</code>, and check every bulk ID and storage key.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.2 · RBAC / BFLA</span>
    <span class="lz-t">Lock every function</span>
    <span class="lz-d">Never trust hidden UI buttons, client headers, or a single edge middleware. Enforce <code>401</code> before <code>403</code>, separate permissions from roles, deny unconfigured routes by default, and check <code>role_version</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.3 · Mass Assign</span>
    <span class="lz-t">Lock every field</span>
    <span class="lz-d">Drop blacklists and compile-time <code>as Dto</code> illusions. Validate inbound JSON with runtime allowlists, guard against <code>__proto__</code> and ORM nested writes, and project outbound fields explicitly.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.4 · Matrix CI</span>
    <span class="lz-t">Prove it on every PR</span>
    <span class="lz-d">Test every route across all personas with exact status codes, DB side-effect verification, path/method normalization checks, stateful revocation tests, and an automated Route Coverage Gate.</span>
  </div>
</div>

<p>When reviewing any backend endpoint in your capstone project or during OJT, verify that all four Chapter 3 access-control layers hold simultaneously:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Layer 1 · Verified identity &amp; revocation</span>
    <span class="lz-v">Verify token signature with <code>crypto.timingSafeEqual</code>, check live account state and <code>role_version</code> on every request and <code>/auth/refresh</code>, and reject anonymous/revoked callers with <code>401</code> before checking permissions.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 2 · Function policy (Deny-by-default)</span>
    <span class="lz-v">Check fine-grained permissions (<code>booking:approve</code>, <code>report:export</code>) at the backend service/controller, fail closed with generic <code>403 FORBIDDEN</code> on unconfigured routes, and log <code>POLICY_MISSING</code> internally.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 3 · Record &amp; field boundaries</span>
    <span class="lz-v">Scope every DB query and storage key by <code>owner_id</code> and <code>tenant_id</code> (wrapping bulk ops in transactions), enforce runtime input allowlist DTOs (blocking <code>__proto__</code> and nested writes), and project outbound responses.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 4 · Automated CI regression net</span>
    <span class="lz-v">Run a Role × Endpoint matrix + Route Coverage Gate as a required GitHub Actions check against a real database with real auth filters, asserting both exact HTTP status codes and untouched DB rows.</span>
  </div>
</div>

<h3>At work: a real pull-request review</h3>
<p>Picture a sprint during your OJT where a teammate opens a pull request adding "Lab booking bulk-cancel + Admin CSV export + Profile update" to a Next.js + Express + Prisma backend (with a companion Spring Boot microservice). All happy-path tests are green, yet a senior engineer blocks the merge with four sharp Chapter 3 comments:</p>
<ul>
<li><strong>Record &amp; bulk ownership (3.1):</strong> <em>"Your <code>POST /api/bookings/bulk-cancel</code> checks only <code>ids[0]</code> before running <code>deleteMany({ where: { id: { in: ids } } })</code> — scope the query by <code>ownerId</code> and <code>tenantId</code> inside a transaction, and reject the whole batch if the matched count differs from <code>ids.length</code>."</em></li>
<li><strong>Deny-by-default &amp; revocation (3.2):</strong> <em>"Hiding the CSV export button in React and adding a path rule in Next.js <code>middleware.ts</code> does not secure Express <code>POST /api/admin/export-csv</code>. Register the route in our deny-by-default permission map, and make sure the new route goes through our <code>roleVersion</code> check so demoted admins get <code>401 SESSION_REVOKED</code>."</em></li>
<li><strong>Allowlist DTOs &amp; output projection (3.3):</strong> <em>"Delete <code>delete req.body.role</code> and <code>req.body as UpdateProfileDto</code> — parse with Zod <code>.strict()</code>, pass explicit fields to Prisma <code>data</code>, return <code>select</code> without <code>passwordHash</code>/<code>internalNote</code>, and in the Spring Boot service enable <code>spring.jackson.deserialization.fail-on-unknown-properties=true</code> instead of relying on <code>@JsonIgnoreProperties(ignoreUnknown = false)</code>."</em></li>
<li><strong>CI matrix &amp; coverage gate (3.4):</strong> <em>"Replace <code>assert.notEqual(res.status, 200)</code> with exact <code>401</code>/<code>403</code>/<code>404</code> assertions plus a DB check proving the other student's row still exists, and add the three new routes to <code>AUTHZ_MATRIX</code> so the Route Coverage Gate passes."</em></li>
</ul>

<h3>What interviewers will ask</h3>
<p>These three Broken Access Control questions come up constantly in OJT and junior backend interviews — lead with the crisp one-line answer, then back it up with an example:</p>
<ul>
<li><strong>"If we switch all primary keys from auto-increment integers to UUIDv4, is our API protected against IDOR?"</strong> — No: UUIDv4 only makes IDs harder to guess sequentially (security through obscurity), and leaks immediately via logs, shared URLs, Referer headers, or list endpoints; real protection requires server-side ownership checks (<code>WHERE id = ? AND owner_id = ?</code>) derived from the authenticated session.</li>
<li><strong>"We already use JWTs and TypeScript DTO interfaces — how could a demoted admin still call admin routes or a student set <code>role: 'admin'</code>?"</strong> — An unexpired JWT stays valid until expiry unless the server checks a live revocation mechanism like <code>role_version</code> (or uses short-lived tokens plus refresh revocation), and TypeScript interfaces vanish completely at runtime (Type Erasure), so unvalidated JSON passed to an ORM still causes Mass Assignment unless parsed by a runtime allowlist schema like Zod <code>.strict()</code>.</li>
<li><strong>"Why are happy-path integration tests and SAST scanners not enough to prevent access-control regressions?"</strong> — Happy-path tests only prove authorised users succeed (never proving unauthorised users fail), and SAST tools cannot know your business ownership/role rules; you need a data-driven Role × Endpoint matrix with exact <code>401</code>/<code>403</code>/<code>404</code> assertions, DB side-effect checks, and a Route Coverage Gate in CI.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — confusing "harder to see" or "checked once at compile/UI time" with real server-side authorisation.</strong> Almost every missed question in this quiz (and most production A01:2025 breaches) comes from four false comforts: believing UUIDv4 or checking <code>ids[0]</code> prevents IDOR; believing hidden React buttons, a single Next.js middleware, or Spring's <code>.anyRequest().authenticated()</code> enforces deny-by-default; believing <code>delete req.body.role</code> or TypeScript <code>as Dto</code> blocks Mass Assignment; and believing <code>status !== 200</code> or mocked auth middleware proves your authorisation rules hold. Always enforce access control on the backend, per route, per record, per field, and lock it in with CI matrix tests.</p>
</div>

<div class="note-ct">
  <p><strong>How to use your score:</strong> Every missed question maps straight to a Chapter 3 lesson and runnable Node.js demo — Q1–2 map to <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1 (IDOR / BOLA)</a>, Q3–4 to <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2 (Roles &amp; permissions)</a>, Q5–6 to <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3 (Mass assignment)</a>, and Q7–8 to <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Lesson 3.4 (Testing authorisation automatically)</a>. Public real-world incidents back these patterns — First American Financial (05/2019) and Peloton Member API (05/2021) for IDOR/BOLA; Elastic App Search (HackerOne <code>#1168528</code>/<code>#1218680</code>) for BFLA, plus Atlassian Confluence (<code>CVE-2023-22515</code>, 10/2023 — Broken Access Control / privilege escalation on a setup endpoint) and Next.js Middleware Bypass (<code>CVE-2025-29927</code>, 03/2025) for RBAC / access-control boundaries; GitHub &amp; Ruby on Rails (04/03/2012, issue <code>#5228</code>) and Spring4Shell (<code>CVE-2022-22965</code>, 31/03/2022) for Mass Assignment — alongside three scenarios drawn from a student project (a presigned-upload complete route checking a path regex without key ownership, REST/refresh paths skipping <code>roleVersion</code> checks, and a disconnect handler using a stale cached recipient list).</p>
</div>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Authorization Cheat Sheet</span><span class="lc-sub">Reference deny-by-default architecture, per-record ownership enforcement, RBAC vs. ABAC, and revocation guidance.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Mass Assignment Cheat Sheet</span><span class="lc-sub">Quick refresher on allowlist DTOs, avoiding denylists, and hardening Node.js, Spring Boot, Rails, and ORM bindings.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/access-control/idor" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Access Control &amp; IDOR</span><span class="lc-sub">Practice horizontal and vertical privilege-escalation scenarios in free interactive browser labs.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Review Lab 3.5 — Chapter 3 Lab &amp; Project Milestone 3</span><span class="lc-sub">Re-run the 10-test LabFlow break-and-fix suite (54 matrix cells + Route Coverage Gate) and verify your Milestone 3 shield.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next up: Chapter 4, Lesson 4.1 — Storing passwords (bcrypt, argon2)</span><span class="lc-sub">Move from authorisation (what you may do) to authentication foundations (proving who you are and protecting password hashes).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Bài 3.6 · Kiểm tra</span>
<h2>Kiểm tra độ vững Chương 3: IDOR/BOLA, RBAC/BFLA, Mass Assignment/BOPLA và Ma trận Test Phân quyền</h2>
<p class="lead">Tám câu hỏi tình huống đọc mã, thiết kế API và kiểm soát đường ống CI bám sát toàn bộ Chương 3 (từ Bài 3.1 đến Bài 3.4 và Lab 3.5). Bạn có 12 phút — hãy đọc từng đoạn mã như một lập trình viên backend đang review pull request (yêu cầu gộp mã) của đồng đội trước khi đẩy lên hệ thống có dữ liệu thật.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Đề không hỏi học thuộc chữ viết tắt — mọi câu đều đặt bạn vào một tình huống đánh đổi thật ở đồ án nhóm SWP391 hoặc kỳ thực tập (OJT), nơi một "đường tắt nhìn có vẻ an toàn" vỡ ngay khi kẻ xấu gửi request lạ. Bốn nhóm bẫy quan trọng nhất khi đi làm và phỏng vấn: đổi ID sang UUIDv4 hoặc chỉ kiểm <code>ids[0]</code> thay vì lọc chủ sở hữu nguyên tử trên từng bản ghi (3.1); ẩn nút trên React, tin header client hoặc chỉ chặn ở một lớp Next.js middleware / <code>.anyRequest().authenticated()</code> mà thiếu mặc định từ chối và thu hồi bằng <code>role_version</code> (3.2); dùng danh sách đen <code>delete req.body.role</code>, tin ép kiểu <code>as Dto</code> của TypeScript lúc chạy hoặc quên Spring Boot mặc định tắt <code>FAIL_ON_UNKNOWN_PROPERTIES</code> (3.3); và chỉ viết test happy path, kiểm <code>status !== 200</code> hay mock bỏ middleware xác thực mà không có Cổng kiểm độ phủ tuyến trong CI (3.4). Nhớ luật đạo đức xuyên suốt khoá: chỉ chạy thử các kịch bản khai thác phân quyền trên ứng dụng thử cục bộ <code>127.0.0.1</code> của chính bạn.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm bắt đầu, hãy tự rà xem bạn đã giải thích trôi chảy 6 thói quen cốt lõi sau của Chương 3 bằng lời của mình chưa — mục nào còn mơ hồ, hãy bấm xem lại đúng bài đó trước:</p>
<ul>
<li>Tôi giải thích được vì sao <strong>IDOR / BOLA</strong> (Broken Object Level Authorization — đọc/sửa bản ghi của người khác bằng cách đổi ID, khoá tệp hoặc tham số truy vấn) KHÔNG biến mất nhờ SQL tham số hoá hay UUIDv4, và vì sao câu lệnh nguyên tử <code>WHERE id = ? AND owner_id = ?</code> kèm mã <code>404</code> đồng nhất chặn được cả lỗi tranh chấp check-then-act lẫn <strong>Existence Oracle</strong> (lộ sự tồn tại của mã ID qua sự khác nhau giữa 403 và 404) — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>.</li>
<li>Tôi nhận diện được các biến thể IDOR kín đáo: <strong>Cross-Tenant IDOR</strong> (quên <code>AND tenant_id = ?</code> ngay cả với admin của từng đơn vị), <strong>Bulk/Batch IDOR</strong> (chỉ kiểm <code>ids[0]</code> rồi xoá cả mảng) và <strong>Storage-Key IDOR</strong> (chỉ kiểm regex định dạng chuỗi mà không kiểm quyền sở hữu khoá tệp trước khi xếp hàng/cron xoá) — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>.</li>
<li>Tôi phân biệt được <strong>BFLA</strong> (Broken Function Level Authorization — tài khoản thường gọi thẳng chức năng quản trị) với chuyện ẩn nút UI, thiết kế được <strong>RBAC</strong> tách vai trò khỏi quyền (<code>ROLE_PERMISSIONS</code>), kiểm xác thực (<code>401</code>) trước phân quyền (<code>403</code>) và áp <strong>mặc định từ chối (deny-by-default)</strong> (trả mã chung <code>403 FORBIDDEN</code> cho route chưa khai báo policy, ghi <code>POLICY_MISSING</code> vào log nội bộ; bên Spring Security kết thúc bằng <code>.anyRequest().denyAll()</code>) — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a>.</li>
<li>Tôi biết cách thu hồi ngay <strong>Stale JWT</strong> (token cũ còn hạn của người vừa bị giáng chức) bằng cột <code>role_version</code> đối chiếu ở mọi tuyến REST lẫn <code>/auth/refresh</code> (trả <code>401 SESSION_REVOKED</code>, nắm rõ đánh đổi về tính stateless), và tránh được bẫy <code>hasRole</code> vs. <code>hasAuthority</code> cùng lỗi quên <code>@EnableMethodSecurity</code> bên Spring Security — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a>.</li>
<li>Tôi bịt được cả hai chiều của <strong>BOPLA</strong> (Broken Object Property Level Authorization — phân quyền hỏng cấp thuộc tính) bằng cách bỏ danh sách đen (<code>delete req.body.role</code>) và ảo giác ép kiểu TypeScript (<code>req.body as Dto</code> bị xoá sạch lúc chạy), chuyển sang <strong>danh sách cho phép (allowlist)</strong> lúc chạy (Zod <code>.strict()</code>, Java <code>record</code> DTO + <code>fail-on-unknown-properties=true</code>, <code>@InitBinder</code> <code>setAllowedFields</code>), chặn <strong>Prototype Pollution</strong> (<code>__proto__</code>, <code>constructor</code>, <code>prototype</code>) và lọc chiều ra bằng ánh xạ tường minh — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>.</li>
<li>Tôi dựng được bộ test <strong>Ma trận Vai trò × Endpoint</strong> hướng dữ liệu chạy trong CI với mã lỗi chính xác (<code>401</code>/<code>403</code>/<code>404</code>, tuyệt đối không viết <code>status !== 200</code>), giữ nguyên middleware xác thực thật (không mock bỏ hay đặt <code>addFilters = false</code>), đối chiếu tác dụng phụ trên CSDL, có test thu hồi quyền có trạng thái và có <strong>Cổng kiểm độ phủ tuyến (Route Coverage Gate)</strong> tự bắt tuyến mới bị quên khai báo — xem lại <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Bài 3.4</a>.</li>
</ul>

<h3>Ôn nhanh mạch Chương 3 trong 30 giây</h3>
<p><strong>Liên tưởng đời thường:</strong> Phân quyền hỏng (Broken Access Control — đứng <strong>số 1 trong OWASP Top 10:2025 — A01:2025</strong>, trước cũng là A01:2021) là cảnh một toà nhà đại học quẹt thẻ sinh viên ở cổng chính xong thì buông lỏng mọi cánh cửa bên trong: bạn đổi số tủ để mở tủ gửi đồ của bạn cùng lớp (3.1 — IDOR/BOLA), bước qua tấm biển giấy "Chỉ dành cho nhân viên" trên cánh cửa không ổ khoá (3.2 — BFLA/RBAC), tự tích vào ô "Trưởng khoa đã duyệt" trên tờ phiếu đặt phòng (3.3 — Mass Assignment/BOPLA), và vượt qua buổi nghiệm thu chỉ vì người kiểm tra cầm duy nhất chiếc thẻ tổng mở mọi cửa (3.4 — Thiếu Ma trận Test Phân quyền).</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">3.1 · IDOR / BOLA</span>
    <span class="lz-t">Khoá từng bản ghi</span>
    <span class="lz-d">Lấy danh tính từ phiên đã xác thực, lọc nguyên tử bằng <code>WHERE id = ? AND owner_id = ? AND tenant_id = ?</code>, trả <code>404</code> đồng nhất, và kiểm đủ từng ID trong lô lẫn khoá lưu trữ.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.2 · RBAC / BFLA</span>
    <span class="lz-t">Khoá từng chức năng</span>
    <span class="lz-d">Không tin nút ẩn trên UI, header client hay một lớp middleware duy nhất. Kiểm <code>401</code> trước <code>403</code>, tách quyền khỏi vai trò, mặc định từ chối route mới và so <code>role_version</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.3 · Mass Assign</span>
    <span class="lz-t">Khoá từng trường</span>
    <span class="lz-d">Bỏ danh sách đen và ảo giác <code>as Dto</code>. Kiểm JSON đầu vào bằng allowlist lúc chạy, chặn <code>__proto__</code> và ghi lồng ORM, đồng thời lọc rõ trường trả ra.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">3.4 · Ma trận CI</span>
    <span class="lz-t">Chứng minh mỗi PR</span>
    <span class="lz-d">Chạy đủ mọi tuyến × mọi hồ sơ với mã lỗi chính xác, kiểm chứng CSDL không bị sửa trộm, kiểm chuẩn hoá URL/HTTP method, test thu hồi có trạng thái và Cổng kiểm độ phủ tuyến.</span>
  </div>
</div>

<p>Khi review bất kỳ endpoint backend nào (trong dự án xuyên suốt hay lúc đi thực tập OJT), hãy kiểm tra xem cả 4 tầng phòng thủ Phân quyền Chương 3 có đứng vững cùng lúc hay không:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Tầng 1 · Danh tính thật &amp; thu hồi</span>
    <span class="lz-v">Kiểm chữ ký token bằng <code>crypto.timingSafeEqual</code>, đối chiếu trạng thái tài khoản và <code>role_version</code> trên mọi request lẫn <code>/auth/refresh</code>, và chặn khách ẩn danh/phiên thu hồi bằng <code>401</code> trước khi xét quyền.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 2 · Chốt chức năng (Deny-by-default)</span>
    <span class="lz-v">Kiểm quyền chi tiết (<code>booking:approve</code>, <code>report:export</code>) ngay ở backend/controller, tự động chặn route chưa cấu hình bằng mã chung <code>403 FORBIDDEN</code> và ghi <code>POLICY_MISSING</code> vào log nội bộ.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 3 · Ranh giới bản ghi &amp; trường</span>
    <span class="lz-v">Ràng buộc mọi truy vấn CSDL và khoá tệp theo <code>owner_id</code> và <code>tenant_id</code> (bọc thao tác lô trong giao dịch), áp DTO allowlist lúc chạy (chặn <code>__proto__</code> và ghi lồng), và chiếu phản hồi đầu ra tường minh.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 4 · Lưới hồi quy tự động trên CI</span>
    <span class="lz-v">Chạy Ma trận Vai trò × Endpoint + Cổng kiểm độ phủ tuyến thành bắt buộc trên GitHub Actions với CSDL thật và bộ lọc xác thực thật, kiểm cả mã HTTP chính xác lẫn trạng thái nguyên vẹn của bản ghi CSDL.</span>
  </div>
</div>

<h3>Ở công ty: một pha review PR thực tế</h3>
<p>Hình dung một sprint lúc bạn đi thực tập OJT khi đồng đội mở pull request thêm bộ tính năng "Huỷ nhiều lịch phòng cùng lúc + Admin xuất CSV + Cập nhật hồ sơ cá nhân" trên backend Next.js + Express + Prisma (có kèm một microservice Spring Boot). Toàn bộ test happy path đều xanh, nhưng kỹ sư senior vẫn chặn gộp mã với đúng 4 góp ý gói gọn Chương 3:</p>
<ul>
<li><strong>Quyền sở hữu bản ghi &amp; thao tác lô (3.1):</strong> <em>"Tuyến <code>POST /api/bookings/bulk-cancel</code> chỉ kiểm <code>ids[0]</code> rồi gọi <code>deleteMany({ where: { id: { in: ids } } })</code> — hãy ràng buộc cả <code>ownerId</code> và <code>tenantId</code> bên trong transaction, và huỷ cả lô nếu số dòng khớp khác <code>ids.length</code>."</em></li>
<li><strong>Mặc định từ chối &amp; thu hồi quyền (3.2):</strong> <em>"Ẩn nút xuất CSV trên React và chặn đường dẫn ở Next.js <code>middleware.ts</code> không bảo vệ được tuyến Express <code>POST /api/admin/export-csv</code>. Hãy đăng ký route vào bảng quyền mặc định từ chối và đảm bảo request đi qua chốt kiểm <code>roleVersion</code> để admin vừa bị hạ quyền nhận ngay <code>401 SESSION_REVOKED</code>."</em></li>
<li><strong>DTO allowlist &amp; lọc chiều ra (3.3):</strong> <em>"Xoá ngay <code>delete req.body.role</code> và <code>req.body as UpdateProfileDto</code> — dùng Zod <code>.strict()</code>, truyền từng trường tường minh vào Prisma <code>data</code>, dùng <code>select</code> ẩn <code>passwordHash</code>/<code>internalNote</code>; còn bên dịch vụ Spring Boot hãy bật <code>spring.jackson.deserialization.fail-on-unknown-properties=true</code> thay vì chỉ gắn <code>@JsonIgnoreProperties(ignoreUnknown = false)</code>."</em></li>
<li><strong>Ma trận CI &amp; cổng phủ tuyến (3.4):</strong> <em>"Đổi <code>assert.notEqual(res.status, 200)</code> thành đối chiếu đúng <code>401</code>/<code>403</code>/<code>404</code> kèm truy vấn CSDL chứng minh bản ghi của sinh viên kia chưa bị xoá, và bổ sung 3 route mới vào <code>AUTHZ_MATRIX</code> để Cổng kiểm độ phủ tuyến xanh."</em></li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Ba câu hỏi Phân quyền hỏng dưới đây xuất hiện rất đều ở phỏng vấn OJT và backend junior — hãy trả lời gọn ý lõi trong một câu trước khi đưa ví dụ minh hoạ:</p>
<ul>
<li><strong>"Nếu đổi toàn bộ khoá chính từ số nguyên tự tăng sang UUIDv4, API có hết IDOR không?"</strong> — Không: UUIDv4 chỉ làm khó đoán tuần tự (bảo mật bằng che giấu), dễ lộ qua log, URL chia sẻ, header Referer hoặc API liệt kê; muốn vá tận gốc bắt buộc phải kiểm quyền sở hữu ở server (<code>WHERE id = ? AND owner_id = ?</code>) dựa trên phiên đã xác thực.</li>
<li><strong>"Dự án đã dùng JWT và interface DTO của TypeScript — sao admin bị hạ quyền vẫn gọi được API hoặc sinh viên vẫn bơm được <code>role: 'admin'</code>?"</strong> — JWT chưa hết hạn vẫn có hiệu lực nếu server không kiểm tra cơ chế thu hồi tức thì như <code>role_version</code> (hoặc dùng access token rất ngắn kèm kiểm ở lúc refresh), còn interface TypeScript bị xoá sạch lúc chạy (Type Erasure) nên JSON gửi thẳng vào ORM vẫn dính Mass Assignment nếu thiếu bộ lọc allowlist lúc chạy như Zod <code>.strict()</code>.</li>
<li><strong>"Vì sao test tích hợp happy path và công cụ quét mã tĩnh SAST chưa đủ để chặn lỗ hổng phân quyền quay lại?"</strong> — Test happy path chỉ chứng minh người được phép làm được (không kiểm người bị cấm), còn SAST không thể tự hiểu luật sở hữu và vai trò nghiệp vụ của ứng dụng; bạn cần Ma trận Vai trò × Endpoint với mã lỗi chính xác <code>401</code>/<code>403</code>/<code>404</code>, kiểm chứng CSDL và Cổng kiểm độ phủ tuyến trong CI.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — nhầm "khó nhìn thấy" hoặc "kiểm một lần ở UI/lúc biên dịch" là đã phân quyền ở máy chủ.</strong> Đa số câu sai trong bài kiểm tra này (và phần lớn sự cố A01:2025 ngoài đời) đến từ bốn cảm giác an toàn giả: tin rằng UUIDv4 hay kiểm <code>ids[0]</code> đã chặn được IDOR; tin rằng ẩn nút React, đặt một lớp Next.js middleware hay viết <code>.anyRequest().authenticated()</code> ở Spring đã là mặc định từ chối; tin rằng <code>delete req.body.role</code> hay ép kiểu TypeScript <code>as Dto</code> chặn được Mass Assignment; và tin rằng <code>status !== 200</code> hay mock bỏ middleware xác thực đã chứng minh được phân quyền đứng vững. Luôn chốt quyền ở backend theo từng tuyến, từng bản ghi, từng trường và khoá chặt bằng bộ test ma trận trong CI.</p>
</div>

<div class="note-ct">
  <p><strong>Cách dùng kết quả sau khi nộp bài:</strong> Sai câu nào, hãy mở lại đúng bài dạy tương ứng trong Chương 3 và chạy lại script Node.js khai thác → vá trước khi sang Chương 4 — Câu 1–2 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1 (IDOR / BOLA)</a>, Câu 3–4 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2 (Vai trò và quyền hạn)</a>, Câu 5–6 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3 (Mass Assignment)</a>, và Câu 7–8 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Bài 3.4 (Tự động test phân quyền)</a>. Các sự cố công khai ngoài đời đứng sau những mô hình lỗi này — First American Financial (05/2019) và Peloton Member API (05/2021) về IDOR/BOLA; Elastic App Search (HackerOne <code>#1168528</code>/<code>#1218680</code>) về BFLA, cùng Atlassian Confluence (<code>CVE-2023-22515</code>, 10/2023 — Broken Access Control / leo thang đặc quyền ở endpoint cài đặt) và Next.js Middleware Bypass (<code>CVE-2025-29927</code>, 03/2025) về ranh giới RBAC / kiểm soát truy cập; GitHub &amp; Ruby on Rails (04/03/2012, issue <code>#5228</code>) và Spring4Shell (<code>CVE-2022-22965</code>, 31/03/2022) về Mass Assignment — bên cạnh ba tình huống rút từ một đồ án sinh viên (tuyến hoàn tất tải lên ký sẵn chỉ kiểm regex đường dẫn mà thiếu kiểm chủ khoá tệp, các chốt REST/refresh quên so <code>roleVersion</code>, và hàm xử lý ngắt kết nối dùng danh sách người nhận lưu đệm đã cũ).</p>
</div>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Authorization Cheat Sheet</span><span class="lc-sub">Tài liệu tra cứu chuẩn của OWASP về kiến trúc mặc định từ chối, kiểm quyền sở hữu từng bản ghi, RBAC vs. ABAC và thu hồi quyền.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Mass Assignment Cheat Sheet</span><span class="lc-sub">Ôn nhanh cách dựng DTO allowlist, tránh danh sách đen và tăng cứng ràng buộc dữ liệu trên Node.js, Spring Boot, Rails và ORM.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/access-control/idor" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy — Access Control &amp; IDOR</span><span class="lc-sub">Luyện thêm tư duy thực chiến qua bộ phòng lab miễn phí uy tín về leo thang đặc quyền ngang và dọc.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-3-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Ôn lại Bài 3.5 — Lab Chương 3 + Mốc dự án 3</span><span class="lc-sub">Chạy lại bộ 10 bài test phá–vá LabFlow (ma trận 54 ô + Cổng kiểm độ phủ tuyến) và rà đủ lá chắn Mốc dự án 3 của bạn.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bước tiếp: Chương 4, Bài 4.1 — Lưu mật khẩu (bcrypt, argon2)</span><span class="lc-sub">Chuyển từ phân quyền (bạn được làm gì) sang nền tảng xác thực (chứng minh bạn là ai và bảo vệ hàm băm mật khẩu).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "On LabFlow, DELETE /api/bookings/:id sits behind authenticate and runs parameterized SQL (DELETE FROM bookings WHERE id = ?). A teammate notices that integer IDs like 101 and 102 are easy to guess, so they propose migrating the id column to UUIDv4 without changing the SQL query. Meanwhile, GET /api/bookings/:id returns 403 Forbidden for another student's existing booking and 404 Not Found for a non-existent ID. Why does UUIDv4 fail to fix IDOR/BOLA, what is the root-cause fix, and what side leak does the 403-vs-404 split create?|||Trên LabFlow, tuyến DELETE /api/bookings/:id đã đặt sau middleware authenticate và chạy SQL tham số hoá (DELETE FROM bookings WHERE id = ?). Đồng đội thấy mã số nguyên 101, 102 dễ đoán nên đề xuất đổi cột id sang UUIDv4 mà giữ nguyên câu SQL. Cùng lúc đó, GET /api/bookings/:id trả 403 Forbidden cho đơn tồn tại của bạn khác và 404 Not Found cho mã không tồn tại. Vì sao đổi sang UUIDv4 không vá được IDOR/BOLA, cách vá tận gốc là gì, và sự khác biệt 403 với 404 tạo ra rủi ro phụ nào?",
            "options": [
              "UUIDv4 completely eliminates IDOR because 128-bit random strings cannot be brute-forced within a system's lifetime; the only real flaw is returning 404 instead of 403 when a booking ID does not exist.|||UUIDv4 triệt tiêu hoàn toàn IDOR vì chuỗi ngẫu nhiên 128-bit không thể dò vét trong vòng đời hệ thống; lỗi duy nhất còn lại là trả 404 thay vì 403 khi mã đặt phòng không tồn tại.",
              "UUIDv4 only hides sequential IDs (still exploitable once leaked via logs, Referer, or shared URLs); enforce atomic ownership in SQL (WHERE id = ? AND owner_id = ?) from the session, and return uniform 404 to prevent an Existence Oracle.|||UUIDv4 chỉ che số thứ tự (vẫn bị khai thác nếu lộ qua log, Referer hay URL chia sẻ); phải ràng buộc sở hữu nguyên tử trong SQL (WHERE id = ? AND owner_id = ?) lấy từ phiên, và trả 404 đồng nhất để chặn Existence Oracle.",
              "Moving :id from the URL path into a JSON request body stops IDOR on DELETE routes, while running SELECT owner_id first and then DELETE WHERE id = ? is always safer than an atomic WHERE clause because it avoids SQL locks.|||Chuyển :id từ đường dẫn URL vào thân JSON sẽ chặn được IDOR trên tuyến DELETE, còn chạy SELECT owner_id trước rồi mới DELETE WHERE id = ? luôn an toàn hơn câu WHERE nguyên tử vì tránh được khoá SQL.",
              "Parameterized SQL already binds user identity inside the prepared statement, so adding if (req.body.ownerId === req.user.id) before DELETE FROM bookings WHERE id = ? closes both IDOR and existence leaks completely.|||Truy vấn SQL tham số hoá đã gắn sẵn danh tính người dùng trong prepared statement, nên chỉ cần thêm if (req.body.ownerId === req.user.id) trước lệnh DELETE FROM bookings WHERE id = ? là bịt kín cả IDOR lẫn lỗi lộ tồn tại."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: parameterized SQL prevents SQL injection, NOT IDOR/BOLA (OWASP API1:2023 / CWE-639). UUIDv4 is only a defense-in-depth layer against sequential enumeration — as soon as a UUID leaks through server logs, shared links, emails, Referer headers, or a list endpoint, an attacker can still delete or read the record because the server never verified ownership. The root-cause fix is deriving the caller's identity strictly from the verified server-side session/token and scoping the query atomically (WHERE id = ? AND owner_id = ?), which also prevents check-then-act race conditions. Returning 403 for existing records owned by others and 404 for missing records creates an Existence Oracle (allowing attackers to confirm which IDs exist); returning a uniform 404 Not Found closes that leak on personal-resource endpoints. A is the most tempting trap because many developers mistake unpredictable UUIDs for authorization. C fails on two counts (putting IDs in the body changes nothing for an attacker, and split SELECT-then-DELETE introduces a check-then-act race). D trusts req.body.ownerId supplied by the client without tying it to the booking row in the database.|||B đúng: truy vấn SQL tham số hoá chỉ chặn SQL injection chứ KHÔNG chặn IDOR/BOLA (OWASP API1:2023 / CWE-639). UUIDv4 chỉ là lớp phòng thủ phụ chống dò tuần tự — ngay khi một mã UUID lộ qua log, link chia sẻ, email, header Referer hay API liệt kê, kẻ xấu vẫn xoá/đọc được bản ghi vì máy chủ không kiểm chủ sở hữu. Cách vá tận gốc là lấy danh tính người gọi từ phiên/token đã xác thực trên server rồi ràng buộc nguyên tử ngay trong câu SQL (WHERE id = ? AND owner_id = ?), đồng thời tránh luôn lỗi tranh chấp check-then-act. Trả 403 cho đơn của người khác và 404 cho mã không tồn tại tạo ra Existence Oracle (cho phép kẻ xấu dò xem ID nào đang tồn tại); trả 404 Not Found đồng nhất sẽ bịt lỗ rò này trên các tuyến tài nguyên cá nhân. A là bẫy hấp dẫn nhất vì rất nhiều người nhầm UUID khó đoán với kiểm tra phân quyền. C sai hai điểm (giấu ID trong JSON body không cản được kẻ xấu, và tách SELECT rồi DELETE tạo khoảng hở check-then-act). D tin vào req.body.ownerId do client tự khai mà không đối chiếu với chủ của chính bản ghi trong CSDL."
          },
          {
            "question": "A multi-tenant lab portal has two endpoints: (1) POST /api/bookings/bulk-delete accepts { ids: [101, 102] }, checks only whether ids[0] belongs to req.user.id, and if so runs DELETE FROM bookings WHERE id IN (?, ?); (2) POST /api/files/complete accepts a client-supplied storageKey, validates it with the regex ^video/[a-z0-9/_-]+$, and inserts a cleanup-queue row under req.user.id so a cron job later deletes expired objects by key. How can attackers abuse BOTH endpoints, and what is the proper fix?|||Một cổng đặt phòng nhiều đơn vị (multi-tenant) có hai tuyến: (1) POST /api/bookings/bulk-delete nhận { ids: [101, 102] }, chỉ kiểm tra xem ids[0] có thuộc req.user.id không, thấy đúng thì chạy DELETE FROM bookings WHERE id IN (?, ?); (2) POST /api/files/complete nhận storageKey từ client, kiểm khớp regex ^video/[a-z0-9/_-]+$ rồi ghi một dòng hàng chờ đứng tên req.user.id để cron xoá tệp khi hết hạn. Kẻ xấu khai thác CẢ HAI tuyến thế nào và cách vá đúng là gì?",
            "options": [
              "Only endpoint (1) is vulnerable to mixed-ID deletion; endpoint (2) is already safe because the strict regex ^video/[a-z0-9/_-]+$ blocks ../ path traversal and prevents callers from referencing another user's object key.|||Chỉ tuyến (1) bị lỗi xoá nhầm mảng ID trộn; tuyến (2) đã an toàn vì biểu thức chính quy ^video/[a-z0-9/_-]+$ chặn triệt để đi ngược thư mục ../ và ngăn người gọi trỏ sang khoá tệp của người khác.",
              "Replacing raw SQL in endpoint (1) with Prisma findUnique on ids[0] secures bulk deletion across tenants, and letting tenant admins skip the tenant_id filter on endpoint (2) avoids cross-tenant access failures.|||Đổi SQL thô ở tuyến (1) sang Prisma findUnique trên ids[0] sẽ bảo vệ thao tác xoá lô giữa các đơn vị, còn cho admin từng đơn vị bỏ bộ lọc tenant_id ở tuyến (2) sẽ tránh lỗi truy cập liên đơn vị.",
              "Switching endpoint (1) from HTTP POST to HTTP DELETE blocks mixed-ID arrays automatically at the router layer, and hashing storageKey with SHA-256 on the frontend stops endpoint (2) from queuing someone else's file.|||Đổi tuyến (1) từ HTTP POST sang HTTP DELETE sẽ tự chặn mảng trộn ID ngay ở tầng router, còn băm storageKey bằng SHA-256 ở phía frontend sẽ ngăn tuyến (2) đưa tệp của người khác vào hàng chờ.",
              "Endpoint (1) has Bulk IDOR (mixing own ID first with victim IDs) — filter EVERY ID by owner_id and tenant_id in a transaction; endpoint (2) has Storage-Key IDOR — verify key ownership before queuing and inside cron.|||Tuyến (1) dính Bulk IDOR (đặt ID mình đầu kèm ID nạn nhân) — lọc MỌI ID theo owner_id và tenant_id trong transaction; tuyến (2) dính Storage-Key IDOR — kiểm chủ khoá tệp trước khi xếp hàng và cả ở cron."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: endpoint (1) is a classic Bulk/Batch IDOR — an attacker submits [101, 102] where 101 is their own booking (passing the ids[0] check) and 102 belongs to another student or another tenant, deleting the victim's row. The fix is enforcing WHERE id IN (...) AND owner_id = ? AND tenant_id = ? across EVERY element inside a transaction (rolling back and rejecting the batch if any requested ID is not owned by the caller, so partial or cross-tenant deletes cannot slip through). Endpoint (2) is a scenario drawn from a student project: a format regex like ^video/... only stops path traversal, NOT IDOR — any user can submit another user's valid key string, create a queue row under their own account, and let the expiration cron wipe the victim's file! You must verify keyBelongsToUser(storageKey, req.user.id) before creating the queue entry (returning 403 KEY_NOT_OWNED on mismatch) AND re-verify ownership in the cron worker before deletion. A is the most tempting trap because developers routinely confuse input-format validation (regex against ../) with ownership authorization. B keeps the exact ids[0] flaw and creates a Cross-Tenant IDOR for admins. C confuses HTTP verbs and client-side hashing with server-side ownership checks.|||D đúng: tuyến (1) là lỗi Bulk/Batch IDOR kinh điển — kẻ xấu gửi [101, 102] với 101 là đơn của chính mình (lọt chốt ids[0]) còn 102 thuộc sinh viên hoặc đơn vị (tenant) khác, khiến bản ghi nạn nhân bị xoá sạch. Cách vá là ràng buộc WHERE id IN (...) AND owner_id = ? AND tenant_id = ? trên TOÀN BỘ phần tử bên trong một giao dịch (transaction — rollback và từ chối cả lô nếu có bất kỳ ID nào không thuộc quyền gọi). Tuyến (2) là một tình huống rút từ một đồ án sinh viên: regex định dạng ^video/... chỉ chặn path traversal chứ KHÔNG kiểm chủ sở hữu — người dùng gửi đúng chuỗi storageKey của người khác sẽ tạo được hàng chờ đứng tên mình rồi để cron hết hạn xoá mất tệp của họ! Bắt buộc phải kiểm keyBelongsToUser(storageKey, req.user.id) trước khi ghi hàng chờ (trả 403 KEY_NOT_OWNED nếu lệch) VÀ kiểm lại chủ sở hữu ngay trong worker cron trước khi xoá. A là bẫy dễ chọn nhất vì lập trình viên hay nhầm kiểm định dạng đầu vào (regex chống ../) với phân quyền sở hữu. B giữ nguyên lỗi ids[0] và mở thêm Cross-Tenant IDOR cho admin. C nhầm lẫn giữa phương thức HTTP / băm phía client với kiểm tra sở hữu trên máy chủ."
          },
          {
            "question": "In a Next.js + Express app, the team hides the \"Export all-school CSV\" button in React whenever user.role !== \"admin\", restricts /admin/* inside Next.js middleware.ts, and on Express only runs requireRole(\"admin\") on routes where developers remember to attach it — leaving a newly added POST /api/admin/export-csv without middleware and reading req.headers[\"x-user-role\"] in a helper. Which vulnerability class is this, and what architecture closes the whole chain?|||Trên ứng dụng Next.js + Express, nhóm ẩn nút \"Xuất CSV toàn trường\" ở React khi user.role !== \"admin\", chặn /admin/* trong middleware.ts của Next.js, còn ở Express chỉ gắn tay requireRole(\"admin\") trên từng route nếu dev nhớ — khiến tuyến mới POST /api/admin/export-csv bị bỏ trống và một hàm phụ còn đọc req.headers[\"x-user-role\"]. Đây là họ lỗi nào và kiến trúc nào bịt kín cả chuỗi sai lầm này?",
            "options": [
              "BFLA (API5:2023): hidden UI is UX only, client headers are spoofable, and single edge middleware can be bypassed; verify identity (401) first, enforce permissions on the backend, and fail closed (deny-by-default).|||BFLA (API5:2023): ẩn nút chỉ là UX, header client giả mạo được và edge middleware đơn có thể bị vượt; hãy xác thực (401) trước, kiểm quyền ở backend và áp mặc định từ chối (deny-by-default).",
              "Moving the hidden button check into a Next.js Server Component and renaming the route to an unguessable URL like POST /api/internal-9f2a/export-csv eliminates BFLA without changing the Express router architecture.|||Chuyển điều kiện ẩn nút vào Server Component của Next.js và đổi đường dẫn sang tên khó đoán như POST /api/internal-9f2a/export-csv sẽ triệt tiêu BFLA mà không cần sửa kiến trúc router Express.",
              "Enforcing role checks inside Next.js middleware.ts for all /api/* paths is sufficient as a single perimeter; Express should also return 403 before 401 so anonymous callers cannot tell whether their session expired.|||Đặt kiểm tra vai trò trong middleware.ts của Next.js cho mọi đường dẫn /api/* là đủ làm vành đai duy nhất; Express cũng nên trả 403 trước 401 để khách ẩn danh không biết phiên đã hết hạn chưa.",
              "In an equivalent Spring Boot 3 service, ending SecurityFilterChain with .anyRequest().authenticated() automatically enforces deny-by-default for newly added admin endpoints, preventing any logged-in student from calling them.|||Trong một dịch vụ Spring Boot 3 tương đương, kết thúc SecurityFilterChain bằng .anyRequest().authenticated() tự động tạo cơ chế mặc định từ chối cho mọi endpoint admin mới thêm, ngăn sinh viên đã đăng nhập gọi tới."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: this is Broken Function Level Authorization (BFLA — OWASP API5:2023, CWE-285/CWE-862, seen in real BFLA incidents like Elastic App Search HackerOne #1168528; a related broader Broken Access Control / privilege-escalation example on a sensitive setup endpoint is Atlassian Confluence CVE-2023-22515). Hiding buttons in React only improves UX; attackers inspect JS bundles or send direct requests via curl. Client headers like x-user-role are completely under attacker control. Relying solely on Next.js middleware.ts creates a single point of failure — attackers can hit the Express API directly or exploit framework bypasses like CVE-2025-29927 (x-middleware-subrequest). Robust RBAC verifies the signed session/token at the backend first (401 for anonymous callers), maps roles to fine-grained permissions (ROLE_PERMISSIONS), and applies deny-by-default so any route missing an explicit policy returns a generic 403 FORBIDDEN even for admins (while logging POLICY_MISSING internally). D is the most tempting trap for Java/Spring learners: .anyRequest().authenticated() only blocks unauthenticated guests — any logged-in student satisfies .authenticated() and can hit an unconfigured admin route; true deny-by-default requires .anyRequest().denyAll(). B relies on Security through Obscurity, and C reverses the 401-before-403 order while keeping a single-layer edge check.|||A đúng: đây là lỗi Phân quyền hỏng cấp chức năng (BFLA — OWASP API5:2023, CWE-285/CWE-862, ví dụ BFLA thực tế như Elastic App Search HackerOne #1168528; còn Atlassian Confluence CVE-2023-22515 là ví dụ Broken Access Control/leo thang đặc quyền trên endpoint cài đặt nhạy cảm). Ẩn nút trên React chỉ phục vụ trải nghiệm người dùng; kẻ xấu đọc JS bundle hoặc gọi thẳng bằng curl. Header do client gửi như x-user-role hoàn toàn có thể bị giả mạo. Chỉ chặn ở Next.js middleware.ts là điểm lỗi đơn — kẻ xấu có thể gọi thẳng Express hoặc khai thác lỗi vượt middleware như CVE-2025-29927 (header nội bộ x-middleware-subrequest). Kiến trúc RBAC đứng vững phải xác thực token/phiên ở backend trước (401 cho khách chưa đăng nhập), tách vai trò thành quyền chi tiết (ROLE_PERMISSIONS) và áp mặc định từ chối (deny-by-default) để mọi route quên cấu hình policy trả mã chung 403 FORBIDDEN kể cả với admin (kèm ghi POLICY_MISSING vào log nội bộ). D là bẫy hấp dẫn nhất với người học Spring Boot: .anyRequest().authenticated() chỉ chặn khách chưa đăng nhập — mọi sinh viên đã đăng nhập đều vượt qua được nếu quên khai báo quyền cho route admin mới; muốn deny-by-default thật phải kết thúc bằng .anyRequest().denyAll(). B dựa vào che giấu tên đường dẫn (Security through Obscurity), còn C đảo ngược thứ tự 401 trước 403 và vẫn chỉ trông vào một lớp ngoài."
          },
          {
            "question": "At 09:05 an administrator demotes admin_huy to student, incrementing role_version from 1 to 2 in the database. However, admin_huy's JWT signed at 09:00 (25 minutes remaining, claims { sub: 1, role: \"admin\", rv: 1 }) still succeeds on GET /api/admin/audit-logs and even renews via /auth/refresh because none of the REST middlewares compare rv against the database. Separately, in a Spring Boot 3 service, a developer writes @PreAuthorize(\"hasRole('ROOM_EXPORT')\") when authorities are stored as \"ROOM_EXPORT\" and forgets @EnableMethodSecurity. What goes wrong in both services, and how do you fix them?|||Lúc 09:05, quản trị viên giáng chức admin_huy xuống student và tăng role_version từ 1 lên 2 trong CSDL. Tuy nhiên, JWT ký lúc 09:00 (còn hạn 25 phút, chứa { sub: 1, role: \"admin\", rv: 1 }) vẫn gọi trót lọt GET /api/admin/audit-logs và gia hạn được qua /auth/refresh vì không middleware REST nào đối chiếu rv với CSDL. Song song đó, ở dịch vụ Spring Boot 3, một lập trình viên viết @PreAuthorize(\"hasRole('ROOM_EXPORT')\") khi quyền lưu là \"ROOM_EXPORT\" và quên gắn @EnableMethodSecurity. Chuyện gì xảy ra ở cả hai dịch vụ và sửa thế nào?",
            "options": [
              "Incrementing role_version in the database automatically invalidates existing HMAC-signed JWTs on Node.js without extra middleware checks; the only real bug is that Spring Boot requires @PreAuthorize on the JPA repository instead of the controller.|||Tăng role_version trong CSDL tự động làm vô hiệu các JWT đã ký HMAC trên Node.js mà không cần middleware kiểm thêm; lỗi duy nhất còn lại là Spring Boot bắt buộc đặt @PreAuthorize trên JPA repository thay vì trên controller.",
              "Switching Node.js JWT signing from HS256 to RS256 immediately revokes demoted tokens across all REST routes without database lookups, and Spring Security enables @PreAuthorize automatically in Spring Boot 3 without @EnableMethodSecurity.|||Chuyển cách ký JWT trên Node.js từ HS256 sang RS256 sẽ thu hồi ngay token bị hạ quyền trên mọi tuyến REST mà không cần tra CSDL, còn Spring Security tự bật sẵn @PreAuthorize ở Spring Boot 3 mà không cần @EnableMethodSecurity.",
              "Node.js has a Stale JWT gap (compare rv against role_version on every REST route and /auth/refresh to return 401 SESSION_REVOKED); Spring skips @PreAuthorize without @EnableMethodSecurity and hasRole() prepends ROLE_, so use hasAuthority('ROOM_EXPORT').|||Node.js dính Stale JWT (phải so rv với role_version ở mọi tuyến REST lẫn /auth/refresh để trả 401 SESSION_REVOKED); Spring bỏ qua @PreAuthorize khi thiếu @EnableMethodSecurity và hasRole() tự ghép ROLE_, nên đổi sang hasAuthority('ROOM_EXPORT').",
              "Node.js should return 403 FORBIDDEN on stale tokens and rely on the React frontend to call localStorage.removeItem('token') after demotion, while Spring Boot fixes the mismatch by writing hasRole('ROLE_ROOM_EXPORT') without @EnableMethodSecurity.|||Node.js nên trả 403 FORBIDDEN với token cũ và dựa vào frontend React gọi localStorage.removeItem('token') sau khi hạ quyền, còn Spring Boot sửa lệch tên bằng cách viết hasRole('ROLE_ROOM_EXPORT') mà không cần @EnableMethodSecurity."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: this combines a scenario drawn from a student project (incrementing roleVersion in the DB while REST middlewares and /auth/refresh forgot to read and compare it) with two classic Spring Security 6 pitfalls from Lesson 3.2. A self-contained JWT stays cryptographically valid until exp — simply updating a DB column does nothing unless EVERY authentication entry point and /auth/refresh reads and compares user.role_version !== claims.rv, returning 401 SESSION_REVOKED (mindful of the stateless trade-off: teams use a fast Redis cache invalidated on role/password change, or very short 5–15 minute access tokens paired with DB role_version verification on /auth/refresh). In Spring Boot 3 / Spring Security 6, @PreAuthorize is silently ignored unless @EnableMethodSecurity is present, and hasRole('ROOM_EXPORT') automatically prepends ROLE_ (looking for ROLE_ROOM_EXPORT) whereas hasAuthority('ROOM_EXPORT') matches the exact string. A is the most tempting trap because developers often assume \"we already increment role_version on password/role change\" means old tokens are dead. B confuses asymmetric signing (RS256) with token revocation and misstates Spring's default. D relies on client-side logout (an attacker with a copied token simply keeps sending it) and still misses @EnableMethodSecurity.|||C đúng: câu này gộp một tình huống rút từ một đồ án sinh viên (tăng roleVersion trong CSDL nhưng các chốt REST và /auth/refresh quên đọc để đối chiếu) cùng hai bẫy kinh điển của Spring Security 6 ở Bài 3.2. Một JWT tự chứa vẫn hợp lệ về mặt chữ ký cho tới lúc hết hạn (exp) — chỉ tăng cột trong CSDL mà không kiểm tra lại thì chẳng thu hồi được gì; MỌI chốt xác thực và tuyến /auth/refresh phải đọc rồi so user.role_version !== claims.rv để trả 401 SESSION_REVOKED (lưu ý đánh đổi mất tính 100% stateless: thực tế dùng cache Redis xoá ngay khi đổi quyền/mật khẩu, hoặc access token ngắn 5–15 phút kết hợp kiểm role_version khi refresh). Ở Spring Boot 3 / Spring Security 6, @PreAuthorize bị bỏ qua âm thầm nếu thiếu @EnableMethodSecurity, và hasRole('ROOM_EXPORT') tự ghép thêm tiền tố ROLE_ (tìm ROLE_ROOM_EXPORT), trong khi hasAuthority('ROOM_EXPORT') so khớp nguyên chuỗi. A là bẫy dễ nhầm nhất vì lập trình viên hay tưởng \"đã có code tăng role_version lúc đổi quyền/mật khẩu\" nghĩa là token cũ tự chết. B nhầm ký bất đối xứng (RS256) với thu hồi phiên và nói sai mặc định của Spring. D trông chờ client tự xoá token (kẻ xấu cầm token đã chép chỉ việc tiếp tục gửi) và vẫn quên @EnableMethodSecurity."
          },
          {
            "question": "An Express + TypeScript route PATCH /api/me runs: delete req.body.role; delete req.body.isAdmin; const dto = req.body as UpdateProfileDto; const updated = await prisma.user.update({ where: { id: req.user.id }, data: dto }); res.json(updated); One month later, the users table gains quota_hours, email_verified, password_hash, and internal_note columns. Which OWASP API3:2023 (BOPLA) flaws exist here, and what is the proper fix?|||Một tuyến Express + TypeScript PATCH /api/me chạy: delete req.body.role; delete req.body.isAdmin; const dto = req.body as UpdateProfileDto; const updated = await prisma.user.update({ where: { id: req.user.id }, data: dto }); res.json(updated); Một tháng sau, bảng users thêm các cột quota_hours, email_verified, password_hash và internal_note. Đoạn mã này hở những lỗi nào thuộc OWASP API3:2023 (BOPLA), và cách vá chuẩn là gì?",
            "options": [
              "Both BOPLA sides break: denylist misses new columns/nested writes, TypeScript's as cast vanishes at runtime (Type Erasure), and res.json leaks password_hash/internal_note; use runtime allowlist (Zod .strict()), explicit data fields, and select/output DTO.|||Hổng cả hai chiều BOPLA: denylist sót cột mới/ghi lồng, ép kiểu as của TypeScript mất lúc chạy (Type Erasure), và res.json lộ password_hash/internal_note; dùng allowlist lúc chạy (Zod .strict()), gán cột tường minh và select/output DTO.",
              "Adding delete req.body.quota_hours and delete req.body.email_verified plus turning on \"strict\": true in tsconfig.json makes req.body as UpdateProfileDto automatically strip any unknown properties at runtime before Prisma executes.|||Chỉ cần thêm delete req.body.quota_hours và delete req.body.email_verified cùng việc bật \"strict\": true trong tsconfig.json là ép kiểu req.body as UpdateProfileDto sẽ tự động cắt bỏ mọi thuộc tính lạ lúc chạy trước khi Prisma thực thi.",
              "Because prisma.user.update already filters by where: { id: req.user.id }, IDOR protection simultaneously prevents Mass Assignment on that user's own row; only removing password_hash before calling res.json(updated) is needed to make it safe.|||Vì câu prisma.user.update đã lọc theo where: { id: req.user.id }, chốt chống IDOR đồng thời chặn luôn Mass Assignment trên chính dòng của người dùng đó; chỉ cần gỡ password_hash trước khi gọi res.json(updated) là đủ an toàn.",
              "Sharing one single User Entity class decorated with @JsonIgnore on password_hash across registration, profile update, admin edit, and JSON response is the recommended pattern because it eliminates separate input and output DTO classes.|||Dùng chung một class User Entity duy nhất có gắn @JsonIgnore lên password_hash cho cả đăng ký, sửa hồ sơ, sửa quyền admin và xuất JSON là mẫu chuẩn khuyến nghị vì bỏ được việc tách các lớp DTO đầu vào và đầu ra."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: OWASP API3:2023 Broken Object Property Level Authorization (BOPLA, CWE-915) combines both inbound Mass Assignment and outbound Excessive Data Exposure. This handler fails on both fronts: (1) a denylist (delete req.body.role) silently breaks whenever the schema adds new sensitive columns (quota_hours, email_verified) or exposes Prisma nested relation writes; (2) TypeScript types and (as UpdateProfileDto) casts exist ONLY at compile time and are completely erased in the emitted JavaScript (Type Erasure) — \"strict\": true in tsconfig.json never validates runtime JSON; (3) returning the raw Prisma record leaks password_hash and internal_note. Always parse inbound payloads with a runtime allowlist schema (e.g. Zod .strict() returning 400 UNKNOWN_FIELDS), pass an explicit field list into prisma.user.update({ data: { displayName, phone } }), and filter outbound data via Prisma select or a dedicated toPublicUserDto(). B is the most tempting trap for TypeScript beginners who believe \"strict\": true enforces interface shapes at runtime. C confuses row-level authorization (IDOR/BOLA — whose row?) with field-level authorization (BOPLA — which columns on your own row?). D is an anti-pattern because different endpoints have different allowed fields (e.g. an admin may edit role, a student may not; registration accepts password, profile update does not).|||A đúng: OWASP API3:2023 Broken Object Property Level Authorization (BOPLA, CWE-915) gộp cả chiều ghi (Mass Assignment — gán hàng loạt) lẫn chiều đọc (Excessive Data Exposure — xả thừa dữ liệu). Đoạn mã này thủng cả hai chiều: (1) danh sách đen (delete req.body.role) tự động hở ngay khi bảng thêm cột nhạy cảm mới (quota_hours, email_verified) hoặc bị lợi dụng ghi quan hệ lồng nhau của Prisma; (2) kiểu TypeScript và ép kiểu (as UpdateProfileDto) CHỈ tồn tại lúc biên dịch và bị xoá trắng khi chạy JavaScript (Type Erasure) — bật \"strict\": true trong tsconfig.json không bao giờ lọc JSON lúc chạy; (3) trả nguyên đối tượng Prisma làm lộ password_hash và internal_note. Luôn dùng schema allowlist lúc chạy (như Zod .strict() trả 400 UNKNOWN_FIELDS), truyền từng cột cho phép tường minh vào prisma.user.update({ data: { displayName, phone } }), và lọc đầu ra bằng Prisma select hoặc hàm chiếu toPublicUserDto(). B là bẫy dễ chọn nhất với người mới dùng TypeScript tưởng \"strict\": true tự kiểm tra cấu trúc interface lúc chạy. C nhầm phân quyền cấp dòng (IDOR/BOLA — dòng của ai?) với phân quyền cấp trường (BOPLA — được sửa cột nào trên chính dòng mình?). D là mẫu thiết kế xấu vì mỗi ngữ cảnh API có tập trường cho phép khác nhau (admin được sửa role, sinh viên thì không)."
          },
          {
            "question": "A security review uncovers two subtle binding bugs: (1) A Node.js utility runs deepMerge(target, JSON.parse(rawBody)) using a recursive for (const k in src) loop with no key filter, and an attacker sends {\"__proto__\": {\"isAdmin\": true}}; (2) A Spring Boot 3 API binds JSON to record UpdateProfileRequest(String displayName, String phone) annotated with @JsonIgnoreProperties(ignoreUnknown = false) (without changing application.properties), while a legacy form endpoint still binds @ModelAttribute UserEntity with no @InitBinder. What actually happens in (1) and (2), and how do you harden both?|||Một đợt rà soát phát hiện hai lỗi ràng buộc tinh vi: (1) Một hàm Node.js chạy deepMerge(target, JSON.parse(rawBody)) bằng vòng lặp đệ quy for (const k in src) không lọc tên khoá, và kẻ xấu gửi {\"__proto__\": {\"isAdmin\": true}}; (2) Một API Spring Boot 3 nhận JSON vào record UpdateProfileRequest(String displayName, String phone) có gắn @JsonIgnoreProperties(ignoreUnknown = false) (không sửa application.properties), còn một endpoint form cũ vẫn dùng @ModelAttribute UserEntity mà thiếu @InitBinder. Điều gì thực sự xảy ra ở (1) và (2), và tăng cứng cả hai thế nào?",
            "options": [
              "JSON.parse() strips the \"__proto__\" key automatically in Node.js so (1) cannot pollute Object.prototype; the only real danger is Spring Boot's @ModelAttribute form endpoint, which is closed simply by upgrading from JDK 8 to JDK 17.|||JSON.parse() tự động xoá khoá \"__proto__\" trên Node.js nên (1) không thể đầu độc Object.prototype; rủi ro duy nhất nằm ở endpoint @ModelAttribute của Spring Boot và chỉ cần nâng từ JDK 8 lên JDK 17 là đóng kín.",
              "In Spring Boot, keeping @ModelAttribute UserEntity with a denylist like binder.setDisallowedFields(\"role\", \"class.classLoader.*\") completely eliminates binding attacks on modern JDKs, while in Node.js replacing for..in with Object.assign() fixes deepMerge.|||Ở Spring Boot, giữ @ModelAttribute UserEntity kèm danh sách đen binder.setDisallowedFields(\"role\", \"class.classLoader.*\") sẽ chặn triệt để tấn công ràng buộc trên JDK mới, còn ở Node.js chỉ cần đổi for..in sang Object.assign() là sửa xong deepMerge.",
              "In (1), JSON.parse keeps \"__proto__\" as an own key so deepMerge causes Prototype Pollution (block __proto__/constructor/prototype with allowlist + Object.hasOwn); in (2), enable Boot's fail-on-unknown-properties=true for 400 and lock @ModelAttribute with a DTO + @InitBinder setAllowedFields.|||Ở (1), JSON.parse giữ \"__proto__\" làm khoá riêng nên deepMerge gây Prototype Pollution (chặn __proto__/constructor/prototype bằng allowlist + Object.hasOwn); ở (2), bật fail-on-unknown-properties=true để trả 400 và khoá @ModelAttribute bằng DTO + @InitBinder setAllowedFields.",
              "In Node.js, shallow spread { ...target, ...JSON.parse(rawBody) } performs a safe recursive deep merge that prevents both Prototype Pollution and nested ORM writes, while @JsonIgnoreProperties(ignoreUnknown = false) automatically overrides Spring Boot's global Jackson config.|||Ở Node.js, toán tử trải nông { ...target, ...JSON.parse(rawBody) } tự gộp đệ quy an toàn chống cả Prototype Pollution lẫn ghi lồng ORM, còn @JsonIgnoreProperties(ignoreUnknown = false) tự ghi đè cấu hình Jackson toàn cục của Spring Boot."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: in Node.js, unlike an object literal, JSON.parse('{\"__proto__\":{\"isAdmin\":true}}') creates \"__proto__\" as an ordinary enumerable own property. When deepMerge recursively copies into target[\"__proto__\"], JS resolves target.__proto__ to Object.prototype and sets Object.prototype.isAdmin = true — poisoning every plain {} object in the process! Guard against this with allowlist validation, Object.hasOwn(), null-prototype maps (Object.create(null)), and an explicit block on __proto__, constructor, and prototype. In Spring Boot 3, using a Java record Input DTO stops unlisted fields from being bound into your domain object, but Spring Boot disables Jackson's FAIL_ON_UNKNOWN_PROPERTIES by default (silently ignoring extra fields); writing @JsonIgnoreProperties(ignoreUnknown = false) alone does NOT override Boot's global setting (since false is Jackson's own default), so you must set spring.jackson.deserialization.fail-on-unknown-properties=true in application.properties to reject unknown keys with 400 Bad Request. For @ModelAttribute form binding (the class behind Spring4Shell CVE-2022-22965, which bypassed the older CVE-2010-1622 denylist via class.module.classLoader on JDK 9+ + Tomcat WAR), use a dedicated form DTO and/or @InitBinder with binder.setAllowedFields(...). D is the most tempting trap because developers often assume @JsonIgnoreProperties(ignoreUnknown = false) forces 400 in Spring Boot and forget that object spread is shallow (not recursive). A is false on both counts (JSON.parse keeps \"__proto__\", and JDK 9+ is actually what introduced class.module.classLoader in Spring4Shell!). B relies on a fragile denylist.|||C đúng: trên Node.js, khác với object literal viết tay, JSON.parse('{\"__proto__\":{\"isAdmin\":true}}') tạo khoá \"__proto__\" như một thuộc tính riêng có thể duyệt bình thường. Khi deepMerge ghi đệ quy vào target[\"__proto__\"], JS trỏ tới Object.prototype và gán Object.prototype.isAdmin = true — làm nhiễm bẩn mọi object {} trong tiến trình! Phải chặn bằng schema allowlist, Object.hasOwn(), bản đồ không prototype (Object.create(null)) và cấm tường minh __proto__, constructor, prototype. Ở Spring Boot 3, dùng Java record làm Input DTO đã ngăn ghi lọt trường ngoài DTO, nhưng Spring Boot mặc định tắt FAIL_ON_UNKNOWN_PROPERTIES (bỏ qua âm thầm trường lạ); chỉ gắn @JsonIgnoreProperties(ignoreUnknown = false) chưa đổi được gì (vì false vốn là mặc định của Jackson và không ghi đè cấu hình tắt toàn cục của Boot), nên muốn trả 400 Bad Request ngay khi có khoá lạ phải bật spring.jackson.deserialization.fail-on-unknown-properties=true trong application.properties. Với form @ModelAttribute (nguồn gốc của Spring4Shell CVE-2022-22965 vượt danh sách đen cũ CVE-2010-1622 bằng class.module.classLoader trên JDK 9+ + Tomcat WAR), phải dùng DTO riêng và/hoặc khoá bằng @InitBinder + binder.setAllowedFields(...). D là bẫy hấp dẫn nhất vì nhiều người tưởng @JsonIgnoreProperties(ignoreUnknown = false) sẽ tự ép trả 400 trên Boot và quên toán tử spread chỉ sao chép nông chứ không gộp đệ quy. A sai cả hai vế (JSON.parse vẫn giữ \"__proto__\", và chính JDK 9+ mới sinh ra đường class.module.classLoader trong Spring4Shell!). B vẫn dựa vào danh sách đen dễ thủng."
          },
          {
            "question": "A student project's CI runs 4 happy-path tests (all logging in as admin or the booking owner and asserting 200 OK) — all green. A teammate adds one negative test where student_other calls DELETE /api/bookings/101 and writes only: assert.notEqual(res.status, 200); The test passes in CI even though the handler actually deleted row 101 first and then crashed with 500 Internal Server Error (or returned 204 No Content). Why is this test suite giving false confidence, and what must a proper authorization test suite verify?|||CI của một đồ án sinh viên chạy 4 test \"happy path\" (đều đăng nhập bằng admin hoặc chủ đơn và kiểm 200 OK) — xanh hết. Đồng đội thêm một test tiêu cực cho student_other gọi DELETE /api/bookings/101 với đúng một dòng: assert.notEqual(res.status, 200); Test chạy xanh trên CI dù thực tế handler đã xoá mất dòng 101 trước rồi mới crash 500 Internal Server Error (hoặc trả 204 No Content). Vì sao bộ test này tạo cảm giác an toàn giả, và bộ test phân quyền chuẩn nghề phải kiểm chứng những gì?",
            "options": [
              "Simply changing the assertion to assert.ok(res.status >= 400) fixes the false-green gap completely, because any 4xx or 5xx response guarantees that the database transaction rolled back and row 101 remained untouched.|||Chỉ cần đổi dòng kiểm tra sang assert.ok(res.status >= 400) là vá triệt để lỗ hổng xanh giả, vì bất kỳ phản hồi 4xx hay 5xx nào đều bảo đảm giao dịch CSDL đã rollback và dòng 101 vẫn nguyên vẹn.",
              "To keep CI fast and deterministic, authorization tests should mock out the authenticate middleware in Express or annotate Spring Boot tests with @AutoConfigureMockMvc(addFilters = false) so only controller logic runs.|||Để CI chạy nhanh và ổn định, test phân quyền nên mock bỏ middleware authenticate ở Express hoặc gắn @AutoConfigureMockMvc(addFilters = false) bên Spring Boot để chỉ kiểm tra phần logic trong controller.",
              "Adding a static analysis scanner (SAST) step in GitHub Actions replaces the need for role-based integration tests, because SAST rules automatically understand every custom business role and ownership rule in the app.|||Thêm bước quét mã tĩnh (SAST) vào GitHub Actions sẽ thay thế hoàn toàn nhu cầu viết test tích hợp theo vai trò, vì luật SAST tự hiểu hết mọi vai trò và quy tắc sở hữu nghiệp vụ riêng của ứng dụng.",
              "Happy paths never prove unauthorized callers fail, and status !== 200 gives false greens on 204/302/500; run an isolated Role × Endpoint matrix with real auth filters, exact status codes (401/403/404), and a DB check proving row 101 stays intact.|||Happy path không chứng minh người lạ bị chặn, còn status !== 200 gây xanh giả với 204/302/500; hãy chạy Ma trận Vai trò × Endpoint cô lập qua bộ lọc thật, kiểm đúng mã (401/403/404) và truy vấn CSDL chứng minh dòng 101 còn nguyên."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: happy-path tests only verify that allowed actors succeed; they stay 100% green even if you accidentally delete the authorization middleware! Worse, vague negative assertions like res.status !== 200 pass on 204 No Content (delete succeeded!), 302 redirects, or 500 Internal Server Error thrown AFTER a destructive DB query already ran (false green). A production-grade authorization suite runs a data-driven Role × Endpoint matrix across all personas (anon, student_owner, student_other, lecturer, admin, revoked_admin) against isolated DB state and the REAL auth/security filter chain, asserting the EXACT expected status code (401 for unauthenticated/revoked, 403 for forbidden action, 404 for another user's record when hiding existence) AND querying the database afterward to confirm zero unintended side effects. A is the most tempting trap: res.status >= 400 STILL passes on a 500 crash that happened after deleting row 101, and cannot distinguish 401 from 403 or 404. B destroys the very security filter chain you are trying to test (never use addFilters = false for authz tests!). C is false because SAST tools cannot infer custom business ownership or role semantics.|||D đúng: test happy path chỉ chứng minh người ĐƯỢC phép làm được; chúng vẫn xanh 100% kể cả khi bạn lỡ tay xoá mất toàn bộ middleware phân quyền! Tệ hơn, phép so mờ nhạt như res.status !== 200 vẫn xanh trước 204 No Content (xoá thành công!), 302 hay lỗi 500 Internal Server Error nổ ra SAU KHI câu lệnh xoá trên CSDL đã chạy xong (xanh giả — false green). Bộ test phân quyền chuẩn nghề phải chạy Ma trận Vai trò × Endpoint hướng dữ liệu qua đủ các hồ sơ (anon, student_owner, student_other, lecturer, admin, revoked_admin) trên trạng thái CSDL cô lập và chuỗi middleware/filter xác thực THẬT, kiểm ĐÚNG mã trạng thái kỳ vọng (401 cho chưa xác thực/thu hồi, 403 cho sai quyền chức năng, 404 cho bản ghi của người khác khi ẩn tồn tại) VÀ truy vấn lại CSDL sau đó để chứng minh không có tác dụng phụ nào xảy ra. A là bẫy hấp dẫn nhất: res.status >= 400 VẪN xanh khi server văng 500 sau khi đã xoá dòng 101, và không phân biệt được 401, 403 hay 404. B tắt luôn chuỗi bộ lọc bảo mật vốn là thứ ta đang cần kiểm thử (tuyệt đối không đặt addFilters = false trong test phân quyền!). C sai vì SAST không thể tự hiểu luật sở hữu và vai trò nghiệp vụ đặc thù của ứng dụng."
          },
          {
            "question": "Your team's 54-cell authorization matrix (9 routes × 6 personas, matching Lab 3.5) passes 100% in GitHub Actions. A week later, a developer adds a 10th endpoint GET /api/admin/shadow-export without adding it to MATRIX (and without a policy), another route's case-sensitive matching lets /API/Admin/Audit-Logs/ or X-HTTP-Method-Override: DELETE slip past checks, and no test checks what happens after demoteUser() runs mid-session. Which CI safeguards catch ALL THREE gaps before the pull request can merge?|||Bộ ma trận phân quyền 54 ô (9 route × 6 persona, khớp Lab 3.5) của nhóm bạn đang xanh 100% trên GitHub Actions. Một tuần sau, một thành viên thêm gấp tuyến thứ 10 là GET /api/admin/shadow-export nhưng quên ghi vào bảng MATRIX (và quên gắn policy), một tuyến khác so khớp phân biệt hoa-thường kém làm /API/Admin/Audit-Logs/ hoặc header X-HTTP-Method-Override: DELETE lọt chốt kiểm, và chưa có test nào kiểm tra sau khi gọi demoteUser() hạ quyền giữa phiên. Tổ hợp chốt chặn CI nào bắt sống CẢ BA lỗ hổng này trước khi PR được gộp?",
            "options": [
              "Enforcing a minimum 80% code line-coverage threshold in CI automatically catches every newly added shadow route missing from MATRIX, because any untested route drops overall line coverage below 80%.|||Ép ngưỡng độ phủ dòng mã tối thiểu 80% trong CI sẽ tự động bắt được mọi shadow route mới thiếu trong MATRIX, vì bất kỳ route nào chưa có test quyền đều kéo độ phủ chung xuống dưới 80%.",
              "Add a required CI Route Coverage Gate comparing registered routes (method + path) against MATRIX, plus path/method normalization tests (casing, trailing slash, ignoring X-HTTP-Method-Override) and stateful revocation tests.|||Gắn Cổng kiểm độ phủ tuyến bắt buộc trong CI đối chiếu mọi route đã đăng ký (method + path) với MATRIX, kèm test chuẩn hoá đường dẫn/phương thức (hoa-thường, dấu / cuối, bỏ qua X-HTTP-Method-Override) và test thu hồi có trạng thái.",
              "Running an automated weekly OWASP ZAP spider scan against production is enough to catch undocumented shadow routes and mid-session token revocation bugs without adding coverage gates to pull requests.|||Chạy bộ quét thu thập đường dẫn OWASP ZAP định kỳ hằng tuần trên production là đủ bắt các shadow route không có trên giao diện và lỗi thu hồi token giữa phiên mà không cần thêm cổng kiểm trên PR.",
              "Enabling X-HTTP-Method-Override support by default in the Express router and switching all route authorization regexes to strict case-sensitive matching guarantees that alternate casings and spoofed methods are blocked cleanly.|||Bật mặc định hỗ trợ header X-HTTP-Method-Override trong router Express và chuyển toàn bộ regex kiểm quyền tuyến sang phân biệt hoa-thường chặt sẽ bảo đảm các biến thể chữ hoa và phương thức giả bị chặn gọn."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: a passing 54-cell matrix (9 routes × 6 personas) still suffers from Route Coverage Drift whenever a developer adds a 10th route and forgets to list it in MATRIX. A Route Coverage Gate in CI (configured as a Required Status Check under Branch Protection) enumerates every registered route + HTTP method directly from the app — using a custom helper like listRegisteredRoutes() from Lesson 3.4 that walks app.router.stack (Express 5) or app._router.stack (Express 4) in Node/Express, or RequestMappingHandlerMapping.getHandlerMethods() in Spring Boot — and fails the build immediately if any route is absent from MATRIX. Pairing that with normalization tests (mixed case like /API/Admin/Audit-Logs/, trailing slashes, unexpected verbs like HEAD/PUT/OPTIONS, and ignoring X-HTTP-Method-Override) and stateful tests against a real DB (calling demoteUser() and verifying the old token immediately returns 401 SESSION_REVOKED — plus mid-session privacy changes like blocking a user) catches all three real-world regression classes before merge. A is the most tempting trap: a large codebase can stay well above 80% line coverage (or even hit the shadow route in a single happy-path admin test!) while still leaving it completely missing from the authorization matrix. C runs AFTER vulnerable code hits production and ZAP's spider cannot easily discover unlinked shadow routes. D actually introduces or worsens both bypass vectors (method override spoofing and case-mismatch bypasses).|||B đúng: một bảng ma trận 54 ô (9 route × 6 persona) xanh rực vẫn bị trôi độ phủ (Route Coverage Drift) ngay khi ai đó thêm tuyến thứ 10 mà quên đưa vào bảng MATRIX. Cổng kiểm độ phủ tuyến (Route Coverage Gate) trong CI (đặt làm Required Status Check trong Branch Protection) sẽ tự liệt kê toàn bộ route + HTTP method đã đăng ký từ chính ứng dụng — bằng một helper tự viết như listRegisteredRoutes() ở Bài 3.4 (bên trong duyệt app.router.stack trên Express 5 hoặc app._router.stack trên Express 4), hay RequestMappingHandlerMapping.getHandlerMethods() trên Spring Boot — và báo đỏ bản build ngay nếu bất kỳ route nào vắng mặt khỏi MATRIX. Kết hợp thêm test chuẩn hoá đường dẫn/phương thức (hoa-thường như /API/Admin/Audit-Logs/, dấu / thừa cuối, các động từ lạ HEAD/PUT/OPTIONS và bỏ qua X-HTTP-Method-Override) cùng test có trạng thái trên CSDL thật (gọi demoteUser() rồi kiểm token cũ nhận ngay 401 SESSION_REVOKED — tương tự bài học test chặn giữa phiên) sẽ chặn sạch cả 3 lỗi hồi quy trước giờ merge. A là bẫy dễ chọn nhất: một dự án lớn vẫn thừa sức giữ trên 80% line coverage (thậm chí route mới có thể được chạy qua bởi một test admin happy path) nhưng hoàn toàn vắng mặt trong ma trận phân quyền. C chạy SAU KHI mã hổng đã lên production và bộ quét ZAP khó tự dò ra shadow route không có link trên giao diện. D ngược lại còn tự mở hoặc làm nặng thêm lỗi giả mạo phương thức và lệch chữ hoa-thường."
          }
        ]
      },
    },
  ],
};
