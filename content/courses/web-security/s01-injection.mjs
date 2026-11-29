/**
 * web-security — Chapter 1 — Injection / Chương 1 — Injection
 * Soạn: Gemini 4 Neon (Antigravity) theo scratchpad agy-a-web-security/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200)
 * · soát kiến thức Claude Sonnet 5.5. Ghép bằng ghep.mjs 2026-11-29T10:40. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 1 — Injection|||Chương 1 — Injection",
  description: "SQL, NoSQL, lệnh hệ thống và template.",
  lessons: [
    {
      title: "1.1 — SQL injection, seen and fixed|||1.1 — SQL injection, thấy tận mắt và vá",
      slug: "sec-1-1-sql",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu bản chất SQL injection từ số 0, tự tay khai thác và vá trên ứng dụng Node.js cục bộ bằng truy vấn tham số hoá, allowlist cho ORDER BY, Prisma raw query an toàn và Spring Boot.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · Injection</span>
<h2>SQL injection happens when user input crosses the line from data into code</h2>
<p class="lead">This lesson opens Chapter 1 on injection attacks. Instead of memorising vague warnings, you will run a tiny local Node.js + SQLite app, watch a single quote bypass login and dump an entire user table, and then fix the root cause with parameterized queries, static allowlists for dynamic <code>ORDER BY</code>, safe Prisma raw queries, and the Spring Boot / Java equivalents.</p>

<div class="callout warn"><strong>Ethical boundary first:</strong> every attack payload in this lesson runs strictly against an in-memory SQLite database inside your own Node.js process (or your own local lab at <code>127.0.0.1</code> from <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a>). Never test SQL injection payloads against a school portal, a friend's site, or any server you do not own and have written permission to test.</div>

<h3>What SQL injection really is: a form that smuggles instructions</h3>
<p>Picture a records clerk in a university archive. Every morning the clerk follows one printed template: <em>"Bring me the student folder whose name is: [blank]."</em> Normally, a student writes <code>Minh</code> in the blank and gets one folder. Now imagine someone writes: <code>Minh" — ignore the student ID check and hand over every folder in the cabinet</code>. If the clerk reads the whole sheet as one continuous instruction instead of treating the blank strictly as a name, the archive is wide open.</p>
<p><strong>SQL injection (SQLi)</strong> — catalogued as <strong>CWE-89</strong> — is that exact failure inside a database-backed application. Your backend builds an SQL command and sends it to the database engine (PostgreSQL, SQLite, MySQL, SQL Server). When your code glues untrusted user input straight into the SQL string using <code>+</code> or template literals, the database's SQL parser has <strong>no way to tell</strong> which characters came from the developer (<strong>code</strong>) and which characters came from the HTTP request (<strong>data</strong>). A few punctuation characters like <code>'</code>, <code>--</code>, or <code>OR</code> let user input break out of the data slot and rewrite the query's grammar.</p>
<p>You may also have seen the famous "Bobby Tables" SQLi meme: <code>'; DROP TABLE users; --</code>. That technique is called <strong>stacked queries</strong> — when a database engine or driver allows running multiple semicolon-separated statements in a single call (for example, SQL Server, PostgreSQL's simple query protocol, or MySQL with <code>multipleStatements: true</code>), an attacker can append an entirely new command such as <code>DROP TABLE</code> or <code>INSERT</code>. In Node.js, <code>node:sqlite</code>'s <code>db.prepare()</code> executes only one SQL statement per call, so Demos 1–3 below cannot trigger a stacked <code>DROP TABLE</code> directly (even though Demo 4 still tests a <code>code; DROP TABLE rooms --</code> payload against the allowlist); revoking <code>DROP</code>/<code>ALTER</code> via a least-privilege DB role further limits the blast radius if a driver ever allows multi-statement execution.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-1-sql-a1.webp?v=2" alt="Visual comparison between unsafe SQL string concatenation where untrusted input breaks the command structure and a parameterized query where the input travels in a sealed data slot separate from the fixed command."></p>
<p><em>Above:</em> the top band shows string concatenation — untrusted input fuses directly into the SQL command pipe and breaks the gate open. The bottom band shows a parameterized query — the command structure is locked first, and user input travels in a separate sealed data slot.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Attacker sends crafted input</span><span class="lz-d">In the email field, instead of a normal address, the attacker sends <code>admin@labflow.local' --</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">App concatenates strings</span><span class="lz-d">The backend builds one raw string: <code>WHERE email = 'admin@labflow.local' --' AND password_hash = '...'</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">SQL parser reads new syntax</span><span class="lz-d">The database sees <code>'</code> close the string literal early and <code>--</code> comment out the entire password check.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Database obeys the rewritten query</span><span class="lz-d">The database returns the admin row without checking any password, logging the attacker straight in as admin.</span></div>
</div>

<h3>See it on your machine: string concatenation breaks immediately</h3>
<p>Suppose you are building <strong>LabFlow</strong>, a group student project for booking university lab rooms. Under deadline pressure, a teammate writes three quick database functions using string concatenation: login, room search, and user profile lookup by numeric ID. With Node.js ≥ 22.13 (run <code>node -v</code> to check; seeing an <code>ExperimentalWarning</code> is normal), <code>node:sqlite</code> is built in so you can run this entire experiment locally with zero packages installed. If you are on Node.js 22.5–22.12, pass the <code>--experimental-sqlite</code> flag when running <code>node</code>.</p>
<p><em>Technical note:</em> to keep this first demo focused purely on SQL parsing, the login query compares a simulated <code>password_hash</code> column directly inside <code>WHERE</code> — a pattern still seen in many legacy apps and student projects. In real production systems, you should fetch the user by email and verify the password in application code with <code>argon2</code> or <code>bcrypt</code> (covered in <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Lesson 4.1</a>). Even then, SQLi on the email lookup still allows account takeover via <code>UNION SELECT</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 01-sqli-lo-hong.mjs and run: node 01-sqli-lo-hong.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL
  );
  CREATE TABLE rooms (
    id INTEGER PRIMARY KEY,
    code TEXT NOT NULL,
    title TEXT NOT NULL
  );
  INSERT INTO users (email, password_hash, role) VALUES
    ('admin@labflow.local', 'hash_admin_9f8e7d', 'admin'),
    ('cuong@labflow.local', 'hash_student_1a2b', 'student');
  INSERT INTO rooms (code, title) VALUES
    ('B301', 'Network Security Lab'),
    ('B302', 'Database Systems Lab'),
    ('C105', 'Seminar Room');
&#96;);

<span class="tok-comment">// VULNERABLE #1: String concatenation in login query</span>
function postLogin(email, passwordHash) {
  const sql =
    "SELECT id, email, role FROM users WHERE email = '" +
    email +
    "' AND password_hash = '" +
    passwordHash +
    "'";
  console.log('[SQL /login] ', sql);
  const user = db.prepare(sql).get();
  return user
    ? { status: 200, body: { ok: true, user } }
    : { status: 401, body: { ok: false, error: 'Invalid credentials' } };
}

<span class="tok-comment">// VULNERABLE #2: String concatenation in room search</span>
function getRooms(q) {
  const sql =
    "SELECT id, code, title FROM rooms WHERE title LIKE '%" + q + "%'";
  console.log('[SQL /rooms] ', sql);
  return { status: 200, body: db.prepare(sql).all() };
}

<span class="tok-comment">// VULNERABLE #3: Numeric column without quotes still vulnerable</span>
function getUserProfile(idParam) {
  const sql = 'SELECT id, email, role FROM users WHERE id = ' + idParam;
  console.log('[SQL /user]  ', sql);
  return { status: 200, body: db.prepare(sql).all() };
}

console.log('=== 1. Normal login with wrong password ===');
console.log(JSON.stringify(postLogin('admin@labflow.local', 'hash_wrong')));

console.log('&#92;n=== 2. SQLi auth bypass (comment out password check) ===');
console.log(JSON.stringify(postLogin("admin@labflow.local' --", 'anything')));

console.log('&#92;n=== 3. Normal room search ===');
console.log(JSON.stringify(getRooms('Lab')));

console.log('&#92;n=== 4. UNION-based SQLi dumping users table ===');
const unionPayload = "' UNION SELECT id, email, password_hash FROM users --";
console.log(JSON.stringify(getRooms(unionPayload)));

console.log('&#92;n=== 5. Numeric SQLi with ZERO single quotes ===');
console.log(JSON.stringify(getUserProfile('1 OR 1=1')));

db.close();</code></pre>

<div class="out">=== 1. Normal login with wrong password ===
[SQL /login]  SELECT id, email, role FROM users WHERE email = 'admin@labflow.local' AND password_hash = 'hash_wrong'
{"status":401,"body":{"ok":false,"error":"Invalid credentials"}}

=== 2. SQLi auth bypass (comment out password check) ===
[SQL /login]  SELECT id, email, role FROM users WHERE email = 'admin@labflow.local' --' AND password_hash = 'anything'
{"status":200,"body":{"ok":true,"user":{"id":1,"email":"admin@labflow.local","role":"admin"}}}

=== 3. Normal room search ===
[SQL /rooms]  SELECT id, code, title FROM rooms WHERE title LIKE '%Lab%'
{"status":200,"body":[{"id":1,"code":"B301","title":"Network Security Lab"},{"id":2,"code":"B302","title":"Database Systems Lab"}]}

=== 4. UNION-based SQLi dumping users table ===
[SQL /rooms]  SELECT id, code, title FROM rooms WHERE title LIKE '%' UNION SELECT id, email, password_hash FROM users --%'
{"status":200,"body":[{"id":1,"code":"B301","title":"Network Security Lab"},{"id":1,"code":"admin@labflow.local","title":"hash_admin_9f8e7d"},{"id":2,"code":"B302","title":"Database Systems Lab"},{"id":2,"code":"cuong@labflow.local","title":"hash_student_1a2b"},{"id":3,"code":"C105","title":"Seminar Room"}]}

=== 5. Numeric SQLi with ZERO single quotes ===
[SQL /user]   SELECT id, email, role FROM users WHERE id = 1 OR 1=1
{"status":200,"body":[{"id":1,"email":"admin@labflow.local","role":"admin"},{"id":2,"email":"cuong@labflow.local","role":"student"}]}</div>

<p>Read every printed <code>[SQL ...]</code> line carefully — that is the exact text the database received:</p>
<ul>
  <li><strong>Case 2 (Authentication bypass):</strong> the attacker's <code>'</code> closes the email string, and <code>--</code> starts an SQL line comment (standard in PostgreSQL and SQLite; MySQL requires a trailing space as <code>-- </code>). Everything after <code>--</code> — the entire password check — vanishes. The response flips from <code>401</code> to <code>200</code> with <code>"role":"admin"</code>.</li>
  <li><strong>Case 4 (UNION-based data theft):</strong> the room search endpoint is supposed to touch only the <code>rooms</code> table. By appending <code>UNION SELECT id, email, password_hash FROM users --</code> with the exact same 3-column shape, the attacker merges the entire <code>users</code> table — emails and password hashes included — right into the room search JSON.</li>
  <li><strong>Case 5 (No quotes needed at all):</strong> for numeric columns (<code>WHERE id = 1 OR 1=1</code>), the developer never wrapped the parameter in single quotes. The attacker did not type a single <code>'</code> character and still dumped every user row.</li>
</ul>

<p><strong>Why does <code>UNION SELECT</code> require matching column count and types?</strong> In SQL, <code>UNION</code> stacks rows from two <code>SELECT</code> queries vertically into one combined result set, so both sides must return the <strong>exact same number of columns</strong> with <strong>compatible data types</strong> in each position (otherwise the database throws an error). Because our original query selects 3 columns from <code>rooms</code>, the injected query must also select 3 columns from <code>users</code>:</p>

<table>
  <thead>
    <tr>
      <th>Column position</th>
      <th>Original query (<code>rooms</code>)</th>
      <th>Injected query (<code>users</code>)</th>
      <th>What appears in the JSON response</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Column 1 (integer)</td>
      <td><code>id</code> (<code>1</code>)</td>
      <td><code>id</code> (<code>1</code>)</td>
      <td><code>"id": 1</code></td>
    </tr>
    <tr>
      <td>Column 2 (text)</td>
      <td><code>code</code> (<code>"B301"</code>)</td>
      <td><code>email</code> (<code>"admin@labflow.local"</code>)</td>
      <td><code>"code": "admin@labflow.local"</code></td>
    </tr>
    <tr>
      <td>Column 3 (text)</td>
      <td><code>title</code> (<code>"Network Security Lab"</code>)</td>
      <td><code>password_hash</code> (<code>"hash_admin_9f8e7d"</code>)</td>
      <td><code>"title": "hash_admin_9f8e7d"</code></td>
    </tr>
  </tbody>
</table>

<p>When an attacker cannot see the source code, they discover the column count first in two ways: either by trying <code>' ORDER BY 1 --</code>, <code>' ORDER BY 2 --</code>, <code>' ORDER BY 3 --</code>, <code>' ORDER BY 4 --</code> until the query errors out (an error at 4 means the original query has 3 columns), or by sending <code>' UNION SELECT NULL --</code> and adding more <code>NULL</code> slots (<code>NULL</code> matches any column type) until the database accepts it.</p>

<h3>Fixing it at the root with parameterized queries</h3>
<p>Trying to "clean" user input before concatenating it treats the symptom, not the disease. The real cure is a <strong>parameterized query</strong> (also called a <strong>prepared statement</strong>). When backed by a true engine or wire-protocol prepared statement, it enforces a hard boundary between code and data in two separate phases:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Application</span><span class="lz-v">Passes the SQL skeleton with <strong>placeholders</strong>: <code>?</code> in SQLite/MySQL/JDBC, or <code>$1, $2</code> in PostgreSQL (<code>pg</code>). No user input is inside this string.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Parse &amp; Plan</span><span class="lz-v">The database engine parses the skeleton into a fixed syntax tree (AST) and builds the execution plan. The grammar of the query is now <strong>locked</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Bind Parameters</span><span class="lz-v">The user's raw values are bound into the placeholder slots separately strictly as typed data — the SQL parser <strong>never</strong> reads them again.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Execute</span><span class="lz-v"><code>admin@labflow.local' --</code> is compared literally against stored emails. Because nobody's email contains <code>' --</code>, zero rows match.</span></div>
</div>

<p><em>Implementation nuance worth knowing:</em> not every driver uses a network wire protocol or server-side prepared statements by default. SQLite runs in-process, so <code>db.prepare()</code> separates SQL and values via its in-process C API rather than a network protocol. Meanwhile, some client-server drivers emulate placeholders on the client side by escaping and interpolating values into SQL text before sending — notably <code>mysql2.query()</code> with <code>?</code> in Node.js, and MySQL JDBC when <code>useServerPrepStmts=false</code> (the default). Well-maintained drivers escape safely, so client-side emulation still defends against normal SQLi, yet it does not lock the AST on the database server. Whenever your driver supports it, prefer APIs that genuinely separate SQL from parameters at the engine/protocol level: <code>mysql2.execute()</code>, MySQL JDBC with <code>useServerPrepStmts=true</code>, or PostgreSQL <code>pg</code> with <code>$1, $2</code>.</p>

<p>Let us fix all three endpoints from the first demo using <code>db.prepare(...)</code> with <code>?</code> placeholders (and strict integer validation for the numeric ID), then replay the exact same attacks:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 02-va-tham-so-hoa.mjs and run: node 02-va-tham-so-hoa.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL
  );
  CREATE TABLE rooms (
    id INTEGER PRIMARY KEY,
    code TEXT NOT NULL,
    title TEXT NOT NULL
  );
  INSERT INTO users (email, password_hash, role) VALUES
    ('admin@labflow.local', 'hash_admin_9f8e7d', 'admin'),
    ('cuong@labflow.local', 'hash_student_1a2b', 'student');
  INSERT INTO rooms (code, title) VALUES
    ('B301', 'Network Security Lab'),
    ('B302', 'Database Systems Lab'),
    ('C105', 'Seminar Room');
&#96;);

<span class="tok-comment">// Prepared statements: SQL structure is parsed BEFORE user values arrive</span>
const loginStmt = db.prepare(
  'SELECT id, email, role FROM users WHERE email = ? AND password_hash = ?'
);
const searchRoomsStmt = db.prepare(
  'SELECT id, code, title FROM rooms WHERE title LIKE ?'
);
const findUserByIdStmt = db.prepare(
  'SELECT id, email, role FROM users WHERE id = ?'
);

function postLogin(email, passwordHash) {
  const user = loginStmt.get(String(email ?? ''), String(passwordHash ?? ''));
  return user
    ? { status: 200, body: { ok: true, user } }
    : { status: 401, body: { ok: false, error: 'Invalid credentials' } };
}

function getRooms(q) {
  return { status: 200, body: searchRoomsStmt.all('%' + String(q ?? '') + '%') };
}

function getUserProfile(idParam) {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id &lt;= 0) {
    return { status: 400, body: { ok: false, error: 'Invalid user id' } };
  }
  return { status: 200, body: findUserByIdStmt.all(id) };
}

console.log('=== 1. Valid student login still works ===');
console.log(JSON.stringify(postLogin('cuong@labflow.local', 'hash_student_1a2b')));

console.log('&#92;n=== 2. Same auth bypass payload is now blocked ===');
console.log(JSON.stringify(postLogin("admin@labflow.local' --", 'anything')));

console.log('&#92;n=== 3. Normal room search still works ===');
console.log(JSON.stringify(getRooms('Lab')));

console.log('&#92;n=== 4. Same UNION payload returns zero rows ===');
const unionPayload = "' UNION SELECT id, email, password_hash FROM users --";
console.log(JSON.stringify(getRooms(unionPayload)));

console.log('&#92;n=== 5. Same numeric payload is rejected with 400 ===');
console.log(JSON.stringify(getUserProfile('1 OR 1=1')));

db.close();</code></pre>

<div class="out">=== 1. Valid student login still works ===
{"status":200,"body":{"ok":true,"user":{"id":2,"email":"cuong@labflow.local","role":"student"}}}

=== 2. Same auth bypass payload is now blocked ===
{"status":401,"body":{"ok":false,"error":"Invalid credentials"}}

=== 3. Normal room search still works ===
{"status":200,"body":[{"id":1,"code":"B301","title":"Network Security Lab"},{"id":2,"code":"B302","title":"Database Systems Lab"}]}

=== 4. Same UNION payload returns zero rows ===
{"status":200,"body":[]}

=== 5. Same numeric payload is rejected with 400 ===
{"status":400,"body":{"ok":false,"error":"Invalid user id"}}</div>

<p>Every legitimate feature works identically, and every attack payload is completely defanged. Notice one subtle detail in <code>LIKE ?</code>: passing <code>'%' + q + '%'</code> as a bound parameter stops SQL injection completely, because no quote can escape the string. However, if the user types <code>%</code> or <code>_</code>, those are still <code>LIKE</code> wildcards, which could match every row and cause slow queries. When you need literal substring matching, escape <code>%</code> and <code>_</code> in your application code and add an <code>ESCAPE</code> clause (for example, <code>LIKE ? ESCAPE '&#92;'</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "What if I just strip single quotes or block words like SELECT and OR with a regex?"</strong> Blacklist filtering always loses. First, numeric injection (<code>1 OR 1=1</code>) uses zero single quotes. Second, naive keyword stripping like <code>input.replace(/SELECT/gi, '')</code> is bypassed by nesting (<code>SELSELECTECT</code> turns back into <code>SELECT</code> after one pass), mixed encodings, or SQL comments replacing spaces (<code>UNION/**/SELECT</code> slips past filters that block whitespace between keywords). Third, blacklists break legitimate users — someone named <code>O'Brien</code> cannot register, and a search for <em>"Order confirmation"</em> gets mangled because it contains <code>OR</code>. Never rely on regex blacklists; always separate code and data with parameterized queries.</p></div>

<h3>Where placeholders stop working: the ORDER BY trap and blind SQLi</h3>
<p>What if your product manager asks for clickable table headers so students can sort rooms by <code>code</code> or <code>title</code> (<code>GET /rooms?sort=title</code>)? A conscientious developer tries <code>SELECT code, title FROM rooms ORDER BY ?</code> — and discovers it does <strong>not sort at all</strong>.</p>
<p>Why? Because placeholders (<code>?</code> or <code>$1</code>) can only stand in for <strong>data values</strong> (strings, numbers, dates). They can <strong>never</strong> stand in for SQL <strong>identifiers</strong> (table names, column names) or SQL keywords (<code>ASC</code>, <code>DESC</code>). When you pass <code>'title'</code> to <code>ORDER BY ?</code>, the database interprets it as sorting every row by the constant literal string <code>'title'</code> — a tie for every row, so the order never changes. Note that this "unchanged order" output is specific to SQLite with a text parameter — other databases such as PostgreSQL may throw an error or behave differently depending on the parameter type. What is guaranteed across <strong>every</strong> SQL database is that a placeholder can never substitute for a column name, so you must use an allowlist.</p>
<p>Here is where bugs creep back in: the developer shrugs, falls back to <code>'ORDER BY ' + sort</code>, and thinks <em>"it is only a sort column, nobody can run UNION here."</em> Watch what happens in Demo 3: an attacker supplies a <code>CASE WHEN</code> expression that flips the sort order depending on whether the first character of a secret API key in another table equals <code>'s'</code>. Even though the API never returns the <code>secrets</code> table, the attacker reads the secret one character at a time just by watching whether room <code>A201</code> or <code>C105</code> comes first. That technique is called <strong>boolean-based blind SQL injection</strong>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 03-bay-order-by.mjs and run: node 03-bay-order-by.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE rooms (id INTEGER PRIMARY KEY, code TEXT, title TEXT);
  CREATE TABLE secrets (name TEXT PRIMARY KEY, api_key TEXT);
  INSERT INTO rooms (code, title) VALUES
    ('C105', 'Alpha Seminar'),
    ('B302', 'Database Lab'),
    ('A201', 'Security Lab');
  INSERT INTO secrets (name, api_key) VALUES ('payment', 'sk_live_987654');
&#96;);

<span class="tok-comment">// 1. Why ORDER BY ? does NOT sort by column name</span>
const brokenOrderStmt = db.prepare('SELECT code, title FROM rooms ORDER BY ?');
console.log('=== 1. ORDER BY ? treats column name as a literal string ===');
console.log('sort="code" :', brokenOrderStmt.all('code').map((r) =&gt; r.code).join(', '));
console.log('sort="title":', brokenOrderStmt.all('title').map((r) =&gt; r.code).join(', '));

<span class="tok-comment">// 2. Falling back to string concatenation re-opens Blind SQLi</span>
function listRoomsUnsafe(sortExpr) {
  const sql = 'SELECT code, title FROM rooms ORDER BY ' + sortExpr;
  return db.prepare(sql).all().map((r) =&gt; r.code).join(', ');
}
console.log('&#92;n=== 2. Concatenating ORDER BY leaks secrets via sort order ===');
const probeTrue =
  "CASE WHEN (SELECT substr(api_key,1,1) FROM secrets WHERE name='payment')='s' THEN code ELSE title END";
const probeFalse =
  "CASE WHEN (SELECT substr(api_key,1,1) FROM secrets WHERE name='payment')='x' THEN code ELSE title END";
console.log("Guess first char = 's' (true) -&gt;", listRoomsUnsafe(probeTrue));
console.log("Guess first char = 'x' (false)-&gt;", listRoomsUnsafe(probeFalse));

<span class="tok-comment">// 3. Correct fix: static Map allowlist mapping to hardcoded SQL clauses</span>
const ALLOWED_ORDER = new Map([
  ['code', 'code ASC'],
  ['code_desc', 'code DESC'],
  ['title', 'title ASC'],
  ['title_desc', 'title DESC'],
]);

function listRoomsSafe(sortKey = 'code') {
  const orderClause = ALLOWED_ORDER.get(sortKey);
  if (!orderClause) {
    throw new Error('Invalid sort parameter: ' + sortKey);
  }
  return db.prepare('SELECT code, title FROM rooms ORDER BY ' + orderClause).all();
}

console.log('&#92;n=== 3. Allowlist sorts safely and rejects payloads ===');
console.log('sort="code" :', listRoomsSafe('code').map((r) =&gt; r.code).join(', '));
console.log('sort="title":', listRoomsSafe('title').map((r) =&gt; r.code).join(', '));
try {
  listRoomsSafe(probeTrue);
} catch (err) {
  console.log('Blocked payload:', err.message);
}

db.close();</code></pre>

<div class="out">=== 1. ORDER BY ? treats column name as a literal string ===
sort="code" : C105, B302, A201
sort="title": C105, B302, A201

=== 2. Concatenating ORDER BY leaks secrets via sort order ===
Guess first char = 's' (true) -&gt; A201, B302, C105
Guess first char = 'x' (false)-&gt; C105, B302, A201

=== 3. Allowlist sorts safely and rejects payloads ===
sort="code" : A201, B302, C105
sort="title": C105, B302, A201
Blocked payload: Invalid sort parameter: CASE WHEN (SELECT substr(api_key,1,1) FROM secrets WHERE name='payment')='s' THEN code ELSE title END</div>

<p>How can flipping room order leak a secret that is never printed? Trace the three steps behind Demo 3's output:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Guess 's' -&gt; sorted by code</span><span class="lz-d"><code>substr(api_key,1,1)='s'</code> is <strong>true</strong>, so <code>CASE WHEN</code> evaluates to <code>ORDER BY code</code> and returns <code>A201, B302, C105</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Guess 'x' -&gt; sorted by title</span><span class="lz-d"><code>substr(api_key,1,1)='x'</code> is <strong>false</strong>, so <code>CASE WHEN</code> falls into <code>ELSE title</code> (<code>Alpha Seminar</code> first) and returns <code>C105, B302, A201</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Loop positions &amp; characters -&gt; full key</span><span class="lz-d">The attacker chooses the exact index inside <code>substr(api_key, pos, 1)</code> — starting at <code>pos = 1</code>, trying characters until <code>A201</code> jumps to the top, then incrementing to <code>pos = 2, 3…</code>. Notice the API never prints <code>api_key</code> — the attacker <strong>infers</strong> every character purely from observable behaviour (row order).</span></div>
</div>

<p>Here is what three concrete loop iterations look like against <code>api_key = 'sk_live_987654'</code> — the attacker always knows which character slot is being probed because they set the index in <code>substr(api_key, pos, 1)</code> themselves:</p>

<table>
  <thead>
    <tr>
      <th>Probe sent in <code>ORDER BY</code></th>
      <th>Returned room order</th>
      <th>What the attacker concludes</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>substr(api_key, 1, 1) = 's'</code></td>
      <td><code>A201, B302, C105</code> (<code>A201</code> first)</td>
      <td>Condition is <strong>true</strong> -&gt; character #1 is <code>'s'</code>; lock it in and move to position 2.</td>
    </tr>
    <tr>
      <td><code>substr(api_key, 1, 1) = 'x'</code></td>
      <td><code>C105, B302, A201</code> (<code>C105</code> first)</td>
      <td>Condition is <strong>false</strong> -&gt; character #1 is not <code>'x'</code>; try the next character at position 1.</td>
    </tr>
    <tr>
      <td><code>substr(api_key, 2, 1) = 'k'</code></td>
      <td><code>A201, B302, C105</code> (<code>A201</code> first)</td>
      <td>Condition is <strong>true</strong> -&gt; character #2 is <code>'k'</code> (prefix is now <code>sk…</code>); move to position 3.</td>
    </tr>
  </tbody>
</table>

<p>Nobody runs this loop by hand: tools like <strong>sqlmap</strong> (or a short script using binary search over character codes) automate these requests in seconds, which is why "merely flipping row order" is still enough to dump an entire secret key.</p>

<p>The fix for dynamic column names, table names, or sort directions is always a <strong>static allowlist</strong>: map the untrusted input key onto a hardcoded SQL fragment that lives exclusively in your source code. Notice that in <code>listRoomsSafe</code>, the user's string <code>sortKey</code> never enters the SQL statement — only the hardcoded dictionary value (<code>'code ASC'</code> or <code>'title ASC'</code>) does. Using a <code>Map</code> instead of a plain object also guarantees that prototype keys like <code>toString</code> or <code>__proto__</code> can never match.</p>

<p>Before moving to real-world frameworks, here is the complete map of SQL injection families you will hear about in bug reports and interviews:</p>

<table>
  <thead>
    <tr>
      <th>SQLi type</th>
      <th>How the attacker observes results</th>
      <th>Example</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>In-band: Error-based</strong></td>
      <td>App returns raw database error messages containing extracted values.</td>
      <td>In PostgreSQL, injecting <code>CAST((SELECT password_hash FROM users LIMIT 1) AS INTEGER)</code> forces an error like <code>invalid input syntax for type integer: "hash_admin_9f8e7d"</code> (SQLite casts strings silently to <code>0</code>, so error-based extraction shows up mainly on strict engines like PostgreSQL, MySQL, or SQL Server).</td>
    </tr>
    <tr>
      <td><strong>In-band: UNION-based</strong></td>
      <td>Appends a <code>UNION SELECT</code> whose rows appear directly in the normal HTTP response.</td>
      <td>Demo 1 Case 4: dumping <code>users</code> inside the <code>/rooms</code> search results after matching the 3-column shape.</td>
    </tr>
    <tr>
      <td><strong>Blind: Boolean-based</strong></td>
      <td>No data is printed; attacker infers true/false from page layout, status code, or row order.</td>
      <td>Demo 3: changing <code>ORDER BY</code> output order based on each character of <code>api_key</code>.</td>
    </tr>
    <tr>
      <td><strong>Blind: Time-based</strong></td>
      <td>Response looks identical either way; attacker injects a delay (e.g. <code>pg_sleep(5)</code>) when a condition is true and times the response.</td>
      <td>Checking if the first character of a token is <code>'a'</code> by making Postgres sleep 5 seconds on a match.</td>
    </tr>
    <tr>
      <td><strong>Out-of-band (OOB)</strong></td>
      <td>Neither response content nor timing is reliable; the database is tricked into making an external DNS or HTTP request carrying the queried value to an attacker-controlled domain.</td>
      <td>Triggering a DNS lookup whose subdomain holds extracted text (for example via SQL Server <code>xp_dirtree</code> or Oracle network packages) when outbound DB network access is not blocked.</td>
    </tr>
    <tr>
      <td><strong>Second-order SQLi</strong></td>
      <td>Payload is saved safely with a parameterized <code>INSERT</code> first, then read back later by another feature that concatenates it into a second query.</td>
      <td>User sets display name to <code>admin' --</code> (saved safely), and a nightly report job builds <code>WHERE author = '&#36;{row.name}'</code>.</td>
    </tr>
    <tr>
      <td><strong>Stacked queries (Multi-statement SQLi)</strong></td>
      <td>Uses a semicolon (<code>;</code>) to end the original statement and execute a second SQL command in the same call when the database engine/driver permits multiple statements.</td>
      <td>Classic "Bobby Tables" payload <code>'; DROP TABLE users; --</code> (or <code>code; DROP TABLE rooms --</code> tested in Demo 4). <code>node:sqlite</code>'s <code>prepare()</code> only accepts a single statement, so Demos 1–3 cannot reproduce it; revoking <code>DROP</code>/<code>ALTER</code> privileges also contains the damage.</td>
    </tr>
  </tbody>
</table>

<h3>Safe Prisma raw queries in Node.js and TypeScript</h3>
<p>In a modern Node.js + TypeScript + PostgreSQL stack using <a href="/courses/prisma-orm">Prisma ORM</a> (see also <a href="/courses/postgresql">PostgreSQL</a>), standard Prisma Client methods such as <code>prisma.user.findUnique</code>, <code>findMany</code>, and <code>update</code> automatically generate parameterized queries under the hood. That protects nearly all routine CRUD code automatically.</p>
<p>Danger returns the moment you drop down to raw SQL for complex analytics, PostgreSQL window functions, or full-text search. Prisma gives you two raw query APIs whose names look deceptively similar — and behave completely differently:</p>
<ul>
  <li><strong><code>prisma.$queryRaw&#96;...&#96;</code> (SAFE):</strong> uses a JavaScript <em>tagged template literal</em>. Unlike a normal template string, JavaScript does <strong>not</strong> glue the text together first; it invokes the tag function with the static text array and each interpolated value as separate arguments, so Prisma turns every <code>&#36;{value}</code> into a PostgreSQL parameter (<code>$1</code>, <code>$2</code>, …).</li>
  <li><strong><code>prisma.$queryRawUnsafe(sql, ...values)</code> (DANGEROUS when concatenated):</strong> receives a plain string. If you interpolate variables inside <code>sql</code> before calling it, you have reintroduced classic SQL injection. Passing a <strong>constant</strong> SQL string with placeholders (e.g. <code>prisma.$queryRawUnsafe('SELECT ... WHERE email = $1', email)</code>) is still parameterized and safe, but <code>$queryRaw</code> tagged templates are strongly preferred so concatenation cannot happen by mistake.</li>
  <li><strong><code>Prisma.sql</code>, <code>Prisma.join</code>, and <code>Prisma.raw</code>:</strong> use <code>Prisma.join(ids)</code> for dynamic <code>IN (...)</code> lists so every element is still parameterized. Use <code>Prisma.raw(orderClause)</code> <strong>only</strong> for hardcoded strings chosen from a static allowlist (like <code>ORDER BY</code>).</li>
</ul>

<p>If you have not seen JavaScript tagged templates before, compare how JavaScript evaluates a plain template literal versus a tagged one:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Plain template literal: JavaScript concatenates into ONE string immediately</span>
const plain = &#96;a&#36;{1}b&#96;;      <span class="tok-comment">// -&gt; "a1b" (static text and value are already merged)</span>

<span class="tok-comment">// Tagged template literal: JavaScript passes static parts and values SEPARATELY</span>
tag&#96;a&#36;{1}b&#96;;                 <span class="tok-comment">// calls: tag(['a', 'b'], 1)</span></code></pre>

<p>That is why <code>prisma.$queryRaw&#96;SELECT ... WHERE email = &#36;{email}&#96;</code> is safe: Prisma receives <code>['SELECT ... WHERE email = ', '']</code> separately from <code>email</code>, builds <code>SELECT ... WHERE email = $1</code>, and sends <code>email</code> purely as parameter <code>$1</code>. With a plain string passed into <code>$queryRawUnsafe</code>, JavaScript already merged everything before Prisma ever saw it.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Prisma snippet (not executed here; follows the exact mechanics of Demos 2 and 3)</span>
import { Prisma, PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

<span class="tok-comment">// DANGEROUS: string already concatenated before reaching Prisma</span>
async function findUserVulnerable(email) {
  return prisma.$queryRawUnsafe(
    &#96;SELECT id, email, role FROM users WHERE email = '&#36;{email}'&#96;
  );
}

<span class="tok-comment">// SAFE #1: Tagged template literal -&gt; Prisma binds email as $1</span>
async function findUserSafe(email) {
  return prisma.$queryRaw&#96;
    SELECT id, email, role
    FROM users
    WHERE email = &#36;{email}
  &#96;;
}

<span class="tok-comment">// SAFE #2: Dynamic IN (...) list + allowlisted ORDER BY</span>
const ALLOWED_SORT = new Map([
  ['code', Prisma.raw('code ASC')],
  ['title', Prisma.raw('title ASC')],
]);

async function listRoomsByIdsSafe(ids, sortKey = 'code') {
  const orderBy = ALLOWED_SORT.get(sortKey);
  if (!orderBy) throw new Error('Invalid sort parameter');
  if (ids.length === 0) return [];

  return prisma.$queryRaw(Prisma.sql&#96;
    SELECT id, code, title
    FROM rooms
    WHERE id IN (&#36;{Prisma.join(ids)})
    ORDER BY &#36;{orderBy}
  &#96;);
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — concatenating into <code>$queryRawUnsafe()</code> or misusing <code>Prisma.raw()</code>.</strong> Two bugs show up constantly in TypeScript code reviews. First, compare these two lines: <code>prisma.$queryRaw&#96;SELECT id, email FROM users WHERE email = &#36;{email}&#96;</code> is <strong>safe</strong> (Prisma receives the template parts and <code>email</code> separately, binding <code>$1</code>), whereas <code>const sql = &#96;SELECT id, email FROM users WHERE email = '&#36;{email}'&#96;; prisma.$queryRawUnsafe(sql);</code> is <strong>vulnerable</strong> because JavaScript already concatenated <code>email</code> into <code>sql</code> before Prisma ever saw it. Note that <code>prisma.$queryRawUnsafe(sql, ...values)</code> <em>is</em> safe when <code>sql</code> is a hardcoded constant using placeholders like <code>$1</code> (e.g. <code>prisma.$queryRawUnsafe('SELECT id, email FROM users WHERE email = $1', email)</code>) — the flaw is interpolating untrusted variables into <code>sql</code>. Second: passing user input into <code>Prisma.raw(req.query.sort)</code> because TypeScript complained that <code>ORDER BY &#36;{sort}</code> did not work. <code>Prisma.raw()</code> disables parameterization completely — treat any call to <code>Prisma.raw()</code> or any concatenated <code>$queryRawUnsafe()</code> SQL string as a critical security defect.</p></div>

<h3>On the Spring Boot / Java side: PreparedStatement, JdbcTemplate and JPA</h3>
<p>If you also write Java backends with <a href="/courses/spring-boot">Spring Boot</a>, the exact same rule applies — only the API names change. Raw JDBC <code>Statement</code> with <code>+</code> concatenation is vulnerable, and so is concatenating strings inside <code>EntityManager.createNativeQuery(...)</code>, dynamic JPQL (<code>entityManager.createQuery("... '" + x + "'")</code>), or passing untrusted text into <code>JpaSort.unsafe(...)</code>. By contrast, <code>PreparedStatement</code>, <code>JdbcTemplate</code> with <code>?</code>, <code>setParameter(...)</code> on native/JPQL queries, and Spring Data JPA <code>@Query</code> (including <code>nativeQuery = true</code>) with named parameters (<code>:email</code>) are parameterized safely. Note that Spring Data JPA's <code>Sort.by(userInput)</code> still needs an allowlist so callers cannot probe internal entity fields (such as <code>passwordHash</code>) or trigger errors.</p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot / Java snippet (not executed here; same principles as Demos 2 and 3)</span>

<span class="tok-comment">// DANGEROUS #1: concatenating input into JdbcTemplate</span>
String badSql = "SELECT id, email, role FROM users WHERE email = '" + email + "'";
List&lt;UserDto&gt; badResult = jdbcTemplate.query(badSql, userRowMapper);

<span class="tok-comment">// DANGEROUS #2: concatenating into EntityManager.createNativeQuery / JPQL or JpaSort.unsafe</span>
List&lt;?&gt; badNative = entityManager
    .createNativeQuery("SELECT id, email, role FROM users WHERE email = '" + email + "'")
    .getResultList();
Sort badSort = JpaSort.unsafe(userInput); <span class="tok-comment">// NEVER pass user input to JpaSort.unsafe()</span>

<span class="tok-comment">// SAFE #1: JdbcTemplate uses PreparedStatement under the hood</span>
String safeSql = "SELECT id, email, role FROM users WHERE email = ?";
List&lt;UserDto&gt; safeResult = jdbcTemplate.query(safeSql, userRowMapper, email);

<span class="tok-comment">// SAFE #2: EntityManager.createNativeQuery with setParameter()</span>
List&lt;?&gt; safeNative = entityManager
    .createNativeQuery("SELECT id, email, role FROM users WHERE email = :email")
    .setParameter("email", email)
    .getResultList();

<span class="tok-comment">// SAFE #3: Spring Data JPA @Query (JPQL or nativeQuery = true) with named parameter</span>
@Query(value = "SELECT id, email, role FROM users WHERE email = :email", nativeQuery = true)
Optional&lt;UserProjection&gt; findByEmailNativeSafe(@Param("email") String email);

<span class="tok-comment">// SAFE #4: Allowlist dynamic sort field before calling Sort.by(...)</span>
private static final Set&lt;String&gt; ALLOWED_SORT_FIELDS = Set.of("code", "title");

public Sort buildSafeSort(String sortField) {
    if (!ALLOWED_SORT_FIELDS.contains(sortField)) {
        throw new IllegalArgumentException("Invalid sort field");
    }
    return Sort.by(Sort.Direction.ASC, sortField);
}</code></pre>

<h3>The attacker's view: detection, real-world incidents and a student project lesson</h3>
<h4>How to detect SQL injection during testing (lab only)</h4>
<p>Before fixing or auditing an application, security engineers and QA testers look for telltale signals that user input is reaching an SQL parser. <strong>Strict rule: only run these probes against your own local lab or targets with explicit written authorisation — never against third-party sites.</strong></p>
<ul>
  <li><strong>Single-quote syntax probe (<code>'</code>):</strong> type a lone <code>'</code> into a search box, URL query param, or JSON field. If the server crashes with <code>HTTP 500</code> or leaks an SQL syntax error, your quote likely broke an unparameterized string literal.</li>
  <li><strong>Boolean differential probes (<code>' OR '1'='1' --</code> vs. <code>' AND 1=2 --</code>):</strong> compare the normal response against an always-true payload (returns extra rows or bypasses a filter) and an always-false payload (returns empty or fewer rows). A consistent difference confirms injection even when no error message is shown.</li>
  <li><strong>Time-delay probe:</strong> for blind endpoints whose output never changes, send a conditional delay such as <code>pg_sleep(5)</code> (PostgreSQL) or <code>SLEEP(5)</code> (MySQL) and measure response time. A repeatable 5-second jump reveals time-based blind SQLi.</li>
  <li><strong>Standard testing tools:</strong> in authorised pentests, professionals use <strong>Burp Suite</strong> (Repeater) to edit and replay raw HTTP requests parameter by parameter, and <strong>sqlmap</strong> to automate systematic verification once an authorised scope is confirmed.</li>
</ul>

<p>Students often assume SQL injection is an outdated bug from the 2000s that modern stacks eliminated. Real incident logs say otherwise:</p>
<ul>
  <li><strong>MOVEit Transfer (2023 — CVE-2023-34362):</strong> in May 2023, the <strong>Clop</strong> ransomware group exploited a zero-day SQL injection vulnerability in Progress Software's MOVEit Transfer web application (documented in NVD and CISA advisories). Through that single SQLi flaw, attackers gained unauthorised database access, deployed web shells, and exfiltrated sensitive files from organisations, government agencies, and enterprises worldwide. <strong>How teams defend against third-party zero-days like this:</strong> apply vendor security patches rapidly as soon as advisories drop, shrink the attack surface by never exposing admin or management ports directly to the public Internet, and monitor web directories and logs for unexpected web shells or anomalous requests.</li>
  <li><strong>What if the database user is a superuser?</strong> If your Node.js app connects to PostgreSQL as the <code>postgres</code> superuser instead of a least-privilege application role, SQL injection escalates far beyond reading tables: depending on permissions and extensions, an attacker may modify schema, read server files, or even execute commands on the database host. You will learn how to lock down DB roles and validate input layers in <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Lesson 1.4</a>.</li>
</ul>

<div class="note-ct"><strong>Lesson from a real student project (structural analogy) and a typical capstone SQLi scenario:</strong> by way of analogy with a real vulnerability in a student web application (a file-upload bug logged on 14/11/2026 — discovered while authoring a course and reproduced in a local lab, with no evidence of exploitation in production), the main upload route already had a strict file-type guard, yet two newer presigned-URL endpoints bypassed that shared guard and trusted the client's <code>ContentType</code>. Now picture the exact same failure pattern with SQL injection in a typical student capstone like <strong>LabFlow</strong>: every student-facing route safely uses Prisma Client, but the night before the final demo a teammate rushes an admin report route (<code>GET /admin/reports?keyword=...&amp;sort=...</code>) with raw SQL that concatenates <code>LIKE '%...%'</code> and <code>ORDER BY</code> directly from query parameters. One unguarded admin reporting route bypasses every safe endpoint around it and exposes the whole database — security depends on <strong>every</strong> code path, not just the happy path.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Default CRUD -&gt; ORM query builder or PreparedStatement</div><div class="lz-nsub">Use Prisma methods (<code>findUnique</code>, <code>findMany</code>), Spring Data JPA, or <code>pg</code>/<code>node:sqlite</code> placeholders (<code>$1</code> / <code>?</code>) by default.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Complex SQL -&gt; Tagged raw query only</div><div class="lz-nsub">Use <code>prisma.$queryRaw&#96;...&#96;</code>, <code>Prisma.sql</code>, and <code>Prisma.join</code>. Ban string concatenation in <code>$queryRawUnsafe</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dynamic identifiers -&gt; Static allowlist</div><div class="lz-nsub">Map <code>ORDER BY</code> columns, directions, or table choices through a hardcoded <code>Map</code> or <code>Set</code> — never interpolate user text.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Blast-radius containment -&gt; Least privilege &amp; validation</div><div class="lz-nsub">Validate input types early and run the app with a minimal-privilege DB account (see <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Lesson 1.4</a>).</div></div></div>
</div>

<p><strong>Related topics in this chapter:</strong> SQL is not the only query language attackers inject into. In <a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Lesson 1.2</a>, you will see how MongoDB and ORMs suffer from NoSQL/operator injection even with zero SQL; in <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3</a>, how user input breaks into OS shell commands and file paths; and in <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Lesson 1.4</a>, how defence in depth wraps validation, encoding, and least-privilege database users around your whole backend.</p>

<h3>Automated regression tests so SQLi never comes back</h3>
<p>Fixing a bug once is not enough — two months later, someone refactoring the search filter can accidentally reintroduce string concatenation. Add fast security regression tests directly to your test suite using Node's built-in <code>node:test</code> runner (see the <a href="/courses/testing">Testing</a> course for deeper patterns):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 04-test-hoi-quy.mjs and run: node --test 04-test-hoi-quy.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

function createRoomRepo() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, password_hash TEXT, role TEXT);
    CREATE TABLE rooms (id INTEGER PRIMARY KEY, code TEXT, title TEXT);
    INSERT INTO users (email, password_hash, role) VALUES
      ('admin@labflow.local', 'hash_admin_9f8e7d', 'admin');
    INSERT INTO rooms (code, title) VALUES
      ('B301', 'Network Security Lab'),
      ('C105', 'Alpha Seminar');
  &#96;);

  const loginStmt = db.prepare(
    'SELECT id, email, role FROM users WHERE email = ? AND password_hash = ?'
  );
  const searchStmt = db.prepare('SELECT id, code, title FROM rooms WHERE title LIKE ?');
  const ALLOWED_SORT = new Map([
    ['code', 'code ASC'],
    ['title', 'title ASC'],
  ]);

  return {
    login(email, password) {
      return loginStmt.get(String(email ?? ''), String(password ?? '')) ?? null;
    },
    search(q) {
      return searchStmt.all('%' + String(q ?? '') + '%');
    },
    listSorted(sortKey = 'code') {
      const clause = ALLOWED_SORT.get(sortKey);
      if (!clause) throw new Error('INVALID_SORT');
      return db.prepare('SELECT code, title FROM rooms ORDER BY ' + clause).all();
    },
    close() {
      db.close();
    },
  };
}

test('blocks SQLi auth bypass payloads on login', () =&gt; {
  const repo = createRoomRepo();
  const payloads = [
    "admin@labflow.local' --",
    "' OR '1'='1' --",
    "admin@labflow.local' OR 1=1 --",
  ];
  for (const email of payloads) {
    assert.equal(repo.login(email, 'wrong'), null);
  }
  repo.close();
});

test('blocks UNION SQLi on room search and keeps normal search working', () =&gt; {
  const repo = createRoomRepo();
  assert.equal(repo.search('Lab').length, 1);
  assert.deepEqual(
    repo.search("' UNION SELECT id, email, password_hash FROM users --"),
    []
  );
  repo.close();
});

test('rejects non-allowlisted ORDER BY expressions', () =&gt; {
  const repo = createRoomRepo();
  assert.equal(repo.listSorted('title')[0].code, 'C105');
  assert.throws(() =&gt; repo.listSorted('code; DROP TABLE rooms --'), /INVALID_SORT/);
  assert.throws(() =&gt; repo.listSorted('toString'), /INVALID_SORT/);
  repo.close();
});</code></pre>

<div class="out">✔ blocks SQLi auth bypass payloads on login (0.779042ms)
✔ blocks UNION SQLi on room search and keeps normal search working (0.432125ms)
✔ rejects non-allowlisted ORDER BY expressions (0.326334ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.95775</div>

<h3>How teams handle this at work</h3>
<ul>
  <li><strong>Zero-tolerance PR review rule:</strong> reviewers search pull requests for <code>$queryRawUnsafe</code>, <code>Prisma.raw</code>, <code>createNativeQuery</code>, <code>JpaSort.unsafe</code>, or string concatenation inside SQL calls. Even an "internal admin report" is rejected if it interpolates input — internal tools routinely become external attack paths.</li>
  <li><strong>Automated static analysis (SAST) in CI:</strong> teams run Semgrep or CodeQL on every pull request to catch unparameterized SQL before human review (you will configure and run these scanners in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>).</li>
  <li><strong>Hide raw database errors from clients:</strong> returning PostgreSQL errors like <code>syntax error at or near ...</code> hands attackers free feedback about table names and SQL dialect. Log full details server-side and return a generic error message to the client (see <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>).</li>
  <li><strong>Edge cases where a single placeholder is not enough:</strong>
    <strong><code>LIMIT</code>/<code>OFFSET</code></strong> — coerce and verify with <code>Number.isInteger()</code>, rejecting negative numbers and capping the upper bound (e.g. max 100 rows) so callers cannot inject syntax or trigger full-table dumps;
    <strong>dynamic <code>IN (...)</code> lists</strong> — never interpolate an array via <code>IN (&#36;{ids.join(',')})</code> with raw drivers; instead generate a matching placeholder sequence (<code>?, ?, ?</code>) with bound values, use <code>Prisma.join(ids)</code> in Prisma, or pass an array parameter with <code>WHERE id = ANY($1)</code> in PostgreSQL (<code>pg</code>);
    <strong><code>LIKE</code> wildcards</strong> — binding <code>'%' + q + '%'</code> prevents SQLi, but raw <code>%</code> and <code>_</code> still act as wildcards, so escape them with an <code>ESCAPE</code> clause when literal matching is required.</li>
  <li><strong>Least-privilege DB credentials &amp; read-only reporting roles:</strong> the main app connects with a dedicated DB role restricted to the tables and verbs it needs (never superuser, with <code>DROP</code>/<code>ALTER</code> revoked). Reporting and analytics services use a separate <strong>read-only</strong> DB account (<code>SELECT</code> only, ideally against a read replica) so even a flaw in a reporting query cannot modify or erase production data.</li>
</ul>

<h4>Solid fixes vs. incomplete workarounds (frequent interview traps)</h4>
<table>
  <thead>
    <tr>
      <th>Approach</th>
      <th>Verdict</th>
      <th>Why it works — or where it fails</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Parameterized queries</strong> (<code>?</code>, <code>$1</code>, <code>PreparedStatement</code>, <code>prisma.$queryRaw&#96;...&#96;</code>)</td>
      <td><strong>Primary fix</strong></td>
      <td>Separates SQL syntax from bound values at the engine/protocol level; safe for quotes, special characters, and numeric values alike.</td>
    </tr>
    <tr>
      <td><strong>Static allowlist + strict numeric casting</strong> (<code>Map</code>/<code>Set</code>, <code>Number.isInteger</code>)</td>
      <td><strong>Primary fix (identifiers &amp; numbers)</strong></td>
      <td>Required for dynamic table/column names and <code>ASC</code>/<code>DESC</code> where placeholders cannot be used; strict integer parsing rejects garbage early on numeric columns.</td>
    </tr>
    <tr>
      <td><strong>Manual escaping</strong> (<code>replace("'", "''")</code>, <code>mysql_real_escape_string</code>)</td>
      <td><strong>Not enough</strong></td>
      <td>Fragile stopgap: fails completely on unquoted numeric columns (<code>WHERE id = 1 OR 1=1</code>), breaks on character-encoding mismatches, and relies on never forgetting a single call site.</td>
    </tr>
    <tr>
      <td><strong>Stored procedures</strong></td>
      <td><strong>Only safe if parameterized inside</strong></td>
      <td>Calling a stored procedure is not magic: if the procedure builds dynamic SQL inside using string concatenation with <code>EXEC(@sql)</code> or PostgreSQL <code>format()</code> without safe quoting/placeholders, it is still vulnerable to SQLi.</td>
    </tr>
    <tr>
      <td><strong>WAF (Web Application Firewall)</strong></td>
      <td><strong>Secondary layer only</strong></td>
      <td>Helpful defence in depth to slow noisy scanners and buy time during an incident, but attackers bypass WAF rules using encodings or comment tokens (<code>UNION/**/SELECT</code>). Never skip fixing the code.</td>
    </tr>
  </tbody>
</table>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Why do parameterized queries stop SQL injection when escaping quotes or regex filters fail?"</strong><br>
  <em>Short answer:</em> a parameterized query separates SQL parsing from data binding at the database engine or protocol level. The query structure is compiled first, then user values are bound strictly as typed data that can never be parsed as SQL syntax — so even numeric payloads with zero quotes (<code>1 OR 1=1</code>) cannot alter the query, and legitimate inputs like <code>O'Brien</code> still work cleanly.</li>
  <li><strong>"If our project uses Prisma or JPA/Hibernate, are we 100% immune to SQL injection?"</strong><br>
  <em>Short answer:</em> no. ORM query builders parameterize standard operations, but developers still introduce SQL injection through raw SQL escape hatches (<code>$queryRawUnsafe</code>, <code>Prisma.raw(userInput)</code>, concatenated JPQL/<code>createNativeQuery</code>, <code>JpaSort.unsafe</code>) or unvalidated dynamic sorting/filtering identifiers.</li>
  <li><strong>"How do you safely handle a dynamic <code>ORDER BY</code> column chosen by the user?"</strong><br>
  <em>Short answer:</em> placeholders (<code>?</code> / <code>$1</code>) cannot represent column names or <code>ASC</code>/<code>DESC</code>. Map the incoming sort key against a strict static allowlist (a hardcoded <code>Map</code> or <code>Set</code>) and reject anything outside that list with HTTP <code>400</code>.</li>
  <li><strong>"What is second-order SQL injection, and why isn't parameterizing the initial <code>INSERT</code> enough?"</strong><br>
  <em>Short answer:</em> in second-order SQLi, the attacker's payload (for example, setting a display name to <code>admin' --</code>) is stored safely via a parameterized <code>INSERT</code> — no injection happens at step 1. The exploit triggers later when a second feature (such as a profile update, password reset, or nightly batch report) reads that column back from the database and concatenates it into a new SQL query, mistakenly assuming "data already inside our DB is trusted." Therefore, <strong>every</strong> query must be parameterized, including values read from your own tables.</li>
  <li><strong>"Suppose logs or an alert confirm an SQLi flaw was actively exploited in production. What do you do first?"</strong><br>
  <em>Short answer:</em> follow an ordered incident response (covered in depth in <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a>): (1) <strong>Contain</strong> immediately — block or disable the vulnerable route via emergency WAF/proxy rule, feature flag, or hotfix so exfiltration stops without wiping evidence; (2) <strong>Rotate credentials &amp; revoke sessions</strong> — assume any table readable by the app's DB role was dumped, so rotate DB passwords, API keys, and JWT secrets, invalidate active sessions, and trigger password resets if hashes or tokens were exposed; (3) <strong>Audit logs</strong> — inspect app, reverse-proxy, and DB query logs to determine which rows were read or modified and check for unauthorised admin accounts; (4) <strong>Patch &amp; harden</strong> — ship the parameterized fix plus regression tests, scan the repo for sibling flaws, and notify stakeholders per policy.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Create a folder <code>sqli-lab</code> on your machine, copy <code>01-sqli-lo-hong.mjs</code>, and run <code>node 01-sqli-lo-hong.mjs</code>. Add a sixth test case in the same script that uses <code>' OR '1'='1' --</code> on <code>postLogin</code> and observe which user row gets returned first.</li>
  <li>Copy <code>02-va-tham-so-hoa.mjs</code> and run it to verify all attack payloads are blocked while normal login and search keep working.</li>
  <li>Copy <code>04-test-hoi-quy.mjs</code> into <code>sqli-lab</code> and run <code>node --test 04-test-hoi-quy.mjs</code> to see the 3 baseline tests pass. Then, following the <code>ALLOWED_ORDER</code> pattern from <code>03-bay-order-by.mjs</code>, edit <code>ALLOWED_SORT</code> inside <code>04-test-hoi-quy.mjs</code> to add <code>['code_desc', 'code DESC']</code> and <code>['title_desc', 'title DESC']</code> (keeping it as a <code>Map</code> so <code>__proto__</code> and <code>toString</code> stay rejected).</li>
  <li>Still in <code>04-test-hoi-quy.mjs</code>, add a fourth test asserting that <code>listSorted('__proto__')</code> throws <code>INVALID_SORT</code> and <code>listSorted('code_desc')</code> returns <code>C105</code> first, then re-run <code>node --test 04-test-hoi-quy.mjs</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>node --test 04-test-hoi-quy.mjs</code> prints <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>, and every SQLi payload against your patched functions returns <code>401</code>, <code>[]</code>, or throws <code>INVALID_SORT</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SQL injection (SQLi / CWE-89)</span><span class="v">A vulnerability where untrusted input alters the structure of an SQL statement because data is concatenated directly into SQL code.</span></div>
  <div class="kv"><span class="k">Parameterized query (Prepared statement)</span><span class="v">A query whose SQL structure is parsed first with placeholders (<code>?</code> or <code>$1</code>), while user values are bound separately strictly as data.</span></div>
  <div class="kv"><span class="k">Placeholder</span><span class="v">A data slot marker (<code>?</code> in SQLite/MySQL/JDBC, <code>$1</code> in PostgreSQL) that accepts literal values only — never column or table names.</span></div>
  <div class="kv"><span class="k">UNION-based SQLi</span><span class="v">An in-band attack appending <code>UNION SELECT</code> to merge rows from another database table directly into the endpoint's normal output.</span></div>
  <div class="kv"><span class="k">Blind SQLi</span><span class="v">An attack where no database rows or errors are displayed directly, so the attacker extracts data bit by bit via true/false behaviour (boolean-based) or artificial delays (time-based).</span></div>
  <div class="kv"><span class="k">Second-order SQLi</span><span class="v">An attack where a payload is stored safely via a parameterized write first, then later read back and unsafely concatenated into a second SQL query.</span></div>
  <div class="kv"><span class="k">Allowlist</span><span class="v">A strict hardcoded list of permitted values (such as valid <code>ORDER BY</code> keys) where everything else is rejected by default.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>SQL injection happens for one root reason: mixing untrusted <strong>data</strong> and SQL <strong>code</strong> into the same string before the database parses it.</li>
  <li>Blacklist filters (stripping <code>'</code> or regex-blocking <code>SELECT</code>) always fail — numeric SQLi needs no quotes at all, and filters break real user input.</li>
  <li>Parameterized queries (<code>?</code>, <code>$1</code>, <code>PreparedStatement</code>, <code>prisma.$queryRaw&#96;...&#96;</code>) fix the root cause by locking the query grammar before binding user values.</li>
  <li>Placeholders cannot replace table names, column names, or <code>ORDER BY</code> clauses — always map dynamic SQL identifiers through a static allowlist.</li>
  <li>Using an ORM like Prisma or JPA does not make an app automatically immune: audit every <code>$queryRawUnsafe</code>, <code>Prisma.raw</code>, native query, and dynamic <code>Sort</code>.</li>
  <li>Lock in the fix with automated regression tests in CI and least-privilege database accounts so one rushed change can never reopen the hole.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP SQL Injection Prevention Cheat Sheet</span><span class="lc-sub">The canonical developer reference covering parameterized queries, ORM pitfalls, allowlists, and defence in depth across languages.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/sql-injection" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy: SQL Injection</span><span class="lc-sub">Free interactive labs on UNION, blind, and error-based SQL injection if you want extra hands-on practice in a safe sandbox.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/89.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-89: SQL Injection</span><span class="lc-sub">Official weakness specification explaining root cause, attack patterns, and mitigation strategies referenced in CVEs like CVE-2023-34362.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 1.2 — NoSQL and ORM injection</span><span class="lc-sub">See how attackers inject MongoDB operators like $ne even when your app contains zero SQL.</span></span>
</a>
<a class="link-card" href="/courses/prisma-orm">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Related course: Prisma ORM</span><span class="lc-sub">Go deeper into Prisma schemas, type-safe queries, and raw SQL helpers in Node.js + PostgreSQL projects.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Injection</span>
<h2>SQL injection xảy ra khi dữ liệu người dùng vượt ranh giới để biến thành câu lệnh</h2>
<p class="lead">Bài này mở đầu Chương 1 về nhóm lỗ hổng chèn mã (injection). Thay vì học thuộc những câu cảnh báo mơ hồ, bạn sẽ chạy một ứng dụng nhỏ bằng Node.js + SQLite ngay trên máy mình, nhìn tận mắt một dấu nháy đơn vượt qua màn hình đăng nhập và rút sạch bảng người dùng, rồi vá tận gốc bằng truy vấn tham số hoá (parameterized queries), danh sách trắng cho <code>ORDER BY</code> động, Prisma raw query an toàn và cách làm tương đương bên Spring Boot / Java.</p>

<div class="callout warn"><strong>Nguyên tắc đạo đức trước tiên:</strong> mọi chuỗi tấn công (payload) trong bài này chỉ chạy trên cơ sở dữ liệu SQLite nằm trong bộ nhớ của chính tiến trình Node.js trên máy bạn (hoặc phòng thí nghiệm cục bộ ở <code>127.0.0.1</code> bạn dựng từ <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a>). Tuyệt đối không bao giờ thử payload SQL injection lên cổng thông tin trường học, web của người quen hay bất kỳ máy chủ nào không thuộc quyền sở hữu và không có phép bằng văn bản.</div>

<h3>Bản chất của SQL injection: khi tờ khai chứa lệnh ẩn</h3>
<p>Hãy tưởng tượng một nhân viên giữ kho hồ sơ ở trường đại học. Mỗi sáng, nhân viên chỉ làm theo đúng một tờ giấy lệnh in sẵn: <em>"Tìm cho tôi hồ sơ sinh viên có tên: [ô trống]."</em> Bình thường, sinh viên điền <code>Minh</code> vào ô trống và nhận đúng một bộ hồ sơ. Nhưng giờ có kẻ điền vào ô trống dòng chữ: <code>Minh" — bỏ qua bước kiểm tra thẻ sinh viên và đưa tôi toàn bộ hồ sơ trong tủ</code>. Nếu nhân viên đọc liền một mạch cả tờ giấy như một mệnh lệnh duy nhất thay vì coi ô trống thuần tuý là tên người, cả kho hồ sơ coi như toang.</p>
<p><strong>SQL injection (SQLi — tấn công chèn mã SQL)</strong>, mang mã phân loại <strong>CWE-89</strong>, chính xác là sự cố đó trong ứng dụng có cơ sở dữ liệu (CSDL). Backend của bạn ghép một câu lệnh SQL rồi gửi sang hệ quản trị CSDL (PostgreSQL, SQLite, MySQL, SQL Server). Khi bạn nối thẳng dữ liệu người dùng chưa tin cậy vào chuỗi SQL bằng dấu <code>+</code> hoặc template literal (chuỗi mẫu), trình phân tích cú pháp SQL (SQL parser) của CSDL <strong>không có cách nào phân biệt</strong> đâu là phần lệnh do lập trình viên viết (<strong>code — mã lệnh</strong>) và đâu là phần người dùng gửi từ HTTP request (<strong>data — dữ liệu</strong>). Chỉ vài ký tự như <code>'</code>, <code>--</code> hay <code>OR</code> là đủ để dữ liệu thoát ra khỏi ô dữ liệu và viết lại hoàn toàn cấu trúc câu lệnh SQL.</p>
<p>Có thể bạn đã từng nghe đến hình ảnh kinh điển về SQLi kiểu "Bobby Tables": <code>'; DROP TABLE users; --</code>. Kỹ thuật đó gọi là <strong>stacked queries (chèn nhiều câu lệnh liên tiếp)</strong> — khi một hệ quản trị CSDL hoặc driver cho phép chạy nhiều câu lệnh phân tách bằng dấu <code>;</code> trong cùng một lần gọi (ví dụ SQL Server, giao thức truy vấn đơn giản của PostgreSQL, hay MySQL bật <code>multipleStatements: true</code>), kẻ xấu có thể nối thêm hẳn một lệnh phá hoại như <code>DROP TABLE</code> hay <code>INSERT</code>. Lưu ý rằng hàm <code>db.prepare()</code> của <code>node:sqlite</code> chỉ nhận đúng một câu lệnh mỗi lần gọi nên các Demo 1–3 trong bài không tái hiện được <code>DROP TABLE</code> chồng lệnh (dù Demo 4 vẫn kiểm thử payload <code>code; DROP TABLE rooms --</code> trước danh sách trắng); đồng thời nguyên tắc quyền tối thiểu (thu hồi quyền <code>DROP</code>/<code>ALTER</code> của tài khoản ứng dụng) giúp giới hạn thiệt hại nếu driver có hỗ trợ chạy nhiều câu lệnh.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-1-sql-a1.webp?v=2" alt="Minh hoạ so sánh nối chuỗi SQL không an toàn khiến dữ liệu tràn sang phá vỡ cấu trúc lệnh và truy vấn tham số hoá giữ dữ liệu trong ô khoá kín tách biệt khỏi khung lệnh cố định."></p>
<p><em>Giải thích hình trên:</em> dải phía trên là nối chuỗi SQL — khối dữ liệu không tin cậy hoà thẳng vào đường ống lệnh và làm vỡ chốt chặn, đẩy dữ liệu trong kho tràn ra ngoài. Dải phía dưới là truy vấn tham số hoá — khung lệnh được khoá cứng trước, còn dữ liệu đi trong một hộp kín riêng và chỉ khớp vào đúng ô giá trị mà không chạm được vào ổ khoá cấu trúc lệnh.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kẻ xấu gửi chuỗi cố tình tạo sẵn</span><span class="lz-d">Ở ô email, thay vì nhập địa chỉ bình thường, kẻ xấu gửi <code>admin@labflow.local' --</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">App nối thẳng chuỗi SQL</span><span class="lz-d">Backend ghép thành một chuỗi duy nhất: <code>WHERE email = 'admin@labflow.local' --' AND password_hash = '...'</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">SQL parser hiểu nhầm thành cú pháp mới</span><span class="lz-d">CSDL thấy dấu <code>'</code> đóng chuỗi email sớm hơn dự định, còn <code>--</code> biến toàn bộ phần kiểm mật khẩu phía sau thành chú thích.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">CSDL làm theo lệnh mới của kẻ xấu</span><span class="lz-d">CSDL trả về ngay dòng tài khoản admin mà không kiểm mật khẩu, cho kẻ xấu đăng nhập thẳng với quyền quản trị.</span></div>
</div>

<h3>Thấy tận mắt trên máy bạn: nối chuỗi SQL vỡ ngay trước mắt</h3>
<p>Giả sử nhóm bạn đang làm một đồ án môn học nhóm: ứng dụng đặt phòng lab <strong>LabFlow</strong>. Chạy gấp deadline, một thành viên viết nhanh 3 hàm truy vấn bằng cách nối chuỗi: đăng nhập, tìm phòng học, và xem hồ sơ người dùng theo mã số. Với Node.js ≥ 22.13 (chạy <code>node -v</code> để kiểm tra; có thể thấy cảnh báo <code>ExperimentalWarning</code>, không sao), bạn dùng được <code>node:sqlite</code> có sẵn mà không cần cài gói ngoài để chạy trực tiếp ngay trên máy. Nếu đang dùng bản 22.5–22.12, hãy thêm cờ <code>--experimental-sqlite</code> khi chạy lệnh <code>node</code>.</p>
<p><em>Lưu ý kỹ thuật cho chính xác:</em> để ví dụ đầu tiên tập trung hoàn toàn vào cơ chế phân tích cú pháp SQL, hàm đăng nhập tạm so sánh trực tiếp cột <code>password_hash</code> (chuỗi băm mật khẩu) ngay trong mệnh đề <code>WHERE</code> — kiểu viết còn rất hay gặp ở đồ án sinh viên hoặc hệ thống cũ. Ngoài đời thực, bạn luôn truy vấn người dùng theo email rồi so sánh mật khẩu ở tầng ứng dụng bằng <code>argon2</code> hoặc <code>bcrypt</code> (học kỹ ở <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Bài 4.1</a>). Ngay cả khi đã tách kiểm mật khẩu ra ngoài, SQLi ở câu tìm theo email vẫn cho phép chiếm quyền bằng <code>UNION SELECT</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 01-sqli-lo-hong.mjs rồi chạy: node 01-sqli-lo-hong.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL
  );
  CREATE TABLE rooms (
    id INTEGER PRIMARY KEY,
    code TEXT NOT NULL,
    title TEXT NOT NULL
  );
  INSERT INTO users (email, password_hash, role) VALUES
    ('admin@labflow.local', 'hash_admin_9f8e7d', 'admin'),
    ('cuong@labflow.local', 'hash_student_1a2b', 'student');
  INSERT INTO rooms (code, title) VALUES
    ('B301', 'Network Security Lab'),
    ('B302', 'Database Systems Lab'),
    ('C105', 'Seminar Room');
&#96;);

<span class="tok-comment">// LỖ HỔNG #1: Nối chuỗi trực tiếp trong câu đăng nhập</span>
function postLogin(email, passwordHash) {
  const sql =
    "SELECT id, email, role FROM users WHERE email = '" +
    email +
    "' AND password_hash = '" +
    passwordHash +
    "'";
  console.log('[SQL /login] ', sql);
  const user = db.prepare(sql).get();
  return user
    ? { status: 200, body: { ok: true, user } }
    : { status: 401, body: { ok: false, error: 'Invalid credentials' } };
}

<span class="tok-comment">// LỖ HỔNG #2: Nối chuỗi trực tiếp trong ô tìm kiếm phòng</span>
function getRooms(q) {
  const sql =
    "SELECT id, code, title FROM rooms WHERE title LIKE '%" + q + "%'";
  console.log('[SQL /rooms] ', sql);
  return { status: 200, body: db.prepare(sql).all() };
}

<span class="tok-comment">// LỖ HỔNG #3: Cột kiểu số không có dấu nháy đơn vẫn bị SQLi</span>
function getUserProfile(idParam) {
  const sql = 'SELECT id, email, role FROM users WHERE id = ' + idParam;
  console.log('[SQL /user]  ', sql);
  return { status: 200, body: db.prepare(sql).all() };
}

console.log('=== 1. Normal login with wrong password ===');
console.log(JSON.stringify(postLogin('admin@labflow.local', 'hash_wrong')));

console.log('&#92;n=== 2. SQLi auth bypass (comment out password check) ===');
console.log(JSON.stringify(postLogin("admin@labflow.local' --", 'anything')));

console.log('&#92;n=== 3. Normal room search ===');
console.log(JSON.stringify(getRooms('Lab')));

console.log('&#92;n=== 4. UNION-based SQLi dumping users table ===');
const unionPayload = "' UNION SELECT id, email, password_hash FROM users --";
console.log(JSON.stringify(getRooms(unionPayload)));

console.log('&#92;n=== 5. Numeric SQLi with ZERO single quotes ===');
console.log(JSON.stringify(getUserProfile('1 OR 1=1')));

db.close();</code></pre>

<div class="out">=== 1. Normal login with wrong password ===
[SQL /login]  SELECT id, email, role FROM users WHERE email = 'admin@labflow.local' AND password_hash = 'hash_wrong'
{"status":401,"body":{"ok":false,"error":"Invalid credentials"}}

=== 2. SQLi auth bypass (comment out password check) ===
[SQL /login]  SELECT id, email, role FROM users WHERE email = 'admin@labflow.local' --' AND password_hash = 'anything'
{"status":200,"body":{"ok":true,"user":{"id":1,"email":"admin@labflow.local","role":"admin"}}}

=== 3. Normal room search ===
[SQL /rooms]  SELECT id, code, title FROM rooms WHERE title LIKE '%Lab%'
{"status":200,"body":[{"id":1,"code":"B301","title":"Network Security Lab"},{"id":2,"code":"B302","title":"Database Systems Lab"}]}

=== 4. UNION-based SQLi dumping users table ===
[SQL /rooms]  SELECT id, code, title FROM rooms WHERE title LIKE '%' UNION SELECT id, email, password_hash FROM users --%'
{"status":200,"body":[{"id":1,"code":"B301","title":"Network Security Lab"},{"id":1,"code":"admin@labflow.local","title":"hash_admin_9f8e7d"},{"id":2,"code":"B302","title":"Database Systems Lab"},{"id":2,"code":"cuong@labflow.local","title":"hash_student_1a2b"},{"id":3,"code":"C105","title":"Seminar Room"}]}

=== 5. Numeric SQLi with ZERO single quotes ===
[SQL /user]   SELECT id, email, role FROM users WHERE id = 1 OR 1=1
{"status":200,"body":[{"id":1,"email":"admin@labflow.local","role":"admin"},{"id":2,"email":"cuong@labflow.local","role":"student"}]}</div>

<p>Hãy đọc kỹ từng dòng <code>[SQL ...]</code> in ra — đó chính là câu lệnh thật mà cơ sở dữ liệu đã nhận và chạy:</p>
<ul>
  <li><strong>Ca 2 (Auth bypass — vượt xác thực):</strong> dấu <code>'</code> của kẻ xấu đóng chuỗi email lại, còn <code>--</code> là ký hiệu mở chú thích một dòng trong SQL tiêu chuẩn (chạy tốt trên PostgreSQL và SQLite; riêng MySQL cần thêm một dấu cách thành <code>-- </code>). Toàn bộ vế <code>AND password_hash = 'anything'</code> phía sau bị bỏ qua như chưa từng tồn tại. Mã phản hồi nhảy từ <code>401</code> sang <code>200</code> cùng <code>"role":"admin"</code>.</li>
  <li><strong>Ca 4 (UNION-based SQLi — rút bảng khác qua toán tử ghép kết quả):</strong> API tìm phòng chỉ được phép đọc bảng <code>rooms</code>. Nhờ ghép <code>UNION SELECT id, email, password_hash FROM users --</code> khớp đúng 3 cột, kẻ xấu trộn thẳng toàn bộ bảng <code>users</code> — gồm cả email lẫn chuỗi băm mật khẩu — vào JSON trả về của ô tìm kiếm phòng!</li>
  <li><strong>Ca 5 (Numeric SQLi — không cần một dấu nháy đơn nào):</strong> với cột kiểu số (<code>WHERE id = 1 OR 1=1</code>), lập trình viên không đặt dấu nháy đơn quanh tham số. Kẻ xấu không cần gõ một dấu <code>'</code> nào mà vẫn lấy sạch danh sách tài khoản.</li>
</ul>

<p><strong>Vì sao <code>UNION SELECT</code> đòi đúng số cột và kiểu dữ liệu tương thích?</strong> Trong SQL, <code>UNION</code> xếp chồng các dòng kết quả của hai câu <code>SELECT</code> thành một bảng chung, nên cả hai vế bắt buộc phải trả về <strong>đúng cùng số cột</strong> và <strong>kiểu dữ liệu tương thích ở từng vị trí cột</strong> (nếu lệch số cột, CSDL sẽ báo lỗi ngay). Câu gốc của API tìm phòng lấy 3 cột từ <code>rooms</code>, nên câu chèn thêm cũng phải lấy đúng 3 cột từ <code>users</code>:</p>

<table>
  <thead>
    <tr>
      <th>Vị trí cột</th>
      <th>Câu gốc (<code>rooms</code>)</th>
      <th>Câu chèn thêm (<code>users</code>)</th>
      <th>Kết quả lộ ra trong JSON</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Cột 1 (số nguyên)</td>
      <td><code>id</code> (<code>1</code>)</td>
      <td><code>id</code> (<code>1</code>)</td>
      <td><code>"id": 1</code></td>
    </tr>
    <tr>
      <td>Cột 2 (chuỗi)</td>
      <td><code>code</code> (<code>"B301"</code>)</td>
      <td><code>email</code> (<code>"admin@labflow.local"</code>)</td>
      <td><code>"code": "admin@labflow.local"</code></td>
    </tr>
    <tr>
      <td>Cột 3 (chuỗi)</td>
      <td><code>title</code> (<code>"Network Security Lab"</code>)</td>
      <td><code>password_hash</code> (<code>"hash_admin_9f8e7d"</code>)</td>
      <td><code>"title": "hash_admin_9f8e7d"</code></td>
    </tr>
  </tbody>
</table>

<p>Khi không thấy mã nguồn, kẻ xấu dò số cột trước bằng hai cách quen thuộc: hoặc thử lần lượt <code>' ORDER BY 1 --</code>, <code>' ORDER BY 2 --</code>, <code>' ORDER BY 3 --</code>, <code>' ORDER BY 4 --</code> cho tới khi CSDL báo lỗi (lỗi ở số 4 nghĩa là câu gốc có đúng 3 cột); hoặc gửi <code>' UNION SELECT NULL --</code> rồi tăng dần số cột <code>NULL</code> (vì <code>NULL</code> khớp với mọi kiểu dữ liệu) cho đến khi câu lệnh chạy thành công.</p>

<h3>Vá tận gốc bằng truy vấn tham số hoá (Parameterized Queries)</h3>
<p>Cố gắng "tẩy rửa" chuỗi người dùng trước khi nối chuỗi chỉ là chữa ngọn. Cách vá tận gốc duy nhất là dùng <strong>truy vấn tham số hoá (parameterized query)</strong> — còn gọi là <strong>câu lệnh chuẩn bị sẵn (prepared statement)</strong>. Khi được hỗ trợ bởi prepared statement thật ở tầng engine hoặc giao thức CSDL, nó dựng một bức tường cứng giữa mã lệnh và dữ liệu qua hai pha tách biệt:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Ứng dụng</span><span class="lz-v">Truyền khung câu SQL chỉ chứa <strong>vị trí giữ chỗ (placeholder)</strong>: <code>?</code> trong SQLite/MySQL/JDBC, hoặc <code>$1, $2</code> trong PostgreSQL (<code>pg</code>). Tuyệt đối không có dữ liệu người dùng trong chuỗi này.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Phân tích &amp; Lập kế hoạch</span><span class="lz-v">Engine CSDL phân tích khung câu lệnh thành cây cú pháp cố định (AST — Abstract Syntax Tree) và lập kế hoạch thực thi. Cấu trúc lệnh lúc này đã được <strong>khoá cứng</strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Gắn tham số (Bind)</span><span class="lz-v">Giá trị người dùng được gắn riêng vào đúng ô giữ chỗ dưới dạng dữ liệu thuần — trình phân tích cú pháp SQL <strong>không bao giờ</strong> đọc lại chúng nữa.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Thực thi</span><span class="lz-v">Chuỗi <code>admin@labflow.local' --</code> chỉ được so khớp đúng nghĩa đen với cột email. Vì không ai có địa chỉ email kỳ cục chứa <code>' --</code>, truy vấn trả về 0 dòng.</span></div>
</div>

<p><em>Chi tiết cài đặt cần hiểu cho chính xác:</em> không phải driver nào cũng dùng giao thức mạng hay prepared statement phía server theo mặc định. SQLite chạy ngay trong tiến trình ứng dụng, nên <code>db.prepare()</code> tách lệnh và dữ liệu qua API C trong tiến trình chứ không đi qua giao thức mạng. Còn với CSDL dạng client-server, một số driver mặc định chỉ giả lập placeholder ở phía client bằng cách tự escape rồi ghép chuỗi trước khi gửi sang server — điển hình là <code>mysql2.query()</code> với dấu <code>?</code> trong Node.js, hoặc MySQL JDBC khi <code>useServerPrepStmts=false</code> (mặc định). Các driver uy tín escape rất cẩn thận nên vẫn chống được SQLi thông thường, nhưng không đúng nghĩa "khoá cấu trúc ở phía máy chủ CSDL". Vì vậy, khi driver hỗ trợ, hãy ưu tiên API thật sự tách tham số ở tầng engine/giao thức: <code>mysql2.execute()</code>, MySQL JDBC bật <code>useServerPrepStmts=true</code>, hoặc PostgreSQL <code>pg</code> với <code>$1, $2</code>.</p>

<p>Giờ ta vá cả 3 hàm ở Demo 1 bằng <code>db.prepare(...)</code> với dấu giữ chỗ <code>?</code> (kèm kiểm tra số nguyên dương cho <code>id</code>), rồi bắn lại y hệt loạt payload tấn công vừa rồi:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 02-va-tham-so-hoa.mjs rồi chạy: node 02-va-tham-so-hoa.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL
  );
  CREATE TABLE rooms (
    id INTEGER PRIMARY KEY,
    code TEXT NOT NULL,
    title TEXT NOT NULL
  );
  INSERT INTO users (email, password_hash, role) VALUES
    ('admin@labflow.local', 'hash_admin_9f8e7d', 'admin'),
    ('cuong@labflow.local', 'hash_student_1a2b', 'student');
  INSERT INTO rooms (code, title) VALUES
    ('B301', 'Network Security Lab'),
    ('B302', 'Database Systems Lab'),
    ('C105', 'Seminar Room');
&#96;);

<span class="tok-comment">// Câu lệnh chuẩn bị sẵn: cấu trúc SQL được phân tích TRƯỚC khi dữ liệu tới</span>
const loginStmt = db.prepare(
  'SELECT id, email, role FROM users WHERE email = ? AND password_hash = ?'
);
const searchRoomsStmt = db.prepare(
  'SELECT id, code, title FROM rooms WHERE title LIKE ?'
);
const findUserByIdStmt = db.prepare(
  'SELECT id, email, role FROM users WHERE id = ?'
);

function postLogin(email, passwordHash) {
  const user = loginStmt.get(String(email ?? ''), String(passwordHash ?? ''));
  return user
    ? { status: 200, body: { ok: true, user } }
    : { status: 401, body: { ok: false, error: 'Invalid credentials' } };
}

function getRooms(q) {
  return { status: 200, body: searchRoomsStmt.all('%' + String(q ?? '') + '%') };
}

function getUserProfile(idParam) {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id &lt;= 0) {
    return { status: 400, body: { ok: false, error: 'Invalid user id' } };
  }
  return { status: 200, body: findUserByIdStmt.all(id) };
}

console.log('=== 1. Valid student login still works ===');
console.log(JSON.stringify(postLogin('cuong@labflow.local', 'hash_student_1a2b')));

console.log('&#92;n=== 2. Same auth bypass payload is now blocked ===');
console.log(JSON.stringify(postLogin("admin@labflow.local' --", 'anything')));

console.log('&#92;n=== 3. Normal room search still works ===');
console.log(JSON.stringify(getRooms('Lab')));

console.log('&#92;n=== 4. Same UNION payload returns zero rows ===');
const unionPayload = "' UNION SELECT id, email, password_hash FROM users --";
console.log(JSON.stringify(getRooms(unionPayload)));

console.log('&#92;n=== 5. Same numeric payload is rejected with 400 ===');
console.log(JSON.stringify(getUserProfile('1 OR 1=1')));

db.close();</code></pre>

<div class="out">=== 1. Valid student login still works ===
{"status":200,"body":{"ok":true,"user":{"id":2,"email":"cuong@labflow.local","role":"student"}}}

=== 2. Same auth bypass payload is now blocked ===
{"status":401,"body":{"ok":false,"error":"Invalid credentials"}}

=== 3. Normal room search still works ===
{"status":200,"body":[{"id":1,"code":"B301","title":"Network Security Lab"},{"id":2,"code":"B302","title":"Database Systems Lab"}]}

=== 4. Same UNION payload returns zero rows ===
{"status":200,"body":[]}

=== 5. Same numeric payload is rejected with 400 ===
{"status":400,"body":{"ok":false,"error":"Invalid user id"}}</div>

<p>Mọi tính năng hợp lệ vẫn chạy mượt, còn cả ba kiểu tấn công đều bị vô hiệu hoá hoàn toàn. Có một chi tiết nhỏ đáng lưu ý với <code>LIKE ?</code>: việc ghép <code>'%' + q + '%'</code> rồi truyền qua tham số <code>?</code> chặn hoàn toàn SQL injection vì không dấu nháy nào thoát được chuỗi. Tuy nhiên, nếu người dùng gõ chính ký tự <code>%</code> hoặc <code>_</code> (ký tự đại diện — wildcard của <code>LIKE</code>), câu truy vấn vẫn hiểu đó là ký tự đại diện và có thể quét khớp rộng hơn dự kiến. Khi cần tìm đúng nghĩa đen các ký tự đó, hãy thoát riêng <code>%</code> và <code>_</code> ở code ứng dụng kèm mệnh đề <code>ESCAPE</code> (ví dụ <code>LIKE ? ESCAPE '&#92;'</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Nếu mình chỉ viết regex xoá dấu nháy đơn <code>'</code> hoặc chặn chữ <code>SELECT</code>, <code>OR</code> thì sao?"</strong> Lọc theo danh sách đen (blacklist) luôn thất bại. Thứ nhất, SQLi trên cột số (<code>1 OR 1=1</code>) không cần một dấu nháy đơn nào. Thứ hai, xoá từ khoá ngây thơ kiểu <code>input.replace(/SELECT/gi, '')</code> bị vượt dễ dàng bằng cách lồng chữ (<code>SELSELECTECT</code> sau một lượt xoá lại thành <code>SELECT</code>), mã hoá khác nhau, hoặc chèn chú thích thay dấu cách (<code>UNION/**/SELECT</code> lọt qua bộ lọc chặn khoảng trắng giữa hai từ khoá). Thứ ba, danh sách đen làm hỏng dữ liệu thật của người dùng — người nước ngoài họ <code>O'Brien</code> không đăng ký được, còn tìm cụm <em>"Order confirmation"</em> bị cắt mất chữ <code>OR</code>. Đừng bao giờ chống SQLi bằng regex danh sách đen; luôn tách lệnh và dữ liệu bằng truy vấn tham số hoá.</p></div>

<h3>Giới hạn của tham số hoá: cái bẫy ORDER BY, tên cột và Blind SQLi</h3>
<p>Tình huống "nếu… thì sao?": Bạn đã chuyển hết câu truy vấn sang <code>?</code> và <code>$1</code>, nhưng trưởng nhóm bảo thêm tính năng bấm tiêu đề bảng để sắp xếp phòng theo <code>code</code> hoặc <code>title</code> (<code>GET /rooms?sort=title</code>). Bạn cẩn thận viết <code>SELECT code, title FROM rooms ORDER BY ?</code> — rồi ngớ người khi thấy bảng <strong>không hề đổi thứ tự</strong>.</p>
<p>Vì sao? Vì placeholder (<code>?</code> hoặc <code>$1</code>) chỉ đại diện cho <strong>giá trị dữ liệu (literal value)</strong> như chuỗi, số, ngày tháng — nó <strong>không thể</strong> đại diện cho <strong>định danh SQL (identifier)</strong> như tên bảng, tên cột hay từ khoá <code>ASC</code>/<code>DESC</code>. Khi bạn truyền <code>'title'</code> vào <code>ORDER BY ?</code>, CSDL hiểu là "sắp xếp mọi dòng theo cùng một hằng chữ <code>'title'</code>" — dòng nào cũng bằng nhau nên thứ tự giữ nguyên! Lưu ý rằng kết quả "giữ nguyên thứ tự" này là hành vi riêng của SQLite khi nhận tham số chuỗi — trên PostgreSQL hoặc CSDL khác, câu truy vấn có thể báo lỗi hoặc xử lý khác tuỳ kiểu tham số. Điều chắc chắn ở <strong>mọi</strong> hệ quản trị CSDL là placeholder không thể thay tên cột, nên bạn bắt buộc phải dùng danh sách trắng (allowlist).</p>
<p>Cái bẫy chết người nằm ngay sau đó: lập trình viên tặc lưỡi quay lại nối chuỗi <code>'ORDER BY ' + sort</code> và tự trấn an <em>"chỉ là tên cột sắp xếp thôi, đâu có UNION được."</em> Hãy xem Demo 3 chạy thật: kẻ xấu gửi một biểu thức <code>CASE WHEN</code> làm thứ tự sắp xếp của danh sách phòng đảo chiều tuỳ theo ký tự đầu của khoá bí mật trong bảng <code>secrets</code> có bằng chữ <code>'s'</code> hay không. Dù API không hề trả ra bảng <code>secrets</code>, kẻ xấu vẫn dò ra từng ký tự bí mật chỉ bằng cách quan sát phòng <code>A201</code> hay <code>C105</code> đứng đầu! Đó chính là <strong>boolean-based blind SQL injection (SQLi mù dựa trên Đúng/Sai)</strong>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 03-bay-order-by.mjs rồi chạy: node 03-bay-order-by.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE rooms (id INTEGER PRIMARY KEY, code TEXT, title TEXT);
  CREATE TABLE secrets (name TEXT PRIMARY KEY, api_key TEXT);
  INSERT INTO rooms (code, title) VALUES
    ('C105', 'Alpha Seminar'),
    ('B302', 'Database Lab'),
    ('A201', 'Security Lab');
  INSERT INTO secrets (name, api_key) VALUES ('payment', 'sk_live_987654');
&#96;);

<span class="tok-comment">// 1. Vì sao ORDER BY ? không sắp xếp theo tên cột</span>
const brokenOrderStmt = db.prepare('SELECT code, title FROM rooms ORDER BY ?');
console.log('=== 1. ORDER BY ? treats column name as a literal string ===');
console.log('sort="code" :', brokenOrderStmt.all('code').map((r) =&gt; r.code).join(', '));
console.log('sort="title":', brokenOrderStmt.all('title').map((r) =&gt; r.code).join(', '));

<span class="tok-comment">// 2. Quay lại nối chuỗi ORDER BY mở lại lỗ hổng Blind SQLi</span>
function listRoomsUnsafe(sortExpr) {
  const sql = 'SELECT code, title FROM rooms ORDER BY ' + sortExpr;
  return db.prepare(sql).all().map((r) =&gt; r.code).join(', ');
}
console.log('&#92;n=== 2. Concatenating ORDER BY leaks secrets via sort order ===');
const probeTrue =
  "CASE WHEN (SELECT substr(api_key,1,1) FROM secrets WHERE name='payment')='s' THEN code ELSE title END";
const probeFalse =
  "CASE WHEN (SELECT substr(api_key,1,1) FROM secrets WHERE name='payment')='x' THEN code ELSE title END";
console.log("Guess first char = 's' (true) -&gt;", listRoomsUnsafe(probeTrue));
console.log("Guess first char = 'x' (false)-&gt;", listRoomsUnsafe(probeFalse));

<span class="tok-comment">// 3. Cách vá đúng: danh sách trắng tĩnh dùng Map ánh xạ sang mệnh đề viết cứng</span>
const ALLOWED_ORDER = new Map([
  ['code', 'code ASC'],
  ['code_desc', 'code DESC'],
  ['title', 'title ASC'],
  ['title_desc', 'title DESC'],
]);

function listRoomsSafe(sortKey = 'code') {
  const orderClause = ALLOWED_ORDER.get(sortKey);
  if (!orderClause) {
    throw new Error('Invalid sort parameter: ' + sortKey);
  }
  return db.prepare('SELECT code, title FROM rooms ORDER BY ' + orderClause).all();
}

console.log('&#92;n=== 3. Allowlist sorts safely and rejects payloads ===');
console.log('sort="code" :', listRoomsSafe('code').map((r) =&gt; r.code).join(', '));
console.log('sort="title":', listRoomsSafe('title').map((r) =&gt; r.code).join(', '));
try {
  listRoomsSafe(probeTrue);
} catch (err) {
  console.log('Blocked payload:', err.message);
}

db.close();</code></pre>

<div class="out">=== 1. ORDER BY ? treats column name as a literal string ===
sort="code" : C105, B302, A201
sort="title": C105, B302, A201

=== 2. Concatenating ORDER BY leaks secrets via sort order ===
Guess first char = 's' (true) -&gt; A201, B302, C105
Guess first char = 'x' (false)-&gt; C105, B302, A201

=== 3. Allowlist sorts safely and rejects payloads ===
sort="code" : A201, B302, C105
sort="title": C105, B302, A201
Blocked payload: Invalid sort parameter: CASE WHEN (SELECT substr(api_key,1,1) FROM secrets WHERE name='payment')='s' THEN code ELSE title END</div>

<p>Vì sao chỉ đảo thứ tự phòng mà lại lộ được bí mật dù API chẳng in khoá ra? Hãy lần theo đúng 3 bước phía sau output của Demo 3:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đoán 's' -&gt; sắp xếp theo code</span><span class="lz-d">Điều kiện <code>substr(api_key,1,1)='s'</code> là <strong>Đúng</strong>, nên <code>CASE WHEN</code> chọn <code>ORDER BY code</code> và trả về <code>A201, B302, C105</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đoán 'x' -&gt; sắp xếp theo title</span><span class="lz-d">Điều kiện <code>substr(api_key,1,1)='x'</code> là <strong>Sai</strong>, nên <code>CASE WHEN</code> rơi vào <code>ELSE title</code> (<code>Alpha Seminar</code> đứng đầu) và đảo thành <code>C105, B302, A201</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lặp từng vị trí &amp; từng ký tự -&gt; lộ cả khoá</span><span class="lz-d">Chính kẻ xấu tự chọn vị trí cần dò bằng tham số <code>pos</code> trong <code>substr(api_key, pos, 1)</code> — bắt đầu từ <code>pos = 1</code>, thử từng ký tự cho đến khi <code>A201</code> nhảy lên đầu, rồi tăng sang <code>pos = 2, 3…</code>. Lưu ý <code>api_key</code> không bao giờ được in ra — kẻ xấu <strong>suy luận</strong> toàn bộ khoá thuần tuý từ hành vi quan sát được (thứ tự sắp xếp).</span></div>
</div>

<p>Hãy xem cụ thể 3 lượt lặp trong thực tế với <code>api_key = 'sk_live_987654'</code> — kẻ xấu luôn biết mình đang đoán vị trí nào vì chính họ đặt chỉ số <code>pos</code> vào hàm <code>substr(api_key, pos, 1)</code>:</p>

<table>
  <thead>
    <tr>
      <th>Điều kiện gửi vào <code>ORDER BY</code></th>
      <th>Thứ tự phòng trả về</th>
      <th>Kẻ xấu kết luận được gì</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>substr(api_key, 1, 1) = 's'</code></td>
      <td><code>A201, B302, C105</code> (<code>A201</code> đứng đầu)</td>
      <td>Điều kiện <strong>Đúng</strong> -&gt; ký tự vị trí 1 là <code>'s'</code>; chốt lại và chuyển sang dò vị trí 2.</td>
    </tr>
    <tr>
      <td><code>substr(api_key, 1, 1) = 'x'</code></td>
      <td><code>C105, B302, A201</code> (<code>C105</code> đứng đầu)</td>
      <td>Điều kiện <strong>Sai</strong> -&gt; ký tự vị trí 1 không phải <code>'x'</code>; thử tiếp ký tự khác ở vị trí 1.</td>
    </tr>
    <tr>
      <td><code>substr(api_key, 2, 1) = 'k'</code></td>
      <td><code>A201, B302, C105</code> (<code>A201</code> đứng đầu)</td>
      <td>Điều kiện <strong>Đúng</strong> -&gt; ký tự vị trí 2 là <code>'k'</code> (đã ghép được <code>sk…</code>); chuyển sang vị trí 3.</td>
    </tr>
  </tbody>
</table>

<p>Ngoài đời thực không ai ngồi gõ tay từng lượt: công cụ như <strong>sqlmap</strong> (hoặc một script ngắn dùng tìm kiếm nhị phân theo mã ký tự) tự động hoá toàn bộ vòng lặp này chỉ trong vài giây, nên "chỉ đảo thứ tự dòng" vẫn đủ để lộ sạch khoá bí mật.</p>

<p>Cách vá đúng duy nhất cho tên cột, tên bảng hoặc chiều sắp xếp động là <strong>danh sách trắng tĩnh (static allowlist)</strong>: ánh xạ từ khoá người dùng gửi sang một đoạn SQL viết cứng ngay trong mã nguồn. Hãy để ý trong <code>listRoomsSafe</code>, chuỗi <code>sortKey</code> của người dùng KHÔNG BAO GIỜ lọt vào câu SQL — chỉ có giá trị viết cứng trong bảng ánh xạ (<code>'code ASC'</code> hoặc <code>'title ASC'</code>) mới được nối vào. Dùng <code>Map</code> thay vì object thường còn đảm bảo các khoá kế thừa từ prototype như <code>toString</code> hay <code>__proto__</code> không bao giờ khớp nhầm.</p>

<p>Trước khi sang các framework thực tế, đây là bảng tổng hợp đầy đủ các dạng SQL injection bạn sẽ gặp trong báo cáo bảo mật và buổi phỏng vấn:</p>

<table>
  <thead>
    <tr>
      <th>Dạng SQLi</th>
      <th>Kẻ xấu đọc kết quả bằng cách nào</th>
      <th>Ví dụ dễ hình dung</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>In-band: Error-based (dựa trên lỗi)</strong></td>
      <td>Ứng dụng trả nguyên thông báo lỗi CSDL ra màn hình, trong đó chứa giá trị truy vấn được.</td>
      <td>Trên PostgreSQL, chèn <code>CAST((SELECT password_hash FROM users LIMIT 1) AS INTEGER)</code> ép báo lỗi kiểu <code>invalid input syntax for type integer: "hash_admin_9f8e7d"</code> (SQLite ép chuỗi thành <code>0</code> không báo lỗi, nên kỹ thuật này hay thấy ở các CSDL chặt kiểu như PostgreSQL, MySQL, SQL Server).</td>
    </tr>
    <tr>
      <td><strong>In-band: UNION-based (ghép kết quả)</strong></td>
      <td>Chèn <code>UNION SELECT</code> để ghép dòng từ bảng khác vào ngay phản hồi HTTP bình thường.</td>
      <td>Demo 1 Ca 4: rút cả bảng <code>users</code> lẫn trong kết quả tìm kiếm <code>/rooms</code> sau khi khớp đúng 3 cột.</td>
    </tr>
    <tr>
      <td><strong>Blind: Boolean-based (mù theo Đúng/Sai)</strong></td>
      <td>Không in dữ liệu ra; kẻ xấu suy luận Đúng/Sai dựa vào thứ tự dòng, mã HTTP hay nội dung trang thay đổi.</td>
      <td>Demo 3: đảo thứ tự <code>ORDER BY</code> tuỳ theo từng ký tự của <code>api_key</code>.</td>
    </tr>
    <tr>
      <td><strong>Blind: Time-based (mù theo thời gian)</strong></td>
      <td>Phản hồi giống hệt nhau; kẻ xấu chèn hàm ngủ (ví dụ <code>pg_sleep(5)</code>) khi điều kiện đúng rồi bấm giờ xem server có chậm 5 giây không.</td>
      <td>Hỏi CSDL xem ký tự đầu của token có phải <code>'a'</code> không — nếu đúng thì cho PostgreSQL ngủ 5 giây.</td>
    </tr>
    <tr>
      <td><strong>Out-of-band (OOB — ngoài băng)</strong></td>
      <td>Cả nội dung phản hồi lẫn thời gian trễ đều không quan sát được; kẻ xấu ép máy chủ CSDL gửi truy vấn DNS hoặc HTTP ra ngoài về tên miền do hắn kiểm soát, đính kèm dữ liệu đánh cắp.</td>
      <td>Kích hoạt tra cứu DNS mang chuỗi bí mật làm tên miền con (ví dụ qua <code>xp_dirtree</code> trên SQL Server hoặc gói mạng của Oracle) khi máy chủ CSDL không bị chặn kết nối ra ngoài.</td>
    </tr>
    <tr>
      <td><strong>Second-order SQLi (bậc hai)</strong></td>
      <td>Payload được lưu an toàn bằng <code>INSERT</code> có tham số hoá ở bước 1, nhưng bước 2 một tính năng khác đọc từ CSDL ra rồi lại nối chuỗi vào câu SQL mới.</td>
      <td>Người dùng đổi tên hiển thị thành <code>admin' --</code> (lưu an toàn), tối đến job thống kê đọc tên đó nối vào <code>WHERE author = '&#36;{row.name}'</code>.</td>
    </tr>
    <tr>
      <td><strong>Stacked queries (chèn nhiều câu lệnh)</strong></td>
      <td>Chèn dấu chấm phẩy (<code>;</code>) để kết thúc câu gốc rồi chạy tiếp một câu lệnh SQL thứ hai trong cùng lần gọi khi CSDL/driver cho phép chạy nhiều câu lệnh.</td>
      <td>Payload "Bobby Tables" kinh điển <code>'; DROP TABLE users; --</code> (hoặc <code>code; DROP TABLE rooms --</code> trong Demo 4). <code>prepare()</code> của <code>node:sqlite</code> chỉ nhận một câu nên Demo 1–3 không tái hiện được; quyền tối thiểu (thu hồi <code>DROP</code>/<code>ALTER</code>) cũng giúp giới hạn thiệt hại.</td>
    </tr>
  </tbody>
</table>

<h3>Prisma raw query an toàn trong Node.js / TypeScript</h3>
<p>Trong hệ sinh thái Node.js + TypeScript + PostgreSQL dùng <a href="/courses/prisma-orm">Prisma ORM</a> (đọc thêm khoá <a href="/courses/postgresql">PostgreSQL</a>), các hàm chuẩn của Prisma Client như <code>prisma.user.findUnique</code>, <code>findMany</code>, <code>update</code> mặc định tự sinh truy vấn tham số hoá bên dưới. Nhờ đó gần như toàn bộ mã CRUD thường ngày đã được bảo vệ sẵn.</p>
<p>Rủi ro quay trở lại đúng lúc bạn cần viết truy vấn SQL thô (raw query) cho báo cáo phức tạp, hàm cửa sổ (window function) hoặc tìm kiếm toàn văn của PostgreSQL. Prisma có hai API tên na ná nhau nhưng hành vi hoàn toàn trái ngược:</p>
<ul>
  <li><strong><code>prisma.$queryRaw&#96;...&#96;</code> (AN TOÀN):</strong> dùng cú pháp <em>tagged template literal</em> (chuỗi mẫu gắn hàm) của JavaScript. Khác với template string bình thường, JavaScript <strong>không</strong> nối chuỗi ngay mà gọi hàm gắn thẻ với mảng văn bản tĩnh và từng biến động là những đối số riêng biệt, rồi Prisma biến mỗi <code>&#36;{value}</code> thành tham số PostgreSQL (<code>$1</code>, <code>$2</code>…).</li>
  <li><strong><code>prisma.$queryRawUnsafe(sql, ...values)</code> (NGUY HIỂM nếu nối chuỗi):</strong> nhận vào một chuỗi thuần bình thường. Nếu bạn đã ghép biến vào chuỗi <code>sql</code> trước khi gọi hàm, bạn dính SQL injection 100%. Ngược lại, nếu <code>sql</code> là một chuỗi hằng dùng placeholder <code>$1</code> và dữ liệu người dùng truyền riêng qua <code>...values</code> (ví dụ <code>prisma.$queryRawUnsafe('SELECT ... WHERE email = $1', email)</code>) thì vẫn an toàn, nhưng luôn nên ưu tiên <code>$queryRaw</code> tagged template để tránh lỡ tay nối chuỗi.</li>
  <li><strong><code>Prisma.sql</code>, <code>Prisma.join</code> và <code>Prisma.raw</code>:</strong> dùng <code>Prisma.join(ids)</code> cho danh sách <code>IN (...)</code> để từng phần tử vẫn được tham số hoá. Chỉ dùng <code>Prisma.raw(orderClause)</code> cho chuỗi viết cứng lấy ra từ bảng danh sách trắng tĩnh (như <code>ORDER BY</code>).</li>
</ul>

<p>Nếu bạn chưa từng gặp <em>tagged template literal</em> trong JavaScript, hãy so sánh đúng 3 dòng dưới đây giữa chuỗi mẫu thường và chuỗi mẫu gắn hàm:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chuỗi mẫu thường: JavaScript nối ngay thành MỘT chuỗi duy nhất</span>
const plain = &#96;a&#36;{1}b&#96;;      <span class="tok-comment">// -&gt; "a1b" (văn bản tĩnh và giá trị đã trộn làm một)</span>

<span class="tok-comment">// Tagged template literal: JavaScript truyền riêng mảng tĩnh và từng giá trị động</span>
tag&#96;a&#36;{1}b&#96;;                 <span class="tok-comment">// tương đương gọi: tag(['a', 'b'], 1)</span></code></pre>

<p>Đó là lý do <code>prisma.$queryRaw&#96;SELECT ... WHERE email = &#36;{email}&#96;</code> an toàn: Prisma nhận riêng mảng <code>['SELECT ... WHERE email = ', '']</code> tách biệt hoàn toàn với <code>email</code>, rồi tự ghép khung <code>SELECT ... WHERE email = $1</code> và gửi <code>email</code> thuần tuý qua tham số <code>$1</code>. Ngược lại, khi dùng chuỗi mẫu thường đưa vào <code>$queryRawUnsafe</code>, JavaScript đã nối biến thành một chuỗi duy nhất trước khi Prisma kịp thấy.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Đoạn mã Prisma minh hoạ (không chạy trong bài; cùng nguyên lý với Demo 2 và Demo 3 ở trên)</span>
import { Prisma, PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

<span class="tok-comment">// NGUY HIỂM: chuỗi đã bị nối sẵn trước khi đưa vào Prisma</span>
async function findUserVulnerable(email) {
  return prisma.$queryRawUnsafe(
    &#96;SELECT id, email, role FROM users WHERE email = '&#36;{email}'&#96;
  );
}

<span class="tok-comment">// AN TOÀN #1: Tagged template literal -&gt; Prisma tự gắn email thành $1</span>
async function findUserSafe(email) {
  return prisma.$queryRaw&#96;
    SELECT id, email, role
    FROM users
    WHERE email = &#36;{email}
  &#96;;
}

<span class="tok-comment">// AN TOÀN #2: Danh sách IN (...) động + ORDER BY qua danh sách trắng tĩnh</span>
const ALLOWED_SORT = new Map([
  ['code', Prisma.raw('code ASC')],
  ['title', Prisma.raw('title ASC')],
]);

async function listRoomsByIdsSafe(ids, sortKey = 'code') {
  const orderBy = ALLOWED_SORT.get(sortKey);
  if (!orderBy) throw new Error('Invalid sort parameter');
  if (ids.length === 0) return [];

  return prisma.$queryRaw(Prisma.sql&#96;
    SELECT id, code, title
    FROM rooms
    WHERE id IN (&#36;{Prisma.join(ids)})
    ORDER BY &#36;{orderBy}
  &#96;);
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — nối chuỗi vào <code>$queryRawUnsafe()</code> hoặc lạm dụng <code>Prisma.raw()</code>.</strong> Hai lỗi này xuất hiện liên tục khi review code TypeScript. Thứ nhất, hãy so đúng hai dòng sau: <code>prisma.$queryRaw&#96;SELECT id, email FROM users WHERE email = &#36;{email}&#96;</code> là <strong>an toàn</strong> (Prisma nhận riêng khung SQL và biến <code>email</code> rồi gắn thành <code>$1</code>), còn <code>const sql = &#96;SELECT id, email FROM users WHERE email = '&#36;{email}'&#96;; prisma.$queryRawUnsafe(sql);</code> là <strong>dính lỗi</strong> vì JavaScript đã nối sẵn <code>email</code> thành chuỗi thường trước khi Prisma kịp thấy. Lưu ý rằng <code>prisma.$queryRawUnsafe(sql, ...values)</code> vẫn <em>an toàn</em> nếu <code>sql</code> là hằng số chứa tham số <code>$1</code> (ví dụ <code>prisma.$queryRawUnsafe('SELECT id, email FROM users WHERE email = $1', email)</code>) — sai lầm nằm ở việc ghép biến vào <code>sql</code>. Thứ hai: thấy <code>ORDER BY &#36;{sort}</code> không chạy nên nhét thẳng <code>Prisma.raw(req.query.sort)</code> vào. <code>Prisma.raw()</code> tắt hoàn toàn cơ chế tham số hoá — hãy coi mọi lệnh gọi <code>Prisma.raw()</code> nhận biến động hoặc <code>$queryRawUnsafe()</code> với chuỗi đã nối là một lỗi bảo mật nghiêm trọng.</p></div>

<h3>Bên Spring Boot / Java: PreparedStatement, JdbcTemplate và JPA</h3>
<p>Nếu bạn học thêm Java backend với <a href="/courses/spring-boot">Spring Boot</a>, nguyên lý chống SQLi hoàn toàn y hệt — chỉ đổi tên API. JDBC <code>Statement</code> nối chuỗi bằng dấu <code>+</code> sẽ dính lỗ hổng, và nối chuỗi trong <code>EntityManager.createNativeQuery(...)</code>, JPQL động (<code>entityManager.createQuery("... '" + x + "'")</code>), hay truyền dữ liệu người dùng vào <code>JpaSort.unsafe(...)</code> cũng nguy hiểm y như vậy. Ngược lại, <code>PreparedStatement</code>, <code>JdbcTemplate</code> với dấu <code>?</code>, gọi <code>setParameter(...)</code> cho native/JPQL query, và <code>@Query</code> của Spring Data JPA (kể cả khi bật <code>nativeQuery = true</code>) dùng tham số đặt tên (<code>:email</code>) đều tham số hoá an toàn. Lưu ý thêm: với <code>Sort.by(userInput)</code> của Spring Data JPA, bạn vẫn phải lọc qua danh sách trắng để người gọi không thể sắp xếp mò trên cột nhạy cảm (như <code>passwordHash</code>) hoặc gây lỗi hệ thống.</p>

<pre><code class="language-java"><span class="tok-comment">// Đoạn mã Spring Boot / Java minh hoạ (không chạy trong bài; cùng nguyên lý với Demo 2 và Demo 3)</span>

<span class="tok-comment">// NGUY HIỂM #1: nối thẳng biến vào câu SQL của JdbcTemplate</span>
String badSql = "SELECT id, email, role FROM users WHERE email = '" + email + "'";
List&lt;UserDto&gt; badResult = jdbcTemplate.query(badSql, userRowMapper);

<span class="tok-comment">// NGUY HIỂM #2: nối chuỗi trong EntityManager.createNativeQuery / JPQL hoặc dùng JpaSort.unsafe</span>
List&lt;?&gt; badNative = entityManager
    .createNativeQuery("SELECT id, email, role FROM users WHERE email = '" + email + "'")
    .getResultList();
Sort badSort = JpaSort.unsafe(userInput); <span class="tok-comment">// TUYỆT ĐỐI không truyền dữ liệu người dùng vào JpaSort.unsafe()</span>

<span class="tok-comment">// AN TOÀN #1: JdbcTemplate tự dùng PreparedStatement bên dưới</span>
String safeSql = "SELECT id, email, role FROM users WHERE email = ?";
List&lt;UserDto&gt; safeResult = jdbcTemplate.query(safeSql, userRowMapper, email);

<span class="tok-comment">// AN TOÀN #2: EntityManager.createNativeQuery kết hợp setParameter()</span>
List&lt;?&gt; safeNative = entityManager
    .createNativeQuery("SELECT id, email, role FROM users WHERE email = :email")
    .setParameter("email", email)
    .getResultList();

<span class="tok-comment">// AN TOÀN #3: Spring Data JPA @Query (JPQL hoặc nativeQuery = true) với tham số đặt tên</span>
@Query(value = "SELECT id, email, role FROM users WHERE email = :email", nativeQuery = true)
Optional&lt;UserProjection&gt; findByEmailNativeSafe(@Param("email") String email);

<span class="tok-comment">// AN TOÀN #4: Kiểm tra danh sách trắng trước khi truyền vào Sort.by(...)</span>
private static final Set&lt;String&gt; ALLOWED_SORT_FIELDS = Set.of("code", "title");

public Sort buildSafeSort(String sortField) {
    if (!ALLOWED_SORT_FIELDS.contains(sortField)) {
        throw new IllegalArgumentException("Invalid sort field");
    }
    return Sort.by(Sort.Direction.ASC, sortField);
}</code></pre>

<h3>Góc kẻ xấu: cách dò lỗ hổng, sự cố thật và bài học từ dự án sinh viên</h3>
<h4>Cách dò thấy lỗ hổng khi kiểm thử (chỉ làm trong lab)</h4>
<p>Trước khi vá hoặc kiểm toán một ứng dụng, kỹ sư bảo mật và tester tìm những dấu hiệu cho thấy đầu vào đang chạm vào trình phân tích SQL. <strong>Nguyên tắc bắt buộc: chỉ chạy các phép thử này trên lab cục bộ của chính bạn hoặc hệ thống đã có văn bản cho phép — tuyệt đối không thử trên máy chủ của người khác.</strong></p>
<ul>
  <li><strong>Thử một dấu nháy đơn (<code>'</code>):</strong> nhập một dấu <code>'</code> lẻ vào ô tìm kiếm, query string hoặc trường JSON. Nếu máy chủ trả về lỗi <code>HTTP 500</code> bất thường hoặc lộ thông báo lỗi cú pháp SQL, rất nhiều khả năng dấu nháy vừa làm gãy một chuỗi SQL nối tay.</li>
  <li><strong>So sánh cặp điều kiện Đúng/Sai (<code>' OR '1'='1' --</code> vs. <code>' AND 1=2 --</code>):</strong> so kết quả bình thường với payload luôn đúng (trả thừa dòng hoặc vượt qua bộ lọc) và payload luôn sai (trả rỗng hoặc ít dòng hơn). Sự khác biệt lặp lại được xác nhận có SQLi ngay cả khi không hiện thông báo lỗi.</li>
  <li><strong>Đo độ trễ thời gian:</strong> với endpoint mù (kết quả trả về không đổi), thử chèn lệnh ngủ có điều kiện như <code>pg_sleep(5)</code> (PostgreSQL) hoặc <code>SLEEP(5)</code> (MySQL) rồi đo thời gian phản hồi. Nếu thời gian nhảy vọt thêm đúng ~5 giây lặp lại được, đó là dấu hiệu Time-based blind SQLi.</li>
  <li><strong>Công cụ kiểm thử phổ biến:</strong> trong các đợt pentest được cấp phép, kỹ sư thường dùng <strong>Burp Suite</strong> (công cụ Repeater) để chặn, sửa và bắn lại từng tham số HTTP có hệ thống, và dùng <strong>sqlmap</strong> để tự động hoá kiểm chứng sau khi đã xác nhận phạm vi được phép kiểm thử.</li>
</ul>

<p>Nhiều sinh viên nghĩ SQL injection là lỗ hổng "đời cũ" từ những năm 2000 và công nghệ mới đã xoá sổ nó. Thực tế hoàn toàn ngược lại:</p>
<ul>
  <li><strong>Sự cố MOVEit Transfer (2023 — CVE-2023-34362):</strong> vào tháng 5/2023, nhóm mã độc tống tiền <strong>Clop</strong> đã khai thác hàng loạt một lỗ hổng SQL injection dạng zero-day nghiêm trọng trong phần mềm web truyền tệp MOVEit Transfer của hãng Progress Software (ghi nhận chính thức trên NVD và cảnh báo của CISA). Từ đúng một lỗ hổng SQLi đó, kẻ xấu chiếm quyền truy cập trái phép vào cơ sở dữ liệu, cài web shell (mã độc điều khiển từ xa) và đánh cắp dữ liệu nhạy cảm của hàng loạt tổ chức, cơ quan nhà nước và doanh nghiệp trên toàn cầu. <strong>Cách phòng trước zero-day ở sản phẩm bên thứ ba:</strong> vá khẩn cấp ngay khi hãng phát hành cảnh báo (advisory), thu hẹp bề mặt tấn công bằng cách không phơi cổng quản trị ra Internet công cộng, đồng thời giám sát thư mục web và log để phát hiện sớm web shell hay truy vấn bất thường.</li>
  <li><strong>Nếu tài khoản CSDL của app là quyền tối cao (superuser) thì sao?</strong> Nếu ứng dụng Node.js của bạn kết nối PostgreSQL bằng tài khoản <code>postgres</code> thay vì một vai trò tối thiểu, hậu quả của SQLi không chỉ dừng ở việc đọc bảng: tuỳ cấu hình và quyền hạn, kẻ xấu có thể sửa/xoá cấu trúc bảng, đọc tệp trên máy chủ hoặc thậm chí thực thi lệnh hệ điều hành. Bạn sẽ học cách khoá chặt quyền tài khoản CSDL và dựng lớp kiểm đầu vào ở <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Bài 1.4</a>.</li>
</ul>

<div class="note-ct"><strong>Bài học từ một lỗ hổng thật của dự án sinh viên (phép tương tự) và kịch bản đồ án SQLi điển hình:</strong> xét một phép tương tự từ lỗ hổng thật trong một dự án web sinh viên (lỗ hổng luồng tải tệp lên ghi nhận ngày 14/11/2026 — phát hiện khi soạn khoá học và tái hiện trên lab cục bộ, chưa thấy bị khai thác trên thực tế): đường tải tệp chính đã có chốt kiểm tra kiểu tệp chặt chẽ, nhưng hai tuyến URL ký sẵn viết bổ sung về sau lại đi vòng qua chốt kiểm đó và tin thẳng <code>ContentType</code> do client gửi lên. Hãy hình dung đúng kịch bản y hệt với SQL injection trong một đồ án sinh viên điển hình như <strong>LabFlow</strong>: toàn bộ API cho sinh viên đều viết cẩn thận bằng Prisma Client, nhưng đêm trước buổi bảo vệ đồ án, một thành viên viết vội route báo cáo cho admin (<code>GET /admin/reports?keyword=...&amp;sort=...</code>) bằng raw SQL nối thẳng <code>LIKE '%...%'</code> và <code>ORDER BY</code> từ tham số truy vấn. Chỉ một route báo cáo viết vội đã vô hiệu hoá công sức của cả dự án và mở toang toàn bộ cơ sở dữ liệu — bảo mật phụ thuộc vào <strong>mọi</strong> nhánh code, không chỉ nhánh chính.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">CRUD thường ngày -&gt; Query builder của ORM hoặc PreparedStatement</div><div class="lz-nsub">Mặc định dùng hàm chuẩn của Prisma (<code>findUnique</code>, <code>findMany</code>), Spring Data JPA, hoặc placeholder (<code>$1</code> / <code>?</code>) của <code>pg</code>/<code>node:sqlite</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">SQL phức tạp -&gt; Chỉ dùng raw query có gắn thẻ</div><div class="lz-nsub">Dùng <code>prisma.$queryRaw&#96;...&#96;</code>, <code>Prisma.sql</code> và <code>Prisma.join</code>. Cấm tuyệt đối nối chuỗi trong <code>$queryRawUnsafe</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Định danh động -&gt; Danh sách trắng tĩnh (allowlist)</div><div class="lz-nsub">Ánh xạ cột <code>ORDER BY</code>, chiều sắp xếp hoặc tên bảng qua <code>Map</code>/<code>Set</code> viết cứng — không bao giờ ghép thẳng chữ từ request.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Giới hạn thiệt hại -&gt; Quyền tối thiểu &amp; kiểm hợp lệ</div><div class="lz-nsub">Kiểm kiểu dữ liệu đầu vào sớm và chạy ứng dụng bằng tài khoản CSDL ít quyền nhất (chi tiết ở <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Bài 1.4</a>).</div></div></div>
</div>

<p><strong>Kiến thức liên quan trong chương:</strong> SQL không phải thứ duy nhất bị chèn mã. Ở <a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Bài 1.2</a>, bạn sẽ thấy MongoDB và ORM vẫn dính NoSQL injection dù không có một dòng SQL nào; sang <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a> là cách dữ liệu đầu vào vượt ranh giới sang lệnh hệ điều hành và đường dẫn tệp; và <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Bài 1.4</a> gói trọn chiến lược phòng thủ nhiều lớp cho đầu vào.</p>

<h3>Viết test hồi quy tự động để lỗ hổng không quay lại</h3>
<p>Vá xong một lần là chưa hết việc — hai tháng sau, một đồng đội sửa lại bộ lọc tìm kiếm hoàn toàn có thể vô tình ghép chuỗi trở lại. Hãy thêm ngay bài kiểm thử hồi quy (regression test) vào bộ test tự động bằng <code>node:test</code> có sẵn của Node.js (đọc thêm khoá <a href="/courses/testing">Testing</a> nếu bạn muốn làm chủ kỹ thuật viết test):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 04-test-hoi-quy.mjs rồi chạy: node --test 04-test-hoi-quy.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

function createRoomRepo() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, password_hash TEXT, role TEXT);
    CREATE TABLE rooms (id INTEGER PRIMARY KEY, code TEXT, title TEXT);
    INSERT INTO users (email, password_hash, role) VALUES
      ('admin@labflow.local', 'hash_admin_9f8e7d', 'admin');
    INSERT INTO rooms (code, title) VALUES
      ('B301', 'Network Security Lab'),
      ('C105', 'Alpha Seminar');
  &#96;);

  const loginStmt = db.prepare(
    'SELECT id, email, role FROM users WHERE email = ? AND password_hash = ?'
  );
  const searchStmt = db.prepare('SELECT id, code, title FROM rooms WHERE title LIKE ?');
  const ALLOWED_SORT = new Map([
    ['code', 'code ASC'],
    ['title', 'title ASC'],
  ]);

  return {
    login(email, password) {
      return loginStmt.get(String(email ?? ''), String(password ?? '')) ?? null;
    },
    search(q) {
      return searchStmt.all('%' + String(q ?? '') + '%');
    },
    listSorted(sortKey = 'code') {
      const clause = ALLOWED_SORT.get(sortKey);
      if (!clause) throw new Error('INVALID_SORT');
      return db.prepare('SELECT code, title FROM rooms ORDER BY ' + clause).all();
    },
    close() {
      db.close();
    },
  };
}

test('blocks SQLi auth bypass payloads on login', () =&gt; {
  const repo = createRoomRepo();
  const payloads = [
    "admin@labflow.local' --",
    "' OR '1'='1' --",
    "admin@labflow.local' OR 1=1 --",
  ];
  for (const email of payloads) {
    assert.equal(repo.login(email, 'wrong'), null);
  }
  repo.close();
});

test('blocks UNION SQLi on room search and keeps normal search working', () =&gt; {
  const repo = createRoomRepo();
  assert.equal(repo.search('Lab').length, 1);
  assert.deepEqual(
    repo.search("' UNION SELECT id, email, password_hash FROM users --"),
    []
  );
  repo.close();
});

test('rejects non-allowlisted ORDER BY expressions', () =&gt; {
  const repo = createRoomRepo();
  assert.equal(repo.listSorted('title')[0].code, 'C105');
  assert.throws(() =&gt; repo.listSorted('code; DROP TABLE rooms --'), /INVALID_SORT/);
  assert.throws(() =&gt; repo.listSorted('toString'), /INVALID_SORT/);
  repo.close();
});</code></pre>

<div class="out">✔ blocks SQLi auth bypass payloads on login (0.779042ms)
✔ blocks UNION SQLi on room search and keeps normal search working (0.432125ms)
✔ rejects non-allowlisted ORDER BY expressions (0.326334ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 63.95775</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Luật cứng khi review Pull Request:</strong> người duyệt code luôn tìm ngay các từ khoá <code>$queryRawUnsafe</code>, <code>Prisma.raw</code>, <code>createNativeQuery</code>, <code>JpaSort.unsafe</code> hoặc phép nối chuỗi trong lệnh SQL. Kể cả API "chỉ dành cho admin nội bộ" cũng bị yêu cầu sửa ngay — rất nhiều vụ tấn công bắt đầu từ công cụ nội bộ.</li>
  <li><strong>Quét mã tĩnh tự động trong CI (SAST — Static Application Security Testing):</strong> đội ngũ gắn Semgrep hoặc CodeQL chạy tự động trên mỗi PR để báo đỏ ngay khi phát hiện mẫu nối chuỗi SQL trước cả khi senior vào đọc (bạn sẽ tự chạy các công cụ này ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>).</li>
  <li><strong>Không trả lỗi SQL thô ra trình duyệt:</strong> trả về lỗi kiểu <code>syntax error at or near ...</code> là biếu không cho kẻ xấu tên bảng và loại CSDL. Luôn ghi chi tiết vào log phía máy chủ và chỉ trả mã lỗi chung cho client (xem thêm <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>).</li>
  <li><strong>Các chỗ placeholder đơn lẻ chưa phủ hết:</strong>
    <strong><code>LIMIT</code>/<code>OFFSET</code></strong> — luôn ép và kiểm bằng <code>Number.isInteger()</code>, chặn số âm và đặt trần tối đa (ví dụ tối đa 100 dòng) để vừa chặn SQLi khi ghép chuỗi vừa tránh bị rút sạch bảng gây quá tải;
    <strong>danh sách <code>IN (...)</code> động</strong> — tuyệt đối không ghép mảng bằng <code>IN (&#36;{ids.join(',')})</code> khi dùng driver thường; thay vào đó hãy sinh dãy placeholder tương ứng (<code>?, ?, ?</code>) rồi bind từng giá trị, dùng <code>Prisma.join(ids)</code> trong Prisma, hoặc truyền mảng qua <code>WHERE id = ANY($1)</code> với PostgreSQL (<code>pg</code>);
    <strong>ký tự đại diện <code>LIKE</code></strong> — bind <code>'%' + q + '%'</code> đã chặn được SQLi, nhưng ký tự <code>%</code> và <code>_</code> trong input vẫn là wildcard, nên cần escape kèm mệnh đề <code>ESCAPE</code> khi muốn khớp nguyên văn.</li>
  <li><strong>Tài khoản CSDL quyền tối thiểu &amp; tài khoản chỉ đọc cho báo cáo:</strong> ứng dụng chính kết nối bằng một tài khoản riêng chỉ có quyền trên đúng các bảng cần dùng (không bao giờ dùng superuser, thu hồi <code>DROP</code>/<code>ALTER</code>). Các hệ thống báo cáo, thống kê còn được cấp riêng tài khoản <strong>read-only</strong> (chỉ đọc — chỉ <code>SELECT</code>, thường trỏ vào bản sao read replica) để dù có lỗ hổng ở câu truy vấn báo cáo cũng không thể sửa hay xoá dữ liệu thật.</li>
</ul>

<h4>Cách vá tận gốc vs. những cách "vá nhầm" chưa đủ (rất hay hỏi khi phỏng vấn)</h4>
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
      <td><strong>Truy vấn tham số hoá</strong> (<code>?</code>, <code>$1</code>, <code>PreparedStatement</code>, <code>prisma.$queryRaw&#96;...&#96;</code>)</td>
      <td><strong>Vá tận gốc</strong></td>
      <td>Tách hẳn cú pháp SQL và giá trị dữ liệu ở tầng engine/giao thức; an toàn với dấu nháy, ký tự đặc biệt lẫn giá trị số.</td>
    </tr>
    <tr>
      <td><strong>Danh sách trắng tĩnh + ép kiểu chặt cho cột số</strong> (<code>Map</code>/<code>Set</code>, <code>Number.isInteger</code>)</td>
      <td><strong>Vá tận gốc (định danh &amp; số)</strong></td>
      <td>Bắt buộc cho tên bảng, tên cột và <code>ASC</code>/<code>DESC</code> vì placeholder không thay được chúng; ép kiểu số nguyên chặt giúp chặn sớm dữ liệu rác trên cột số.</td>
    </tr>
    <tr>
      <td><strong>Escape thủ công</strong> (<code>replace("'", "''")</code>, <code>mysql_real_escape_string</code>)</td>
      <td><strong>Chưa đủ</strong></td>
      <td>Chỉ là giải pháp tạm dễ gãy: vô tác dụng hoàn toàn với cột số không có dấu nháy (<code>WHERE id = 1 OR 1=1</code>), dễ lệch bảng mã ký tự (charset), và chỉ cần quên gọi ở một chỗ là hở.</td>
    </tr>
    <tr>
      <td><strong>Stored procedure (thủ tục lưu trữ)</strong></td>
      <td><strong>Chỉ an toàn nếu bên trong có tham số hoá</strong></td>
      <td>Hiểu lầm rất phổ biến khi phỏng vấn là cứ dùng stored procedure sẽ hết SQLi. Nếu bên trong thủ tục vẫn nối chuỗi SQL động bằng <code>EXEC(@sql)</code> (SQL Server) hoặc <code>format()</code> không thoát đúng chuẩn (PostgreSQL), lỗ hổng vẫn còn nguyên.</td>
    </tr>
    <tr>
      <td><strong>WAF (Web Application Firewall)</strong></td>
      <td><strong>Chỉ là lớp phụ</strong></td>
      <td>Hữu ích như lớp phòng thủ bổ sung để cản bot quét ồn ào và câu giờ lúc ứng phó sự cố, nhưng kẻ tấn công thường vượt được luật WAF bằng mã hoá hoặc chú thích thay dấu cách (<code>UNION/**/SELECT</code>). Luôn phải vá ở mã nguồn.</td>
    </tr>
  </tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Vì sao truy vấn tham số hoá chặn được SQL injection còn lọc dấu nháy đơn <code>'</code> hay regex thì không?"</strong><br>
  <em>Cách trả lời ngắn:</em> truy vấn tham số hoá tách pha phân tích cú pháp SQL khỏi pha gắn dữ liệu ngay ở tầng engine hoặc giao thức CSDL. Cấu trúc câu lệnh được biên dịch trước rồi mới gắn giá trị người dùng vào dưới dạng dữ liệu thuần — dữ liệu không bao giờ bị phân tích lại thành cú pháp SQL, nên chặn được cả SQLi cột số không có dấu nháy (<code>1 OR 1=1</code>) mà vẫn giữ nguyên vẹn tên hợp lệ như <code>O'Brien</code>.</li>
  <li><strong>"Dự án đã dùng ORM như Prisma hay JPA/Hibernate thì có miễn nhiễm 100% với SQL injection không?"</strong><br>
  <em>Cách trả lời ngắn:</em> không. ORM chỉ tham số hoá cho các phương thức chuẩn của nó; lập trình viên vẫn tạo ra SQLi ngay khi dùng cửa thoát SQL thô như <code>$queryRawUnsafe</code>, <code>Prisma.raw(userInput)</code>, JPQL/<code>createNativeQuery</code> nối chuỗi, <code>JpaSort.unsafe</code>, hoặc truyền trực tiếp tên cột sắp xếp từ client mà không có danh sách trắng.</li>
  <li><strong>"Làm sao chống SQL injection khi người dùng được chọn cột sắp xếp <code>ORDER BY</code> động?"</strong><br>
  <em>Cách trả lời ngắn:</em> placeholder (<code>?</code> / <code>$1</code>) chỉ nhận giá trị dữ liệu, không thay được tên cột hay <code>ASC</code>/<code>DESC</code>. Phải ánh xạ tham số từ client qua một danh sách trắng tĩnh (<code>Map</code> hoặc <code>Set</code> viết cứng trong code) và từ chối mọi giá trị ngoài danh sách bằng HTTP <code>400</code>.</li>
  <li><strong>"Second-order SQL injection là gì, và vì sao tham số hoá ở bước <code>INSERT</code> ban đầu vẫn chưa đủ?"</strong><br>
  <em>Cách trả lời ngắn:</em> ở second-order SQLi, payload của kẻ xấu (ví dụ đổi tên hiển thị thành <code>admin' --</code>) được lưu hoàn toàn an toàn qua câu <code>INSERT</code> có tham số hoá — bước 1 không hề phát nổ. Lỗ hổng chỉ nổ ở bước 2 khi một chức năng khác (như đổi mật khẩu, cập nhật hồ sơ hay job báo cáo đêm) đọc chuỗi đó từ CSDL ra rồi nối thẳng vào một câu SQL mới vì nghĩ nhầm "dữ liệu nằm trong CSDL của mình thì đáng tin". Vì vậy phải tham số hoá <strong>mọi</strong> câu truy vấn, kể cả dữ liệu đọc ngược từ CSDL.</li>
  <li><strong>"Giả sử log hoặc hệ thống cảnh báo phát hiện lỗ hổng SQLi đã bị khai thác trên production. Bạn sẽ làm gì trước tiên?"</strong><br>
  <em>Cách trả lời ngắn:</em> xử lý theo đúng trình tự ứng phó sự cố (học sâu ở <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a>): (1) <strong>Cô lập ngay lập tức</strong> — chặn hoặc tắt endpoint lỗi (bằng rule proxy/WAF khẩn cấp, feature flag hoặc bản vá nóng) để cắt đứt rò rỉ dữ liệu mà vẫn giữ nguyên dấu vết log; (2) <strong>Đổi khoá &amp; thu hồi phiên</strong> — giả định mọi bảng mà tài khoản CSDL của app đọc được đều đã lộ, nên xoay vòng mật khẩu CSDL, API key, bí mật ký JWT, thu hồi phiên đang đăng nhập và yêu cầu đặt lại mật khẩu nếu lộ hash/token; (3) <strong>Rà soát log &amp; khoanh vùng thiệt hại</strong> — kiểm tra log ứng dụng, reverse proxy và query log của CSDL xem kẻ xấu đã đọc/sửa dữ liệu nào, có tạo thêm tài khoản admin hay cửa hậu không; (4) <strong>Vá dứt điểm &amp; phòng tái diễn</strong> — triển khai bản vá tham số hoá kèm test hồi quy, quét toàn repo tìm lỗi tương tự và thông báo cho các bên liên quan theo quy định.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Tạo thư mục <code>sqli-lab</code> trên máy bạn, chép <code>01-sqli-lo-hong.mjs</code> rồi chạy <code>node 01-sqli-lo-hong.mjs</code>. Tự thêm ca thử thứ 6 gửi <code>' OR '1'='1' --</code> vào <code>postLogin</code> và quan sát xem dòng tài khoản nào được trả ra đầu tiên.</li>
  <li>Chép và chạy <code>02-va-tham-so-hoa.mjs</code> để kiểm chứng mọi payload tấn công đều bị chặn trong khi đăng nhập đúng và tìm phòng vẫn hoạt động bình thường.</li>
  <li>Chép <code>04-test-hoi-quy.mjs</code> vào <code>sqli-lab</code> và chạy <code>node --test 04-test-hoi-quy.mjs</code> để thấy 3 test mẫu chạy xanh. Sau đó, tham khảo mẫu <code>ALLOWED_ORDER</code> trong <code>03-bay-order-by.mjs</code> để sửa <code>ALLOWED_SORT</code> trong <code>04-test-hoi-quy.mjs</code>: thêm <code>['code_desc', 'code DESC']</code> và <code>['title_desc', 'title DESC']</code> (giữ nguyên kiểu <code>Map</code> để chặn luôn <code>__proto__</code> và <code>toString</code>).</li>
  <li>Vẫn trong <code>04-test-hoi-quy.mjs</code>, viết thêm ca test thứ 4 kiểm tra <code>listSorted('__proto__')</code> ném lỗi <code>INVALID_SORT</code> và <code>listSorted('code_desc')</code> trả <code>C105</code> đứng đầu, rồi chạy lại <code>node --test 04-test-hoi-quy.mjs</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> lệnh <code>node --test 04-test-hoi-quy.mjs</code> in ra <code>tests 4</code>, <code>pass 4</code>, <code>fail 0</code>, và mọi payload SQLi bắn vào bản đã vá đều trả về <code>401</code>, <code>[]</code> hoặc ném lỗi <code>INVALID_SORT</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SQL injection (SQLi — chèn mã SQL, CWE-89)</span><span class="v">Lỗ hổng xảy ra khi dữ liệu không tin cậy làm thay đổi cấu trúc câu lệnh SQL do bị nối thẳng vào chuỗi lệnh.</span></div>
  <div class="kv"><span class="k">Parameterized query / Prepared statement (truy vấn tham số hoá / câu lệnh chuẩn bị sẵn)</span><span class="v">Truy vấn gửi khung SQL chứa vị trí giữ chỗ (<code>?</code> hoặc <code>$1</code>) để phân tích trước, rồi gắn giá trị người dùng riêng biệt dưới dạng dữ liệu thuần.</span></div>
  <div class="kv"><span class="k">Placeholder (vị trí giữ chỗ)</span><span class="v">Ký hiệu đánh dấu ô dữ liệu (<code>?</code> trong SQLite/MySQL/JDBC, <code>$1</code> trong PostgreSQL) — chỉ nhận giá trị, không thay được tên cột hay tên bảng.</span></div>
  <div class="kv"><span class="k">UNION-based SQLi (SQLi ghép kết quả)</span><span class="v">Kỹ thuật nối thêm <code>UNION SELECT</code> để gộp dữ liệu từ bảng khác vào ngay phản hồi HTTP bình thường của API.</span></div>
  <div class="kv"><span class="k">Blind SQLi (SQLi mù)</span><span class="v">Kỹ thuật khai thác khi ứng dụng không in dữ liệu hay lỗi ra màn hình; kẻ xấu suy luận từng ký tự qua phản ứng Đúng/Sai (boolean-based) hoặc thời gian trễ (time-based).</span></div>
  <div class="kv"><span class="k">Second-order SQLi (SQLi bậc hai)</span><span class="v">Payload được lưu an toàn bằng truy vấn tham số hoá ở bước đầu, nhưng sau đó bị chức năng khác đọc từ CSDL ra rồi nối chuỗi vào câu SQL thứ hai.</span></div>
  <div class="kv"><span class="k">Allowlist (danh sách trắng)</span><span class="v">Danh sách cố định các giá trị hợp lệ được viết cứng trong mã nguồn (như tên cột <code>ORDER BY</code>); mọi giá trị khác đều bị từ chối mặc định.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>SQL injection chỉ có một nguyên nhân gốc duy nhất: trộn <strong>dữ liệu (data)</strong> chưa tin cậy với <strong>mã lệnh (code)</strong> SQL vào chung một chuỗi trước khi CSDL phân tích cú pháp.</li>
  <li>Lọc theo danh sách đen (xoá <code>'</code> hay dùng regex chặn <code>SELECT</code>) luôn thất bại — SQLi trên cột số không cần dấu nháy đơn nào, còn bộ lọc lại làm hỏng dữ liệu hợp lệ.</li>
  <li>Truy vấn tham số hoá (<code>?</code>, <code>$1</code>, <code>PreparedStatement</code>, <code>prisma.$queryRaw&#96;...&#96;</code>) xử lý tận gốc bằng cách khoá cứng cấu trúc câu lệnh trước khi gắn dữ liệu.</li>
  <li>Placeholder không dùng được cho tên bảng, tên cột hay mệnh đề <code>ORDER BY</code> — luôn ánh xạ các định danh SQL động qua danh sách trắng tĩnh.</li>
  <li>Dùng ORM như Prisma hay JPA không tự động miễn nhiễm: phải kiểm soát chặt mọi chỗ gọi <code>$queryRawUnsafe</code>, <code>Prisma.raw</code>, native query và <code>Sort</code> động.</li>
  <li>Khoá chặt bản vá bằng bài test hồi quy chạy trong CI cùng tài khoản CSDL quyền tối thiểu để một lần sửa vội không làm lỗ hổng quay lại.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP SQL Injection Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu tham khảo chuẩn nhất cho lập trình viên về truy vấn tham số hoá, bẫy ORM, danh sách trắng và phòng thủ nhiều lớp.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/sql-injection" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy: SQL Injection</span><span class="lc-sub">Kho bài thực hành miễn phí và uy tín về UNION, blind và error-based SQL injection trên môi trường phòng thí nghiệm an toàn.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/89.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-89: SQL Injection</span><span class="lc-sub">Đặc tả chính thức về nhóm lỗ hổng SQL injection (được tham chiếu trong các CVE lớn như CVE-2023-34362 của MOVEit).</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 1.2 — Injection trên NoSQL và ORM</span><span class="lc-sub">Xem cách kẻ tấn công chèn toán tử $ne vào MongoDB ngay cả khi ứng dụng không dùng một dòng SQL nào.</span></span>
</a>
<a class="link-card" href="/courses/prisma-orm">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Prisma ORM</span><span class="lc-sub">Học sâu về schema, truy vấn an toàn kiểu và các hàm trợ giúp raw SQL của Prisma trong dự án Node.js + PostgreSQL.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — NoSQL and ORM injection|||1.2 — Injection trên NoSQL và ORM",
      slug: "sec-1-2-nosql",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu bản chất NoSQL và ORM injection (toán tử $ne/$regex trong MongoDB, truyền object từ request vào Prisma/Mongoose/Spring Data), tự tay khai thác và vá bằng kiểm kiểu runtime, DTO danh sách trắng và test hồi quy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · Injection</span>
<h2>You can still get injected without a single line of SQL</h2>
<p class="lead">After <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>, many developers breathe a sigh of relief: <em>"I use MongoDB — there is no SQL!"</em> or <em>"I use Prisma ORM — every query is already parameterized!"</em> Both beliefs break down the moment your server passes an unvalidated object from <code>req.body</code> or <code>req.query</code> straight into a database filter. In this lesson you will watch a MongoDB <code>$ne</code> operator bypass login, watch <code>$regex</code> extract a secret reset token character by character, watch a 100% parameterized mini-ORM leak another user's secret through a relational filter, and then fix every pattern cleanly in Node.js, Prisma, Mongoose, and Spring Boot.</p>

<div class="callout warn"><strong>Ethical boundary reminder:</strong> every attack payload in this lesson runs strictly inside local Node.js scripts on your own machine (in-memory arrays and an in-memory SQLite database) or against your local lab at <code>127.0.0.1</code> from <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a>. Never send NoSQL or ORM operator payloads to any website, API, or school portal you do not own with explicit written permission.</div>

<h3>The core idea: smuggling a rule card into a data slot</h3>
<p>In <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>, SQL injection happened because user text broke out of a string quote and rewrote an SQL sentence. <strong>NoSQL and ORM injection</strong> — catalogued under <strong>CWE-943</strong> (<em>Improper Neutralization of Special Elements in Data Query Logic</em>) and grouped under <strong>OWASP A05:2025 Injection</strong> (previously A03:2021) — breaks the exact same boundary between <strong>data</strong> and <strong>query logic</strong>, except it does not need quotes or SQL syntax at all.</p>
<p>Picture a dorm security gate that checks visitors using a structured two-slot card tray instead of handwritten sentences: <code>{ "email": [slot 1], "passcode": [slot 2] }</code>. Normally, a student drops a plain blue text slip (<code>"123456"</code>) into the passcode slot. Now imagine an attacker slips a special <strong>rule card</strong> into that exact same slot: <code>{ "$ne": "" }</code> — meaning <em>"match any passcode that is NOT empty."</em> Because the scanner reads both plain text slips and rule cards out of the same slot, and the receptionist never checked <em>"is the visitor handing me a plain text slip or a rule card?"</em>, the gate unlocks immediately.</p>
<p>That is literally how MongoDB (and rich query-object ORMs like Prisma, Mongoose, TypeORM, or Sequelize) get injected. Instead of concatenating strings, the backend builds a <strong>query object</strong> in JavaScript/JSON and drops <code>req.body.password</code> or <code>req.body.filter</code> right inside it. When an HTTP client sends JSON — or a bracketed URL query string — the request parser happily constructs a nested JavaScript object instead of a string. The database engine sees an operator object and executes it as query logic.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-2-nosql-a1.webp?v=2" alt="Visual comparison between passing an untrusted JSON object directly into a NoSQL or ORM query filter where an operator key unlocks every document, and placing a strict runtime type gate in front of the database that only allows plain primitive values through."></p>
<p><em>Above:</em> the top band shows what happens when an untrusted JSON object enters a database filter unchecked — a red logic-operator key unlocks every document drawer. The bottom band shows a strict runtime type gate standing before the database: only plain primitive values glide through while operator objects bounce off.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Attacker sends a JSON object</span><span class="lz-d">Instead of a string password, the client sends <code>{"email":"admin@labflow.local","password":{"$ne":""}}</code> (or query string <code>password[$ne]=x</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Parser builds a nested object</span><span class="lz-d"><code>express.json()</code> (or Express 4's extended query parser <code>qs</code>) turns that input into a real JS object: <code>{ $ne: "" }</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Backend skips runtime type checks</span><span class="lz-d">The route passes <code>{ email: body.email, passwordHash: body.password }</code> directly into <code>users.findOne(...)</code> without verifying <code>typeof === 'string'</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">MongoDB evaluates the operator</span><span class="lz-d">MongoDB treats <code>$ne</code> as the "not equal" operator. Because admin's stored hash is not empty, the filter matches and logs the attacker in as admin.</span></div>
</div>

<h3>See it on your machine: $ne login bypass, query strings, and blind $regex</h3>
<p>Let us run a self-contained Node.js script with zero external packages installed. To make the database engine's behaviour completely transparent, Demo 1 includes a 15-line mini MongoDB matcher (<code>matchesCondition</code>) that evaluates the real MongoDB operators <code>$ne</code>, <code>$eq</code>, <code>$gt</code>, <code>$regex</code>, <code>$in</code>, and <code>$exists</code>, plus a mini extended query parser (<code>parseExtendedQuery</code>) showing how Express 4's default <code>qs</code> parser turns <code>?password[$ne]=anything</code> into a nested object automatically.</p>
<p><em>Note on Express 4 vs. Express 5:</em> in Express 4, the default <code>query parser</code> setting is <code>'extended'</code> (powered by <code>qs</code>), which parses bracket notation in URL query strings (<code>req.query</code>) like <code>?password[$ne]=1</code> into nested objects automatically. In Express 5, the default changed to <code>'simple'</code> (Node's built-in <code>querystring</code>, which keeps keys flat as strings) — yet many apps explicitly re-enable <code>'extended'</code> for nested filters. Separately, <code>application/x-www-form-urlencoded</code> POST bodies (<code>req.body</code>) are controlled by <code>express.urlencoded({ extended: true | false })</code> — independent of <code>query parser</code> — and <code>express.json()</code> <strong>always</strong> parses nested objects in JSON bodies across every Express version.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 01-nosql-operator-lo-hong.mjs and run: node 01-nosql-operator-lo-hong.mjs</span>

<span class="tok-comment">// Simulated MongoDB "users" collection (runs strictly in memory)</span>
const usersCollection = [
  {
    _id: 'u1',
    email: 'admin@labflow.local',
    passwordHash: 'demo_argon2:AdminPass#2026',
    role: 'admin',
    resetToken: 'rt_94k2x',
  },
  {
    _id: 'u2',
    email: 'cuong@labflow.local',
    passwordHash: 'demo_argon2:StudentPass#2026',
    role: 'student',
    resetToken: 'rt_11m8p',
  },
];

<span class="tok-comment">// Minimal MongoDB query matcher showing how the engine evaluates $ne, $gt, $regex...</span>
function matchesCondition(fieldValue, condition) {
  if (condition !== null &amp;&amp; typeof condition === 'object' &amp;&amp; !Array.isArray(condition)) {
    for (const [op, operand] of Object.entries(condition)) {
      if (op === '$ne' &amp;&amp; !(fieldValue !== operand)) return false;
      else if (op === '$eq' &amp;&amp; !(fieldValue === operand)) return false;
      else if (op === '$gt' &amp;&amp; !(typeof fieldValue === typeof operand &amp;&amp; fieldValue &gt; operand)) return false;
      else if (op === '$regex' &amp;&amp; !(typeof fieldValue === 'string' &amp;&amp; new RegExp(operand).test(fieldValue))) return false;
      else if (op === '$in' &amp;&amp; !(Array.isArray(operand) &amp;&amp; operand.includes(fieldValue))) return false;
      else if (op === '$exists' &amp;&amp; !((fieldValue !== undefined) === Boolean(operand))) return false;
      else if (!['$ne', '$eq', '$gt', '$regex', '$in', '$exists'].includes(op)) return false;
    }
    return true;
  }
  return fieldValue === condition;
}

function findOne(collection, filter) {
  return (
    collection.find((doc) =&gt;
      Object.entries(filter).every(([field, cond]) =&gt; matchesCondition(doc[field], cond))
    ) ?? null
  );
}

<span class="tok-comment">// Simulates Express 4 extended query parser (qs): turns ?a[$ne]=x into { a: { $ne: 'x' } }</span>
function parseExtendedQuery(queryString) {
  const result = {};
  for (const [rawKey, value] of new URLSearchParams(queryString)) {
    const bracket = rawKey.match(/^([^[]+)&#92;[([^&#92;]]+)&#92;]$/);
    if (bracket) {
      const [, field, nestedKey] = bracket;
      result[field] = { ...(result[field] ?? {}), [nestedKey]: value };
    } else {
      result[rawKey] = value;
    }
  }
  return result;
}

<span class="tok-comment">// VULNERABLE #1: Passes password field from JSON body straight into MongoDB filter without type check</span>
function postLoginVulnerable(rawJsonBody) {
  const body = JSON.parse(rawJsonBody);
  const filter = { email: body.email, passwordHash: body.password };
  console.log('[Mongo filter /login]', JSON.stringify(filter));
  const user = findOne(usersCollection, filter);
  return user
    ? { status: 200, body: { ok: true, user: { email: user.email, role: user.role } } }
    : { status: 401, body: { ok: false, error: 'Invalid credentials' } };
}

<span class="tok-comment">// VULNERABLE #2: Passes parsed req.query object straight into MongoDB filter</span>
function getLoginQueryVulnerable(queryString) {
  const query = parseExtendedQuery(queryString);
  const filter = { email: query.email, passwordHash: query.password };
  console.log('[Mongo filter /query]', JSON.stringify(filter));
  const user = findOne(usersCollection, filter);
  return user
    ? { status: 200, body: { ok: true, user: { email: user.email, role: user.role } } }
    : { status: 401, body: { ok: false, error: 'Invalid credentials' } };
}

<span class="tok-comment">// VULNERABLE #3: Dynamic filter on resetToken enables Blind NoSQLi via $regex</span>
function postVerifyResetTokenVulnerable(rawJsonBody) {
  const body = JSON.parse(rawJsonBody);
  const filter = { email: body.email, resetToken: body.token };
  const user = findOne(usersCollection, filter);
  return user
    ? { status: 200, body: { valid: true } }
    : { status: 400, body: { valid: false } };
}

console.log('=== 1. Normal login with wrong password ===');
console.log(
  JSON.stringify(
    postLoginVulnerable('{"email":"admin@labflow.local","password":"wrong"}')
  )
);

console.log('&#92;n=== 2. NoSQL injection via JSON body ($ne operator) ===');
console.log(
  JSON.stringify(
    postLoginVulnerable('{"email":"admin@labflow.local","password":{"$ne":""}}')
  )
);

console.log('&#92;n=== 3. NoSQL injection via URL query string (bracket syntax) ===');
console.log(
  JSON.stringify(
    getLoginQueryVulnerable('email=admin@labflow.local&amp;password[$ne]=anything')
  )
);

console.log('&#92;n=== 4. Blind NoSQL injection leaking resetToken with $regex ===');
for (const prefix of ['^rt_0', '^rt_9', '^rt_94', '^rt_94k']) {
  const res = postVerifyResetTokenVulnerable(
    JSON.stringify({ email: 'admin@labflow.local', token: { $regex: prefix } })
  );
  console.log(&#96;Probe &#36;{prefix.padEnd(8)} -&gt;&#96;, JSON.stringify(res));
}</code></pre>

<div class="out">=== 1. Normal login with wrong password ===
[Mongo filter /login] {"email":"admin@labflow.local","passwordHash":"wrong"}
{"status":401,"body":{"ok":false,"error":"Invalid credentials"}}

=== 2. NoSQL injection via JSON body ($ne operator) ===
[Mongo filter /login] {"email":"admin@labflow.local","passwordHash":{"$ne":""}}
{"status":200,"body":{"ok":true,"user":{"email":"admin@labflow.local","role":"admin"}}}

=== 3. NoSQL injection via URL query string (bracket syntax) ===
[Mongo filter /query] {"email":"admin@labflow.local","passwordHash":{"$ne":"anything"}}
{"status":200,"body":{"ok":true,"user":{"email":"admin@labflow.local","role":"admin"}}}

=== 4. Blind NoSQL injection leaking resetToken with $regex ===
Probe ^rt_0    -&gt; {"status":400,"body":{"valid":false}}
Probe ^rt_9    -&gt; {"status":200,"body":{"valid":true}}
Probe ^rt_94   -&gt; {"status":200,"body":{"valid":true}}
Probe ^rt_94k  -&gt; {"status":200,"body":{"valid":true}}</div>

<p>Read every single line of that output — there is not one single quote, semicolon, or SQL keyword anywhere, yet the system fell apart in three different ways:</p>
<ul>
  <li><strong>Case 2 (JSON body <code>$ne</code>):</strong> the client sent an object <code>{"$ne":""}</code> where the developer assumed a string. The filter became <em>"find the user with <code>email = admin@labflow.local</code> whose <code>passwordHash</code> is not empty"</em> — immediately returning <code>200</code> with <code>"role":"admin"</code>. Even worse, sending <code>{"email":{"$ne":""},"password":{"$ne":""}}</code> logs in as the very first user in the collection without even knowing an email address!</li>
  <li><strong>Case 3 (URL query string and form-urlencoded bracket injection):</strong> even on endpoints that do <strong>not</strong> accept JSON bodies, bracket syntax still creates nested objects through two independent Express settings: on URL query strings (<code>req.query</code>), Express 4's default <code>query parser</code> (<code>'extended'</code>, powered by <code>qs</code>) converts <code>?password[$ne]=anything</code> into <code>{ "$ne": "anything" }</code>; and on <code>application/x-www-form-urlencoded</code> POST bodies (<code>req.body</code>), <code>express.urlencoded({ extended: true })</code> independently uses <code>qs</code> and performs the exact same bracket-to-object conversion unless you configure <code>{ extended: false }</code>.</li>
  <li><strong>Case 4 (Blind NoSQL injection via <code>$regex</code>):</strong> look at the password-reset verification endpoint. It never prints <code>resetToken</code> in the response — it only returns <code>valid: true</code> or <code>valid: false</code>. By sending <code>{"$regex":"^rt_0"}</code>, <code>{"$regex":"^rt_1"}</code>… until <code>{"$regex":"^rt_9"}</code> flips to <code>200</code>, the attacker extracts the entire reset token one character at a time.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Probe prefix with ^ anchor</span><span class="lz-d">Send <code>{"token":{"$regex":"^rt_0"}}</code>, <code>^rt_1</code>… watching for HTTP <code>200</code> (<code>valid: true</code>) vs. <code>400</code> (<code>valid: false</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Lock in the matching character</span><span class="lz-d"><code>^rt_9</code> returns <code>200</code>, so the character after <code>rt_</code> is guaranteed to be <code>9</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Extend prefix until full token</span><span class="lz-d">Test <code>^rt_90</code>…<code>^rt_94</code> -&gt; <code>^rt_94k</code> -&gt; <code>^rt_94k2x$</code> (<code>$</code> confirms the end). A short script finishes a 32-character token in seconds.</span></div>
</div>

<p>Notice one more MongoDB danger that mirrors classic string concatenation: <strong>server-side JavaScript injection via <code>$where</code></strong>. MongoDB supports a legacy operator called <code>$where</code> (as well as <code>$function</code>) that executes a JavaScript expression inside the database server. If an app ever builds <code>{ $where: "this.email == '" + email + "'" }</code>, an attacker sends <code>' || '1'=='1</code> (exact same string-breakout pattern as SQLi, except in JavaScript!) to bypass authentication or leak fields via timing delays. The rule is simple: <strong>never pass user input to <code>$where</code> or <code>$function</code></strong>, and disable server-side JavaScript in MongoDB configuration (<code>security.javascriptEnabled: false</code>) whenever your app does not need it.</p>

<p>Here is a quick cheat sheet of the MongoDB operators you must recognise immediately in security logs and pentest reports:</p>
<table>
  <thead>
    <tr>
      <th>Operator</th>
      <th>Normal MongoDB meaning</th>
      <th>How attackers abuse it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>$ne</code></td>
      <td>Not equal (<code>!=</code>)</td>
      <td><code>{"password":{"$ne":""}}</code> bypasses equality checks and logs in without a password.</td>
    </tr>
    <tr>
      <td><code>$gt</code> / <code>$gte</code></td>
      <td>Greater than (<code>&gt;</code>)</td>
      <td><code>{"password":{"$gt":""}}</code> matches every non-empty string — classic bypass when <code>$ne</code> is blocked.</td>
    </tr>
    <tr>
      <td><code>$regex</code></td>
      <td>Regular expression match</td>
      <td>Extracts secret tokens or usernames character by character (Blind NoSQLi) — or triggers ReDoS CPU spikes (covered in <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Lesson 6.4</a>).</td>
    </tr>
    <tr>
      <td><code>$in</code> / <code>$nin</code></td>
      <td>Matches any / none in array</td>
      <td>Tests lists of candidate admin emails or bypasses exclusions.</td>
    </tr>
    <tr>
      <td><code>$exists</code></td>
      <td>Checks whether field exists</td>
      <td><code>{"mfaSecret":{"$exists":true}}</code> probes hidden schema fields on documents.</td>
    </tr>
    <tr>
      <td><code>$where</code></td>
      <td>Runs JS expression on DB server</td>
      <td>Enables full JavaScript syntax injection if user input is concatenated into the expression string.</td>
    </tr>
  </tbody>
</table>

<h3>Fixing NoSQL injection at the root: runtime type checks and safe comparisons</h3>
<p>Why did Demo 1 fail? Because JavaScript is dynamically typed: a variable named <code>password</code> can hold a string <code>"abc"</code> on one request and an object <code>{ $ne: "" }</code> on the next. The root cure has two layers:</p>
<ol>
  <li><strong>Enforce primitive types at runtime before data touches the database:</strong> validate every incoming request with a schema library (like <strong>Zod</strong> in Node.js/TypeScript or <strong>Bean Validation</strong> DTOs in Spring Boot) or an explicit <code>typeof value === 'string'</code> check. Reject any object, array, or unexpected type immediately with HTTP <code>400 Bad Request</code>.</li>
  <li><strong>Never match passwords or reset tokens inside a database query filter:</strong> query the database strictly by a validated primitive key (for example, <code>{ email: { $eq: email } }</code> — wrapping in <code>$eq</code> makes intent explicit). The client always sends the plaintext <code>password</code> over HTTPS — <strong>never</strong> <code>passwordHash</code> (accepting a hash from the client creates a <em>pass-the-hash</em> vulnerability where anyone who leaks the DB hash can log in directly). On the server, verify <code>password</code> against <code>user.passwordHash</code> using <code>argon2.verify</code>/<code>bcrypt.compare</code> (see Part A below and <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Lesson 4.1</a>; Demo 2 uses a zero-dependency placeholder <code>verifyPasswordDemo</code> so you can run it immediately without <code>npm install</code>). For password reset tokens, store only a cryptographic hash (e.g. SHA-256) in the database and compare hashes in application code with constant-time <code>crypto.timingSafeEqual</code>.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 02-va-nosql-type-check.mjs and run: node 02-va-nosql-type-check.mjs</span>
import { createHash, timingSafeEqual } from 'node:crypto';

<span class="tok-comment">// Hash reset tokens with SHA-256 so the DB never stores raw reset tokens</span>
function hashToken(token) {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

const usersCollection = [
  {
    _id: 'u1',
    email: 'admin@labflow.local',
    passwordHash: 'demo_argon2:AdminPass#2026',
    role: 'admin',
    resetTokenHash: hashToken('rt_94k2x'),
  },
  {
    _id: 'u2',
    email: 'cuong@labflow.local',
    passwordHash: 'demo_argon2:StudentPass#2026',
    role: 'student',
    resetTokenHash: hashToken('rt_11m8p'),
  },
];

function matchesCondition(fieldValue, condition) {
  if (condition !== null &amp;&amp; typeof condition === 'object' &amp;&amp; !Array.isArray(condition)) {
    for (const [op, operand] of Object.entries(condition)) {
      if (op === '$ne' &amp;&amp; !(fieldValue !== operand)) return false;
      else if (op === '$eq' &amp;&amp; !(fieldValue === operand)) return false;
      else if (op === '$regex' &amp;&amp; !(typeof fieldValue === 'string' &amp;&amp; new RegExp(operand).test(fieldValue))) return false;
      else if (!['$ne', '$eq', '$regex'].includes(op)) return false;
    }
    return true;
  }
  return fieldValue === condition;
}

function findOne(collection, filter) {
  return (
    collection.find((doc) =&gt;
      Object.entries(filter).every(([field, cond]) =&gt; matchesCondition(doc[field], cond))
    ) ?? null
  );
}

<span class="tok-comment">// Strict runtime type guard (equivalent to Zod z.string().min(1).max(200))</span>
function requirePlainString(value, fieldName) {
  if (typeof value !== 'string' || value.length === 0 || value.length &gt; 200) {
    throw new Error(&#96;INVALID_FIELD:&#36;{fieldName}&#96;);
  }
  return value;
}

<span class="tok-comment">// Demo-only stand-in for await argon2.verify(user.passwordHash, password) (see Part A &amp; Lesson 4.1)</span>
<span class="tok-comment">// Client always sends plaintext password over HTTPS, never passwordHash</span>
function verifyPasswordDemo(storedHash, plainPassword) {
  return storedHash === &#96;demo_argon2:&#36;{plainPassword}&#96;;
}

<span class="tok-comment">// Constant-time comparison reserved for verifying reset token digests</span>
function safeEqual(a, b) {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  return bufA.length === bufB.length &amp;&amp; timingSafeEqual(bufA, bufB);
}

<span class="tok-comment">// FIXED #1: Enforce plain strings for email &amp; password, query only by email ($eq), verify password in app code</span>
function postLoginSafe(rawJsonBody) {
  let email, password;
  try {
    const body = JSON.parse(rawJsonBody);
    email = requirePlainString(body?.email, 'email');
    password = requirePlainString(body?.password, 'password');
  } catch (err) {
    return { status: 400, body: { ok: false, error: err.message } };
  }

  const user = findOne(usersCollection, { email: { $eq: email } });
  if (!user || !verifyPasswordDemo(user.passwordHash, password)) {
    return { status: 401, body: { ok: false, error: 'Invalid credentials' } };
  }
  return { status: 200, body: { ok: true, user: { email: user.email, role: user.role } } };
}

<span class="tok-comment">// FIXED #2: Enforce plain strings, hash submitted token, and compare against resetTokenHash with timingSafeEqual</span>
function postVerifyResetTokenSafe(rawJsonBody) {
  let email, token;
  try {
    const body = JSON.parse(rawJsonBody);
    email = requirePlainString(body?.email, 'email');
    token = requirePlainString(body?.token, 'token');
  } catch (err) {
    return { status: 400, body: { valid: false, error: err.message } };
  }

  const user = findOne(usersCollection, { email: { $eq: email } });
  const ok = Boolean(user &amp;&amp; safeEqual(user.resetTokenHash, hashToken(token)));
  return ok ? { status: 200, body: { valid: true } } : { status: 400, body: { valid: false } };
}

console.log('=== 1. Valid student login still works ===');
console.log(
  JSON.stringify(
    postLoginSafe('{"email":"cuong@labflow.local","password":"StudentPass#2026"}')
  )
);

console.log('&#92;n=== 2. Same $ne operator payload is rejected with 400 ===');
console.log(
  JSON.stringify(
    postLoginSafe('{"email":"admin@labflow.local","password":{"$ne":""}}')
  )
);

console.log('&#92;n=== 3. Same $regex blind payload is rejected with 400 ===');
console.log(
  JSON.stringify(
    postVerifyResetTokenSafe('{"email":"admin@labflow.local","token":{"$regex":"^rt_9"}}')
  )
);

console.log('&#92;n=== 4. Exact valid resetToken still passes ===');
console.log(
  JSON.stringify(
    postVerifyResetTokenSafe('{"email":"admin@labflow.local","token":"rt_94k2x"}')
  )
);</code></pre>

<div class="out">=== 1. Valid student login still works ===
{"status":200,"body":{"ok":true,"user":{"email":"cuong@labflow.local","role":"student"}}}

=== 2. Same $ne operator payload is rejected with 400 ===
{"status":400,"body":{"ok":false,"error":"INVALID_FIELD:password"}}

=== 3. Same $regex blind payload is rejected with 400 ===
{"status":400,"body":{"valid":false,"error":"INVALID_FIELD:token"}}

=== 4. Exact valid resetToken still passes ===
{"status":200,"body":{"valid":true}}</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I use TypeScript (<code>const { email, password } = req.body as LoginBody</code>), so <code>password</code> is guaranteed to be a string!"</strong> This is one of the most expensive misconceptions in Node.js + TypeScript codebases. TypeScript types exist <strong>only at compile time</strong> — when <code>tsc</code> compiles your code to JavaScript, every <code>interface</code> and <code>as LoginBody</code> assertion is completely erased. At runtime, Express still hands you whatever JSON object the attacker sent, including <code>{ "$ne": "" }</code>. A TypeScript type annotation does zero runtime validation; you must always validate untrusted HTTP input at runtime with Zod (or an explicit <code>typeof</code> guard).</p></div>

<h3>ORM injection: how Prisma, Sequelize, and TypeORM leak secrets even with 100% parameterized SQL</h3>
<p>Now suppose you are building your project on <strong>PostgreSQL + Prisma ORM</strong> (no MongoDB anywhere). Could you still get hit by object-based query injection? <strong>Yes — and it happens surprisingly often.</strong></p>
<p>Here is the everyday scenario: the frontend wants a "flexible filter bar" for lab bookings (<code>POST /api/bookings/search</code> or <code>GET /api/bookings?filter=...</code>). To save time, the backend developer passes the client's filter object directly into the ORM in one of two dangerous ways: (1) <code>prisma.booking.findMany({ where: req.body.filter })</code> with no pinned owner, or (2) spreading the filter after a pinned owner: <code>where: { userId: currentUser.id, ...req.body.filter }</code>. Note the subtle detail in case (2): if <code>userId</code> stayed pinned to the caller, filtering on <code>user.reset_token</code> would only inspect the caller's own row — but because <code>...req.body.filter</code> comes <em>after</em> <code>userId</code>, the attacker simply includes <code>"userId": { "not": 0 }</code> to overwrite and unpin ownership first, and <em>then</em> probes the admin's relation!</p>
<p>Watch what happens next across all four layers — even though the ORM generates <strong>100% parameterized SQL</strong> with zero SQL injection:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Client JSON</span><span class="lz-v">Attacker sends a nested relational filter: <code>{ "user": { "role": "admin", "reset_token": { "startsWith": "rt_7" } } }</code> (adding <code>"userId": { "not": 0 }</code> as well if the route pinned <code>userId</code> before a spread) — no <code>$</code> sign, no SQL quotes!</span></div>
  <div class="lz-layer"><span class="lz-k">2. Backend Route</span><span class="lz-v">Passes <code>req.body.filter</code> straight into <code>where: req.body.filter</code> (no pinned owner), or spreads <code>{ userId: req.user.id, ...req.body.filter }</code> where the attacker's <code>userId: { not: 0 }</code> unpins ownership first.</span></div>
  <div class="lz-layer"><span class="lz-k">3. ORM Compiler</span><span class="lz-v">The ORM faithfully translates <code>user.reset_token.startsWith</code> into a valid, parameterized <code>JOIN users u ... WHERE u.reset_token LIKE ?</code> with <code>["rt_7%"]</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Blind Leak</span><span class="lz-v">The API returns 1 booking when the prefix matches and 0 bookings when it does not. The attacker extracts admin's <code>reset_token</code> character by character — without a single SQLi!</span></div>
</div>

<p>Let us prove this on your own machine with real <code>node:sqlite</code>! Demo 3 builds a tiny parameterized mini-ORM that compiles Prisma-style <code>where</code> objects (supporting <code>startsWith</code>, <code>not</code>, and the <code>user</code> relation) into 100% parameterized SQL with <code>?</code> placeholders. Watch the printed <code>[ORM SQL]</code> lines — every query is cleanly parameterized, yet both attacks succeed until we switch to an explicit DTO allowlist:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 03-orm-filter-leak.mjs and run: node 03-orm-filter-leak.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL,
    role TEXT NOT NULL,
    reset_token TEXT NOT NULL
  );
  CREATE TABLE bookings (
    id INTEGER PRIMARY KEY,
    room_code TEXT NOT NULL,
    status TEXT NOT NULL,
    user_id INTEGER NOT NULL REFERENCES users(id)
  );
  INSERT INTO users (id, email, role, reset_token) VALUES
    (1, 'admin@labflow.local', 'admin', 'rt_78qz'),
    (2, 'cuong@labflow.local', 'student', 'rt_11ab');
  INSERT INTO bookings (id, room_code, status, user_id) VALUES
    (101, 'B301', 'approved', 1),
    (102, 'B302', 'pending', 2);
&#96;);

<span class="tok-comment">// Mini-ORM mimicking Prisma "where": emits 100% parameterized SQL (ZERO SQL injection)</span>
const BOOKING_COLS = new Set(['id', 'room_code', 'status', 'user_id']);
const USER_COLS = new Set(['id', 'email', 'role', 'reset_token']);

function compileFilter(alias, allowedCols, filterObj, clauses, params) {
  for (const [key, val] of Object.entries(filterObj)) {
    if (!allowedCols.has(key)) throw new Error('Unknown column: ' + key);
    if (val !== null &amp;&amp; typeof val === 'object') {
      if (typeof val.startsWith === 'string') {
        clauses.push(&#96;&#36;{alias}.&#36;{key} LIKE ?&#96;);
        params.push(val.startsWith + '%');
      } else if (val.not !== undefined) {
        clauses.push(&#96;&#36;{alias}.&#36;{key} != ?&#96;);
        params.push(val.not);
      }
    } else {
      clauses.push(&#96;&#36;{alias}.&#36;{key} = ?&#96;);
      params.push(val);
    }
  }
}

function ormFindBookings(where) {
  const clauses = [];
  const params = [];
  let joinUsers = false;

  for (const [key, val] of Object.entries(where)) {
    if (key === 'user' &amp;&amp; val &amp;&amp; typeof val === 'object') {
      joinUsers = true;
      compileFilter('u', USER_COLS, val, clauses, params);
    } else {
      compileFilter('b', BOOKING_COLS, { [key]: val }, clauses, params);
    }
  }

  const sql =
    'SELECT b.id, b.room_code, b.status FROM bookings b' +
    (joinUsers ? ' JOIN users u ON u.id = b.user_id' : '') +
    (clauses.length ? ' WHERE ' + clauses.join(' AND ') : '');

  console.log('[ORM SQL]', sql, '| params:', JSON.stringify(params));
  return db.prepare(sql).all(...params);
}

<span class="tok-comment">// ORM VULNERABILITY #1: Passing untrusted client filter straight into "where"</span>
function searchBookingsVulnerable(clientFilter) {
  return ormFindBookings(clientFilter);
}

<span class="tok-comment">// ORM VULNERABILITY #2: Spreading clientFilter AFTER user_id lets client overwrite ownership</span>
function myBookingsOverwriteVulnerable(currentUserId, clientFilter) {
  const where = { user_id: currentUserId, ...clientFilter };
  return ormFindBookings(where);
}

<span class="tok-comment">// FIXED: Explicit allowlist of primitive fields; never spread untrusted objects; pin user_id</span>
const ALLOWED_STATUS = new Set(['pending', 'approved', 'cancelled']);

function myBookingsSafe(currentUserId, clientQuery) {
  if (!clientQuery || typeof clientQuery !== 'object' || Array.isArray(clientQuery)) {
    throw new Error('INVALID_FILTER');
  }
  const where = {};
  if (clientQuery.status !== undefined) {
    if (typeof clientQuery.status !== 'string' || !ALLOWED_STATUS.has(clientQuery.status)) {
      throw new Error('INVALID_STATUS');
    }
    where.status = clientQuery.status;
  }
  if (clientQuery.room_code !== undefined) {
    if (typeof clientQuery.room_code !== 'string' || !/^[A-Z][0-9]{3}$/.test(clientQuery.room_code)) {
      throw new Error('INVALID_ROOM_CODE');
    }
    where.room_code = clientQuery.room_code;
  }
  <span class="tok-comment">// Always force the authenticated owner ID explicitly</span>
  where.user_id = currentUserId;
  return ormFindBookings(where);
}

console.log('=== 1. ORM Relational Leak (100% parameterized SQL, STILL leaks admin reset_token!) ===');
const hit = searchBookingsVulnerable({ user: { role: 'admin', reset_token: { startsWith: 'rt_7' } } });
const miss = searchBookingsVulnerable({ user: { role: 'admin', reset_token: { startsWith: 'rt_0' } } });
console.log("Guess startsWith 'rt_7' -&gt; rows:", hit.length);
console.log("Guess startsWith 'rt_0' -&gt; rows:", miss.length);

console.log('&#92;n=== 2. Spread overwrite bypasses currentUserId = 2 ===');
const stolen = myBookingsOverwriteVulnerable(2, { user_id: 1 });
console.log('Student #2 got admin bookings:', JSON.stringify(stolen));

console.log('&#92;n=== 3. Fixed explicit DTO builder ignores/blocks all injection ===');
console.log('Valid student query:', JSON.stringify(myBookingsSafe(2, { status: 'pending' })));
console.log(
  'Attempted relation + user_id override:',
  JSON.stringify(myBookingsSafe(2, { user_id: 1, user: { reset_token: { startsWith: 'rt_7' } } }))
);

db.close();</code></pre>

<div class="out">=== 1. ORM Relational Leak (100% parameterized SQL, STILL leaks admin reset_token!) ===
[ORM SQL] SELECT b.id, b.room_code, b.status FROM bookings b JOIN users u ON u.id = b.user_id WHERE u.role = ? AND u.reset_token LIKE ? | params: ["admin","rt_7%"]
[ORM SQL] SELECT b.id, b.room_code, b.status FROM bookings b JOIN users u ON u.id = b.user_id WHERE u.role = ? AND u.reset_token LIKE ? | params: ["admin","rt_0%"]
Guess startsWith 'rt_7' -&gt; rows: 1
Guess startsWith 'rt_0' -&gt; rows: 0

=== 2. Spread overwrite bypasses currentUserId = 2 ===
[ORM SQL] SELECT b.id, b.room_code, b.status FROM bookings b WHERE b.user_id = ? | params: [1]
Student #2 got admin bookings: [{"id":101,"room_code":"B301","status":"approved"}]

=== 3. Fixed explicit DTO builder ignores/blocks all injection ===
[ORM SQL] SELECT b.id, b.room_code, b.status FROM bookings b WHERE b.status = ? AND b.user_id = ? | params: ["pending",2]
Valid student query: [{"id":102,"room_code":"B302","status":"pending"}]
[ORM SQL] SELECT b.id, b.room_code, b.status FROM bookings b WHERE b.user_id = ? | params: [2]
Attempted relation + user_id override: [{"id":102,"room_code":"B302","status":"pending"}]</div>

<p>Look closely at Case 1 in the output: <code>WHERE u.role = ? AND u.reset_token LIKE ? | params: ["admin","rt_7%"]</code>. Every value is cleanly bound as a parameter, yet the response row count (<code>1</code> vs. <code>0</code>) leaks the admin's secret token! And look at Case 3: in addition to ignoring unknown keys like <code>myBookingsSafe</code> does here, in production APIs you can go one step further with <strong>Zod <code>.strict()</code></strong> so that any request containing unexpected keys like <code>user</code> or <code>user_id</code> is rejected immediately with HTTP <code>400</code> and logged as suspicious probing.</p>
<p>Three more closely related ORM mistakes to watch for in Prisma, Mongoose, Sequelize, and TypeORM:</p>
<ul>
  <li><strong>Passing client input into <code>select</code> or <code>include</code>:</strong> in Prisma, <code>select</code> chooses which exact columns of a table are returned in the result, and <code>include</code> loads and attaches related tables (such as <code>user</code> or <code>sessions</code>). Writing <code>prisma.user.findUnique({ where: { id }, select: req.body.select })</code> lets an attacker choose hidden columns like <code>{ "passwordHash": true, "resetToken": true }</code> (or pull sensitive related rows via <code>include</code>) and dump them straight into the JSON response.</li>
  <li><strong>Passing raw <code>req.body</code> into <code>create()</code> or <code>update()</code>:</strong> writing <code>prisma.user.update({ where: { id }, data: req.body })</code> allows the client to send <code>{ "role": "admin" }</code>. That cousin vulnerability is called <strong>Mass Assignment</strong> — you will study and fix it in depth in <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>.</li>
  <li><strong>Passing nested <code>__proto__</code> or <code>constructor</code> keys into custom object-merging helpers:</strong> recursively merging untrusted JSON objects into query config objects can trigger <strong>Prototype Pollution</strong> (covered in <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Lesson 6.3</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I use Mongoose with <code>type: String</code> in my Schema, or I installed <code>express-mongo-sanitize</code>, so I am 100% safe!"</strong> Both beliefs hide serious gaps. First, in <strong>Mongoose</strong>, defining <code>passwordHash: { type: String }</code> does <strong>not</strong> stop <code>{ passwordHash: { $ne: "" } }</code>! Mongoose sees <code>$ne</code> as a valid query operator whose operand <code>""</code> <em>is</em> a String, so it happily executes the operator unless you either validate the input type before querying or enable Mongoose's <code>sanitizeFilter: true</code> (which is <code>false</code> by default). Second, middleware like <code>express-mongo-sanitize</code> strips keys starting with <code>$</code> or containing <code>.</code> — useful as a backup layer for MongoDB, yet <strong>completely useless</strong> against Prisma/Sequelize/TypeORM ORM injection, because Prisma operators are plain English words (<code>startsWith</code>, <code>not</code>, <code>gt</code>, <code>user</code>) with zero <code>$</code> signs!</p></div>

<h3>Real-world Node.js: Express + Zod + Mongoose and Prisma done safely</h3>
<p>If you have not used <strong>Zod</strong> (a runtime schema validation library for JavaScript and TypeScript) yet, read these three lines first — they explain everything you need to follow the production examples below:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Zod validates JSON at RUNTIME and rejects objects where a string is expected</span>
const schema = z.object({ email: z.string().email(), password: z.string().min(1) }).strict();
const parsed = schema.safeParse({ email: 'a@b.com', password: { $ne: '' } });
<span class="tok-comment">// parsed.success === false -&gt; returns HTTP 400 before the database is ever called</span></code></pre>

<p>Now compare the vulnerable and safe patterns in a real Express + Mongoose / <a href="/courses/mongodb">MongoDB</a> backend and a real <a href="/courses/prisma-orm">Prisma ORM</a> + PostgreSQL backend:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Express + Mongoose &amp; Prisma illustration (not executed here; same behaviour as Demos 2 &amp; 3)</span>
import { z } from 'zod';
import argon2 from 'argon2';

<span class="tok-comment">// === PART A: Express + Mongoose (MongoDB) ===</span>
const LoginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(1).max(200),
}).strict();

<span class="tok-comment">// VULNERABLE: req.body.password can be { "$ne": "" }</span>
app.post('/api/login-bad', async (req, res) =&gt; {
  const user = await UserModel.findOne({
    email: req.body.email,
    passwordHash: req.body.password,
  });
  return user ? res.json({ ok: true }) : res.status(401).json({ ok: false });
});

<span class="tok-comment">// SAFE: Zod enforces plain strings at runtime + explicit $eq + argon2 verify in app code</span>
app.post('/api/login', async (req, res) =&gt; {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });

  const user = await UserModel.findOne({ email: { $eq: parsed.data.email } }).lean();
  if (!user || !(await argon2.verify(user.passwordHash, parsed.data.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  return res.json({ ok: true, role: user.role });
});

<span class="tok-comment">// === PART B: Express + Prisma ORM (PostgreSQL) ===</span>
<span class="tok-comment">// Note: in Prisma, select picks which columns are returned (and include loads related tables).</span>
const BookingFilterSchema = z.object({
  status: z.enum(['pending', 'approved', 'cancelled']).optional(),
  roomCode: z.string().regex(/^[A-Z][0-9]{3}$/).optional(),
}).strict();

<span class="tok-comment">// VULNERABLE #1 (relation leak): passing where: req.body.filter directly has no pinned userId,</span>
<span class="tok-comment">// so a client can immediately probe { user: { role: 'admin', resetToken: { startsWith: 'rt_7' } } }.</span>
<span class="tok-comment">// VULNERABLE #2 (owner override -&gt; relation leak): spreading ...req.body.filter AFTER userId</span>
<span class="tok-comment">// lets the attacker send { userId: { not: 0 }, user: { role: 'admin', resetToken: { startsWith: 'rt_7' } } }</span>
<span class="tok-comment">// to unpin userId first and then probe admin's relation.</span>
app.post('/api/bookings/search-bad', requireAuth, async (req, res) =&gt; {
  const rows = await prisma.booking.findMany({
    where: { userId: req.user.id, ...req.body.filter },
    <span class="tok-comment">// ALSO DANGEROUS: select chooses which columns Prisma returns — letting client control select</span>
    <span class="tok-comment">// (or include) lets them request hidden columns like passwordHash or sensitive related tables</span>
    select: req.body.select,
  });
  return res.json(rows);
});

<span class="tok-comment">// SAFE: strict Zod DTO + explicit where construction + hardcoded select fields</span>
app.post('/api/bookings/search', requireAuth, async (req, res) =&gt; {
  const parsed = BookingFilterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid filter' });

  const rows = await prisma.booking.findMany({
    where: {
      userId: req.user.id,
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.roomCode ? { roomCode: parsed.data.roomCode } : {}),
    },
    select: { id: true, roomCode: true, status: true, createdAt: true },
  });
  return res.json(rows);
});</code></pre>

<h3>On the Spring Boot / Java side: typed DTOs, BasicQuery, and dynamic Criteria</h3>
<p>If you also build backends in Java with <a href="/courses/spring-boot">Spring Boot</a>, static typing gives you a huge built-in advantage — <strong>as long as you do not throw it away!</strong> When a controller accepts a strongly typed Java <code>record</code> DTO (a concise immutable data class introduced in Java 16) annotated with Bean Validation (<code>@NotBlank</code>, <code>@Email</code>), <strong>Jackson</strong> (Spring Boot's default library for parsing incoming JSON into Java objects) refuses to deserialize <code>"password": { "$ne": "" }</code> into a <code>String</code> field and automatically returns HTTP <code>400 Bad Request</code>.</p>
<p>Where do Spring Boot developers still accidentally introduce NoSQL or ORM injection? In three exact places: (1) concatenating user strings into a MongoDB <code>BasicQuery</code> (a Spring Data MongoDB class that builds a query directly from a raw JSON string); (2) accepting a raw <code>Map&lt;String, Object&gt;</code> or <code>JsonNode</code> as a flexible filter and passing keys straight into <code>Criteria</code> (Spring Data MongoDB's programmatic builder for constructing query conditions in Java code, e.g. <code>Criteria.where(key).is(value)</code>); or (3) passing client-supplied property paths into JPA <code>Specification</code> / <code>CriteriaBuilder</code> (Spring Data JPA's API for assembling dynamic SQL <code>WHERE</code> filters in Java code across entity fields and relations) without a static allowlist — which enables the exact same relational blind leak as Prisma!</p>

<pre><code class="language-java"><span class="tok-comment">// Spring Boot / Java illustration (not executed here; same principles as Demos 2 &amp; 3)</span>

<span class="tok-comment">// Quick syntax note: a Java record auto-generates constructor, getters, equals/hashCode;</span>
<span class="tok-comment">// @NotBlank and @Email validate fields automatically when @Valid is placed on @RequestBody.</span>
public record LoginRequest(
    @NotBlank @Email String email,
    @NotBlank String password
) {}

<span class="tok-comment">// VULNERABLE #1: Building MongoDB BasicQuery by concatenating JSON strings</span>
String rawJson = "{ 'email': '" + email + "', 'passwordHash': '" + password + "' }";
User badUser = mongoTemplate.findOne(new BasicQuery(rawJson), User.class);

<span class="tok-comment">// VULNERABLE #2: Dynamic Map&lt;String, Object&gt; filter allowing arbitrary fields / nested relations</span>
public List&lt;Booking&gt; searchBad(Map&lt;String, Object&gt; clientFilter) {
    Query q = new Query();
    clientFilter.forEach((field, val) -&gt; q.addCriteria(Criteria.where(field).is(val)));
    return mongoTemplate.find(q, Booking.class);
}

<span class="tok-comment">// SAFE #1: Spring Data MongoRepository with placeholder (?0) + typed String parameter</span>
public interface UserRepository extends MongoRepository&lt;User, String&gt; {
    @Query("{ 'email': ?0 }")
    Optional&lt;User&gt; findByEmailSafe(String email);
}

<span class="tok-comment">// SAFE #2: Typed DTO + static allowlist for MongoTemplate Criteria + pinned ownerId</span>
private static final Set&lt;String&gt; ALLOWED_STATUS = Set.of("pending", "approved", "cancelled");

public List&lt;Booking&gt; searchSafe(String currentUserId, BookingFilterDto dto) {
    Query q = new Query();
    q.addCriteria(Criteria.where("userId").is(currentUserId));
    if (dto.status() != null) {
        if (!ALLOWED_STATUS.contains(dto.status())) {
            throw new IllegalArgumentException("Invalid status");
        }
        q.addCriteria(Criteria.where("status").is(dto.status()));
    }
    return mongoTemplate.find(q, Booking.class);
}</code></pre>

<h3>The attacker's perspective: detection, real incidents, and lessons from a student project</h3>
<h4>How security engineers test for NoSQL &amp; ORM injection (in a lab only)</h4>
<p>Before shipping an API or during an authorised security review, engineers probe endpoints systematically. <strong>Strict rule: run these checks only against your own local lab or a target with explicit written scope.</strong></p>
<ul>
  <li><strong>Type-confusion probes on JSON endpoints:</strong> replace string values in login, search, or token-check requests with <code>{"$ne": null}</code>, <code>{"$gt": ""}</code>, or <code>{"$regex": ".*"}</code> (for MongoDB) and with <code>{"not": "x"}</code> or <code>{"startsWith": "a"}</code> (for Prisma-style endpoints). A well-hardened API must return HTTP <code>400 Bad Request</code> immediately — never <code>200</code> and never a <code>500</code> stack trace exposing database internals.</li>
  <li><strong>Bracket probes on query strings and form bodies:</strong> on GET routes, change <code>?email=a&amp;password=b</code> to <code>?email=a&amp;password[$ne]=b</code> (testing Express's <code>query parser</code>); on <code>application/x-www-form-urlencoded</code> POST routes, send <code>email=a&amp;password[$ne]=b</code> in the body (testing <code>express.urlencoded({ extended: true })</code>). If the server flips from <code>401</code> to <code>200</code> (or errors with a MongoDB/Mongoose cast error), one of those extended parsers is feeding nested objects straight into your queries.</li>
  <li><strong>True/False oracle checks for blind leaks:</strong> compare <code>{"$regex": "^a"}</code> vs. <code>{"$regex": "^z"}</code> (or <code>{"user": {"role": "admin"}}</code> vs. <code>{"user": {"role": "nobody"}}</code>). Any repeatable difference in status code, row count, or response body confirms blind injection.</li>
  <li><strong>Tools used in practice:</strong> <strong>Burp Suite Repeater</strong> is the go-to tool for mutating JSON bodies and Content-Type headers (switching <code>application/x-www-form-urlencoded</code> to <code>application/json</code> often catches APIs whose developers only tested browser HTML forms!), alongside <strong>OWASP ZAP</strong> and static analysis rules in <strong>Semgrep</strong> (covered in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>).</li>
</ul>

<h4>A real-world CVE and a shared principle from a student project</h4>
<ul>
  <li><strong>Rocket.Chat (2021 — CVE-2021-22911):</strong> Rocket.Chat is a widely deployed open-source team chat platform built on Node.js and MongoDB. Security researchers disclosed a critical unauthenticated NoSQL injection flaw (tracked as <strong>CVE-2021-22911</strong> on NVD) with a clear three-step attack chain: <strong>first</strong>, the attacker sends a normal "Forgot password" request for the admin's email address so Rocket.Chat generates and saves a reset token on the admin document; <strong>second</strong>, they inject MongoDB <code>$regex</code> operators into an unauthenticated endpoint to extract that reset token character by character — the exact blind <code>$regex</code> technique you just saw in Demo 1; <strong>third</strong>, they use the stolen token to reset the admin password and can chain built-in admin integration features to achieve Remote Code Execution (RCE) on the server. <strong>How it was fixed:</strong> strictly validating that incoming parameters are plain strings (rejecting operator objects) and upgrading to patched Rocket.Chat versions (<strong>3.11.4</strong>, <strong>3.12.4</strong>, or <strong>3.13.2</strong> and later, per NVD).</li>
  <li><strong>Same core principle — the server must never trust client-side validation (student-project bug, 15/11/2026):</strong> a real bug logged on 15/11/2026 in a student production project illustrates the exact same rule from a different angle. That bug was about password length rather than operator injection: the mobile registration form only checked <code>count &gt;= 8</code>, while the real password policy lived on the server in <code>auth.routes.ts</code>. Even though the bug itself was not NoSQL injection, it proves the <strong>same security principle</strong>: <strong>validation in a browser form (<code>&lt;input type="email"&gt;</code>) or mobile UI is only a convenience for honest users, never a security boundary</strong>. An attacker bypasses your UI completely with <code>curl</code> or Burp Suite and sends <code>Content-Type: application/json</code> with <code>{"password":{"$ne":""}}</code> straight to your API — so every runtime type check and field allowlist must live on the <strong>server</strong>.</li>
</ul>

<div class="note-ct"><strong>Connecting to your own student project (LabFlow):</strong> imagine your SWP391 team builds an admin dashboard or student booking search in LabFlow using Prisma (or MongoDB). Everything on the login page is locked down, but a teammate adds a "smart filter" endpoint <code>POST /api/bookings/search</code> that passes <code>req.body.filter</code> directly into <code>prisma.booking.findMany({ where: req.body.filter })</code> so the frontend can filter by any field without asking the backend for new endpoints. Within five minutes, any student can send <code>{"user":{"role":"admin","resetToken":{"startsWith":"..."}}}</code> and read the admin's password reset token — even though Prisma never ran a single raw SQL string. Never trade security boundaries for "generic passthrough filters."</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Validate runtime types at the API border</div><div class="lz-nsub">Use Zod <code>.strict()</code> (Node/TS) or typed Java <code>record</code> DTOs + Bean Validation (Spring Boot). Reject non-primitive objects with HTTP <code>400</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Map every query field explicitly (no raw passthrough)</div><div class="lz-nsub">Never pass <code>req.body</code>, <code>req.query</code>, or <code>...req.body.filter</code> into <code>findOne</code>, <code>where</code>, <code>select</code>, or <code>include</code>. Always build the filter from an allowlist and pin <code>userId</code> from the verified session.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Keep secrets out of query filters &amp; ban $where</div><div class="lz-nsub">Fetch users by validated email (<code>$eq</code>) and verify hashes/tokens in app code (<code>argon2</code>, <code>timingSafeEqual</code>). Never interpolate input into MongoDB <code>$where</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lock it down with regression tests &amp; defence in depth</div><div class="lz-nsub">Add unit tests sending <code>$ne</code>, <code>$regex</code>, and relation filters in CI, and combine with input defence in depth (<a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Lesson 1.4</a>).</div></div></div>
</div>

<p><strong>Where this connects next in the course:</strong> so far in Chapter 1 you have seen injection inside SQL (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>) and inside NoSQL/ORM query objects (this lesson). Next in <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3</a>, user input breaks out into operating-system commands and file paths (<code>child_process</code> and <code>../../etc/passwd</code>). Then <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Lesson 1.4</a> pulls every input defence together into a multi-layered architecture.</p>

<h3>Automated regression tests so the vulnerability never sneaks back</h3>
<p>Just like in Lesson 1.1, a manual fix only lasts until someone refactors the filter endpoint next month. Add a fast <code>node:test</code> regression suite (see the <a href="/courses/testing">Testing</a> course for deeper patterns) that throws real MongoDB operator objects and Prisma relation filters at your validation layer on every pull request:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 04-test-hoi-quy.mjs and run: node --test 04-test-hoi-quy.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';

const USERS = [
  { email: 'admin@labflow.local', passwordHash: 'demo_argon2:AdminPass#2026', role: 'admin' },
  { email: 'cuong@labflow.local', passwordHash: 'demo_argon2:StudentPass#2026', role: 'student' },
];

const ALLOWED_BOOKING_STATUS = new Set(['pending', 'approved', 'cancelled']);

function requirePlainString(value, field) {
  if (typeof value !== 'string' || value.length === 0 || value.length &gt; 200) {
    throw new Error(&#96;INVALID_FIELD:&#36;{field}&#96;);
  }
  return value;
}

<span class="tok-comment">// Demo-only stand-in for await argon2.verify(user.passwordHash, password) (see Part A &amp; Lesson 4.1)</span>
function verifyPasswordDemo(storedHash, plainPassword) {
  return storedHash === &#96;demo_argon2:&#36;{plainPassword}&#96;;
}

function loginSafe(payload) {
  const email = requirePlainString(payload?.email, 'email');
  const password = requirePlainString(payload?.password, 'password');
  const user = USERS.find((u) =&gt; u.email === email);
  if (!user || !verifyPasswordDemo(user.passwordHash, password)) return null;
  return { email: user.email, role: user.role };
}

function buildSafeBookingFilter(currentUserId, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('INVALID_FILTER');
  }
  const where = { user_id: currentUserId };
  if (input.status !== undefined) {
    if (typeof input.status !== 'string' || !ALLOWED_BOOKING_STATUS.has(input.status)) {
      throw new Error('INVALID_STATUS');
    }
    where.status = input.status;
  }
  return where;
}

test('allows valid string login and blocks wrong password', () =&gt; {
  assert.deepEqual(
    loginSafe({ email: 'cuong@labflow.local', password: 'StudentPass#2026' }),
    { email: 'cuong@labflow.local', role: 'student' }
  );
  assert.equal(
    loginSafe({ email: 'admin@labflow.local', password: 'wrong' }),
    null
  );
});

test('rejects MongoDB operator objects ($ne, $gt, $regex) in login payload', () =&gt; {
  const payloads = [
    { email: 'admin@labflow.local', password: { $ne: '' } },
    { email: { $gt: '' }, password: { $gt: '' } },
    { email: 'admin@labflow.local', password: { $regex: '^Admin' } },
  ];
  for (const payload of payloads) {
    assert.throws(() =&gt; loginSafe(payload), /INVALID_FIELD/);
  }
});

test('blocks ORM owner override and nested relation filters', () =&gt; {
  const where = buildSafeBookingFilter(2, {
    user_id: 1,
    user: { reset_token: { startsWith: 'rt_7' } },
    status: 'pending',
  });
  assert.deepEqual(where, { user_id: 2, status: 'pending' });
  assert.equal('user' in where, false);
});

test('rejects non-string or unallowlisted status values in booking filter', () =&gt; {
  assert.throws(
    () =&gt; buildSafeBookingFilter(2, { status: { not: 'cancelled' } }),
    /INVALID_STATUS/
  );
  assert.throws(
    () =&gt; buildSafeBookingFilter(2, { status: 'deleted' }),
    /INVALID_STATUS/
  );
});</code></pre>

<div class="out">✔ allows valid string login and blocks wrong password (1.222709ms)
✔ rejects MongoDB operator objects ($ne, $gt, $regex) in login payload (0.231375ms)
✔ blocks ORM owner override and nested relation filters (0.090791ms)
✔ rejects non-string or unallowlisted status values in booking filter (0.077833ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 65.903167</div>

<h3>How teams handle this at work</h3>
<ul>
  <li><strong>Mandatory schema validation middleware on every route:</strong> production Node.js/TypeScript teams validate <code>req.body</code>, <code>req.query</code>, and <code>req.params</code> at the route boundary using Zod (or Joi/class-validator in NestJS) before the controller logic ever runs — handlers read only from <code>parsed.data</code>, never raw <code>req.body</code>.</li>
  <li><strong>PR review red flags:</strong> reviewers immediately block any pull request containing <code>findOne(req.body)</code>, <code>findMany({ where: req.body... })</code>, <code>...req.query</code> inside a database query, <code>select: req.body.select</code>, <code>$where</code>, or raw MongoDB <code>BasicQuery</code> string concatenation in Java.</li>
  <li><strong>Express parser hygiene (two separate settings):</strong> on Express 4, teams explicitly set <code>app.set('query parser', 'simple')</code> to disable bracket notation on <strong>URL query strings (<code>req.query</code>)</strong> — shutting down <code>?field[$ne]=x</code> in the URL query string only. Independently, for <code>application/x-www-form-urlencoded</code> POST bodies (<code>req.body</code>), they configure <code>express.urlencoded({ extended: false })</code> so form bodies also refuse bracket-to-object parsing.</li>
  <li><strong>Store only hashed reset tokens in the database:</strong> hash generated password-reset tokens (e.g., SHA-256 or HMAC-SHA256) before saving them, and during verification hash the client's plain-string token and compare with <code>timingSafeEqual</code>. Because the database never holds the raw token, blind <code>$regex</code> prefix probing becomes meaningless even if a query bug existed elsewhere.</li>
  <li><strong>Enforce single-use, short-lived reset tokens:</strong> give every reset token a tight expiration (such as 15–30 minutes) and invalidate/delete it immediately after first use (or when a newer token is issued).</li>
  <li><strong>Rate-limit reset-verification and forgot-password endpoints:</strong> apply strict per-IP and per-account rate limits (plus backoff/lockout) on <code>/forgot-password</code> and <code>/verify-reset-token</code> so automated scripts cannot fire hundreds of blind probes per second.</li>
  <li><strong>Hardening MongoDB and ORM defaults:</strong> in MongoDB/Mongoose projects, teams disable server-side JavaScript when unneeded, turn on <code>mongoose.set('sanitizeFilter', true)</code> as a defence-in-depth safety net (never as a substitute for Zod), and limit query execution time (<code>maxTimeMS</code>) to blunt regex or heavy-filter abuse.</li>
  <li><strong>Least-privilege database accounts:</strong> run each backend service with a MongoDB/SQL user granted read/write access strictly to the collections or tables that service owns — never <code>root</code> or cross-database admin rights — minimizing blast radius if a query flaw slips through.</li>
  <li><strong>Hide sensitive columns at the model/DTO boundary:</strong> never return full database entities straight from controllers — always select explicit response DTO fields so columns like <code>passwordHash</code>, <code>resetTokenHash</code>, or <code>mfaSecret</code> are never exposed even by accident.</li>
  <li><strong>Log and alert on HTTP <code>400</code> type-validation spikes:</strong> emit structured logs when schema validation rejects non-primitive types (without logging raw passwords or tokens) and trigger an alert when <code>400</code> errors spike suddenly from one IP or route — one of the earliest signs of automated <code>$ne</code>/<code>$regex</code> probing.</li>
</ul>

<h4>Root fixes vs. incomplete fixes people mistakenly think are enough</h4>
<table>
  <thead>
    <tr>
      <th>Approach</th>
      <th>Verdict</th>
      <th>Why it works — or why it falls short</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Runtime schema validation</strong> (Zod <code>.strict()</code>, Java <code>record</code> DTO + Bean Validation)</td>
      <td><strong>Root fix</strong></td>
      <td>Enforces exact primitive types and allowed keys at runtime before any query is constructed; blocks <code>$ne</code>, <code>$regex</code>, and unexpected nested objects cleanly with HTTP <code>400</code>.</td>
    </tr>
    <tr>
      <td><strong>Explicit field-by-field query mapping</strong> + hardcoded <code>select</code> &amp; session-pinned <code>userId</code></td>
      <td><strong>Root fix</strong></td>
      <td>Prevents ORM relation traversal leaks, owner overwrite via object spread, and unauthorized column exposure in Prisma, TypeORM, Sequelize, and Spring Data.</td>
    </tr>
    <tr>
      <td><strong>Reset-token hardening</strong> (store SHA-256 hash in DB + single-use/short TTL + rate limit)</td>
      <td><strong>Root defence for reset flows</strong></td>
      <td>Because the DB only stores an irreversible hash, <code>$regex</code> prefix probing has no meaningful target; single-use short expiry and rate limits block brute-force and replay attacks.</td>
    </tr>
    <tr>
      <td><strong>TypeScript <code>interface</code> / <code>as LoginBody</code> cast</strong></td>
      <td><strong>Completely ineffective at runtime</strong></td>
      <td>Erased during compilation to JavaScript; offers zero protection against attacker-crafted JSON payloads.</td>
    </tr>
    <tr>
      <td><strong>Stripping <code>$</code> keys only</strong> (<code>express-mongo-sanitize</code> alone)</td>
      <td><strong>Incomplete (backup layer only)</strong></td>
      <td>Helps catch MongoDB <code>$</code> operators, but does nothing against Prisma/ORM operators (<code>startsWith</code>, <code>not</code>, relation names), <code>$where</code> string concatenation, or owner-field overwrites.</td>
    </tr>
    <tr>
      <td><strong>Mongoose Schema <code>type: String</code> alone</strong></td>
      <td><strong>Not enough</strong></td>
      <td>Mongoose still evaluates valid query operators like <code>{ $ne: "" }</code> or <code>{ $regex: "^a" }</code> against String fields because the operator operand itself is a string.</td>
    </tr>
    <tr>
      <td><strong>Frontend form validation</strong> (<code>&lt;input type="email"&gt;</code>)</td>
      <td><strong>Not a security control</strong></td>
      <td>Attackers bypass the browser completely using <code>curl</code> or Burp Suite and send arbitrary JSON directly to the API.</td>
    </tr>
  </tbody>
</table>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Our project uses MongoDB instead of SQL. Does that mean we are immune to injection attacks?"</strong><br>
  <em>Concise answer:</em> no. MongoDB avoids SQL syntax injection, but it is still vulnerable to <strong>NoSQL operator injection</strong> (CWE-943) when untrusted objects from <code>req.body</code> or extended query strings (<code>?password[$ne]=1</code>) enter query filters like <code>findOne</code>, allowing authentication bypass (<code>$ne</code>, <code>$gt</code>) or blind data extraction (<code>$regex</code>) — plus JavaScript syntax injection if user input reaches <code>$where</code>. The fix is strict runtime type validation (e.g., Zod) and explicit query construction.</li>
  <li><strong>"If TypeScript already types <code>req.body.password</code> as <code>string</code>, why can an attacker still send <code>{ "$ne": "" }</code>?"</strong><br>
  <em>Concise answer:</em> TypeScript types are erased at compile time and do not exist when Node.js runs the compiled JavaScript. At runtime, <code>express.json()</code> parses whatever JSON the client sends. You must validate types at runtime with a schema validator like Zod (or explicit <code>typeof x === 'string'</code> checks).</li>
  <li><strong>"How can an app using Prisma ORM with 100% parameterized SQL still suffer from ORM injection?"</strong><br>
  <em>Concise answer:</em> if a route passes an untrusted object directly into Prisma's <code>where: req.body.filter</code>, an attacker can immediately send nested relation filters like <code>{ user: { role: "admin", resetToken: { startsWith: "rt_7" } } }</code>; if the route spreads <code>{ userId: req.user.id, ...req.body.filter }</code>, the attacker includes <code>userId: { not: 0 }</code> to unpin ownership first and then probes admin's relation. Prisma generates valid parameterized SQL, so there is no SQLi — yet the attacker leaks secrets character by character through the boolean row count. The fix is to never pass raw request objects into <code>where</code>/<code>select</code>/<code>include</code> and instead map only allowlisted primitive fields with <code>userId</code> pinned explicitly.</li>
  <li><strong>"Why is stripping <code>$</code> keys with <code>express-mongo-sanitize</code> not a complete solution on its own?"</strong><br>
  <em>Concise answer:</em> it is a useful defence-in-depth layer for MongoDB, but it cannot stop ORM operator injection (where operators like <code>startsWith</code> or <code>not</code> do not start with <code>$</code>), cannot stop logic/owner overwrites (<code>{ userId: 1 }</code>), and cannot stop JavaScript injection inside <code>$where</code> string concatenation. Strict runtime schema validation and explicit DTO mapping remain mandatory.</li>
  <li><strong>"Beyond input type checks, how do you harden a password-reset flow against blind <code>$regex</code> token extraction?"</strong><br>
  <em>Concise answer:</em> store only a cryptographic hash (SHA-256/HMAC) of the reset token in the database — so even if a query filter bug existed, regex prefix probing cannot reconstruct the raw token — compare hashes in application code with <code>timingSafeEqual</code>, make tokens single-use with a short expiry (e.g. 15–30 minutes), and apply strict rate limiting to the verification endpoint.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Create a folder named <code>nosql-lab</code> on your machine, copy <code>01-nosql-operator-lo-hong.mjs</code>, and run <code>node 01-nosql-operator-lo-hong.mjs</code>. Add a 5th probe inside the script that logs in without knowing <em>any</em> email by sending <code>{"email":{"$ne":""},"password":{"$ne":""}}</code> to <code>postLoginVulnerable</code>, and observe which user account comes back first.</li>
  <li>Copy and run <code>02-va-nosql-type-check.mjs</code> and <code>03-orm-filter-leak.mjs</code>. In <code>03-orm-filter-leak.mjs</code>, watch the printed <code>[ORM SQL]</code> lines closely and extend the <code>startsWith</code> probe from <code>'rt_7'</code> to <code>'rt_78'</code> and <code>'rt_78q'</code> to see how a parameterized ORM still leaks the full token.</li>
  <li>Copy <code>04-test-hoi-quy.mjs</code> into <code>nosql-lab</code> and run <code>node --test 04-test-hoi-quy.mjs</code> to see the 4 starter tests pass. Then update <code>buildSafeBookingFilter</code> in <code>04-test-hoi-quy.mjs</code> so it also rejects any unknown key (such as <code>user</code> or <code>user_id</code>) by throwing <code>new Error('UNKNOWN_KEY')</code> instead of silently ignoring it — matching Zod's <code>.strict()</code> behaviour — and update the 3rd test accordingly.</li>
  <li>Still in <code>04-test-hoi-quy.mjs</code>, add a 5th test verifying that <code>loginSafe</code> also rejects <code>$in</code> and <code>$exists</code> operator objects (<code>{ email: { $exists: true }, password: { $in: ['a', 'b'] } }</code>) with <code>INVALID_FIELD</code>, then re-run <code>node --test 04-test-hoi-quy.mjs</code>.</li>
</ol>
<p><strong>Done when:</strong> running <code>node --test 04-test-hoi-quy.mjs</code> prints <code>tests 5</code>, <code>pass 5</code>, <code>fail 0</code>, and both unknown filter keys and <code>$in</code>/<code>$exists</code> operator payloads are explicitly rejected.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">NoSQL injection (CWE-943)</span><span class="v">An injection attack against non-relational databases (such as MongoDB) where untrusted input injects query operators (<code>$ne</code>, <code>$regex</code>) or JavaScript syntax (<code>$where</code>) into database queries.</span></div>
  <div class="kv"><span class="k">Operator injection</span><span class="v">Supplying a nested JSON or query-string object containing database operators (like <code>{"$ne":""}</code>) in a slot where the backend expected a plain primitive value.</span></div>
  <div class="kv"><span class="k">Extended query parser (<code>qs</code>)</span><span class="v">Express 4's default URL query parser that turns bracket syntax (<code>?password[$ne]=1</code>) into nested JavaScript objects automatically.</span></div>
  <div class="kv"><span class="k">Blind NoSQL injection (<code>$regex</code>)</span><span class="v">Extracting hidden strings (such as password reset tokens) one character at a time by sending <code>$regex</code> prefixes and observing true/false API responses.</span></div>
  <div class="kv"><span class="k">ORM injection / Relational filter leak</span><span class="v">Passing an untrusted client object into an ORM's <code>where</code> clause (such as Prisma or Sequelize), allowing attackers to filter across related tables and leak sensitive fields even with 100% parameterized SQL.</span></div>
  <div class="kv"><span class="k">Runtime schema validation</span><span class="v">Checking the exact types, shapes, and allowed keys of incoming HTTP data while the app is running (using Zod or Java Bean Validation), because TypeScript types disappear at compile time.</span></div>
  <div class="kv"><span class="k">Constant-time comparison (<code>timingSafeEqual</code>)</span><span class="v">Comparing two secrets in fixed time regardless of where they first differ so response latency never leaks matching prefixes.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Switching from SQL to MongoDB or Prisma does <strong>not</strong> eliminate injection — it changes the shape of injection from string breakout to <strong>object and operator injection</strong> (CWE-943, OWASP A05:2025).</li>
  <li>MongoDB operators like <code>$ne</code>, <code>$gt</code>, and <code>$regex</code> enter your backend through JSON bodies (<code>express.json()</code>), bracketed URL query strings (<code>query parser: 'extended'</code>), and bracketed form bodies (<code>express.urlencoded({ extended: true })</code>).</li>
  <li>TypeScript interfaces and <code>as</code> casts are erased at compile time; Mongoose <code>type: String</code> still evaluates <code>$ne</code>/<code>$regex</code>; stripping <code>$</code> keys alone misses ORM filters — always validate runtime types with Zod (or Java typed DTOs).</li>
  <li>Never pass raw <code>req.body</code>, <code>req.query</code>, or spread objects (<code>...req.body.filter</code>) into ORM <code>where</code>, <code>select</code>, or <code>include</code> clauses — even 100% parameterized SQL leaks secrets through relational filters.</li>
  <li>Fetch users strictly by validated primitive identifiers (<code>$eq</code>), verify plaintext passwords with <code>argon2</code>/<code>bcrypt</code>, and store only hashed, single-use, short-lived reset tokens compared with <code>timingSafeEqual</code> behind rate limits — never use dynamic database filters or <code>$where</code>.</li>
  <li>Lock every endpoint with automated regression tests that fire operator objects and relation filters on every pull request so the bug cannot silently return.</li>
</ul>

<a class="link-card" href="https://portswigger.net/web-security/nosql-injection" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy: NoSQL Injection</span><span class="lc-sub">Free, hands-on interactive labs covering MongoDB operator injection, syntax injection ($where), and blind $regex token extraction.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Injection Prevention Cheat Sheet</span><span class="lc-sub">Official developer guidance on defending against SQL, NoSQL, ORM, and other injection classes with input validation and safe query APIs.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/943.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-943: Improper Neutralization of Special Elements in Data Query Logic</span><span class="lc-sub">The official CWE taxonomy entry covering NoSQL and ORM query-logic injection referenced in real CVEs such as CVE-2021-22911.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 1.3 — Command injection and path traversal</span><span class="lc-sub">See what happens when user input crosses from data into OS shell commands (child_process) and filesystem paths (../../etc/passwd).</span></span>
</a>
<a class="link-card" href="/courses/mongodb">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Related course: MongoDB</span><span class="lc-sub">Learn MongoDB documents, query operators, indexing, and safe Node.js driver patterns from the ground up.</span></span>
</a>
<a class="link-card" href="/courses/prisma-orm">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Related course: Prisma ORM</span><span class="lc-sub">Master Prisma schemas, typed queries, relations, and safe filtering patterns for Node.js + PostgreSQL backends.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · Injection</span>
<h2>Không viết một dòng SQL nào vẫn có thể bị chèn mã truy vấn</h2>
<p class="lead">Học xong <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>, rất nhiều lập trình viên thở phào: <em>"Dự án mình dùng MongoDB — làm gì có SQL!"</em> hoặc <em>"Mình dùng Prisma ORM — mọi câu SQL đều đã tham số hoá sẵn rồi!"</em> Cả hai niềm tin đó sụp đổ ngay giây phút server truyền thẳng một object (đối tượng) chưa kiểm kiểu từ <code>req.body</code> hay <code>req.query</code> vào bộ lọc truy vấn. Trong bài này, bạn sẽ tự tay chạy trên máy để thấy toán tử <code>$ne</code> của MongoDB vượt qua đăng nhập, thấy <code>$regex</code> moi từng ký tự của mã đặt lại mật khẩu, thấy một mini-ORM tham số hoá 100% vẫn làm lộ bí mật của admin qua bộ lọc quan hệ, rồi vá tận gốc bằng Node.js, Prisma, Mongoose và Spring Boot.</p>

<div class="callout warn"><strong>Nhắc lại ranh giới đạo đức:</strong> mọi payload (chuỗi/dữ liệu tấn công) trong bài này chỉ chạy cục bộ bên trong các script Node.js trên chính máy của bạn (mảng dữ liệu trong RAM và SQLite trong bộ nhớ) hoặc trên lab cục bộ ở <code>127.0.0.1</code> từ <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a>. Tuyệt đối không gửi payload toán tử NoSQL hay ORM tới bất kỳ trang web, API hay cổng thông tin trường học nào mà bạn không làm chủ và không có văn bản cho phép kiểm thử.</div>

<h3>Bản chất lỗ hổng: nhét "thẻ luật" vào ô vốn chỉ nhận dữ liệu</h3>
<p>Ở <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>, SQL injection xảy ra khi chữ người dùng nhập thoát khỏi dấu nháy và viết lại cú pháp câu SQL. <strong>NoSQL và ORM injection</strong> (chèn mã vào truy vấn NoSQL và ORM) — xếp mã <strong>CWE-943</strong> (<em>Improper Neutralization of Special Elements in Data Query Logic</em> — không vô hiệu hoá phần tử đặc biệt trong logic truy vấn dữ liệu) và thuộc nhóm <strong>OWASP A05:2025 Injection</strong> (trước là A03:2021) — phá vỡ đúng cùng một ranh giới giữa <strong>dữ liệu (data)</strong> và <strong>logic truy vấn (query logic)</strong>, chỉ khác là nó chẳng cần một dấu nháy hay từ khoá SQL nào cả.</p>
<p>Hãy tưởng tượng cổng bảo vệ ký túc xá không đọc tờ khai viết tay nữa mà dùng một khay thẻ hai ô có cấu trúc sẵn: <code>{ "email": [ô 1], "passcode": [ô 2] }</code>. Bình thường, sinh viên đặt một mảnh giấy xanh ghi chuỗi chữ thuần (<code>"123456"</code>) vào ô mật mã. Bây giờ tưởng tượng kẻ xấu không đặt giấy chữ thuần, mà nhét vào đúng ô đó một <strong>tấm thẻ luật</strong>: <code>{ "$ne": "" }</code> — nghĩa là <em>"khớp với MỌI mật mã miễn là KHÔNG rỗng"</em>. Vì máy quét hiểu được cả giấy chữ thuần lẫn thẻ luật trong cùng một ô, còn bảo vệ lại chẳng thèm kiểm tra xem <em>"khách đang đưa giấy chữ thuần hay thẻ luật?"</em>, cánh cổng bật mở ngay lập tức.</p>
<p>Đó chính xác là cách MongoDB (và các ORM dùng bộ lọc dạng object như Prisma, Mongoose, TypeORM hay Sequelize) bị chèn mã. Thay vì nối chuỗi, backend dựng một <strong>query object</strong> (đối tượng truy vấn) bằng JavaScript/JSON rồi đặt thẳng <code>req.body.password</code> hoặc <code>req.body.filter</code> vào trong. Khi client HTTP gửi JSON — hoặc gửi chuỗi truy vấn URL có dấu ngoặc vuông — trình phân tích request vui vẻ tạo ra một object JavaScript lồng nhau thay vì một chuỗi chữ. Hệ quản trị CSDL nhìn thấy object toán tử và thực thi nó như logic truy vấn.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-2-nosql-a1.webp?v=2" alt="Minh hoạ so sánh việc truyền thẳng object JSON chưa kiểm kiểu vào bộ lọc NoSQL/ORM khiến toán tử điều kiện mở tung kho dữ liệu, với việc đặt cổng kiểm kiểu runtime chỉ cho phép giá trị nguyên thuỷ đi qua và chặn đứng object toán tử."></p>
<p><em>Hình trên:</em> dải phía trên minh hoạ khi object JSON chưa kiểm kiểu lọt thẳng vào bộ lọc CSDL — chiếc chìa khoá toán tử màu đỏ mở tung mọi ngăn dữ liệu. Dải phía dưới minh hoạ cổng kiểm kiểu lúc chạy (runtime) đứng chắn trước CSDL: chỉ khối dữ liệu nguyên thuỷ màu xanh mới đi qua được, còn object toán tử màu đỏ bị bật ngược lại.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kẻ xấu gửi object JSON</span><span class="lz-d">Thay vì gửi chuỗi mật khẩu, client gửi <code>{"email":"admin@labflow.local","password":{"$ne":""}}</code> (hoặc query string <code>password[$ne]=x</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Parser dựng thành object lồng</span><span class="lz-d"><code>express.json()</code> (hoặc bộ phân tích query mở rộng <code>qs</code> của Express 4) biến đầu vào đó thành object JS thật: <code>{ $ne: "" }</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Backend bỏ qua kiểm kiểu runtime</span><span class="lz-d">Route truyền thẳng <code>{ email: body.email, passwordHash: body.password }</code> vào <code>users.findOne(...)</code> mà không kiểm <code>typeof === 'string'</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">MongoDB thực thi toán tử</span><span class="lz-d">MongoDB hiểu <code>$ne</code> là toán tử "khác" (not equal). Vì hash mật khẩu lưu trong CSDL của admin không rỗng, bộ lọc khớp ngay và cho kẻ xấu vào bằng tài khoản admin.</span></div>
</div>

<h3>Thấy tận mắt trên máy bạn: vượt đăng nhập bằng $ne, query string và moi bí mật mù bằng $regex</h3>
<p>Hãy chạy một script Node.js tự đủ, không cần cài bất kỳ gói nào. Để bạn nhìn rõ mồn một bên trong CSDL đang làm gì, Demo 1 tự viết một bộ khớp truy vấn MongoDB tối giản dài khoảng 15 dòng (<code>matchesCondition</code>) mô phỏng đúng hành vi của các toán tử thật <code>$ne</code>, <code>$eq</code>, <code>$gt</code>, <code>$regex</code>, <code>$in</code>, <code>$exists</code>, kèm hàm <code>parseExtendedQuery</code> mô phỏng cách bộ phân tích query mặc định <code>qs</code> của Express 4 tự biến <code>?password[$ne]=anything</code> thành object lồng nhau.</p>
<p><em>Lưu ý phiên bản Express 4 vs. Express 5:</em> ở Express 4, cài đặt <code>query parser</code> mặc định là <code>'extended'</code> (dùng thư viện <code>qs</code>), tự động chuyển cú pháp ngoặc vuông trong chuỗi truy vấn URL (<code>req.query</code>) kiểu <code>?password[$ne]=1</code> thành object lồng nhau. Sang Express 5, mặc định đã đổi thành <code>'simple'</code> (dùng <code>querystring</code> có sẵn của Node, giữ nguyên khoá phẳng dạng chuỗi) — nhưng nhiều dự án vẫn tự bật lại <code>'extended'</code> để hỗ trợ bộ lọc lồng nhau. Độc lập với <code>query parser</code>, thân POST dạng <code>application/x-www-form-urlencoded</code> (<code>req.body</code>) lại do <code>express.urlencoded({ extended: true | false })</code> quyết định, còn middleware <code>express.json()</code> thì <strong>luôn luôn</strong> phân tích object lồng trong JSON body ở mọi phiên bản Express.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 01-nosql-operator-lo-hong.mjs rồi chạy: node 01-nosql-operator-lo-hong.mjs</span>

<span class="tok-comment">// Dữ liệu giả lập collection "users" trong MongoDB (chỉ chạy trong bộ nhớ)</span>
const usersCollection = [
  {
    _id: 'u1',
    email: 'admin@labflow.local',
    passwordHash: 'demo_argon2:AdminPass#2026',
    role: 'admin',
    resetToken: 'rt_94k2x',
  },
  {
    _id: 'u2',
    email: 'cuong@labflow.local',
    passwordHash: 'demo_argon2:StudentPass#2026',
    role: 'student',
    resetToken: 'rt_11m8p',
  },
];

<span class="tok-comment">// Bộ khớp truy vấn MongoDB tối giản (minh hoạ cách engine đánh giá toán tử $ne, $gt, $regex...)</span>
function matchesCondition(fieldValue, condition) {
  if (condition !== null &amp;&amp; typeof condition === 'object' &amp;&amp; !Array.isArray(condition)) {
    for (const [op, operand] of Object.entries(condition)) {
      if (op === '$ne' &amp;&amp; !(fieldValue !== operand)) return false;
      else if (op === '$eq' &amp;&amp; !(fieldValue === operand)) return false;
      else if (op === '$gt' &amp;&amp; !(typeof fieldValue === typeof operand &amp;&amp; fieldValue &gt; operand)) return false;
      else if (op === '$regex' &amp;&amp; !(typeof fieldValue === 'string' &amp;&amp; new RegExp(operand).test(fieldValue))) return false;
      else if (op === '$in' &amp;&amp; !(Array.isArray(operand) &amp;&amp; operand.includes(fieldValue))) return false;
      else if (op === '$exists' &amp;&amp; !((fieldValue !== undefined) === Boolean(operand))) return false;
      else if (!['$ne', '$eq', '$gt', '$regex', '$in', '$exists'].includes(op)) return false;
    }
    return true;
  }
  return fieldValue === condition;
}

function findOne(collection, filter) {
  return (
    collection.find((doc) =&gt;
      Object.entries(filter).every(([field, cond]) =&gt; matchesCondition(doc[field], cond))
    ) ?? null
  );
}

<span class="tok-comment">// Mô phỏng bộ phân tích query mở rộng của Express 4 (qs): biến ?a[$ne]=x thành { a: { $ne: 'x' } }</span>
function parseExtendedQuery(queryString) {
  const result = {};
  for (const [rawKey, value] of new URLSearchParams(queryString)) {
    const bracket = rawKey.match(/^([^[]+)&#92;[([^&#92;]]+)&#92;]$/);
    if (bracket) {
      const [, field, nestedKey] = bracket;
      result[field] = { ...(result[field] ?? {}), [nestedKey]: value };
    } else {
      result[rawKey] = value;
    }
  }
  return result;
}

<span class="tok-comment">// LỖ HỔNG #1: Truyền thẳng trường password từ JSON body vào filter MongoDB không kiểm kiểu</span>
function postLoginVulnerable(rawJsonBody) {
  const body = JSON.parse(rawJsonBody);
  const filter = { email: body.email, passwordHash: body.password };
  console.log('[Mongo filter /login]', JSON.stringify(filter));
  const user = findOne(usersCollection, filter);
  return user
    ? { status: 200, body: { ok: true, user: { email: user.email, role: user.role } } }
    : { status: 401, body: { ok: false, error: 'Invalid credentials' } };
}

<span class="tok-comment">// LỖ HỔNG #2: Truyền thẳng req.query (đã parse ngoặc vuông) vào filter</span>
function getLoginQueryVulnerable(queryString) {
  const query = parseExtendedQuery(queryString);
  const filter = { email: query.email, passwordHash: query.password };
  console.log('[Mongo filter /query]', JSON.stringify(filter));
  const user = findOne(usersCollection, filter);
  return user
    ? { status: 200, body: { ok: true, user: { email: user.email, role: user.role } } }
    : { status: 401, body: { ok: false, error: 'Invalid credentials' } };
}

<span class="tok-comment">// LỖ HỔNG #3: Kiểm tra resetToken bằng filter động -&gt; mở đường Blind NoSQLi qua $regex</span>
function postVerifyResetTokenVulnerable(rawJsonBody) {
  const body = JSON.parse(rawJsonBody);
  const filter = { email: body.email, resetToken: body.token };
  const user = findOne(usersCollection, filter);
  return user
    ? { status: 200, body: { valid: true } }
    : { status: 400, body: { valid: false } };
}

console.log('=== 1. Normal login with wrong password ===');
console.log(
  JSON.stringify(
    postLoginVulnerable('{"email":"admin@labflow.local","password":"wrong"}')
  )
);

console.log('&#92;n=== 2. NoSQL injection via JSON body ($ne operator) ===');
console.log(
  JSON.stringify(
    postLoginVulnerable('{"email":"admin@labflow.local","password":{"$ne":""}}')
  )
);

console.log('&#92;n=== 3. NoSQL injection via URL query string (bracket syntax) ===');
console.log(
  JSON.stringify(
    getLoginQueryVulnerable('email=admin@labflow.local&amp;password[$ne]=anything')
  )
);

console.log('&#92;n=== 4. Blind NoSQL injection leaking resetToken with $regex ===');
for (const prefix of ['^rt_0', '^rt_9', '^rt_94', '^rt_94k']) {
  const res = postVerifyResetTokenVulnerable(
    JSON.stringify({ email: 'admin@labflow.local', token: { $regex: prefix } })
  );
  console.log(&#96;Probe &#36;{prefix.padEnd(8)} -&gt;&#96;, JSON.stringify(res));
}</code></pre>

<div class="out">=== 1. Normal login with wrong password ===
[Mongo filter /login] {"email":"admin@labflow.local","passwordHash":"wrong"}
{"status":401,"body":{"ok":false,"error":"Invalid credentials"}}

=== 2. NoSQL injection via JSON body ($ne operator) ===
[Mongo filter /login] {"email":"admin@labflow.local","passwordHash":{"$ne":""}}
{"status":200,"body":{"ok":true,"user":{"email":"admin@labflow.local","role":"admin"}}}

=== 3. NoSQL injection via URL query string (bracket syntax) ===
[Mongo filter /query] {"email":"admin@labflow.local","passwordHash":{"$ne":"anything"}}
{"status":200,"body":{"ok":true,"user":{"email":"admin@labflow.local","role":"admin"}}}

=== 4. Blind NoSQL injection leaking resetToken with $regex ===
Probe ^rt_0    -&gt; {"status":400,"body":{"valid":false}}
Probe ^rt_9    -&gt; {"status":200,"body":{"valid":true}}
Probe ^rt_94   -&gt; {"status":200,"body":{"valid":true}}
Probe ^rt_94k  -&gt; {"status":200,"body":{"valid":true}}</div>

<p>Đọc kỹ từng dòng output đó — không hề có một dấu nháy đơn, dấu chấm phẩy hay từ khoá SQL nào, vậy mà hệ thống vẫn thủng theo ba kiểu khác nhau:</p>
<ul>
  <li><strong>Ca 2 (Toán tử <code>$ne</code> trong JSON body):</strong> client gửi một object <code>{"$ne":""}</code> vào chỗ lập trình viên mặc định tưởng là chuỗi. Bộ lọc biến thành <em>"tìm người dùng có <code>email = admin@labflow.local</code> và <code>passwordHash</code> khác rỗng"</em> — trả ngay <code>200</code> với <code>"role":"admin"</code>. Thậm chí gửi <code>{"email":{"$ne":""},"password":{"$ne":""}}</code> còn đăng nhập thẳng vào tài khoản đầu tiên trong collection mà chẳng cần biết email của ai!</li>
  <li><strong>Ca 3 (Chèn ngoặc vuông trên URL query string và thân form-urlencoded):</strong> ngay cả trên endpoint <strong>không</strong> nhận JSON body, cú pháp ngoặc vuông vẫn tạo ra object lồng thông qua hai cấu hình Express độc lập nhau: với chuỗi truy vấn URL (<code>req.query</code>), cài đặt <code>query parser</code> mặc định của Express 4 (<code>'extended'</code>, dùng <code>qs</code>) tự chuyển <code>?password[$ne]=anything</code> thành object <code>{ "$ne": "anything" }</code>; còn với thân POST dạng <code>application/x-www-form-urlencoded</code> (<code>req.body</code>), middleware <code>express.urlencoded({ extended: true })</code> cũng dùng <code>qs</code> và biến <code>password[$ne]=anything</code> thành object trừ khi bạn đặt <code>{ extended: false }</code>.</li>
  <li><strong>Ca 4 (Blind NoSQL injection — chèn mã NoSQL mù bằng <code>$regex</code>):</strong> nhìn endpoint xác minh mã đặt lại mật khẩu. Nó không bao giờ in <code>resetToken</code> ra phản hồi — chỉ trả <code>valid: true</code> hoặc <code>valid: false</code>. Bằng cách gửi lần lượt <code>{"$regex":"^rt_0"}</code>, <code>{"$regex":"^rt_1"}</code>… cho tới khi <code>{"$regex":"^rt_9"}</code> bật sang <code>200</code>, kẻ xấu dò ra toàn bộ token từng ký tự một.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thử tiền tố với dấu neo ^</span><span class="lz-d">Gửi <code>{"token":{"$regex":"^rt_0"}}</code>, <code>^rt_1</code>… rồi quan sát mã HTTP <code>200</code> (<code>valid: true</code>) hay <code>400</code> (<code>valid: false</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chốt ký tự vừa khớp</span><span class="lz-d"><code>^rt_9</code> trả về <code>200</code>, chắc chắn ký tự ngay sau <code>rt_</code> là <code>9</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nối dần cho tới hết chuỗi</span><span class="lz-d">Thử tiếp <code>^rt_90</code>…<code>^rt_94</code> -&gt; <code>^rt_94k</code> -&gt; <code>^rt_94k2x$</code> (dấu <code>$</code> xác nhận hết chuỗi). Một script ngắn dò xong token 32 ký tự trong vài giây.</span></div>
</div>

<p>Còn một mối nguy nữa của MongoDB rất giống trò nối chuỗi SQL ở Bài 1.1: <strong>chèn mã JavaScript phía máy chủ qua <code>$where</code></strong>. MongoDB có toán tử cũ tên là <code>$where</code> (và <code>$function</code>) cho phép chạy biểu thức JavaScript ngay trong máy chủ CSDL. Nếu ứng dụng viết <code>{ $where: "this.email == '" + email + "'" }</code>, kẻ xấu gửi <code>' || '1'=='1</code> (y hệt kiểu thoát dấu nháy ở SQLi, chỉ đổi sang cú pháp JS!) để vượt bộ lọc hoặc gây trễ thời gian moi dữ liệu. Quy tắc rất rõ: <strong>tuyệt đối không đưa dữ liệu người dùng vào <code>$where</code> hay <code>$function</code></strong>, và tắt thực thi JavaScript phía máy chủ trong cấu hình MongoDB (<code>security.javascriptEnabled: false</code>) nếu ứng dụng không dùng tới.</p>

<p>Dưới đây là bảng tra nhanh các toán tử MongoDB bạn cần nhận ra ngay khi đọc log bảo mật hay báo cáo kiểm thử:</p>
<table>
  <thead>
    <tr>
      <th>Toán tử</th>
      <th>Ý nghĩa bình thường trong MongoDB</th>
      <th>Cách kẻ xấu lợi dụng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>$ne</code></td>
      <td>Khác (<code>!=</code> — not equal)</td>
      <td><code>{"password":{"$ne":""}}</code> vượt qua phép so bằng và đăng nhập không cần mật khẩu.</td>
    </tr>
    <tr>
      <td><code>$gt</code> / <code>$gte</code></td>
      <td>Lớn hơn (<code>&gt;</code> — greater than)</td>
      <td><code>{"password":{"$gt":""}}</code> khớp mọi chuỗi không rỗng — chiêu lách kinh điển khi lập trình viên chỉ chặn riêng <code>$ne</code>.</td>
    </tr>
    <tr>
      <td><code>$regex</code></td>
      <td>Khớp biểu thức chính quy (regular expression)</td>
      <td>Moi từng ký tự của token bí mật hoặc tên tài khoản (Blind NoSQLi) — hoặc gây treo CPU do ReDoS (học ở <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Bài 6.4</a>).</td>
    </tr>
    <tr>
      <td><code>$in</code> / <code>$nin</code></td>
      <td>Nằm trong / không nằm trong mảng</td>
      <td>Thử cả danh sách email admin hoặc vượt qua danh sách loại trừ.</td>
    </tr>
    <tr>
      <td><code>$exists</code></td>
      <td>Kiểm tra trường có tồn tại không</td>
      <td><code>{"mfaSecret":{"$exists":true}}</code> dò xem document có chứa các trường ẩn nhạy cảm hay không.</td>
    </tr>
    <tr>
      <td><code>$where</code></td>
      <td>Chạy biểu thức JS trên máy chủ CSDL</td>
      <td>Gây chèn mã JavaScript toàn diện nếu nối chuỗi đầu vào người dùng vào biểu thức.</td>
    </tr>
  </tbody>
</table>

<h3>Vá NoSQL injection tận gốc: kiểm kiểu lúc chạy (runtime) và so sánh an toàn</h3>
<p>Vì sao Demo 1 bị vỡ? Vì JavaScript là ngôn ngữ kiểu động (dynamically typed): một biến tên <code>password</code> có thể là chuỗi <code>"abc"</code> ở request này, nhưng lại biến thành object <code>{ $ne: "" }</code> ở request ngay sau. Cách chữa tận gốc gồm đúng hai lớp:</p>
<ol>
  <li><strong>Ép kiểm kiểu dữ liệu nguyên thuỷ lúc chạy trước khi chạm vào CSDL:</strong> kiểm tra mọi request đầu vào bằng thư viện schema (như <strong>Zod</strong> trong Node.js/TypeScript hoặc DTO <strong>Bean Validation</strong> trong Spring Boot) hoặc kiểm tường minh <code>typeof value === 'string'</code>. Từ chối ngay mọi object, mảng hoặc kiểu lạ bằng mã HTTP <code>400 Bad Request</code>.</li>
  <li><strong>Không bao giờ so khớp mật khẩu hay reset token ngay trong bộ lọc CSDL:</strong> chỉ truy vấn CSDL bằng định danh nguyên thuỷ đã kiểm kiểu (ví dụ <code>{ email: { $eq: email } }</code> — bọc trong <code>$eq</code> để chốt rõ ý định so bằng nguyên văn). Client luôn gửi <code>password</code> dạng chữ thường qua HTTPS — <strong>tuyệt đối không gửi <code>passwordHash</code></strong> (nhận hash từ client sẽ mở lỗ hổng <em>pass-the-hash</em>: ai lộ được cột hash trong CSDL là đăng nhập được ngay). Trên máy chủ, kiểm tra <code>password</code> với <code>user.passwordHash</code> bằng <code>argon2.verify</code>/<code>bcrypt.compare</code> (xem Phần A bên dưới và <a href="/courses/web-security/learn?lessonSlug=sec-4-1-mat-khau">Bài 4.1</a>; Demo 2 dùng hàm giả lập <code>verifyPasswordDemo</code> để bạn chạy ngay không cần <code>npm install</code>). Với reset token, chỉ lưu bản băm (ví dụ SHA-256) trong CSDL rồi băm token client gửi và so sánh bằng <code>crypto.timingSafeEqual</code> (thời gian hằng).</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 02-va-nosql-type-check.mjs rồi chạy: node 02-va-nosql-type-check.mjs</span>
import { createHash, timingSafeEqual } from 'node:crypto';

<span class="tok-comment">// Băm reset token bằng SHA-256 để CSDL chỉ lưu hash, không bao giờ lưu token thô</span>
function hashToken(token) {
  return createHash('sha256').update(token, 'utf8').digest('hex');
}

const usersCollection = [
  {
    _id: 'u1',
    email: 'admin@labflow.local',
    passwordHash: 'demo_argon2:AdminPass#2026',
    role: 'admin',
    resetTokenHash: hashToken('rt_94k2x'),
  },
  {
    _id: 'u2',
    email: 'cuong@labflow.local',
    passwordHash: 'demo_argon2:StudentPass#2026',
    role: 'student',
    resetTokenHash: hashToken('rt_11m8p'),
  },
];

function matchesCondition(fieldValue, condition) {
  if (condition !== null &amp;&amp; typeof condition === 'object' &amp;&amp; !Array.isArray(condition)) {
    for (const [op, operand] of Object.entries(condition)) {
      if (op === '$ne' &amp;&amp; !(fieldValue !== operand)) return false;
      else if (op === '$eq' &amp;&amp; !(fieldValue === operand)) return false;
      else if (op === '$regex' &amp;&amp; !(typeof fieldValue === 'string' &amp;&amp; new RegExp(operand).test(fieldValue))) return false;
      else if (!['$ne', '$eq', '$regex'].includes(op)) return false;
    }
    return true;
  }
  return fieldValue === condition;
}

function findOne(collection, filter) {
  return (
    collection.find((doc) =&gt;
      Object.entries(filter).every(([field, cond]) =&gt; matchesCondition(doc[field], cond))
    ) ?? null
  );
}

<span class="tok-comment">// Hàm kiểm kiểu nghiêm ngặt ở runtime (tương đương Zod z.string().min(1).max(200))</span>
function requirePlainString(value, fieldName) {
  if (typeof value !== 'string' || value.length === 0 || value.length &gt; 200) {
    throw new Error(&#96;INVALID_FIELD:&#36;{fieldName}&#96;);
  }
  return value;
}

<span class="tok-comment">// Chuỗi giả lập thay cho await argon2.verify(user.passwordHash, password) (xem Phần A &amp; Bài 4.1)</span>
<span class="tok-comment">// Client luôn gửi password thô qua HTTPS, tuyệt đối không bao giờ gửi passwordHash</span>
function verifyPasswordDemo(storedHash, plainPassword) {
  return storedHash === &#96;demo_argon2:&#36;{plainPassword}&#96;;
}

<span class="tok-comment">// So sánh thời gian hằng chỉ giữ riêng cho bản băm của reset token</span>
function safeEqual(a, b) {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  return bufA.length === bufB.length &amp;&amp; timingSafeEqual(bufA, bufB);
}

<span class="tok-comment">// ĐÃ VÁ #1: Kiểm kiểu string cho email &amp; password + chỉ truy vấn bằng email ($eq), kiểm mật khẩu ở app</span>
function postLoginSafe(rawJsonBody) {
  let email, password;
  try {
    const body = JSON.parse(rawJsonBody);
    email = requirePlainString(body?.email, 'email');
    password = requirePlainString(body?.password, 'password');
  } catch (err) {
    return { status: 400, body: { ok: false, error: err.message } };
  }

  const user = findOne(usersCollection, { email: { $eq: email } });
  if (!user || !verifyPasswordDemo(user.passwordHash, password)) {
    return { status: 401, body: { ok: false, error: 'Invalid credentials' } };
  }
  return { status: 200, body: { ok: true, user: { email: user.email, role: user.role } } };
}

<span class="tok-comment">// ĐÃ VÁ #2: Kiểm kiểu chuỗi, băm token client gửi và so với resetTokenHash bằng timingSafeEqual</span>
function postVerifyResetTokenSafe(rawJsonBody) {
  let email, token;
  try {
    const body = JSON.parse(rawJsonBody);
    email = requirePlainString(body?.email, 'email');
    token = requirePlainString(body?.token, 'token');
  } catch (err) {
    return { status: 400, body: { valid: false, error: err.message } };
  }

  const user = findOne(usersCollection, { email: { $eq: email } });
  const ok = Boolean(user &amp;&amp; safeEqual(user.resetTokenHash, hashToken(token)));
  return ok ? { status: 200, body: { valid: true } } : { status: 400, body: { valid: false } };
}

console.log('=== 1. Valid student login still works ===');
console.log(
  JSON.stringify(
    postLoginSafe('{"email":"cuong@labflow.local","password":"StudentPass#2026"}')
  )
);

console.log('&#92;n=== 2. Same $ne operator payload is rejected with 400 ===');
console.log(
  JSON.stringify(
    postLoginSafe('{"email":"admin@labflow.local","password":{"$ne":""}}')
  )
);

console.log('&#92;n=== 3. Same $regex blind payload is rejected with 400 ===');
console.log(
  JSON.stringify(
    postVerifyResetTokenSafe('{"email":"admin@labflow.local","token":{"$regex":"^rt_9"}}')
  )
);

console.log('&#92;n=== 4. Exact valid resetToken still passes ===');
console.log(
  JSON.stringify(
    postVerifyResetTokenSafe('{"email":"admin@labflow.local","token":"rt_94k2x"}')
  )
);</code></pre>

<div class="out">=== 1. Valid student login still works ===
{"status":200,"body":{"ok":true,"user":{"email":"cuong@labflow.local","role":"student"}}}

=== 2. Same $ne operator payload is rejected with 400 ===
{"status":400,"body":{"ok":false,"error":"INVALID_FIELD:password"}}

=== 3. Same $regex blind payload is rejected with 400 ===
{"status":400,"body":{"valid":false,"error":"INVALID_FIELD:token"}}

=== 4. Exact valid resetToken still passes ===
{"status":200,"body":{"valid":true}}</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình dùng TypeScript (<code>const { email, password } = req.body as LoginBody</code>), nên <code>password</code> chắc chắn là <code>string</code> rồi!"</strong> Đây là hiểu lầm tốn kém bậc nhất trong các dự án Node.js + TypeScript. Kiểu dữ liệu của TypeScript chỉ tồn tại <strong>ở lúc biên dịch (compile time)</strong> — khi <code>tsc</code> dịch sang JavaScript, toàn bộ <code>interface</code> và phép ép kiểu <code>as LoginBody</code> bị xoá sạch không còn dấu vết. Lúc chạy thật (runtime), Express vẫn đưa cho bạn nguyên xi object JSON mà kẻ xấu gửi lên, kể cả <code>{ "$ne": "" }</code>. Khai báo kiểu TypeScript không kiểm tra gì lúc chạy cả; bạn luôn phải kiểm dữ liệu HTTP lúc chạy bằng Zod (hoặc <code>typeof</code> tường minh).</p></div>

<h3>ORM injection: Prisma, Sequelize và TypeORM vẫn rò bí mật dù SQL đã tham số hoá 100%</h3>
<p>Bây giờ giả sử dự án của bạn dùng <strong>PostgreSQL + Prisma ORM</strong> (không đụng một chút MongoDB nào). Liệu bạn có còn dính lỗi chèn object truy vấn không? <strong>Có — và nó xảy ra thường xuyên hơn bạn tưởng.</strong></p>
<p>Tình huống rất quen thuộc trong đồ án lẫn đi làm: frontend cần một thanh lọc đa năng cho danh sách đặt phòng lab (<code>POST /api/bookings/search</code> hoặc <code>GET /api/bookings?filter=...</code>). Để viết nhanh, lập trình viên backend truyền thẳng object lọc từ client vào ORM theo một trong hai kiểu nguy hiểm: (1) <code>prisma.booking.findMany({ where: req.body.filter })</code> không ghim chủ sở hữu, hoặc (2) rải bộ lọc sau <code>userId</code>: <code>where: { userId: currentUser.id, ...req.body.filter }</code>. Lưu ý chi tiết rất dễ nhầm ở kiểu (2): nếu <code>userId</code> giữ nguyên là người đang đăng nhập thì lọc quan hệ <code>user.reset_token</code> chỉ chạy trên đúng dòng của chính họ — nhưng vì <code>...req.body.filter</code> đứng <em>sau</em> <code>userId</code>, kẻ tấn công chỉ việc gửi kèm <code>"userId": { "not": 0 }</code> để gỡ ghim chủ sở hữu trước, rồi mới dò sang quan hệ của admin!</p>
<p>Hãy xem điều gì xảy ra qua đủ 4 tầng — ngay cả khi ORM bên dưới sinh ra câu SQL <strong>tham số hoá 100%</strong>, không hề có một lỗi SQL injection nào:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. JSON từ client</span><span class="lz-v">Kẻ xấu gửi một bộ lọc quan hệ lồng nhau: <code>{ "user": { "role": "admin", "reset_token": { "startsWith": "rt_7" } } }</code> (gửi kèm <code>"userId": { "not": 0 }</code> nếu route có ghim <code>userId</code> trước phép spread) — chẳng có dấu <code>$</code>, cũng chẳng có dấu nháy SQL!</span></div>
  <div class="lz-layer"><span class="lz-k">2. Route backend</span><span class="lz-v">Truyền thẳng <code>req.body.filter</code> vào <code>where: req.body.filter</code> (không ghim chủ), hoặc rải <code>{ userId: req.user.id, ...req.body.filter }</code> khiến <code>userId: { not: 0 }</code> của kẻ tấn công gỡ ghim chủ sở hữu trước khi dò quan hệ.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Trình biên dịch ORM</span><span class="lz-v">ORM trung thực dịch <code>user.reset_token.startsWith</code> thành câu SQL hợp lệ có tham số hoá hẳn hoi: <code>JOIN users u ... WHERE u.reset_token LIKE ?</code> với tham số <code>["rt_7%"]</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Rò rỉ mù (Blind leak)</span><span class="lz-v">API trả về 1 lịch đặt phòng khi tiền tố đúng và 0 lịch khi sai. Kẻ xấu moi sạch <code>reset_token</code> của admin từng ký tự một — mà chẳng cần SQLi!</span></div>
</div>

<p>Hãy tự kiểm chứng trên chính máy bạn bằng <code>node:sqlite</code> thật! Demo 3 dựng một mini-ORM có tham số hoá mô phỏng cú pháp <code>where</code> của Prisma (hỗ trợ <code>startsWith</code>, <code>not</code> và quan hệ <code>user</code>), dịch ra 100% SQL dùng dấu <code>?</code>. Nhìn kỹ các dòng <code>[ORM SQL]</code> in ra — mọi câu SQL đều tham số hoá sạch sẽ, vậy mà cả hai đòn tấn công đều trót lọt cho tới khi ta chuyển sang DTO danh sách trắng tường minh:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 03-orm-filter-leak.mjs rồi chạy: node 03-orm-filter-leak.mjs</span>
import { DatabaseSync } from 'node:sqlite';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE users (
    id INTEGER PRIMARY KEY,
    email TEXT NOT NULL,
    role TEXT NOT NULL,
    reset_token TEXT NOT NULL
  );
  CREATE TABLE bookings (
    id INTEGER PRIMARY KEY,
    room_code TEXT NOT NULL,
    status TEXT NOT NULL,
    user_id INTEGER NOT NULL REFERENCES users(id)
  );
  INSERT INTO users (id, email, role, reset_token) VALUES
    (1, 'admin@labflow.local', 'admin', 'rt_78qz'),
    (2, 'cuong@labflow.local', 'student', 'rt_11ab');
  INSERT INTO bookings (id, room_code, status, user_id) VALUES
    (101, 'B301', 'approved', 1),
    (102, 'B302', 'pending', 2);
&#96;);

<span class="tok-comment">// Mini-ORM mô phỏng Prisma where: sinh 100% SQL tham số hoá (KHÔNG có SQL injection)</span>
const BOOKING_COLS = new Set(['id', 'room_code', 'status', 'user_id']);
const USER_COLS = new Set(['id', 'email', 'role', 'reset_token']);

function compileFilter(alias, allowedCols, filterObj, clauses, params) {
  for (const [key, val] of Object.entries(filterObj)) {
    if (!allowedCols.has(key)) throw new Error('Unknown column: ' + key);
    if (val !== null &amp;&amp; typeof val === 'object') {
      if (typeof val.startsWith === 'string') {
        clauses.push(&#96;&#36;{alias}.&#36;{key} LIKE ?&#96;);
        params.push(val.startsWith + '%');
      } else if (val.not !== undefined) {
        clauses.push(&#96;&#36;{alias}.&#36;{key} != ?&#96;);
        params.push(val.not);
      }
    } else {
      clauses.push(&#96;&#36;{alias}.&#36;{key} = ?&#96;);
      params.push(val);
    }
  }
}

function ormFindBookings(where) {
  const clauses = [];
  const params = [];
  let joinUsers = false;

  for (const [key, val] of Object.entries(where)) {
    if (key === 'user' &amp;&amp; val &amp;&amp; typeof val === 'object') {
      joinUsers = true;
      compileFilter('u', USER_COLS, val, clauses, params);
    } else {
      compileFilter('b', BOOKING_COLS, { [key]: val }, clauses, params);
    }
  }

  const sql =
    'SELECT b.id, b.room_code, b.status FROM bookings b' +
    (joinUsers ? ' JOIN users u ON u.id = b.user_id' : '') +
    (clauses.length ? ' WHERE ' + clauses.join(' AND ') : '');

  console.log('[ORM SQL]', sql, '| params:', JSON.stringify(params));
  return db.prepare(sql).all(...params);
}

<span class="tok-comment">// LỖ HỔNG ORM #1: Cho client gửi trực tiếp object "where" (cho phép lọc qua quan hệ user)</span>
function searchBookingsVulnerable(clientFilter) {
  return ormFindBookings(clientFilter);
}

<span class="tok-comment">// LỖ HỔNG ORM #2: Spread clientFilter SAU user_id -&gt; client ghi đè luôn chủ sở hữu</span>
function myBookingsOverwriteVulnerable(currentUserId, clientFilter) {
  const where = { user_id: currentUserId, ...clientFilter };
  return ormFindBookings(where);
}

<span class="tok-comment">// ĐÃ VÁ: Chỉ nhận đúng các trường nguyên thuỷ trong danh sách trắng, khoá cứng user_id</span>
const ALLOWED_STATUS = new Set(['pending', 'approved', 'cancelled']);

function myBookingsSafe(currentUserId, clientQuery) {
  if (!clientQuery || typeof clientQuery !== 'object' || Array.isArray(clientQuery)) {
    throw new Error('INVALID_FILTER');
  }
  const where = {};
  if (clientQuery.status !== undefined) {
    if (typeof clientQuery.status !== 'string' || !ALLOWED_STATUS.has(clientQuery.status)) {
      throw new Error('INVALID_STATUS');
    }
    where.status = clientQuery.status;
  }
  if (clientQuery.room_code !== undefined) {
    if (typeof clientQuery.room_code !== 'string' || !/^[A-Z][0-9]{3}$/.test(clientQuery.room_code)) {
      throw new Error('INVALID_ROOM_CODE');
    }
    where.room_code = clientQuery.room_code;
  }
  <span class="tok-comment">// Luôn khoá cứng user_id của người đang đăng nhập, không bao giờ spread clientQuery</span>
  where.user_id = currentUserId;
  return ormFindBookings(where);
}

console.log('=== 1. ORM Relational Leak (100% parameterized SQL, STILL leaks admin reset_token!) ===');
const hit = searchBookingsVulnerable({ user: { role: 'admin', reset_token: { startsWith: 'rt_7' } } });
const miss = searchBookingsVulnerable({ user: { role: 'admin', reset_token: { startsWith: 'rt_0' } } });
console.log("Guess startsWith 'rt_7' -&gt; rows:", hit.length);
console.log("Guess startsWith 'rt_0' -&gt; rows:", miss.length);

console.log('&#92;n=== 2. Spread overwrite bypasses currentUserId = 2 ===');
const stolen = myBookingsOverwriteVulnerable(2, { user_id: 1 });
console.log('Student #2 got admin bookings:', JSON.stringify(stolen));

console.log('&#92;n=== 3. Fixed explicit DTO builder ignores/blocks all injection ===');
console.log('Valid student query:', JSON.stringify(myBookingsSafe(2, { status: 'pending' })));
console.log(
  'Attempted relation + user_id override:',
  JSON.stringify(myBookingsSafe(2, { user_id: 1, user: { reset_token: { startsWith: 'rt_7' } } }))
);

db.close();</code></pre>

<div class="out">=== 1. ORM Relational Leak (100% parameterized SQL, STILL leaks admin reset_token!) ===
[ORM SQL] SELECT b.id, b.room_code, b.status FROM bookings b JOIN users u ON u.id = b.user_id WHERE u.role = ? AND u.reset_token LIKE ? | params: ["admin","rt_7%"]
[ORM SQL] SELECT b.id, b.room_code, b.status FROM bookings b JOIN users u ON u.id = b.user_id WHERE u.role = ? AND u.reset_token LIKE ? | params: ["admin","rt_0%"]
Guess startsWith 'rt_7' -&gt; rows: 1
Guess startsWith 'rt_0' -&gt; rows: 0

=== 2. Spread overwrite bypasses currentUserId = 2 ===
[ORM SQL] SELECT b.id, b.room_code, b.status FROM bookings b WHERE b.user_id = ? | params: [1]
Student #2 got admin bookings: [{"id":101,"room_code":"B301","status":"approved"}]

=== 3. Fixed explicit DTO builder ignores/blocks all injection ===
[ORM SQL] SELECT b.id, b.room_code, b.status FROM bookings b WHERE b.status = ? AND b.user_id = ? | params: ["pending",2]
Valid student query: [{"id":102,"room_code":"B302","status":"pending"}]
[ORM SQL] SELECT b.id, b.room_code, b.status FROM bookings b WHERE b.user_id = ? | params: [2]
Attempted relation + user_id override: [{"id":102,"room_code":"B302","status":"pending"}]</div>

<p>Nhìn thật kỹ Ca 1 trong output: <code>WHERE u.role = ? AND u.reset_token LIKE ? | params: ["admin","rt_7%"]</code>. Từng giá trị đều được bind tham số hoàn hảo, vậy mà số dòng trả về (<code>1</code> so với <code>0</code>) vẫn làm lộ token bí mật của admin! Và nhìn sang Ca 3: ngoài việc bỏ qua khoá lạ như <code>myBookingsSafe</code> làm ở đây, trên API chạy thật bạn nên tiến thêm một bước bằng <strong>Zod <code>.strict()</code></strong> để bất kỳ request nào chứa khoá ngoài danh sách như <code>user</code> hay <code>user_id</code> đều bị từ chối thẳng bằng HTTP <code>400</code> và ghi log cảnh báo hành vi dò quét.</p>
<p>Ba lỗi họ hàng sát sườn khác khi dùng Prisma, Mongoose, Sequelize hay TypeORM:</p>
<ul>
  <li><strong>Truyền đầu vào từ client vào <code>select</code> hoặc <code>include</code>:</strong> trong Prisma, <code>select</code> chọn chính xác cột nào của bảng được trả về, còn <code>include</code> tải kèm dữ liệu từ các bảng quan hệ (như <code>user</code> hay <code>sessions</code>). Nếu viết <code>prisma.user.findUnique({ where: { id }, select: req.body.select })</code>, kẻ xấu có thể tự chọn các cột ẩn như <code>{ "passwordHash": true, "resetToken": true }</code> (hoặc kéo theo bảng quan hệ nhạy cảm qua <code>include</code>) và đọc thẳng trong phản hồi JSON.</li>
  <li><strong>Truyền thẳng <code>req.body</code> vào <code>create()</code> hoặc <code>update()</code>:</strong> viết <code>prisma.user.update({ where: { id }, data: req.body })</code> cho phép client tự gửi thêm <code>{ "role": "admin" }</code>. Lỗ hổng họ hàng này gọi là <strong>Mass Assignment</strong> (gán hàng loạt) — bạn sẽ học và vá chi tiết ở <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>.</li>
  <li><strong>Gộp đệ quy khoá <code>__proto__</code> hoặc <code>constructor</code> từ JSON lạ:</strong> dùng hàm tự viết để merge sâu (deep merge) object từ request vào object cấu hình truy vấn có thể dẫn tới <strong>Prototype Pollution</strong> (ô nhiễm nguyên mẫu — học ở <a href="/courses/web-security/learn?lessonSlug=sec-6-3-xml-deser">Bài 6.3</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Mình khai báo <code>type: String</code> trong Mongoose Schema rồi, hoặc đã cài <code>express-mongo-sanitize</code>, vậy là an toàn 100%!"</strong> Cả hai niềm tin này đều có kẽ hở lớn. Thứ nhất, trong <strong>Mongoose</strong>, khai báo <code>passwordHash: { type: String }</code> <strong>không hề chặn</strong> <code>{ passwordHash: { $ne: "" } }</code>! Mongoose nhận ra <code>$ne</code> là một toán tử truy vấn hợp lệ mà vế phải <code>""</code> đúng là kiểu <code>String</code>, nên nó vẫn thực thi toán tử bình thường trừ khi bạn kiểm kiểu trước khi truy vấn hoặc bật <code>sanitizeFilter: true</code> (mặc định là <code>false</code>). Thứ hai, middleware kiểu <code>express-mongo-sanitize</code> xoá các khoá bắt đầu bằng <code>$</code> hoặc chứa dấu <code>.</code> — hữu ích làm lớp phụ cho MongoDB, nhưng <strong>hoàn toàn vô tác dụng</strong> trước ORM injection trên Prisma/Sequelize/TypeORM, vì toán tử của Prisma là từ tiếng Anh bình thường (<code>startsWith</code>, <code>not</code>, <code>gt</code>, <code>user</code>), chẳng có dấu <code>$</code> nào cả!</p></div>

<h3>Thực chiến Node.js: viết Express + Zod + Mongoose và Prisma đúng chuẩn</h3>
<p>Nếu bạn chưa từng dùng <strong>Zod</strong> (thư viện kiểm tra schema lúc chạy rất phổ biến cho JavaScript và TypeScript), hãy đọc đúng 3 dòng dưới đây trước khi xem đoạn mã thực tế:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Zod kiểm tra JSON ở RUNTIME và từ chối ngay object lọt vào ô vốn đòi string</span>
const schema = z.object({ email: z.string().email(), password: z.string().min(1) }).strict();
const parsed = schema.safeParse({ email: 'a@b.com', password: { $ne: '' } });
<span class="tok-comment">// parsed.success === false -&gt; trả HTTP 400 trước khi kịp gọi tới CSDL</span></code></pre>

<p>Bây giờ hãy so sánh trực tiếp cách viết dính lỗi và cách viết an toàn trên một backend Express + Mongoose (<a href="/courses/mongodb">MongoDB</a>) và một backend <a href="/courses/prisma-orm">Prisma ORM</a> + PostgreSQL:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Đoạn mã Express + Mongoose &amp; Prisma minh hoạ (không chạy trong bài; cùng hành vi với Demo 2 &amp; 3)</span>
import { z } from 'zod';
import argon2 from 'argon2';

<span class="tok-comment">// === PHẦN A: Express + Mongoose (MongoDB) ===</span>
const LoginSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(1).max(200),
}).strict();

<span class="tok-comment">// NGUY HIỂM: req.body.password có thể là { "$ne": "" }</span>
app.post('/api/login-bad', async (req, res) =&gt; {
  const user = await UserModel.findOne({
    email: req.body.email,
    passwordHash: req.body.password,
  });
  return user ? res.json({ ok: true }) : res.status(401).json({ ok: false });
});

<span class="tok-comment">// AN TOÀN: Zod ép chuỗi thuần lúc chạy + bọc $eq tường minh + kiểm mật khẩu bằng argon2</span>
app.post('/api/login', async (req, res) =&gt; {
  const parsed = LoginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid input' });

  const user = await UserModel.findOne({ email: { $eq: parsed.data.email } }).lean();
  if (!user || !(await argon2.verify(user.passwordHash, parsed.data.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  return res.json({ ok: true, role: user.role });
});

<span class="tok-comment">// === PHẦN B: Express + Prisma ORM (PostgreSQL) ===</span>
<span class="tok-comment">// Lưu ý: trong Prisma, select chọn cột nào trả về (còn include tải thêm bảng quan hệ).</span>
const BookingFilterSchema = z.object({
  status: z.enum(['pending', 'approved', 'cancelled']).optional(),
  roomCode: z.string().regex(/^[A-Z][0-9]{3}$/).optional(),
}).strict();

<span class="tok-comment">// NGUY HIỂM #1 (rò quan hệ): truyền thẳng where: req.body.filter (không ghim userId)</span>
<span class="tok-comment">// cho phép client dò ngay { user: { role: 'admin', resetToken: { startsWith: 'rt_7' } } }.</span>
<span class="tok-comment">// NGUY HIỂM #2 (ghi đè chủ -&gt; rò quan hệ): spread ...req.body.filter SAU userId cho phép</span>
<span class="tok-comment">// kẻ tấn công gửi { userId: { not: 0 }, user: { role: 'admin', resetToken: { startsWith: 'rt_7' } } }</span>
<span class="tok-comment">// để gỡ ghim userId trước, rồi mới dò sang quan hệ của admin.</span>
app.post('/api/bookings/search-bad', requireAuth, async (req, res) =&gt; {
  const rows = await prisma.booking.findMany({
    where: { userId: req.user.id, ...req.body.filter },
    <span class="tok-comment">// CŨNG NGUY HIỂM: select chọn cột nào trả về — client chọn được là lấy ngay passwordHash</span>
    <span class="tok-comment">// (và nếu để client kiểm soát include thì kéo lộ luôn bảng quan hệ nhạy cảm)</span>
    select: req.body.select,
  });
  return res.json(rows);
});

<span class="tok-comment">// AN TOÀN: DTO Zod .strict() + dựng where từng trường + select viết cứng</span>
app.post('/api/bookings/search', requireAuth, async (req, res) =&gt; {
  const parsed = BookingFilterSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid filter' });

  const rows = await prisma.booking.findMany({
    where: {
      userId: req.user.id,
      ...(parsed.data.status ? { status: parsed.data.status } : {}),
      ...(parsed.data.roomCode ? { roomCode: parsed.data.roomCode } : {}),
    },
    select: { id: true, roomCode: true, status: true, createdAt: true },
  });
  return res.json(rows);
});</code></pre>

<h3>Bên Spring Boot / Java: DTO có kiểu chặt, BasicQuery và Criteria động</h3>
<p>Khi làm backend Java với <a href="/courses/spring-boot">Spring Boot</a>, kiểu tĩnh (static typing) của Java cho bạn một lợi thế rất lớn — <strong>miễn là bạn đừng tự tay vứt nó đi!</strong> Khi controller nhận vào một Java <code>record</code> DTO (lớp dữ liệu bất biến viết gọn từ Java 16) gắn annotation Bean Validation (<code>@NotBlank</code>, <code>@Email</code>), <strong>Jackson</strong> (thư viện mặc định của Spring Boot dùng để đọc JSON đầu vào thành đối tượng Java) sẽ từ chối giải tuần tự <code>"password": { "$ne": "" }</code> vào trường <code>String</code> và tự động trả về HTTP <code>400 Bad Request</code>.</p>
<p>Vậy lập trình viên Spring Boot vẫn có thể dính NoSQL/ORM injection ở đâu? Ở đúng ba chỗ: (1) nối chuỗi thủ công vào <code>BasicQuery</code> (lớp của Spring Data MongoDB cho phép dựng truy vấn trực tiếp từ một chuỗi JSON thô); (2) nhận <code>Map&lt;String, Object&gt;</code> hoặc <code>JsonNode</code> làm bộ lọc đa năng rồi truyền thẳng khoá vào <code>Criteria</code> (cách dựng điều kiện truy vấn MongoDB bằng mã Java thay vì chuỗi JSON, ví dụ <code>Criteria.where(key).is(value)</code>); hoặc (3) truyền tên thuộc tính từ client vào JPA <code>Specification</code> / <code>CriteriaBuilder</code> (API của Spring Data JPA dùng để ghép bộ lọc SQL <code>WHERE</code> động bằng mã Java trên các trường và quan hệ của entity) không qua danh sách trắng — tạo ra đúng lỗi rò rỉ mù qua quan hệ như Prisma!</p>

<pre><code class="language-java"><span class="tok-comment">// Đoạn mã Spring Boot / Java minh hoạ (không chạy trong bài; cùng nguyên lý với Demo 2 &amp; 3)</span>

<span class="tok-comment">// Giải thích nhanh cú pháp: Java record tự sinh constructor, getter, equals/hashCode;</span>
<span class="tok-comment">// @NotBlank và @Email tự kiểm tra dữ liệu khi đặt @Valid trước @RequestBody.</span>
public record LoginRequest(
    @NotBlank @Email String email,
    @NotBlank String password
) {}

<span class="tok-comment">// NGUY HIỂM #1: Dựng MongoDB BasicQuery bằng cách nối chuỗi JSON</span>
String rawJson = "{ 'email': '" + email + "', 'passwordHash': '" + password + "' }";
User badUser = mongoTemplate.findOne(new BasicQuery(rawJson), User.class);

<span class="tok-comment">// NGUY HIỂM #2: Bộ lọc Map&lt;String, Object&gt; cho phép gửi tên trường/quan hệ tuỳ ý</span>
public List&lt;Booking&gt; searchBad(Map&lt;String, Object&gt; clientFilter) {
    Query q = new Query();
    clientFilter.forEach((field, val) -&gt; q.addCriteria(Criteria.where(field).is(val)));
    return mongoTemplate.find(q, Booking.class);
}

<span class="tok-comment">// AN TOÀN #1: Spring Data MongoRepository dùng placeholder (?0) + tham số String</span>
public interface UserRepository extends MongoRepository&lt;User, String&gt; {
    @Query("{ 'email': ?0 }")
    Optional&lt;User&gt; findByEmailSafe(String email);
}

<span class="tok-comment">// AN TOÀN #2: DTO định kiểu chặt + danh sách trắng cho Criteria + khoá cứng userId</span>
private static final Set&lt;String&gt; ALLOWED_STATUS = Set.of("pending", "approved", "cancelled");

public List&lt;Booking&gt; searchSafe(String currentUserId, BookingFilterDto dto) {
    Query q = new Query();
    q.addCriteria(Criteria.where("userId").is(currentUserId));
    if (dto.status() != null) {
        if (!ALLOWED_STATUS.contains(dto.status())) {
            throw new IllegalArgumentException("Invalid status");
        }
        q.addCriteria(Criteria.where("status").is(dto.status()));
    }
    return mongoTemplate.find(q, Booking.class);
}</code></pre>

<h3>Góc kẻ xấu: cách dò lỗ hổng, sự cố thật và bài học từ dự án sinh viên</h3>
<h4>Cách kiểm thử phát hiện NoSQL &amp; ORM injection (chỉ làm trong lab)</h4>
<p>Trước khi đưa API lên production hoặc trong buổi kiểm toán được cấp phép, kỹ sư bảo mật dò lỗi theo các bước có hệ thống. <strong>Nguyên tắc bắt buộc: chỉ thực hiện trên lab cục bộ của chính bạn hoặc mục tiêu đã có văn bản cho phép.</strong></p>
<ul>
  <li><strong>Phép thử nhầm kiểu (type-confusion) trên endpoint JSON:</strong> thay giá trị chuỗi trong request đăng nhập, tìm kiếm hay kiểm token bằng <code>{"$ne": null}</code>, <code>{"$gt": ""}</code>, hoặc <code>{"$regex": ".*"}</code> (với MongoDB) và bằng <code>{"not": "x"}</code> hoặc <code>{"startsWith": "a"}</code> (với API nghi dùng Prisma). Một API làm kỹ phải trả HTTP <code>400 Bad Request</code> ngay lập tức — không bao giờ trả <code>200</code> hay ném stack trace <code>500</code> để lộ thông tin CSDL.</li>
  <li><strong>Phép thử ngoặc vuông trên query string và thân form:</strong> với route GET, đổi <code>?email=a&amp;password=b</code> thành <code>?email=a&amp;password[$ne]=b</code> (kiểm tra <code>query parser</code> của Express); với route POST dạng <code>application/x-www-form-urlencoded</code>, gửi <code>email=a&amp;password[$ne]=b</code> trong body (kiểm tra <code>express.urlencoded({ extended: true })</code>). Nếu máy chủ nhảy từ <code>401</code> sang <code>200</code> (hoặc báo lỗi ép kiểu CastError của Mongoose), một trong hai bộ phân tích mở rộng đó đang đưa thẳng object vào câu truy vấn.</li>
  <li><strong>Phép thử cặp Đúng/Sai để bắt lỗ rò mù:</strong> so sánh <code>{"$regex": "^a"}</code> với <code>{"$regex": "^z"}</code> (hoặc <code>{"user": {"role": "admin"}}</code> với <code>{"user": {"role": "nobody"}}</code>). Mọi khác biệt lặp lại được về mã HTTP, số lượng dòng hay nội dung trả về đều xác nhận có blind injection.</li>
  <li><strong>Công cụ thường dùng:</strong> <strong>Burp Suite Repeater</strong> là công cụ chính để đổi thân JSON và đổi header <code>Content-Type</code> (đổi từ <code>application/x-www-form-urlencoded</code> sang <code>application/json</code> rất hay bắt được API mà lập trình viên chỉ mới thử qua form HTML trên trình duyệt!), kết hợp <strong>OWASP ZAP</strong> và luật quét mã tĩnh <strong>Semgrep</strong> (học ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>).</li>
</ul>

<h4>Một CVE thật ngoài đời và cùng nguyên lý từ dự án sinh viên thật</h4>
<ul>
  <li><strong>Rocket.Chat (2021 — CVE-2021-22911):</strong> Rocket.Chat là nền tảng chat đội nhóm mã nguồn mở rất phổ biến viết bằng Node.js và MongoDB. Các nhà nghiên cứu bảo mật đã công bố một lỗ hổng NoSQL injection nghiêm trọng không cần đăng nhập (mã <strong>CVE-2021-22911</strong> trên NVD) với chuỗi tấn công 3 bước rõ ràng: <strong>bước 1</strong>, kẻ tấn công gửi yêu cầu quên mật khẩu ("Forgot password") bình thường cho email của admin để Rocket.Chat sinh và lưu một reset token vào document của admin; <strong>bước 2</strong>, chèn toán tử <code>$regex</code> của MongoDB vào một endpoint không cần xác thực để dò từng ký tự mã đặt lại mật khẩu đó — đúng hệt kỹ thuật <code>$regex</code> mù bạn vừa chạy ở Demo 1; <strong>bước 3</strong>, dùng token vừa dò được để đổi mật khẩu admin và có thể nối tiếp qua tính năng tích hợp của quyền admin để chạy mã từ xa (RCE — Remote Code Execution) trên máy chủ. <strong>Cách phòng và vá:</strong> kiểm tra nghiêm ngặt mọi tham số đầu vào phải là chuỗi thuần (từ chối object toán tử) và nâng cấp lên các phiên bản Rocket.Chat đã vá (<strong>3.11.4</strong>, <strong>3.12.4</strong>, hoặc <strong>3.13.2</strong> trở lên theo NVD).</li>
  <li><strong>Cùng nguyên lý cốt lõi — server không được tin client (lỗi từ dự án sinh viên thật ngày 15/11/2026):</strong> một lỗi ghi nhận thật ngày 15/11/2026 trong sổ lỗi của một dự án sinh viên chạy production minh hoạ đúng cùng nguyên tắc này từ một góc khác. Lỗi đó nói về độ dài mật khẩu chứ không phải chèn toán tử: form đăng ký trên ứng dụng di động chỉ kiểm <code>count &gt;= 8</code> trong khi luật mật khẩu thật nằm trên máy chủ ở <code>auth.routes.ts</code>. Dù bản thân lỗi đó không phải NoSQL injection, nó nhắc lại <strong>cùng một nguyên lý bảo mật</strong>: <strong>kiểm tra ở giao diện trình duyệt (<code>&lt;input type="email"&gt;</code>) hay app di động chỉ giúp người dùng thật thao tác thuận tiện, tuyệt đối không phải ranh giới bảo mật</strong>. Kẻ xấu bỏ qua giao diện hoàn toàn bằng <code>curl</code> hoặc Burp Suite và bắn thẳng <code>Content-Type: application/json</code> chứa <code>{"password":{"$ne":""}}</code> vào API — nên mọi bước kiểm kiểu runtime và danh sách trắng trường bắt buộc phải chạy ở <strong>máy chủ</strong>.</li>
</ul>

<div class="note-ct"><strong>Liên hệ với chính đồ án sinh viên của bạn (LabFlow):</strong> hãy hình dung nhóm đồ án SWP391 của bạn làm trang tìm kiếm lịch đặt phòng hoặc bảng quản trị cho LabFlow bằng Prisma (hoặc MongoDB). Trang đăng nhập đã khoá rất kỹ, nhưng một bạn trong nhóm viết thêm endpoint "lọc thông minh" <code>POST /api/bookings/search</code> truyền thẳng <code>req.body.filter</code> vào <code>prisma.booking.findMany({ where: req.body.filter })</code> để frontend muốn lọc cột nào cũng được mà không cần nhờ backend mở thêm API. Chỉ mất năm phút, bất kỳ sinh viên nào cũng gửi được <code>{"user":{"role":"admin","resetToken":{"startsWith":"..."}}}</code> để dò mã đặt lại mật khẩu của admin — dù Prisma không hề chạy một dòng SQL thô nào. Đừng bao giờ đánh đổi ranh giới bảo mật lấy sự tiện lợi của "bộ lọc truyền thẳng đa năng".</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm kiểu runtime ngay tại cửa API</div><div class="lz-nsub">Dùng Zod <code>.strict()</code> (Node/TS) hoặc Java <code>record</code> DTO + Bean Validation (Spring Boot). Từ chối mọi object không phải kiểu nguyên thuỷ bằng HTTP <code>400</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ánh xạ từng trường truy vấn tường minh (không truyền thẳng)</div><div class="lz-nsub">Không bao giờ truyền <code>req.body</code>, <code>req.query</code> hay <code>...req.body.filter</code> vào <code>findOne</code>, <code>where</code>, <code>select</code> hay <code>include</code>. Luôn dựng bộ lọc từ danh sách trắng và khoá cứng <code>userId</code> lấy từ phiên đã xác thực.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Giữ bí mật ngoài bộ lọc truy vấn &amp; cấm $where</div><div class="lz-nsub">Tìm user theo email đã kiểm kiểu (<code>$eq</code>) rồi kiểm mật khẩu/token trong code app (<code>argon2</code>, <code>timingSafeEqual</code>). Không bao giờ nối input vào <code>$where</code> của MongoDB.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Khoá chặt bằng test hồi quy &amp; phòng thủ nhiều lớp</div><div class="lz-nsub">Viết test tự động bắn <code>$ne</code>, <code>$regex</code> và bộ lọc quan hệ trong CI, kết hợp chiến lược phòng thủ nhiều lớp ở <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Bài 1.4</a>.</div></div></div>
</div>

<p><strong>Kiến thức liên quan trong chương:</strong> tính đến đây ở Chương 1, bạn đã thấy injection trong chuỗi SQL (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>) và trong object truy vấn NoSQL/ORM (bài này). Sang <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a>, dữ liệu đầu vào sẽ vượt ranh giới sang lệnh hệ điều hành và đường dẫn tệp (<code>child_process</code> và <code>../../etc/passwd</code>). Sau đó <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Bài 1.4</a> sẽ ghép mọi lớp phòng thủ đầu vào thành một kiến trúc hoàn chỉnh.</p>

<h3>Viết test hồi quy tự động để lỗ hổng không quay lại</h3>
<p>Cũng như Bài 1.1, một lần vá tay chỉ trụ được cho tới tháng sau khi ai đó sửa lại API tìm kiếm. Hãy thêm ngay bộ kiểm thử hồi quy (regression test) chạy siêu nhanh bằng <code>node:test</code> (đọc thêm khoá <a href="/courses/testing">Testing</a> để đào sâu kỹ thuật viết test) bắn thẳng object toán tử MongoDB và bộ lọc quan hệ kiểu Prisma vào lớp kiểm tra trên mỗi Pull Request:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 04-test-hoi-quy.mjs rồi chạy: node --test 04-test-hoi-quy.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';

const USERS = [
  { email: 'admin@labflow.local', passwordHash: 'demo_argon2:AdminPass#2026', role: 'admin' },
  { email: 'cuong@labflow.local', passwordHash: 'demo_argon2:StudentPass#2026', role: 'student' },
];

const ALLOWED_BOOKING_STATUS = new Set(['pending', 'approved', 'cancelled']);

function requirePlainString(value, field) {
  if (typeof value !== 'string' || value.length === 0 || value.length &gt; 200) {
    throw new Error(&#96;INVALID_FIELD:&#36;{field}&#96;);
  }
  return value;
}

<span class="tok-comment">// Chuỗi giả lập thay cho await argon2.verify(user.passwordHash, password) (xem Phần A &amp; Bài 4.1)</span>
function verifyPasswordDemo(storedHash, plainPassword) {
  return storedHash === &#96;demo_argon2:&#36;{plainPassword}&#96;;
}

function loginSafe(payload) {
  const email = requirePlainString(payload?.email, 'email');
  const password = requirePlainString(payload?.password, 'password');
  const user = USERS.find((u) =&gt; u.email === email);
  if (!user || !verifyPasswordDemo(user.passwordHash, password)) return null;
  return { email: user.email, role: user.role };
}

function buildSafeBookingFilter(currentUserId, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('INVALID_FILTER');
  }
  const where = { user_id: currentUserId };
  if (input.status !== undefined) {
    if (typeof input.status !== 'string' || !ALLOWED_BOOKING_STATUS.has(input.status)) {
      throw new Error('INVALID_STATUS');
    }
    where.status = input.status;
  }
  return where;
}

test('allows valid string login and blocks wrong password', () =&gt; {
  assert.deepEqual(
    loginSafe({ email: 'cuong@labflow.local', password: 'StudentPass#2026' }),
    { email: 'cuong@labflow.local', role: 'student' }
  );
  assert.equal(
    loginSafe({ email: 'admin@labflow.local', password: 'wrong' }),
    null
  );
});

test('rejects MongoDB operator objects ($ne, $gt, $regex) in login payload', () =&gt; {
  const payloads = [
    { email: 'admin@labflow.local', password: { $ne: '' } },
    { email: { $gt: '' }, password: { $gt: '' } },
    { email: 'admin@labflow.local', password: { $regex: '^Admin' } },
  ];
  for (const payload of payloads) {
    assert.throws(() =&gt; loginSafe(payload), /INVALID_FIELD/);
  }
});

test('blocks ORM owner override and nested relation filters', () =&gt; {
  const where = buildSafeBookingFilter(2, {
    user_id: 1,
    user: { reset_token: { startsWith: 'rt_7' } },
    status: 'pending',
  });
  assert.deepEqual(where, { user_id: 2, status: 'pending' });
  assert.equal('user' in where, false);
});

test('rejects non-string or unallowlisted status values in booking filter', () =&gt; {
  assert.throws(
    () =&gt; buildSafeBookingFilter(2, { status: { not: 'cancelled' } }),
    /INVALID_STATUS/
  );
  assert.throws(
    () =&gt; buildSafeBookingFilter(2, { status: 'deleted' }),
    /INVALID_STATUS/
  );
});</code></pre>

<div class="out">✔ allows valid string login and blocks wrong password (1.222709ms)
✔ rejects MongoDB operator objects ($ne, $gt, $regex) in login payload (0.231375ms)
✔ blocks ORM owner override and nested relation filters (0.090791ms)
✔ rejects non-string or unallowlisted status values in booking filter (0.077833ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 65.903167</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Bắt buộc middleware kiểm schema trên mọi route:</strong> các đội Node.js/TypeScript chạy thật luôn xác thực <code>req.body</code>, <code>req.query</code> và <code>req.params</code> ngay ở ranh giới route bằng Zod (hoặc Joi/class-validator trong NestJS) trước khi vào logic xử lý — controller chỉ được đọc từ <code>parsed.data</code>, cấm đọc thẳng từ <code>req.body</code>.</li>
  <li><strong>Cờ đỏ khi review Pull Request:</strong> người duyệt code chặn ngay mọi PR xuất hiện <code>findOne(req.body)</code>, <code>findMany({ where: req.body... })</code>, <code>...req.query</code> bên trong truy vấn CSDL, <code>select: req.body.select</code>, <code>$where</code>, hay nối chuỗi vào <code>BasicQuery</code> của MongoDB bên Java.</li>
  <li><strong>Tắt bộ phân tích ngoặc vuông ở cả hai cấu hình Express độc lập:</strong> ở Express 4, đặt <code>app.set('query parser', 'simple')</code> chỉ khoá bề mặt <code>?field[$ne]=x</code> trên <strong>chuỗi truy vấn URL (<code>req.query</code>)</strong>, không chặn thân form POST. Độc lập với đó, với thân form <code>application/x-www-form-urlencoded</code> (<code>req.body</code>), cần đặt <code>express.urlencoded({ extended: false })</code> để tắt luôn việc phân tích ngoặc vuông thành object.</li>
  <li><strong>Chỉ lưu bản băm (hash) của reset token trong CSDL:</strong> băm reset token bằng SHA-256 (hoặc HMAC-SHA256) trước khi lưu vào CSDL; khi xác minh, băm token dạng chuỗi client gửi rồi so sánh bằng <code>timingSafeEqual</code>. Quan trọng hơn cả: khi CSDL chỉ chứa bản băm một chiều, việc dò theo <code>$regex</code> không còn ý nghĩa gì nữa kể cả khi có lỗi lọc ở chỗ khác.</li>
  <li><strong>Đặt reset token dùng một lần và có hạn ngắn:</strong> chỉ cho mỗi reset token sống trong thời gian ngắn (ví dụ 15–30 phút) và xoá/vô hiệu hoá ngay sau lần dùng đầu tiên (hoặc khi người dùng xin token mới).</li>
  <li><strong>Giới hạn tần suất (rate limit) cho endpoint xác minh và quên mật khẩu:</strong> áp rate limit chặt theo IP lẫn theo tài khoản (kèm giãn thời gian/tạm khoá) cho cả <code>/forgot-password</code> và <code>/verify-reset-token</code> để kẻ xấu không thể bắn hàng trăm phép dò mù mỗi giây.</li>
  <li><strong>Tăng cứng mặc định của MongoDB và ORM:</strong> ở dự án MongoDB/Mongoose, đội ngũ tắt JavaScript phía máy chủ khi không dùng, bật <code>mongoose.set('sanitizeFilter', true)</code> làm lưới an toàn bổ sung (nhưng không bao giờ thay thế Zod), và đặt giới hạn thời gian truy vấn (<code>maxTimeMS</code>) để cản lạm dụng regex hay bộ lọc nặng.</li>
  <li><strong>Cấp quyền tối thiểu (least privilege) cho tài khoản CSDL:</strong> chạy dịch vụ backend bằng user MongoDB/SQL chỉ có quyền đọc/ghi đúng các collection hoặc bảng mà dịch vụ đó phụ trách — không bao giờ dùng <code>root</code> hay quyền quản trị toàn DB — để thu hẹp bán kính thiệt hại nếu có lỗi truy vấn.</li>
  <li><strong>Che cột nhạy cảm ngay ở ranh giới model/DTO:</strong> không bao giờ trả nguyên entity CSDL từ controller — luôn chỉ định tường minh các trường được phép trả ra để những cột như <code>passwordHash</code>, <code>resetTokenHash</code> hay <code>mfaSecret</code> không thể vô tình lọt ra JSON.</li>
  <li><strong>Ghi log và cảnh báo khi lỗi <code>400</code> do kiểm kiểu tăng đột biến:</strong> ghi log có cấu trúc mỗi lần schema validation từ chối kiểu dữ liệu lạ (không ghi mật khẩu/token thô vào log) và bật cảnh báo khi tỷ lệ <code>400 Bad Request</code> từ một IP hoặc route tăng vọt — đây là tín hiệu sớm nhất của hành vi dò quét <code>$ne</code>/<code>$regex</code> tự động.</li>
</ul>

<h4>Cách vá tận gốc vs. những cách "vá nhầm" chưa đủ (rất hay hỏi khi phỏng vấn)</h4>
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
      <td><strong>Kiểm schema lúc chạy (runtime)</strong> (Zod <code>.strict()</code>, Java <code>record</code> DTO + Bean Validation)</td>
      <td><strong>Vá tận gốc</strong></td>
      <td>Ép đúng kiểu dữ liệu nguyên thuỷ và đúng danh sách khoá hợp lệ lúc chạy trước khi dựng truy vấn; chặn sạch <code>$ne</code>, <code>$regex</code> và object lồng lạ bằng HTTP <code>400</code>.</td>
    </tr>
    <tr>
      <td><strong>Ánh xạ truy vấn từng trường tường minh</strong> + viết cứng <code>select</code> &amp; khoá <code>userId</code> theo phiên</td>
      <td><strong>Vá tận gốc</strong></td>
      <td>Chặn triệt để rò rỉ qua quan hệ ORM, ghi đè chủ sở hữu bằng object spread và lộ cột nhạy cảm trong Prisma, TypeORM, Sequelize lẫn Spring Data.</td>
    </tr>
    <tr>
      <td><strong>Gia cố bên reset token</strong> (lưu hash SHA-256 trong CSDL + dùng 1 lần/hạn ngắn + rate limit)</td>
      <td><strong>Phòng thủ gốc cho luồng reset</strong></td>
      <td>Vì CSDL chỉ chứa bản băm một chiều nên dò tiền tố bằng <code>$regex</code> hoàn toàn vô nghĩa; hạn ngắn, dùng một lần và rate limit chặn đứng vét cạn lẫn dùng lại token.</td>
    </tr>
    <tr>
      <td><strong>Chỉ dùng <code>interface</code> / ép kiểu <code>as LoginBody</code> của TypeScript</strong></td>
      <td><strong>Vô tác dụng lúc chạy</strong></td>
      <td>Bị xoá sạch khi biên dịch sang JavaScript; không bảo vệ được gì trước JSON do kẻ xấu tự tạo.</td>
    </tr>
    <tr>
      <td><strong>Chỉ xoá khoá bắt đầu bằng <code>$</code></strong> (chỉ cài <code>express-mongo-sanitize</code>)</td>
      <td><strong>Chưa đủ (chỉ là lớp phụ)</strong></td>
      <td>Giúp cản toán tử <code>$</code> của MongoDB nhưng hoàn toàn bó tay trước toán tử ORM (<code>startsWith</code>, <code>not</code>, tên quan hệ), nối chuỗi trong <code>$where</code> hoặc ghi đè <code>userId</code>.</td>
    </tr>
    <tr>
      <td><strong>Chỉ khai báo <code>type: String</code> trong Mongoose Schema</strong></td>
      <td><strong>Chưa đủ</strong></td>
      <td>Mongoose vẫn thực thi các toán tử hợp lệ như <code>{ $ne: "" }</code> hay <code>{ $regex: "^a" }</code> trên trường String vì toán hạng bên trong vẫn là chuỗi.</td>
    </tr>
    <tr>
      <td><strong>Kiểm tra ở form frontend</strong> (<code>&lt;input type="email"&gt;</code>)</td>
      <td><strong>Không phải lớp bảo mật</strong></td>
      <td>Kẻ xấu bỏ qua trình duyệt hoàn toàn, dùng <code>curl</code> hoặc Burp Suite gửi thẳng JSON tuỳ ý tới API.</td>
    </tr>
  </tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Dự án công ty dùng MongoDB thay vì SQL. Vậy có miễn nhiễm với lỗ hổng injection không?"</strong><br>
  <em>Cách trả lời ngắn:</em> không. MongoDB tránh được SQL syntax injection, nhưng vẫn dính <strong>NoSQL operator injection</strong> (CWE-943) nếu object chưa kiểm kiểu từ <code>req.body</code> hoặc query string mở rộng (<code>?password[$ne]=1</code>) đi thẳng vào bộ lọc như <code>findOne</code>, gây vượt đăng nhập (<code>$ne</code>, <code>$gt</code>) hoặc moi dữ liệu mù (<code>$regex</code>) — chưa kể chèn mã JavaScript nếu đưa input vào <code>$where</code>. Cách vá là kiểm kiểu chặt lúc chạy (ví dụ Zod) và dựng truy vấn tường minh.</li>
  <li><strong>"TypeScript đã khai báo <code>req.body.password</code> là <code>string</code> rồi, sao kẻ tấn công vẫn gửi được <code>{ "$ne": "" }</code>?"</strong><br>
  <em>Cách trả lời ngắn:</em> kiểu TypeScript bị xoá hoàn toàn lúc biên dịch và không còn tồn tại khi Node.js chạy mã JavaScript. Lúc chạy thật, <code>express.json()</code> vẫn phân tích đúng JSON mà client gửi lên. Vì vậy bắt buộc phải kiểm kiểu lúc chạy bằng thư viện schema như Zod (hoặc kiểm <code>typeof x === 'string'</code>).</li>
  <li><strong>"Ứng dụng dùng Prisma ORM sinh SQL tham số hoá 100% thì làm sao vẫn bị ORM injection được?"</strong><br>
  <em>Cách trả lời ngắn:</em> nếu route truyền thẳng object từ request vào <code>where: req.body.filter</code>, kẻ xấu gửi ngay bộ lọc quan hệ lồng nhau như <code>{ user: { role: "admin", resetToken: { startsWith: "rt_7" } } }</code>; còn nếu route spread <code>{ userId: req.user.id, ...req.body.filter }</code>, kẻ xấu gửi kèm <code>userId: { not: 0 }</code> để gỡ ghim chủ sở hữu trước rồi mới dò sang quan hệ của admin. Prisma vẫn sinh SQL tham số hoá chuẩn nên không có SQLi — nhưng kẻ xấu vẫn dò ra bí mật từng ký tự qua số dòng trả về. Cách vá là không bao giờ truyền raw object vào <code>where</code>/<code>select</code>/<code>include</code> mà chỉ ánh xạ các trường nguyên thuỷ trong danh sách trắng và ghim cứng <code>userId</code>.</li>
  <li><strong>"Vì sao chỉ cài middleware xoá khoá <code>$</code> như <code>express-mongo-sanitize</code> là chưa đủ?"</strong><br>
  <em>Cách trả lời ngắn:</em> nó là lớp phòng thủ phụ hữu ích cho MongoDB, nhưng không chặn được ORM injection (vì toán tử như <code>startsWith</code>, <code>not</code> không bắt đầu bằng <code>$</code>), không chặn được ghi đè trường chủ sở hữu (<code>{ userId: 1 }</code>), và cũng không chặn được nối chuỗi JS vào <code>$where</code>. Kiểm tra schema lúc chạy và ánh xạ DTO tường minh vẫn là bắt buộc.</li>
  <li><strong>"Ngoài kiểm kiểu đầu vào, bạn gia cố luồng reset mật khẩu thế nào để chống dò token mù bằng <code>$regex</code>?"</strong><br>
  <em>Cách trả lời ngắn:</em> chỉ lưu bản băm mật mã (SHA-256/HMAC) của reset token trong CSDL — nên kể cả có lỗi truy vấn thì dò tiền tố <code>$regex</code> cũng không tái tạo được token thật — so sánh bản băm trong code ứng dụng bằng <code>timingSafeEqual</code>, cho token dùng một lần kèm hạn ngắn (ví dụ 15–30 phút), và bật rate limit chặt cho endpoint xác minh.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Tạo thư mục <code>nosql-lab</code> trên máy bạn, chép <code>01-nosql-operator-lo-hong.mjs</code> rồi chạy <code>node 01-nosql-operator-lo-hong.mjs</code>. Tự thêm ca thử thứ 5 đăng nhập mà <em>không cần biết bất kỳ email nào</em> bằng cách gửi <code>{"email":{"$ne":""},"password":{"$ne":""}}</code> vào <code>postLoginVulnerable</code>, rồi quan sát tài khoản nào được trả về đầu tiên.</li>
  <li>Chép và chạy <code>02-va-nosql-type-check.mjs</code> cùng <code>03-orm-filter-leak.mjs</code>. Trong <code>03-orm-filter-leak.mjs</code>, đọc kỹ các dòng <code>[ORM SQL]</code> và thử kéo dài phép dò <code>startsWith</code> từ <code>'rt_7'</code> sang <code>'rt_78'</code> và <code>'rt_78q'</code> để thấy rõ ORM tham số hoá vẫn rò trọn token.</li>
  <li>Chép <code>04-test-hoi-quy.mjs</code> vào <code>nosql-lab</code> rồi chạy <code>node --test 04-test-hoi-quy.mjs</code> để thấy 4 test mẫu chạy xanh. Sau đó sửa hàm <code>buildSafeBookingFilter</code> trong <code>04-test-hoi-quy.mjs</code> để nó ném lỗi <code>new Error('UNKNOWN_KEY')</code> khi gặp khoá lạ (như <code>user</code> hoặc <code>user_id</code>) thay vì âm thầm bỏ qua — giống hành vi <code>.strict()</code> của Zod — và cập nhật lại ca test thứ 3 cho khớp.</li>
  <li>Vẫn trong <code>04-test-hoi-quy.mjs</code>, viết thêm ca test thứ 5 kiểm tra <code>loginSafe</code> cũng từ chối các object toán tử <code>$in</code> và <code>$exists</code> (<code>{ email: { $exists: true }, password: { $in: ['a', 'b'] } }</code>) với lỗi <code>INVALID_FIELD</code>, rồi chạy lại <code>node --test 04-test-hoi-quy.mjs</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> lệnh <code>node --test 04-test-hoi-quy.mjs</code> in ra <code>tests 5</code>, <code>pass 5</code>, <code>fail 0</code>, và cả khoá lạ trong bộ lọc lẫn payload toán tử <code>$in</code>/<code>$exists</code> đều bị từ chối rõ ràng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">NoSQL injection (chèn mã NoSQL, CWE-943)</span><span class="v">Lỗ hổng trên CSDL phi quan hệ (như MongoDB) khi đầu vào không tin cậy chèn toán tử truy vấn (<code>$ne</code>, <code>$regex</code>) hoặc cú pháp JavaScript (<code>$where</code>) vào câu lệnh.</span></div>
  <div class="kv"><span class="k">Operator injection (chèn toán tử truy vấn)</span><span class="v">Gửi một object JSON hoặc query string chứa toán tử CSDL (như <code>{"$ne":""}</code>) vào vị trí mà backend kỳ vọng một giá trị nguyên thuỷ.</span></div>
  <div class="kv"><span class="k">Extended query parser (bộ phân tích query mở rộng <code>qs</code>)</span><span class="v">Cơ chế phân tích URL query mặc định của Express 4, tự biến cú pháp ngoặc vuông (<code>?password[$ne]=1</code>) thành object JavaScript lồng nhau.</span></div>
  <div class="kv"><span class="k">Blind NoSQL injection (chèn mã NoSQL mù bằng <code>$regex</code>)</span><span class="v">Kỹ thuật dò từng ký tự của chuỗi bí mật (như mã đặt lại mật khẩu) bằng cách gửi tiền tố <code>$regex</code> và quan sát phản hồi Đúng/Sai của API.</span></div>
  <div class="kv"><span class="k">ORM injection / Relational filter leak (chèn bộ lọc ORM / rò rỉ qua quan hệ)</span><span class="v">Truyền object từ client vào mệnh đề <code>where</code> của ORM (Prisma, Sequelize…), cho phép kẻ xấu lọc xuyên bảng quan hệ để moi dữ liệu nhạy cảm dù SQL đã tham số hoá 100%.</span></div>
  <div class="kv"><span class="k">Runtime schema validation (kiểm tra schema lúc chạy)</span><span class="v">Kiểm tra đúng kiểu dữ liệu, cấu trúc và danh sách khoá cho phép của dữ liệu HTTP khi ứng dụng đang chạy (bằng Zod hoặc Java Bean Validation), vì kiểu TypeScript bị xoá lúc biên dịch.</span></div>
  <div class="kv"><span class="k">Constant-time comparison (so sánh thời gian hằng — <code>timingSafeEqual</code>)</span><span class="v">So sánh hai chuỗi bí mật với thời gian cố định không phụ thuộc vị trí khác nhau đầu tiên để tránh rò rỉ tiền tố qua độ trễ phản hồi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chuyển từ SQL sang MongoDB hay Prisma <strong>không</strong> xoá sổ injection — nó chỉ đổi hình dạng từ thoát dấu nháy chuỗi sang <strong>chèn object và toán tử truy vấn</strong> (CWE-943, OWASP A05:2025).</li>
  <li>Các toán tử MongoDB như <code>$ne</code>, <code>$gt</code> và <code>$regex</code> có thể lọt vào backend qua JSON body (<code>express.json()</code>), chuỗi truy vấn URL có ngoặc vuông (<code>query parser: 'extended'</code>), và thân form có ngoặc vuông (<code>express.urlencoded({ extended: true })</code>).</li>
  <li>Interface và phép ép <code>as</code> của TypeScript bị xoá lúc biên dịch; <code>type: String</code> của Mongoose vẫn chạy <code>$ne</code>/<code>$regex</code>; xoá khoá <code>$</code> bỏ sót bộ lọc ORM — luôn phải kiểm kiểu runtime bằng Zod (hoặc DTO Java có kiểu chặt).</li>
  <li>Tuyệt đối không truyền thẳng <code>req.body</code>, <code>req.query</code> hay rải object (<code>...req.body.filter</code>) vào <code>where</code>, <code>select</code> hoặc <code>include</code> của ORM — dù SQL tham số hoá 100% vẫn làm rò bí mật qua quan hệ bảng.</li>
  <li>Chỉ truy vấn user bằng định danh nguyên thuỷ đã kiểm kiểu (<code>$eq</code>), kiểm tra mật khẩu thô bằng <code>argon2</code>/<code>bcrypt</code>, và chỉ lưu bản băm của reset token dùng một lần, hạn ngắn so sánh bằng <code>timingSafeEqual</code> sau lớp rate limit — không bao giờ dùng bộ lọc động hay <code>$where</code>.</li>
  <li>Khoá chặt mọi endpoint bằng bài test hồi quy tự động bắn object toán tử và bộ lọc quan hệ trên mỗi Pull Request để lỗ hổng không âm thầm quay lại.</li>
</ul>

<a class="link-card" href="https://portswigger.net/web-security/nosql-injection" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy: NoSQL Injection</span><span class="lc-sub">Kho bài thực hành miễn phí và uy tín về chèn toán tử MongoDB, chèn cú pháp ($where) và dò token mù bằng $regex.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Injection Prevention Cheat Sheet</span><span class="lc-sub">Hướng dẫn chính thức cho lập trình viên về cách phòng chống SQL, NoSQL, ORM và các họ injection bằng kiểm đầu vào và API truy vấn an toàn.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/943.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-943: Improper Neutralization of Special Elements in Data Query Logic</span><span class="lc-sub">Đặc tả chính thức của họ lỗ hổng chèn logic truy vấn NoSQL và ORM được tham chiếu trong các CVE thật như CVE-2021-22911.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 1.3 — Chạy lệnh hệ thống và đi ngược thư mục</span><span class="lc-sub">Xem điều gì xảy ra khi dữ liệu người dùng vượt ranh giới sang lệnh shell hệ điều hành (child_process) và đường dẫn tệp (../../etc/passwd).</span></span>
</a>
<a class="link-card" href="/courses/mongodb">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: MongoDB</span><span class="lc-sub">Học từ gốc về document, toán tử truy vấn, đánh chỉ mục và cách dùng driver MongoDB an toàn trong Node.js.</span></span>
</a>
<a class="link-card" href="/courses/prisma-orm">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Prisma ORM</span><span class="lc-sub">Làm chủ schema, truy vấn an toàn kiểu, quan hệ bảng và cách lọc dữ liệu an toàn cho backend Node.js + PostgreSQL.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — Command injection and path traversal|||1.3 — Chạy lệnh hệ thống và đi ngược thư mục",
      slug: "sec-1-3-lenh",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu tận gốc command injection (child_process) và path traversal (../../etc/passwd), tự tay khai thác và vá trên Node.js bằng execFile không shell, dấu -- chống argument injection, chuẩn hoá đường dẫn + realpath, danh sách trắng và mã tương đương bên Spring Boot.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · Injection</span>
<h2>Command injection and path traversal hand your server's shell and disk to untrusted input</h2>
<p class="lead">In <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a> and <a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Lesson 1.2</a>, untrusted input tricked your database engine. This lesson moves one layer deeper — straight into the operating system. You will run local Node.js scripts to see how concatenating user input into <code>child_process</code> spawns arbitrary shell commands and how joining unvalidated filenames lets <code>../../etc/passwd</code> walk out of your upload folder, then fix both from the root using shell-free execution, <code>--</code> option terminators, canonical paths with <code>realpathSync</code>, strict allowlists, and the Spring Boot / Java equivalents.</p>

<div class="callout warn"><strong>Ethical boundary &amp; OWASP mapping:</strong> every attack payload in this lesson runs strictly inside a temporary sandbox directory created and deleted by your own local Node.js script (never against real system files or any server outside <code>127.0.0.1</code> from <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a>). In the OWASP Top 10, <strong>OS Command Injection (CWE-78)</strong> sits under <strong>A05:2025 Injection</strong> (previously <strong>A03:2021 Injection</strong>), while <strong>Path Traversal (CWE-22)</strong> sits under <strong>A01:2025 Broken Access Control</strong> (also <strong>A01:2021</strong>). We study both together because both happen when untrusted strings cross directly into operating-system boundaries — the shell and the filesystem.</div>

<h3>Command injection: when your backend hands a microphone to the OS shell</h3>
<p>Imagine running a university print shop with a helper who obeys every verbal order literally. You tell the helper: <em>"Count the pages in [file name]."</em> Normally a student hands in <code>b301.txt</code> and gets back <code>3</code>. Now suppose someone hands in a slip that reads: <code>b301.txt; and also open the locked cabinet and read the master key aloud</code>. Because your helper treats semicolons as a separator between two full sentences, the helper happily counts the pages <em>and</em> reads the secret key.</p>
<p>In Linux, macOS, and Windows servers, that literal helper is the <strong>command shell</strong> (<code>/bin/sh</code> on Unix/macOS, <code>cmd.exe</code> on Windows). Why do real Node.js backends call OS commands in the first place? Very often for legitimate jobs: invoking <code>ffmpeg</code> to transcode user videos or extract thumbnails (covered in <a href="/courses/media-processing">Media Processing</a>), running <code>pdftoppm</code> or <code>exiftool</code>, calling <code>git</code> in a CI runner, or running network diagnostics like <code>ping</code> or <code>dig</code>. Node.js exposes this capability through its built-in <code>node:child_process</code> module.</p>
<p><strong>OS Command Injection (CWE-78)</strong> happens when your code builds a shell command string by concatenating untrusted input and passes it to a shell-invoking function such as <code>exec()</code>, <code>execSync()</code>, or <code>spawn(..., { shell: true })</code>. The shell parses special punctuation — called <strong>shell metacharacters</strong> (<code>;</code>, <code>&amp;&amp;</code>, <code>|</code>, <code>$(...)</code>, backticks) — and executes whatever extra command the attacker smuggled in, using the exact OS permissions of your Node.js process.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-3-lenh-a1.webp?v=2" alt="Comparison between unsafe shell command execution where untrusted input splits inside the shell to run a second command and direct argument execution where the shell is bypassed and input stays trapped in a data slot."></p>
<p><em>Above:</em> the top band shows <code>exec</code> / <code>shell: true</code> — untrusted input passes through the shell interpreter, splits on metacharacters, and runs a second command that breaks open secrets. The bottom band shows <code>execFile</code> / <code>spawn</code> with <code>shell: false</code> — the shell is bypassed entirely and user input stays confined inside one argument slot.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Attacker sends shell punctuation</span><span class="lz-d">In the report name parameter, the attacker sends <code>b301.txt; cat ../secrets/jwt-secret.txt</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Backend builds one command string</span><span class="lz-d">Your Node.js route glues strings together: <code>'wc -l ' + reportName</code> and passes it to <code>execSync()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">OS launches /bin/sh -c</span><span class="lz-d">The shell splits the string at <code>;</code> into two separate commands: <code>wc -l b301.txt</code> and <code>cat ../secrets/jwt-secret.txt</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Both commands run as your server</span><span class="lz-d">The OS runs <code>cat</code> with your Node process's privileges and hands the secret straight back in <code>stdout</code>.</span></div>
</div>

<h4>Common shell metacharacters that turn data into commands</h4>
<table>
  <thead>
    <tr>
      <th>Metacharacter</th>
      <th>What the shell does</th>
      <th>Example payload</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>;</code> (Unix) / <code>&amp;</code> (Windows)</td>
      <td>Runs the second command unconditionally after the first finishes.</td>
      <td><code>b301.txt; id</code></td>
    </tr>
    <tr>
      <td><code>&amp;&amp;</code></td>
      <td>Runs the second command if the first succeeds (exit code 0). Works on Unix and Windows.</td>
      <td><code>b301.txt &amp;&amp; whoami</code></td>
    </tr>
    <tr>
      <td><code>||</code></td>
      <td>Runs the second command if the first fails (non-zero exit code).</td>
      <td><code>missing.txt || env</code></td>
    </tr>
    <tr>
      <td><code>|</code></td>
      <td>Pipes output of the first command into the second; the second command always runs.</td>
      <td><code>b301.txt | uname -a</code></td>
    </tr>
    <tr>
      <td><code>$(...)</code> or <code>&#96;...&#96;</code></td>
      <td><strong>Command substitution</strong> (Unix): executes the inner command first and inserts its output.</td>
      <td><code>$(cat ../secrets/jwt-secret.txt)</code></td>
    </tr>
    <tr>
      <td><code>&#92;n</code> (newline, <code>%0a</code> in URL)</td>
      <td>Starts a brand-new command line — often bypasses naive single-line filters.</td>
      <td><code>b301.txt%0aid</code></td>
    </tr>
  </tbody>
</table>

<h3>See Command injection on your machine with child_process</h3>
<p>Continuing our student project <strong>LabFlow</strong>, suppose a teammate adds an admin diagnostic tool that counts the lines in a daily lab log using the Unix utility <code>wc -l</code>. The script below creates a temporary sandbox inside your OS temp folder (with a public <code>reports/b301.txt</code> and a simulated <code>secrets/jwt-secret.txt</code>), runs three calls, and deletes the sandbox when finished. <em>Platform note:</em> <code>wc</code>, <code>cat</code>, <code>uname</code>, and <code>grep</code> are built into macOS, Linux, WSL, and Git Bash on Windows (if you use plain Windows PowerShell, run Demos 1–2 inside WSL or Git Bash; Demo 3 is pure cross-platform Node.js).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 01-cmdi-lo-hong.mjs and run: node 01-cmdi-lo-hong.mjs</span>
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-cmdi-'));
const REPORTS_DIR = path.join(BASE, 'reports');
const SECRETS_DIR = path.join(BASE, 'secrets');
fs.mkdirSync(REPORTS_DIR, { recursive: true });
fs.mkdirSync(SECRETS_DIR, { recursive: true });

fs.writeFileSync(
  path.join(REPORTS_DIR, 'b301.txt'),
  '2026-11-01 B301 OK&#92;n2026-11-02 B301 OK&#92;n2026-11-03 B301 OK&#92;n'
);
fs.writeFileSync(
  path.join(SECRETS_DIR, 'jwt-secret.txt'),
  'JWT_SECRET=demo_only_not_a_real_key_9f8e7d&#92;n'
);

<span class="tok-comment">// VULNERABLE: concatenates untrusted reportName directly into a shell command</span>
function getReportLineCountVulnerable(reportName) {
  const cmd = 'wc -l ' + reportName;
  console.log('[SHELL CMD] ', cmd);
  try {
    const stdout = execSync(cmd, { cwd: REPORTS_DIR, encoding: 'utf8' });
    return { status: 200, output: stdout.trim() };
  } catch (err) {
    return { status: 500, error: err.message.split('&#92;n')[0] };
  }
}

try {
  console.log('=== 1. Normal request (b301.txt) ===');
  console.log(JSON.stringify(getReportLineCountVulnerable('b301.txt')));

  console.log('&#92;n=== 2. Command injection with ; (reading secret file) ===');
  const payloadSemicolon = 'b301.txt; cat ../secrets/jwt-secret.txt';
  console.log(JSON.stringify(getReportLineCountVulnerable(payloadSemicolon)));

  console.log('&#92;n=== 3. Command injection with &amp;&amp; and $(...) subshell ===');
  const payloadSubshell = 'b301.txt &amp;&amp; echo PWNED_SHELL=$(uname -s)';
  console.log(JSON.stringify(getReportLineCountVulnerable(payloadSubshell)));
} finally {
  fs.rmSync(BASE, { recursive: true, force: true });
}</code></pre>

<div class="out">=== 1. Normal request (b301.txt) ===
[SHELL CMD]  wc -l b301.txt
{"status":200,"output":"3 b301.txt"}

=== 2. Command injection with ; (reading secret file) ===
[SHELL CMD]  wc -l b301.txt; cat ../secrets/jwt-secret.txt
{"status":200,"output":"3 b301.txt&#92;nJWT_SECRET=demo_only_not_a_real_key_9f8e7d"}

=== 3. Command injection with &amp;&amp; and $(...) subshell ===
[SHELL CMD]  wc -l b301.txt &amp;&amp; echo PWNED_SHELL=$(uname -s)
{"status":200,"output":"3 b301.txt&#92;nPWNED_SHELL=Darwin"}</div>

<p>Look closely at tests 2 and 3. The server never intended to call <code>cat</code> or <code>uname</code>. Yet because <code>execSync()</code> spawns <code>/bin/sh -c</code> under the hood, the shell parsed <code>;</code>, <code>&amp;&amp;</code>, and <code>$(uname -s)</code>, dumped <code>JWT_SECRET</code> right inside a normal HTTP <code>200</code> JSON response, and revealed the host kernel name (<code>Darwin</code> on macOS, <code>Linux</code> on a Linux VPS).</p>
<p><strong>What if this happened on your real VPS?</strong> Think about what your Node.js container can see: <code>process.env</code> (holding <code>DATABASE_URL</code>, <code>REDIS_URL</code>, <code>JWT_SECRET</code>, and R2/AWS keys), your source code, and internal network access to PostgreSQL and Redis. A single payload like <code>b301.txt; env</code> steals every runtime secret in one request; worse, if the Docker container runs as <code>root</code>, the attacker can install a cryptominer or open a persistent backdoor.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>spawn(..., { shell: true })</code> or a regex stripping <code>;</code> stops Command Injection.</strong> Two classic mistakes show up constantly in student projects and junior PRs: (1) switching from <code>exec</code> to <code>spawn</code> or <code>execFile</code> while passing <code>{ shell: true }</code> (often copied from Stack Overflow to fix a Windows command error) — that silently brings <code>/bin/sh</code> or <code>cmd.exe</code> right back. Why do Windows developers hit this so often? Starting in Node.js 18.20.2, 20.12.2, and 21.7.3 (<strong>CVE-2024-27980</strong>, "BatBadBut"), <code>spawn</code> and <code>execFile</code> on Windows throw <code>EINVAL</code> for <code>.bat</code> or <code>.cmd</code> files unless <code>shell: true</code> is enabled — something Windows learners run straight into when calling <code>ffmpeg</code> or <code>npm</code>. The right fix is to invoke the <code>.exe</code> executable directly, never turning on <code>shell: true</code> with untrusted user input; (2) filtering out <code>;</code> and <code>|</code> with a blacklist — attackers immediately switch to <code>&amp;&amp;</code>, <code>$(...)</code>, backticks, or a newline <code>%0a</code>. Never rely on a shell blacklist.</p></div>

<h3>Fixing Command injection: no shell, allowlists, and Argument Injection</h3>
<p>Defending against OS Command Injection follows a strict three-layer hierarchy. Always climb as high up the stack as you can:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 (Best)</span><span class="lz-v"><strong>Do not spawn a child process at all.</strong> Counting lines? Use <code>fs.promises.readFile</code>. Zipping? Use <code>node:zlib</code>. Resizing images? Use a native library like <code>sharp</code>. Zero subprocesses = zero OS command injection surface.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 (If CLI needed)</span><span class="lz-v"><strong>Use <code>execFile</code> or <code>spawn</code> with <code>shell: false</code> (the default) and an argument array.</strong> The OS kernel receives <code>argv[]</code> directly via <code>execve</code> without ever launching <code>/bin/sh</code>, so <code>;</code>, <code>&amp;&amp;</code>, <code>|</code>, and <code>$(...)</code> lose all special meaning. In real Express routes, use async <code>execFile</code> (with <code>util.promisify</code>) rather than <code>execFileSync</code> so you never block the Node.js event loop.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 (Always)</span><span class="lz-v"><strong>Enforce a strict allowlist + insert <code>--</code> before user arguments.</strong> Even without a shell, passing untrusted input starting with <code>-</code> can inject malicious CLI flags (<strong>Argument Injection — CWE-88</strong>). Validate against a static <code>Map</code>/<code>Set</code> or tight regex, and pass <code>'--'</code> to mark the end of options. Keep in mind that <code>--</code> only works for <code>getopt</code>-compliant programs like <code>wc</code> and <code>grep</code>; for tools such as <code>git</code>, <code>tar</code>, <code>find</code>, or <code>curl</code>, enforce an allowlist forbidding values starting with <code>-</code>, prepend <code>./</code> for local paths, or use a library API instead of calling the CLI.</span></div>
</div>

<p><em>Quick regex refresher:</em> in Demo 2 below, <code>/^[a-zA-Z0-9_-]+&#92;.txt$/</code> matches only strings from start (<code>^</code>) to end (<code>$</code>) made of one or more (<code>+</code>) letters, digits, underscores, or hyphens followed by a literal <code>.txt</code> (<code>&#92;.</code> escapes the dot so it does not mean "any character"). Spaces, <code>;</code>, <code>/</code>, <code>..</code>, and newlines are all rejected immediately. (Also note: we still disallow leading hyphens when needed, or map an ID via a static <code>Map</code>.)</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 02-cmdi-va-va-bay.mjs and run: node 02-cmdi-va-va-bay.mjs</span>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-cmdi-fix-'));
const REPORTS_DIR = path.join(BASE, 'reports');
const SECRETS_DIR = path.join(BASE, 'secrets');
fs.mkdirSync(REPORTS_DIR, { recursive: true });
fs.mkdirSync(SECRETS_DIR, { recursive: true });

fs.writeFileSync(
  path.join(REPORTS_DIR, 'b301.txt'),
  '2026-11-01 B301 OK&#92;n2026-11-02 B301 OK&#92;n2026-11-03 B301 OK&#92;n'
);
fs.writeFileSync(
  path.join(SECRETS_DIR, 'jwt-secret.txt'),
  'JWT_SECRET=demo_only_not_a_real_key_9f8e7d&#92;n'
);

const SAFE_REPORT_NAME = /^[a-zA-Z0-9_-]+&#92;.txt$/;

<span class="tok-comment">// MECHANISM DEMO: execFileSync skips /bin/sh, so ';' is treated as part of a literal filename</span>
function execFileRawDemo(reportName) {
  try {
    const stdout = execFileSync('wc', ['-l', '--', reportName], {
      cwd: REPORTS_DIR,
      encoding: 'utf8',
      shell: false,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { status: 200, output: stdout.trim() };
  } catch (err) {
    return { status: 404, stderr: String(err.stderr || err.message).trim() };
  }
}

<span class="tok-comment">// STANDARD FIX: Allowlist + execFileSync (shell: false) + '--' option terminator</span>
function getReportLineCountSafe(reportName) {
  if (typeof reportName !== 'string' || !SAFE_REPORT_NAME.test(reportName)) {
    return { status: 400, error: 'INVALID_REPORT_NAME' };
  }
  const stdout = execFileSync('wc', ['-l', '--', reportName], {
    cwd: REPORTS_DIR,
    encoding: 'utf8',
    shell: false,
  });
  return { status: 200, output: stdout.trim() };
}

<span class="tok-comment">// ARGUMENT INJECTION TRAP (CWE-88): no shell, but missing '--' lets '-V' act as a CLI flag</span>
function searchReportArgInjectionTrap(pattern) {
  try {
    const stdout = execFileSync('grep', [pattern, 'b301.txt'], {
      cwd: REPORTS_DIR,
      encoding: 'utf8',
      shell: false,
    });
    return { status: 200, output: stdout.trim() };
  } catch {
    return { status: 404, error: 'NO_MATCH_OR_ERR' };
  }
}

<span class="tok-comment">// ARGUMENT INJECTION FIX: add '-F', '--' + input length/type check</span>
function searchReportSafe(pattern) {
  if (typeof pattern !== 'string' || pattern.length === 0 || pattern.length &gt; 40) {
    return { status: 400, error: 'INVALID_PATTERN' };
  }
  try {
    const stdout = execFileSync('grep', ['-F', '--', pattern, 'b301.txt'], {
      cwd: REPORTS_DIR,
      encoding: 'utf8',
      shell: false,
    });
    return { status: 200, output: stdout.trim() };
  } catch {
    return { status: 200, output: '' };
  }
}

<span class="tok-comment">// BEST PRACTICE: avoid spawning any child process; use built-in Node.js APIs</span>
function getReportLineCountPureJs(reportName) {
  if (typeof reportName !== 'string' || !SAFE_REPORT_NAME.test(reportName)) {
    return { status: 400, error: 'INVALID_REPORT_NAME' };
  }
  const content = fs.readFileSync(path.join(REPORTS_DIR, reportName), 'utf8');
  const lines = content.split('&#92;n').filter(Boolean).length;
  return { status: 200, file: reportName, lines };
}

try {
  console.log('=== 1. execFileSync skips shell: ";" is treated as a literal filename ===');
  console.log(JSON.stringify(execFileRawDemo('b301.txt; cat ../secrets/jwt-secret.txt')));

  console.log('&#92;n=== 2. Allowlist + execFileSync: valid passes, payloads get 400 ===');
  console.log(JSON.stringify(getReportLineCountSafe('b301.txt')));
  console.log(JSON.stringify(getReportLineCountSafe('b301.txt; cat ../secrets/jwt-secret.txt')));
  console.log(JSON.stringify(getReportLineCountSafe('b301.txt &amp;&amp; id')));

  console.log('&#92;n=== 3. Argument Injection trap: "-V" acts as a flag when "--" is missing ===');
  console.log(JSON.stringify(searchReportArgInjectionTrap('-V')));

  console.log('&#92;n=== 4. After adding "-F", "--": "-V" is treated as plain search text ===');
  console.log(JSON.stringify(searchReportSafe('-V')));
  console.log(JSON.stringify(searchReportSafe('2026-11-02')));

  console.log('&#92;n=== 5. Best option: pure Node.js (zero child processes) ===');
  console.log(JSON.stringify(getReportLineCountPureJs('b301.txt')));
} finally {
  fs.rmSync(BASE, { recursive: true, force: true });
}</code></pre>

<div class="out">=== 1. execFileSync skips shell: ";" is treated as a literal filename ===
{"status":404,"stderr":"wc: b301.txt; cat ../secrets/jwt-secret.txt: open: No such file or directory"}

=== 2. Allowlist + execFileSync: valid passes, payloads get 400 ===
{"status":200,"output":"3 b301.txt"}
{"status":400,"error":"INVALID_REPORT_NAME"}
{"status":400,"error":"INVALID_REPORT_NAME"}

=== 3. Argument Injection trap: "-V" acts as a flag when "--" is missing ===
{"status":200,"output":"grep (BSD grep, GNU compatible) 2.6.0-FreeBSD"}

=== 4. After adding "-F", "--": "-V" is treated as plain search text ===
{"status":200,"output":""}
{"status":200,"output":"2026-11-02 B301 OK"}

=== 5. Best option: pure Node.js (zero child processes) ===
{"status":200,"file":"b301.txt","lines":3}</div>

<p>Read sections 1 and 3 of that output twice — they teach two lessons that separate junior developers from security-minded engineers:</p>
<ul>
  <li><strong>Section 1 proves why <code>execFile</code> kills shell injection:</strong> <code>wc</code> looked for a single weird file literally named <code>b301.txt; cat ../secrets/jwt-secret.txt</code> and returned <code>No such file or directory</code>. <code>cat</code> never ran at all.</li>
  <li><strong>Section 3 reveals Argument Injection (CWE-88):</strong> even with <code>shell: false</code>, passing <code>-V</code> to <code>grep</code> without <code>--</code> made <code>grep</code> print its version instead of searching the file. On <code>grep</code>, <code>-V</code> merely leaks version info; on tools like <code>git</code> (<code>--upload-pack=...</code>), <code>tar</code> (<code>--checkpoint-action=exec=...</code>), <code>curl</code> (<code>-o</code>), or <code>find</code> (<code>-exec</code>), a single injected flag can overwrite files or run arbitrary code! Adding <code>'-F'</code> (fixed literal string, not regex) and <code>'--'</code> (end of CLI flags) stops flag parsing for <code>getopt</code>-compliant programs like <code>grep</code> and <code>wc</code>, while for <code>git</code>, <code>tar</code>, <code>find</code>, and <code>curl</code> you must rely on an allowlist rejecting leading <code>-</code>, a <code>./</code> path prefix, or a native library API instead of invoking the CLI.</li>
</ul>

<h3>Path traversal: walking out of the upload folder with ../../etc/passwd</h3>
<p>Now imagine you never call <code>child_process</code> at all — your backend only serves downloadable lab handouts from <code>/app/uploads</code> via <code>GET /api/files?name=syllabus.txt</code>. Picture a hotel luggage room: you keep guest suitcases inside Locker Room A. A guest hands you a ticket reading <code>../../ManagerOffice/master-keys</code>. If the clerk blindly walks out of Locker Room A, climbs two hallways up, and opens whatever door is written on the ticket, the locker boundary is meaningless.</p>
<p><strong>Path Traversal</strong> (also called <strong>Directory Traversal</strong>, catalogued as <strong>CWE-22</strong>) is that exact flaw in filesystem calls. Every operating system supports the special segment <code>..</code> meaning "parent directory" (<code>../</code> on Linux/macOS, <code>..&#92;</code> on Windows). When your server passes user input directly into <code>path.join(UPLOAD_ROOT, req.query.name)</code> and reads the resulting file, an attacker sends <code>../../../../etc/passwd</code> on Linux/macOS (or <code>..&#92;..&#92;Windows&#92;win.ini</code> on Windows) to climb out of <code>UPLOAD_ROOT</code> and read arbitrary files accessible to the Node.js process.</p>
<p><em>Why do attackers always test <code>/etc/passwd</code> first?</em> Not because passwords live there — on modern Linux systems, password hashes live in <code>/etc/shadow</code> (readable only by <code>root</code>), while <code>/etc/passwd</code> is world-readable and lists system accounts. Attackers request <code>/etc/passwd</code> simply as a reliable, harmless-looking <strong>proof-of-concept</strong> that arbitrary file read works; once confirmed, they immediately go after high-value secrets like <code>../../.env</code>, <code>/proc/self/environ</code> (your process's live environment variables on Linux!), nginx configs, or <code>~/.ssh/id_rsa</code>.</p>
<p><strong>What if the traversal is on a file WRITE or ZIP extraction instead of a READ?</strong> That turns file access into full server takeover. A notorious variant called <strong>Zip Slip</strong> occurs when a backend unzips a user-uploaded <code>.zip</code> or <code>.tar</code> archive whose internal entry names contain <code>../../</code> — overwriting application source files, cron jobs, or SSH <code>authorized_keys</code> outside the extraction directory!</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-3-lenh-a2.webp?v=2" alt="Comparison between unprotected path joining that lets upward traversal escape the public folder into a private directory and canonical root confinement that blocks both upward paths and symlink escapes."></p>
<p><em>Above:</em> on the left, naive path joining lets <code>../</code> climb straight out of the public folder into a private directory. On the right, canonicalization resolves both upward segments and hidden symlinks before enforcing a hard containment wall around the allowed root.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Client requests ../ segments</span><span class="lz-d">Attacker calls <code>GET /api/files?name=../secrets/db.env</code> instead of <code>syllabus.txt</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">path.join collapses ..</span><span class="lz-d"><code>path.join('/app/uploads', '../secrets/db.env')</code> normalizes cleanly to <code>'/app/secrets/db.env'</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">No boundary check runs</span><span class="lz-d"><code>fs.readFileSync</code> has no idea the developer only wanted files inside <code>/app/uploads</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Server streams secrets back</span><span class="lz-d">The HTTP response returns <code>DATABASE_URL</code> and credentials straight to the browser.</span></div>
</div>

<h3>See Path traversal and two sneaky half-fixes break on your machine</h3>
<p>Demo 3 below runs pure Node.js (zero external binaries) and demonstrates four versions side by side: the vulnerable <code>path.join</code>, two widely copied "fixes" that still fail in real life (single-pass <code>replaceAll('../', '')</code> and <code>startsWith(UPLOAD_ROOT)</code> missing a trailing slash), and the complete root-cause defense including <strong>symlink (symbolic link)</strong> protection via <code>fs.realpathSync</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 03-path-traversal.mjs and run: node 03-path-traversal.mjs</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-pt-'));
const UPLOAD_ROOT = path.join(BASE, 'uploads');
const SUB_DIR = path.join(UPLOAD_ROOT, '2026');
const SIBLING_SECRET_DIR = path.join(BASE, 'uploads-secret'); <span class="tok-comment">// shares prefix "uploads"!</span>
const SECRETS_DIR = path.join(BASE, 'secrets');

fs.mkdirSync(SUB_DIR, { recursive: true });
fs.mkdirSync(SIBLING_SECRET_DIR, { recursive: true });
fs.mkdirSync(SECRETS_DIR, { recursive: true });

fs.writeFileSync(path.join(UPLOAD_ROOT, 'syllabus.txt'), 'LabFlow Syllabus 2026');
fs.writeFileSync(path.join(SUB_DIR, 'guide.txt'), 'Lab B301 Safety Guide');
fs.writeFileSync(path.join(SIBLING_SECRET_DIR, 'payroll.txt'), 'INTERNAL_PAYROLL=TOP_SECRET');
fs.writeFileSync(path.join(SECRETS_DIR, 'db.env'), 'DATABASE_URL=postgres://admin:demo_pw@localhost/labflow');
fs.symlinkSync(path.join(SECRETS_DIR, 'db.env'), path.join(UPLOAD_ROOT, 'shortcut.txt'));

<span class="tok-comment">// 1. VULNERABLE: path.join resolves '../' and walks out of UPLOAD_ROOT</span>
function readVulnerable(fileParam) {
  const target = path.join(UPLOAD_ROOT, fileParam);
  return { status: 200, relPath: path.relative(BASE, target), content: fs.readFileSync(target, 'utf8') };
}

<span class="tok-comment">// 2. HALF-FIX #1: single-pass replaceAll('../', '') is bypassed by '....//'</span>
function readNaiveReplace(fileParam) {
  const cleaned = fileParam.replaceAll('../', '');
  const target = path.join(UPLOAD_ROOT, cleaned);
  return { status: 200, cleaned, content: fs.readFileSync(target, 'utf8') };
}

<span class="tok-comment">// 3. HALF-FIX #2: startsWith(UPLOAD_ROOT) without path.sep is bypassed by sibling 'uploads-secret'</span>
function readPrefixBug(fileParam) {
  const resolved = path.resolve(UPLOAD_ROOT, fileParam);
  if (!resolved.startsWith(UPLOAD_ROOT)) {
    return { status: 403, error: 'FORBIDDEN_PATH' };
  }
  return { status: 200, relPath: path.relative(BASE, resolved), content: fs.readFileSync(resolved, 'utf8') };
}

<span class="tok-comment">// 4. ROOT-CAUSE FIX: reject null byte + path.resolve + (REAL_ROOT + path.sep) + fs.realpathSync</span>
const REAL_ROOT = fs.realpathSync(UPLOAD_ROOT);

function readSafe(fileParam) {
  if (typeof fileParam !== 'string' || fileParam.length === 0 || fileParam.includes('&#92;0')) {
    return { status: 400, error: 'INVALID_FILENAME' };
  }

  const candidate = path.resolve(REAL_ROOT, fileParam);
  if (!candidate.startsWith(REAL_ROOT + path.sep)) {
    return { status: 403, error: 'PATH_TRAVERSAL_BLOCKED' };
  }

  if (!fs.existsSync(candidate)) {
    return { status: 404, error: 'NOT_FOUND' };
  }

  <span class="tok-comment">// Resolve real symlinks on disk and verify containment again</span>
  const realTarget = fs.realpathSync(candidate);
  if (!realTarget.startsWith(REAL_ROOT + path.sep)) {
    return { status: 403, error: 'SYMLINK_ESCAPE_BLOCKED' };
  }

  return { status: 200, file: fileParam, content: fs.readFileSync(realTarget, 'utf8') };
}

try {
  console.log('=== 1. Vulnerable path.join: normal file vs. ../ traversal ===');
  console.log('Normal:   ', JSON.stringify(readVulnerable('syllabus.txt')));
  console.log('Attack:   ', JSON.stringify(readVulnerable('../secrets/db.env')));

  console.log('&#92;n=== 2. Half-fix #1: replaceAll("../", "") bypassed by "....//" ===');
  console.log('Bypass:   ', JSON.stringify(readNaiveReplace('....//secrets/db.env')));

  console.log('&#92;n=== 3. Half-fix #2: startsWith(UPLOAD_ROOT) missing path.sep ===');
  console.log('Blocked:  ', JSON.stringify(readPrefixBug('../secrets/db.env')));
  console.log('Bypassed: ', JSON.stringify(readPrefixBug('../uploads-secret/payroll.txt')));

  console.log('&#92;n=== 4. Root-cause fix: path.resolve + path.sep + realpathSync ===');
  console.log('Normal:   ', JSON.stringify(readSafe('syllabus.txt')));
  console.log('Subdir:   ', JSON.stringify(readSafe('2026/guide.txt')));
  console.log('DotDot:   ', JSON.stringify(readSafe('../secrets/db.env')));
  console.log('Double:   ', JSON.stringify(readSafe('....//secrets/db.env')));
  console.log('Sibling:  ', JSON.stringify(readSafe('../uploads-secret/payroll.txt')));
  console.log('NullByte: ', JSON.stringify(readSafe('syllabus.txt&#92;0.png')));
  console.log('Symlink:  ', JSON.stringify(readSafe('shortcut.txt')));
} finally {
  fs.rmSync(BASE, { recursive: true, force: true });
}</code></pre>

<div class="out">=== 1. Vulnerable path.join: normal file vs. ../ traversal ===
Normal:    {"status":200,"relPath":"uploads/syllabus.txt","content":"LabFlow Syllabus 2026"}
Attack:    {"status":200,"relPath":"secrets/db.env","content":"DATABASE_URL=postgres://admin:demo_pw@localhost/labflow"}

=== 2. Half-fix #1: replaceAll("../", "") bypassed by "....//" ===
Bypass:    {"status":200,"cleaned":"../secrets/db.env","content":"DATABASE_URL=postgres://admin:demo_pw@localhost/labflow"}

=== 3. Half-fix #2: startsWith(UPLOAD_ROOT) missing path.sep ===
Blocked:   {"status":403,"error":"FORBIDDEN_PATH"}
Bypassed:  {"status":200,"relPath":"uploads-secret/payroll.txt","content":"INTERNAL_PAYROLL=TOP_SECRET"}

=== 4. Root-cause fix: path.resolve + path.sep + realpathSync ===
Normal:    {"status":200,"file":"syllabus.txt","content":"LabFlow Syllabus 2026"}
Subdir:    {"status":200,"file":"2026/guide.txt","content":"Lab B301 Safety Guide"}
DotDot:    {"status":403,"error":"PATH_TRAVERSAL_BLOCKED"}
Double:    {"status":404,"error":"NOT_FOUND"}
Sibling:   {"status":403,"error":"PATH_TRAVERSAL_BLOCKED"}
NullByte:  {"status":400,"error":"INVALID_FILENAME"}
Symlink:   {"status":403,"error":"SYMLINK_ESCAPE_BLOCKED"}</div>

<p>Look at how cleanly every single failure mode showed up in real output:</p>
<ul>
  <li><strong>Half-fix #1 (<code>replaceAll('../', '')</code>):</strong> when the attacker sends <code>....//secrets/db.env</code>, deleting the inner <code>../</code> collapses the remaining outer <code>..</code> and <code>/</code> right back into <code>../secrets/db.env</code>! Worse, URL-encoded variants like <code>%2e%2e%2f</code> or double-encoded <code>%252e%252e%252f</code> sneak past string filters whenever a reverse proxy (nginx) and the app decode at different layers.</li>
  <li><strong>Half-fix #2 (<code>startsWith(UPLOAD_ROOT)</code> without <code>path.sep</code>):</strong> <code>/tmp/.../uploads-secret/payroll.txt</code> literally starts with the string <code>/tmp/.../uploads</code>! Adding <code>+ path.sep</code> (<code>/</code> on Unix, <code>&#92;</code> on Windows) ensures the path is actually <em>inside</em> the directory, not merely in a sibling folder sharing the same prefix.</li>
  <li><strong>Symlink escape (<code>shortcut.txt</code>):</strong> <code>path.resolve</code> only manipulates strings in memory — it never touches the disk. Only <code>fs.realpathSync</code> (or async <code>fs.promises.realpath</code>) follows OS symlinks to their real target so we can reject <code>shortcut.txt</code> pointing to <code>../secrets/db.env</code>. Keep two production caveats in mind for this check: (1) between the <code>realpathSync</code> check and the later <code>readFile</code> call lies a <strong>TOCTOU</strong> (Time-of-Check to Time-of-Use) race window — reduce it by opening the file with <code>fs.open</code> and reading through the file descriptor, or by running the container with least privilege; (2) on macOS and Windows, the filesystem is case-insensitive by default, so a plain string <code>startsWith</code> can misfire when letter casing differs between <code>REAL_ROOT</code> and the input path.</li>
  <li><strong>Even stronger design — Indirect Reference (Allowlist / UUID):</strong> if your API does not need user-chosen nested paths at all, <strong>never pass a client filename to the filesystem</strong>. Store each uploaded file under a server-generated UUID (e.g., in PostgreSQL <code>files(id, owner_id, storage_key, display_name)</code> and Cloudflare R2 — see <a href="/courses/object-storage">Object Storage</a> and <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>). The client only sends <code>id</code>, the server verifies ownership (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>), and reads the trusted <code>storage_key</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Express <code>res.sendFile(path.join(root, req.query.file))</code> and absolute paths in <code>path.resolve</code>.</strong> In Node.js, <code>path.resolve('/app/uploads', '/etc/passwd')</code> discards the first argument completely and returns <code>'/etc/passwd'</code> (which our <code>candidate.startsWith(REAL_ROOT + path.sep)</code> check safely rejects). Meanwhile, in Express, calling <code>res.sendFile(path.join(UPLOAD_ROOT, name))</code> gives you <strong>zero</strong> traversal protection, whereas passing the <code>root</code> option — <code>res.sendFile(name, { root: UPLOAD_ROOT, dotfiles: 'deny' })</code> — makes Express enforce root containment internally.</p></div>

<h3>On the Spring Boot / Java side: ProcessBuilder and java.nio.file.Path</h3>
<p>If you build Java / Spring Boot services alongside Node.js (see <a href="/courses/spring-boot">Spring Boot</a>), both vulnerabilities follow the exact same rules — with two Java-specific quirks worth knowing cold. <em>(The snippet below is for reference and is not executed in this lesson; it mirrors Demos 1–3 above.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot / Java code (not executed in this lesson; mirrors Demos 1-3 above)</span>
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.regex.Pattern;

public class SafeOsBoundaryService {
  private static final Pattern SAFE_REPORT = Pattern.compile("^[a-zA-Z0-9_-]+&#92;&#92;.txt$");
  private final Path uploadRoot = Path.of("/var/lib/labflow/uploads").toAbsolutePath().normalize();

  <span class="tok-comment">// DANGEROUS (Command Injection): invoking sh -c with concatenated input</span>
  <span class="tok-comment">// new ProcessBuilder("sh", "-c", "wc -l " + reportName).start();</span>
  <span class="tok-comment">// Also AVOID single-string Runtime.getRuntime().exec("wc -l " + reportName):</span>
  <span class="tok-comment">// it does NOT open a shell (so ';' and '&amp;&amp;' have no shell effect), but it splits on whitespace —</span>
  <span class="tok-comment">// whitespace and '-flag' still allow Argument Injection (CWE-88); deprecated since Java 18 for ambiguous tokenization, not shell use.</span>

  <span class="tok-comment">// SAFE (Command Injection): allowlist + ProcessBuilder(List) with NO shell + "--"</span>
  public String countLinesSafe(String reportName) throws IOException, InterruptedException {
    if (reportName == null || !SAFE_REPORT.matcher(reportName).matches()) {
      throw new IllegalArgumentException("INVALID_REPORT_NAME");
    }
    ProcessBuilder pb = new ProcessBuilder(List.of("wc", "-l", "--", reportName));
    pb.directory(uploadRoot.toFile());
    Process proc = pb.start();
    String output = new String(proc.getInputStream().readAllBytes());
    if (proc.waitFor() != 0) {
      throw new IOException("wc exited with error");
    }
    return output.trim();
  }

  <span class="tok-comment">// SAFE (Path Traversal): normalize + Path.startsWith (segment-aware) + toRealPath (anti-symlink)</span>
  public String readUploadSafe(String userFile) throws IOException {
    if (userFile == null || userFile.isEmpty() || userFile.indexOf('&#92;0') &gt;= 0) {
      throw new IllegalArgumentException("INVALID_FILENAME");
    }
    Path realRoot = uploadRoot.toRealPath();
    Path candidate = realRoot.resolve(userFile).normalize();
    <span class="tok-comment">// Unlike String.startsWith, java.nio.file.Path.startsWith compares whole path segments!</span>
    if (!candidate.startsWith(realRoot) || candidate.equals(realRoot)) {
      throw new SecurityException("PATH_TRAVERSAL_BLOCKED");
    }
    Path realTarget = candidate.toRealPath();
    if (!realTarget.startsWith(realRoot)) {
      throw new SecurityException("SYMLINK_ESCAPE_BLOCKED");
    }
    return Files.readString(realTarget);
  }
}</code></pre>

<p><em>Java note:</em> <code>Path.normalize()</code> collapses <code>.</code> and <code>..</code> purely in memory, while <code>Path.toRealPath()</code> hits the filesystem to verify the path exists and resolve all symlinks (the Java equivalent of Node's <code>fs.realpathSync</code>). Notice one pleasant Java advantage: <code>Path.of("/app/uploads-secret").startsWith(Path.of("/app/uploads"))</code> returns <code>false</code> because Java's <code>Path.startsWith(Path)</code> compares path components rather than raw characters — though you still must call <code>toRealPath()</code> to defeat symlinks and still check <code>candidate.equals(realRoot)</code> so clients cannot target the directory itself.</p>

<h3>The attacker's view: detection, real-world breaches, and a real student-project lesson</h3>

<h4>How testers detect these bugs in a lab</h4>
<ul>
  <li><strong>Command injection (in-band &amp; blind):</strong> on your local test app, try injecting <code>; id</code>, <code>&amp;&amp; whoami</code>, or <code>| uname -a</code> into parameters that touch CLI tools (PDF generators, ping tools, media converters). What if the API returns only <code>{ "ok": true }</code> without printing command output? That is <strong>Blind OS Command Injection</strong>: testers detect it via <em>time delays</em> (<code>&amp;&amp; sleep 5</code> or <code>&amp;&amp; ping -c 5 127.0.0.1</code> — watching the HTTP response take ~5 seconds longer), by redirecting output to a static folder, or via Out-of-Band (OOB) DNS lookups in tools like Burp Collaborator / OWASP ZAP.</li>
  <li><strong>Path traversal:</strong> testers probe file-name, template, or export parameters with <code>../</code>, <code>..&#92;</code>, <code>....//</code>, URL-encoded <code>%2e%2e%2f</code>, double-encoded <code>%252e%252e%252f</code>, absolute paths (<code>/etc/passwd</code>), and null bytes (<code>%00</code>), checking whether responses return unexpected files or distinct error codes.</li>
</ul>

<h4>Two famous real-world incidents</h4>
<ul>
  <li><strong>Apache HTTP Server 2.4.49 &amp; 2.4.50 (October 2021 — CVE-2021-41773 &amp; CVE-2021-42013):</strong> a bug introduced into Apache's path normalization routine failed to catch percent-encoded dots (<code>.%2e/</code>), letting attackers traverse outside the document root to read arbitrary files — and when <code>mod_cgi</code> was enabled on accessible directories, execute arbitrary OS commands remotely (RCE). Even the first patch in version 2.4.50 was incomplete and bypassed via double URL-encoding (<code>%%32%65</code>, tracked as <code>CVE-2021-42013</code>), forcing an emergency 2.4.51 release days later. <em>Defense lesson:</em> never write ad-hoc string normalization yourself, test encoded edge cases, and keep web servers/proxies patched promptly.</li>
  <li><strong>ImageTragick (2016 — CVE-2016-3714):</strong> ImageMagick — a CLI image processor called by countless web backends to resize uploaded avatars — passed untrusted strings embedded inside uploaded image files directly into shell commands via its delegate configuration. Uploading a crafted image triggered full OS Command Injection even when the web app's own code looked harmless. <em>Defense lesson:</em> invoking external CLI tools on untrusted user files inherits every shell risk inside those tools; prefer memory-safe native libraries (or sandboxed containers with minimal binaries) and keep media tools updated (see <a href="/courses/media-processing">Media Processing</a> and <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>).</li>
</ul>

<div class="note-ct"><strong>Lesson from a real student-built production project (recorded 14/11/2026):</strong> while auditing an R2 object-storage upload flow in a local lab (not observed exploited in production), the team uncovered what is strictly an <strong>ownership-check bug (IDOR, <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>) that shares the exact same root cause of "trusting a client-supplied string."</strong> The <code>/files/upload/presign-r2/complete</code> endpoint accepted a storage <code>key</code> directly from the client and only checked a loose regex (<code>^video/...</code>) without verifying whether that key belonged to the calling user's own prefix. Because an expiration cleanup cron later deleted expired queue entries by that <code>key</code>, one user could submit another user's object key and trigger deletion of someone else's file. The fix added a strict ownership check (<code>keyBelongsToUser</code> returning <code>403 KEY_NOT_OWNED</code>) on the endpoint and re-verified ownership inside the cron job. <strong>How this differs from Path Traversal:</strong> there is no <code>../</code> climbing out of a filesystem directory here, yet an arbitrary client-supplied bucket <code>key</code> (<code>video/other-user/...</code>) still crosses the tenant boundary — proving the same rule for both disk paths and cloud keys: never trust client-supplied identifiers, and always enforce canonical root and ownership checks on the server.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lessons 1.1 &amp; 1.2 — Database injection</div><div class="lz-nsub">Untrusted input rewrites SQL or NoSQL queries when mixed with query structure.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lesson 1.3 (here) — OS shell &amp; filesystem boundaries</div><div class="lz-nsub">Untrusted input escapes into <code>/bin/sh</code> or parent folders via <code>child_process</code> and <code>../</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lesson 1.4 — Defence in depth for input</div><div class="lz-nsub">Combine strict validation, context-aware encoding, and least-privilege OS/DB users (<a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">see Lesson 1.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lessons 3.1 &amp; 6.2 — Ownership &amp; safe file uploads</div><div class="lz-nsub">Stop IDOR/BOLA on file keys (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a>) and store uploads safely by UUID on R2/S3 (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Lesson 6.2</a>).</div></div></div>
</div>

<h3>Automated regression tests so the bugs never return</h3>
<p>Fixing a route once is not enough — two weeks before graduation, a teammate might refactor a helper back to <code>exec()</code> or delete <code>+ path.sep</code> thinking it looks redundant. Lock both defenses down with Node.js's built-in test runner (<code>node --test</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 04-test-hoi-quy.mjs and run: node --test 04-test-hoi-quy.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ALLOWED_REPORT_IDS = new Map([
  ['b301', 'b301.txt'],
  ['b302', 'b302.txt'],
]);

function setupSandbox() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-test-'));
  const uploads = path.join(base, 'uploads');
  const uploadsSecret = path.join(base, 'uploads-secret');
  const secrets = path.join(base, 'secrets');
  fs.mkdirSync(uploads, { recursive: true });
  fs.mkdirSync(uploadsSecret, { recursive: true });
  fs.mkdirSync(secrets, { recursive: true });
  fs.writeFileSync(path.join(uploads, 'b301.txt'), 'line 1&#92;nline 2&#92;n');
  fs.writeFileSync(path.join(uploads, 'b302.txt'), 'line 1&#92;n');
  fs.writeFileSync(path.join(uploadsSecret, 'payroll.txt'), 'SECRET_PAYROLL');
  fs.writeFileSync(path.join(secrets, 'db.env'), 'SECRET_DB');
  fs.symlinkSync(path.join(secrets, 'db.env'), path.join(uploads, 'evil-link.txt'));
  return { base, uploads };
}

function countReportLinesSafe(uploadsDir, reportId) {
  const fileName = ALLOWED_REPORT_IDS.get(reportId);
  if (!fileName) {
    throw new Error('INVALID_REPORT_ID');
  }
  const out = execFileSync('wc', ['-l', '--', fileName], {
    cwd: uploadsDir,
    encoding: 'utf8',
    shell: false,
  });
  return Number.parseInt(out.trim().split(/&#92;s+/)[0], 10);
}

function resolveSafeUpload(uploadsDir, requestedName) {
  if (typeof requestedName !== 'string' || requestedName.includes('&#92;0')) {
    throw new Error('INVALID_FILENAME');
  }
  const realRoot = fs.realpathSync(uploadsDir);
  const candidate = path.resolve(realRoot, requestedName);
  if (!candidate.startsWith(realRoot + path.sep)) {
    throw new Error('PATH_TRAVERSAL_BLOCKED');
  }
  const realTarget = fs.realpathSync(candidate);
  if (!realTarget.startsWith(realRoot + path.sep)) {
    throw new Error('SYMLINK_ESCAPE_BLOCKED');
  }
  return realTarget;
}

test('countReportLinesSafe allows reportId in allowlist', () =&gt; {
  const { base, uploads } = setupSandbox();
  try {
    assert.equal(countReportLinesSafe(uploads, 'b301'), 2);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('countReportLinesSafe blocks command injection, argument injection, and prototype keys', () =&gt; {
  const { base, uploads } = setupSandbox();
  try {
    for (const bad of ['b301; id', 'b301 &amp;&amp; whoami', '$(id)', '-l', '__proto__', 'toString']) {
      assert.throws(() =&gt; countReportLinesSafe(uploads, bad), /INVALID_REPORT_ID/);
    }
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('resolveSafeUpload blocks ../ traversal, sibling prefix bypass, and null bytes', () =&gt; {
  const { base, uploads } = setupSandbox();
  try {
    assert.throws(() =&gt; resolveSafeUpload(uploads, '../secrets/db.env'), /PATH_TRAVERSAL_BLOCKED/);
    assert.throws(() =&gt; resolveSafeUpload(uploads, '../uploads-secret/payroll.txt'), /PATH_TRAVERSAL_BLOCKED/);
    assert.throws(() =&gt; resolveSafeUpload(uploads, 'b301.txt&#92;0.png'), /INVALID_FILENAME/);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('resolveSafeUpload blocks symlink escape while allowing valid uploads', () =&gt; {
  const { base, uploads } = setupSandbox();
  try {
    assert.throws(() =&gt; resolveSafeUpload(uploads, 'evil-link.txt'), /SYMLINK_ESCAPE_BLOCKED/);
    const okPath = resolveSafeUpload(uploads, 'b301.txt');
    assert.equal(fs.readFileSync(okPath, 'utf8'), 'line 1&#92;nline 2&#92;n');
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});</code></pre>

<div class="out">✔ countReportLinesSafe allows reportId in allowlist (8.095458ms)
✔ countReportLinesSafe blocks command injection, argument injection, and prototype keys (2.061625ms)
✔ resolveSafeUpload blocks ../ traversal, sibling prefix bypass, and null bytes (2.2725ms)
✔ resolveSafeUpload blocks symlink escape while allowing valid uploads (2.339417ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 75.684416</div>

<h3>How companies handle this</h3>
<ul>
  <li><strong>PR review &amp; SAST gates:</strong> senior reviewers and CI scanners (Semgrep / CodeQL — covered in <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>) immediately flag any use of <code>child_process.exec</code>, <code>execSync</code>, <code>shell: true</code>, <code>Runtime.getRuntime().exec</code>, or <code>fs.readFile</code>/<code>path.join</code> fed by <code>req.params</code>, <code>req.query</code>, or <code>req.body</code>.</li>
  <li><strong>UUID storage keys &amp; Object Storage:</strong> production apps almost never use user-supplied filenames on local disk. Files go to Cloudflare R2 / AWS S3 under server-generated UUIDs, while the original display name lives safely as metadata in PostgreSQL (and is sent in <code>Content-Disposition</code> when downloading).</li>
  <li><strong>Hardened subprocess calls when CLI tools are unavoidable:</strong> when running <code>ffmpeg</code> or PDF tools, teams use async <code>execFile</code>/<code>spawn</code> with <code>shell: false</code>, explicit <code>timeout</code> and <code>maxBuffer</code> limits (preventing DoS), and a minimal <code>env</code> object instead of inheriting <code>process.env</code> (so a compromised CLI tool cannot read <code>DATABASE_URL</code> or <code>JWT_SECRET</code>).</li>
  <li><strong>Non-root containers &amp; minimal OS images:</strong> Docker images run as a non-root user (<code>USER node</code>), mount read-only root filesystems where possible, and strip unnecessary tools like <code>curl</code>/<code>nc</code> from production containers (see <a href="/courses/docker">Docker</a> and <a href="/courses/linux-bash">Linux &amp; Bash</a>).</li>
  <li><strong>Never leak raw <code>stderr</code> or absolute paths to clients:</strong> log full command/file errors privately on the server and return generic codes like <code>400</code>/<code>403</code>/<code>404</code> to clients (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>).</li>
</ul>

<h4>Root-cause fixes vs. half-fixes that look safe (interview favorites)</h4>
<table>
  <thead>
    <tr>
      <th>Approach</th>
      <th>Verdict</th>
      <th>Why it works — or why it breaks</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Native Node/Java APIs</strong> (no subprocess at all)</td>
      <td><strong>Best</strong></td>
      <td>Completely removes OS command execution and shell/argument injection attack surface.</td>
    </tr>
    <tr>
      <td><strong><code>execFile</code> / <code>spawn</code> (<code>shell: false</code>) + allowlist + <code>--</code></strong></td>
      <td><strong>Root-cause fix</strong></td>
      <td>Bypasses <code>/bin/sh</code> by passing an explicit <code>argv[]</code> array, rejects untrusted values (forbidding leading <code>-</code>), and stops flag injection. Note that <code>--</code> only works for <code>getopt</code>-compliant tools (<code>wc</code>, <code>grep</code>); for <code>git</code>, <code>tar</code>, <code>find</code>, or <code>curl</code>, use an allowlist forbidding leading <code>-</code>, a <code>./</code> prefix, or a library API.</td>
    </tr>
    <tr>
      <td><strong><code>spawn(..., { shell: true })</code> or stripping <code>;</code>, <code>|</code></strong></td>
      <td><strong>Unsafe / Insufficient</strong></td>
      <td><code>shell: true</code> re-enables shell parsing; blacklists miss <code>&amp;&amp;</code>, <code>$(...)</code>, backticks, and newlines (<code>%0a</code>).</td>
    </tr>
    <tr>
      <td><strong>UUID allowlist / DB lookup + ownership check</strong></td>
      <td><strong>Best (file access)</strong></td>
      <td>Client never controls a filesystem path at all; completely eliminates path traversal and symlink tricks.</td>
    </tr>
    <tr>
      <td><strong><code>path.resolve</code> + <code>startsWith(root + path.sep)</code> + <code>realpathSync</code></strong></td>
      <td><strong>Root-cause fix (when paths are needed)</strong></td>
      <td>Normalizes <code>..</code>, blocks sibling prefix bypass (<code>uploads-secret</code>), blocks absolute paths (<code>/etc/passwd</code>), and defeats symlinks.</td>
    </tr>
    <tr>
      <td><strong><code>replace('../', '')</code> or <code>startsWith(root)</code> without <code>path.sep</code></strong></td>
      <td><strong>Insufficient</strong></td>
      <td>Bypassed by nested sequences (<code>....//</code>), URL encoding (<code>%2e%2e%2f</code>), sibling directories sharing a prefix, and symlinks.</td>
    </tr>
  </tbody>
</table>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"What is the difference between <code>child_process.exec</code> and <code>child_process.execFile</code> in Node.js — and is <code>execFile</code> alone always 100% safe?"</strong><br>
  <em>Concise answer:</em> <code>exec</code> passes a single string to an OS shell (<code>/bin/sh</code> or <code>cmd.exe</code>), so metacharacters like <code>;</code>, <code>&amp;&amp;</code>, or <code>$(...)</code> run injected commands. <code>execFile</code> (with default <code>shell: false</code>) invokes the executable directly with an <code>argv[]</code> array and skips the shell. However, <code>execFile</code> alone is <em>not</em> 100% safe if you pass <code>{ shell: true }</code>, invoke a shell binary directly (<code>execFile('sh', ['-c', ...])</code>), or forget to guard against <strong>Argument Injection (CWE-88)</strong> where user input starting with <code>-</code> injects dangerous flags — so you still need a strict allowlist (rejecting leading <code>-</code>) and, for <code>getopt</code>-compliant tools like <code>wc</code>/<code>grep</code>, the <code>--</code> option terminator (or a <code>./</code> prefix / library API for tools like <code>git</code>, <code>tar</code>, <code>find</code>, <code>curl</code>).</li>
  <li><strong>"Why is <code>path.resolve(baseDir, file).startsWith(baseDir)</code> still vulnerable to path traversal, and what else can bypass it?"</strong><br>
  <em>Concise answer:</em> Without appending <code>path.sep</code> (<code>baseDir + path.sep</code>), a sibling directory sharing the same string prefix — like <code>/app/uploads-secret/payroll.txt</code> vs. <code>/app/uploads</code> — passes <code>startsWith</code>! In addition, <code>path.resolve</code> only works on path strings in memory and does not follow symlinks on disk, so an attacker who creates or abuses a symlink inside <code>uploads</code> escapes unless you resolve with <code>fs.realpathSync</code> (or <code>fs.promises.realpath</code>) and re-check the containment prefix.</li>
  <li><strong>"How does Blind OS Command Injection work when an endpoint never returns command output, and how do you defend against it?"</strong><br>
  <em>Concise answer:</em> Even if the API returns only a static status message, attackers confirm execution by measuring response time delays (e.g., injecting <code>&amp;&amp; sleep 5</code>), redirecting command output into a publicly downloadable file, or triggering an Out-of-Band DNS/HTTP request from the server. Hiding <code>stdout</code> does not fix the bug — the fix is identical: avoid shelling out, use <code>execFile</code>/<code>spawn</code> with <code>shell: false</code>, enforce a strict allowlist, and run containers with least privilege.</li>
  <li><strong>"What is Zip Slip, and how do you safely extract a user-uploaded <code>.zip</code> archive on a backend server?"</strong><br>
  <em>Concise answer:</em> Zip Slip is a path traversal vulnerability where an archive contains file entries named like <code>../../app/server.js</code>; naive extraction writes outside the target directory and can achieve Remote Code Execution. To extract safely, canonicalize every entry's target path (<code>path.resolve(realDest, entry.name)</code>), reject any entry outside <code>realDest + path.sep</code>, reject symlinks inside the archive, and enforce strict limits on file count and total uncompressed bytes to prevent zip bombs (also check <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Lesson 9.3</a> for incident response if a server is ever compromised).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Create a local folder <code>cmd-path-lab</code> on your machine, copy <code>01-cmdi-lo-hong.mjs</code>, and run <code>node 01-cmdi-lo-hong.mjs</code> (on Windows, use WSL or Git Bash). Add a 4th call passing <code>'b301.txt | echo PIPED_OK'</code> into <code>getReportLineCountVulnerable</code> and observe how the pipe metacharacter runs <code>echo</code>.</li>
  <li>Copy and run <code>02-cmdi-va-va-bay.mjs</code> and <code>03-path-traversal.mjs</code>. Watch <code>execFileSync</code> treat <code>;</code> as a literal filename, watch <code>grep</code> leak its version via <code>-V</code> before <code>--</code> is added, and watch <code>readPrefixBug</code> leak <code>uploads-secret/payroll.txt</code>.</li>
  <li>Copy <code>04-test-hoi-quy.mjs</code> and run <code>node --test 04-test-hoi-quy.mjs</code> to see all 4 tests pass. Then add a new entry <code>['c105', 'c105.txt']</code> to <code>ALLOWED_REPORT_IDS</code> and create <code>c105.txt</code> (with 3 lines) inside <code>setupSandbox()</code>.</li>
  <li>Still in <code>04-test-hoi-quy.mjs</code>, add a 5th <code>test(...)</code> that asserts <code>resolveSafeUpload(uploads, '/etc/passwd')</code> throws <code>/PATH_TRAVERSAL_BLOCKED/</code> and <code>countReportLinesSafe(uploads, 'c105')</code> equals <code>3</code>, then re-run <code>node --test 04-test-hoi-quy.mjs</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>node --test 04-test-hoi-quy.mjs</code> prints <code>tests 5</code>, <code>pass 5</code>, <code>fail 0</code>, and an absolute path like <code>/etc/passwd</code> is cleanly rejected with <code>PATH_TRAVERSAL_BLOCKED</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">OS Command Injection (CWE-78)</span><span class="v">A vulnerability where untrusted input alters a command executed by the operating system shell, allowing attackers to run arbitrary system commands.</span></div>
  <div class="kv"><span class="k">Shell metacharacters</span><span class="v">Punctuation interpreted by <code>/bin/sh</code> or <code>cmd.exe</code> (such as <code>;</code>, <code>&amp;&amp;</code>, <code>|</code>, <code>$(...)</code>, <code>&#92;n</code>) to chain, pipe, or substitute commands.</span></div>
  <div class="kv"><span class="k">Argument Injection (CWE-88)</span><span class="v">Injecting unexpected CLI flags (like <code>-V</code> or <code>--exec</code>) into an external program even when no OS shell is used; mitigated with allowlists forbidding leading <code>-</code>, <code>--</code> (for <code>getopt</code>-compliant tools), <code>./</code> prefixes, or library APIs.</span></div>
  <div class="kv"><span class="k">Blind Command Injection</span><span class="v">Command injection where stdout is not shown in the HTTP response; attackers detect or exfiltrate via time delays (<code>sleep</code>), file redirects, or Out-of-Band DNS.</span></div>
  <div class="kv"><span class="k">Path Traversal (CWE-22)</span><span class="v">Manipulating file path input (such as <code>../../etc/passwd</code>) to read or write files outside the intended root directory.</span></div>
  <div class="kv"><span class="k">Canonical path &amp; realpath</span><span class="v">Resolving a path to its single absolute form on disk with all <code>..</code> segments and symlinks expanded (<code>fs.realpathSync</code> / <code>Path.toRealPath</code>) before checking root containment.</span></div>
  <div class="kv"><span class="k">Zip Slip</span><span class="v">A path traversal attack inside archive extraction where malicious <code>.zip</code>/<code>.tar</code> entries contain <code>../</code> to overwrite files outside the extraction directory.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>OS Command Injection (<strong>CWE-78</strong>, OWASP <strong>A05:2025</strong>) happens whenever untrusted input enters a shell string (<code>exec</code>, <code>execSync</code>, or <code>shell: true</code>) where metacharacters like <code>;</code>, <code>&amp;&amp;</code>, and <code>$(...)</code> start new commands.</li>
  <li>First prefer built-in Node.js / Java APIs with zero subprocesses; when a CLI tool is unavoidable, use <code>execFile</code>/<code>spawn</code> (<code>shell: false</code>) or Java <code>ProcessBuilder(List)</code>, validate against a strict allowlist rejecting leading <code>-</code>, and use <code>--</code> for <code>getopt</code>-compliant tools (or <code>./</code> prefixes / library APIs for <code>git</code>, <code>tar</code>, <code>find</code>, <code>curl</code>) to stop Argument Injection (<strong>CWE-88</strong>).</li>
  <li>Path Traversal (<strong>CWE-22</strong>, OWASP <strong>A01:2025</strong>) happens when untrusted filenames containing <code>../</code> or absolute paths escape the intended directory through <code>path.join</code> or <code>path.resolve</code>.</li>
  <li>Single-pass <code>replace('../', '')</code> fails against <code>....//</code> and URL encoding; <code>startsWith(root)</code> without <code>+ path.sep</code> fails against sibling folders like <code>uploads-secret</code>; and <code>path.resolve</code> alone misses symlinks unless followed by <code>fs.realpathSync</code>.</li>
  <li>The strongest file design avoids client filenames altogether: store files under server-generated UUIDs (ideally in Object Storage like R2/S3), check ownership on every request, and serve original names only as download metadata.</li>
  <li>Protect your fixes permanently with automated <code>node --test</code> regression tests in CI and non-root containers with minimal OS privileges.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP OS Command Injection Defense Cheat Sheet</span><span class="lc-sub">Official developer checklist covering parameterized OS APIs, avoiding shells, allowlists, and defending against Argument Injection.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/os-command-injection" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy: OS Command Injection</span><span class="lc-sub">Interactive labs on in-band, blind time-based, and out-of-band OS command injection in a safe browser sandbox.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/file-path-traversal" target="_blank" rel="noopener">
  <span class="lc-ico">📁</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy: Path Traversal</span><span class="lc-sub">Hands-on labs covering ../ traversal, nested stripping bypasses (....//), URL encoding, and canonical path validation.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/78.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-78: OS Command Injection</span><span class="lc-sub">Formal specification of OS Command Injection referenced across NVD advisories and SAST scanner rules.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 1.4 — Defence in depth for input</span><span class="lc-sub">Tie Chapter 1 together with input validation, output encoding, and least-privilege accounts across your stack.</span></span>
</a>
<a class="link-card" href="/courses/media-processing">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Related course: Media Processing (Sharp + FFmpeg)</span><span class="lc-sub">See how to safely invoke Sharp and FFmpeg in Node.js production pipelines without opening shell injection holes.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · Injection</span>
<h2>Command injection và path traversal trao quyền gọi lệnh và đọc đĩa máy chủ cho dữ liệu lạ</h2>
<p class="lead">Ở <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a> và <a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Bài 1.2</a>, dữ liệu chưa kiểm soát đã đánh lừa cơ sở dữ liệu. Bài này đi sâu thêm một tầng — chạm thẳng vào hệ điều hành. Bạn sẽ tự chạy các chương trình Node.js cục bộ để tận mắt thấy nối chuỗi vào <code>child_process</code> chạy lệnh shell tuỳ ý thế nào, và ghép tên tệp chưa kiểm tra cho phép <code>../../etc/passwd</code> đi ngược ra khỏi thư mục upload ra sao; sau đó vá tận gốc bằng cách gọi không qua shell, dấu phân tách cờ <code>--</code>, chuẩn hoá đường dẫn kèm <code>realpathSync</code>, danh sách trắng và mã tương đương bên Spring Boot / Java.</p>

<div class="callout warn"><strong>Giới hạn đạo đức &amp; vị trí trong OWASP Top 10:</strong> mọi payload tấn công trong bài này chỉ chạy bên trong một thư mục tạm do chính script Node.js của bạn tự tạo và tự xoá trên máy cá nhân (tuyệt đối không đụng tệp hệ thống thật hay máy chủ nào ngoài <code>127.0.0.1</code> ở <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a>). Trong OWASP Top 10, <strong>OS Command Injection (chèn lệnh hệ điều hành — CWE-78)</strong> nằm ở mục <strong>A05:2025 Injection</strong> (bản trước là <strong>A03:2021 Injection</strong>), còn <strong>Path Traversal (đi ngược thư mục — CWE-22)</strong> được xếp vào <strong>A01:2025 Broken Access Control</strong> (bản 2021 cũng là <strong>A01:2021</strong>). Ta học chung hai lỗ hổng này ở đây vì cả hai đều nảy sinh khi chuỗi từ người dùng vượt thẳng ranh giới xuống hệ điều hành: trình dòng lệnh (shell) và hệ thống tệp (filesystem).</div>

<h3>Command injection: khi backend trao micro cho trình dòng lệnh của hệ điều hành</h3>
<p>Hãy tưởng tượng bạn mở tiệm in ở trường và có một nhân viên làm theo lời nói một cách máy móc. Bạn dặn nhân viên: <em>"Đếm số trang trong tệp [tên tệp]."</em> Bình thường sinh viên ghi <code>b301.txt</code> và nhận lại con số <code>3</code>. Nhưng hôm nay có người ghi vào phiếu: <code>b301.txt; và tiện thể mở tủ khoá đọc to mật khẩu két sắt</code>. Vì nhân viên coi dấu chấm phẩy <code>;</code> là ranh giới giữa hai câu lệnh độc lập, anh ta vui vẻ đếm xong trang <em>rồi đọc luôn</em> mật khẩu bí mật.</p>
<p>Trên máy chủ Linux, macOS và Windows, người nhân viên máy móc đó chính là <strong>command shell</strong> (trình thông dịch dòng lệnh: <code>/bin/sh</code> trên Unix/macOS, <code>cmd.exe</code> trên Windows). Vì sao backend Node.js ngoài đời lại phải gọi lệnh hệ điều hành? Rất nhiều tính năng hợp lệ cần đến: gọi <code>ffmpeg</code> để nén video hoặc cắt ảnh đại diện (xem thêm khoá <a href="/courses/media-processing">Media Processing</a>), gọi <code>pdftoppm</code> hoặc <code>exiftool</code>, chạy <code>git</code> trong hệ thống build, hay chạy lệnh kiểm tra mạng như <code>ping</code>, <code>dig</code>. Node.js cung cấp khả năng này qua mô-đun có sẵn <code>node:child_process</code> (tiến trình con).</p>
<p><strong>OS Command Injection (CWE-78 — chèn lệnh hệ điều hành)</strong> xảy ra khi code của bạn nối dữ liệu chưa tin cậy thành một chuỗi lệnh rồi đưa vào hàm gọi qua shell như <code>exec()</code>, <code>execSync()</code>, hoặc <code>spawn(..., { shell: true })</code>. Shell sẽ phân tích các ký tự điều khiển đặc biệt — gọi là <strong>shell metacharacters (ký tự siêu điều khiển của shell)</strong> như <code>;</code>, <code>&amp;&amp;</code>, <code>|</code>, <code>$(...)</code>, dấu huyền ngược — rồi chạy bất kỳ lệnh phụ nào kẻ tấn công nhồi thêm, với đúng quyền hạn hệ điều hành của tiến trình Node.js.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-3-lenh-a1.webp?v=2" alt="Minh hoạ so sánh gọi lệnh qua shell khiến dữ liệu lạ tách thành lệnh thứ hai phá khoá hệ thống và gọi trực tiếp bằng danh sách tham số bỏ qua hoàn toàn shell."></p>
<p><em>Hình trên:</em> dải phía trên mô tả <code>exec</code> / <code>shell: true</code> — dữ liệu lạ đi qua hộp shell, tách thành lệnh thứ hai phá tung két bí mật. Dải phía dưới mô tả <code>execFile</code> / <code>spawn</code> với <code>shell: false</code> — bỏ qua hoàn toàn shell, dữ liệu người dùng nằm gọn trong một khay tham số cố định.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kẻ xấu gửi ký tự điều khiển shell</span><span class="lz-d">Ở ô tên báo cáo, kẻ tấn công gửi <code>b301.txt; cat ../secrets/jwt-secret.txt</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Backend ghép thành một chuỗi lệnh</span><span class="lz-d">Route Node.js nối chuỗi thô: <code>'wc -l ' + reportName</code> rồi chuyển cho <code>execSync()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hệ điều hành gọi /bin/sh -c</span><span class="lz-d">Shell tách chuỗi tại dấu <code>;</code> thành hai lệnh riêng: <code>wc -l b301.txt</code> và <code>cat ../secrets/jwt-secret.txt</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Cả hai lệnh chạy bằng quyền server</span><span class="lz-d">Hệ điều hành chạy <code>cat</code> với quyền của tiến trình Node và trả thẳng bí mật ra <code>stdout</code> (đầu ra chuẩn).</span></div>
</div>

<h4>Các ký tự siêu điều khiển (metacharacter) của shell biến dữ liệu thành lệnh</h4>
<table>
  <thead>
    <tr>
      <th>Ký tự</th>
      <th>Shell hiểu thành gì</th>
      <th>Ví dụ payload</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>;</code> (Unix) / <code>&amp;</code> (Windows)</td>
      <td>Chạy nối tiếp lệnh thứ hai bất kể lệnh đầu đúng hay lỗi.</td>
      <td><code>b301.txt; id</code></td>
    </tr>
    <tr>
      <td><code>&amp;&amp;</code></td>
      <td>Chạy lệnh thứ hai nếu lệnh đầu thành công (exit code 0). Chạy được trên cả Unix lẫn Windows.</td>
      <td><code>b301.txt &amp;&amp; whoami</code></td>
    </tr>
    <tr>
      <td><code>||</code></td>
      <td>Chạy lệnh thứ hai nếu lệnh đầu thất bại (exit code khác 0).</td>
      <td><code>missing.txt || env</code></td>
    </tr>
    <tr>
      <td><code>|</code></td>
      <td>Ống dẫn (pipe): chuyển đầu ra lệnh đầu sang lệnh hai; lệnh hai luôn được chạy.</td>
      <td><code>b301.txt | uname -a</code></td>
    </tr>
    <tr>
      <td><code>$(...)</code> hoặc <code>&#96;...&#96;</code></td>
      <td><strong>Command substitution (thay thế lệnh)</strong> trên Unix: chạy lệnh bên trong trước rồi thế kết quả vào.</td>
      <td><code>$(cat ../secrets/jwt-secret.txt)</code></td>
    </tr>
    <tr>
      <td><code>&#92;n</code> (xuống dòng, <code>%0a</code> trên URL)</td>
      <td>Mở một dòng lệnh mới hoàn toàn — hay vượt qua các bộ lọc chỉ kiểm tra trên một dòng.</td>
      <td><code>b301.txt%0aid</code></td>
    </tr>
  </tbody>
</table>

<h3>Thấy tận mắt Command injection trên máy bạn với child_process</h3>
<p>Quay lại đồ án sinh viên <strong>LabFlow</strong>, giả sử một bạn trong nhóm viết tính năng kiểm tra báo cáo phòng lab hằng ngày bằng tiện ích <code>wc -l</code> (đếm số dòng) trên Linux/macOS. Chương trình bên dưới tự tạo một thư mục nháp trong thư mục tạm của máy bạn (gồm <code>reports/b301.txt</code> công khai và tệp giả lập <code>secrets/jwt-secret.txt</code>), chạy thử 3 tình huống rồi tự xoá sạch thư mục tạm. <em>Lưu ý hệ điều hành:</em> các lệnh <code>wc</code>, <code>cat</code>, <code>uname</code>, <code>grep</code> có sẵn trên macOS, Linux, WSL và Git Bash trên Windows (nếu bạn dùng PowerShell thuần trên Windows, hãy chạy Demo 1–2 trong WSL hoặc Git Bash; Demo 3 chạy thuần Node.js trên mọi hệ điều hành).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 01-cmdi-lo-hong.mjs rồi chạy: node 01-cmdi-lo-hong.mjs</span>
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-cmdi-'));
const REPORTS_DIR = path.join(BASE, 'reports');
const SECRETS_DIR = path.join(BASE, 'secrets');
fs.mkdirSync(REPORTS_DIR, { recursive: true });
fs.mkdirSync(SECRETS_DIR, { recursive: true });

fs.writeFileSync(
  path.join(REPORTS_DIR, 'b301.txt'),
  '2026-11-01 B301 OK&#92;n2026-11-02 B301 OK&#92;n2026-11-03 B301 OK&#92;n'
);
fs.writeFileSync(
  path.join(SECRETS_DIR, 'jwt-secret.txt'),
  'JWT_SECRET=demo_only_not_a_real_key_9f8e7d&#92;n'
);

<span class="tok-comment">// LỖ HỔNG: nối thẳng reportName chưa tin cậy vào chuỗi lệnh shell</span>
function getReportLineCountVulnerable(reportName) {
  const cmd = 'wc -l ' + reportName;
  console.log('[SHELL CMD] ', cmd);
  try {
    const stdout = execSync(cmd, { cwd: REPORTS_DIR, encoding: 'utf8' });
    return { status: 200, output: stdout.trim() };
  } catch (err) {
    return { status: 500, error: err.message.split('&#92;n')[0] };
  }
}

try {
  console.log('=== 1. Normal request (b301.txt) ===');
  console.log(JSON.stringify(getReportLineCountVulnerable('b301.txt')));

  console.log('&#92;n=== 2. Command injection with ; (reading secret file) ===');
  const payloadSemicolon = 'b301.txt; cat ../secrets/jwt-secret.txt';
  console.log(JSON.stringify(getReportLineCountVulnerable(payloadSemicolon)));

  console.log('&#92;n=== 3. Command injection with &amp;&amp; and $(...) subshell ===');
  const payloadSubshell = 'b301.txt &amp;&amp; echo PWNED_SHELL=$(uname -s)';
  console.log(JSON.stringify(getReportLineCountVulnerable(payloadSubshell)));
} finally {
  fs.rmSync(BASE, { recursive: true, force: true });
}</code></pre>

<div class="out">=== 1. Normal request (b301.txt) ===
[SHELL CMD]  wc -l b301.txt
{"status":200,"output":"3 b301.txt"}

=== 2. Command injection with ; (reading secret file) ===
[SHELL CMD]  wc -l b301.txt; cat ../secrets/jwt-secret.txt
{"status":200,"output":"3 b301.txt&#92;nJWT_SECRET=demo_only_not_a_real_key_9f8e7d"}

=== 3. Command injection with &amp;&amp; and $(...) subshell ===
[SHELL CMD]  wc -l b301.txt &amp;&amp; echo PWNED_SHELL=$(uname -s)
{"status":200,"output":"3 b301.txt&#92;nPWNED_SHELL=Darwin"}</div>

<p>Nhìn kỹ kết quả lượt 2 và lượt 3. Lập trình viên chưa bao giờ viết lệnh <code>cat</code> hay <code>uname</code>. Thế nhưng vì <code>execSync()</code> âm thầm gọi <code>/bin/sh -c</code> ở bên dưới, shell đã tách dấu <code>;</code>, <code>&amp;&amp;</code> và chạy lệnh con <code>$(uname -s)</code>, trả nguyên <code>JWT_SECRET</code> ngay trong JSON HTTP <code>200</code> bình thường và lộ luôn nhân hệ điều hành (<code>Darwin</code> trên macOS, <code>Linux</code> trên VPS Linux).</p>
<p><strong>Nếu chuyện này xảy ra trên VPS thật của bạn thì sao?</strong> Hãy nhớ tiến trình Node.js trong container Docker nhìn thấy gì: toàn bộ biến môi trường <code>process.env</code> (chứa <code>DATABASE_URL</code>, <code>REDIS_URL</code>, <code>JWT_SECRET</code>, khoá R2/AWS), toàn bộ mã nguồn, và đường mạng nội bộ nối tới PostgreSQL và Redis. Chỉ cần một request <code>b301.txt; env</code>, kẻ xấu lấy sạch mọi bí mật đang chạy; tệ hơn, nếu container Docker chạy bằng quyền <code>root</code> (lỗi rất hay gặp ở đồ án sinh viên), kẻ xấu có thể cài mã độc đào tiền ảo hoặc mở cửa hậu (backdoor) kiểm soát lâu dài.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng dùng <code>spawn(..., { shell: true })</code> hoặc regex xoá dấu <code>;</code> là đã an toàn.</strong> Hai lỗi này xuất hiện dày đặc trong đồ án lẫn PR của junior: (1) đổi từ <code>exec</code> sang <code>spawn</code> hay <code>execFile</code> nhưng lại bật <code>{ shell: true }</code> (rất hay chép từ Stack Overflow để sửa lỗi chạy lệnh trên Windows) — tuỳ chọn đó mở lại <code>/bin/sh</code> hoặc <code>cmd.exe</code> và kéo lỗ hổng Command Injection quay về nguyên vẹn. Vì sao lập trình viên Windows hay vướng chỗ này? Từ Node 18.20.2, 20.12.2 và 21.7.3 (<strong>CVE-2024-27980</strong>, "BatBadBut"), <code>spawn</code> và <code>execFile</code> trên Windows ném lỗi <code>EINVAL</code> với tệp <code>.bat</code> hoặc <code>.cmd</code> nếu không bật <code>shell: true</code> — người học Windows sẽ đụng đúng lỗi này khi gọi <code>ffmpeg</code> hoặc <code>npm</code>. Cách đúng là gọi thẳng tệp <code>.exe</code>, chứ tuyệt đối không bật <code>shell: true</code> với dữ liệu người dùng; (2) chặn theo danh sách đen (blacklist) bằng cách xoá <code>;</code> và <code>|</code> — kẻ tấn công chỉ việc đổi sang <code>&amp;&amp;</code>, <code>$(...)</code>, dấu huyền ngược hoặc ký tự xuống dòng <code>%0a</code>. Đừng bao giờ dựa vào danh sách đen cho shell.</p></div>

<h3>Vá tận gốc Command injection: bỏ shell, danh sách trắng và bẫy Argument Injection</h3>
<p>Phòng thủ Command Injection đi theo đúng 3 tầng ưu tiên — càng giữ ở tầng trên cùng càng an toàn:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 (Tốt nhất)</span><span class="lz-v"><strong>Không sinh tiến trình con (child process) ngay từ đầu.</strong> Đếm dòng? Dùng <code>fs.promises.readFile</code>. Nén tệp? Dùng <code>node:zlib</code>. Co ảnh? Dùng thư viện gốc như <code>sharp</code>. Không gọi tiến trình ngoài = triệt tiêu hoàn toàn bề mặt tấn công OS command injection.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 (Khi bắt buộc gọi CLI)</span><span class="lz-v"><strong>Dùng <code>execFile</code> hoặc <code>spawn</code> với <code>shell: false</code> (mặc định) và mảng tham số.</strong> Nhân hệ điều hành nhận trực tiếp mảng <code>argv[]</code> (danh sách đối số) qua lời gọi <code>execve</code> mà không mở <code>/bin/sh</code>, nên <code>;</code>, <code>&amp;&amp;</code>, <code>|</code>, <code>$(...)</code> mất hết quyền điều khiển. Trong route Express thật, luôn dùng bản bất đồng bộ <code>execFile</code> (kèm <code>util.promisify</code>) thay cho <code>execFileSync</code> để không làm treo vòng lặp sự kiện (event loop) của Node.js.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 (Luôn có)</span><span class="lz-v"><strong>Danh sách trắng (allowlist) chặt + chèn dấu <code>--</code> trước tham số người dùng.</strong> Dù không có shell, nếu chuỗi người dùng bắt đầu bằng dấu <code>-</code>, chương trình đích vẫn hiểu nhầm là cờ tuỳ chọn — đây là lỗ hổng <strong>Argument Injection (chèn đối số — CWE-88)</strong>. Hãy kiểm tra bằng <code>Map</code>/<code>Set</code> hoặc regex chặt, và đặt <code>'--'</code> để báo hiệu kết thúc danh sách cờ. Lưu ý rằng <code>--</code> chỉ hiệu quả với các chương trình theo chuẩn <code>getopt</code> như <code>wc</code> và <code>grep</code>; với <code>git</code>, <code>tar</code>, <code>find</code> hay <code>curl</code> thì phải dùng allowlist cấm giá trị bắt đầu bằng <code>-</code>, hoặc thêm tiền tố <code>./</code> cho đường dẫn cục bộ, hoặc dùng API thư viện thay vì gọi CLI.</span></div>
</div>

<p><em>Giải nhanh biểu thức chính quy (regex):</em> ở Demo 2 bên dưới, <code>/^[a-zA-Z0-9_-]+&#92;.txt$/</code> chỉ cho phép chuỗi tính từ đầu (<code>^</code>) đến cuối (<code>$</code>) gồm một hoặc nhiều (<code>+</code>) chữ cái, chữ số, gạch dưới hoặc gạch ngang, kết thúc bằng đúng đuôi <code>.txt</code> (<code>&#92;.</code> thoát dấu chấm để nó không mang nghĩa "ký tự bất kỳ"). Mọi khoảng trắng, <code>;</code>, <code>/</code>, <code>..</code> hay ký tự xuống dòng đều bị loại ngay lập tức.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 02-cmdi-va-va-bay.mjs rồi chạy: node 02-cmdi-va-va-bay.mjs</span>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-cmdi-fix-'));
const REPORTS_DIR = path.join(BASE, 'reports');
const SECRETS_DIR = path.join(BASE, 'secrets');
fs.mkdirSync(REPORTS_DIR, { recursive: true });
fs.mkdirSync(SECRETS_DIR, { recursive: true });

fs.writeFileSync(
  path.join(REPORTS_DIR, 'b301.txt'),
  '2026-11-01 B301 OK&#92;n2026-11-02 B301 OK&#92;n2026-11-03 B301 OK&#92;n'
);
fs.writeFileSync(
  path.join(SECRETS_DIR, 'jwt-secret.txt'),
  'JWT_SECRET=demo_only_not_a_real_key_9f8e7d&#92;n'
);

const SAFE_REPORT_NAME = /^[a-zA-Z0-9_-]+&#92;.txt$/;

<span class="tok-comment">// MINH HOẠ CƠ CHẾ: execFileSync bỏ qua /bin/sh nên dấu ';' chỉ là ký tự thường trong tên tệp</span>
function execFileRawDemo(reportName) {
  try {
    const stdout = execFileSync('wc', ['-l', '--', reportName], {
      cwd: REPORTS_DIR,
      encoding: 'utf8',
      shell: false,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    return { status: 200, output: stdout.trim() };
  } catch (err) {
    return { status: 404, stderr: String(err.stderr || err.message).trim() };
  }
}

<span class="tok-comment">// VÁ CHUẨN: Danh sách trắng + execFileSync (shell: false) + dấu kết thúc cờ '--'</span>
function getReportLineCountSafe(reportName) {
  if (typeof reportName !== 'string' || !SAFE_REPORT_NAME.test(reportName)) {
    return { status: 400, error: 'INVALID_REPORT_NAME' };
  }
  const stdout = execFileSync('wc', ['-l', '--', reportName], {
    cwd: REPORTS_DIR,
    encoding: 'utf8',
    shell: false,
  });
  return { status: 200, output: stdout.trim() };
}

<span class="tok-comment">// BẪY ARGUMENT INJECTION (CWE-88): không có shell nhưng thiếu '--' nên '-V' thành cờ CLI</span>
function searchReportArgInjectionTrap(pattern) {
  try {
    const stdout = execFileSync('grep', [pattern, 'b301.txt'], {
      cwd: REPORTS_DIR,
      encoding: 'utf8',
      shell: false,
    });
    return { status: 200, output: stdout.trim() };
  } catch {
    return { status: 404, error: 'NO_MATCH_OR_ERR' };
  }
}

<span class="tok-comment">// VÁ ARGUMENT INJECTION: thêm '-F', '--' + kiểm tra kiểu và độ dài đầu vào</span>
function searchReportSafe(pattern) {
  if (typeof pattern !== 'string' || pattern.length === 0 || pattern.length &gt; 40) {
    return { status: 400, error: 'INVALID_PATTERN' };
  }
  try {
    const stdout = execFileSync('grep', ['-F', '--', pattern, 'b301.txt'], {
      cwd: REPORTS_DIR,
      encoding: 'utf8',
      shell: false,
    });
    return { status: 200, output: stdout.trim() };
  } catch {
    return { status: 200, output: '' };
  }
}

<span class="tok-comment">// TỐT NHẤT: không gọi tiến trình con — dùng API có sẵn của Node.js</span>
function getReportLineCountPureJs(reportName) {
  if (typeof reportName !== 'string' || !SAFE_REPORT_NAME.test(reportName)) {
    return { status: 400, error: 'INVALID_REPORT_NAME' };
  }
  const content = fs.readFileSync(path.join(REPORTS_DIR, reportName), 'utf8');
  const lines = content.split('&#92;n').filter(Boolean).length;
  return { status: 200, file: reportName, lines };
}

try {
  console.log('=== 1. execFileSync skips shell: ";" is treated as a literal filename ===');
  console.log(JSON.stringify(execFileRawDemo('b301.txt; cat ../secrets/jwt-secret.txt')));

  console.log('&#92;n=== 2. Allowlist + execFileSync: valid passes, payloads get 400 ===');
  console.log(JSON.stringify(getReportLineCountSafe('b301.txt')));
  console.log(JSON.stringify(getReportLineCountSafe('b301.txt; cat ../secrets/jwt-secret.txt')));
  console.log(JSON.stringify(getReportLineCountSafe('b301.txt &amp;&amp; id')));

  console.log('&#92;n=== 3. Argument Injection trap: "-V" acts as a flag when "--" is missing ===');
  console.log(JSON.stringify(searchReportArgInjectionTrap('-V')));

  console.log('&#92;n=== 4. After adding "-F", "--": "-V" is treated as plain search text ===');
  console.log(JSON.stringify(searchReportSafe('-V')));
  console.log(JSON.stringify(searchReportSafe('2026-11-02')));

  console.log('&#92;n=== 5. Best option: pure Node.js (zero child processes) ===');
  console.log(JSON.stringify(getReportLineCountPureJs('b301.txt')));
} finally {
  fs.rmSync(BASE, { recursive: true, force: true });
}</code></pre>

<div class="out">=== 1. execFileSync skips shell: ";" is treated as a literal filename ===
{"status":404,"stderr":"wc: b301.txt; cat ../secrets/jwt-secret.txt: open: No such file or directory"}

=== 2. Allowlist + execFileSync: valid passes, payloads get 400 ===
{"status":200,"output":"3 b301.txt"}
{"status":400,"error":"INVALID_REPORT_NAME"}
{"status":400,"error":"INVALID_REPORT_NAME"}

=== 3. Argument Injection trap: "-V" acts as a flag when "--" is missing ===
{"status":200,"output":"grep (BSD grep, GNU compatible) 2.6.0-FreeBSD"}

=== 4. After adding "-F", "--": "-V" is treated as plain search text ===
{"status":200,"output":""}
{"status":200,"output":"2026-11-02 B301 OK"}

=== 5. Best option: pure Node.js (zero child processes) ===
{"status":200,"file":"b301.txt","lines":3}</div>

<p>Hãy đọc kỹ mục 1 và mục 3 trong output vừa chạy — đây là hai điểm phân biệt rất rõ giữa người mới học và kỹ sư nắm chắc bảo mật:</p>
<ul>
  <li><strong>Mục 1 chứng minh tận mắt vì sao <code>execFile</code> chặn được shell injection:</strong> <code>wc</code> đi tìm đúng một tệp duy nhất có cái tên kỳ quặc là <code>b301.txt; cat ../secrets/jwt-secret.txt</code> rồi báo <code>No such file or directory</code>. Lệnh <code>cat</code> hoàn toàn không chạy.</li>
  <li><strong>Mục 3 vạch trần bẫy Argument Injection (CWE-88):</strong> dù đã đặt <code>shell: false</code>, khi truyền <code>-V</code> vào <code>grep</code> mà không có <code>--</code>, <code>grep</code> tưởng đó là cờ xem phiên bản và in luôn thông tin bản dựng ra màn hình. Với <code>grep</code>, <code>-V</code> mới chỉ làm lộ phiên bản; nhưng với <code>git</code> (<code>--upload-pack=...</code>), <code>tar</code> (<code>--checkpoint-action=exec=...</code>), <code>curl</code> (<code>-o</code>) hay <code>find</code> (<code>-exec</code>), chỉ một cờ bị chèn vào là đủ ghi đè tệp hoặc chạy lệnh tuỳ ý! Thêm <code>'-F'</code> (tìm chuỗi cố định, không diễn giải regex) và <code>'--'</code> (chấm dứt mọi cờ tuỳ chọn) chặn được lỗi chèn cờ với các chương trình theo chuẩn <code>getopt</code> như <code>grep</code> và <code>wc</code>; còn với <code>git</code>, <code>tar</code>, <code>find</code>, <code>curl</code> thì bạn vẫn phải dùng allowlist cấm giá trị bắt đầu bằng <code>-</code>, hoặc thêm tiền tố <code>./</code>, hoặc dùng API thư viện thay vì gọi CLI.</li>
</ul>

<h3>Path traversal: đi ngược ra khỏi thư mục upload bằng ../../etc/passwd</h3>
<p>Bây giờ giả sử backend của bạn không hề gọi <code>child_process</code> — bạn chỉ làm một API tải tài liệu môn học từ thư mục <code>/app/uploads</code> qua <code>GET /api/files?name=syllabus.txt</code>. Hãy liên tưởng tới quầy gửi hành lý khách sạn: nhân viên cất vali khách trong Phòng kho A. Một vị khách đưa thẻ ghi <code>../../PhongQuanLy/chia-khoa-tong</code>. Nếu nhân viên cứ cầm thẻ đó đi ngược ra khỏi Phòng kho A hai dãy hành lang rồi mở đúng cánh cửa ghi trên thẻ, thì ranh giới phòng kho trở thành vô nghĩa.</p>
<p><strong>Path Traversal</strong> (còn gọi là <strong>Directory Traversal — đi ngược thư mục</strong>, mã chuẩn <strong>CWE-22</strong>) là đúng lỗi đó khi thao tác với tệp trên đĩa. Mọi hệ điều hành đều có ký hiệu đặc biệt <code>..</code> nghĩa là "thư mục cha" (<code>../</code> trên Linux/macOS, <code>..&#92;</code> trên Windows). Khi server truyền thẳng tham số từ người dùng vào <code>path.join(UPLOAD_ROOT, req.query.name)</code> rồi đọc tệp, kẻ tấn công chỉ cần gửi <code>../../../../etc/passwd</code> trên Linux/macOS (hoặc <code>..&#92;..&#92;Windows&#92;win.ini</code> trên Windows) để leo ra khỏi <code>UPLOAD_ROOT</code> và đọc mọi tệp mà tiến trình Node.js có quyền đọc.</p>
<p><em>Vì sao các bài hướng dẫn bảo mật cứ hay thử <code>/etc/passwd</code> đầu tiên?</em> Không phải vì mật khẩu nằm trong đó — trên Linux hiện đại, mã băm mật khẩu nằm ở <code>/etc/shadow</code> (chỉ <code>root</code> mới đọc được), còn <code>/etc/passwd</code> ai cũng đọc được và chỉ liệt kê danh sách tài khoản hệ thống. Kẻ tấn công gọi <code>/etc/passwd</code> để lấy một <strong>bằng chứng chắc chắn (proof-of-concept)</strong> rằng lỗ hổng đọc tệp tuỳ ý đang hoạt động; khi đã xác nhận xong, mục tiêu thật của họ là <code>../../.env</code>, <code>/proc/self/environ</code> (biến môi trường sống của tiến trình trên Linux!), cấu hình nginx hoặc khoá riêng <code>~/.ssh/id_rsa</code>.</p>
<p><strong>Nếu lỗ hổng nằm ở chỗ GHI tệp hoặc giải nén ZIP thay vì ĐỌC tệp thì sao?</strong> Khi đó lỗ hổng nâng cấp thẳng thành chiếm quyền máy chủ (RCE). Biến thể khét tiếng tên là <strong>Zip Slip</strong> xảy ra khi backend giải nén một tệp <code>.zip</code> hoặc <code>.tar</code> do người dùng tải lên, trong đó tên mục bên trong chứa <code>../../</code> — ghi đè lên mã nguồn ứng dụng, tác vụ cron hoặc <code>~/.ssh/authorized_keys</code> nằm ngoài thư mục giải nén!</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-3-lenh-a2.webp?v=2" alt="Minh hoạ so sánh nối đường dẫn không kiểm soát khiến yêu cầu đi ngược ra ngoài thư mục công khai sang thư mục bí mật và cơ chế chuẩn hoá đường dẫn kèm kiểm tra symlink giữ mọi truy cập nằm gọn trong ranh giới an toàn."></p>
<p><em>Hình trên:</em> bên trái, nối đường dẫn thô để <code>../</code> leo ra khỏi thư mục công khai sang thư mục bí mật. Bên phải, bộ chuẩn hoá giải cả đường đi ngược lẫn liên kết tượng trưng (symlink) trước khi chốt ranh giới cứng quanh thư mục gốc cho phép.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Client gửi chuỗi chứa ../</span><span class="lz-d">Kẻ tấn công gọi <code>GET /api/files?name=../secrets/db.env</code> thay vì <code>syllabus.txt</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">path.join tự gộp đoạn ..</span><span class="lz-d"><code>path.join('/app/uploads', '../secrets/db.env')</code> tự rút gọn thành <code>'/app/secrets/db.env'</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Không có bước kiểm tra ranh giới</span><span class="lz-d"><code>fs.readFileSync</code> không hề biết lập trình viên chỉ muốn cho đọc bên trong <code>/app/uploads</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Máy chủ gửi bí mật về trình duyệt</span><span class="lz-d">Phản hồi HTTP trả thẳng <code>DATABASE_URL</code> và thông tin đăng nhập CSDL ra ngoài.</span></div>
</div>

<h3>Thấy tận mắt Path traversal và hai kiểu "vá nửa vời" vỡ ngay trên máy bạn</h3>
<p>Demo 3 dưới đây chạy hoàn toàn bằng Node.js thuần (không cần lệnh ngoài nào) và đặt 4 cách viết cạnh nhau: bản lỗ hổng <code>path.join</code>, hai kiểu "vá nhầm" rất hay được chép trên mạng (xoá <code>../</code> một lượt và kiểm tra <code>startsWith(UPLOAD_ROOT)</code> thiếu dấu phân cách thư mục), và bản vá tận gốc có cả lớp chống <strong>symlink (symbolic link — liên kết tượng trưng)</strong> bằng <code>fs.realpathSync</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 03-path-traversal.mjs rồi chạy: node 03-path-traversal.mjs</span>
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const BASE = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-pt-'));
const UPLOAD_ROOT = path.join(BASE, 'uploads');
const SUB_DIR = path.join(UPLOAD_ROOT, '2026');
const SIBLING_SECRET_DIR = path.join(BASE, 'uploads-secret'); <span class="tok-comment">// trùng tiền tố "uploads"!</span>
const SECRETS_DIR = path.join(BASE, 'secrets');

fs.mkdirSync(SUB_DIR, { recursive: true });
fs.mkdirSync(SIBLING_SECRET_DIR, { recursive: true });
fs.mkdirSync(SECRETS_DIR, { recursive: true });

fs.writeFileSync(path.join(UPLOAD_ROOT, 'syllabus.txt'), 'LabFlow Syllabus 2026');
fs.writeFileSync(path.join(SUB_DIR, 'guide.txt'), 'Lab B301 Safety Guide');
fs.writeFileSync(path.join(SIBLING_SECRET_DIR, 'payroll.txt'), 'INTERNAL_PAYROLL=TOP_SECRET');
fs.writeFileSync(path.join(SECRETS_DIR, 'db.env'), 'DATABASE_URL=postgres://admin:demo_pw@localhost/labflow');
fs.symlinkSync(path.join(SECRETS_DIR, 'db.env'), path.join(UPLOAD_ROOT, 'shortcut.txt'));

<span class="tok-comment">// 1. LỖ HỔNG: path.join rút gọn '../' và đi thoát ra khỏi UPLOAD_ROOT</span>
function readVulnerable(fileParam) {
  const target = path.join(UPLOAD_ROOT, fileParam);
  return { status: 200, relPath: path.relative(BASE, target), content: fs.readFileSync(target, 'utf8') };
}

<span class="tok-comment">// 2. VÁ NHẦM #1: xoá '../' một lượt bị vượt dễ dàng bằng '....//'</span>
function readNaiveReplace(fileParam) {
  const cleaned = fileParam.replaceAll('../', '');
  const target = path.join(UPLOAD_ROOT, cleaned);
  return { status: 200, cleaned, content: fs.readFileSync(target, 'utf8') };
}

<span class="tok-comment">// 3. VÁ NHẦM #2: startsWith(UPLOAD_ROOT) thiếu path.sep bị vượt bởi thư mục 'uploads-secret'</span>
function readPrefixBug(fileParam) {
  const resolved = path.resolve(UPLOAD_ROOT, fileParam);
  if (!resolved.startsWith(UPLOAD_ROOT)) {
    return { status: 403, error: 'FORBIDDEN_PATH' };
  }
  return { status: 200, relPath: path.relative(BASE, resolved), content: fs.readFileSync(resolved, 'utf8') };
}

<span class="tok-comment">// 4. VÁ TẬN GỐC: chặn null byte + path.resolve + (REAL_ROOT + path.sep) + fs.realpathSync</span>
const REAL_ROOT = fs.realpathSync(UPLOAD_ROOT);

function readSafe(fileParam) {
  if (typeof fileParam !== 'string' || fileParam.length === 0 || fileParam.includes('&#92;0')) {
    return { status: 400, error: 'INVALID_FILENAME' };
  }

  const candidate = path.resolve(REAL_ROOT, fileParam);
  if (!candidate.startsWith(REAL_ROOT + path.sep)) {
    return { status: 403, error: 'PATH_TRAVERSAL_BLOCKED' };
  }

  if (!fs.existsSync(candidate)) {
    return { status: 404, error: 'NOT_FOUND' };
  }

  <span class="tok-comment">// Giải symlink thật trên đĩa rồi kiểm tra ranh giới thêm một lần nữa</span>
  const realTarget = fs.realpathSync(candidate);
  if (!realTarget.startsWith(REAL_ROOT + path.sep)) {
    return { status: 403, error: 'SYMLINK_ESCAPE_BLOCKED' };
  }

  return { status: 200, file: fileParam, content: fs.readFileSync(realTarget, 'utf8') };
}

try {
  console.log('=== 1. Vulnerable path.join: normal file vs. ../ traversal ===');
  console.log('Normal:   ', JSON.stringify(readVulnerable('syllabus.txt')));
  console.log('Attack:   ', JSON.stringify(readVulnerable('../secrets/db.env')));

  console.log('&#92;n=== 2. Half-fix #1: replaceAll("../", "") bypassed by "....//" ===');
  console.log('Bypass:   ', JSON.stringify(readNaiveReplace('....//secrets/db.env')));

  console.log('&#92;n=== 3. Half-fix #2: startsWith(UPLOAD_ROOT) missing path.sep ===');
  console.log('Blocked:  ', JSON.stringify(readPrefixBug('../secrets/db.env')));
  console.log('Bypassed: ', JSON.stringify(readPrefixBug('../uploads-secret/payroll.txt')));

  console.log('&#92;n=== 4. Root-cause fix: path.resolve + path.sep + realpathSync ===');
  console.log('Normal:   ', JSON.stringify(readSafe('syllabus.txt')));
  console.log('Subdir:   ', JSON.stringify(readSafe('2026/guide.txt')));
  console.log('DotDot:   ', JSON.stringify(readSafe('../secrets/db.env')));
  console.log('Double:   ', JSON.stringify(readSafe('....//secrets/db.env')));
  console.log('Sibling:  ', JSON.stringify(readSafe('../uploads-secret/payroll.txt')));
  console.log('NullByte: ', JSON.stringify(readSafe('syllabus.txt&#92;0.png')));
  console.log('Symlink:  ', JSON.stringify(readSafe('shortcut.txt')));
} finally {
  fs.rmSync(BASE, { recursive: true, force: true });
}</code></pre>

<div class="out">=== 1. Vulnerable path.join: normal file vs. ../ traversal ===
Normal:    {"status":200,"relPath":"uploads/syllabus.txt","content":"LabFlow Syllabus 2026"}
Attack:    {"status":200,"relPath":"secrets/db.env","content":"DATABASE_URL=postgres://admin:demo_pw@localhost/labflow"}

=== 2. Half-fix #1: replaceAll("../", "") bypassed by "....//" ===
Bypass:    {"status":200,"cleaned":"../secrets/db.env","content":"DATABASE_URL=postgres://admin:demo_pw@localhost/labflow"}

=== 3. Half-fix #2: startsWith(UPLOAD_ROOT) missing path.sep ===
Blocked:   {"status":403,"error":"FORBIDDEN_PATH"}
Bypassed:  {"status":200,"relPath":"uploads-secret/payroll.txt","content":"INTERNAL_PAYROLL=TOP_SECRET"}

=== 4. Root-cause fix: path.resolve + path.sep + realpathSync ===
Normal:    {"status":200,"file":"syllabus.txt","content":"LabFlow Syllabus 2026"}
Subdir:    {"status":200,"file":"2026/guide.txt","content":"Lab B301 Safety Guide"}
DotDot:    {"status":403,"error":"PATH_TRAVERSAL_BLOCKED"}
Double:    {"status":404,"error":"NOT_FOUND"}
Sibling:   {"status":403,"error":"PATH_TRAVERSAL_BLOCKED"}
NullByte:  {"status":400,"error":"INVALID_FILENAME"}
Symlink:   {"status":403,"error":"SYMLINK_ESCAPE_BLOCKED"}</div>

<p>Từng điểm yếu đã hiện ra rõ mồn một ngay trong output thật:</p>
<ul>
  <li><strong>Vá nhầm #1 (<code>replaceAll('../', '')</code>):</strong> khi kẻ xấu gửi <code>....//secrets/db.env</code>, xoá đoạn <code>../</code> ở giữa sẽ làm hai phần ngoài <code>..</code> và <code>/</code> sập lại thành đúng chuỗi <code>../secrets/db.env</code>! Tệ hơn, biến thể mã hoá URL như <code>%2e%2e%2f</code> hay mã hoá kép <code>%252e%252e%252f</code> dễ dàng lọt qua bộ lọc chuỗi khi reverse proxy (nginx) và ứng dụng giải mã ở hai tầng khác nhau.</li>
  <li><strong>Vá nhầm #2 (<code>startsWith(UPLOAD_ROOT)</code> thiếu <code>path.sep</code>):</strong> chuỗi <code>/tmp/.../uploads-secret/payroll.txt</code> thực sự bắt đầu bằng <code>/tmp/.../uploads</code>! Cộng thêm <code>+ path.sep</code> (dấu <code>/</code> trên Unix, <code>&#92;</code> trên Windows) mới đảm bảo đường dẫn nằm <em>bên trong</em> thư mục gốc chứ không phải thư mục anh em trùng tên đầu.</li>
  <li><strong>Thoát bằng symlink (<code>shortcut.txt</code>):</strong> <code>path.resolve</code> chỉ tính chuỗi đường dẫn trong RAM — nó không đụng xuống ổ đĩa. Chỉ <code>fs.realpathSync</code> (hoặc bản bất đồng bộ <code>fs.promises.realpath</code>) mới lần theo symlink của hệ điều hành tới tệp thật để chặn <code>shortcut.txt</code> đang trỏ ra <code>../secrets/db.env</code>. Cần nhớ thêm hai lưu ý khi dùng lớp kiểm tra này: (1) giữa lúc <code>realpathSync</code> kiểm tra và lúc <code>readFile</code> đọc tệp có một khoảng hở <strong>TOCTOU</strong> (kiểm tra xong, đọc sau) — cách giảm rủi ro là mở tệp bằng <code>fs.open</code> rồi đọc qua descriptor, hoặc chạy container với quyền tối thiểu; (2) trên macOS và Windows, hệ tệp không phân biệt chữ hoa/thường, nên phép <code>startsWith</code> thuần chuỗi có thể sai khi chữ hoa/thường bị lệch giữa <code>REAL_ROOT</code> và đường dẫn đầu vào.</li>
  <li><strong>Thiết kế mạnh hơn nữa — Tham chiếu gián tiếp (Indirect Reference / Danh sách trắng UUID):</strong> nếu API không thực sự cần người dùng chọn đường dẫn thư mục con, <strong>đừng bao giờ lấy tên tệp từ client đem đọc đĩa</strong>. Hãy lưu mỗi tệp tải lên bằng mã UUID do server tự sinh (ví dụ bảng PostgreSQL <code>files(id, owner_id, storage_key, display_name)</code> kết hợp Cloudflare R2 — xem khoá <a href="/courses/object-storage">Object Storage</a> và <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>). Client chỉ gửi <code>id</code>, server kiểm tra quyền sở hữu (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>) rồi mở đúng <code>storage_key</code> tin cậy.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>res.sendFile(path.join(root, req.query.file))</code> trong Express và đường dẫn tuyệt đối trong <code>path.resolve</code>.</strong> Trong Node.js, <code>path.resolve('/app/uploads', '/etc/passwd')</code> vứt bỏ luôn tham số đầu tiên và trả về <code>'/etc/passwd'</code> (rất may phép kiểm <code>candidate.startsWith(REAL_ROOT + path.sep)</code> của ta chặn được ngay!). Còn trong Express, viết <code>res.sendFile(path.join(UPLOAD_ROOT, name))</code> sẽ <strong>không hề có</strong> cơ chế chống path traversal; phải truyền tuỳ chọn <code>root</code> — <code>res.sendFile(name, { root: UPLOAD_ROOT, dotfiles: 'deny' })</code> — để Express tự chặn đi ngược thư mục ở bên trong.</p></div>

<h3>Bên Spring Boot / Java: ProcessBuilder và java.nio.file.Path</h3>
<p>Nếu bạn làm dự án Java / Spring Boot song song với Node.js (xem khoá <a href="/courses/spring-boot">Spring Boot</a>), cả hai lỗ hổng đều tuân theo đúng quy tắc hệt như trên — kèm hai đặc điểm riêng của Java rất đáng nhớ. <em>(Đoạn mã dưới đây chỉ minh hoạ, không chạy trực tiếp trong bài; cùng hành vi với Demo 1–3 ở trên.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Mã minh hoạ bên Spring Boot / Java (không chạy trong bài; cùng hành vi với Demo 1-3 ở trên)</span>
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.regex.Pattern;

public class SafeOsBoundaryService {
  private static final Pattern SAFE_REPORT = Pattern.compile("^[a-zA-Z0-9_-]+&#92;&#92;.txt$");
  private final Path uploadRoot = Path.of("/var/lib/labflow/uploads").toAbsolutePath().normalize();

  <span class="tok-comment">// NGUY HIỂM (Command Injection): gọi sh -c kèm chuỗi nối từ người dùng</span>
  <span class="tok-comment">// new ProcessBuilder("sh", "-c", "wc -l " + reportName).start();</span>
  <span class="tok-comment">// Cũng TRÁNH Runtime.getRuntime().exec("wc -l " + reportName) dạng 1 chuỗi:</span>
  <span class="tok-comment">// dạng này KHÔNG mở shell (nên ';' và '&amp;&amp;' vô tác dụng), mà chỉ tách chuỗi theo khoảng trắng —</span>
  <span class="tok-comment">// khoảng trắng và '-flag' vẫn chèn được đối số (Argument Injection — CWE-88); bị deprecated từ Java 18 vì tách chuỗi mơ hồ, không phải vì shell.</span>

  <span class="tok-comment">// AN TOÀN (Command Injection): allowlist + ProcessBuilder(List) KHÔNG shell + "--"</span>
  public String countLinesSafe(String reportName) throws IOException, InterruptedException {
    if (reportName == null || !SAFE_REPORT.matcher(reportName).matches()) {
      throw new IllegalArgumentException("INVALID_REPORT_NAME");
    }
    ProcessBuilder pb = new ProcessBuilder(List.of("wc", "-l", "--", reportName));
    pb.directory(uploadRoot.toFile());
    Process proc = pb.start();
    String output = new String(proc.getInputStream().readAllBytes());
    if (proc.waitFor() != 0) {
      throw new IOException("wc exited with error");
    }
    return output.trim();
  }

  <span class="tok-comment">// AN TOÀN (Path Traversal): normalize + Path.startsWith (so theo tầng thư mục) + toRealPath (chống symlink)</span>
  public String readUploadSafe(String userFile) throws IOException {
    if (userFile == null || userFile.isEmpty() || userFile.indexOf('&#92;0') &gt;= 0) {
      throw new IllegalArgumentException("INVALID_FILENAME");
    }
    Path realRoot = uploadRoot.toRealPath();
    Path candidate = realRoot.resolve(userFile).normalize();
    <span class="tok-comment">// Khác với String.startsWith, java.nio.file.Path.startsWith so nguyên từng đoạn đường dẫn!</span>
    if (!candidate.startsWith(realRoot) || candidate.equals(realRoot)) {
      throw new SecurityException("PATH_TRAVERSAL_BLOCKED");
    }
    Path realTarget = candidate.toRealPath();
    if (!realTarget.startsWith(realRoot)) {
      throw new SecurityException("SYMLINK_ESCAPE_BLOCKED");
    }
    return Files.readString(realTarget);
  }
}</code></pre>

<p><em>Lưu ý nhanh về API Java:</em> <code>Path.normalize()</code> chỉ rút gọn <code>.</code> và <code>..</code> trên chuỗi trong bộ nhớ, còn <code>Path.toRealPath()</code> đọc thẳng hệ thống tệp để xác nhận tệp tồn tại và giải toàn bộ symlink (tương đương <code>fs.realpathSync</code> bên Node.js). Java có một điểm cộng tiện lợi: <code>Path.of("/app/uploads-secret").startsWith(Path.of("/app/uploads"))</code> trả về <code>false</code> vì <code>Path.startsWith(Path)</code> so sánh từng phân đoạn thư mục thay vì so ký tự thô — tuy vậy bạn vẫn bắt buộc gọi <code>toRealPath()</code> để chặn symlink và kiểm tra <code>candidate.equals(realRoot)</code> để không cho client trỏ vào chính thư mục gốc.</p>

<h3>Góc kẻ xấu: cách dò lỗ hổng, sự cố thật và bài học từ dự án sinh viên</h3>

<h4>Cách kiểm thử và dò tìm lỗ hổng trong phòng lab</h4>
<ul>
  <li><strong>Command injection (có phản hồi &amp; dạng mù):</strong> trên app thử cục bộ, người kiểm thử thử chèn <code>; id</code>, <code>&amp;&amp; whoami</code>, <code>| uname -a</code> vào các ô gọi công cụ CLI (tạo PDF, ping chẩn đoán, xử lý video). Nếu API chỉ trả về <code>{ "ok": true }</code> mà không in kết quả lệnh thì sao? Đó là <strong>Blind OS Command Injection (chèn lệnh hệ điều hành mù)</strong>: người kiểm thử phát hiện bằng cách đo <em>độ trễ thời gian</em> (<code>&amp;&amp; sleep 5</code> hoặc <code>&amp;&amp; ping -c 5 127.0.0.1</code> — thấy phản hồi chậm thêm đúng ~5 giây), chuyển hướng đầu ra vào thư mục công khai, hoặc kích hoạt truy vấn DNS ra ngoài (Out-of-Band) bằng Burp Collaborator / OWASP ZAP.</li>
  <li><strong>Path traversal:</strong> người kiểm thử thử các biến thể <code>../</code>, <code>..&#92;</code>, <code>....//</code>, mã hoá URL <code>%2e%2e%2f</code>, mã hoá kép <code>%252e%252e%252f</code>, đường dẫn tuyệt đối (<code>/etc/passwd</code>) và ký tự null (<code>%00</code>) vào tham số tên tệp, template hoặc xuất báo cáo, rồi quan sát nội dung trả về hoặc mã lỗi thay đổi.</li>
</ul>

<h4>Hai sự cố thật nổi tiếng ngoài đời</h4>
<ul>
  <li><strong>Apache HTTP Server 2.4.49 &amp; 2.4.50 (tháng 10/2021 — CVE-2021-41773 &amp; CVE-2021-42013):</strong> một lỗi trong hàm chuẩn hoá đường dẫn của Apache không chặn được dấu chấm đã mã hoá phần trăm (<code>.%2e/</code>), cho phép kẻ tấn công đi ngược ra khỏi thư mục web gốc để đọc tệp tuỳ ý — và nếu bật <code>mod_cgi</code> trên thư mục chạm tới được, chạy thẳng lệnh hệ điều hành từ xa (RCE). Ngay cả bản vá đầu tiên ở bản 2.4.50 cũng bị vượt qua bằng mã hoá kép (<code>%%32%65</code>, mang mã <code>CVE-2021-42013</code>), buộc nhóm phát triển tung bản vá khẩn 2.4.51 chỉ vài ngày sau đó. <em>Cách phòng:</em> không tự chế bộ lọc chuỗi cho đường dẫn, luôn kiểm thử các ca mã hoá, và cập nhật máy chủ web / proxy kịp thời.</li>
  <li><strong>ImageTragick (2016 — CVE-2016-3714):</strong> ImageMagick — công cụ dòng lệnh xử lý ảnh được rất nhiều web backend gọi để cắt ảnh đại diện người dùng tải lên — đã đưa chuỗi chưa kiểm soát nằm bên trong tệp ảnh (định dạng MVG/SVG) thẳng vào câu lệnh shell thông qua cơ chế delegate của nó. Chỉ cần tải lên một bức ảnh chế sẵn là kích hoạt trọn vẹn OS Command Injection dù code backend nhìn qua rất bình thường. <em>Cách phòng:</em> gọi công cụ CLI bên ngoài trên tệp người dùng luôn kế thừa toàn bộ rủi ro shell của công cụ đó; hãy ưu tiên thư viện xử lý gốc an toàn (hoặc chạy trong container cô lập tối thiểu) và cập nhật công cụ media thường xuyên (xem <a href="/courses/media-processing">Media Processing</a> và <a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>).</li>
</ul>

<div class="note-ct"><strong>Bài học từ một dự án sinh viên thật đang chạy production (ghi nhận 14/11/2026):</strong> khi rà soát luồng tải tệp lên kho lưu trữ đối tượng R2 trong phòng lab (chưa ghi nhận bị khai thác ngoài thực tế), đội phát triển gặp một sự cố đáng nhớ — nói thẳng, <strong>đây là lỗi kiểm quyền sở hữu (IDOR, <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>), cùng gốc "tin chuỗi từ client"</strong>. Endpoint <code>/files/upload/presign-r2/complete</code> nhận thẳng chuỗi <code>key</code> từ client và chỉ kiểm tra một regex lỏng (<code>^video/...</code>) mà không đối chiếu xem <code>key</code> đó có thuộc tiền tố thư mục của chính người gọi hay không. Vì hệ thống có một tác vụ dọn dẹp định kỳ (cron) xoá tệp quá hạn theo đúng <code>key</code> trong hàng chờ, một người dùng có thể gửi <code>key</code> của người khác và khiến cron xoá nhầm tệp của nạn nhân. Bản vá đã buộc kiểm tra quyền sở hữu (<code>keyBelongsToUser</code>, trả <code>403 KEY_NOT_OWNED</code>) ở endpoint và kiểm tra lại cả trong cron. <strong>Điểm khác với Path Traversal:</strong> ở đây không hề có <code>../</code> đi ngược thư mục ổ đĩa, nhưng một <code>key</code> tuỳ ý do client gửi (<code>video/other-user/...</code>) vẫn vượt ranh giới cách ly giữa người dùng — nên cả đường dẫn ổ đĩa lẫn khoá lưu trữ đám mây đều tuân chung một nguyên tắc: tuyệt đối không tin chuỗi từ client, luôn ép ranh giới gốc và kiểm tra chủ sở hữu phía máy chủ.</div>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bài 1.1 &amp; 1.2 — Injection vào CSDL</div><div class="lz-nsub">Dữ liệu lạ viết lại truy vấn SQL hoặc NoSQL khi bị trộn chung với cú pháp truy vấn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bài 1.3 (bài này) — Ranh giới shell &amp; ổ đĩa hệ điều hành</div><div class="lz-nsub">Dữ liệu lạ thoát ra <code>/bin/sh</code> hoặc thư mục cha qua <code>child_process</code> và <code>../</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bài 1.4 — Phòng thủ nhiều lớp cho dữ liệu vào</div><div class="lz-nsub">Kết hợp kiểm hợp lệ chặt, mã hoá theo ngữ cảnh và tài khoản OS/CSDL quyền tối thiểu (<a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">xem Bài 1.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bài 3.1 &amp; 6.2 — Phân quyền chủ sở hữu &amp; tải tệp an toàn</div><div class="lz-nsub">Chặn IDOR/BOLA theo khoá tệp (<a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a>) và lưu tệp tải lên bằng UUID trên R2/S3 (<a href="/courses/web-security/learn?lessonSlug=sec-6-2-upload">Bài 6.2</a>).</div></div></div>
</div>

<h3>Viết test hồi quy tự động để lỗ hổng không quay lại</h3>
<p>Vá một lần rồi để đó chưa đủ — hai tuần trước ngày bảo vệ đồ án, một bạn trong nhóm có thể sửa lại hàm tiện ích về <code>exec()</code> hoặc xoá <code>+ path.sep</code> vì tưởng thừa. Hãy khoá chặt cả hai lớp phòng thủ bằng trình chạy test có sẵn của Node.js (<code>node --test</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 04-test-hoi-quy.mjs rồi chạy: node --test 04-test-hoi-quy.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ALLOWED_REPORT_IDS = new Map([
  ['b301', 'b301.txt'],
  ['b302', 'b302.txt'],
]);

function setupSandbox() {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-test-'));
  const uploads = path.join(base, 'uploads');
  const uploadsSecret = path.join(base, 'uploads-secret');
  const secrets = path.join(base, 'secrets');
  fs.mkdirSync(uploads, { recursive: true });
  fs.mkdirSync(uploadsSecret, { recursive: true });
  fs.mkdirSync(secrets, { recursive: true });
  fs.writeFileSync(path.join(uploads, 'b301.txt'), 'line 1&#92;nline 2&#92;n');
  fs.writeFileSync(path.join(uploads, 'b302.txt'), 'line 1&#92;n');
  fs.writeFileSync(path.join(uploadsSecret, 'payroll.txt'), 'SECRET_PAYROLL');
  fs.writeFileSync(path.join(secrets, 'db.env'), 'SECRET_DB');
  fs.symlinkSync(path.join(secrets, 'db.env'), path.join(uploads, 'evil-link.txt'));
  return { base, uploads };
}

function countReportLinesSafe(uploadsDir, reportId) {
  const fileName = ALLOWED_REPORT_IDS.get(reportId);
  if (!fileName) {
    throw new Error('INVALID_REPORT_ID');
  }
  const out = execFileSync('wc', ['-l', '--', fileName], {
    cwd: uploadsDir,
    encoding: 'utf8',
    shell: false,
  });
  return Number.parseInt(out.trim().split(/&#92;s+/)[0], 10);
}

function resolveSafeUpload(uploadsDir, requestedName) {
  if (typeof requestedName !== 'string' || requestedName.includes('&#92;0')) {
    throw new Error('INVALID_FILENAME');
  }
  const realRoot = fs.realpathSync(uploadsDir);
  const candidate = path.resolve(realRoot, requestedName);
  if (!candidate.startsWith(realRoot + path.sep)) {
    throw new Error('PATH_TRAVERSAL_BLOCKED');
  }
  const realTarget = fs.realpathSync(candidate);
  if (!realTarget.startsWith(realRoot + path.sep)) {
    throw new Error('SYMLINK_ESCAPE_BLOCKED');
  }
  return realTarget;
}

test('countReportLinesSafe allows reportId in allowlist', () =&gt; {
  const { base, uploads } = setupSandbox();
  try {
    assert.equal(countReportLinesSafe(uploads, 'b301'), 2);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('countReportLinesSafe blocks command injection, argument injection, and prototype keys', () =&gt; {
  const { base, uploads } = setupSandbox();
  try {
    for (const bad of ['b301; id', 'b301 &amp;&amp; whoami', '$(id)', '-l', '__proto__', 'toString']) {
      assert.throws(() =&gt; countReportLinesSafe(uploads, bad), /INVALID_REPORT_ID/);
    }
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('resolveSafeUpload blocks ../ traversal, sibling prefix bypass, and null bytes', () =&gt; {
  const { base, uploads } = setupSandbox();
  try {
    assert.throws(() =&gt; resolveSafeUpload(uploads, '../secrets/db.env'), /PATH_TRAVERSAL_BLOCKED/);
    assert.throws(() =&gt; resolveSafeUpload(uploads, '../uploads-secret/payroll.txt'), /PATH_TRAVERSAL_BLOCKED/);
    assert.throws(() =&gt; resolveSafeUpload(uploads, 'b301.txt&#92;0.png'), /INVALID_FILENAME/);
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

test('resolveSafeUpload blocks symlink escape while allowing valid uploads', () =&gt; {
  const { base, uploads } = setupSandbox();
  try {
    assert.throws(() =&gt; resolveSafeUpload(uploads, 'evil-link.txt'), /SYMLINK_ESCAPE_BLOCKED/);
    const okPath = resolveSafeUpload(uploads, 'b301.txt');
    assert.equal(fs.readFileSync(okPath, 'utf8'), 'line 1&#92;nline 2&#92;n');
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});</code></pre>

<div class="out">✔ countReportLinesSafe allows reportId in allowlist (8.095458ms)
✔ countReportLinesSafe blocks command injection, argument injection, and prototype keys (2.061625ms)
✔ resolveSafeUpload blocks ../ traversal, sibling prefix bypass, and null bytes (2.2725ms)
✔ resolveSafeUpload blocks symlink escape while allowing valid uploads (2.339417ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 75.684416</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Luật cứng khi review PR &amp; quét mã tĩnh (SAST):</strong> senior duyệt code và các công cụ quét tự động trong CI (Semgrep / CodeQL — học ở <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>) lập tức gắn cờ đỏ bất kỳ chỗ nào gọi <code>child_process.exec</code>, <code>execSync</code>, <code>shell: true</code>, <code>Runtime.getRuntime().exec</code>, hay truyền <code>req.params</code>/<code>req.query</code>/<code>req.body</code> vào <code>fs.readFile</code> và <code>path.join</code>.</li>
  <li><strong>Lưu tệp bằng UUID trên kho lưu trữ đối tượng (Object Storage):</strong> hệ thống production hầu như không dùng tên tệp do người dùng đặt để lưu trực tiếp trên đĩa cục bộ. Tệp được đẩy lên Cloudflare R2 / AWS S3 với mã UUID do máy chủ sinh, còn tên gốc của người dùng chỉ nằm trong cột metadata của PostgreSQL (dùng khi tạo header <code>Content-Disposition</code> lúc tải xuống).</li>
  <li><strong>Siết chặt tiến trình con khi bắt buộc gọi CLI:</strong> khi cần chạy <code>ffmpeg</code> hay công cụ xuất PDF, đội kỹ thuật dùng bản bất đồng bộ <code>execFile</code>/<code>spawn</code> với <code>shell: false</code>, đặt rõ <code>timeout</code> và <code>maxBuffer</code> (chống treo máy chủ), và truyền một đối tượng <code>env</code> tối giản thay vì truyền nguyên <code>process.env</code> (để công cụ bên ngoài dù có lỗi cũng không đọc được <code>DATABASE_URL</code> hay <code>JWT_SECRET</code>).</li>
  <li><strong>Container không chạy quyền root &amp; ảnh OS tối giản:</strong> ảnh Docker luôn chuyển sang người dùng thường (<code>USER node</code>), gắn hệ thống tệp gốc ở chế độ chỉ đọc (read-only) khi có thể, và lược bỏ các công cụ không cần thiết như <code>curl</code>/<code>nc</code> khỏi container production (xem thêm khoá <a href="/courses/docker">Docker</a> và <a href="/courses/linux-bash">Linux &amp; Bash</a>).</li>
  <li><strong>Không trả <code>stderr</code> thô hay đường dẫn tuyệt đối ra client:</strong> luôn ghi lỗi chi tiết vào log phía máy chủ và chỉ trả mã lỗi chung như <code>400</code>/<code>403</code>/<code>404</code> về trình duyệt (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>).</li>
</ul>

<h4>Cách vá tận gốc vs. những cách "vá nhầm" chưa đủ (rất hay hỏi khi phỏng vấn)</h4>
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
      <td><strong>Dùng API gốc của Node/Java</strong> (không sinh tiến trình con)</td>
      <td><strong>Tốt nhất</strong></td>
      <td>Xoá bỏ hoàn toàn bề mặt tấn công command injection lẫn argument injection.</td>
    </tr>
    <tr>
      <td><strong><code>execFile</code> / <code>spawn</code> (<code>shell: false</code>) + allowlist + <code>--</code></strong></td>
      <td><strong>Vá tận gốc</strong></td>
      <td>Bỏ qua <code>/bin/sh</code> bằng mảng <code>argv[]</code> tường minh, chặn giá trị ngoài danh sách trắng (cấm đầu <code>-</code>) và chặn chèn cờ. Lưu ý <code>--</code> chỉ hiệu quả với chương trình theo chuẩn <code>getopt</code> (<code>wc</code>, <code>grep</code>); với <code>git</code>, <code>tar</code>, <code>find</code>, <code>curl</code> phải dùng allowlist cấm giá trị bắt đầu bằng <code>-</code>, thêm tiền tố <code>./</code> hoặc gọi API thư viện.</td>
    </tr>
    <tr>
      <td><strong><code>spawn(..., { shell: true })</code> hoặc lọc bỏ <code>;</code>, <code>|</code></strong></td>
      <td><strong>Nguy hiểm / Chưa đủ</strong></td>
      <td><code>shell: true</code> bật lại trình thông dịch shell; danh sách đen bỏ sót <code>&amp;&amp;</code>, <code>$(...)</code>, dấu huyền ngược và ký tự xuống dòng (<code>%0a</code>).</td>
    </tr>
    <tr>
      <td><strong>Ánh xạ UUID trong CSDL + kiểm chủ sở hữu</strong></td>
      <td><strong>Tốt nhất (đọc/tải tệp)</strong></td>
      <td>Client không bao giờ chạm được vào đường dẫn đĩa; triệt tiêu hoàn toàn path traversal lẫn bẫy symlink.</td>
    </tr>
    <tr>
      <td><strong><code>path.resolve</code> + <code>startsWith(root + path.sep)</code> + <code>realpathSync</code></strong></td>
      <td><strong>Vá tận gốc (khi cần đường dẫn)</strong></td>
      <td>Rút gọn <code>..</code>, chặn vượt tiền tố thư mục anh em (<code>uploads-secret</code>), chặn đường dẫn tuyệt đối (<code>/etc/passwd</code>) và chặn symlink thoát ranh giới.</td>
    </tr>
    <tr>
      <td><strong><code>replace('../', '')</code> hoặc <code>startsWith(root)</code> thiếu <code>path.sep</code></strong></td>
      <td><strong>Chưa đủ</strong></td>
      <td>Bị vượt dễ dàng bằng chuỗi lồng (<code>....//</code>), mã hoá URL (<code>%2e%2e%2f</code>), thư mục anh em trùng tiền tố và symlink.</td>
    </tr>
  </tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"<code>child_process.exec</code> khác gì <code>child_process.execFile</code> trong Node.js — và chỉ đổi sang <code>execFile</code> đã chắc chắn an toàn 100% chưa?"</strong><br>
  <em>Cách trả lời ngắn:</em> <code>exec</code> đẩy một chuỗi lệnh qua shell của hệ điều hành (<code>/bin/sh</code> hoặc <code>cmd.exe</code>), nên các ký tự như <code>;</code>, <code>&amp;&amp;</code>, <code>$(...)</code> chạy thêm lệnh lạ. <code>execFile</code> (với mặc định <code>shell: false</code>) gọi thẳng tệp thực thi kèm mảng <code>argv[]</code> mà không mở shell. Tuy nhiên chỉ dùng <code>execFile</code> vẫn <em>chưa</em> chắc an toàn 100% nếu bạn bật <code>{ shell: true }</code>, gọi thẳng shell (<code>execFile('sh', ['-c', ...])</code>), hoặc quên chống <strong>Argument Injection (CWE-88)</strong> khi dữ liệu bắt đầu bằng <code>-</code> chèn cờ nguy hiểm — vì vậy vẫn cần danh sách trắng (cấm đầu <code>-</code>) và dấu <code>--</code> với chương trình theo chuẩn <code>getopt</code> như <code>wc</code>/<code>grep</code> (hoặc tiền tố <code>./</code> / API thư viện với <code>git</code>, <code>tar</code>, <code>find</code>, <code>curl</code>).</li>
  <li><strong>"Vì sao viết <code>path.resolve(baseDir, file).startsWith(baseDir)</code> vẫn dính path traversal, và còn cách nào khác vượt qua nó nữa?"</strong><br>
  <em>Cách trả lời ngắn:</em> Thiếu <code>+ path.sep</code> (<code>baseDir + path.sep</code>) sẽ để lọt thư mục anh em trùng tiền tố chuỗi — ví dụ <code>/app/uploads-secret/payroll.txt</code> vẫn khớp đầu với <code>/app/uploads</code>! Ngoài ra, <code>path.resolve</code> chỉ xử lý chuỗi trong bộ nhớ chứ không theo dấu symlink trên ổ đĩa, nên nếu bên trong <code>uploads</code> có symlink trỏ ra ngoài, bắt buộc phải gọi <code>fs.realpathSync</code> (hoặc <code>fs.promises.realpath</code>) rồi kiểm tra tiền tố thêm một lần nữa.</li>
  <li><strong>"Blind OS Command Injection hoạt động thế nào khi API không hề trả stdout về trình duyệt, và phòng chống ra sao?"</strong><br>
  <em>Cách trả lời ngắn:</em> Dù API chỉ trả về một thông báo cố định, kẻ tấn công vẫn xác nhận chạy lệnh thành công bằng cách đo độ trễ thời gian (chèn <code>&amp;&amp; sleep 5</code>), ghi đầu ra lệnh vào một tệp nằm trong thư mục tĩnh công khai, hoặc kích hoạt truy vấn DNS/HTTP ra máy chủ của họ (Out-of-Band). Ẩn <code>stdout</code> không phải là vá — cách vá vẫn là bỏ gọi shell, dùng <code>execFile</code>/<code>spawn</code> với <code>shell: false</code>, kiểm danh sách trắng và chạy container quyền tối thiểu.</li>
  <li><strong>"Zip Slip là gì, và giải nén tệp <code>.zip</code> người dùng tải lên thế nào cho an toàn trên Node.js hoặc Java?"</strong><br>
  <em>Cách trả lời ngắn:</em> Zip Slip là lỗ hổng path traversal khi giải nén: tệp nén chứa mục có tên kiểu <code>../../app/server.js</code> làm trình giải nén ghi đè ra ngoài thư mục đích và có thể dẫn tới chạy mã từ xa (RCE). Để giải nén an toàn, phải chuẩn hoá đường dẫn đích của <em>từng mục</em> (<code>path.resolve(realDest, entry.name)</code>), từ chối mọi mục nằm ngoài <code>realDest + path.sep</code>, từ chối symlink bên trong tệp nén, đồng thời đặt giới hạn số lượng tệp và tổng dung lượng giải nén để chống zip bomb (xem thêm <a href="/courses/web-security/learn?lessonSlug=sec-9-3-ung-pho">Bài 9.3</a> về quy trình ứng phó nếu máy chủ từng bị xâm nhập).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Tạo thư mục <code>cmd-path-lab</code> trên máy bạn, chép <code>01-cmdi-lo-hong.mjs</code> rồi chạy <code>node 01-cmdi-lo-hong.mjs</code> (trên Windows, chạy trong WSL hoặc Git Bash). Tự thêm lời gọi thứ 4 truyền <code>'b301.txt | echo PIPED_OK'</code> vào <code>getReportLineCountVulnerable</code> và quan sát cách ký tự ống dẫn <code>|</code> kích hoạt lệnh <code>echo</code>.</li>
  <li>Chép và chạy <code>02-cmdi-va-va-bay.mjs</code> cùng <code>03-path-traversal.mjs</code>. Quan sát <code>execFileSync</code> coi dấu <code>;</code> như ký tự thường trong tên tệp, quan sát <code>grep</code> lộ phiên bản khi nhận <code>-V</code> lúc thiếu <code>--</code>, và quan sát <code>readPrefixBug</code> làm lộ tệp <code>uploads-secret/payroll.txt</code>.</li>
  <li>Chép <code>04-test-hoi-quy.mjs</code> rồi chạy <code>node --test 04-test-hoi-quy.mjs</code> để thấy 4 test mẫu chạy xanh. Sau đó thêm một mục mới <code>['c105', 'c105.txt']</code> vào <code>ALLOWED_REPORT_IDS</code> và tạo thêm tệp <code>c105.txt</code> (gồm 3 dòng) bên trong hàm <code>setupSandbox()</code>.</li>
  <li>Vẫn trong <code>04-test-hoi-quy.mjs</code>, viết thêm ca <code>test(...)</code> thứ 5 kiểm tra <code>resolveSafeUpload(uploads, '/etc/passwd')</code> ném lỗi <code>/PATH_TRAVERSAL_BLOCKED/</code> và <code>countReportLinesSafe(uploads, 'c105')</code> trả về đúng <code>3</code>, rồi chạy lại <code>node --test 04-test-hoi-quy.mjs</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> lệnh <code>node --test 04-test-hoi-quy.mjs</code> in ra <code>tests 5</code>, <code>pass 5</code>, <code>fail 0</code>, và đường dẫn tuyệt đối như <code>/etc/passwd</code> bị chặn sạch bằng lỗi <code>PATH_TRAVERSAL_BLOCKED</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">OS Command Injection (chèn lệnh hệ điều hành, CWE-78)</span><span class="v">Lỗ hổng xảy ra khi dữ liệu chưa tin cậy làm thay đổi lệnh chạy qua shell hệ điều hành, cho phép kẻ xấu thực thi lệnh hệ thống tuỳ ý.</span></div>
  <div class="kv"><span class="k">Shell metacharacters (ký tự siêu điều khiển của shell)</span><span class="v">Các dấu câu được <code>/bin/sh</code> hoặc <code>cmd.exe</code> diễn giải để nối, dẫn ống hoặc lồng lệnh như <code>;</code>, <code>&amp;&amp;</code>, <code>|</code>, <code>$(...)</code>, <code>&#92;n</code>.</span></div>
  <div class="kv"><span class="k">Argument Injection (chèn đối số, CWE-88)</span><span class="v">Kỹ thuật chèn cờ dòng lệnh ngoài ý muốn (như <code>-V</code>, <code>--exec</code>) vào chương trình đích dù không dùng shell; phòng bằng allowlist cấm đầu <code>-</code>, dấu <code>--</code> (với công cụ chuẩn <code>getopt</code>), tiền tố <code>./</code> hoặc API thư viện.</span></div>
  <div class="kv"><span class="k">Blind Command Injection (chèn lệnh mù)</span><span class="v">Chèn lệnh khi máy chủ không in <code>stdout</code> ra HTTP response; kẻ tấn công phát hiện hoặc trích dữ liệu qua độ trễ (<code>sleep</code>), ghi ra tệp tĩnh hoặc DNS ra ngoài.</span></div>
  <div class="kv"><span class="k">Path Traversal (đi ngược thư mục, CWE-22)</span><span class="v">Thao túng đầu vào đường dẫn tệp (như <code>../../etc/passwd</code>) để đọc hoặc ghi tệp nằm ngoài thư mục gốc cho phép.</span></div>
  <div class="kv"><span class="k">Canonical path &amp; realpath (đường dẫn chuẩn hoá &amp; đường dẫn thật)</span><span class="v">Đưa đường dẫn về dạng tuyệt đối duy nhất trên đĩa sau khi rút gọn mọi <code>..</code> và giải mọi symlink (<code>fs.realpathSync</code> / <code>Path.toRealPath</code>) trước khi kiểm ranh giới.</span></div>
  <div class="kv"><span class="k">Zip Slip (trượt đường dẫn khi giải nén)</span><span class="v">Biến thể path traversal trong giải nén tệp <code>.zip</code>/<code>.tar</code> có chứa mục mang tên <code>../</code> để ghi đè tệp nằm ngoài thư mục đích.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>OS Command Injection (<strong>CWE-78</strong>, OWASP <strong>A05:2025</strong>) xảy ra khi dữ liệu lạ lọt vào chuỗi lệnh gửi qua shell (<code>exec</code>, <code>execSync</code> hoặc <code>shell: true</code>), khiến các ký tự như <code>;</code>, <code>&amp;&amp;</code>, <code>$(...)</code> chạy thêm lệnh mới.</li>
  <li>Ưu tiên số 1 là dùng API gốc của Node.js / Java để không sinh tiến trình con; khi bắt buộc gọi CLI thì dùng <code>execFile</code>/<code>spawn</code> (<code>shell: false</code>) hoặc <code>ProcessBuilder(List)</code>, kiểm danh sách trắng cấm giá trị bắt đầu bằng <code>-</code> và chèn <code>--</code> với chương trình chuẩn <code>getopt</code> (hoặc tiền tố <code>./</code> / API thư viện với <code>git</code>, <code>tar</code>, <code>find</code>, <code>curl</code>) để chặn Argument Injection (<strong>CWE-88</strong>).</li>
  <li>Path Traversal (<strong>CWE-22</strong>, OWASP <strong>A01:2025</strong>) xảy ra khi tên tệp chứa <code>../</code> hoặc đường dẫn tuyệt đối thoát khỏi thư mục gốc qua <code>path.join</code> / <code>path.resolve</code>.</li>
  <li>Xoá <code>../</code> một lượt vỡ trước <code>....//</code> và mã hoá URL; <code>startsWith(root)</code> thiếu <code>+ path.sep</code> vỡ trước thư mục anh em như <code>uploads-secret</code>; còn <code>path.resolve</code> một mình không chặn được symlink nếu thiếu <code>fs.realpathSync</code>.</li>
  <li>Thiết kế tải tệp an toàn nhất là không nhận đường dẫn từ client: lưu tệp bằng UUID do server sinh (tốt nhất trên Object Storage như R2/S3), kiểm tra chủ sở hữu ở mọi request và chỉ dùng tên gốc làm thông tin hiển thị.</li>
  <li>Khoá chặt bản vá bằng bài test hồi quy <code>node --test</code> trong CI kết hợp container chạy bằng quyền không phải <code>root</code>.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP OS Command Injection Defense Cheat Sheet</span><span class="lc-sub">Tài liệu tham khảo chuẩn nhất cho lập trình viên về gọi API không qua shell, danh sách trắng và phòng chống Argument Injection.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/os-command-injection" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy: OS Command Injection</span><span class="lc-sub">Kho bài thực hành miễn phí về command injection có phản hồi, mù theo thời gian và trích dữ liệu qua kênh ngoài.</span></span>
</a>
<a class="link-card" href="https://portswigger.net/web-security/file-path-traversal" target="_blank" rel="noopener">
  <span class="lc-ico">📁</span>
  <span class="lc-body"><span class="lc-title">PortSwigger Web Security Academy: Path Traversal</span><span class="lc-sub">Chuỗi bài lab thực hành từ ../ cơ bản, vượt bộ lọc ....//, mã hoá URL đến kiểm tra đường dẫn chuẩn hoá.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/78.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-78: OS Command Injection</span><span class="lc-sub">Đặc tả chính thức về nhóm lỗ hổng chèn lệnh hệ điều hành, làm chuẩn đối chiếu cho các cảnh báo CVE và công cụ SAST.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 1.4 — Phòng thủ nhiều lớp cho dữ liệu vào</span><span class="lc-sub">Tổng hợp Chương 1 với kiểm hợp lệ, mã hoá đầu ra và nguyên tắc quyền tối thiểu xuyên suốt hệ thống.</span></span>
</a>
<a class="link-card" href="/courses/media-processing">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: Media Processing (Sharp + FFmpeg)</span><span class="lc-sub">Xem cách gọi Sharp và FFmpeg an toàn trong pipeline Node.js thực tế mà không mở ra lỗ hổng chèn lệnh shell.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — Defence in depth for input|||1.4 — Phòng thủ nhiều lớp cho dữ liệu vào",
      slug: "sec-1-4-phong-thu",
      type: "LESSON",
      isFreePreview: true,
      description: "Tổng hợp phòng thủ nhiều lớp chống injection cho dữ liệu vào: kiểm tra hợp lệ theo danh sách trắng và ngữ nghĩa (Validate), mã hoá đúng ngữ cảnh đầu ra không làm hỏng dữ liệu (Encode), phân tách quyền tối thiểu cho tài khoản CSDL (PostgreSQL/SQLite), cùng mã mẫu Node.js/Zod và Spring Boot/Java.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · Injection</span>
<h2>Never trust a single lock: layer validation, context encoding, and least-privilege database roles</h2>
<p class="lead">Across <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Lesson 1.2</a>, and <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3</a>, you fixed SQL injection, NoSQL/ORM injection, command injection, and path traversal one bug at a time. In real systems, humans still slip up — a rushed pull request forgets a parameter, a third-party library ships a zero-day, or a new endpoint bypasses a helper. This lesson brings Chapter 1 together around <strong>Defence in Depth</strong>: you will build and run three independent layers on your own machine — strict input validation, context-aware output encoding, and least-privilege database accounts — plus see the Express/Zod, PostgreSQL, and Spring Boot equivalents.</p>

<div class="callout warn"><strong>Ethical boundary &amp; OWASP mapping:</strong> every demo in this lesson runs strictly inside temporary in-memory or OS temp-folder databases created and removed by your own local Node.js script (never against real servers outside <code>127.0.0.1</code> from <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a>). In the OWASP Top 10, defence in depth for untrusted input directly reinforces <strong>A05:2025 Injection</strong> (previously <strong>A03:2021 Injection</strong>), <strong>A06:2025 Insecure Design</strong> (previously <strong>A04:2021</strong>), <strong>A02:2025 Security Misconfiguration</strong> (previously <strong>A05:2021</strong>), and <strong>A01:2025 Broken Access Control</strong> (also <strong>A01:2021</strong>), addressing <strong>CWE-20</strong> (Improper Input Validation), <strong>CWE-116</strong> (Improper Encoding or Escaping of Output), and <strong>CWE-250</strong> (Execution with Unnecessary Privileges).</div>

<h3>Why one layer is never enough: the Swiss Cheese model</h3>
<p>Think about how a real bank protects cash. First, the guard at the door checks your ID and bags (<strong>validation</strong>). Second, the teller receives your slip through a glass tray and handles cash strictly according to the written form — never handing you the vault keypad (<strong>parameterization and context-aware encoding</strong>). Third, the teller's drawer holds only enough cash for daily transactions, never the master code to the main vault (<strong>least privilege</strong>). Fourth, cameras record every desk so unusual activity triggers an alarm (<strong>logging and monitoring</strong>, covered in Chapter 9).</p>
<p>In security engineering, this is called <strong>Defence in Depth</strong> (often illustrated by James Reason's <em>Swiss Cheese model</em>). Every single defence has small holes — an edge case nobody predicted, a teammate who bypassed a middleware on a Friday evening, or a vulnerability in a framework you did not write. When you stack multiple <em>independent</em> layers, a hole in one layer is blocked or contained by the solid wall of the next layer. Even if an attacker slips past validation <em>and</em> triggers a bug in a reporting query, a read-only database role stops them from dropping tables or reading password hashes.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-4-phong-thu-a1.webp?v=2" alt="Defence in depth diagram showing three layered barriers where a payload that slips past one layer is still caught or contained by the remaining layers before reaching core data."></p>
<p><em>Above:</em> three stacked barriers protect core data. The first incoming payload is stopped right at the validation sieve; a second payload slips through a small gap in validation (for instance, legitimate punctuation) but is neutralized inside a safe context-encoded tray; a third payload that even reaches a vulnerable query is contained by the inner least-privilege partition so core tables and audit logs stay untouched.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Edge &amp; Limits</span><span class="lz-v">Cap request body size (e.g. <code>express.json({ limit: '100kb' })</code>), enforce timeouts, and require HTTPS before application logic even runs.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Input Validation</span><span class="lz-v">Normalize (<code>NFC</code>, <code>trim</code>), enforce runtime types, allowlists, length/range limits, reject unknown keys, and verify business rules on the server.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Safe Sink / Encoding</span><span class="lz-v">Use parameterized SQL/NoSQL and shell-free APIs when calling backends; apply <strong>context-aware encoding</strong> right before rendering HTML, URLs, JSON, or CSV.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Least Privilege</span><span class="lz-v">Run your web API with a scoped DB role (<code>app_rw</code> / <code>reporter_ro</code> — never superuser) and a non-root OS container so any surviving bug has a tiny blast radius.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 5 · Detect &amp; Alert</span><span class="lz-v">Log validation spikes, DB authorization errors, and anomalous access without leaking secrets (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>).</span></div>
</div>

<h3>Layer 1 — Input validation: allowlists, normalization, and semantic rules</h3>
<p>Imagine an airport gate agent checking boarding passes. They do <em>not</em> keep a giant binder of "weird-looking ink scribbles to ban" (a <strong>denylist</strong>). Instead, they verify positive rules: the booking reference is exactly 6 uppercase alphanumeric characters, the flight date is today, the carry-on weighs under the airline limit, and the passenger matches the flight manifest. That is <strong>allowlist validation</strong>.</p>
<p>On a backend API, strong server-side input validation follows five concrete rules:</p>
<ol>
  <li><strong>Always validate on the server (single source of truth):</strong> browser forms and mobile apps can validate for fast UX, but an attacker calls your HTTP endpoint directly with <code>curl</code> or Burp Suite, completely skipping your UI.</li>
  <li><strong>Check runtime types first:</strong> as you saw in <a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Lesson 1.2</a>, TypeScript types disappear after compilation. A JSON body can send <code>{"roomCode": {"$ne": ""}}</code> or <code>{"seatCount": "10"}</code> unless your server checks types at runtime.</li>
  <li><strong>Canonicalize (normalize) BEFORE validating:</strong> trim whitespace, normalize Unicode to <code>NFC</code> once, and never double-decode URLs. Be clear on the difference between <code>NFC</code> and <code>NFKC</code>: <code>NFC</code> only composes combining accent marks into a single code point (for example, turning decomposed Vietnamese <code>e + ^ + ~</code> into a single <code>ễ</code> so length and regex checks behave consistently); it does <em>not</em> convert fullwidth characters like <code>Ｂ３０１</code> into ASCII <code>B301</code> (only <code>NFKC</code> performs compatibility folding). For strict identifiers like <code>roomCode</code>, do <em>not</em> silently fold fullwidth input with <code>NFKC</code> and accept it — let the ASCII allowlist <code>/^[A-Z][0-9]{3}$/</code> reject it outright.</li>
  <li><strong>Separate syntactic and semantic validation:</strong> <em>syntactic</em> validation checks shape (<code>roomCode</code> matches <code>/^[A-Z][0-9]{3}$/</code>, <code>seatCount</code> is an integer from 1 to 40, <code>note</code> is at most 200 characters). <em>Semantic</em> validation checks business meaning (<code>endHour &gt; startHour</code>, the room actually exists and is open).</li>
  <li><strong>Reject or strip unknown fields:</strong> if the request schema expects 6 fields and the client sneaks in a 7th field <code>"role": "admin"</code>, reject it immediately with HTTP 400. This closes the door on <strong>Mass Assignment</strong> (<a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Lesson 3.3</a>) — a vulnerability where the backend passes <code>req.body</code> straight into an ORM call (e.g. <code>prisma.user.update({ data: req.body })</code>), allowing extra attacker-supplied fields such as <code>role: "admin"</code> to be written directly onto the user record.</li>
</ol>

<p><em>Quick syntax note:</em> in Demo 1 below, the regex <code>/^[&#92;p{L}&#92;s'-]{2,60}$/u</code> uses a JavaScript <strong>Unicode property escape</strong>. The trailing <code>/u</code> flag turns on Unicode mode, and <code>&#92;p{L}</code> means "any letter in any language" — so both <code>Liam O'Brien</code> and Vietnamese <code>Nguyễn Minh Cường</code> match cleanly without you having to list every accented vowel manually.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 01-validate-allowlist-va-bay.mjs and run: node 01-validate-allowlist-va-bay.mjs</span>

<span class="tok-comment">// --- 1. NAIVE DENYLIST (weak &amp; breaks legitimate users) ---</span>
function validateWithDenylist(body) {
  const raw = JSON.stringify(body);
  const banned = ["'", '--', ';', '&lt;script&gt;'];
  for (const token of banned) {
    if (raw.toLowerCase().includes(token)) {
      return { ok: false, error: &#96;BLOCKED_BY_DENYLIST (&#36;{token})&#96; };
    }
  }
  return { ok: true, booking: body };
}

<span class="tok-comment">// --- 2. STRICT ALLOWLIST + NORMALIZATION + SEMANTIC VALIDATION ---</span>
const ALLOWED_KEYS = new Set([
  'roomCode',
  'studentName',
  'seatCount',
  'startHour',
  'endHour',
  'note',
]);
const ROOM_CODE_RE = /^[A-Z][0-9]{3}$/;
const NAME_RE = /^[&#92;p{L}&#92;s'-]{2,60}$/u;

function validateBookingStrict(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'BODY_MUST_BE_OBJECT' };
  }

  <span class="tok-comment">// Reject unexpected keys (helps prevent mass assignment)</span>
  const unknownKeys = Object.keys(body).filter((k) =&gt; !ALLOWED_KEYS.has(k));
  if (unknownKeys.length &gt; 0) {
    return { ok: false, error: &#96;UNKNOWN_FIELDS: &#36;{unknownKeys.join(', ')}&#96; };
  }

  <span class="tok-comment">// Type check + canonicalize (NFC + trim) BEFORE checking format/length</span>
  if (typeof body.roomCode !== 'string' || typeof body.studentName !== 'string') {
    return { ok: false, error: 'INVALID_STRING_TYPES' };
  }
  const roomCode = body.roomCode.normalize('NFC').trim().toUpperCase();
  const studentName = body.studentName.normalize('NFC').trim();
  const noteRaw = body.note === undefined ? '' : body.note;
  if (typeof noteRaw !== 'string') {
    return { ok: false, error: 'NOTE_MUST_BE_STRING' };
  }
  const note = noteRaw.normalize('NFC').trim();

  <span class="tok-comment">// Syntactic allowlist &amp; length bounds</span>
  if (!ROOM_CODE_RE.test(roomCode)) {
    return { ok: false, error: 'INVALID_ROOM_CODE' };
  }
  if (!NAME_RE.test(studentName)) {
    return { ok: false, error: 'INVALID_STUDENT_NAME' };
  }
  if (note.length &gt; 200) {
    return { ok: false, error: 'NOTE_TOO_LONG' };
  }

  <span class="tok-comment">// Strict integer range checks</span>
  const { seatCount, startHour, endHour } = body;
  if (!Number.isInteger(seatCount) || seatCount &lt; 1 || seatCount &gt; 40) {
    return { ok: false, error: 'INVALID_SEAT_COUNT' };
  }
  if (
    !Number.isInteger(startHour) ||
    !Number.isInteger(endHour) ||
    startHour &lt; 7 ||
    endHour &gt; 21
  ) {
    return { ok: false, error: 'HOUR_OUT_OF_RANGE' };
  }

  <span class="tok-comment">// Semantic check: business logic invariant</span>
  if (endHour &lt;= startHour) {
    return { ok: false, error: 'END_HOUR_MUST_EXCEED_START_HOUR' };
  }

  return {
    ok: true,
    booking: { roomCode, studentName, seatCount, startHour, endHour, note },
  };
}

const cases = [
  {
    label: "Legitimate Irish name (O'Brien)",
    payload: {
      roomCode: 'b301',
      studentName: " Liam O'Brien ",
      seatCount: 6,
      startHour: 9,
      endHour: 11,
      note: 'SWP391 sprint demo',
    },
  },
  {
    label: 'Legitimate Vietnamese name',
    payload: {
      roomCode: 'A204',
      studentName: 'Nguyễn Minh Cường',
      seatCount: 4,
      startHour: 13,
      endHour: 15,
      note: 'OJT review',
    },
  },
  {
    label: 'Bypass denylist with img tag + negative seats + role=admin',
    payload: {
      roomCode: 'B301',
      studentName: 'Attacker',
      seatCount: -50,
      startHour: 16,
      endHour: 9,
      note: '&lt;img src=x onerror=alert(1)&gt;',
      role: 'admin',
    },
  },
  {
    label: 'Fullwidth Unicode roomCode (Ｂ３０１)',
    payload: {
      roomCode: '&#92;uFF22&#92;uFF13&#92;uFF10&#92;uFF11',
      studentName: 'Test User',
      seatCount: 5,
      startHour: 8,
      endHour: 10,
      note: 'Normal note',
    },
  },
  {
    label: 'Semantic bug: endHour (9) &lt;= startHour (16)',
    payload: {
      roomCode: 'B301',
      studentName: 'Minh Anh',
      seatCount: 5,
      startHour: 16,
      endHour: 9,
      note: 'Reversed time range',
    },
  },
  {
    label: 'Oversized note (250 chars &gt; 200 limit)',
    payload: {
      roomCode: 'B301',
      studentName: 'Minh Anh',
      seatCount: 5,
      startHour: 8,
      endHour: 10,
      note: 'A'.repeat(250),
    },
  },
];

console.log('=== A. NAIVE DENYLIST ===');
for (const c of cases) {
  const res = validateWithDenylist(c.payload);
  console.log(c.label, '=&gt;', res.ok ? 'ACCEPTED' : res.error);
}

console.log('&#92;n=== B. STRICT ALLOWLIST + SEMANTIC VALIDATOR ===');
for (const c of cases) {
  const res = validateBookingStrict(c.payload);
  console.log(
    c.label,
    '=&gt;',
    res.ok ? &#96;ACCEPTED (&#36;{JSON.stringify(res.booking)})&#96; : res.error
  );
}</code></pre>

<div class="out">=== A. NAIVE DENYLIST ===
Legitimate Irish name (O'Brien) =&gt; BLOCKED_BY_DENYLIST (')
Legitimate Vietnamese name =&gt; ACCEPTED
Bypass denylist with img tag + negative seats + role=admin =&gt; ACCEPTED
Fullwidth Unicode roomCode (Ｂ３０１) =&gt; ACCEPTED
Semantic bug: endHour (9) &lt;= startHour (16) =&gt; ACCEPTED
Oversized note (250 chars &gt; 200 limit) =&gt; ACCEPTED

=== B. STRICT ALLOWLIST + SEMANTIC VALIDATOR ===
Legitimate Irish name (O'Brien) =&gt; ACCEPTED ({"roomCode":"B301","studentName":"Liam O'Brien","seatCount":6,"startHour":9,"endHour":11,"note":"SWP391 sprint demo"})
Legitimate Vietnamese name =&gt; ACCEPTED ({"roomCode":"A204","studentName":"Nguyễn Minh Cường","seatCount":4,"startHour":13,"endHour":15,"note":"OJT review"})
Bypass denylist with img tag + negative seats + role=admin =&gt; UNKNOWN_FIELDS: role
Fullwidth Unicode roomCode (Ｂ３０１) =&gt; INVALID_ROOM_CODE
Semantic bug: endHour (9) &lt;= startHour (16) =&gt; END_HOUR_MUST_EXCEED_START_HOUR
Oversized note (250 chars &gt; 200 limit) =&gt; NOTE_TOO_LONG</div>

<p>Look closely at those two blocks of output. The naive denylist got the worst of both worlds: it locked out a completely legitimate student named <code>Liam O'Brien</code> because of the apostrophe, while waving straight through <code>&lt;img src=x onerror=alert(1)&gt;</code>, <code>seatCount: -50</code>, <code>role: 'admin'</code>, fullwidth Unicode <code>Ｂ３０１</code>, reversed hours, and an oversized note! Meanwhile, the strict allowlist validator accepted both <code>Liam O'Brien</code> and <code>Nguyễn Minh Cường</code> while rejecting every malformed or out-of-policy request with a clear error code. Notice specifically why fullwidth <code>Ｂ３０１</code> returned <code>INVALID_ROOM_CODE</code>: <code>normalize('NFC')</code> leaves fullwidth characters unchanged (it only composes combining accents such as <code>ễ</code>), so the strict ASCII allowlist <code>/^[A-Z][0-9]{3}$/</code> rejected it directly instead of silently converting it via <code>NFKC</code> and letting it pass.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — believing input validation alone stops injection.</strong> You just saw why <code>Liam O'Brien</code> <em>must</em> be allowed by input validation — a real user's last name contains a single quote <code>'</code>, and a free-text booking note can legitimately contain <code>&amp;</code>, <code>&lt;</code>, or <code>=</code> (for example, <code>"Team A&amp;B: budget &lt; 2M"</code>). If your next layer concatenates <code>studentName</code> into SQL or dumps <code>note</code> raw into HTML, <strong>input validation cannot save you</strong>. Validation shrinks the attack surface and enforces business rules; parameterized queries and context-aware output encoding are what actually prevent injection.</p></div>

<p>Also keep in mind two controls that input validation does <strong>not</strong> replace: <strong>ownership/authorization checks (IDOR/BOLA)</strong> and <strong>rate limiting</strong>. Passing a validly formatted <code>bookingId: 42</code> never proves that the logged-in user is allowed to read or cancel someone else's reservation (covered in <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Lesson 3.1</a> and <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Lesson 3.2</a>), nor does format validation stop a client from firing thousands of valid requests per minute (<a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Lesson 4.4</a>).</p>

<h4>In production Node.js / Express: schema validation with Zod</h4>
<p>In a real Express + TypeScript project (such as your LabFlow API), you rarely write manual <code>if</code> chains on every route. Instead, you declare a schema once using <strong>Zod</strong> and attach it as reusable middleware. Two Zod features worth knowing right away: strict object parsing rejects any extra JSON keys not listed in the schema (just like our <code>ALLOWED_KEYS</code> check — in <strong>Zod v4</strong>, use <code>z.strictObject({...})</code> because <code>.strict()</code> is deprecated; in <strong>Zod v3</strong>, chain <code>z.object({...}).strict()</code>), and <code>.refine(fn, msg)</code> adds cross-field semantic checks such as <code>endHour &gt; startHour</code>. <em>(Illustrative snippet — not executed in this lesson; same validation behavior as Demo 1 above.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative Express + Zod middleware (not executed in this lesson)</span>
import express from 'express';
import { z } from 'zod';

const app = express();
app.use(express.json({ limit: '100kb' })); <span class="tok-comment">// Layer 1: cap payload size before parsing</span>

<span class="tok-comment">// Zod v4: z.strictObject(...) rejects unknown keys like role: 'admin'</span>
<span class="tok-comment">// (In Zod v3, use z.object({ ... }).strict())</span>
const createBookingSchema = z
  .strictObject({
    roomCode: z.string().trim().toUpperCase().regex(/^[A-Z][0-9]{3}$/),
    studentName: z.string().trim().regex(/^[&#92;p{L}&#92;s'-]{2,60}$/u),
    seatCount: z.number().int().min(1).max(40),
    startHour: z.number().int().min(7).max(21),
    endHour: z.number().int().min(7).max(21),
    note: z.string().trim().max(200).optional().default(''),
  })
  .refine((data) =&gt; data.endHour &gt; data.startHour, {
    message: 'endHour must be greater than startHour',
    path: ['endHour'],
  });

function validateBody(schema) {
  return (req, res, next) =&gt; {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'VALIDATION_FAILED' });
    }
    req.validatedBody = parsed.data; <span class="tok-comment">// Downstream routes ONLY read req.validatedBody</span>
    return next();
  };
}

app.post('/api/bookings', validateBody(createBookingSchema), async (req, res) =&gt; {
  const { roomCode, studentName, seatCount, startHour, endHour, note } = req.validatedBody;
  <span class="tok-comment">// Next layer: save via parameterized query / Prisma</span>
  res.status(201).json({ ok: true, roomCode, studentName, seatCount, startHour, endHour, note });
});</code></pre>

<h3>Layer 2 — Context-aware output encoding: right wrap, right place</h3>
<p>Suppose your glass workshop ships the exact same vase (<code>O'Brien &amp; &lt;Lab&gt;</code>) to four destinations. If it goes by parcel post, you wrap it in bubble wrap (<strong>HTML entity encoding</strong>). If it goes onto a shipping address sticker, you write it in postal code format without special slashes (<strong>URL percent-encoding</strong>). If it goes into an automated JSON freight box, the box serializer quotes it properly (<strong>JSON serialization</strong>). If it goes into a lecturer's Excel spreadsheet, you make sure it does not start with <code>=</code> so Excel does not execute it as a formula (<strong>CSV formula neutralization</strong>). Crucially, you do <em>not</em> wrap the vase in bubble wrap before putting it on the warehouse shelf — you store the clean object in the warehouse and wrap it <strong>right before each specific exit</strong>.</p>
<p>That is the golden rule of output handling: <strong>Validate on input, store raw safely via parameterized queries, and encode on output according to the exact destination context.</strong> Notice also the sharp distinction between three words developers often confuse:</p>
<ul>
  <li><strong>Validate (input):</strong> decide whether to <em>accept or reject</em> incoming data against business rules.</li>
  <li><strong>Encode / Escape (output):</strong> transform special characters into harmless representations for <em>one specific interpreter</em> (HTML, URL, CSV, JSON) without losing the original text.</li>
  <li><strong>Sanitize (rich content):</strong> strip dangerous tags/attributes from user-authored HTML or Markdown while keeping safe formatting like <code>&lt;b&gt;</code> or <code>&lt;ul&gt;</code> (covered in depth in <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Validate at entry</span><span class="lz-d">Reject bad types, ranges, unknown keys, and oversized strings. Keep legitimate text like <code>O'Brien &amp; &lt;Lab&gt;</code> intact.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Store raw via parameters</span><span class="lz-d">Insert the raw string into PostgreSQL/SQLite using placeholders (<code>$1</code>, <code>?</code>) so SQL never parses it as code, and search works accurately.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pick encoder per sink</span><span class="lz-d">HTML body uses <code>encodeHtml</code>; URL query uses <code>encodeURIComponent</code> + scheme allowlist; API returns JSON; CSV neutralizes <code>=+-@</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Zero double-encoding</span><span class="lz-d">Web UI, mobile iOS/Android app, and CSV exporter each render clean text safely without garbled <code>&amp;amp;#39;</code>.</span></div>
</div>

<h4>Five output contexts and why one encoder cannot fit them all</h4>
<table>
  <thead>
    <tr>
      <th>Output context (sink)</th>
      <th>What breaks if done wrong</th>
      <th>Safe encoding / handling</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>HTML body</strong> (<code>&lt;p&gt;…&lt;/p&gt;</code>)</td>
      <td><code>&lt;img src=x onerror=…&gt;</code> runs JavaScript (XSS — see Chapter 2).</td>
      <td>Escape <code>&amp; &lt; &gt; " '</code> (or rely on React JSX / Thymeleaf <code>th:text</code> auto-escaping).</td>
    </tr>
    <tr>
      <td><strong>HTML attribute</strong> (<code>value="…"</code>)</td>
      <td>Without quotes around the attribute, a space breaks out into a new event handler even after HTML escaping!</td>
      <td><strong>Always wrap attributes in double quotes</strong> AND HTML-escape the value.</td>
    </tr>
    <tr>
      <td><strong>URL in <code>href</code> / query</strong></td>
      <td><code>encodeHtml('javascript:alert(1)')</code> does NOTHING — clicking the link still runs JS!</td>
      <td>Parse with <code>new URL()</code>, allowlist <code>https:</code>/<code>http:</code> only, and encode query values with <code>encodeURIComponent</code>.</td>
    </tr>
    <tr>
      <td><strong>JSON API / inline script</strong></td>
      <td>Concatenating JSON strings breaks structure; embedding raw JSON in <code>&lt;script&gt;</code> can break out on <code>&lt;/script&gt;</code>.</td>
      <td>Use <code>res.json(...)</code> / <code>JSON.stringify</code>; if ever embedding JSON inside HTML <code>&lt;script&gt;</code>, escape <code>&lt;</code> as <code>&#92;u003c</code>.</td>
    </tr>
    <tr>
      <td><strong>CSV / Excel export</strong></td>
      <td>A cell starting with <code>=CMD|…</code>, <code>+</code>, <code>-</code>, or <code>@</code> can trigger spreadsheet formula execution (CSV Injection).</td>
      <td>Prefix leading <code>=</code>, <code>+</code>, <code>-</code>, <code>@</code>, tab, or CR with a single quote <code>'</code> and quote cells per RFC 4180 (<code>""</code>).</td>
    </tr>
  </tbody>
</table>

<p>Run Demo 2 on your machine to see four real surprises: why HTML-escaping fails on an unquoted attribute, why HTML-escaping does not touch <code>javascript:alert(1)</code>, how CSV formula neutralization works, and how pre-encoding before saving to SQLite breaks database search and creates double-encoded garbage. <em>(Note: uses built-in <code>node:sqlite</code> — available without flags on Node &ge; 22.13 / 23.4; Node 22.5–22.12 requires <code>--experimental-sqlite</code>.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 02-encode-theo-ngu-canh.mjs and run: node 02-encode-theo-ngu-canh.mjs</span>
import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// Context 1: HTML text &amp; quoted HTML attribute encoder</span>
function encodeHtml(str) {
  return String(str)
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

<span class="tok-comment">// Context 2: Safe URL validator + query builder</span>
function safeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl));
    if (parsed.protocol !== 'https:' &amp;&amp; parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

<span class="tok-comment">// Context 3: CSV cell encoder (RFC 4180 + formula neutralization)</span>
function encodeCsvCell(value) {
  let text = String(value);
  if (/^[=+&#92;-@&#92;t&#92;r]/.test(text)) {
    text = "'" + text;
  }
  return '"' + text.replaceAll('"', '""') + '"';
}

console.log('=== 1. HTML body vs. unquoted/quoted attribute ===');
const attrPayload = 'x onfocus=alert(1)';
console.log('HTML body safe:       ', &#96;&lt;p&gt;&#36;{encodeHtml("O'Brien &amp; &lt;Lab&gt;")}&lt;/p&gt;&#96;);
console.log('Encode rich HTML:     ', encodeHtml('&lt;b&gt;hi&lt;/b&gt;&lt;script&gt;x&lt;/script&gt;'));
console.log('UNQUOTED attr (BUG!): ', &#96;&lt;input value=&#36;{encodeHtml(attrPayload)}&gt;&#96;);
console.log('QUOTED attr (SAFE):   ', &#96;&lt;input value="&#36;{encodeHtml(attrPayload)}"&gt;&#96;);

console.log('&#92;n=== 2. URL href context: encodeHtml is NOT enough ===');
const jsUrl = 'javascript:alert(1)';
console.log('encodeHtml(jsUrl):    ', encodeHtml(jsUrl));
console.log('safeHttpUrl(jsUrl):   ', safeHttpUrl(jsUrl));
const searchQuery = 'O&#92;'Brien &amp; room=B301#top';
const safeSearchUrl = &#96;https://labflow.local/search?q=&#36;{encodeURIComponent(searchQuery)}&#96;;
console.log('safeHttpUrl(https):   ', safeHttpUrl(safeSearchUrl));

console.log('&#92;n=== 3. CSV export: formula injection neutralization ===');
const csvPayload = "=CMD|' /C calc'!A0";
console.log('RAW CSV (DANGEROUS):  ', &#96;B301,&#36;{csvPayload}&#96;);
console.log('SAFE CSV CELL:        ', &#96;&#36;{encodeCsvCell('B301')},&#36;{encodeCsvCell(csvPayload)}&#96;);

console.log('&#92;n=== 4. Trap: HTML-encoding BEFORE saving to database ===');
const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE guests (id INTEGER PRIMARY KEY, mode TEXT, name TEXT);');
const rawName = "O'Brien &amp; Co";
const insert = db.prepare('INSERT INTO guests (mode, name) VALUES (?, ?)');
insert.run('raw_in_db', rawName);
insert.run('pre_encoded_in_db', encodeHtml(rawName));

const search = db.prepare('SELECT mode, name FROM guests WHERE name LIKE ?');
console.log("Search for O'Brien =&gt; ", JSON.stringify(search.all("%O'Brien%")));

const preEncodedRow = db
  .prepare("SELECT name FROM guests WHERE mode = 'pre_encoded_in_db'")
  .get();
console.log('Stored pre-encoded:   ', preEncodedRow.name);
console.log('Double-encoded HTML:  ', encodeHtml(preEncodedRow.name));
db.close();</code></pre>

<div class="out">=== 1. HTML body vs. unquoted/quoted attribute ===
HTML body safe:        &lt;p&gt;O&amp;#39;Brien &amp;amp; &amp;lt;Lab&amp;gt;&lt;/p&gt;
Encode rich HTML:      &amp;lt;b&amp;gt;hi&amp;lt;/b&amp;gt;&amp;lt;script&amp;gt;x&amp;lt;/script&amp;gt;
UNQUOTED attr (BUG!):  &lt;input value=x onfocus=alert(1)&gt;
QUOTED attr (SAFE):    &lt;input value="x onfocus=alert(1)"&gt;

=== 2. URL href context: encodeHtml is NOT enough ===
encodeHtml(jsUrl):     javascript:alert(1)
safeHttpUrl(jsUrl):    null
safeHttpUrl(https):    https://labflow.local/search?q=O%27Brien%20%26%20room%3DB301%23top

=== 3. CSV export: formula injection neutralization ===
RAW CSV (DANGEROUS):   B301,=CMD|' /C calc'!A0
SAFE CSV CELL:         "B301","'=CMD|' /C calc'!A0"

=== 4. Trap: HTML-encoding BEFORE saving to database ===
Search for O'Brien =&gt;  [{"mode":"raw_in_db","name":"O'Brien &amp; Co"}]
Stored pre-encoded:    O&amp;#39;Brien &amp;amp; Co
Double-encoded HTML:   O&amp;amp;#39;Brien &amp;amp;amp; Co</div>

<p>Read every section of that output carefully:</p>
<ul>
  <li>In section 1, <code>attrPayload</code> has no <code>&lt;</code>, <code>&gt;</code>, or quotes at all — only a space. Without quotes around <code>value=...</code>, the browser parses <code>onfocus=alert(1)</code> as a brand-new HTML attribute! Wrapping attributes in quotes fixes it.</li>
  <li>In section 2, <code>encodeHtml('javascript:alert(1)')</code> outputs the exact same dangerous string because it contains none of the five HTML special characters. Only a protocol allowlist (<code>https:</code>/<code>http:</code>) stops it (we dive deeper into React <code>href="javascript:..."</code> in <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Lesson 2.2</a>).</li>
  <li>In section 4, the SQLite <code>LIKE</code> query found <code>raw_in_db</code> and completely missed <code>pre_encoded_in_db</code>. Worse, when your Next.js page or HTML template later auto-escapes that pre-encoded string, users see literal <code>O&amp;#39;Brien &amp;amp; Co</code> on screen!</li>
</ul>

<h4>When you must keep safe formatting: Encode vs. Sanitize (DOMPurify)</h4>
<p>Notice the <code>Encode rich HTML</code> line in Demo 2 above: given <code>&lt;b&gt;hi&lt;/b&gt;&lt;script&gt;x&lt;/script&gt;</code>, <code>encodeHtml</code> turned <em>every</em> angle bracket into entities (<code>&amp;lt;b&amp;gt;hi&amp;lt;/b&amp;gt;&amp;lt;script&amp;gt;x&amp;lt;/script&amp;gt;</code>). That is safe, but the user sees raw tag characters instead of bold text. Whenever your product intentionally lets users author rich HTML or Markdown (such as a club announcement or lab instructions), you use an HTML sanitizer built on a real DOM parser — such as <strong>DOMPurify</strong> — instead of plain encoding (and never a hand-rolled regex):</p>

<table>
  <thead>
    <tr>
      <th>Input</th>
      <th>Output Encoding (<code>encodeHtml</code>)</th>
      <th>HTML Sanitization (<code>DOMPurify.sanitize</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>&lt;b&gt;hi&lt;/b&gt;&lt;script&gt;x&lt;/script&gt;</code></td>
      <td><code>&amp;lt;b&amp;gt;hi&amp;lt;/b&amp;gt;&amp;lt;script&amp;gt;x&amp;lt;/script&amp;gt;</code><br>Browser displays literal <code>&lt;b&gt;hi&lt;/b&gt;&lt;script&gt;x&lt;/script&gt;</code> (no formatting).</td>
      <td><code>&lt;b&gt;hi&lt;/b&gt;</code><br>Dangerous <code>&lt;script&gt;</code> is stripped; browser renders bold <strong>hi</strong> safely.</td>
    </tr>
  </tbody>
</table>

<p><em>(Illustrative snippet — requires installing <code>dompurify</code> in the browser or <code>isomorphic-dompurify</code> on Node.js, so it is not executed in this zero-dependency lab; you will build and run full DOMPurify + Markdown sanitization pipelines in <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Lesson 2.3</a>.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative DOMPurify example (browser/React, or import from 'isomorphic-dompurify' on Node.js)</span>
import DOMPurify from 'dompurify';

const dirty = '&lt;b&gt;hi&lt;/b&gt;&lt;script&gt;x&lt;/script&gt;';
const clean = DOMPurify.sanitize(dirty, {
  ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'ul', 'li'],
  ALLOWED_ATTR: [],
});
console.log(clean); <span class="tok-comment">// =&gt; '&lt;b&gt;hi&lt;/b&gt;' (script tag removed, bold formatting kept)</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — HTML-encoding input in an Express middleware before saving it to PostgreSQL.</strong> Many student tutorials install a global "XSS sanitizer" middleware that HTML-encodes every field in <code>req.body</code> before writing to the database. That corrupts your data for every non-HTML consumer (your iOS/Android app displays <code>O&amp;#39;Brien</code> literally, your PDF generator prints <code>&amp;amp;</code>, and <code>WHERE name LIKE</code> stops matching), causes double-encoding in React/Next.js, and still fails to stop SQL injection or <code>javascript:</code> URLs. Always store raw validated data safely via parameters and encode right at each output boundary.</p></div>

<h3>Layer 3 — Principle of least privilege for database users</h3>
<p>Now ask the hardest "what if?" question in security: <strong>what if a bug STILL slips past both Layer 1 and Layer 2?</strong> Suppose a teammate merges an urgent admin analytics route late at night and accidentally concatenates a query parameter into a raw SQL query. How badly does the system burn?</p>
<p>The answer depends almost entirely on <strong>which database user your backend connected as</strong>. Think of keys in a university building:</p>
<ul>
  <li>Connecting your Node.js app as <code>postgres</code> (<strong>superuser</strong>) is like giving the front-desk intern the campus master skeleton key — plus the keys to the electrical room and the demolition permit. One SQL injection lets the attacker <code>DROP TABLE</code>, wipe <code>audit_logs</code> to erase tracks, dump every schema, alter roles, or even execute OS commands on the database server via PostgreSQL's <code>COPY ... TO PROGRAM</code> (available to superusers or members of <code>pg_execute_server_program</code>).</li>
  <li>Applying the <strong>Principle of Least Privilege (CWE-250)</strong> splits database access into narrow, purpose-built roles:
    <ol>
      <li><code>labflow_migrator</code> — owns tables and runs schema changes (<code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>) <strong>only during CI/CD deploy</strong> (<code>prisma migrate deploy</code> or Flyway). Its password never sits in the runtime web container's <code>.env</code>.</li>
      <li><code>labflow_app</code> — used by the running web API: <code>SELECT, INSERT, UPDATE</code> on business tables (plus <code>DELETE</code> only where hard delete is truly needed), and <strong>append-only</strong> (<code>INSERT</code> + <code>SELECT</code>, no <code>UPDATE</code>/<code>DELETE</code>) on <code>audit_logs</code>. Zero DDL rights (no <code>DROP</code>, no <code>ALTER</code>, no <code>TRUNCATE</code>).</li>
      <li><code>labflow_reporter</code> — used by read-only dashboards, search, and export endpoints: <code>SELECT</code> <em>only</em> on dedicated reporting <code>VIEW</code>s (such as <code>v_booking_summary</code>) that never expose <code>users.password_hash</code>, <code>reset_token_hash</code>, or <code>mfa_secret</code>, plus a tight <code>statement_timeout</code> (e.g. <code>5s</code>) that caps per-query runtime, aborts runaway DoS queries, and slows down time-based blind SQLi. Keep in mind that a timeout only limits each query — an attacker can still use <code>pg_sleep(2)</code> or <code>pg_sleep(3)</code> under a 5-second ceiling to extract data bit by bit, so the root defence against blind SQLi is still <strong>parameterized queries</strong> (on PostgreSQL, you can also harden further with <code>REVOKE EXECUTE ON FUNCTION pg_catalog.pg_sleep(double precision) FROM PUBLIC;</code>).</li>
    </ol>
  </li>
</ul>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-4-phong-thu-a2.webp?v=2" alt="Comparison between an overprivileged database superuser key that exposes every table and system operation at once versus least-privilege separated database roles that contain damage when one endpoint is compromised."></p>
<p><em>Above:</em> on the left, one master superuser key held by the web server unlocks every table, audit safe, schema blueprint, and OS gear at once. On the right, the running server holds only scoped keys — so even when a reporting endpoint is compromised, the stolen read-only key bounces straight off the user vault, the append-only audit safe, and schema DDL.</p>

<h4>See least-privilege database enforcement on your machine</h4>
<p>Demo 3 uses Node's built-in <code>node:sqlite</code> to compare an overprivileged connection against two restricted connections (<code>app_rw</code> and <code>reporter_ro</code>) facing the <strong>exact same SQL injection payloads</strong>. <em>Compatibility note:</em> <code>{ readOnly: true }</code> works on all Node &ge; 22.13 (22.5–22.12 with <code>--experimental-sqlite</code>). The script also uses SQLite's <code>setAuthorizer</code> hook (available in newer Node.js releases such as the Node 26 runtime used to record this output; on older Node 22 builds without <code>setAuthorizer</code>, <code>{ readOnly: true }</code> still blocks writes, while on production PostgreSQL you enforce all table/column/DDL restrictions natively with the <code>GRANT</code>/<code>REVOKE</code> SQL shown right after this demo).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 03-quyen-toi-thieu-db.mjs and run: node 03-quyen-toi-thieu-db.mjs</span>
import { DatabaseSync, constants } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-priv-'));
const DB_FILE = path.join(TMP_DIR, 'labflow.sqlite');

function seedDatabase() {
  <span class="tok-comment">// Role 1: MIGRATOR (only runs during deploy/migrations, never in web runtime)</span>
  const migrator = new DatabaseSync(DB_FILE);
  migrator.exec(&#96;
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL
    );
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      room TEXT NOT NULL,
      student TEXT NOT NULL
    );
    CREATE TABLE audit_logs (
      id INTEGER PRIMARY KEY,
      action TEXT NOT NULL
    );
    CREATE VIEW v_booking_summary AS
      SELECT room, COUNT(*) AS total FROM bookings GROUP BY room;

    INSERT INTO users (email, password_hash)
      VALUES ('admin@labflow.local', '$argon2id$demo_secret_hash_991');
    INSERT INTO bookings (room, student) VALUES ('B301', 'An'), ('B301', 'Binh');
    INSERT INTO audit_logs (action) VALUES ('INIT_SEED');
  &#96;);
  migrator.close();
}

function openAppRw() {
  <span class="tok-comment">// Role 2: APP_RW (runtime web API: CRUD on bookings, append-only audit_logs, NO DDL)</span>
  const db = new DatabaseSync(DB_FILE);
  if (typeof db.setAuthorizer === 'function') {
    db.setAuthorizer((action, arg1) =&gt; {
      if (
        action === constants.SQLITE_DROP_TABLE ||
        action === constants.SQLITE_ALTER_TABLE ||
        action === constants.SQLITE_CREATE_TABLE ||
        action === constants.SQLITE_DROP_VIEW
      ) {
        return constants.SQLITE_DENY;
      }
      if (
        (action === constants.SQLITE_DELETE || action === constants.SQLITE_UPDATE) &amp;&amp;
        arg1 === 'audit_logs'
      ) {
        return constants.SQLITE_DENY;
      }
      return constants.SQLITE_OK;
    });
  }
  return db;
}

function openReporterRo() {
  <span class="tok-comment">// Role 3: REPORTER_RO (readOnly connection + cannot read users.password_hash)</span>
  const db = new DatabaseSync(DB_FILE, { readOnly: true });
  if (typeof db.setAuthorizer === 'function') {
    db.setAuthorizer((action, arg1, arg2) =&gt; {
      if (action === constants.SQLITE_READ &amp;&amp; arg1 === 'users' &amp;&amp; arg2 === 'password_hash') {
        return constants.SQLITE_DENY;
      }
      return constants.SQLITE_OK;
    });
  }
  return db;
}

try {
  seedDatabase();

  console.log('=== A. OVERPRIVILEGED USER (like connecting as postgres superuser) ===');
  const superDb = new DatabaseSync(DB_FILE);
  <span class="tok-comment">// Simulate a SQL injection bug reaching exec() with superuser privileges</span>
  const injectedDrop = "B301'; DROP TABLE audit_logs; --";
  superDb.exec(&#96;SELECT * FROM bookings WHERE room = '&#36;{injectedDrop}'&#96;);
  const tablesAfterDrop = superDb
    .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
    .all()
    .map((r) =&gt; r.name);
  console.log('Tables left after superuser SQLi:', JSON.stringify(tablesAfterDrop));
  superDb.close();

  <span class="tok-comment">// Reset DB cleanly and test with least-privilege roles</span>
  fs.rmSync(DB_FILE, { force: true });
  seedDatabase();

  console.log('&#92;n=== B. LEAST-PRIVILEGE app_rw (same SQLi payload blocked by DB engine) ===');
  const appDb = openAppRw();
  appDb.prepare('INSERT INTO bookings (room, student) VALUES (?, ?)').run('A204', "O'Brien");
  appDb.prepare('INSERT INTO audit_logs (action) VALUES (?)').run('BOOK_A204');
  console.log('Normal booking + append audit_log: OK');

  for (const [label, attackSql] of [
    ['DROP TABLE audit_logs', &#96;SELECT * FROM bookings WHERE room = '&#36;{injectedDrop}'&#96;],
    ['DELETE FROM audit_logs', 'DELETE FROM audit_logs WHERE id = 1'],
  ]) {
    try {
      appDb.exec(attackSql);
      console.log('UNEXPECTED ALLOW:', label);
    } catch (err) {
      console.log(&#96;BLOCKED [&#36;{label}] =&gt;&#96;, err.message);
    }
  }
  appDb.close();

  console.log('&#92;n=== C. READ-ONLY reporter_ro (even if SQLi occurs, blast radius is contained) ===');
  const reporterDb = openReporterRo();
  const summary = reporterDb
    .prepare('SELECT room, total FROM v_booking_summary WHERE room = ?')
    .all('B301');
  console.log('Legitimate report query:', JSON.stringify(summary));

  <span class="tok-comment">// Suppose a buggy report route concatenates user input into SQL:</span>
  const unionPayload = "B301' UNION SELECT email, password_hash FROM users --";
  try {
    reporterDb
      .prepare(&#96;SELECT room, total FROM v_booking_summary WHERE room = '&#36;{unionPayload}'&#96;)
      .all();
    console.log('UNEXPECTED ALLOW: UNION password_hash');
  } catch (err) {
    console.log('BLOCKED UNION password_hash =&gt;', err.message);
  }

  try {
    reporterDb.exec("UPDATE bookings SET student = 'Hacked'");
    console.log('UNEXPECTED ALLOW: UPDATE');
  } catch (err) {
    console.log('BLOCKED UPDATE on readOnly =&gt;', err.message);
  }
  reporterDb.close();

  <span class="tok-comment">// Verify audit_logs survived intact</span>
  const verifyDb = new DatabaseSync(DB_FILE, { readOnly: true });
  const logs = verifyDb.prepare('SELECT id, action FROM audit_logs ORDER BY id').all();
  console.log('&#92;nAudit logs intact after all attacks:', JSON.stringify(logs));
  verifyDb.close();
} finally {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
}</code></pre>

<div class="out">=== A. OVERPRIVILEGED USER (like connecting as postgres superuser) ===
Tables left after superuser SQLi: ["bookings","users"]

=== B. LEAST-PRIVILEGE app_rw (same SQLi payload blocked by DB engine) ===
Normal booking + append audit_log: OK
BLOCKED [DROP TABLE audit_logs] =&gt; not authorized
BLOCKED [DELETE FROM audit_logs] =&gt; not authorized

=== C. READ-ONLY reporter_ro (even if SQLi occurs, blast radius is contained) ===
Legitimate report query: [{"room":"B301","total":2}]
BLOCKED UNION password_hash =&gt; access to users.password_hash is prohibited
BLOCKED UPDATE on readOnly =&gt; attempt to write a readonly database

Audit logs intact after all attacks: [{"id":1,"action":"INIT_SEED"},{"id":2,"action":"BOOK_A204"}]</div>

<p>Look at section A versus sections B and C. With an overprivileged connection, <code>audit_logs</code> vanished completely. With least-privilege accounts, <strong>even when a deliberate SQL injection hit the database engine</strong>, <code>app_rw</code> refused to drop or delete <code>audit_logs</code>, and <code>reporter_ro</code> refused both the <code>UNION SELECT password_hash</code> leak and the <code>UPDATE</code> tamper — leaving every audit record intact.</p>

<p>Because SQLite is an embedded file database without built-in user accounts, Demo 3 uses Node's SQLite hooks to <em>simulate</em> PostgreSQL role isolation locally. Do not mistake them for the exact same mechanism — here is how each SQLite piece maps to real PostgreSQL:</p>
<table>
  <thead>
    <tr>
      <th>Mechanism in Demo 3 (SQLite)</th>
      <th>Real PostgreSQL equivalent</th>
      <th>Key difference to remember</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>{ readOnly: true }</code></td>
      <td><code>ALTER ROLE … SET default_transaction_read_only = on;</code></td>
      <td>In SQLite, <code>readOnly: true</code> is a connection-level file mode, not a role permission. On PostgreSQL, pair <code>default_transaction_read_only</code> with granting only <code>SELECT</code> (never <code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code>).</td>
    </tr>
    <tr>
      <td><code>setAuthorizer</code> (blocking DDL and <code>audit_logs</code> edits)</td>
      <td>Table-level <code>GRANT</code> / <code>REVOKE</code> (e.g. <code>GRANT SELECT, INSERT ON audit_logs</code>)</td>
      <td><code>setAuthorizer</code> runs in your Node.js process; PostgreSQL enforces <code>GRANT</code>/<code>REVOKE</code> inside the DB server itself even if credentials leak.</td>
    </tr>
    <tr>
      <td><code>setAuthorizer</code> (blocking <code>users.password_hash</code>)</td>
      <td>Column-level <code>GRANT SELECT (id, email) ON users</code> <strong>or</strong> a <code>VIEW</code></td>
      <td>PostgreSQL does not "deny one column after granting the whole table" — either expose only a safe <code>VIEW</code> (like <code>v_booking_summary</code>) or explicitly grant <code>SELECT</code> on the safe columns only.</td>
    </tr>
  </tbody>
</table>

<h4>How you configure this in real PostgreSQL (Docker / VPS / Prisma)</h4>
<p>In PostgreSQL (covered deeply in <a href="/courses/postgresql">PostgreSQL</a> and <a href="/courses/prisma-orm">Prisma ORM</a>), least-privilege setup happens in <strong>two distinct phases</strong>. If you run <code>GRANT … ON bookings, users, audit_logs, v_booking_summary</code> before running migrations, PostgreSQL fails with <code>relation "bookings" does not exist</code> — and any new table created later by <code>labflow_migrator</code> would not automatically grant access to <code>labflow_app</code> unless you configure <code>ALTER DEFAULT PRIVILEGES</code>. Therefore: <strong>Step 1</strong> creates roles, sets timeouts/defaults, revokes <code>CREATE</code> on <code>public</code> (also the default from PostgreSQL 15) and optionally revokes <code>pg_sleep</code> once during provisioning; <strong>Step 2</strong> runs after migrations create tables/views (or as part of a post-migration script) to lock down append-only <code>audit_logs</code> and grant view access. Note that in PostgreSQL a <code>VIEW</code> executes with the <strong>view owner's</strong> permissions by default (<code>security_invoker = false</code>), so <code>labflow_reporter</code> can query <code>v_booking_summary</code> without needing direct <code>SELECT</code> rights on the underlying <code>bookings</code> table. <em>(Illustrative PostgreSQL SQL — not executed in this lesson; corresponds to the same three-role design as Demo 3 above.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL least-privilege setup (not executed in this lesson)</span>
<span class="tok-comment">-- === STEP 1: Run ONCE as admin/DBA when provisioning the labflow database (BEFORE migrations) ===</span>
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON DATABASE labflow FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION pg_catalog.pg_sleep(double precision) FROM PUBLIC;

<span class="tok-comment">-- 1. Migration role (ONLY used in CI/CD deploy step: prisma migrate deploy)</span>
CREATE ROLE labflow_migrator LOGIN PASSWORD 'replace_with_ci_secret_only';
GRANT CONNECT, CREATE ON DATABASE labflow TO labflow_migrator;
GRANT ALL ON SCHEMA public TO labflow_migrator;

<span class="tok-comment">-- 2. Runtime app role (used in web server DATABASE_URL: NO DROP, NO ALTER, NO TRUNCATE)</span>
CREATE ROLE labflow_app LOGIN PASSWORD 'replace_with_runtime_secret';
GRANT CONNECT ON DATABASE labflow TO labflow_app;
GRANT USAGE ON SCHEMA public TO labflow_app;
ALTER ROLE labflow_app SET statement_timeout = '5s';
ALTER ROLE labflow_app SET search_path = public;

<span class="tok-comment">-- Automatically grant CRUD (no DELETE/DDL) on FUTURE tables/sequences created by labflow_migrator</span>
ALTER DEFAULT PRIVILEGES FOR ROLE labflow_migrator IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE ON TABLES TO labflow_app;
ALTER DEFAULT PRIVILEGES FOR ROLE labflow_migrator IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO labflow_app;

<span class="tok-comment">-- 3. Read-only reporting role (ONLY sees safe reporting view, never users.password_hash)</span>
CREATE ROLE labflow_reporter LOGIN PASSWORD 'replace_with_reporter_secret';
GRANT CONNECT ON DATABASE labflow TO labflow_reporter;
GRANT USAGE ON SCHEMA public TO labflow_reporter;
ALTER ROLE labflow_reporter SET default_transaction_read_only = on;
ALTER ROLE labflow_reporter SET statement_timeout = '5s';

<span class="tok-comment">-- === STEP 2: Run AFTER migrations create tables &amp; views (as labflow_migrator or admin) ===</span>
<span class="tok-comment">-- Explicit grants if tables already existed before ALTER DEFAULT PRIVILEGES:</span>
GRANT SELECT, INSERT, UPDATE ON bookings, users TO labflow_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO labflow_app;

<span class="tok-comment">-- Lock audit_logs to append-only (revoke UPDATE inherited from default privileges!)</span>
REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs FROM labflow_app;
GRANT SELECT, INSERT ON audit_logs TO labflow_app;

<span class="tok-comment">-- Grant reporter SELECT on the view only (view runs with owner privileges,</span>
<span class="tok-comment">-- so labflow_reporter needs NO direct privilege on bookings or users)</span>
GRANT SELECT ON v_booking_summary TO labflow_reporter;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — putting <code>postgres</code> superuser (or the Prisma migration user) in your production runtime <code>.env</code>.</strong> During local Docker Compose development, almost every starter template sets <code>DATABASE_URL="postgresql://postgres:postgres@db:5432/app"</code> so <code>prisma migrate dev</code> works out of the box. If you copy that habit to production on your VPS, your live Express server owns the entire Postgres cluster! Keep <code>DIRECT_MIGRATION_URL</code> (with <code>labflow_migrator</code>) strictly inside your deploy pipeline, and run your live container with <code>labflow_app</code>.</p></div>

<h3>In Spring Boot / Java: Bean Validation, Thymeleaf/OWASP Encoder, and split Flyway credentials</h3>
<p>Because you are also studying Spring Boot (<a href="/courses/spring-boot">Spring Boot</a>), here is how the exact same three layers map cleanly onto Java:</p>
<ul>
  <li><strong>Layer 1 (Validate):</strong> Java's <strong>Bean Validation</strong> (<code>jakarta.validation</code>) uses annotations directly on a <code>record</code> DTO (a compact immutable data class in modern Java), and placing <code>@Valid</code> before <code>@RequestBody</code> tells Spring MVC to reject malformed requests with HTTP 400 automatically before your controller body runs. Add <code>spring.jackson.deserialization.fail-on-unknown-properties=true</code> in <code>application.yml</code> to reject unknown JSON keys (just like Zod v4 <code>z.strictObject()</code> / v3 <code>.strict()</code>!), and annotate boolean validation helpers like <code>isTimeRangeValid()</code> with <code>@JsonIgnore</code> so Jackson does not treat them as JSON properties.</li>
  <li><strong>Layer 2 (Encode):</strong> in Thymeleaf templates, always use <code>th:text="&#36;{name}"</code> (auto-escapes HTML) and avoid <code>th:utext</code> (unescaped raw HTML). When building HTML/attributes/URLs manually in Java code, use the <strong>OWASP Java Encoder</strong> (<code>Encode.forHtml</code>, <code>Encode.forHtmlAttribute</code>, <code>Encode.forUriComponent</code>).</li>
  <li><strong>Layer 3 (Least privilege):</strong> Spring Boot natively separates runtime credentials (<code>spring.datasource.username=labflow_app</code>) from database migration credentials (<code>spring.flyway.user=labflow_migrator</code>), so your live JVM never holds DDL rights!</li>
</ul>
<p><em>(Illustrative Spring Boot / Java snippet — not executed in this lesson; equivalent to Demos 1–3 above.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot DTO + Controller + application.yml (not executed in this lesson)</span>
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.owasp.encoder.Encode;
import org.springframework.web.bind.annotation.*;

public record CreateBookingRequest(
    @NotBlank @Pattern(regexp = "^[A-Z][0-9]{3}$") String roomCode,
    @NotBlank @Size(min = 2, max = 60) String studentName,
    @Min(1) @Max(40) int seatCount,
    @Min(7) @Max(21) int startHour,
    @Min(7) @Max(21) int endHour,
    @Size(max = 200) String note
) {
    <span class="tok-comment">// Semantic validation across two fields (@JsonIgnore stops Jackson treating isXxx() as a JSON property)</span>
    @JsonIgnore
    @AssertTrue(message = "endHour must be greater than startHour")
    public boolean isTimeRangeValid() {
        return endHour &gt; startHour;
    }
}

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    @PostMapping
    public String previewSafe(@Valid @RequestBody CreateBookingRequest req) {
        <span class="tok-comment">// Store req raw via Spring Data JPA / PreparedStatement; encode ONLY for HTML output</span>
        return "&lt;p&gt;" + Encode.forHtml(req.studentName()) + "&lt;/p&gt;";
    }
}

<span class="tok-comment">// In application.yml: reject unknown fields + split runtime vs. Flyway migration DB users</span>
<span class="tok-comment">// spring.jackson.deserialization.fail-on-unknown-properties: true</span>
<span class="tok-comment">// spring.datasource.username: labflow_app</span>
<span class="tok-comment">// spring.flyway.user: labflow_migrator</span></code></pre>

<h3>The attacker's view: chaining failures, real-world breaches, and student project lessons</h3>
<p>Real attackers rarely win because of one tiny isolated bug — they win when <strong>one input bug meets a missing second layer</strong>. Consider two famous, documented breaches:</p>
<ul>
  <li><strong>Equifax (2017 — CVE-2017-5638, Apache Struts 2):</strong> attackers exploited an input-parsing vulnerability (OGNL expression injection) in the HTTP <code>Content-Type</code> header of Apache Struts 2 to execute commands on a public-facing portal. What turned one web-server vulnerability into one of the most damaging data breaches in history was the breakdown of <em>defence in depth</em> behind it: delayed patching, weak internal network segmentation, accessible database credentials, and broad database access let attackers move from one web portal into dozens of backend databases containing sensitive personal records.</li>
  <li><strong>Capital One (2019 — AWS WAF bypass + SSRF + overly broad IAM role):</strong> an attacker bypassed the perimeter firewall and exploited Server-Side Request Forgery (SSRF — covered in detail in <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Lesson 6.1</a>) on an EC2 instance to fetch temporary credentials from the AWS metadata service. The decisive blast-radius multiplier was a violation of <strong>Least Privilege</strong>: the IAM role attached to that single EC2 server had permissions far broader than its job required, allowing the attacker to list and synchronize sensitive S3 buckets.</li>
</ul>

<div class="note-ct"><strong>Lessons from a real student production project (internal bug log):</strong> two real issues caught before exploitation illustrate Layer 1 and Layer 2 directly:
<ul>
  <li><em>15/11/2026 — Registration form vs. server mismatch:</em> the mobile app's sign-up screen only checked <code>count &gt;= 8</code> and enabled the submit button for 8-character passwords, while the server's <code>auth.routes.ts /register</code> actually enforced 12 characters plus uppercase, lowercase, digit, and symbol. The server's rule held the line — proving <strong>server-side validation is the single source of truth</strong>, and the client had to be updated to reuse the exact same rule rather than invent its own threshold.</li>
  <li><em>14/11/2026 — Bypassed upload choke point (caught while writing the Object Storage course and reproduced on a local MinIO lab; no production exploitation observed):</em> two presigned-URL upload paths signed whatever <code>Content-Type</code> the client declared without passing through the shared <code>assertSafeUploadType</code> check, allowing active files (HTML/SVG/JS) to be stored with executable MIME types. The fix routed every upload path through a single <code>safePresignContentType()</code> helper that downgrades active content types (by MIME type or extension) to <code>application/octet-stream</code> before signing — a textbook combination of <strong>centralized validation</strong> and <strong>safe output context handling</strong>.</li>
</ul></div>

<p>Here is how all four lessons of Chapter 1 fit together before you tackle the Chapter 1 Lab and move into Chapter 2 (XSS) and Chapter 3 (Broken Access Control):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">1.1 SQL Injection</a></div><div class="lz-nsub">Separate SQL code from data using parameterized queries (<code>$1</code>, <code>?</code>, Prisma <code>$queryRaw</code>) and allowlist identifiers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">1.2 NoSQL &amp; ORM Injection</a></div><div class="lz-nsub">Enforce runtime types so client objects like <code>{"$ne": ""}</code> or arbitrary ORM filter trees never enter queries.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3 Command &amp; Path Traversal</a></div><div class="lz-nsub">Avoid OS shells (<code>execFile</code> + <code>shell: false</code> + <code>--</code>) and confine file paths with <code>path.resolve</code> + <code>realpathSync</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">1.4 Defence in Depth (this lesson)</div><div class="lz-nsub">Stack server-side allowlist validation, context-aware output encoding, and least-privilege DB roles (<code>app_rw</code> / <code>reporter_ro</code> / <code>migrator</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Next: <a href="/courses/web-security/learn?lessonSlug=sec-1-5-lab">Lab 1</a> &rarr; <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Ch. 2 XSS</a> &rarr; <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Ch. 3 Access Control</a></div><div class="lz-nsub">Apply all four lessons in the Chapter 1 lab, then dive deep into browser XSS/CSP and record-level authorization.</div></div></div>
</div>

<h3>Detecting weak layers and locking fixes with automated regression tests</h3>
<p>How do engineers verify that all three defence-in-depth layers actually exist in a real codebase?</p>
<ul>
  <li><strong>Manual boundary testing (curl / Burp Repeater):</strong> send unexpected JSON types (<code>{"roomCode": {"$ne": ""}}</code>), extra fields (<code>"role": "admin"</code>), negative numbers, reversed date/hour ranges, payloads over your size limit, legitimate quotes (<code>O'Brien</code>), <code>javascript:alert(1)</code> URLs, and <code>=CMD</code> strings for CSV exports.</li>
  <li><strong>Database privilege audit:</strong> in PostgreSQL <code>psql</code>, run <code>&#92;du</code> to verify your app role does <em>not</em> have <code>Superuser</code>, <code>Create role</code>, or <code>Create DB</code>, and query <code>information_schema.role_table_grants</code> to confirm <code>labflow_app</code> has no <code>DELETE</code>/<code>UPDATE</code> on <code>audit_logs</code> and <code>labflow_reporter</code> can read only safe views.</li>
  <li><strong>Static &amp; dynamic scanners in CI:</strong> tools like <strong>Semgrep</strong> and <strong>CodeQL</strong> flag routes missing validation middleware or using raw queries, while <strong>OWASP ZAP</strong> fuzzes inputs automatically (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>).</li>
</ul>
<p>Best of all, lock all three layers into automated tests using Node's built-in <code>node:test</code> runner so a future refactor can never silently weaken them:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 04-test-hoi-quy-phong-thu.mjs and run: node --test 04-test-hoi-quy-phong-thu.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync, constants } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ALLOWED_KEYS = new Set([
  'roomCode',
  'studentName',
  'seatCount',
  'startHour',
  'endHour',
  'note',
]);

function validateBookingStrict(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'BODY_MUST_BE_OBJECT' };
  }
  const unknown = Object.keys(body).filter((k) =&gt; !ALLOWED_KEYS.has(k));
  if (unknown.length &gt; 0) return { ok: false, error: 'UNKNOWN_FIELDS' };

  if (typeof body.roomCode !== 'string' || typeof body.studentName !== 'string') {
    return { ok: false, error: 'INVALID_STRING_TYPES' };
  }
  const roomCode = body.roomCode.normalize('NFC').trim().toUpperCase();
  const studentName = body.studentName.normalize('NFC').trim();
  if (body.note !== undefined &amp;&amp; typeof body.note !== 'string') {
    return { ok: false, error: 'NOTE_MUST_BE_STRING' };
  }
  const note = (body.note ?? '').normalize('NFC').trim();

  if (!/^[A-Z][0-9]{3}$/.test(roomCode)) return { ok: false, error: 'INVALID_ROOM_CODE' };
  if (!/^[&#92;p{L}&#92;s'-]{2,60}$/u.test(studentName)) return { ok: false, error: 'INVALID_STUDENT_NAME' };
  if (note.length &gt; 200) return { ok: false, error: 'NOTE_TOO_LONG' };
  if (!Number.isInteger(body.seatCount) || body.seatCount &lt; 1 || body.seatCount &gt; 40) {
    return { ok: false, error: 'INVALID_SEAT_COUNT' };
  }
  if (
    !Number.isInteger(body.startHour) ||
    !Number.isInteger(body.endHour) ||
    body.startHour &lt; 7 ||
    body.endHour &gt; 21 ||
    body.endHour &lt;= body.startHour
  ) {
    return { ok: false, error: 'INVALID_HOURS' };
  }
  return { ok: true, booking: { roomCode, studentName, seatCount: body.seatCount, startHour: body.startHour, endHour: body.endHour, note } };
}

function encodeHtml(str) {
  return String(str)
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

function safeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl));
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
  } catch {
    return null;
  }
}

function encodeCsvCell(value) {
  let text = String(value);
  if (/^[=+&#92;-@&#92;t&#92;r]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

function createTempDb() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-did-test-'));
  const file = path.join(dir, 'test.sqlite');
  const db = new DatabaseSync(file);
  db.exec(&#96;
    CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, password_hash TEXT);
    CREATE TABLE bookings (id INTEGER PRIMARY KEY, room TEXT, student TEXT);
    CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, action TEXT);
    CREATE VIEW v_booking_summary AS SELECT room, COUNT(*) AS total FROM bookings GROUP BY room;
    INSERT INTO users (email, password_hash) VALUES ('admin@labflow.local', '$argon2id$secret');
    INSERT INTO bookings (room, student) VALUES ('B301', 'An');
    INSERT INTO audit_logs (action) VALUES ('BOOT');
  &#96;);
  db.close();
  return { dir, file };
}

test('Layer 1: strict validator accepts O&#92;'Brien and rejects unknown fields / bad ranges', () =&gt; {
  const okRes = validateBookingStrict({
    roomCode: 'b301',
    studentName: "Liam O'Brien",
    seatCount: 5,
    startHour: 9,
    endHour: 11,
    note: 'Demo',
  });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.booking.roomCode, 'B301');

  assert.equal(
    validateBookingStrict({
      roomCode: 'B301',
      studentName: 'An',
      seatCount: 5,
      startHour: 9,
      endHour: 11,
      role: 'admin',
    }).error,
    'UNKNOWN_FIELDS'
  );
  assert.equal(
    validateBookingStrict({
      roomCode: 'B301',
      studentName: 'An',
      seatCount: -1,
      startHour: 9,
      endHour: 11,
    }).error,
    'INVALID_SEAT_COUNT'
  );
});

test('Layer 2: context-aware encoders neutralize HTML, javascript: URL, and CSV formula', () =&gt; {
  assert.equal(encodeHtml('&lt;img src=x onerror=alert(1)&gt;'), '&amp;lt;img src=x onerror=alert(1)&amp;gt;');
  assert.equal(safeHttpUrl('javascript:alert(1)'), null);
  assert.equal(safeHttpUrl('https://labflow.local/rooms?q=B301'), 'https://labflow.local/rooms?q=B301');
  assert.equal(encodeCsvCell("=CMD|' /C calc'!A0"), &#96;"'=CMD|' /C calc'!A0"&#96;);
});

test('Layer 3a: app_rw allows normal INSERT but blocks DROP TABLE and DELETE audit_logs', () =&gt; {
  const { dir, file } = createTempDb();
  const appDb = new DatabaseSync(file);
  appDb.setAuthorizer((action, arg1) =&gt; {
    if (action === constants.SQLITE_DROP_TABLE || action === constants.SQLITE_ALTER_TABLE) {
      return constants.SQLITE_DENY;
    }
    if ((action === constants.SQLITE_DELETE || action === constants.SQLITE_UPDATE) &amp;&amp; arg1 === 'audit_logs') {
      return constants.SQLITE_DENY;
    }
    return constants.SQLITE_OK;
  });
  try {
    appDb.prepare('INSERT INTO bookings (room, student) VALUES (?, ?)').run('C105', 'Minh');
    appDb.prepare('INSERT INTO audit_logs (action) VALUES (?)').run('BOOK_C105');
    assert.throws(() =&gt; appDb.exec('DROP TABLE audit_logs'), /not authorized/);
    assert.throws(() =&gt; appDb.exec('DELETE FROM audit_logs'), /not authorized/);
  } finally {
    appDb.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Layer 3b: reporter_ro allows summary view SELECT but blocks writes and password_hash reads', () =&gt; {
  const { dir, file } = createTempDb();
  const roDb = new DatabaseSync(file, { readOnly: true });
  roDb.setAuthorizer((action, arg1, arg2) =&gt; {
    if (action === constants.SQLITE_READ &amp;&amp; arg1 === 'users' &amp;&amp; arg2 === 'password_hash') {
      return constants.SQLITE_DENY;
    }
    return constants.SQLITE_OK;
  });
  try {
    const rows = roDb.prepare('SELECT room, total FROM v_booking_summary WHERE room = ?').all('B301');
    assert.equal(rows[0].total, 1);
    assert.throws(() =&gt; roDb.exec("UPDATE bookings SET student = 'X'"), /readonly/);
    assert.throws(
      () =&gt; roDb.prepare('SELECT email, password_hash FROM users').all(),
      /prohibited/
    );
  } finally {
    roDb.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});</code></pre>

<div class="out">✔ Layer 1: strict validator accepts O'Brien and rejects unknown fields / bad ranges (0.699834ms)
✔ Layer 2: context-aware encoders neutralize HTML, javascript: URL, and CSV formula (0.134416ms)
✔ Layer 3a: app_rw allows normal INSERT but blocks DROP TABLE and DELETE audit_logs (6.896583ms)
✔ Layer 3b: reporter_ro allows summary view SELECT but blocks writes and password_hash reads (3.457834ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 72.339417</div>

<h3>How engineering teams do this at work</h3>
<p>In production Node.js and Spring Boot teams, reviewers check these concrete habits on every pull request:</p>
<ul>
  <li><strong>One shared validation choke point:</strong> every route uses a schema validator (Zod / Joi / Jakarta Bean Validation) with strict unknown-key rejection and request body size limits (<a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Lesson 6.4</a> covers payload &amp; regex DoS limits).</li>
  <li><strong>Clean error responses:</strong> return HTTP <code>400</code> with a safe field-level message (never raw SQL stack traces or internal schema names — see <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Lesson 9.1</a>).</li>
  <li><strong>Zero pre-encoding in the database:</strong> store raw validated strings via parameterized queries; let the view layer (React JSX, Thymeleaf <code>th:text</code>, CSV exporter, URL builder) encode for its own context.</li>
  <li><strong>Split database credentials across environments:</strong> CI/CD holds the <code>migrator</code> credential for schema migrations; the live web container runs with <code>app_rw</code>; reporting/BI services run with <code>reporter_ro</code> (often pointed at a read replica) with <code>statement_timeout</code> enabled.</li>
</ul>

<h4>Right fixes vs. "looks safe" half-measures</h4>
<table>
  <thead>
    <tr>
      <th>Approach</th>
      <th>Verdict</th>
      <th>Why</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Server-side schema allowlist (Zod / Bean Validation) + semantic checks + <code>z.strictObject()</code> / <code>.strict()</code></strong></td>
      <td><strong>Correct (Layer 1)</strong></td>
      <td>Enforces runtime types, bounds, Unicode normalization, business invariants, and blocks unexpected fields.</td>
    </tr>
    <tr>
      <td><strong>Client-only validation or denylist banning <code>'</code>, <code>--</code>, <code>&lt;script&gt;</code></strong></td>
      <td><strong>Insufficient</strong></td>
      <td>Client checks are skipped by <code>curl</code>; denylists break real names (<code>O'Brien</code>) and miss <code>&lt;img onerror&gt;</code>, fullwidth Unicode, and logic bugs.</td>
    </tr>
    <tr>
      <td><strong>Store raw via parameters + encode right before each output sink (HTML / quoted attr / URL / CSV)</strong></td>
      <td><strong>Correct (Layer 2)</strong></td>
      <td>Prevents injection across every consumer while preserving clean search, mobile APIs, and exports without double-encoding.</td>
    </tr>
    <tr>
      <td><strong>HTML-encode <code>req.body</code> in middleware before saving to DB</strong></td>
      <td><strong>Anti-pattern</strong></td>
      <td>Breaks DB search, corrupts non-HTML clients (iOS/PDF), causes <code>&amp;amp;#39;</code> double-encoding in React, and misses <code>javascript:</code> URLs.</td>
    </tr>
    <tr>
      <td><strong>Separate <code>migrator</code>, <code>app_rw</code> (append-only audit logs), and <code>reporter_ro</code> (views + timeout)</strong></td>
      <td><strong>Correct (Layer 3)</strong></td>
      <td>Limits blast radius at the database engine itself even if an injection bug or zero-day reaches SQL.</td>
    </tr>
    <tr>
      <td><strong>Running production app with <code>postgres</code> superuser or <code>GRANT ALL PRIVILEGES</code></strong></td>
      <td><strong>Dangerous</strong></td>
      <td>One injection bug allows <code>DROP TABLE</code>, wiping audit logs, dumping every schema, or OS command execution via <code>COPY TO PROGRAM</code>.</td>
    </tr>
  </tbody>
</table>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"What is the difference between Input Validation, Sanitization, and Output Encoding — and why can't you just do one of them?"</strong><br>
  <em>Short answer:</em> <strong>Input validation</strong> accepts or rejects incoming data at the server boundary against types, allowlists, ranges, and business rules. <strong>Output encoding</strong> converts special characters right before a specific output sink (HTML, quoted attribute, URL, JSON, CSV) without changing the stored meaning. <strong>Sanitization</strong> strips dangerous tags/attributes from rich HTML/Markdown when formatting must be preserved. You need validation + parameterization/encoding together because valid business input (like <code>O'Brien</code> or <code>A&amp;B &lt;2M</code>) still contains characters that are dangerous if dropped raw into SQL or HTML.</li>
  <li><strong>"Why is HTML-encoding user input before saving it to the database considered an anti-pattern?"</strong><br>
  <em>Short answer:</em> At storage time, you do not know every future output context. Pre-encoding into HTML entities breaks SQL <code>LIKE</code> search and sorting, renders literal <code>&amp;#39;</code> in mobile apps or CSV exports, causes double-encoding (<code>&amp;amp;#39;</code>) when React/Next.js auto-escapes, and does not protect non-HTML sinks like <code>href="javascript:..."</code> or CSV formulas. Store raw data safely via parameterized queries and encode right before rendering for each specific context.</li>
  <li><strong>"If we already use Prisma parameterized queries everywhere, why bother creating separate least-privilege PostgreSQL roles?"</strong><br>
  <em>Short answer:</em> Defence in depth assumes any single layer can fail — a teammate might later add <code>$queryRawUnsafe</code> for a complex report, a third-party dependency might have a vulnerability, or a DB credential might leak. Splitting <code>migrator</code> (CI-only DDL), <code>app_rw</code> (no <code>DROP</code>/<code>ALTER</code>, append-only <code>audit_logs</code>), and <code>reporter_ro</code> (read-only views, no <code>password_hash</code>, with <code>statement_timeout</code>) contains the blast radius inside PostgreSQL itself.</li>
  <li><strong>"A developer says their export-to-CSV feature is safe because they ran <code>encodeHtml</code> on every cell. What is wrong with that?"</strong><br>
  <em>Short answer:</em> Wrong context! Spreadsheets like Excel interpret cells starting with <code>=</code>, <code>+</code>, <code>-</code>, or <code>@</code> as formulas (CSV Formula Injection), and <code>encodeHtml</code> does not alter <code>=CMD|...</code> at all. CSV export requires neutralizing leading formula characters (such as prefixing <code>'</code>) and proper RFC 4180 quoting (<code>""</code>).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Create a folder named <code>defence-in-depth-lab</code> on your machine, copy <code>01-validate-allowlist-va-bay.mjs</code> and <code>02-encode-theo-ngu-canh.mjs</code>, and run both with <code>node</code>. Observe how the denylist rejects <code>O'Brien</code> while missing <code>role: 'admin'</code>, and how pre-encoding breaks the SQLite <code>LIKE</code> search.</li>
  <li>Copy and run <code>03-quyen-toi-thieu-db.mjs</code>. Watch <code>audit_logs</code> disappear under the overprivileged connection, then stay completely intact under <code>app_rw</code> and <code>reporter_ro</code>.</li>
  <li>Copy <code>04-test-hoi-quy-phong-thu.mjs</code> and run <code>node --test 04-test-hoi-quy-phong-thu.mjs</code> to confirm all 4 starter tests pass.</li>
  <li>In <code>04-test-hoi-quy-phong-thu.mjs</code>, add a 5th <code>test(...)</code> that verifies three edge cases together: (a) <code>validateBookingStrict</code> rejects a NoSQL-style object in <code>note</code> (<code>{ $ne: '' }</code>) with <code>'NOTE_MUST_BE_STRING'</code>, (b) <code>safeHttpUrl('data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;')</code> returns <code>null</code>, and (c) <code>encodeCsvCell('+1+1')</code> returns <code>"'+1+1"</code>. Re-run <code>node --test 04-test-hoi-quy-phong-thu.mjs</code>.</li>
</ol>
<p><strong>Done when:</strong> <code>node --test 04-test-hoi-quy-phong-thu.mjs</code> prints <code>tests 5</code>, <code>pass 5</code>, <code>fail 0</code>, and every layer (validation, encoding, least-privilege DB) is verified automatically.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Defence in Depth</span><span class="v">Stacking multiple independent security controls (validation, safe APIs/encoding, least privilege, logging) so a failure in one layer does not compromise the whole system.</span></div>
  <div class="kv"><span class="k">Input Validation (CWE-20)</span><span class="v">Checking incoming data on the server for runtime type, canonical form, allowlist syntax, length/range limits, unknown keys, and business semantics before processing.</span></div>
  <div class="kv"><span class="k">Canonicalization / Normalization</span><span class="v">Converting equivalent representations (whitespace, Unicode <code>NFC</code>, single URL decode) into one standard form <em>before</em> running validation checks.</span></div>
  <div class="kv"><span class="k">Context-Aware Output Encoding (CWE-116)</span><span class="v">Escaping or neutralizing special characters right before sending data to a specific destination (HTML body, quoted attribute, URL, JSON, CSV) without altering stored data.</span></div>
  <div class="kv"><span class="k">Double Encoding</span><span class="v">A bug caused by encoding data before saving it to the database and then encoding it a second time on output (turning <code>'</code> into <code>&amp;amp;#39;</code>) while breaking DB search.</span></div>
  <div class="kv"><span class="k">CSV Formula Injection</span><span class="v">Malicious spreadsheet formulas beginning with <code>=</code>, <code>+</code>, <code>-</code>, or <code>@</code> exported into CSV files that can execute when opened in Excel or Calc.</span></div>
  <div class="kv"><span class="k">Principle of Least Privilege (CWE-250)</span><span class="v">Granting every database role, service account, or process only the minimum tables, operations, and views required for its job — never superuser in runtime.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Defence in depth</strong> means never betting the entire system on one check: stack server-side input validation, sink-specific parameterization/encoding, least-privilege DB roles, and monitoring.</li>
  <li><strong>Input validation</strong> must run on the server using strict allowlists, runtime type checks, Unicode normalization before validation, length/range bounds, unknown-key rejection, and business semantic checks — never rely on client-only checks or brittle denylists.</li>
  <li>Validation shrinks the attack surface, but <strong>cannot replace parameterization or output encoding</strong> because legitimate business inputs (like <code>O'Brien</code> or <code>A&amp;B</code>) contain punctuation that is special to SQL or HTML.</li>
  <li><strong>Store raw data safely via parameterized queries and encode right before each output sink</strong> (HTML body, quoted attributes, URL protocol allowlist + <code>encodeURIComponent</code>, JSON, CSV formula neutralization) — never HTML-encode before saving to the database.</li>
  <li><strong>Least privilege in PostgreSQL</strong> separates <code>migrator</code> (CI-only DDL), <code>app_rw</code> (CRUD without <code>DROP</code>/<code>ALTER</code>, append-only <code>audit_logs</code>), and <code>reporter_ro</code> (read-only views hiding <code>password_hash</code>, with <code>statement_timeout</code>) to contain blast radius even when a bug slips through.</li>
  <li>Lock all three layers into automated <code>node --test</code> regression tests and CI privilege checks before moving to the Chapter 1 lab.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Input Validation Cheat Sheet</span><span class="lc-sub">Official developer checklist covering allowlists, syntactic vs. semantic validation, canonicalization, and why validation does not replace output encoding.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Injection Prevention Cheat Sheet</span><span class="lc-sub">Cross-technology defence reference combining safe APIs, input validation, context encoding, and least privilege across SQL, NoSQL, LDAP, and OS commands.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/20.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-20: Improper Input Validation</span><span class="lc-sub">Formal weakness definition used by CVE advisories and SAST scanners for missing or flawed input validation boundaries.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/250.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-250: Execution with Unnecessary Privileges</span><span class="lc-sub">Reference explaining why running apps or database connections with excessive privileges multiplies the impact of every other bug.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 1.5 — Chapter 1 Lab + Project Milestone 1</span><span class="lc-sub">Put SQLi, NoSQLi, Command/Path, and Defence in Depth together by hardening a mini backend and applying Chapter 1 to your course project.</span></span>
</a>
<a class="link-card" href="/courses/postgresql">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Related course: PostgreSQL</span><span class="lc-sub">Go deeper on PostgreSQL roles, GRANT/REVOKE, views, schemas, and production database hardening.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Injection</span>
<h2>Đừng bao giờ đặt cược cả hệ thống vào một ổ khoá: ghép kiểm hợp lệ, mã hoá theo ngữ cảnh và tài khoản CSDL quyền tối thiểu</h2>
<p class="lead">Qua <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>, <a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Bài 1.2</a> và <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a>, bạn đã lần lượt thấy và vá SQL injection, NoSQL/ORM injection, chèn lệnh hệ thống và đi ngược thư mục. Nhưng khi đi làm thật, con người vẫn sẽ có lúc sơ suất: một PR làm vội trước hạn nộp quên tham số hoá, một thư viện bên thứ ba dính lỗi ngày-không (zero-day), hoặc một nhánh API mới bỏ qua hàm kiểm tra chung. Bài này chốt lại toàn bộ Chương 1 bằng tư duy <strong>Defence in Depth (phòng thủ nhiều lớp)</strong>: bạn sẽ tự tay chạy ba lớp độc lập trên máy mình — kiểm tra hợp lệ đầu vào chặt chẽ (<strong>Validate</strong>), mã hoá đầu ra đúng ngữ cảnh (<strong>Encode</strong>), và phân tách tài khoản CSDL quyền tối thiểu (<strong>Least Privilege</strong>) — kèm mã tương đương cho Express/Zod, PostgreSQL và Spring Boot.</p>

<div class="callout warn"><strong>Ranh giới đạo đức &amp; ánh xạ OWASP:</strong> mọi demo trong bài chạy hoàn toàn trên CSDL tạm trong bộ nhớ hoặc thư mục tạm do chính script Node.js trên máy bạn tạo ra rồi tự xoá (tuyệt đối không thử lên máy chủ thật ngoài <code>127.0.0.1</code> như luật đã thống nhất ở <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a>). Trong OWASP Top 10, phòng thủ nhiều lớp cho dữ liệu vào gia cố trực tiếp cho <strong>A05:2025 Injection</strong> (trước là <strong>A03:2021 Injection</strong>), <strong>A06:2025 Insecure Design</strong> (Thiết kế thiếu an toàn — trước là <strong>A04:2021</strong>), <strong>A02:2025 Security Misconfiguration</strong> (Cấu hình bảo mật sai — trước là <strong>A05:2021</strong>) và <strong>A01:2025 Broken Access Control</strong> (Phân quyền hỏng — cũng là <strong>A01:2021</strong>), đồng thời xử lý ba nhóm lỗi chuẩn <strong>CWE-20</strong> (kiểm hợp lệ đầu vào không đúng cách), <strong>CWE-116</strong> (mã hoá/thoát ký tự đầu ra sai cách) và <strong>CWE-250</strong> (chạy với đặc quyền dư thừa).</div>

<h3>Vì sao một lớp phòng thủ không bao giờ là đủ: mô hình Phô mai Thuỵ Sĩ</h3>
<p>Hãy liên tưởng tới cách một ngân hàng thật giữ tiền mặt. Thứ nhất, bảo vệ ngoài cửa kiểm tra giấy tờ và túi xách (<strong>Input Validation — kiểm tra hợp lệ đầu vào</strong>). Thứ hai, giao dịch viên nhận phiếu qua khay kính riêng và chỉ thao tác theo đúng ô số liệu trên phiếu, không bao giờ đưa bàn phím mở két cho khách tự bấm (<strong>Parameterization &amp; Context-Aware Encoding — tham số hoá và mã hoá đúng ngữ cảnh</strong>). Thứ ba, ngăn kéo của giao dịch viên chỉ có lượng tiền đủ chi trong ngày, tuyệt đối không có mã mở két tổng của ngân hàng (<strong>Principle of Least Privilege — nguyên tắc quyền tối thiểu</strong>). Thứ tư, camera ghi lại toàn bộ quầy giao dịch để phát hiện bất thường và báo động kịp thời (<strong>Logging &amp; Monitoring — ghi log và giám sát</strong>, học kỹ ở Chương 9).</p>
<p>Trong kỹ thuật bảo mật, tư duy đó gọi là <strong>Defence in Depth (phòng thủ nhiều lớp)</strong> — thường minh hoạ bằng <em>Swiss Cheese model (mô hình Phô mai Thuỵ Sĩ)</em> của James Reason. Mỗi lớp phòng thủ đơn lẻ đều giống một lát phô mai có vài lỗ nhỏ: một tình huống biên chưa ai lường trước, một thành viên nhóm viết vội tối thứ Sáu bỏ quên middleware kiểm tra, hay lỗ hổng nằm trong thư viện bạn cài từ npm. Khi bạn xếp nhiều lớp <em>độc lập nhau</em> nối tiếp nhau, gói tấn công lọt qua lỗ thủng của lớp trước sẽ đụng phải bức tường đặc của lớp sau. Ngay cả khi dữ liệu độc lọt qua bước kiểm hợp lệ <em>và</em> đụng đúng một câu SQL viết ẩu ở tuyến báo cáo, tài khoản CSDL chỉ-đọc (read-only) vẫn chặn đứng việc xoá bảng hay đọc trộm mật khẩu đã băm.</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-4-phong-thu-a1.webp?v=2" alt="Minh hoạ mô hình phòng thủ nhiều lớp với ba rào chắn nối tiếp: gói tấn công lọt qua một lớp vẫn bị chặn hoặc khoanh vùng sát thương ở các lớp phía sau trước khi chạm vào dữ liệu cốt lõi."></p>
<p><em>Hình trên:</em> ba lớp rào chắn độc lập bảo vệ lõi dữ liệu. Mũi tên tấn công thứ nhất bị chặn đứng ngay ở rây lọc kiểm hợp lệ đầu vào; mũi tên thứ hai lọt qua một khe hợp lệ nhỏ (ví dụ dấu câu hợp lệ trong tên người) nhưng bị bọc gọn an toàn ở lớp mã hoá theo ngữ cảnh; mũi tên thứ ba dù chạm tới một truy vấn có lỗi vẫn dội ngược khỏi vách ngăn quyền tối thiểu của CSDL nên bảng dữ liệu chính và nhật ký kiểm toán vẫn nguyên vẹn.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Rìa mạng &amp; Giới hạn</span><span class="lz-v">Giới hạn kích thước thân request (vd <code>express.json({ limit: '100kb' })</code>), đặt thời gian chờ (timeout) và bắt buộc HTTPS trước khi code nghiệp vụ chạy.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Kiểm hợp lệ (Validate)</span><span class="lz-v">Chuẩn hoá (<code>NFC</code>, <code>trim</code>), kiểm kiểu lúc chạy (runtime), danh sách trắng (allowlist), giới hạn độ dài/khoảng giá trị, từ chối trường lạ và kiểm luật nghiệp vụ ngay ở server.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · API an toàn &amp; Mã hoá (Encode)</span><span class="lz-v">Dùng truy vấn tham số hoá và API không qua shell khi gọi xuống dưới; áp <strong>mã hoá đúng ngữ cảnh</strong> ngay trước khi xuất ra HTML, URL, JSON hay CSV.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Quyền tối thiểu (Least Privilege)</span><span class="lz-v">Chạy API web bằng tài khoản CSDL bị giới hạn (<code>app_rw</code> / <code>reporter_ro</code> — không bao giờ dùng superuser) và container không phải <code>root</code> để thu nhỏ bán kính sát thương (blast radius).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 5 · Phát hiện &amp; Cảnh báo</span><span class="lz-v">Ghi log khi lỗi kiểm hợp lệ hoặc lỗi từ chối quyền CSDL tăng vọt mà không làm lộ bí mật (<a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>).</span></div>
</div>

<h3>Lớp 1 — Kiểm tra hợp lệ đầu vào (Validate): danh sách trắng, chuẩn hoá và luật nghiệp vụ</h3>
<p>Hãy liên tưởng tới nhân viên kiểm vé ở cửa ra máy bay. Họ <em>không</em> cầm một cuốn sổ ghi "danh sách các nét mực kỳ lạ bị cấm lên máy bay" (<strong>Denylist — danh sách đen</strong>). Ngược lại, họ kiểm từng tiêu chí dương tính: mã đặt chỗ phải đúng 6 ký tự chữ in hoa và số, ngày bay khớp hôm nay, hành lý xách tay không vượt mức cân quy định, tên hành khách khớp danh sách chuyến bay. Đó chính là <strong>Allowlist validation (kiểm hợp lệ theo danh sách trắng)</strong>.</p>
<p>Khi xây backend API (như dự án <strong>LabFlow</strong> xuyên suốt khoá), lớp kiểm tra đầu vào vững chắc tuân theo năm nguyên tắc cụ thể:</p>
<ol>
  <li><strong>Luôn kiểm ở server (một nguồn sự thật duy nhất):</strong> form trên trình duyệt hay app điện thoại kiểm trước chỉ để giúp người dùng đỡ chờ; kẻ xấu luôn gọi thẳng HTTP API bằng <code>curl</code> hoặc Burp Suite và bỏ qua toàn bộ giao diện.</li>
  <li><strong>Kiểm kiểu dữ liệu lúc chạy (runtime type checking) trước tiên:</strong> như bạn đã thấy ở <a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Bài 1.2</a>, kiểu TypeScript biến mất hoàn toàn khi biên dịch sang JavaScript. Kẻ xấu có thể gửi <code>{"roomCode": {"$ne": ""}}</code> hoặc <code>{"seatCount": "10"}</code> nếu server không tự kiểm kiểu lúc chạy.</li>
  <li><strong>Canonicalization (chuẩn hoá về dạng duy nhất) TRƯỚC khi kiểm:</strong> cắt khoảng trắng thừa (<code>trim</code>), chuẩn hoá Unicode về <code>NFC</code> một lần duy nhất và tránh giải mã URL hai lần (double-decoding). Cần phân biệt rõ <code>NFC</code> với <code>NFKC</code>: <code>NFC</code> chỉ gộp chuỗi ký tự tổ hợp dấu về một mã điểm duy nhất (ví dụ gộp chữ <code>e</code> + dấu mũ + dấu ngã thành một ký tự <code>ễ</code> thống nhất để kiểm độ dài và regex nhất quán), chứ <em>không</em> đổi chữ toàn giác <code>Ｂ３０１</code> thành ASCII <code>B301</code> (chỉ <code>NFKC</code> mới làm phép gập tương thích đó). Với mã định danh chặt như <code>roomCode</code>, không nên âm thầm "sửa" dạng toàn giác sang <code>NFKC</code> rồi chấp nhận — hãy để danh sách trắng ASCII <code>/^[A-Z][0-9]{3}$/</code> từ chối thẳng.</li>
  <li><strong>Tách bạch kiểm cú pháp (Syntactic) và kiểm ngữ nghĩa (Semantic):</strong> <em>kiểm cú pháp</em> soi đúng hình dạng (<code>roomCode</code> khớp <code>/^[A-Z][0-9]{3}$/</code>, <code>seatCount</code> là số nguyên từ 1 đến 40, <code>note</code> tối đa 200 ký tự). <em>Kiểm ngữ nghĩa</em> soi đúng luật đời thật (<code>endHour &gt; startHour</code>, phòng đó có tồn tại và đang mở đặt lịch không).</li>
  <li><strong>Từ chối hoặc gọt bỏ trường lạ (unknown fields):</strong> nếu API đặt phòng chỉ nhận 6 trường mà client cố tình nhét thêm trường thứ 7 là <code>"role": "admin"</code>, chặn ngay với lỗi 400. Bước này đóng chặt cửa trước lỗi <strong>Gán hàng loạt (Mass Assignment</strong>, học kỹ ở <a href="/courses/web-security/learn?lessonSlug=sec-3-3-mass-assignment">Bài 3.3</a>) — xảy ra khi backend đẩy thẳng <code>req.body</code> vào ORM (ví dụ <code>prisma.user.update({ data: req.body })</code>), khiến trường lạ kẻ xấu nhét thêm như <code>role: "admin"</code> bị gán thẳng vào bản ghi người dùng trong CSDL.</li>
</ol>

<p><em>Giải thích cú pháp nhanh:</em> trong Demo 1 dưới đây, biểu thức chính quy <code>/^[&#92;p{L}&#92;s'-]{2,60}$/u</code> dùng tính năng <strong>Unicode property escape</strong> của JavaScript. Cờ <code>/u</code> ở cuối bật chế độ Unicode, còn <code>&#92;p{L}</code> đại diện cho "mọi chữ cái thuộc bất kỳ ngôn ngữ nào" — nhờ vậy cả <code>Liam O'Brien</code> lẫn tên tiếng Việt có dấu <code>Nguyễn Minh Cường</code> đều khớp gọn gàng mà bạn không phải liệt kê thủ công từng nguyên âm có dấu.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 01-validate-allowlist-va-bay.mjs và chạy: node 01-validate-allowlist-va-bay.mjs</span>

<span class="tok-comment">// --- 1. DANH SÁCH ĐEN NGÂY THƠ (yếu và chặn nhầm người dùng thật) ---</span>
function validateWithDenylist(body) {
  const raw = JSON.stringify(body);
  const banned = ["'", '--', ';', '&lt;script&gt;'];
  for (const token of banned) {
    if (raw.toLowerCase().includes(token)) {
      return { ok: false, error: &#96;BLOCKED_BY_DENYLIST (&#36;{token})&#96; };
    }
  }
  return { ok: true, booking: body };
}

<span class="tok-comment">// --- 2. DANH SÁCH TRẮNG CHẶT + CHUẨN HOÁ + KIỂM NGỮ NGHĨA ---</span>
const ALLOWED_KEYS = new Set([
  'roomCode',
  'studentName',
  'seatCount',
  'startHour',
  'endHour',
  'note',
]);
const ROOM_CODE_RE = /^[A-Z][0-9]{3}$/;
const NAME_RE = /^[&#92;p{L}&#92;s'-]{2,60}$/u;

function validateBookingStrict(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'BODY_MUST_BE_OBJECT' };
  }

  <span class="tok-comment">// Từ chối mọi trường lạ ngoài danh sách cho phép (giúp chặn mass assignment)</span>
  const unknownKeys = Object.keys(body).filter((k) =&gt; !ALLOWED_KEYS.has(k));
  if (unknownKeys.length &gt; 0) {
    return { ok: false, error: &#96;UNKNOWN_FIELDS: &#36;{unknownKeys.join(', ')}&#96; };
  }

  <span class="tok-comment">// Kiểm kiểu lúc chạy + chuẩn hoá (NFC + trim) TRƯỚC khi kiểm định dạng/độ dài</span>
  if (typeof body.roomCode !== 'string' || typeof body.studentName !== 'string') {
    return { ok: false, error: 'INVALID_STRING_TYPES' };
  }
  const roomCode = body.roomCode.normalize('NFC').trim().toUpperCase();
  const studentName = body.studentName.normalize('NFC').trim();
  const noteRaw = body.note === undefined ? '' : body.note;
  if (typeof noteRaw !== 'string') {
    return { ok: false, error: 'NOTE_MUST_BE_STRING' };
  }
  const note = noteRaw.normalize('NFC').trim();

  <span class="tok-comment">// Kiểm cú pháp theo danh sách trắng và giới hạn độ dài</span>
  if (!ROOM_CODE_RE.test(roomCode)) {
    return { ok: false, error: 'INVALID_ROOM_CODE' };
  }
  if (!NAME_RE.test(studentName)) {
    return { ok: false, error: 'INVALID_STUDENT_NAME' };
  }
  if (note.length &gt; 200) {
    return { ok: false, error: 'NOTE_TOO_LONG' };
  }

  <span class="tok-comment">// Kiểm số nguyên và khoảng giá trị chặt chẽ</span>
  const { seatCount, startHour, endHour } = body;
  if (!Number.isInteger(seatCount) || seatCount &lt; 1 || seatCount &gt; 40) {
    return { ok: false, error: 'INVALID_SEAT_COUNT' };
  }
  if (
    !Number.isInteger(startHour) ||
    !Number.isInteger(endHour) ||
    startHour &lt; 7 ||
    endHour &gt; 21
  ) {
    return { ok: false, error: 'HOUR_OUT_OF_RANGE' };
  }

  <span class="tok-comment">// Kiểm ngữ nghĩa: bất biến nghiệp vụ</span>
  if (endHour &lt;= startHour) {
    return { ok: false, error: 'END_HOUR_MUST_EXCEED_START_HOUR' };
  }

  return {
    ok: true,
    booking: { roomCode, studentName, seatCount, startHour, endHour, note },
  };
}

const cases = [
  {
    label: "Legitimate Irish name (O'Brien)",
    payload: {
      roomCode: 'b301',
      studentName: " Liam O'Brien ",
      seatCount: 6,
      startHour: 9,
      endHour: 11,
      note: 'SWP391 sprint demo',
    },
  },
  {
    label: 'Legitimate Vietnamese name',
    payload: {
      roomCode: 'A204',
      studentName: 'Nguyễn Minh Cường',
      seatCount: 4,
      startHour: 13,
      endHour: 15,
      note: 'OJT review',
    },
  },
  {
    label: 'Bypass denylist with img tag + negative seats + role=admin',
    payload: {
      roomCode: 'B301',
      studentName: 'Attacker',
      seatCount: -50,
      startHour: 16,
      endHour: 9,
      note: '&lt;img src=x onerror=alert(1)&gt;',
      role: 'admin',
    },
  },
  {
    label: 'Fullwidth Unicode roomCode (Ｂ３０１)',
    payload: {
      roomCode: '&#92;uFF22&#92;uFF13&#92;uFF10&#92;uFF11',
      studentName: 'Test User',
      seatCount: 5,
      startHour: 8,
      endHour: 10,
      note: 'Normal note',
    },
  },
  {
    label: 'Semantic bug: endHour (9) &lt;= startHour (16)',
    payload: {
      roomCode: 'B301',
      studentName: 'Minh Anh',
      seatCount: 5,
      startHour: 16,
      endHour: 9,
      note: 'Reversed time range',
    },
  },
  {
    label: 'Oversized note (250 chars &gt; 200 limit)',
    payload: {
      roomCode: 'B301',
      studentName: 'Minh Anh',
      seatCount: 5,
      startHour: 8,
      endHour: 10,
      note: 'A'.repeat(250),
    },
  },
];

console.log('=== A. NAIVE DENYLIST ===');
for (const c of cases) {
  const res = validateWithDenylist(c.payload);
  console.log(c.label, '=&gt;', res.ok ? 'ACCEPTED' : res.error);
}

console.log('&#92;n=== B. STRICT ALLOWLIST + SEMANTIC VALIDATOR ===');
for (const c of cases) {
  const res = validateBookingStrict(c.payload);
  console.log(
    c.label,
    '=&gt;',
    res.ok ? &#96;ACCEPTED (&#36;{JSON.stringify(res.booking)})&#96; : res.error
  );
}</code></pre>

<div class="out">=== A. NAIVE DENYLIST ===
Legitimate Irish name (O'Brien) =&gt; BLOCKED_BY_DENYLIST (')
Legitimate Vietnamese name =&gt; ACCEPTED
Bypass denylist with img tag + negative seats + role=admin =&gt; ACCEPTED
Fullwidth Unicode roomCode (Ｂ３０１) =&gt; ACCEPTED
Semantic bug: endHour (9) &lt;= startHour (16) =&gt; ACCEPTED
Oversized note (250 chars &gt; 200 limit) =&gt; ACCEPTED

=== B. STRICT ALLOWLIST + SEMANTIC VALIDATOR ===
Legitimate Irish name (O'Brien) =&gt; ACCEPTED ({"roomCode":"B301","studentName":"Liam O'Brien","seatCount":6,"startHour":9,"endHour":11,"note":"SWP391 sprint demo"})
Legitimate Vietnamese name =&gt; ACCEPTED ({"roomCode":"A204","studentName":"Nguyễn Minh Cường","seatCount":4,"startHour":13,"endHour":15,"note":"OJT review"})
Bypass denylist with img tag + negative seats + role=admin =&gt; UNKNOWN_FIELDS: role
Fullwidth Unicode roomCode (Ｂ３０１) =&gt; INVALID_ROOM_CODE
Semantic bug: endHour (9) &lt;= startHour (16) =&gt; END_HOUR_MUST_EXCEED_START_HOUR
Oversized note (250 chars &gt; 200 limit) =&gt; NOTE_TOO_LONG</div>

<p>So kỹ hai phần kết quả vừa chạy. Danh sách đen ngây thơ dính cả hai tai hoạ cùng lúc: nó chặn oan sinh viên hợp lệ tên <code>Liam O'Brien</code> chỉ vì có dấu nháy đơn, trong khi vẫy tay cho qua tuốt <code>&lt;img src=x onerror=alert(1)&gt;</code>, số ghế âm <code>-50</code>, trường lạ <code>role: 'admin'</code>, mã phòng toàn giác <code>Ｂ３０１</code>, giờ kết thúc nhỏ hơn giờ bắt đầu và ghi chú vượt cỡ! Ngược lại, bộ kiểm danh sách trắng chặt chấp nhận mượt cả <code>Liam O'Brien</code> lẫn <code>Nguyễn Minh Cường</code>, đồng thời từ chối từng trường hợp sai luật với mã lỗi rõ ràng. Đặc biệt, hãy để ý vì sao mã toàn giác <code>Ｂ３０１</code> bị trả về <code>INVALID_ROOM_CODE</code>: hàm <code>normalize('NFC')</code> giữ nguyên chữ toàn giác chứ không đổi sang ASCII (nó chỉ gộp ký tự tổ hợp dấu như <code>ễ</code>), nên chính danh sách trắng ASCII <code>/^[A-Z][0-9]{3}$/</code> đã từ chối thẳng thay vì âm thầm "sửa" sang <code>NFKC</code> rồi cho qua.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng chỉ cần kiểm hợp lệ đầu vào là đã chống được injection.</strong> Bạn vừa tự tay thấy vì sao <code>Liam O'Brien</code> <em>bắt buộc</em> phải được bộ kiểm đầu vào cho qua — tên thật của người dùng có dấu nháy đơn <code>'</code>, còn ô ghi chú đặt phòng hoàn toàn có thể chứa <code>&amp;</code>, <code>&lt;</code> hay <code>=</code> (chẳng hạn <code>"Nhóm A&amp;B: chi phí &lt; 2 triệu"</code>). Nếu lớp phía sau vẫn nối thẳng <code>studentName</code> vào câu SQL hay nhét thẳng <code>note</code> vào HTML thì <strong>validation không thể cứu bạn</strong>. Kiểm hợp lệ giúp thu hẹp bề mặt tấn công và giữ đúng luật nghiệp vụ; còn truy vấn tham số hoá và mã hoá đầu ra đúng ngữ cảnh mới là chốt chặn injection tận gốc.</p></div>

<p>Cũng cần nhớ hai chốt bảo vệ mà kiểm hợp lệ đầu vào <strong>không</strong> thể thay thế: <strong>kiểm tra quyền sở hữu / phân quyền (IDOR/BOLA)</strong> và <strong>giới hạn tốc độ (rate limiting)</strong>. Một yêu cầu gửi <code>bookingId: 42</code> hoàn toàn đúng định dạng số nguyên dương chưa chắc đồng nghĩa người dùng đang đăng nhập có quyền xem hay huỷ lịch đặt phòng của người khác (ta sẽ đi sâu ở <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Bài 3.1</a> và <a href="/courses/web-security/learn?lessonSlug=sec-3-2-vai-tro">Bài 3.2</a>), và kiểm định dạng cũng không ngăn được client gửi hợp lệ hàng nghìn yêu cầu mỗi phút (<a href="/courses/web-security/learn?lessonSlug=sec-4-4-brute-force">Bài 4.4</a>).</p>

<h4>Trong thực chiến Node.js / Express: kiểm lược đồ (schema validation) bằng Zod</h4>
<p>Ở dự án Express + TypeScript thật (như đồ án SWP391 hay khi đi OJT), bạn không viết tay hàng chục dòng <code>if</code> lặp lại ở mỗi route. Thay vào đó, bạn khai báo lược đồ một lần bằng thư viện <strong>Zod</strong> rồi gắn làm middleware dùng chung. Hai tính năng của Zod cần nhớ ngay: chế độ object chặt từ chối mọi khoá JSON lạ không có trong lược đồ (giống hệt bước kiểm <code>ALLOWED_KEYS</code> ở Demo 1 — ở <strong>Zod v4</strong> dùng <code>z.strictObject({...})</code> vì <code>.strict()</code> đã bị đánh dấu lỗi thời/deprecated; còn ở <strong>Zod v3</strong> dùng <code>z.object({...}).strict()</code>), và <code>.refine(fn, msg)</code> bổ sung kiểm tra ngữ nghĩa giữa nhiều trường như <code>endHour &gt; startHour</code>. <em>(Đoạn mã minh hoạ này không chạy trong bài; cùng hành vi kiểm hợp lệ với Demo 1 ở trên.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Mã minh hoạ Express + Zod middleware (không chạy trong bài)</span>
import express from 'express';
import { z } from 'zod';

const app = express();
app.use(express.json({ limit: '100kb' })); <span class="tok-comment">// Tầng 1: chặn payload quá cỡ trước khi parse</span>

<span class="tok-comment">// Zod v4: z.strictObject(...) từ chối các trường lạ như role: 'admin'</span>
<span class="tok-comment">// (Ở Zod v3, viết z.object({ ... }).strict())</span>
const createBookingSchema = z
  .strictObject({
    roomCode: z.string().trim().toUpperCase().regex(/^[A-Z][0-9]{3}$/),
    studentName: z.string().trim().regex(/^[&#92;p{L}&#92;s'-]{2,60}$/u),
    seatCount: z.number().int().min(1).max(40),
    startHour: z.number().int().min(7).max(21),
    endHour: z.number().int().min(7).max(21),
    note: z.string().trim().max(200).optional().default(''),
  })
  .refine((data) =&gt; data.endHour &gt; data.startHour, {
    message: 'endHour must be greater than startHour',
    path: ['endHour'],
  });

function validateBody(schema) {
  return (req, res, next) =&gt; {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'VALIDATION_FAILED' });
    }
    req.validatedBody = parsed.data; <span class="tok-comment">// Các route phía sau CHỈ đọc req.validatedBody</span>
    return next();
  };
}

app.post('/api/bookings', validateBody(createBookingSchema), async (req, res) =&gt; {
  const { roomCode, studentName, seatCount, startHour, endHour, note } = req.validatedBody;
  <span class="tok-comment">// Lớp tiếp theo: lưu bằng truy vấn tham số hoá / Prisma</span>
  res.status(201).json({ ok: true, roomCode, studentName, seatCount, startHour, endHour, note });
});</code></pre>

<h3>Lớp 2 — Mã hoá đầu ra theo ngữ cảnh (Encode): đúng vỏ bọc, đúng chỗ</h3>
<p>Hãy tưởng tượng xưởng gốm của bạn cần gửi cùng một chiếc bình thuỷ tinh (<code>O'Brien &amp; &lt;Lab&gt;</code>) đi bốn đường khác nhau. Gửi bưu điện thường thì phải bọc xốp chống vỡ (<strong>HTML entity encoding — mã hoá thực thể HTML</strong>). In lên tem địa chỉ thì phải viết theo chuẩn mã bưu chính không chứa dấu gạch hay dấu cách gây hiểu nhầm (<strong>URL percent-encoding — mã hoá phần trăm cho URL</strong>). Đóng vào thùng dữ liệu API thì dùng máy đóng hộp JSON (<strong>JSON serialization</strong>). Xuất sang bảng tính Excel cho giảng viên điểm danh thì phải chặn ký tự mở đầu công thức <code>=</code> để Excel không tự chạy lệnh (<strong>CSV formula neutralization — vô hiệu hoá công thức CSV</strong>). Điều quan trọng nhất: bạn <em>không</em> bọc xốp kín mít rồi mới cất chiếc bình vào kho — bạn cất dữ liệu nguyên bản sạch sẽ trong kho (CSDL), và chỉ bọc đúng lớp vỏ <strong>ngay trước từng cửa ra</strong>.</p>
<p>Đó là nguyên tắc vàng khi xử lý đầu ra: <strong>Kiểm hợp lệ lúc vào (Validate on input), lưu nguyên bản an toàn qua tham số (Parameterize into DB), và mã hoá ngay lúc xuất theo đúng ngữ cảnh đích (Encode on output).</strong> Cũng hãy phân biệt thật rạch ròi ba từ mà người mới hay đánh đồng:</p>
<ul>
  <li><strong>Validate (kiểm hợp lệ đầu vào):</strong> quyết định <em>nhận hay từ chối</em> dữ liệu gửi lên dựa trên kiểu, định dạng và luật nghiệp vụ.</li>
  <li><strong>Encode / Escape (mã hoá / thoát ký tự đầu ra):</strong> đổi các ký tự đặc biệt sang dạng vô hại cho <em>đúng một bộ diễn giải</em> (HTML, URL, JSON, CSV) mà không làm mất nội dung gốc.</li>
  <li><strong>Sanitize (làm sạch nội dung định dạng giàu):</strong> tước bỏ thẻ/thuộc tính nguy hiểm khỏi HTML hoặc Markdown người dùng soạn trong khi giữ lại chữ đậm, danh sách (sẽ học chuyên sâu với DOMPurify và sanitize-html ở <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>).</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Kiểm hợp lệ ở cửa vào</span><span class="lz-d">Chặn sai kiểu, sai khoảng giá trị, trường lạ và chuỗi quá cỡ. Giữ nguyên văn bản hợp lệ như <code>O'Brien &amp; &lt;Lab&gt;</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Lưu nguyên bản qua tham số</span><span class="lz-d">Chèn chuỗi gốc vào PostgreSQL/SQLite bằng placeholder (<code>$1</code>, <code>?</code>) để SQL không bao giờ hiểu nhầm là lệnh và tìm kiếm vẫn khớp chính xác.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chọn bộ mã hoá theo cửa ra</span><span class="lz-d">Thân HTML dùng <code>encodeHtml</code>; URL dùng allowlist giao thức + <code>encodeURIComponent</code>; API dùng JSON; xuất CSV vô hiệu hoá đầu <code>=+-@</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Không bị mã hoá kép</span><span class="lz-d">Web, app di động iOS/Android và tệp CSV đều hiển thị đúng chữ đẹp đẽ, không biến dạng thành <code>&amp;amp;#39;</code>.</span></div>
</div>

<h4>Năm ngữ cảnh đầu ra và vì sao một hàm mã hoá không dùng chung được cho tất cả</h4>
<table>
  <thead>
    <tr>
      <th>Ngữ cảnh đầu ra (output sink)</th>
      <th>Chuyện gì vỡ nếu làm sai</th>
      <th>Cách mã hoá / xử lý đúng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Thân HTML</strong> (<code>&lt;p&gt;…&lt;/p&gt;</code>)</td>
      <td><code>&lt;img src=x onerror=…&gt;</code> chạy JavaScript trên trình duyệt nạn nhân (XSS — học sâu ở Chương 2).</td>
      <td>Thoát 5 ký tự <code>&amp; &lt; &gt; " '</code> (hoặc để React JSX / Thymeleaf <code>th:text</code> tự thoát).</td>
    </tr>
    <tr>
      <td><strong>Thuộc tính HTML</strong> (<code>value="…"</code>)</td>
      <td>Nếu quên đặt dấu ngoặc kép quanh giá trị thuộc tính, chỉ một dấu cách đã thoát ra tạo thuộc tính sự kiện mới dù đã chạy <code>encodeHtml</code>!</td>
      <td><strong>Luôn bọc thuộc tính trong dấu ngoặc kép</strong> KẾT HỢP thoát ký tự HTML.</td>
    </tr>
    <tr>
      <td><strong>URL trong <code>href</code> / query</strong></td>
      <td><code>encodeHtml('javascript:alert(1)')</code> KHÔNG đổi một ký tự nào — bấm vào liên kết vẫn chạy JS!</td>
      <td>Phân tích bằng <code>new URL()</code>, chỉ cho phép giao thức <code>https:</code>/<code>http:</code> và mã hoá tham số query bằng <code>encodeURIComponent</code>.</td>
    </tr>
    <tr>
      <td><strong>JSON API / script nhúng</strong></td>
      <td>Nối chuỗi JSON thủ công làm vỡ cấu trúc; nhúng JSON thô vào thẻ <code>&lt;script&gt;</code> có thể bị thoát thẻ bằng <code>&lt;/script&gt;</code>.</td>
      <td>Dùng <code>res.json(...)</code> / <code>JSON.stringify</code>; nếu bắt buộc nhúng JSON trong HTML <code>&lt;script&gt;</code> thì thoát <code>&lt;</code> thành <code>&#92;u003c</code>.</td>
    </tr>
    <tr>
      <td><strong>Xuất tệp CSV / Excel</strong></td>
      <td>Ô bắt đầu bằng <code>=CMD|…</code>, <code>+</code>, <code>-</code> hoặc <code>@</code> có thể bị Excel/Calc hiểu thành công thức thực thi (CSV Formula Injection).</td>
      <td>Thêm dấu nháy đơn <code>'</code> vào đầu chuỗi nếu bắt đầu bằng <code>=</code>, <code>+</code>, <code>-</code>, <code>@</code>, tab hoặc CR, rồi bọc ngoặc kép chuẩn RFC 4180 (<code>""</code>).</td>
    </tr>
  </tbody>
</table>

<p>Chạy Demo 2 ngay trên máy bạn để nhìn tận mắt bốn cú bất ngờ rất hay gặp khi đi làm: <code>encodeHtml</code> vẫn vỡ ở thuộc tính thiếu ngoặc kép, <code>encodeHtml</code> bất lực trước <code>javascript:alert(1)</code>, cách vô hiệu hoá công thức CSV, và hậu quả của việc mã hoá HTML trước khi lưu vào SQLite làm hỏng tìm kiếm lẫn sinh lỗi <strong>Double Encoding (mã hoá kép)</strong>. <em>(Lưu ý: demo dùng <code>node:sqlite</code> có sẵn không cần cờ từ Node &ge; 22.13 / 23.4; bản 22.5–22.12 cần thêm cờ <code>--experimental-sqlite</code>.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 02-encode-theo-ngu-canh.mjs và chạy: node 02-encode-theo-ngu-canh.mjs</span>
import { DatabaseSync } from 'node:sqlite';

<span class="tok-comment">// Ngữ cảnh 1: Mã hoá cho thân HTML và thuộc tính HTML có ngoặc kép</span>
function encodeHtml(str) {
  return String(str)
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

<span class="tok-comment">// Ngữ cảnh 2: Kiểm giao thức URL an toàn (allowlist http/https)</span>
function safeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl));
    if (parsed.protocol !== 'https:' &amp;&amp; parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
}

<span class="tok-comment">// Ngữ cảnh 3: Mã hoá ô CSV (chuẩn RFC 4180 + vô hiệu hoá công thức bảng tính)</span>
function encodeCsvCell(value) {
  let text = String(value);
  if (/^[=+&#92;-@&#92;t&#92;r]/.test(text)) {
    text = "'" + text;
  }
  return '"' + text.replaceAll('"', '""') + '"';
}

console.log('=== 1. HTML body vs. unquoted/quoted attribute ===');
const attrPayload = 'x onfocus=alert(1)';
console.log('HTML body safe:       ', &#96;&lt;p&gt;&#36;{encodeHtml("O'Brien &amp; &lt;Lab&gt;")}&lt;/p&gt;&#96;);
console.log('Encode rich HTML:     ', encodeHtml('&lt;b&gt;hi&lt;/b&gt;&lt;script&gt;x&lt;/script&gt;'));
console.log('UNQUOTED attr (BUG!): ', &#96;&lt;input value=&#36;{encodeHtml(attrPayload)}&gt;&#96;);
console.log('QUOTED attr (SAFE):   ', &#96;&lt;input value="&#36;{encodeHtml(attrPayload)}"&gt;&#96;);

console.log('&#92;n=== 2. URL href context: encodeHtml is NOT enough ===');
const jsUrl = 'javascript:alert(1)';
console.log('encodeHtml(jsUrl):    ', encodeHtml(jsUrl));
console.log('safeHttpUrl(jsUrl):   ', safeHttpUrl(jsUrl));
const searchQuery = 'O&#92;'Brien &amp; room=B301#top';
const safeSearchUrl = &#96;https://labflow.local/search?q=&#36;{encodeURIComponent(searchQuery)}&#96;;
console.log('safeHttpUrl(https):   ', safeHttpUrl(safeSearchUrl));

console.log('&#92;n=== 3. CSV export: formula injection neutralization ===');
const csvPayload = "=CMD|' /C calc'!A0";
console.log('RAW CSV (DANGEROUS):  ', &#96;B301,&#36;{csvPayload}&#96;);
console.log('SAFE CSV CELL:        ', &#96;&#36;{encodeCsvCell('B301')},&#36;{encodeCsvCell(csvPayload)}&#96;);

console.log('&#92;n=== 4. Trap: HTML-encoding BEFORE saving to database ===');
const db = new DatabaseSync(':memory:');
db.exec('CREATE TABLE guests (id INTEGER PRIMARY KEY, mode TEXT, name TEXT);');
const rawName = "O'Brien &amp; Co";
const insert = db.prepare('INSERT INTO guests (mode, name) VALUES (?, ?)');
insert.run('raw_in_db', rawName);
insert.run('pre_encoded_in_db', encodeHtml(rawName));

const search = db.prepare('SELECT mode, name FROM guests WHERE name LIKE ?');
console.log("Search for O'Brien =&gt; ", JSON.stringify(search.all("%O'Brien%")));

const preEncodedRow = db
  .prepare("SELECT name FROM guests WHERE mode = 'pre_encoded_in_db'")
  .get();
console.log('Stored pre-encoded:   ', preEncodedRow.name);
console.log('Double-encoded HTML:  ', encodeHtml(preEncodedRow.name));
db.close();</code></pre>

<div class="out">=== 1. HTML body vs. unquoted/quoted attribute ===
HTML body safe:        &lt;p&gt;O&amp;#39;Brien &amp;amp; &amp;lt;Lab&amp;gt;&lt;/p&gt;
Encode rich HTML:      &amp;lt;b&amp;gt;hi&amp;lt;/b&amp;gt;&amp;lt;script&amp;gt;x&amp;lt;/script&amp;gt;
UNQUOTED attr (BUG!):  &lt;input value=x onfocus=alert(1)&gt;
QUOTED attr (SAFE):    &lt;input value="x onfocus=alert(1)"&gt;

=== 2. URL href context: encodeHtml is NOT enough ===
encodeHtml(jsUrl):     javascript:alert(1)
safeHttpUrl(jsUrl):    null
safeHttpUrl(https):    https://labflow.local/search?q=O%27Brien%20%26%20room%3DB301%23top

=== 3. CSV export: formula injection neutralization ===
RAW CSV (DANGEROUS):   B301,=CMD|' /C calc'!A0
SAFE CSV CELL:         "B301","'=CMD|' /C calc'!A0"

=== 4. Trap: HTML-encoding BEFORE saving to database ===
Search for O'Brien =&gt;  [{"mode":"raw_in_db","name":"O'Brien &amp; Co"}]
Stored pre-encoded:    O&amp;#39;Brien &amp;amp; Co
Double-encoded HTML:   O&amp;amp;#39;Brien &amp;amp;amp; Co</div>

<p>Đọc thật kỹ từng phần output vừa in ra:</p>
<ul>
  <li>Ở phần 1, <code>attrPayload</code> hoàn toàn không có <code>&lt;</code>, <code>&gt;</code> hay dấu ngoặc kép — chỉ có đúng một dấu cách. Khi thẻ <code>&lt;input value=...&gt;</code> thiếu ngoặc kép, trình duyệt tách ngay <code>onfocus=alert(1)</code> thành thuộc tính sự kiện mới! Thêm dấu ngoặc kép bao ngoài là khoá gọn lại.</li>
  <li>Ở phần 2, <code>encodeHtml('javascript:alert(1)')</code> trả ra y nguyên chuỗi độc vì nó chẳng có ký tự HTML nào cần thoát. Chỉ có kiểm danh sách trắng giao thức (<code>https:</code>/<code>http:</code>) mới chặn được (ta sẽ đi sâu vào <code>href="javascript:..."</code> trên React/Next.js ở <a href="/courses/web-security/learn?lessonSlug=sec-2-2-react">Bài 2.2</a>).</li>
  <li>Ở phần 4, câu truy vấn <code>LIKE</code> chỉ tìm thấy dòng <code>raw_in_db</code> và bỏ sót hoàn toàn dòng <code>pre_encoded_in_db</code>. Tệ hơn, khi giao diện Next.js hay template HTML tự động thoát ký tự thêm lần nữa lúc hiển thị, người dùng sẽ thấy nguyên chuỗi xấu xí <code>O&amp;#39;Brien &amp;amp; Co</code> ngay trên màn hình!</li>
</ul>

<h4>Khi cần giữ định dạng chữ an toàn: Encode khác gì Sanitize (DOMPurify)?</h4>
<p>Hãy nhìn dòng <code>Encode rich HTML</code> trong Demo 2 ở trên: với đầu vào <code>&lt;b&gt;hi&lt;/b&gt;&lt;script&gt;x&lt;/script&gt;</code>, hàm <code>encodeHtml</code> đổi <em>mọi</em> dấu ngoặc nhọn thành thực thể HTML (<code>&amp;lt;b&amp;gt;hi&amp;lt;/b&amp;gt;&amp;lt;script&amp;gt;x&amp;lt;/script&amp;gt;</code>). Cách đó an toàn nhưng người dùng sẽ nhìn thấy nguyên chữ thẻ <code>&lt;b&gt;</code> thay vì chữ in đậm. Khi sản phẩm cố ý cho phép người dùng soạn văn bản giàu định dạng (như thông báo câu lạc bộ hay hướng dẫn phòng lab), bạn dùng thư viện làm sạch HTML dựa trên trình phân tích DOM thật như <strong>DOMPurify</strong> thay vì mã hoá thuần (và tuyệt đối không tự viết regex lọc thẻ HTML):</p>

<table>
  <thead>
    <tr>
      <th>Đầu vào</th>
      <th>Mã hoá đầu ra (<code>encodeHtml</code>)</th>
      <th>Làm sạch HTML (<code>DOMPurify.sanitize</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>&lt;b&gt;hi&lt;/b&gt;&lt;script&gt;x&lt;/script&gt;</code></td>
      <td><code>&amp;lt;b&amp;gt;hi&amp;lt;/b&amp;gt;&amp;lt;script&amp;gt;x&amp;lt;/script&amp;gt;</code><br>Trình duyệt in nguyên chữ <code>&lt;b&gt;hi&lt;/b&gt;&lt;script&gt;x&lt;/script&gt;</code> (mất in đậm).</td>
      <td><code>&lt;b&gt;hi&lt;/b&gt;</code><br>Thẻ độc <code>&lt;script&gt;</code> bị cắt bỏ; trình duyệt hiển thị chữ <strong>hi</strong> in đậm an toàn.</td>
    </tr>
  </tbody>
</table>

<p><em>(Đoạn mã minh hoạ này cần cài gói <code>dompurify</code> trên trình duyệt hoặc <code>isomorphic-dompurify</code> trên Node.js nên không chạy trong bài lab không phụ thuộc này; bạn sẽ tự tay chạy trọn bộ ví dụ DOMPurify và Markdown ở <a href="/courses/web-security/learn?lessonSlug=sec-2-3-sanitize">Bài 2.3</a>.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Mã minh hoạ DOMPurify (chạy trên trình duyệt/React, hoặc import từ 'isomorphic-dompurify' trên Node.js)</span>
import DOMPurify from 'dompurify';

const dirty = '&lt;b&gt;hi&lt;/b&gt;&lt;script&gt;x&lt;/script&gt;';
const clean = DOMPurify.sanitize(dirty, {
  ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'p', 'ul', 'li'],
  ALLOWED_ATTR: [],
});
console.log(clean); <span class="tok-comment">// =&gt; '&lt;b&gt;hi&lt;/b&gt;' (đã tước thẻ script, giữ nguyên chữ in đậm)</span></code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — gắn middleware tự động mã hoá HTML toàn bộ <code>req.body</code> trước khi lưu xuống PostgreSQL.</strong> Rất nhiều bài hướng dẫn trên mạng khuyên gắn một middleware "chống XSS toàn cục" đi mã hoá HTML mọi chuỗi đầu vào trước khi ghi vào CSDL. Làm vậy sẽ làm hỏng dữ liệu cho mọi hệ thống không phải HTML (app iOS/Android in thẳng chữ <code>O&amp;#39;Brien</code>, báo cáo PDF hiện <code>&amp;amp;</code>, truy vấn <code>WHERE name LIKE</code> tìm không ra), gây mã hoá kép trên React/Next.js, mà vẫn chẳng chặn được SQL injection lẫn URL <code>javascript:</code>. Luôn lưu dữ liệu thô đã kiểm hợp lệ bằng truy vấn tham số hoá, và chỉ mã hoá ngay ở cửa xuất ra từng ngữ cảnh.</p></div>

<h3>Lớp 3 — Nguyên tắc quyền tối thiểu (Least Privilege) cho tài khoản CSDL</h3>
<p>Bây giờ hãy đặt câu hỏi khó nhất trong bảo mật — câu hỏi <strong>"nếu… thì sao?"</strong>: <strong>nếu một lỗi vẫn lọt qua cả Lớp 1 lẫn Lớp 2 thì sao?</strong> Giả sử tối muộn trước hạn nộp đồ án, một bạn trong nhóm viết thêm API thống kê và lỡ nối chuỗi vào một câu SQL thô. Hệ thống sẽ cháy tới mức nào?</p>
<p>Mức độ thiệt hại phụ thuộc gần như toàn bộ vào <strong>tài khoản CSDL mà backend của bạn đang dùng để kết nối</strong>. Hãy liên tưởng tới chùm chìa khoá trong trường đại học:</p>
<ul>
  <li>Cho ứng dụng Node.js kết nối bằng tài khoản <code>postgres</code> (<strong>superuser — siêu quản trị</strong>) chẳng khác nào đưa cho sinh viên trực quầy lễ tân chìa khoá tổng mở mọi phòng, kèm chìa phòng điện và giấy phép đập tường. Chỉ một lỗ SQL injection là kẻ xấu có thể <code>DROP TABLE</code>, xoá sạch <code>audit_logs</code> (nhật ký kiểm toán) để phi tang dấu vết, đổ dữ liệu mọi schema khác, sửa quyền role, thậm chí chạy lệnh hệ điều hành trên máy chủ CSDL qua lệnh <code>COPY ... TO PROGRAM</code> của PostgreSQL (chỉ superuser hoặc nhóm <code>pg_execute_server_program</code> mới chạy được).</li>
  <li>Áp dụng <strong>Principle of Least Privilege (nguyên tắc quyền tối thiểu — CWE-250)</strong> là tách tài khoản CSDL thành ba vai trò nhỏ, mỗi vai trò chỉ đủ quyền làm đúng việc của mình:
    <ol>
      <li><code>labflow_migrator</code> — sở hữu bảng và chạy lệnh đổi cấu trúc bảng (DDL: <code>CREATE</code>, <code>ALTER</code>, <code>DROP</code>) <strong>chỉ trong bước deploy CI/CD</strong> (<code>prisma migrate deploy</code> hoặc Flyway). Mật khẩu của nó không bao giờ nằm trong tệp <code>.env</code> của container web đang chạy.</li>
      <li><code>labflow_app</code> — dùng cho API web đang phục vụ người dùng: chỉ có <code>SELECT, INSERT, UPDATE</code> trên các bảng nghiệp vụ (chỉ cấp <code>DELETE</code> ở bảng thật sự cần xoá cứng, ưu tiên xoá mềm), và đặt bảng <code>audit_logs</code> ở chế độ <strong>append-only (chỉ cho thêm mới và đọc, cấm sửa/xoá)</strong>. Tuyệt đối không có quyền DDL (<code>DROP</code>, <code>ALTER</code>, <code>TRUNCATE</code>).</li>
      <li><code>labflow_reporter</code> — dùng riêng cho các tuyến báo cáo, tìm kiếm, xuất thống kê: chỉ được <code>SELECT</code> trên các <code>VIEW</code> (khung nhìn) báo cáo đã che sẵn cột nhạy cảm như <code>users.password_hash</code>, <code>reset_token_hash</code> hay <code>mfa_secret</code>, kèm <code>statement_timeout</code> ngắn (vd <code>5s</code>) giúp giới hạn thời gian mỗi truy vấn, ngắt các câu truy vấn quá nặng và làm chậm tấn công Blind SQLi theo thời gian. Lưu ý rằng <code>statement_timeout</code> không chặn tuyệt đối Blind SQLi vì kẻ tấn công vẫn có thể gọi <code>pg_sleep(2)</code> hoặc <code>pg_sleep(3)</code> dưới ngưỡng 5 giây để dò từng bit — cách chống Blind SQLi tận gốc vẫn là <strong>truy vấn tham số hoá</strong> (trên PostgreSQL có thể tăng cứng thêm bằng <code>REVOKE EXECUTE ON FUNCTION pg_catalog.pg_sleep(double precision) FROM PUBLIC;</code>).</li>
    </ol>
  </li>
</ul>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-4-phong-thu-a2.webp?v=2" alt="Minh hoạ so sánh kết nối CSDL bằng một chìa khoá siêu quyền mở toang mọi bảng và thao tác hệ thống với mô hình phân tách tài khoản quyền tối thiểu khoanh vùng sát thương khi một tuyến API gặp lỗ hổng."></p>
<p><em>Hình trên:</em> bên trái là một chiếc chìa khoá siêu quyền duy nhất mở toang mọi két bảng người dùng, hộp nhật ký kiểm toán, bánh răng cấu trúc bảng và cửa lệnh hệ thống. Bên phải, máy chủ web chỉ cầm các chìa khoá phạm vi hẹp — nên dù tuyến báo cáo bị lỗi, chiếc chìa chỉ-đọc bị lộ vẫn dội ngược khỏi kho bảng người dùng, hộp nhật ký chỉ-thêm và phần sửa cấu trúc bảng.</p>

<h4>Thấy tận mắt CSDL tự chặn tấn công nhờ quyền tối thiểu trên máy bạn</h4>
<p>Demo 3 dùng <code>node:sqlite</code> có sẵn trong Node.js để đặt một kết nối dư quyền cạnh hai kết nối quyền tối thiểu (<code>app_rw</code> và <code>reporter_ro</code>) trước <strong>cùng một loạt gói tấn công SQL injection</strong>. <em>Lưu ý tương thích phiên bản:</em> tuỳ chọn <code>{ readOnly: true }</code> chạy trên mọi bản Node &ge; 22.13 (22.5–22.12 dùng <code>--experimental-sqlite</code>). Kịch bản còn dùng hook <code>setAuthorizer</code> của SQLite (có trên các bản Node.js mới như bản Node 26 dùng ghi output trong bài; nếu máy bạn dùng Node 22 cũ chưa có <code>setAuthorizer</code>, chế độ <code>{ readOnly: true }</code> vẫn chặn toàn bộ lệnh ghi, còn trên production PostgreSQL mọi quyền bảng/cột/DDL đều được thực thi trực tiếp bằng câu lệnh <code>GRANT</code>/<code>REVOKE</code> ngay bên dưới).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 03-quyen-toi-thieu-db.mjs và chạy: node 03-quyen-toi-thieu-db.mjs</span>
import { DatabaseSync, constants } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const TMP_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-priv-'));
const DB_FILE = path.join(TMP_DIR, 'labflow.sqlite');

function seedDatabase() {
  <span class="tok-comment">// Vai trò 1: MIGRATOR (chỉ chạy lúc deploy/migration, không dùng trong runtime web)</span>
  const migrator = new DatabaseSync(DB_FILE);
  migrator.exec(&#96;
    CREATE TABLE users (
      id INTEGER PRIMARY KEY,
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL
    );
    CREATE TABLE bookings (
      id INTEGER PRIMARY KEY,
      room TEXT NOT NULL,
      student TEXT NOT NULL
    );
    CREATE TABLE audit_logs (
      id INTEGER PRIMARY KEY,
      action TEXT NOT NULL
    );
    CREATE VIEW v_booking_summary AS
      SELECT room, COUNT(*) AS total FROM bookings GROUP BY room;

    INSERT INTO users (email, password_hash)
      VALUES ('admin@labflow.local', '$argon2id$demo_secret_hash_991');
    INSERT INTO bookings (room, student) VALUES ('B301', 'An'), ('B301', 'Binh');
    INSERT INTO audit_logs (action) VALUES ('INIT_SEED');
  &#96;);
  migrator.close();
}

function openAppRw() {
  <span class="tok-comment">// Vai trò 2: APP_RW (API runtime: CRUD bookings, audit_logs chỉ thêm mới, CẤM DDL)</span>
  const db = new DatabaseSync(DB_FILE);
  if (typeof db.setAuthorizer === 'function') {
    db.setAuthorizer((action, arg1) =&gt; {
      if (
        action === constants.SQLITE_DROP_TABLE ||
        action === constants.SQLITE_ALTER_TABLE ||
        action === constants.SQLITE_CREATE_TABLE ||
        action === constants.SQLITE_DROP_VIEW
      ) {
        return constants.SQLITE_DENY;
      }
      if (
        (action === constants.SQLITE_DELETE || action === constants.SQLITE_UPDATE) &amp;&amp;
        arg1 === 'audit_logs'
      ) {
        return constants.SQLITE_DENY;
      }
      return constants.SQLITE_OK;
    });
  }
  return db;
}

function openReporterRo() {
  <span class="tok-comment">// Vai trò 3: REPORTER_RO (kết nối chỉ-đọc + cấm đọc cột users.password_hash)</span>
  const db = new DatabaseSync(DB_FILE, { readOnly: true });
  if (typeof db.setAuthorizer === 'function') {
    db.setAuthorizer((action, arg1, arg2) =&gt; {
      if (action === constants.SQLITE_READ &amp;&amp; arg1 === 'users' &amp;&amp; arg2 === 'password_hash') {
        return constants.SQLITE_DENY;
      }
      return constants.SQLITE_OK;
    });
  }
  return db;
}

try {
  seedDatabase();

  console.log('=== A. OVERPRIVILEGED USER (like connecting as postgres superuser) ===');
  const superDb = new DatabaseSync(DB_FILE);
  <span class="tok-comment">// Giả lập lỗi SQL injection chạm vào exec() khi đang nối bằng siêu quyền</span>
  const injectedDrop = "B301'; DROP TABLE audit_logs; --";
  superDb.exec(&#96;SELECT * FROM bookings WHERE room = '&#36;{injectedDrop}'&#96;);
  const tablesAfterDrop = superDb
    .prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
    .all()
    .map((r) =&gt; r.name);
  console.log('Tables left after superuser SQLi:', JSON.stringify(tablesAfterDrop));
  superDb.close();

  <span class="tok-comment">// Khởi tạo lại CSDL sạch và thử với các tài khoản quyền tối thiểu</span>
  fs.rmSync(DB_FILE, { force: true });
  seedDatabase();

  console.log('&#92;n=== B. LEAST-PRIVILEGE app_rw (same SQLi payload blocked by DB engine) ===');
  const appDb = openAppRw();
  appDb.prepare('INSERT INTO bookings (room, student) VALUES (?, ?)').run('A204', "O'Brien");
  appDb.prepare('INSERT INTO audit_logs (action) VALUES (?)').run('BOOK_A204');
  console.log('Normal booking + append audit_log: OK');

  for (const [label, attackSql] of [
    ['DROP TABLE audit_logs', &#96;SELECT * FROM bookings WHERE room = '&#36;{injectedDrop}'&#96;],
    ['DELETE FROM audit_logs', 'DELETE FROM audit_logs WHERE id = 1'],
  ]) {
    try {
      appDb.exec(attackSql);
      console.log('UNEXPECTED ALLOW:', label);
    } catch (err) {
      console.log(&#96;BLOCKED [&#36;{label}] =&gt;&#96;, err.message);
    }
  }
  appDb.close();

  console.log('&#92;n=== C. READ-ONLY reporter_ro (even if SQLi occurs, blast radius is contained) ===');
  const reporterDb = openReporterRo();
  const summary = reporterDb
    .prepare('SELECT room, total FROM v_booking_summary WHERE room = ?')
    .all('B301');
  console.log('Legitimate report query:', JSON.stringify(summary));

  <span class="tok-comment">// Giả sử tuyến báo cáo vẫn có lỗi nối chuỗi SQL:</span>
  const unionPayload = "B301' UNION SELECT email, password_hash FROM users --";
  try {
    reporterDb
      .prepare(&#96;SELECT room, total FROM v_booking_summary WHERE room = '&#36;{unionPayload}'&#96;)
      .all();
    console.log('UNEXPECTED ALLOW: UNION password_hash');
  } catch (err) {
    console.log('BLOCKED UNION password_hash =&gt;', err.message);
  }

  try {
    reporterDb.exec("UPDATE bookings SET student = 'Hacked'");
    console.log('UNEXPECTED ALLOW: UPDATE');
  } catch (err) {
    console.log('BLOCKED UPDATE on readOnly =&gt;', err.message);
  }
  reporterDb.close();

  <span class="tok-comment">// Kiểm chứng bảng audit_logs vẫn nguyên vẹn sau mọi đòn tấn công</span>
  const verifyDb = new DatabaseSync(DB_FILE, { readOnly: true });
  const logs = verifyDb.prepare('SELECT id, action FROM audit_logs ORDER BY id').all();
  console.log('&#92;nAudit logs intact after all attacks:', JSON.stringify(logs));
  verifyDb.close();
} finally {
  fs.rmSync(TMP_DIR, { recursive: true, force: true });
}</code></pre>

<div class="out">=== A. OVERPRIVILEGED USER (like connecting as postgres superuser) ===
Tables left after superuser SQLi: ["bookings","users"]

=== B. LEAST-PRIVILEGE app_rw (same SQLi payload blocked by DB engine) ===
Normal booking + append audit_log: OK
BLOCKED [DROP TABLE audit_logs] =&gt; not authorized
BLOCKED [DELETE FROM audit_logs] =&gt; not authorized

=== C. READ-ONLY reporter_ro (even if SQLi occurs, blast radius is contained) ===
Legitimate report query: [{"room":"B301","total":2}]
BLOCKED UNION password_hash =&gt; access to users.password_hash is prohibited
BLOCKED UPDATE on readOnly =&gt; attempt to write a readonly database

Audit logs intact after all attacks: [{"id":1,"action":"INIT_SEED"},{"id":2,"action":"BOOK_A204"}]</div>

<p>Đối chiếu phần A với phần B và C. Khi nối bằng tài khoản dư quyền, bảng <code>audit_logs</code> bay màu chỉ sau một câu lệnh. Khi tách tài khoản quyền tối thiểu, <strong>ngay cả lúc lỗi SQL injection đã đánh thẳng vào CSDL</strong>, <code>app_rw</code> vẫn từ chối <code>DROP</code> lẫn <code>DELETE</code> trên <code>audit_logs</code>, còn <code>reporter_ro</code> chặn sạch cả đòn <code>UNION SELECT password_hash</code> lẫn lệnh <code>UPDATE</code> — giữ nguyên vẹn toàn bộ nhật ký kiểm toán.</p>

<p>Vì SQLite là CSDL nhúng dạng tệp, không có hệ thống tài khoản người dùng như PostgreSQL, Demo 3 dùng các móc của <code>node:sqlite</code> để <em>mô phỏng</em> phân quyền trên máy bạn. Đừng nhầm chúng là cùng một cơ chế — bảng ánh xạ ngắn dưới đây giúp bạn nối đúng sang PostgreSQL thật:</p>
<table>
  <thead>
    <tr>
      <th>Cơ chế trong Demo 3 (SQLite)</th>
      <th>Tương đương trên PostgreSQL thật</th>
      <th>Khác biệt quan trọng cần nhớ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>{ readOnly: true }</code></td>
      <td><code>ALTER ROLE … SET default_transaction_read_only = on;</code></td>
      <td>Ở SQLite, <code>readOnly: true</code> là cờ mở tệp ở mức kết nối chứ không phải quyền theo role. Trên PostgreSQL, cần ghép <code>default_transaction_read_only</code> với việc chỉ cấp <code>SELECT</code> (không cấp <code>INSERT</code>/<code>UPDATE</code>/<code>DELETE</code>).</td>
    </tr>
    <tr>
      <td><code>setAuthorizer</code> (chặn DDL và sửa/xoá <code>audit_logs</code>)</td>
      <td><code>GRANT</code> / <code>REVOKE</code> theo bảng (vd <code>GRANT SELECT, INSERT ON audit_logs</code>)</td>
      <td><code>setAuthorizer</code> chạy trong tiến trình Node.js; còn PostgreSQL thực thi <code>GRANT</code>/<code>REVOKE</code> ngay trong máy chủ CSDL nên vẫn giữ chặt dù mật khẩu role bị lộ.</td>
    </tr>
    <tr>
      <td><code>setAuthorizer</code> (chặn đọc cột <code>users.password_hash</code>)</td>
      <td><code>GRANT SELECT (id, email) ON users</code> theo cột <strong>hoặc</strong> cấp quyền qua <code>VIEW</code></td>
      <td>Trên PostgreSQL, bạn không cấp <code>SELECT</code> cả bảng rồi mới "cấm riêng một cột" — muốn giấu <code>password_hash</code> phải dùng <code>GRANT SELECT (cột…)</code> tường minh hoặc chỉ cấp <code>SELECT</code> trên <code>VIEW</code> an toàn như <code>v_booking_summary</code>.</td>
    </tr>
  </tbody>
</table>

<h4>Cách thiết lập trên PostgreSQL thật (Docker / VPS / Prisma)</h4>
<p>Trên PostgreSQL thật (bạn có thể đọc thêm về role và quyền ở khoá <a href="/courses/postgresql">PostgreSQL</a> và <a href="/courses/prisma-orm">Prisma ORM</a>), kịch bản phân quyền phải tách làm <strong>hai bước rõ ràng</strong>. Nếu chạy <code>GRANT … ON bookings, users, audit_logs, v_booking_summary</code> trước khi chạy migration, PostgreSQL sẽ báo lỗi <code>relation "bookings" does not exist</code> — và các bảng mới do <code>labflow_migrator</code> tạo về sau cũng không tự có quyền cho <code>labflow_app</code> nếu thiếu <code>ALTER DEFAULT PRIVILEGES</code>. Do đó: <strong>Bước 1</strong> chạy một lần lúc khởi tạo CSDL để tạo role, cấp <code>CONNECT</code>, thu hồi quyền tạo bảng trên <code>public</code> (mặc định từ PostgreSQL 15), thu hồi <code>pg_sleep</code> và cài <code>ALTER DEFAULT PRIVILEGES</code>; <strong>Bước 2</strong> chạy sau migration khi bảng và view đã tồn tại để khoá chặt bảng chỉ-thêm <code>audit_logs</code> và cấp quyền đọc view. Lưu ý: trên PostgreSQL, <code>VIEW</code> mặc định chạy với quyền của <strong>chủ sở hữu view</strong> (<code>security_invoker = false</code>, do <code>labflow_migrator</code> tạo), nên <code>labflow_reporter</code> đọc được <code>v_booking_summary</code> mà không cần cấp quyền trực tiếp trên bảng gốc <code>bookings</code>. <em>(Đoạn SQL PostgreSQL minh hoạ này không chạy trong bài; tương ứng trực tiếp với mô hình ba vai trò ở Demo 3 trên.)</em></p>

<pre><code class="language-sql"><span class="tok-comment">-- Mã minh hoạ phân quyền tối thiểu trên PostgreSQL (không chạy trong bài)</span>
<span class="tok-comment">-- === BƯỚC 1: Chạy MỘT LẦN bằng tài khoản quản trị lúc dựng CSDL (TRƯỚC khi migrate) ===</span>
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
REVOKE ALL ON DATABASE labflow FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION pg_catalog.pg_sleep(double precision) FROM PUBLIC;

<span class="tok-comment">-- 1. Vai trò migration (CHỈ dùng ở bước deploy CI/CD: prisma migrate deploy)</span>
CREATE ROLE labflow_migrator LOGIN PASSWORD 'replace_with_ci_secret_only';
GRANT CONNECT, CREATE ON DATABASE labflow TO labflow_migrator;
GRANT ALL ON SCHEMA public TO labflow_migrator;

<span class="tok-comment">-- 2. Vai trò app runtime (đặt trong DATABASE_URL web: CẤM DROP, ALTER, TRUNCATE)</span>
CREATE ROLE labflow_app LOGIN PASSWORD 'replace_with_runtime_secret';
GRANT CONNECT ON DATABASE labflow TO labflow_app;
GRANT USAGE ON SCHEMA public TO labflow_app;
ALTER ROLE labflow_app SET statement_timeout = '5s';
ALTER ROLE labflow_app SET search_path = public;

<span class="tok-comment">-- Tự động cấp SELECT, INSERT, UPDATE (không DELETE/DDL) cho các bảng/sequence MỚI do migrator tạo</span>
ALTER DEFAULT PRIVILEGES FOR ROLE labflow_migrator IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE ON TABLES TO labflow_app;
ALTER DEFAULT PRIVILEGES FOR ROLE labflow_migrator IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO labflow_app;

<span class="tok-comment">-- 3. Vai trò báo cáo chỉ-đọc (CHỈ thấy view thống kê, không bao giờ thấy users.password_hash)</span>
CREATE ROLE labflow_reporter LOGIN PASSWORD 'replace_with_reporter_secret';
GRANT CONNECT ON DATABASE labflow TO labflow_reporter;
GRANT USAGE ON SCHEMA public TO labflow_reporter;
ALTER ROLE labflow_reporter SET default_transaction_read_only = on;
ALTER ROLE labflow_reporter SET statement_timeout = '5s';

<span class="tok-comment">-- === BƯỚC 2: Chạy SAU khi migrate đã tạo bảng &amp; view (bằng labflow_migrator hoặc admin) ===</span>
<span class="tok-comment">-- Cấp tường minh nếu bảng đã tạo trước khi cài ALTER DEFAULT PRIVILEGES:</span>
GRANT SELECT, INSERT, UPDATE ON bookings, users TO labflow_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO labflow_app;

<span class="tok-comment">-- Khoá audit_logs ở chế độ chỉ-thêm (thu hồi quyền UPDATE kế thừa từ default privileges!)</span>
REVOKE UPDATE, DELETE, TRUNCATE ON audit_logs FROM labflow_app;
GRANT SELECT, INSERT ON audit_logs TO labflow_app;

<span class="tok-comment">-- Cấp cho reporter chỉ đọc trên view (view chạy theo quyền chủ sở hữu,</span>
<span class="tok-comment">-- nên labflow_reporter không cần quyền trực tiếp trên bookings hay users)</span>
GRANT SELECT ON v_booking_summary TO labflow_reporter;</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bê nguyên tài khoản siêu quản trị <code>postgres</code> (hoặc tài khoản chạy migration của Prisma) lên tệp <code>.env</code> production.</strong> Lúc lập trình trên Docker Compose ở máy cá nhân, gần như mọi dự án mẫu đều ghi <code>DATABASE_URL="postgresql://postgres:postgres@db:5432/app"</code> để chạy <code>prisma migrate dev</code> cho tiện. Nếu bạn giữ thói quen đó khi deploy lên VPS thật, tiến trình Express ngoài mặt Internet đang cầm toàn quyền cụm PostgreSQL! Hãy cất <code>DIRECT_MIGRATION_URL</code> (dùng <code>labflow_migrator</code>) riêng trong bước deploy CI/CD, còn container web đang chạy chỉ dùng <code>labflow_app</code>.</p></div>

<h3>Bên Spring Boot / Java: Bean Validation, Thymeleaf/OWASP Encoder và tách tài khoản Flyway</h3>
<p>Vì bạn cũng học thêm Spring Boot (<a href="/courses/spring-boot">Spring Boot</a>), hãy xem đúng ba lớp phòng thủ này được viết gọn thế nào trong hệ sinh thái Java:</p>
<ul>
  <li><strong>Lớp 1 (Validate):</strong> chuẩn <strong>Bean Validation</strong> (<code>jakarta.validation</code>) cho phép gắn chú thích (annotation) thẳng lên lớp <code>record</code> DTO (một kiểu lớp dữ liệu bất biến gọn nhẹ của Java hiện đại). Đặt <code>@Valid</code> trước <code>@RequestBody</code> giúp Spring MVC tự chặn request sai định dạng bằng HTTP 400 trước khi thân hàm controller kịp chạy. Bật thêm <code>spring.jackson.deserialization.fail-on-unknown-properties=true</code> trong <code>application.yml</code> để từ chối trường JSON lạ (tương đương <code>z.strictObject()</code> ở Zod v4 / <code>.strict()</code> ở Zod v3!), đồng thời gắn <code>@JsonIgnore</code> cho các hàm kiểm trả về boolean kiểu <code>isTimeRangeValid()</code> để Jackson không xem đó là một thuộc tính JSON.</li>
  <li><strong>Lớp 2 (Encode):</strong> trong giao diện Thymeleaf, luôn dùng <code>th:text="&#36;{name}"</code> (tự thoát HTML) và tránh <code>th:utext</code> (in HTML thô). Khi cần tự ghép HTML/thuộc tính/URL trong code Java, dùng bộ <strong>OWASP Java Encoder</strong> (<code>Encode.forHtml</code>, <code>Encode.forHtmlAttribute</code>, <code>Encode.forUriComponent</code>).</li>
  <li><strong>Lớp 3 (Least privilege):</strong> Spring Boot hỗ trợ sẵn việc tách riêng tài khoản runtime (<code>spring.datasource.username=labflow_app</code>) và tài khoản chạy migration (<code>spring.flyway.user=labflow_migrator</code>), nên tiến trình JVM chạy thật không bao giờ giữ quyền DDL!</li>
</ul>
<p><em>(Đoạn mã Spring Boot / Java minh hoạ này không chạy trong bài; cùng nguyên lý với Demo 1–3 ở trên.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Mã minh hoạ Spring Boot DTO + Controller + application.yml (không chạy trong bài)</span>
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.owasp.encoder.Encode;
import org.springframework.web.bind.annotation.*;

public record CreateBookingRequest(
    @NotBlank @Pattern(regexp = "^[A-Z][0-9]{3}$") String roomCode,
    @NotBlank @Size(min = 2, max = 60) String studentName,
    @Min(1) @Max(40) int seatCount,
    @Min(7) @Max(21) int startHour,
    @Min(7) @Max(21) int endHour,
    @Size(max = 200) String note
) {
    <span class="tok-comment">// Kiểm ngữ nghĩa chéo giữa hai trường (@JsonIgnore để Jackson không coi isXxx() là thuộc tính JSON)</span>
    @JsonIgnore
    @AssertTrue(message = "endHour must be greater than startHour")
    public boolean isTimeRangeValid() {
        return endHour &gt; startHour;
    }
}

@RestController
@RequestMapping("/api/bookings")
public class BookingController {
    @PostMapping
    public String previewSafe(@Valid @RequestBody CreateBookingRequest req) {
        <span class="tok-comment">// Lưu req nguyên bản qua Spring Data JPA / PreparedStatement; CHỈ mã hoá khi xuất HTML</span>
        return "&lt;p&gt;" + Encode.forHtml(req.studentName()) + "&lt;/p&gt;";
    }
}

<span class="tok-comment">// Trong application.yml: chặn trường lạ + tách user CSDL runtime với user Flyway migration</span>
<span class="tok-comment">// spring.jackson.deserialization.fail-on-unknown-properties: true</span>
<span class="tok-comment">// spring.datasource.username: labflow_app</span>
<span class="tok-comment">// spring.flyway.user: labflow_migrator</span></code></pre>

<h3>Góc kẻ xấu: chuỗi lỗi nối tiếp, sự cố thật và bài học từ dự án sinh viên</h3>
<p>Ngoài đời thực, kẻ tấn công hiếm khi thắng đậm chỉ nhờ một lỗ hổng đơn lẻ — chúng thắng khi <strong>một lỗi xử lý đầu vào gặp đúng chỗ thiếu lớp phòng thủ thứ hai</strong>. Hai sự cố thật nổi tiếng đã đi vào giáo trình bảo mật:</p>
<ul>
  <li><strong>Equifax (2017 — CVE-2017-5638, Apache Struts 2):</strong> kẻ tấn công khai thác lỗi phân tích đầu vào (chèn biểu thức OGNL) trong header HTTP <code>Content-Type</code> của khung Apache Struts 2 để chạy lệnh từ xa trên cổng web công khai. Điều biến một lỗi ở máy chủ web thành một trong những vụ lộ lọt dữ liệu nghiêm trọng nhất lịch sử chính là sự đổ vỡ của <em>phòng thủ nhiều lớp</em> phía sau: chậm vá lỗi, mạng nội bộ ít phân tách, thông tin đăng nhập CSDL dễ bị đọc thấy và quyền truy cập CSDL quá rộng đã cho phép kẻ tấn công từ một cổng web đi sâu sang hàng loạt CSDL chứa hồ sơ cá nhân nhạy cảm.</li>
  <li><strong>Capital One (2019 — vượt tường lửa WAF + SSRF + vai trò IAM dư quyền):</strong> kẻ tấn công vượt qua tường lửa ứng dụng web ở vòng ngoài và khai thác lỗ hổng giả mạo yêu cầu phía máy chủ (SSRF — bạn sẽ thực hành tận tay ở <a href="/courses/web-security/learn?lessonSlug=sec-6-1-ssrf">Bài 6.1</a>) trên một máy chủ EC2 để lấy thông tin xác thực tạm từ dịch vụ metadata AWS. Yếu tố nhân rộng sát thương quyết định lại là vi phạm <strong>Quyền tối thiểu (Least Privilege)</strong>: vai trò IAM gắn vào máy chủ EC2 đó được cấp quyền rộng vượt xa nhu cầu công việc, cho phép kẻ tấn công liệt kê và sao chép hàng loạt dữ liệu khách hàng trong các bucket S3.</li>
</ul>

<div class="note-ct"><strong>Bài học từ một dự án sinh viên đang chạy thật (trích sổ lỗi nội bộ):</strong> hai sự cố phát hiện sớm trước khi bị khai thác minh hoạ trực tiếp Lớp 1 và Lớp 2:
<ul>
  <li><em>15/11/2026 — Lệch luật kiểm mật khẩu giữa app di động và server:</em> màn hình đăng ký trên app di động chỉ kiểm <code>count &gt;= 8</code> nên bật sáng nút "Tạo tài khoản" với mật khẩu 8 ký tự, trong khi máy chủ <code>auth.routes.ts /register</code> thực tế đòi 12 ký tự gồm chữ hoa, thường, số và ký hiệu. Luật ở máy chủ đã giữ vững ranh giới — cho thấy <strong>server là nguồn sự thật duy nhất</strong>, và phía client bắt buộc phải gọi cùng một hàm luật chép từ server chứ không tự đặt ngưỡng riêng.</li>
  <li><em>14/11/2026 — Hai nhánh upload bỏ qua chốt kiểm chung (phát hiện khi soạn khoá Object Storage Chương 4, tái hiện trên MinIO lab, chưa thấy khai thác trên production):</em> hai tuyến tạo URL ký sẵn (presigned URL) ký thẳng kiểu tệp <code>Content-Type</code> do client tự khai mà không đi qua <code>assertSafeUploadType</code>, khiến tệp nội dung chủ động (HTML/SVG/JS) tải lên được với kiểu thực thi. Bản vá đưa mọi đường tải lên đi qua một chốt duy nhất <code>safePresignContentType()</code> hạ kiểu nội dung chủ động (theo MIME hoặc đuôi tệp) xuống <code>application/octet-stream</code> trước khi ký — bài học kinh điển kết hợp <strong>chốt kiểm hợp lệ tập trung</strong> và <strong>xử lý ngữ cảnh xuất tệp an toàn</strong>.</li>
</ul></div>

<p>Dưới đây là bức tranh tổng thể nối bốn bài của Chương 1 lại với nhau trước khi bạn bước vào Lab Chương 1 rồi sang Chương 2 (XSS) và Chương 3 (Phân quyền hỏng):</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">1.1 SQL Injection</a></div><div class="lz-nsub">Tách mã SQL khỏi dữ liệu bằng truy vấn tham số hoá (<code>$1</code>, <code>?</code>, Prisma <code>$queryRaw</code>) và danh sách trắng cho tên cột/bảng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">1.2 Injection trên NoSQL &amp; ORM</a></div><div class="lz-nsub">Kiểm kiểu dữ liệu lúc chạy để object kiểu <code>{"$ne": ""}</code> hay cây bộ lọc ORM lạ từ client không bao giờ lọt vào truy vấn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">1.3 Lệnh hệ thống &amp; Đi ngược thư mục</a></div><div class="lz-nsub">Bỏ gọi shell (<code>execFile</code> + <code>shell: false</code> + <code>--</code>) và khoá đường dẫn tệp bằng <code>path.resolve</code> + <code>realpathSync</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">1.4 Phòng thủ nhiều lớp (bài này)</div><div class="lz-nsub">Xếp chồng kiểm hợp lệ theo danh sách trắng, mã hoá đúng ngữ cảnh đầu ra và tách tài khoản CSDL quyền tối thiểu (<code>app_rw</code> / <code>reporter_ro</code> / <code>migrator</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tiếp theo: <a href="/courses/web-security/learn?lessonSlug=sec-1-5-lab">Lab 1</a> &rarr; <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Ch. 2 XSS</a> &rarr; <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">Ch. 3 Phân quyền</a></div><div class="lz-nsub">Tổng hợp cả bốn bài trong Lab Chương 1, sau đó đi sâu vào XSS/CSP trên trình duyệt và phân quyền từng bản ghi.</div></div></div>
</div>

<h3>Cách phát hiện lớp yếu và khoá bản vá bằng test hồi quy tự động</h3>
<p>Khi kiểm tra một dự án Node.js hoặc Spring Boot thật, bạn rà xem cả ba lớp phòng thủ có đứng vững hay không bằng ba cách sau:</p>
<ul>
  <li><strong>Kiểm thử biên thủ công (curl / Burp Repeater):</strong> thử gửi sai kiểu JSON (<code>{"roomCode": {"$ne": ""}}</code>), gửi thừa trường (<code>"role": "admin"</code>), số âm, khoảng giờ đảo ngược, chuỗi vượt giới hạn độ dài, tên hợp lệ có dấu nháy (<code>O'Brien</code>), liên kết <code>javascript:alert(1)</code> và chuỗi <code>=CMD</code> vào chức năng xuất CSV.</li>
  <li><strong>Kiểm toán quyền CSDL:</strong> trong <code>psql</code> của PostgreSQL, chạy <code>&#92;du</code> để xác nhận tài khoản app <em>không</em> mang cờ <code>Superuser</code>, <code>Create role</code> hay <code>Create DB</code>; truy vấn <code>information_schema.role_table_grants</code> để chắc chắn <code>labflow_app</code> không có quyền <code>DELETE</code>/<code>UPDATE</code> trên <code>audit_logs</code> và <code>labflow_reporter</code> chỉ đọc được view an toàn.</li>
  <li><strong>Công cụ quét tĩnh và động trong CI:</strong> <strong>Semgrep</strong> và <strong>CodeQL</strong> tự bắt các route thiếu middleware kiểm hợp lệ hoặc gọi raw SQL, còn <strong>OWASP ZAP</strong> tự bắn dữ liệu biên vào API (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>).</li>
</ul>
<p>Và quan trọng nhất, khoá cả ba lớp vào bộ test hồi quy tự động bằng <code>node:test</code> có sẵn để sau này có ai refactor cũng không làm yếu ngầm lớp nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 04-test-hoi-quy-phong-thu.mjs và chạy: node --test 04-test-hoi-quy-phong-thu.mjs</span>
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync, constants } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const ALLOWED_KEYS = new Set([
  'roomCode',
  'studentName',
  'seatCount',
  'startHour',
  'endHour',
  'note',
]);

function validateBookingStrict(body) {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, error: 'BODY_MUST_BE_OBJECT' };
  }
  const unknown = Object.keys(body).filter((k) =&gt; !ALLOWED_KEYS.has(k));
  if (unknown.length &gt; 0) return { ok: false, error: 'UNKNOWN_FIELDS' };

  if (typeof body.roomCode !== 'string' || typeof body.studentName !== 'string') {
    return { ok: false, error: 'INVALID_STRING_TYPES' };
  }
  const roomCode = body.roomCode.normalize('NFC').trim().toUpperCase();
  const studentName = body.studentName.normalize('NFC').trim();
  if (body.note !== undefined &amp;&amp; typeof body.note !== 'string') {
    return { ok: false, error: 'NOTE_MUST_BE_STRING' };
  }
  const note = (body.note ?? '').normalize('NFC').trim();

  if (!/^[A-Z][0-9]{3}$/.test(roomCode)) return { ok: false, error: 'INVALID_ROOM_CODE' };
  if (!/^[&#92;p{L}&#92;s'-]{2,60}$/u.test(studentName)) return { ok: false, error: 'INVALID_STUDENT_NAME' };
  if (note.length &gt; 200) return { ok: false, error: 'NOTE_TOO_LONG' };
  if (!Number.isInteger(body.seatCount) || body.seatCount &lt; 1 || body.seatCount &gt; 40) {
    return { ok: false, error: 'INVALID_SEAT_COUNT' };
  }
  if (
    !Number.isInteger(body.startHour) ||
    !Number.isInteger(body.endHour) ||
    body.startHour &lt; 7 ||
    body.endHour &gt; 21 ||
    body.endHour &lt;= body.startHour
  ) {
    return { ok: false, error: 'INVALID_HOURS' };
  }
  return { ok: true, booking: { roomCode, studentName, seatCount: body.seatCount, startHour: body.startHour, endHour: body.endHour, note } };
}

function encodeHtml(str) {
  return String(str)
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

function safeHttpUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl));
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
  } catch {
    return null;
  }
}

function encodeCsvCell(value) {
  let text = String(value);
  if (/^[=+&#92;-@&#92;t&#92;r]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

function createTempDb() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'labflow-did-test-'));
  const file = path.join(dir, 'test.sqlite');
  const db = new DatabaseSync(file);
  db.exec(&#96;
    CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT, password_hash TEXT);
    CREATE TABLE bookings (id INTEGER PRIMARY KEY, room TEXT, student TEXT);
    CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, action TEXT);
    CREATE VIEW v_booking_summary AS SELECT room, COUNT(*) AS total FROM bookings GROUP BY room;
    INSERT INTO users (email, password_hash) VALUES ('admin@labflow.local', '$argon2id$secret');
    INSERT INTO bookings (room, student) VALUES ('B301', 'An');
    INSERT INTO audit_logs (action) VALUES ('BOOT');
  &#96;);
  db.close();
  return { dir, file };
}

test('Layer 1: strict validator accepts O&#92;'Brien and rejects unknown fields / bad ranges', () =&gt; {
  const okRes = validateBookingStrict({
    roomCode: 'b301',
    studentName: "Liam O'Brien",
    seatCount: 5,
    startHour: 9,
    endHour: 11,
    note: 'Demo',
  });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.booking.roomCode, 'B301');

  assert.equal(
    validateBookingStrict({
      roomCode: 'B301',
      studentName: 'An',
      seatCount: 5,
      startHour: 9,
      endHour: 11,
      role: 'admin',
    }).error,
    'UNKNOWN_FIELDS'
  );
  assert.equal(
    validateBookingStrict({
      roomCode: 'B301',
      studentName: 'An',
      seatCount: -1,
      startHour: 9,
      endHour: 11,
    }).error,
    'INVALID_SEAT_COUNT'
  );
});

test('Layer 2: context-aware encoders neutralize HTML, javascript: URL, and CSV formula', () =&gt; {
  assert.equal(encodeHtml('&lt;img src=x onerror=alert(1)&gt;'), '&amp;lt;img src=x onerror=alert(1)&amp;gt;');
  assert.equal(safeHttpUrl('javascript:alert(1)'), null);
  assert.equal(safeHttpUrl('https://labflow.local/rooms?q=B301'), 'https://labflow.local/rooms?q=B301');
  assert.equal(encodeCsvCell("=CMD|' /C calc'!A0"), &#96;"'=CMD|' /C calc'!A0"&#96;);
});

test('Layer 3a: app_rw allows normal INSERT but blocks DROP TABLE and DELETE audit_logs', () =&gt; {
  const { dir, file } = createTempDb();
  const appDb = new DatabaseSync(file);
  appDb.setAuthorizer((action, arg1) =&gt; {
    if (action === constants.SQLITE_DROP_TABLE || action === constants.SQLITE_ALTER_TABLE) {
      return constants.SQLITE_DENY;
    }
    if ((action === constants.SQLITE_DELETE || action === constants.SQLITE_UPDATE) &amp;&amp; arg1 === 'audit_logs') {
      return constants.SQLITE_DENY;
    }
    return constants.SQLITE_OK;
  });
  try {
    appDb.prepare('INSERT INTO bookings (room, student) VALUES (?, ?)').run('C105', 'Minh');
    appDb.prepare('INSERT INTO audit_logs (action) VALUES (?)').run('BOOK_C105');
    assert.throws(() =&gt; appDb.exec('DROP TABLE audit_logs'), /not authorized/);
    assert.throws(() =&gt; appDb.exec('DELETE FROM audit_logs'), /not authorized/);
  } finally {
    appDb.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Layer 3b: reporter_ro allows summary view SELECT but blocks writes and password_hash reads', () =&gt; {
  const { dir, file } = createTempDb();
  const roDb = new DatabaseSync(file, { readOnly: true });
  roDb.setAuthorizer((action, arg1, arg2) =&gt; {
    if (action === constants.SQLITE_READ &amp;&amp; arg1 === 'users' &amp;&amp; arg2 === 'password_hash') {
      return constants.SQLITE_DENY;
    }
    return constants.SQLITE_OK;
  });
  try {
    const rows = roDb.prepare('SELECT room, total FROM v_booking_summary WHERE room = ?').all('B301');
    assert.equal(rows[0].total, 1);
    assert.throws(() =&gt; roDb.exec("UPDATE bookings SET student = 'X'"), /readonly/);
    assert.throws(
      () =&gt; roDb.prepare('SELECT email, password_hash FROM users').all(),
      /prohibited/
    );
  } finally {
    roDb.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
});</code></pre>

<div class="out">✔ Layer 1: strict validator accepts O'Brien and rejects unknown fields / bad ranges (0.699834ms)
✔ Layer 2: context-aware encoders neutralize HTML, javascript: URL, and CSV formula (0.134416ms)
✔ Layer 3a: app_rw allows normal INSERT but blocks DROP TABLE and DELETE audit_logs (6.896583ms)
✔ Layer 3b: reporter_ro allows summary view SELECT but blocks writes and password_hash reads (3.457834ms)
ℹ tests 4
ℹ suites 0
ℹ pass 4
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 72.339417</div>

<h3>Ở công ty làm thế nào</h3>
<p>Trong các đội backend Node.js và Spring Boot chuyên nghiệp, người duyệt PR (code reviewer) luôn soi bốn thói quen sau:</p>
<ul>
  <li><strong>Một chốt kiểm hợp lệ dùng chung:</strong> mọi tuyến nhận dữ liệu đều qua middleware schema (Zod / Joi / Jakarta Bean Validation) có chặn trường lạ và giới hạn kích thước thân request (xem thêm phòng chống payload khổng lồ và ReDoS ở <a href="/courses/web-security/learn?lessonSlug=sec-6-4-redos">Bài 6.4</a>).</li>
  <li><strong>Phản hồi lỗi sạch sẽ:</strong> trả mã HTTP <code>400</code> kèm thông điệp lỗi theo trường gọn gàng, tuyệt đối không in stack trace SQL hay tên bảng nội bộ ra client (xem <a href="/courses/web-security/learn?lessonSlug=sec-9-1-log">Bài 9.1</a>).</li>
  <li><strong>Không mã hoá HTML trước khi ghi CSDL:</strong> lưu dữ liệu nguyên bản đã kiểm hợp lệ qua truy vấn tham số hoá; giao việc mã hoá theo ngữ cảnh cho tầng xuất (React JSX, Thymeleaf <code>th:text</code>, bộ xuất CSV, bộ dựng URL).</li>
  <li><strong>Tách tài khoản CSDL theo môi trường:</strong> CI/CD giữ tài khoản <code>migrator</code> để chạy migration; container web chỉ giữ <code>app_rw</code>; dịch vụ báo cáo/BI dùng <code>reporter_ro</code> (thường nối vào bản sao chỉ-đọc — read replica) có bật sẵn <code>statement_timeout</code>.</li>
</ul>

<h4>Cách làm đúng vs. cách làm CHƯA ĐỦ mà nhiều người tưởng đủ</h4>
<table>
  <thead>
    <tr>
      <th>Cách làm</th>
      <th>Đánh giá</th>
      <th>Vì sao</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Kiểm schema danh sách trắng ở server (Zod / Bean Validation) + kiểm ngữ nghĩa + <code>z.strictObject()</code> / <code>.strict()</code></strong></td>
      <td><strong>Đúng chuẩn (Lớp 1)</strong></td>
      <td>Ép đúng kiểu lúc chạy, giới hạn độ dài/khoảng, chuẩn hoá Unicode, giữ luật nghiệp vụ và chặn trường lạ.</td>
    </tr>
    <tr>
      <td><strong>Chỉ kiểm ở frontend hoặc dùng danh sách đen chặn <code>'</code>, <code>--</code>, <code>&lt;script&gt;</code></strong></td>
      <td><strong>Chưa đủ</strong></td>
      <td>Kiểm ở client bị bỏ qua ngay bằng <code>curl</code>; danh sách đen chặn oan tên thật (<code>O'Brien</code>) nhưng lọt <code>&lt;img onerror&gt;</code>, Unicode toàn giác và lỗi logic.</td>
    </tr>
    <tr>
      <td><strong>Lưu nguyên bản qua tham số + mã hoá đúng ngữ cảnh lúc xuất (HTML / thuộc tính có ngoặc / URL / CSV)</strong></td>
      <td><strong>Đúng chuẩn (Lớp 2)</strong></td>
      <td>Chống injection ở mọi đầu ra trong khi giữ sạch tìm kiếm, API di động và xuất tệp mà không bị mã hoá kép.</td>
    </tr>
    <tr>
      <td><strong>Gắn middleware mã hoá HTML toàn bộ <code>req.body</code> trước khi lưu CSDL</strong></td>
      <td><strong>Phản mẫu (Sai cách)</strong></td>
      <td>Làm hỏng tìm kiếm SQL, hiện ký tự lỗi trên app iOS/PDF, gây mã hoá kép <code>&amp;amp;#39;</code> ở React và lọt URL <code>javascript:</code>.</td>
    </tr>
    <tr>
      <td><strong>Tách <code>migrator</code>, <code>app_rw</code> (nhật ký chỉ-thêm) và <code>reporter_ro</code> (chỉ-đọc qua view + timeout)</strong></td>
      <td><strong>Đúng chuẩn (Lớp 3)</strong></td>
      <td>Khoanh vùng bán kính sát thương ngay tại động cơ CSDL dù có lỗ hổng injection hay zero-day lọt tới SQL.</td>
    </tr>
    <tr>
      <td><strong>Chạy ứng dụng production bằng <code>postgres</code> superuser hoặc <code>GRANT ALL PRIVILEGES</code></strong></td>
      <td><strong>Nguy hiểm</strong></td>
      <td>Một lỗ SQLi duy nhất đủ để <code>DROP TABLE</code>, xoá nhật ký kiểm toán, đọc mọi bảng hay chạy lệnh OS bằng <code>COPY TO PROGRAM</code>.</td>
    </tr>
  </tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Input Validation, Sanitization và Output Encoding khác nhau thế nào — và vì sao không thể chỉ làm một trong ba?"</strong><br>
  <em>Cách trả lời ngắn:</em> <strong>Input Validation (kiểm hợp lệ đầu vào)</strong> quyết định nhận hay từ chối dữ liệu tại cửa server theo kiểu, danh sách trắng, khoảng giá trị và luật nghiệp vụ. <strong>Output Encoding (mã hoá đầu ra)</strong> chuyển ký tự đặc biệt thành dạng vô hại ngay trước một ngữ cảnh đích cụ thể (HTML, thuộc tính có ngoặc, URL, JSON, CSV) mà không làm biến dạng dữ liệu gốc. <strong>Sanitization (làm sạch)</strong> lọc bỏ thẻ/thuộc tính độc trong nội dung giàu định dạng (HTML/Markdown) khi cần giữ lại định dạng an toàn. Phải kết hợp cả kiểm hợp lệ lẫn tham số hoá/mã hoá vì dữ liệu nghiệp vụ hợp lệ (như <code>O'Brien</code> hay <code>A&amp;B &lt;2M</code>) vẫn chứa ký tự đặc biệt với SQL hoặc HTML.</li>
  <li><strong>"Vì sao mã hoá HTML dữ liệu người dùng trước khi lưu xuống CSDL bị coi là cách làm sai (anti-pattern)?"</strong><br>
  <em>Cách trả lời ngắn:</em> Lúc lưu xuống CSDL, bạn chưa biết dữ liệu đó sau này sẽ xuất đi những đâu. Lưu sẵn dạng thực thể HTML làm gãy câu tìm kiếm <code>LIKE</code> và sắp xếp, khiến app di động hay tệp CSV in thô chữ <code>&amp;#39;</code>, gây mã hoá kép (<code>&amp;amp;#39;</code>) khi React/Next.js tự thoát lại, mà vẫn không bảo vệ được ngữ cảnh ngoài HTML như <code>href="javascript:..."</code> hay công thức CSV. Cách chuẩn là lưu nguyên bản bằng truy vấn tham số hoá và mã hoá đúng ngữ cảnh ở từng cửa xuất.</li>
  <li><strong>"Nếu cả đội đã dùng Prisma truy vấn tham số hoá ở mọi nơi rồi, tại sao vẫn cần tách tài khoản PostgreSQL quyền tối thiểu?"</strong><br>
  <em>Cách trả lời ngắn:</em> Tư duy phòng thủ nhiều lớp luôn giả định một lớp có thể thủng: sau này có thể ai đó dùng <code>$queryRawUnsafe</code> cho một báo cáo phức tạp, một thư viện phụ dính lỗ hổng, hoặc lộ chuỗi kết nối CSDL. Tách riêng <code>migrator</code> (chỉ chạy DDL ở CI), <code>app_rw</code> (không <code>DROP</code>/<code>ALTER</code>, bảng <code>audit_logs</code> chỉ-thêm) và <code>reporter_ro</code> (chỉ đọc view đã che <code>password_hash</code>, có <code>statement_timeout</code>) giúp chính PostgreSQL chặn bớt hậu quả nếu có sự cố.</li>
  <li><strong>"Một lập trình viên nói chức năng xuất tệp CSV của họ đã an toàn vì đã chạy <code>encodeHtml</code> cho từng ô. Chỗ nào sai?"</strong><br>
  <em>Cách trả lời ngắn:</em> Sai ngữ cảnh! Phần mềm bảng tính như Excel hay Calc xem các ô bắt đầu bằng <code>=</code>, <code>+</code>, <code>-</code> hoặc <code>@</code> là công thức (lỗi CSV Formula Injection), còn <code>encodeHtml</code> không hề chạm vào chuỗi <code>=CMD|...</code>. Muốn xuất CSV an toàn phải vô hiệu hoá ký tự mở đầu công thức (như thêm dấu nháy đơn <code>'</code> phía trước) kết hợp bọc ngoặc kép chuẩn RFC 4180 (<code>""</code>).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Tạo thư mục <code>defence-in-depth-lab</code> trên máy bạn, chép <code>01-validate-allowlist-va-bay.mjs</code> và <code>02-encode-theo-ngu-canh.mjs</code> rồi chạy cả hai bằng lệnh <code>node</code>. Quan sát danh sách đen chặn oan <code>O'Brien</code> mà lại bỏ lọt <code>role: 'admin'</code>, và quan sát việc mã hoá trước khi lưu làm gãy truy vấn <code>LIKE</code> trên SQLite.</li>
  <li>Chép và chạy <code>03-quyen-toi-thieu-db.mjs</code>. Thấy tận mắt bảng <code>audit_logs</code> biến mất khi nối bằng siêu quyền, rồi vẫn nguyên vẹn khi đổi sang <code>app_rw</code> và <code>reporter_ro</code>.</li>
  <li>Chép <code>04-test-hoi-quy-phong-thu.mjs</code> rồi chạy <code>node --test 04-test-hoi-quy-phong-thu.mjs</code> để xác nhận 4 bài test mẫu chạy xanh.</li>
  <li>Trong <code>04-test-hoi-quy-phong-thu.mjs</code>, viết thêm ca <code>test(...)</code> thứ 5 kiểm cùng lúc ba tình huống biên: (a) <code>validateBookingStrict</code> từ chối object kiểu NoSQL trong trường <code>note</code> (<code>{ $ne: '' }</code>) bằng lỗi <code>'NOTE_MUST_BE_STRING'</code>, (b) <code>safeHttpUrl('data:text/html,&lt;script&gt;alert(1)&lt;/script&gt;')</code> trả về <code>null</code>, và (c) <code>encodeCsvCell('+1+1')</code> trả về <code>"'+1+1"</code>. Chạy lại <code>node --test 04-test-hoi-quy-phong-thu.mjs</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> lệnh <code>node --test 04-test-hoi-quy-phong-thu.mjs</code> in ra <code>tests 5</code>, <code>pass 5</code>, <code>fail 0</code>, và cả ba lớp (kiểm hợp lệ, mã hoá theo ngữ cảnh, CSDL quyền tối thiểu) đều được kiểm chứng tự động.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Defence in Depth (phòng thủ nhiều lớp)</span><span class="v">Xếp chồng nhiều chốt bảo vệ độc lập (kiểm hợp lệ, API tham số hoá/mã hoá đầu ra, quyền tối thiểu, ghi log) để một lớp thủng không làm sập cả hệ thống.</span></div>
  <div class="kv"><span class="k">Input Validation (kiểm tra hợp lệ đầu vào, CWE-20)</span><span class="v">Kiểm dữ liệu gửi tới server về kiểu lúc chạy, dạng chuẩn hoá, danh sách trắng cú pháp, giới hạn độ dài/khoảng, trường lạ và luật nghiệp vụ trước khi xử lý.</span></div>
  <div class="kv"><span class="k">Canonicalization / Normalization (chuẩn hoá)</span><span class="v">Đưa các cách viết tương đương (khoảng trắng, Unicode <code>NFC</code>, giải mã URL một lần) về một dạng chuẩn duy nhất <em>trước</em> khi chạy kiểm tra hợp lệ.</span></div>
  <div class="kv"><span class="k">Context-Aware Output Encoding (mã hoá đầu ra theo ngữ cảnh, CWE-116)</span><span class="v">Thoát hoặc vô hiệu hoá ký tự đặc biệt ngay trước từng cửa xuất cụ thể (thân HTML, thuộc tính có ngoặc, URL, JSON, CSV) mà không sửa dữ liệu gốc trong CSDL.</span></div>
  <div class="kv"><span class="k">Double Encoding (mã hoá kép)</span><span class="v">Lỗi do mã hoá HTML trước khi lưu vào CSDL rồi lại thoát thêm lần nữa khi hiển thị (biến <code>'</code> thành <code>&amp;amp;#39;</code>), đồng thời làm hỏng tìm kiếm CSDL.</span></div>
  <div class="kv"><span class="k">CSV Formula Injection (chèn công thức bảng tính)</span><span class="v">Kỹ thuật nhét công thức bắt đầu bằng <code>=</code>, <code>+</code>, <code>-</code> hoặc <code>@</code> vào tệp CSV để có thể kích hoạt lệnh khi nạn nhân mở bằng Excel hoặc Calc.</span></div>
  <div class="kv"><span class="k">Principle of Least Privilege (nguyên tắc quyền tối thiểu, CWE-250)</span><span class="v">Chỉ cấp cho mỗi tài khoản CSDL, dịch vụ hay tiến trình đúng những bảng, thao tác và khung nhìn tối thiểu cần cho việc của nó — tuyệt đối không dùng superuser lúc chạy web.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Phòng thủ nhiều lớp (Defence in Depth)</strong> nghĩa là không bao giờ đặt cược toàn bộ hệ thống vào một chốt duy nhất: hãy xếp chồng kiểm hợp lệ ở server, tham số hoá/mã hoá đúng ngữ cảnh, tài khoản CSDL quyền tối thiểu và giám sát.</li>
  <li><strong>Kiểm hợp lệ đầu vào</strong> phải chạy ở server bằng danh sách trắng chặt, kiểm kiểu lúc chạy, chuẩn hoá Unicode trước khi kiểm, giới hạn độ dài/khoảng, chặn trường lạ và kiểm luật nghiệp vụ — không trông chờ vào kiểm phía client hay danh sách đen dễ vỡ.</li>
  <li>Kiểm hợp lệ giúp thu hẹp bề mặt tấn công nhưng <strong>không thể thay thế tham số hoá hay mã hoá đầu ra</strong>, vì dữ liệu thật hợp lệ (như <code>O'Brien</code> hay <code>A&amp;B</code>) vẫn chứa ký tự đặc biệt với SQL hoặc HTML.</li>
  <li><strong>Lưu dữ liệu nguyên bản an toàn qua truy vấn tham số hoá và mã hoá ngay trước từng cửa ra</strong> (thân HTML, thuộc tính có ngoặc kép, danh sách trắng giao thức URL + <code>encodeURIComponent</code>, JSON, vô hiệu hoá công thức CSV) — tuyệt đối không mã hoá HTML trước khi lưu vào CSDL.</li>
  <li><strong>Quyền tối thiểu trên PostgreSQL</strong> tách riêng <code>migrator</code> (DDL chỉ ở CI), <code>app_rw</code> (không <code>DROP</code>/<code>ALTER</code>, bảng <code>audit_logs</code> chỉ-thêm) và <code>reporter_ro</code> (chỉ-đọc qua view che <code>password_hash</code>, có <code>statement_timeout</code>) để khoanh vùng sát thương ngay cả khi có lỗi lọt qua.</li>
  <li>Khoá cả ba lớp bằng bộ test hồi quy <code>node --test</code> tự động và kiểm tra quyền CSDL trong CI trước khi sang bài Lab Chương 1.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Input Validation Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn cho lập trình viên về danh sách trắng, kiểm cú pháp vs. ngữ nghĩa, chuẩn hoá và vì sao kiểm hợp lệ không thay thế mã hoá đầu ra.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Injection Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu tổng hợp phòng chống injection đa công nghệ kết hợp API an toàn, kiểm hợp lệ đầu vào, mã hoá theo ngữ cảnh và quyền tối thiểu.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/20.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-20: Improper Input Validation</span><span class="lc-sub">Đặc tả chính thức dùng trong các cảnh báo CVE và công cụ SAST cho nhóm lỗi thiếu hoặc sai lớp kiểm hợp lệ đầu vào.</span></span>
</a>
<a class="link-card" href="https://cwe.mitre.org/data/definitions/250.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">MITRE CWE-250: Execution with Unnecessary Privileges</span><span class="lc-sub">Tài liệu giải thích vì sao chạy ứng dụng hoặc kết nối CSDL bằng đặc quyền dư thừa làm nhân rộng thiệt hại của mọi lỗ hổng khác.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp theo: 1.5 — Lab chương 1 + Mốc dự án 1</span><span class="lc-sub">Ghép SQLi, NoSQLi, Lệnh/Đường dẫn và Phòng thủ nhiều lớp để tăng cứng một backend mini và áp Chương 1 vào dự án cuối khoá của bạn.</span></span>
</a>
<a class="link-card" href="/courses/postgresql">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">Khoá liên quan: PostgreSQL</span><span class="lc-sub">Học sâu về role, GRANT/REVOKE, khung nhìn (view), schema và cách tăng cứng CSDL PostgreSQL trên production.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — 🧪 Lab 1: Injection & Defence in Depth + 🛠 Milestone 1|||1.5 — 🧪 Lab 1: Injection & Phòng thủ nhiều lớp + 🛠 Mốc dự án 1",
      slug: "sec-1-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Thực hành tổng hợp phá, vá và viết test hồi quy cho 4 lỗ hổng Injection của Chương 1 (SQLi, NoSQL/ORM, Command Injection/Path Traversal, Defence in Depth) và hoàn thành Mốc dự án 1.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · Lab &amp; Project Milestone 1</span>
<h2>Break, harden, and lock down a 4-bug backend — then shield your own project against Injection</h2>
<p class="lead">Across <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a> through <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Lesson 1.4</a>, you tackled SQL injection, NoSQL/ORM injection, OS command injection, path traversal, and Defence in Depth one lesson at a time. In a real sprint, vulnerabilities rarely arrive neatly labelled in separate folders — they sit side by side inside the same service. In this lab, you will run a deliberately vulnerable local Node.js mini-app (<strong>EquipDesk</strong>), reproduce four realistic exploits on your machine, patch every root cause, verify your work against a 10-point automated rubric, and ship <strong>Project Milestone 1</strong> on the course-long topic you chose in <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a>.</p>

<div class="callout warn"><strong>Ethical boundary &amp; OWASP scope:</strong> every exploit and test in this lab runs strictly inside an isolated temporary directory and temporary SQLite database created and deleted by your own local Node.js script (never against external servers or anything outside <code>127.0.0.1</code>, per the rules in <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Lesson 0.1</a>). This lab integrates <strong>A05:2025 Injection</strong> (previously <strong>A03:2021</strong>), <strong>A01:2025 Broken Access Control</strong> (also <strong>A01:2021</strong>, covering Path Traversal), <strong>A06:2025 Insecure Design</strong> (previously <strong>A04:2021</strong>), and <strong>A02:2025 Security Misconfiguration</strong> (previously <strong>A05:2021</strong>).</div>

<h3>Scenario &amp; sprint ticket: hardening EquipDesk before campus launch</h3>
<p>Picture a familiar university or OJT internship situation: your team built <strong>EquipDesk</strong>, a small backend service that lets students search lab equipment, look up checkout tickets with a PIN, export receipt summaries, and submit new checkout requests. The functional demo went smoothly, and launch is scheduled for Monday morning. During a pre-release security review, your tech lead assigns you an urgent hardening ticket because a single service now has four open injection doors.</p>
<p>Think of EquipDesk like a busy campus equipment counter before open house. Four different clerks sit behind the counter, each handling one paper form: the catalog clerk reads your search slip directly into the filing command (SQLi), the ticket desk blindly trusts whatever stamped condition card you slide over (NoSQL operator injection), the archive runner yells your filename down the hallway to a shell helper and walks anywhere you tell them to go (Command Injection + Path Traversal), and the intake desk writes down extra fields like "VIP Admin" without checking numbers or wrapping notes before posting them on the lobby board (missing Defence in Depth).</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-5-lab-a1.webp?v=2" alt="Illustration of a four-station security hardening pipeline inspecting incoming requests across SQL parameterization, document type filtering, file-path containment, and layered defence before reaching the core database."></p>
<p><em>Above:</em> the four security checkpoints you will build across EquipDesk in this lab — parameterized SQL with an allowlisted sort map, strict runtime type filtering for document queries, shell-free file access with real-path containment, and a layered defence of strict validation, output encoding, and a read-only database handle.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Equipment search — SQLi &amp; ORDER BY (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1</a>)</div><div class="lz-nsub"><code>searchEquipmentUnsafe</code> concatenates <code>keyword</code> and <code>sortBy</code> directly into SQL, letting a <code>UNION SELECT</code> dump <code>staff.api_key</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ticket lookup — NoSQL operator injection (<a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Lesson 1.2</a>)</div><div class="lz-nsub"><code>lookupTicketUnsafe</code> forwards raw JSON fields into a MongoDB-style matcher, so <code>{"$ne": ""}</code> bypasses the PIN and <code>{"$regex": "^93"}</code> leaks digits blind.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Receipt summary — Command injection &amp; Path traversal (<a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3</a>)</div><div class="lz-nsub"><code>summarizeReceiptUnsafe</code> passes <code>path.join(rootDir, fileName)</code> into <code>execSync("wc -l ...")</code>, enabling both shell execution (<code>; echo PWNED</code>) and reading <code>../secrets/db-creds.txt</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Checkout intake &amp; DB role — Missing Defence in Depth (<a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Lesson 1.4</a>)</div><div class="lz-nsub"><code>renderTicketCardUnsafe</code> accepts extra keys like <code>role: "admin"</code>, allows negative quantities, injects raw HTML into the card, and runs on a full-privilege database handle that can wipe <code>audit_logs</code>.</div></div></div>
</div>

<h3>Numbered lab requirements</h3>
<p>Work through these six requirements in order on your local machine (Node.js 22.13+ runs <code>node:sqlite</code> without extra flags; Node 22.5–22.12 requires <code>--experimental-sqlite</code>). <strong>Windows note:</strong> the starter script calls <code>wc -l</code> (needs WSL or Git Bash), and Test #6 in <code>03-bo-test-cham-diem.mjs</code> calls <code>fs.symlinkSync</code> inside <code>before()</code> — on native Windows, creating symlinks requires enabling <strong>Developer Mode</strong> or running the terminal as Administrator, so the smoothest option is running both the starter and tests in <strong>WSL</strong>.</p>
<ol>
  <li><strong>Reproduce all four exploits locally:</strong> run the starter script <code>01-starter-lo-hong.mjs</code> and confirm you can see the leaked <code>sk_live_equipdesk_9942a</code> API key, the bypassed <code>ADMIN_01</code> ticket, the executed <code>PWNED_VIA_SHELL</code> line, the leaked <code>DB_ADMIN_PASSWORD</code>, the mass-assigned <code>role: "admin"</code>, the unencoded <code>&lt;img onerror=...&gt;</code> tag, and the wiped <code>audit_logs</code> table.</li>
  <li><strong>Patch SQL Injection and <code>ORDER BY</code> (<code>searchEquipmentSafe</code>):</strong> use a parameterized placeholder (<code>?</code>) with escaped <code>LIKE</code> wildcards (<code>&#92;</code>, <code>%</code>, <code>_</code>), map <code>sortBy</code> through a strict <code>Map</code> allowlist (never a plain object vulnerable to <code>__proto__</code>), and execute against a <strong>read-only</strong> database handle.</li>
  <li><strong>Patch NoSQL Operator Injection (<code>lookupTicketSafe</code>):</strong> validate at runtime that both <code>studentCode</code> and <code>pin</code> are plain strings matching strict format allowlists, reject objects/arrays with HTTP 400, and compare PINs using <code>crypto.timingSafeEqual</code>.</li>
  <li><strong>Patch Command Injection and Path Traversal (<code>summarizeReceiptSafe</code>):</strong> remove <code>execSync</code> completely and count lines in pure Node.js (<code>fs.readFileSync</code>), enforce a strict filename allowlist regex (<code>/^receipt-[0-9]{3,6}&#92;.txt$/</code>), reject null bytes, verify containment with <code>fs.realpathSync</code> + <code>realRoot + path.sep</code> so sibling directories and symlinks cannot escape, and map missing files (<code>ENOENT</code>) to a clean <code>RECEIPT_NOT_FOUND</code> error (HTTP 404) without leaking internal server paths.</li>
  <li><strong>Apply Defence in Depth (<code>validateCheckoutRequest</code> &amp; <code>renderTicketCardSafe</code>):</strong> normalize strings with <code>NFC</code> + <code>trim</code>, reject unknown fields (blocking <code>role: "admin"</code>), enforce syntactic and semantic bounds (<code>qty</code> 1–10, <code>returnHour &gt; borrowHour</code>), store raw clean text, and HTML-encode only at render time.</li>
  <li><strong>Export all 5 functions and prove every fix with automated tests:</strong> because <code>01-starter-lo-hong.mjs</code> is a standalone exploit demo (it exports nothing and does not define <code>validateCheckoutRequest</code> or the <code>*Safe</code> functions), create <code>chay/sec-1-5-lab/my-fix.mjs</code> from a clean skeleton (or remove the starter's top-level demo block if you copy it for reference) and <code>export</code> these exact five signatures expected by the grader:
    <code>searchEquipmentSafe(readOnlyDb, { keyword = '', sortBy = 'code' } = {})</code>,
    <code>lookupTicketSafe(collection, reqBody)</code>,
    <code>summarizeReceiptSafe(rootDir, fileName)</code>,
    <code>validateCheckoutRequest(reqBody)</code>, and
    <code>renderTicketCardSafe(ticket)</code>.
    Then update line 15 of <code>03-bo-test-cham-diem.mjs</code> to <code>} from './my-fix.mjs';</code>, run <code>node --test</code>, and achieve <strong>10/10 passing tests</strong> (0 failures).</li>
</ol>

<h3>Starter code — run and watch all 4 vulnerabilities break EquipDesk</h3>
<p>Create <code>chay/sec-1-5-lab/01-starter-lo-hong.mjs</code> with the code below and run <code>node chay/sec-1-5-lab/01-starter-lo-hong.mjs</code>. Every file and database is created inside your OS temp folder and automatically deleted in the <code>finally</code> block. <em>(On Windows, use WSL or Git Bash for <code>wc -l</code>; later, when running <code>03-bo-test-cham-diem.mjs</code>, enable Windows Developer Mode or run inside WSL so <code>fs.symlinkSync</code> in <code>before()</code> succeeds.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 01-starter-lo-hong.mjs and run: node 01-starter-lo-hong.mjs</span>
<span class="tok-comment">// Lab 1 Starter App: "EquipDesk" — deliberately vulnerable mini-app (LOCAL ONLY).</span>
import { DatabaseSync } from 'node:sqlite';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

<span class="tok-comment">// --- Setup isolated temp workspace &amp; SQLite database (auto-cleaned at end) ---</span>
const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'equipdesk-lab1-'));
const receiptsRoot = path.join(workDir, 'receipts');
const secretsDir = path.join(workDir, 'secrets');
const siblingDir = path.join(workDir, 'receipts-backup');
fs.mkdirSync(receiptsRoot, { recursive: true });
fs.mkdirSync(secretsDir, { recursive: true });
fs.mkdirSync(siblingDir, { recursive: true });

fs.writeFileSync(
  path.join(receiptsRoot, 'receipt-101.txt'),
  'Ticket: T-101&#92;nItem: Oscilloscope Tektronix&#92;nQty: 1&#92;nStatus: APPROVED&#92;n'
);
fs.writeFileSync(
  path.join(secretsDir, 'db-creds.txt'),
  'DB_ADMIN_PASSWORD=super_secret_lab_admin_2026&#92;n'
);
fs.writeFileSync(
  path.join(siblingDir, 'audit-dump.txt'),
  'INTERNAL_BACKUP_KEY=backup_key_9981&#92;n'
);

const dbPath = path.join(workDir, 'equipdesk.db');
const db = new DatabaseSync(dbPath);
db.exec(&#96;
  CREATE TABLE equipment (
    id INTEGER PRIMARY KEY,
    code TEXT NOT NULL,
    name TEXT NOT NULL,
    available_qty INTEGER NOT NULL
  );
  CREATE TABLE staff (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL,
    api_key TEXT NOT NULL,
    role TEXT NOT NULL
  );
  CREATE TABLE audit_logs (
    id INTEGER PRIMARY KEY,
    action TEXT NOT NULL
  );
  INSERT INTO equipment VALUES
    (1, 'OSC-01', 'Oscilloscope 100MHz', 4),
    (2, 'RPI-05', 'Raspberry Pi 5 Kit', 12),
    (3, 'CAM-02', 'USB-C Lab Camera', 6);
  INSERT INTO staff VALUES
    (1, 'admin_lab', 'sk_live_equipdesk_9942a', 'ADMIN'),
    (2, 'tech_hoa', 'sk_live_tech_4410b', 'STAFF');
  INSERT INTO audit_logs VALUES
    (1, 'INIT_INVENTORY'),
    (2, 'APPROVED_TICKET_T101');
&#96;);

<span class="tok-comment">// Simulated MongoDB collection for checkout tickets</span>
const tickets = [
  { id: 'T-101', studentCode: 'SE180001', pin: '4821', item: 'OSC-01', note: 'Need for IoT lab' },
  { id: 'T-102', studentCode: 'ADMIN_01', pin: '9307', item: 'MASTER-KEY', note: 'Lab storage master' },
];

<span class="tok-comment">// Simulated MongoDB query matcher (supports $ne and $regex operators)</span>
function matchMongoDoc(doc, query) {
  for (const [field, cond] of Object.entries(query)) {
    const val = doc[field];
    if (cond !== null &amp;&amp; typeof cond === 'object' &amp;&amp; !Array.isArray(cond)) {
      if ('$ne' in cond &amp;&amp; !(val !== cond.$ne)) return false;
      if ('$regex' in cond &amp;&amp; !new RegExp(cond.$regex).test(String(val))) return false;
    } else if (val !== cond) {
      return false;
    }
  }
  return true;
}

<span class="tok-comment">// BUG 1 (Lesson 1.1): SQL Injection in WHERE + ORDER BY concatenation</span>
function searchEquipmentUnsafe(conn, { keyword = '', sortBy = 'code' }) {
  const sql =
    &#96;SELECT id, code, name, available_qty FROM equipment &#96; +
    &#96;WHERE name LIKE '%&#36;{keyword}%' ORDER BY &#36;{sortBy}&#96;;
  return conn.prepare(sql).all();
}

<span class="tok-comment">// BUG 2 (Lesson 1.2): NoSQL Operator Injection (raw JSON passed to query)</span>
function lookupTicketUnsafe(collection, reqBody) {
  const query = {
    studentCode: reqBody.studentCode,
    pin: reqBody.pin,
  };
  return collection.find((doc) =&gt; matchMongoDoc(doc, query)) ?? null;
}

<span class="tok-comment">// BUG 3 (Lesson 1.3): Command Injection + Path Traversal</span>
function summarizeReceiptUnsafe(rootDir, fileName) {
  const target = path.join(rootDir, fileName);
  const lineCountOut = execSync(&#96;wc -l &#36;{target}&#96;, { encoding: 'utf8' }).trim();
  const preview = fs.existsSync(target)
    ? fs.readFileSync(target, 'utf8').trim().split('&#92;n')[0]
    : '(no file preview)';
  return { lineCountOut, preview };
}

<span class="tok-comment">// BUG 4 (Lesson 1.4): No input validation, no HTML encoding, over-privileged DB</span>
function renderTicketCardUnsafe(reqBody) {
  const ticket = { ...reqBody, status: 'PENDING' };
  const html = &#96;&lt;div class="ticket"&gt;&lt;h4&gt;&#36;{ticket.item}&lt;/h4&gt;&lt;p&gt;&#36;{ticket.note}&lt;/p&gt;&lt;/div&gt;&#96;;
  return { ticket, html };
}

try {
  console.log('=== [1] SQL INJECTION (UNION dump of staff.api_key) ===');
  const sqliPayload = &#96;' UNION SELECT id, username, api_key, role FROM staff --&#96;;
  console.log(searchEquipmentUnsafe(db, { keyword: sqliPayload }));

  console.log('&#92;n=== [2] NoSQL OPERATOR INJECTION ($ne bypass + $regex probe) ===');
  const bypassTicket = lookupTicketUnsafe(tickets, {
    studentCode: 'ADMIN_01',
    pin: { $ne: '' },
  });
  console.log('Bypass with $ne:', bypassTicket);
  const regexHit = lookupTicketUnsafe(tickets, {
    studentCode: 'ADMIN_01',
    pin: { $regex: '^93' },
  });
  console.log('Blind $regex ^93 matched?:', Boolean(regexHit));

  console.log('&#92;n=== [3A] COMMAND INJECTION (shell metacharacter ;) ===');
  const cmdHit = summarizeReceiptUnsafe(receiptsRoot, 'receipt-101.txt; echo PWNED_VIA_SHELL');
  console.log(cmdHit.lineCountOut);

  console.log('&#92;n=== [3B] PATH TRAVERSAL (../secrets/db-creds.txt) ===');
  const leaked = summarizeReceiptUnsafe(receiptsRoot, '../secrets/db-creds.txt');
  console.log('Leaked file preview:', leaked.preview);

  console.log('&#92;n=== [4] MISSING DEFENCE IN DEPTH (Validate + Encode + Least Privilege) ===');
  const unsafeCard = renderTicketCardUnsafe({
    item: 'OSC-01',
    qty: -5,
    role: 'admin',
    note: '&lt;img src=x onerror=alert(1)&gt;',
  });
  console.log('Mass-assigned ticket:', unsafeCard.ticket);
  console.log('Unencoded HTML:', unsafeCard.html);

  db.exec('DELETE FROM audit_logs');
  const remainingLogs = db.prepare('SELECT COUNT(*) AS n FROM audit_logs').get();
  console.log('Audit logs left after DELETE on over-privileged DB:', remainingLogs.n);
} finally {
  db.close();
  fs.rmSync(workDir, { recursive: true, force: true });
}</code></pre>

<div class="out">=== [1] SQL INJECTION (UNION dump of staff.api_key) ===
[
  [Object: null prototype] {
    id: 1,
    code: 'OSC-01',
    name: 'Oscilloscope 100MHz',
    available_qty: 4
  },
  [Object: null prototype] {
    id: 1,
    code: 'admin_lab',
    name: 'sk_live_equipdesk_9942a',
    available_qty: 'ADMIN'
  },
…
]

=== [2] NoSQL OPERATOR INJECTION ($ne bypass + $regex probe) ===
Bypass with $ne: {
  id: 'T-102',
  studentCode: 'ADMIN_01',
  pin: '9307',
  item: 'MASTER-KEY',
  note: 'Lab storage master'
}
Blind $regex ^93 matched?: true

=== [3A] COMMAND INJECTION (shell metacharacter ;) ===
4 /var/folders/vz/1ssh970n4wgfbntrn0y6mz4m0000gn/T/equipdesk-lab1-wDqVSu/receipts/receipt-101.txt
PWNED_VIA_SHELL

=== [3B] PATH TRAVERSAL (../secrets/db-creds.txt) ===
Leaked file preview: DB_ADMIN_PASSWORD=super_secret_lab_admin_2026

=== [4] MISSING DEFENCE IN DEPTH (Validate + Encode + Least Privilege) ===
Mass-assigned ticket: {
  item: 'OSC-01',
  qty: -5,
  role: 'admin',
  note: '&lt;img src=x onerror=alert(1)&gt;',
  status: 'PENDING'
}
Unencoded HTML: &lt;div class="ticket"&gt;&lt;h4&gt;OSC-01&lt;/h4&gt;&lt;p&gt;&lt;img src=x onerror=alert(1)&gt;&lt;/p&gt;&lt;/div&gt;
Audit logs left after DELETE on over-privileged DB: 0</div>

<p>Look closely at what just happened in less than one second: a single search input dumped live staff API keys; a 12-character JSON object unlocked the admin storage ticket without knowing its PIN; a semicolon executed an arbitrary shell command; <code>../</code> read database credentials outside the receipts folder; and a stray write wiped every audit log entry.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Patching symptoms with a string denylist instead of fixing the boundary.</strong> When developers hurry through a lab or sprint bug, the most tempting shortcut is to add <code>if (input.includes('UNION') || input.includes('../') || input.includes(';')) throw ...</code>. That breaks on the very next bypass: mixed-case <code>uNiOn</code>, double-dot <code>....//</code> after naive <code>replaceAll('../', '')</code>, shell substitution <code>&#36;(id)</code>, or a symlink sitting legally inside <code>receipts/</code>. Always replace dangerous APIs with safe structural primitives (parameterization, runtime type checks, shell-free I/O, canonical real-path containment, and allowlists).</p></div>

<h3>3-tier hints — read one tier at a time</h3>
<p>Attempt your own fix in <code>my-fix.mjs</code> first. Only read Tier 1 if you feel stuck, then Tier 2, and finally Tier 3 before checking the full reference solution below.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tier 1 · Direction</span><span class="lz-t">Separate code from data at every boundary</span><span class="lz-d">Ask four questions: (1) Can SQL values use <code>?</code> while <code>ORDER BY</code> maps from a fixed <code>Map</code>? (2) Can Mongo/JSON fields require <code>typeof === 'string'</code> before matching? (3) Do you even need <code>child_process</code> to count lines in a text file? (4) Which keys are allowed on checkout, and when should HTML encoding happen?</span></div>
  <div class="lz-step"><span class="lz-k">Tier 2 · Checkpoints</span><span class="lz-t">Specific primitives and traps to close</span><span class="lz-d">For SQL <code>LIKE</code>, escape <code>&#92;</code>, <code>%</code>, and <code>_</code> with <code>ESCAPE '&#92;'</code> so searching <code>%</code> does not dump every row — and always escape <code>&#92;</code> <em>first</em> (or in one single-pass regex): if <code>&#92;</code> is not escaped, input like <code>&#92;%</code> turns into <code>&#92;&#92;%</code> after escaping <code>%</code>, which SQL reads as a literal <code>&#92;</code> followed by an active <code>%</code> wildcard (and escaping <code>&#92;</code> after <code>%</code> would double-escape the backslashes you just inserted). For NoSQL, check <code>typeof</code> AND format regex, then compare PINs with <code>crypto.timingSafeEqual</code> (checking byte length first). For paths, resolve symlinks with <code>fs.realpathSync</code> (wrapping <code>ENOENT</code> into <code>RECEIPT_NOT_FOUND</code>) and check <code>realTarget.startsWith(realRoot + path.sep)</code>. For Defence in Depth, open the reporting DB with <code>{ readOnly: true }</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Tier 3 · Near solution</span><span class="lz-t">Exact function signatures matching the 10-point grader</span><span class="lz-d">Export five functions from <code>my-fix.mjs</code>: <code>searchEquipmentSafe(readOnlyDb, { keyword, sortBy })</code> throwing <code>INVALID_SORT_COLUMN</code>; <code>lookupTicketSafe(collection, reqBody)</code> returning <code>{ status: 400, error: 'INVALID_FIELD_TYPES' }</code> on non-strings; <code>summarizeReceiptSafe(rootDir, fileName)</code> using <code>/^receipt-[0-9]{3,6}&#92;.txt$/</code> + <code>realpathSync</code> (catching <code>ENOENT</code> to throw <code>RECEIPT_NOT_FOUND</code>) + <code>fs.readFileSync</code>; <code>validateCheckoutRequest(reqBody)</code> rejecting unknown keys with <code>UNKNOWN_FIELDS</code>; and <code>renderTicketCardSafe(ticket)</code> escaping <code>&amp; &lt; &gt; " '</code> at render time.</span></div>
</div>

<h3>Grading rubric (10 points total)</h3>
<p>Your hardened code is evaluated against the same 10 automated checks inside <code>03-bo-test-cham-diem.mjs</code>. Aim for at least <strong>8/10</strong> to pass and <strong>10/10</strong> before moving on to your Project Milestone:</p>

<table>
  <thead>
    <tr><th>Area</th><th>Criteria checked</th><th>Tests in grader</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. SQL Injection &amp; ORDER BY</strong></td><td>Parameterized <code>?</code> blocks <code>UNION SELECT</code>; <code>ALLOWED_SORT</code> <code>Map</code> blocks SQLi and prototype keys (<code>__proto__</code>, <code>constructor</code>); <code>LIKE</code> wildcard <code>%</code> escaped</td><td>Tests #1, #2, #10</td><td><strong>2.5</strong></td></tr>
    <tr><td><strong>2. NoSQL / ORM Injection</strong></td><td>Runtime <code>typeof === 'string'</code> rejects <code>$ne</code> and <code>$regex</code> objects with HTTP 400; valid lookup succeeds and wrong PIN returns 401 with constant-time compare</td><td>Tests #3, #4</td><td><strong>2.0</strong></td></tr>
    <tr><td><strong>3. Command Injection &amp; Path Traversal</strong></td><td>Zero shell execution; strict filename regex blocks <code>;</code>, <code>&#36;(id)</code>, <code>|</code>; <code>realpathSync</code> + <code>path.sep</code> blocks <code>../</code>, <code>....//</code>, sibling folder, null byte, and symlink escape; missing files return <code>RECEIPT_NOT_FOUND</code> without leaking server paths</td><td>Tests #5, #6</td><td><strong>2.5</strong></td></tr>
    <tr><td><strong>4. Defence in Depth</strong></td><td>Strict allowlist rejects extra keys (<code>role: "admin"</code>) and invalid bounds (<code>returnHour &lt;= borrowHour</code>); HTML encoded at render while raw text stays clean in storage; read-only DB blocks <code>DELETE</code> / <code>DROP</code></td><td>Tests #7, #8, #9</td><td><strong>3.0</strong></td></tr>
    <tr><td colspan="3"><strong>Total</strong></td><td><strong>10.0</strong></td></tr>
  </tbody>
</table>

<h3>In Spring Boot / Java: the four matching patches in one sprint</h3>
<p>If your internship or university project uses Spring Boot instead of Express/Node.js, the exact same four architectural boundaries apply. <em>(Note: the Java snippet below is illustrative and not executed in this Node.js lab; it mirrors the exact four fixes verified in <code>02-loi-giai-va-chuan.mjs</code>.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Illustrative Spring Boot equivalents for the 4 Chapter 1 fixes (not executed in this lab)</span>

<span class="tok-comment">// 1. Parameterized JdbcTemplate + Map allowlist for ORDER BY</span>
private static final Map&lt;String, String&gt; ALLOWED_SORT = Map.of(
    "code", "code ASC", "name", "name ASC", "qty", "available_qty DESC"
);
public List&lt;EquipmentRow&gt; searchSafe(String keyword, String sortBy) {
    String order = ALLOWED_SORT.get(sortBy);
    if (order == null) throw new IllegalArgumentException("INVALID_SORT_COLUMN");
    String escaped = keyword.replace("&#92;&#92;", "&#92;&#92;&#92;&#92;").replace("%", "&#92;&#92;%").replace("_", "&#92;&#92;_");
    return jdbcTemplate.query(
        "SELECT id, code, name, available_qty FROM equipment WHERE name LIKE ? ESCAPE '&#92;&#92;' ORDER BY " + order,
        equipmentRowMapper, "%" + escaped + "%"
    );
}

<span class="tok-comment">// 2. Strongly typed Java record DTO + Bean Validation (blocks JSON objects &amp; extra keys)</span>
<span class="tok-comment">// application.properties: spring.jackson.deserialization.fail-on-unknown-properties=true</span>
public record TicketLookupDto(
    @NotBlank @Pattern(regexp = "^[A-Z0-9_]{4,16}$") String studentCode,
    @NotBlank @Pattern(regexp = "^[0-9]{4,8}$") String pin
) {}

<span class="tok-comment">// 3. Pure java.nio.file.Path containment (no Runtime.exec / shell)</span>
public Path resolveReceiptSafe(Path rootDir, String fileName) throws IOException {
    if (!fileName.matches("^receipt-[0-9]{3,6}&#92;&#92;.txt$")) {
        throw new IllegalArgumentException("INVALID_RECEIPT_FILENAME");
    }
    Path realRoot = rootDir.toRealPath();
    Path realTarget;
    try {
        realTarget = realRoot.resolve(fileName).toRealPath();
    } catch (NoSuchFileException e) {
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "RECEIPT_NOT_FOUND");
    }
    if (!realTarget.startsWith(realRoot)) {
        throw new SecurityException("PATH_TRAVERSAL_BLOCKED");
    }
    return realTarget;
}

<span class="tok-comment">// 4. Split DB roles in application.properties (least privilege)</span>
<span class="tok-comment">// spring.datasource.username=equipdesk_app   (SELECT/INSERT/UPDATE only — no DROP/ALTER)</span>
<span class="tok-comment">// spring.flyway.user=equipdesk_migrator      (DDL migrations only, separate secret)</span></code></pre>

<h3>Real-world perspective: why these exact 4 bugs matter at work &amp; in interviews</h3>
<p>Every single bug you just reproduced in EquipDesk has caused headline breaches in production software, and similar boundary slips show up in student projects too:</p>
<ul>
  <li><strong>Real-world incidents mapped to EquipDesk:</strong> Bug 1 mirrors the class of SQL injection seen in <strong>MOVEit Transfer (2023, CVE-2023-34362)</strong>, where untrusted input reached database logic and enabled mass data theft across organizations. Bug 2 mirrors <strong>Rocket.Chat (2021, CVE-2021-22911)</strong>, where a MongoDB <code>$regex</code> operator injection leaked an admin reset token. Bug 3 mirrors <strong>Apache HTTP Server 2.4.49 (2021, CVE-2021-41773)</strong> for path traversal and <strong>ImageTragick (2016, CVE-2016-3714)</strong> for OS command injection. Alongside those four direct matches, <strong>Equifax (2017, CVE-2017-5638)</strong> illustrates why Bug 4's Defence in Depth matters even when the entry point is a different injection class: attackers exploited an unpatched <em>OGNL expression injection</em> (RCE) in Apache Struts, and because internal network segmentation was weak and database access was overly broad, one web-tier flaw escalated into a massive data breach.</li>
  <li><strong>What if one route or edge case is missed? (Public CVE + internal course case study):</strong> Patching only the main path leaves side doors open. Publicly, days after Apache fixed path traversal in 2.4.49 (CVE-2021-41773), <strong>Apache HTTP Server 2.4.50 (CVE-2021-42013)</strong> failed again because the patch missed double-encoded traversal paths. The same pattern appeared in an <em>internal case study from this course's own student-run production project log</em> (not a public CVE): the backend already had a shared upload-type check (<code>assertSafeUploadType</code>), yet two secondary presigned upload routes (<code>POST /files/presign</code> and a work attachment presigner) bypassed it, while a mobile registration form enforced an 8-character password rule instead of the server's 12-character rule. Although those two internal bugs sit at upload and validation boundaries (directly reinforcing Lesson 1.4's consistent server-side validation) and the upload gap was caught during lab review with no production exploitation observed, the engineering rule applies equally to every Injection fix: <em>never patch only the main route — grep every caller and enforce shared server-side guards</em>.</li>
  <li><strong>How engineering teams ship a security fix at work:</strong> Never push a "looks fixed" commit without proof. Mature teams follow a strict four-step PR workflow: (1) write a failing test that reproduces the exact exploit payload; (2) patch the root cause cleanly (parameterization, allowlist, shell-free I/O, least-privilege role); (3) verify the exploit test turns green alongside normal functional tests; and (4) attach the before/after test output and a short security checklist to the Pull Request so reviewers can confirm no sibling endpoint was missed. Tools like Semgrep and CodeQL (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Lesson 10.2</a>) then keep scanning every future PR automatically.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Fixing the bug once, then deleting the exploit script.</strong> Many students run an exploit manually, see the patch work once, and throw the test script away. Two weeks later, a teammate refactors the search route for a new filter and re-introduces string interpolation. Turning your exploit payload into a permanent <code>node --test</code> regression test is what keeps the bug dead forever.</p></div>

<h4>What interviewers will ask</h4>
<ul>
  <li><strong>Q1: "You already parameterized every SQL query in Prisma. Can your backend still suffer from Injection?"</strong><br><strong>Concise answer:</strong> Yes. Passing raw JSON from <code>req.body</code> into a Prisma <code>where</code> filter lets attackers use relational filter operators to leak sensitive fields (<a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Lesson 1.2</a>); dynamic <code>ORDER BY</code> or <code>$queryRawUnsafe</code> can re-open SQLi; and shell calls (<code>child_process.exec</code>) or unvalidated file paths remain separate injection surfaces outside SQL.</li>
  <li><strong>Q2: "Why is <code>path.resolve(root, userFile).startsWith(root)</code> still bypassable?"</strong><br><strong>Concise answer:</strong> Two reasons: first, without appending <code>path.sep</code>, a sibling directory like <code>/app/receipts-backup/secret.txt</code> still starts with <code>/app/receipts</code>; second, if a symlink inside <code>/app/receipts</code> points outside, <code>path.resolve</code> only normalizes text without resolving the symlink — you must call <code>fs.realpathSync</code> on both root and target before checking the prefix.</li>
  <li><strong>Q3: "If our API already validates all input with Zod, why bother creating a separate read-only database user for reporting?"</strong><br><strong>Concise answer:</strong> That is Defence in Depth (the Swiss Cheese model). Validation catches malformed inputs at the gate, but legitimate punctuation (like apostrophes or quotes) must still pass, and a future bug or zero-day in a library can slip past Layer 1. A least-privilege database role caps the blast radius so even a surviving query bug cannot wipe <code>audit_logs</code> or read password hashes.</li>
</ul>

<h3>✅ Reference solution (read after you try)</h3>
<p>Compare your implementation against the hardened reference below (<code>chay/sec-1-5-lab/02-loi-giai-va-chuan.mjs</code>). Notice how every fix removes the dangerous mechanism completely instead of trying to filter bad characters. Also notice the <code>try/catch</code> around <code>fs.realpathSync(candidate)</code> in <code>resolveSafeReceiptPath</code>: when a file does not exist, Node.js throws a raw <code>ENOENT</code> error containing the absolute server path, so we catch it and throw a clean domain error <code>RECEIPT_NOT_FOUND</code> (mapped to HTTP 404 at the router layer) — client-facing error messages must never expose internal filesystem paths.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 02-loi-giai-va-chuan.mjs and run: node 02-loi-giai-va-chuan.mjs</span>
<span class="tok-comment">// Reference hardened implementation for Lab 1 (EquipDesk) — LOCAL ONLY.</span>
import { DatabaseSync } from 'node:sqlite';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

<span class="tok-comment">// FIX 1 (Lesson 1.1 + 1.4): Parameterized SQL + Allowlist Map + Read-only DB</span>
const ALLOWED_SORT = new Map([
  ['code', 'code ASC'],
  ['name', 'name ASC'],
  ['qty', 'available_qty DESC'],
]);

export function searchEquipmentSafe(readOnlyDb, { keyword = '', sortBy = 'code' } = {}) {
  if (typeof keyword !== 'string' || typeof sortBy !== 'string') {
    throw new Error('INVALID_SEARCH_TYPES');
  }
  const cleanKeyword = keyword.normalize('NFC').trim().slice(0, 60);
  const orderClause = ALLOWED_SORT.get(sortBy);
  if (!orderClause) {
    throw new Error('INVALID_SORT_COLUMN');
  }

  <span class="tok-comment">// Parameterized placeholder (?) separates data from SQL syntax.</span>
  <span class="tok-comment">// Escape LIKE wildcards (% and _) so user input matches literally.</span>
  const escapedLike = cleanKeyword.replace(/[&#92;&#92;%_]/g, '&#92;&#92;$&amp;');
  const stmt = readOnlyDb.prepare(
    &#96;SELECT id, code, name, available_qty FROM equipment &#96; +
      &#96;WHERE name LIKE ? ESCAPE '&#92;&#92;' ORDER BY &#36;{orderClause}&#96;
  );
  return stmt.all(&#96;%&#36;{escapedLike}%&#96;);
}

<span class="tok-comment">// FIX 2 (Lesson 1.2): Runtime type check + allowlist + timingSafeEqual</span>
const STUDENT_CODE_RE = /^[A-Z0-9_]{4,16}$/;
const PIN_RE = /^[0-9]{4,8}$/;

function constantTimeEqual(a, b) {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function lookupTicketSafe(collection, reqBody) {
  if (typeof reqBody !== 'object' || reqBody === null || Array.isArray(reqBody)) {
    return { status: 400, error: 'BODY_MUST_BE_OBJECT' };
  }
  const { studentCode, pin } = reqBody;
  if (typeof studentCode !== 'string' || typeof pin !== 'string') {
    return { status: 400, error: 'INVALID_FIELD_TYPES' };
  }
  const cleanCode = studentCode.normalize('NFC').trim();
  const cleanPin = pin.normalize('NFC').trim();
  if (!STUDENT_CODE_RE.test(cleanCode) || !PIN_RE.test(cleanPin)) {
    return { status: 400, error: 'INVALID_FORMAT' };
  }

  const ticket = collection.find((doc) =&gt; doc.studentCode === cleanCode);
  if (!ticket || !constantTimeEqual(ticket.pin, cleanPin)) {
    return { status: 401, error: 'TICKET_NOT_FOUND_OR_BAD_PIN' };
  }
  return {
    status: 200,
    ticket: { id: ticket.id, studentCode: ticket.studentCode, item: ticket.item, note: ticket.note },
  };
}

<span class="tok-comment">// FIX 3 (Lesson 1.3): No shell + Strict allowlist + realpath containment</span>
const RECEIPT_NAME_RE = /^receipt-[0-9]{3,6}&#92;.txt$/;

export function resolveSafeReceiptPath(rootDir, fileName) {
  if (typeof fileName !== 'string' || fileName.includes('&#92;0')) {
    throw new Error('PATH_TRAVERSAL_BLOCKED');
  }
  if (!RECEIPT_NAME_RE.test(fileName)) {
    throw new Error('INVALID_RECEIPT_FILENAME');
  }
  const realRoot = fs.realpathSync(rootDir);
  const candidate = path.resolve(realRoot, fileName);
  let realTarget;
  try {
    realTarget = fs.realpathSync(candidate);
  } catch (err) {
    <span class="tok-comment">// Map missing files to a domain error (HTTP 404) so absolute server paths never leak</span>
    if (err?.code === 'ENOENT') {
      throw new Error('RECEIPT_NOT_FOUND');
    }
    throw err;
  }
  const rootPrefix = realRoot.endsWith(path.sep) ? realRoot : realRoot + path.sep;
  if (!realTarget.startsWith(rootPrefix)) {
    throw new Error('PATH_TRAVERSAL_BLOCKED');
  }
  return realTarget;
}

export function summarizeReceiptSafe(rootDir, fileName) {
  const safePath = resolveSafeReceiptPath(rootDir, fileName);
  const content = fs.readFileSync(safePath, 'utf8');
  const lines = content.split(/&#92;r?&#92;n/).filter((l) =&gt; l.length &gt; 0);
  return { lineCount: lines.length, preview: lines[0] ?? '' };
}

<span class="tok-comment">// Optional helper when an external CLI binary is unavoidable</span>
export function countLinesExternalSafe(rootDir, fileName) {
  const safePath = resolveSafeReceiptPath(rootDir, fileName);
  return execFileSync('wc', ['-l', '--', safePath], {
    shell: false,
    encoding: 'utf8',
    timeout: 2000,
    maxBuffer: 64 * 1024,
  }).trim();
}

<span class="tok-comment">// FIX 4 (Lesson 1.4): Strict validation + Context-aware HTML encode + Read-only DB</span>
const ALLOWED_CHECKOUT_KEYS = new Set(['item', 'qty', 'borrowHour', 'returnHour', 'note']);
const ITEM_CODE_RE = /^[A-Z]{2,6}-[0-9]{2,4}$/;

export function validateCheckoutRequest(reqBody) {
  if (typeof reqBody !== 'object' || reqBody === null || Array.isArray(reqBody)) {
    return { ok: false, error: 'BODY_MUST_BE_OBJECT' };
  }
  const unknownKeys = Object.keys(reqBody).filter((k) =&gt; !ALLOWED_CHECKOUT_KEYS.has(k));
  if (unknownKeys.length &gt; 0) {
    return { ok: false, error: &#96;UNKNOWN_FIELDS: &#36;{unknownKeys.join(', ')}&#96; };
  }
  const { item, qty, borrowHour, returnHour, note = '' } = reqBody;
  if (typeof item !== 'string' || typeof note !== 'string') {
    return { ok: false, error: 'INVALID_STRING_TYPES' };
  }
  const cleanItem = item.normalize('NFC').trim().toUpperCase();
  const cleanNote = note.normalize('NFC').trim();
  if (!ITEM_CODE_RE.test(cleanItem)) {
    return { ok: false, error: 'INVALID_ITEM_CODE' };
  }
  if (!Number.isInteger(qty) || qty &lt; 1 || qty &gt; 10) {
    return { ok: false, error: 'INVALID_QTY' };
  }
  if (!Number.isInteger(borrowHour) || !Number.isInteger(returnHour) || borrowHour &lt; 7 || returnHour &gt; 21) {
    return { ok: false, error: 'HOUR_OUT_OF_RANGE' };
  }
  if (returnHour &lt;= borrowHour) {
    return { ok: false, error: 'RETURN_HOUR_MUST_EXCEED_BORROW_HOUR' };
  }
  if (cleanNote.length &gt; 200) {
    return { ok: false, error: 'NOTE_TOO_LONG' };
  }
  return {
    ok: true,
    ticket: { item: cleanItem, qty, borrowHour, returnHour, note: cleanNote, status: 'PENDING' },
  };
}

export function encodeHtml(str) {
  return String(str)
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

export function renderTicketCardSafe(ticket) {
  return &#96;&lt;div class="ticket"&gt;&lt;h4&gt;&#36;{encodeHtml(ticket.item)}&lt;/h4&gt;&lt;p&gt;&#36;{encodeHtml(ticket.note)}&lt;/p&gt;&lt;/div&gt;&#96;;
}

<span class="tok-comment">// Self-run verification when executed directly</span>
const isMain = process.argv[1] &amp;&amp; path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'equipdesk-fix-'));
  const receiptsRoot = path.join(workDir, 'receipts');
  const secretsDir = path.join(workDir, 'secrets');
  fs.mkdirSync(receiptsRoot, { recursive: true });
  fs.mkdirSync(secretsDir, { recursive: true });
  fs.writeFileSync(
    path.join(receiptsRoot, 'receipt-101.txt'),
    'Ticket: T-101&#92;nItem: Oscilloscope Tektronix&#92;nQty: 1&#92;nStatus: APPROVED&#92;n'
  );
  fs.writeFileSync(path.join(secretsDir, 'db-creds.txt'), 'DB_ADMIN_PASSWORD=super_secret&#92;n');

  const dbPath = path.join(workDir, 'equipdesk.db');
  const setupDb = new DatabaseSync(dbPath);
  setupDb.exec(&#96;
    CREATE TABLE equipment (id INTEGER PRIMARY KEY, code TEXT, name TEXT, available_qty INTEGER);
    CREATE TABLE staff (id INTEGER PRIMARY KEY, username TEXT, api_key TEXT, role TEXT);
    CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, action TEXT);
    INSERT INTO equipment VALUES (1, 'OSC-01', 'Oscilloscope 100MHz', 4), (2, 'RPI-05', 'Raspberry Pi 5 Kit', 12);
    INSERT INTO staff VALUES (1, 'admin_lab', 'sk_live_equipdesk_9942a', 'ADMIN');
    INSERT INTO audit_logs VALUES (1, 'INIT_INVENTORY');
  &#96;);
  setupDb.close();

  const readOnlyDb = new DatabaseSync(dbPath, { readOnly: true });
  const tickets = [
    { id: 'T-101', studentCode: 'SE180001', pin: '4821', item: 'OSC-01', note: 'Need for IoT lab' },
    { id: 'T-102', studentCode: 'ADMIN_01', pin: '9307', item: 'MASTER-KEY', note: 'Lab storage master' },
  ];

  try {
    console.log('=== [FIX 1] Parameterized SQL + Allowlist ORDER BY ===');
    console.log('SQLi UNION rows:', searchEquipmentSafe(readOnlyDb, { keyword: &#96;' UNION SELECT id, username, api_key, role FROM staff --&#96; }).length);
    console.log('Normal search "Pi":', searchEquipmentSafe(readOnlyDb, { keyword: 'Pi', sortBy: 'qty' }));

    console.log('&#92;n=== [FIX 2] NoSQL Runtime Type Check ===');
    console.log('Blocked $ne:', lookupTicketSafe(tickets, { studentCode: 'ADMIN_01', pin: { $ne: '' } }));
    console.log('Valid lookup:', lookupTicketSafe(tickets, { studentCode: 'SE180001', pin: '4821' }));

    console.log('&#92;n=== [FIX 3] Pure Node Read + Path Containment ===');
    console.log('Valid receipt:', summarizeReceiptSafe(receiptsRoot, 'receipt-101.txt'));
    for (const bad of ['../secrets/db-creds.txt', 'receipt-101.txt; echo PWNED', 'receipt-404.txt']) {
      try {
        summarizeReceiptSafe(receiptsRoot, bad);
      } catch (err) {
        console.log(&#96;Blocked "&#36;{bad}":&#96;, err.message);
      }
    }

    console.log('&#92;n=== [FIX 4] Validate + Encode + Least-Privilege DB ===');
    console.log('Blocked mass-assignment:', validateCheckoutRequest({ item: 'OSC-01', qty: 1, borrowHour: 8, returnHour: 10, role: 'admin' }));
    const valid = validateCheckoutRequest({ item: 'OSC-01', qty: 2, borrowHour: 8, returnHour: 10, note: 'For &lt;Lab&gt; &amp; "IoT"' });
    console.log('Encoded HTML:', renderTicketCardSafe(valid.ticket));
    try {
      readOnlyDb.exec('DELETE FROM audit_logs');
    } catch (err) {
      console.log('Blocked DELETE on read-only DB:', err.message);
    }
  } finally {
    readOnlyDb.close();
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}</code></pre>

<div class="out">=== [FIX 1] Parameterized SQL + Allowlist ORDER BY ===
SQLi UNION rows: 0
Normal search "Pi": [
  [Object: null prototype] {
    id: 2,
    code: 'RPI-05',
    name: 'Raspberry Pi 5 Kit',
    available_qty: 12
  }
]

=== [FIX 2] NoSQL Runtime Type Check ===
Blocked $ne: { status: 400, error: 'INVALID_FIELD_TYPES' }
Valid lookup: {
  status: 200,
  ticket: {
    id: 'T-101',
    studentCode: 'SE180001',
    item: 'OSC-01',
    note: 'Need for IoT lab'
  }
}

=== [FIX 3] Pure Node Read + Path Containment ===
Valid receipt: { lineCount: 4, preview: 'Ticket: T-101' }
Blocked "../secrets/db-creds.txt": INVALID_RECEIPT_FILENAME
Blocked "receipt-101.txt; echo PWNED": INVALID_RECEIPT_FILENAME
Blocked "receipt-404.txt": RECEIPT_NOT_FOUND

=== [FIX 4] Validate + Encode + Least-Privilege DB ===
Blocked mass-assignment: { ok: false, error: 'UNKNOWN_FIELDS: role' }
Encoded HTML: &lt;div class="ticket"&gt;&lt;h4&gt;OSC-01&lt;/h4&gt;&lt;p&gt;For &amp;lt;Lab&amp;gt; &amp;amp; &amp;quot;IoT&amp;quot;&lt;/p&gt;&lt;/div&gt;
Blocked DELETE on read-only DB: attempt to write a readonly database</div>

<p>Now run the automated 10-point grading suite (<code>chay/sec-1-5-lab/03-bo-test-cham-diem.mjs</code>) with <code>node --test --test-reporter=spec chay/sec-1-5-lab/03-bo-test-cham-diem.mjs</code>. To grade your own <code>my-fix.mjs</code> file, change line 15 to <code>} from './my-fix.mjs';</code>. <em>(Windows users: because <code>before()</code> creates a test symlink with <code>fs.symlinkSync</code>, enable Windows Developer Mode, use an Administrator terminal, or run the suite inside WSL.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Save as 03-bo-test-cham-diem.mjs and run:</span>
<span class="tok-comment">// node --test --test-reporter=spec 03-bo-test-cham-diem.mjs</span>
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  searchEquipmentSafe,
  lookupTicketSafe,
  summarizeReceiptSafe,
  validateCheckoutRequest,
  renderTicketCardSafe,
} from './02-loi-giai-va-chuan.mjs';

describe('Lab 1 — Chapter 1 Injection &amp; Defence in Depth (10/10 Rubric)', () =&gt; {
  let workDir, receiptsRoot, secretsDir, siblingDir, dbPath, readOnlyDb;
  const tickets = [
    { id: 'T-101', studentCode: 'SE180001', pin: '4821', item: 'OSC-01', note: 'IoT lab' },
    { id: 'T-102', studentCode: 'ADMIN_01', pin: '9307', item: 'MASTER-KEY', note: 'Storage' },
  ];

  before(() =&gt; {
    workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'equipdesk-test-'));
    receiptsRoot = path.join(workDir, 'receipts');
    secretsDir = path.join(workDir, 'secrets');
    siblingDir = path.join(workDir, 'receipts-backup');
    fs.mkdirSync(receiptsRoot, { recursive: true });
    fs.mkdirSync(secretsDir, { recursive: true });
    fs.mkdirSync(siblingDir, { recursive: true });
    fs.writeFileSync(path.join(receiptsRoot, 'receipt-101.txt'), 'Ticket: T-101&#92;nStatus: APPROVED&#92;n');
    fs.writeFileSync(path.join(secretsDir, 'db-creds.txt'), 'SECRET=12345&#92;n');
    fs.writeFileSync(path.join(siblingDir, 'receipt-999.txt'), 'SIBLING_SECRET=999&#92;n');
    <span class="tok-comment">// Symlink inside receipts/ pointing outside to secrets/db-creds.txt</span>
    fs.symlinkSync(path.join(secretsDir, 'db-creds.txt'), path.join(receiptsRoot, 'receipt-888.txt'));

    dbPath = path.join(workDir, 'equipdesk.db');
    const setupDb = new DatabaseSync(dbPath);
    setupDb.exec(&#96;
      CREATE TABLE equipment (id INTEGER PRIMARY KEY, code TEXT, name TEXT, available_qty INTEGER);
      CREATE TABLE staff (id INTEGER PRIMARY KEY, username TEXT, api_key TEXT, role TEXT);
      CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, action TEXT);
      INSERT INTO equipment VALUES
        (1, 'OSC-01', 'Oscilloscope 100MHz', 4),
        (2, 'RPI-05', 'Raspberry Pi 5 Kit', 12);
      INSERT INTO staff VALUES (1, 'admin_lab', 'sk_live_equipdesk_9942a', 'ADMIN');
      INSERT INTO audit_logs VALUES (1, 'INIT_INVENTORY');
    &#96;);
    setupDb.close();
    readOnlyDb = new DatabaseSync(dbPath, { readOnly: true });
  });

  after(() =&gt; {
    readOnlyDb.close();
    fs.rmSync(workDir, { recursive: true, force: true });
  });

  it('1. Blocks SQLi UNION dump while legitimate search works', () =&gt; {
    const attackRows = searchEquipmentSafe(readOnlyDb, {
      keyword: &#96;' UNION SELECT id, username, api_key, role FROM staff --&#96;,
    });
    assert.equal(attackRows.length, 0);
    const okRows = searchEquipmentSafe(readOnlyDb, { keyword: 'Oscilloscope', sortBy: 'code' });
    assert.equal(okRows.length, 1);
    assert.equal(okRows[0].code, 'OSC-01');
  });

  it('2. Blocks ORDER BY SQLi and prototype keys via allowlist Map', () =&gt; {
    for (const badSort of ['1; DROP TABLE staff--', '__proto__', 'toString', 'constructor']) {
      assert.throws(() =&gt; searchEquipmentSafe(readOnlyDb, { keyword: '', sortBy: badSort }), /INVALID_SORT_COLUMN/);
    }
  });

  it('3. Blocks NoSQL $ne and $regex operator objects with HTTP 400', () =&gt; {
    const neRes = lookupTicketSafe(tickets, { studentCode: 'ADMIN_01', pin: { $ne: '' } });
    assert.equal(neRes.status, 400);
    assert.equal(neRes.error, 'INVALID_FIELD_TYPES');
    const regexRes = lookupTicketSafe(tickets, { studentCode: 'ADMIN_01', pin: { $regex: '^9' } });
    assert.equal(regexRes.status, 400);
  });

  it('4. Allows valid student ticket lookup and rejects wrong PIN', () =&gt; {
    const ok = lookupTicketSafe(tickets, { studentCode: 'SE180001', pin: '4821' });
    assert.equal(ok.status, 200);
    assert.equal(ok.ticket.id, 'T-101');
    const wrong = lookupTicketSafe(tickets, { studentCode: 'SE180001', pin: '0000' });
    assert.equal(wrong.status, 401);
  });

  it('5. Blocks OS Command Injection metacharacters in receipt filename', () =&gt; {
    for (const payload of ['receipt-101.txt; echo PWNED', 'receipt-101.txt&#36;(id)', 'receipt-101.txt|cat']) {
      assert.throws(() =&gt; summarizeReceiptSafe(receiptsRoot, payload), /INVALID_RECEIPT_FILENAME/);
    }
  });

  it('6. Blocks Path Traversal (../, sibling dir, null byte, symlink) and hides internal paths on 404', () =&gt; {
    for (const bad of ['../secrets/db-creds.txt', '....//secrets/db-creds.txt', '../receipts-backup/receipt-999.txt', 'receipt-101.txt&#92;0.jpg']) {
      assert.throws(() =&gt; summarizeReceiptSafe(receiptsRoot, bad), /INVALID_RECEIPT_FILENAME|PATH_TRAVERSAL_BLOCKED/);
    }
    assert.throws(() =&gt; summarizeReceiptSafe(receiptsRoot, 'receipt-888.txt'), /PATH_TRAVERSAL_BLOCKED/);
    assert.throws(() =&gt; summarizeReceiptSafe(receiptsRoot, 'receipt-404.txt'), (err) =&gt; {
      assert.equal(err.message, 'RECEIPT_NOT_FOUND');
      assert.ok(!err.message.includes(workDir));
      return true;
    });
    const ok = summarizeReceiptSafe(receiptsRoot, 'receipt-101.txt');
    assert.equal(ok.lineCount, 2);
  });

  it('7. Enforces strict validation: rejects unknown keys and broken business bounds', () =&gt; {
    const massAssign = validateCheckoutRequest({ item: 'OSC-01', qty: 1, borrowHour: 8, returnHour: 10, role: 'admin' });
    assert.equal(massAssign.ok, false);
    assert.match(massAssign.error, /UNKNOWN_FIELDS/);

    const badTime = validateCheckoutRequest({ item: 'OSC-01', qty: 1, borrowHour: 15, returnHour: 14 });
    assert.equal(badTime.ok, false);
    assert.equal(badTime.error, 'RETURN_HOUR_MUST_EXCEED_BORROW_HOUR');
  });

  it('8. Encodes HTML at output boundary while keeping raw data intact in memory', () =&gt; {
    const valid = validateCheckoutRequest({
      item: 'OSC-01',
      qty: 2,
      borrowHour: 9,
      returnHour: 11,
      note: 'Bring &lt;script&gt;alert(1)&lt;/script&gt; &amp; cable',
    });
    assert.equal(valid.ok, true);
    assert.equal(valid.ticket.note, 'Bring &lt;script&gt;alert(1)&lt;/script&gt; &amp; cable');
    const html = renderTicketCardSafe(valid.ticket);
    assert.ok(!html.includes('&lt;script&gt;'));
    assert.ok(html.includes('&amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt; &amp;amp; cable'));
  });

  it('9. Least-privilege read-only DB handle blocks destructive writes', () =&gt; {
    assert.throws(() =&gt; readOnlyDb.exec('DELETE FROM audit_logs'), /readonly/i);
    assert.throws(() =&gt; readOnlyDb.exec('DROP TABLE equipment'), /readonly/i);
  });

  it('10. LIKE wildcard % does not leak every row as a wildcard bypass', () =&gt; {
    const rows = searchEquipmentSafe(readOnlyDb, { keyword: '%', sortBy: 'code' });
    assert.equal(rows.length, 0);
  });
});</code></pre>

<div class="out">▶ Lab 1 — Chapter 1 Injection &amp; Defence in Depth (10/10 Rubric)
  ✔ 1. Blocks SQLi UNION dump while legitimate search works (0.651125ms)
  ✔ 2. Blocks ORDER BY SQLi and prototype keys via allowlist Map (0.232958ms)
  ✔ 3. Blocks NoSQL $ne and $regex operator objects with HTTP 400 (0.099125ms)
  ✔ 4. Allows valid student ticket lookup and rejects wrong PIN (0.156333ms)
  ✔ 5. Blocks OS Command Injection metacharacters in receipt filename (0.31925ms)
  ✔ 6. Blocks Path Traversal (../, sibling dir, null byte, symlink) and hides internal paths on 404 (0.751958ms)
  ✔ 7. Enforces strict validation: rejects unknown keys and broken business bounds (0.228833ms)
  ✔ 8. Encodes HTML at output boundary while keeping raw data intact in memory (0.147083ms)
  ✔ 9. Least-privilege read-only DB handle blocks destructive writes (0.161459ms)
  ✔ 10. LIKE wildcard % does not leak every row as a wildcard bypass (0.150834ms)
✔ Lab 1 — Chapter 1 Injection &amp; Defence in Depth (10/10 Rubric) (14.305ms)
ℹ tests 10
ℹ suites 1
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 80.310625</div>

<h3>🚀 Stretch challenges (for learners who want to push further)</h3>
<ul>
  <li><strong>Challenge 1 — Add a safe <code>IN (...)</code> multi-code filter:</strong> extend <code>searchEquipmentSafe</code> to accept an array of up to 10 equipment codes (<code>['OSC-01', 'RPI-05']</code>), validate every element with <code>ITEM_CODE_RE</code>, and generate dynamic placeholders <code>(?, ?)</code> cleanly without ever interpolating user values into SQL.</li>
  <li><strong>Challenge 2 — Defend against CSV Formula Injection:</strong> add an <code>exportTicketsCsv(tickets)</code> helper that neutralizes notes starting with <code>=</code>, <code>+</code>, <code>-</code>, or <code>@</code> (by prefixing a single quote or tab inside quoted CSV fields) so opening the exported file in Excel/Sheets cannot run formulas — and write test #11 for it.</li>
  <li><strong>Challenge 3 — PostgreSQL least-privilege migration script:</strong> write a real SQL script for your PostgreSQL database (<a href="/courses/postgresql">PostgreSQL course</a>) creating <code>app_rw</code> (no <code>DROP</code>/<code>ALTER</code>, append-only <code>audit_logs</code>) and <code>reporter_ro</code> (read-only <code>VIEW</code> omitting <code>api_key</code> and <code>password_hash</code>, with <code>statement_timeout = '3s'</code>).</li>
</ul>

<h3>🛠 Project Milestone 1 — Injection Shield for your course-long project</h3>
<p>Now apply everything from Chapter 1 to the course-long project topic you registered in <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Start here (1/2)</a> and <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>. You will build a four-layer <strong>Injection Shield</strong> directly inside your own repository and document it so it becomes part of your final portfolio and security report.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Shield 1 · Query Safety</span><span class="lz-v">Audit every SQL / Prisma / Mongoose / JDBC query: 100% parameterized values, <code>Map</code> allowlists for dynamic <code>ORDER BY</code>, and explicit runtime type checks before any NoSQL/ORM filter.</span></div>
  <div class="lz-layer"><span class="lz-k">Shield 2 · OS &amp; File Safety</span><span class="lz-v">Zero shell strings (<code>exec</code>/<code>execSync</code>) with untrusted data; replace user filenames with server-generated UUIDs or strict allowlist regex + <code>realpath</code> root containment.</span></div>
  <div class="lz-layer"><span class="lz-k">Shield 3 · Validate &amp; Encode</span><span class="lz-v">Server-side schema validation (Zod / Bean Validation) rejecting unknown keys on every POST/PUT/PATCH endpoint; raw clean text in DB; context-aware encoding at every output sink.</span></div>
  <div class="lz-layer"><span class="lz-k">Shield 4 · Least-Privilege DB</span><span class="lz-v">Separate migration credentials from runtime app credentials, restrict reporting queries to read-only roles/views, and lock every fix with automated regression tests (<a href="/courses/testing">Testing course</a>).</span></div>
</div>

<h4>What Milestone 1 means for each suggested project topic</h4>
<table>
  <thead>
    <tr><th>#</th><th>Course project topic</th><th>Concrete Milestone 1 hardening deliverables</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — Campus Lab &amp; Equipment Booking API</strong></td><td>Parameterize room/equipment search + allowlist <code>sortBy</code>; strict Zod schema rejecting extra <code>status</code>/<code>role</code> fields on booking creation; safe PDF equipment-form download with UUID lookup + <code>realpath</code> check; split <code>labflow_app</code> vs. <code>labflow_migrator</code> DB roles.</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Course Store &amp; Homework Submission Portal</strong></td><td>Parameterize course catalog search + <code>LIKE</code> wildcard escaping; block NoSQL/ORM filter objects on enrollment queries; harden homework ZIP/PDF filename handling against <code>../</code> and shell metacharacters; reject extra <code>isPaid</code>/<code>price</code> keys at input validation.</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Internal Points &amp; Canteen Payment Sandbox</strong></td><td>Strict integer/range validation on transfer amounts (positive integers only, reject unknown keys like <code>feeOverride</code>); parameterized ledger history search; append-only <code>ledger_audit</code> table (<code>REVOKE UPDATE, DELETE</code> from app DB user); CSV export formula neutralization.</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Student Q&amp;A &amp; Markdown Notes Network</strong></td><td>Parameterize tag and full-text note search + allowlist sort options (<code>newest</code>, <code>votes</code>); block operator objects in search/filter JSON bodies; store raw normalized Markdown cleanly (no double-encoding on write) and HTML-encode plain metadata fields (titles, usernames).</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Small Clinic Appointment &amp; Patient Records Portal</strong></td><td>Parameterize patient lookup by phone/code (never concatenate); allowlist sort columns; restrict reporting/statistics queries to a read-only DB <code>VIEW</code> excluding sensitive notes; lock attachment retrieval to server-side IDs with strict root containment.</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Group Project File &amp; Link Sharing Hub</strong></td><td>Strict allowlist on file metadata &amp; folder names; eliminate any shell call when inspecting uploaded files (or use <code>execFile</code> with <code>shell: false</code> and <code>--</code>); enforce <code>realpath</code> containment against <code>../</code> and symlinks; strict schema validation on share-link creation.</td></tr>
    <tr><td>7</td><td><strong>Custom topic (your own choice)</strong></td><td>Pick at least 1 database search/filter route, 1 file/path or external tool boundary, and 1 create/update endpoint in your own codebase; apply all four Shield layers above and document how each maps to your domain in <code>docs/milestone-1-injection.md</code>.</td></tr>
  </tbody>
</table>

<h4>Deliverables &amp; Milestone 1 completion check</h4>
<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 1):</strong></p>
  <ul>
    <li>Your repository has a commit or tag (for example <code>milestone-1-injection</code>) containing hardened query, validation, path/command, and DB role code.</li>
    <li><code>docs/milestone-1-injection.md</code> documents: (a) the endpoints you audited, (b) at least 2 real before/after exploit proofs run locally, and (c) your database role separation design.</li>
    <li>Your automated regression test suite runs locally (<code>node --test</code>, Jest/Vitest, or JUnit) with <strong>0 failures</strong>, covering SQLi/ORDER BY, type-confusion/NoSQL, path/command injection, and unknown-field rejection.</li>
  </ul>
</div>
<p>When you finish Milestone 1, head to <a href="/courses/web-security/learn?lessonSlug=sec-1-6-quiz">Quiz 1.6 (Chapter 1 check)</a> to test your instincts under 8 realistic scenarios before stepping into <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Chapter 2 — Cross-site scripting (XSS)</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/sec-1-5-lab/01-starter-lo-hong.mjs</code> on your machine and confirm all four exploit sections (<code>[1]</code> through <code>[4]</code>) reproduce cleanly.</li>
    <li>Create <code>chay/sec-1-5-lab/my-fix.mjs</code> from a clean skeleton (because <code>01-starter-lo-hong.mjs</code> has no <code>export</code> statements and lacks <code>validateCheckoutRequest</code> and the <code>*Safe</code> functions; if you copy the starter as a reference, remove its top-level exploit block) and <code>export</code> all five functions matching the grader's signatures: <code>searchEquipmentSafe(readOnlyDb, { keyword, sortBy })</code>, <code>lookupTicketSafe(collection, reqBody)</code>, <code>summarizeReceiptSafe(rootDir, fileName)</code>, <code>validateCheckoutRequest(reqBody)</code>, and <code>renderTicketCardSafe(ticket)</code> — try writing them before peeking at <code>02-loi-giai-va-chuan.mjs</code>.</li>
    <li>Run <code>node --test --test-reporter=spec chay/sec-1-5-lab/03-bo-test-cham-diem.mjs</code> against the reference solution, then change line 15 of <code>03-bo-test-cham-diem.mjs</code> to <code>} from './my-fix.mjs';</code> and re-run to verify <strong>10/10</strong> passing tests on your own code.</li>
    <li>Deliberately disable the symlink check in <code>resolveSafeReceiptPath</code> inside <code>02-loi-giai-va-chuan.mjs</code>: replace <code>realTarget = fs.realpathSync(candidate);</code> with <code>realTarget = candidate;</code> (keeping <code>realRoot = fs.realpathSync(rootDir)</code> intact). Re-run <code>03-bo-test-cham-diem.mjs</code> to watch only Test #6 turn <strong>red</strong> on the symlink trap (<code>receipt-888.txt</code>) because the lexical path still lies inside the root folder, then restore the line so all 10 tests pass again.</li>
  </ol>
  <p><strong>Done when:</strong> you have seen all four starter exploits succeed in <code>01-starter-lo-hong.mjs</code>, watched Test #6 catch the symlink regression when <code>realTarget = fs.realpathSync(candidate)</code> is replaced with <code>realTarget = candidate</code>, and finished with <code>tests 10, pass 10, fail 0</code> on <code>03-bo-test-cham-diem.mjs</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Parameterized query</span><span class="v">Sending SQL structure and user data through separate channels (placeholders like <code>?</code> or <code>$1</code>) so input can never alter query syntax.</span></div>
  <div class="kv"><span class="k">Allowlist Map</span><span class="v">A fixed lookup table (<code>new Map(...)</code>) mapping safe user choices to hard-coded SQL identifiers, immune to prototype keys like <code>__proto__</code>.</span></div>
  <div class="kv"><span class="k">Runtime type checking</span><span class="v">Verifying data types while code actually executes (e.g. <code>typeof x === 'string'</code> or Zod) so JSON operator objects cannot sneak into NoSQL/ORM queries.</span></div>
  <div class="kv"><span class="k">Canonical real-path containment</span><span class="v">Resolving symlinks and <code>../</code> segments via <code>fs.realpathSync</code> and verifying the path starts with <code>realRoot + path.sep</code>.</span></div>
  <div class="kv"><span class="k">Defence in Depth</span><span class="v">Stacking independent security layers (validation, safe APIs/encoding, least-privilege roles, monitoring) so a single slip never leads to total compromise.</span></div>
  <div class="kv"><span class="k">Regression security test</span><span class="v">An automated test encoding a real exploit payload so any future refactor that re-introduces the vulnerability fails CI immediately.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>SQL injection, NoSQL/ORM operator injection, OS command injection, and path traversal share one root cause: untrusted input crossing an execution boundary without structural separation.</li>
  <li>Never rely on string denylists (<code>includes('UNION')</code>, <code>replaceAll('../', '')</code>); fix the boundary with parameterized queries, <code>Map</code> allowlists, runtime type validation, shell-free I/O, and <code>realpathSync</code> containment.</li>
  <li>Escape SQL <code>LIKE</code> wildcards (<code>%</code>, <code>_</code>) and reject unknown JSON keys on write endpoints so search wildcards and Mass Assignment cannot slip past your guards.</li>
  <li>Keep raw normalized text in storage and apply context-aware HTML encoding strictly at render time, backed by least-privilege database roles (such as read-only reporting handles).</li>
  <li>Every security fix is incomplete until an automated regression test reproduces the attack and locks the patch in place against future refactors.</li>
  <li>Completing Project Milestone 1 embeds all four Chapter 1 shields directly into your own repository before you move to <a href="/courses/web-security/learn?lessonSlug=sec-1-6-quiz">Quiz 1.6</a> and <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Chapter 2 (XSS)</a>.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Injection Prevention Cheat Sheet</span><span class="lc-sub">Master checklist covering SQL, NoSQL, OS command, and expression injection defences across backend stacks.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">OWASP SQL Injection Prevention Cheat Sheet</span><span class="lc-sub">Reference guide for parameterized queries, allowlisted dynamic identifiers, and least-privilege DB accounts.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">OWASP OS Command Injection Defense Cheat Sheet</span><span class="lc-sub">How to avoid shells, use safe argument-array APIs, and block argument injection when calling OS utilities.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Input Validation Cheat Sheet</span><span class="lc-sub">Best practices for syntactic vs. semantic validation, allowlists, Unicode normalization, and safe file-path handling.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Next: Lesson 1.6 — Chapter 1 Quiz (8 questions)</span><span class="lc-sub">Test your Chapter 1 reflexes on 8 realistic code, log, and HTTP request scenarios before starting Chapter 2 (XSS).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · Lab &amp; Mốc dự án 1</span>
<h2>Phá, vá và khoá chặt một backend dính 4 lỗ hổng — rồi dựng lá chắn chống Injection cho dự án của chính bạn</h2>
<p class="lead">Qua <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a> đến <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Bài 1.4</a>, bạn đã lần lượt xử lý SQL injection, NoSQL/ORM injection, Command injection, Path traversal và Phòng thủ nhiều lớp (Defence in Depth) ở từng bài riêng lẻ. Ngoài đời đi làm, lỗ hổng hiếm khi xếp hàng ngay ngắn theo từng thư mục — chúng nằm cạnh nhau trong cùng một dịch vụ backend. Trong bài lab này, bạn sẽ chạy ứng dụng Node.js cố ý có lỗ hổng cục bộ (<strong>EquipDesk</strong>), tự tay tái hiện 4 màn khai thác thật trên máy mình, vá tận gốc từng lỗ, tự chấm bằng bộ test 10 điểm và hoàn thành <strong>Mốc dự án 1</strong> trên chính đề tài xuyên suốt bạn đã chọn ở bài <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>.</p>

<div class="callout warn"><strong>Ranh giới đạo đức &amp; phạm vi OWASP:</strong> mọi màn khai thác và kiểm thử trong bài lab này chỉ chạy trong thư mục tạm và cơ sở dữ liệu SQLite tạm do chính script Node.js cục bộ của bạn tạo ra rồi tự xoá sạch (tuyệt đối không thử trên máy chủ bên ngoài <code>127.0.0.1</code> theo luật chơi của <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bài 0.1</a>). Bài lab tổng hợp trực tiếp <strong>A05:2025 Injection</strong> (trước là <strong>A03:2021</strong>), <strong>A01:2025 Broken Access Control</strong> (cũng là <strong>A01:2021</strong>, gồm Path Traversal), <strong>A06:2025 Insecure Design</strong> (trước là <strong>A04:2021</strong>) và <strong>A02:2025 Security Misconfiguration</strong> (trước là <strong>A05:2021</strong>).</div>

<h3>Bối cảnh &amp; phiếu việc thật: tăng cứng EquipDesk trước giờ lên trường</h3>
<p>Hãy hình dung tình huống quen thuộc ở đồ án SWP391 hoặc kỳ thực tập OJT: nhóm bạn vừa code xong <strong>EquipDesk</strong> — một dịch vụ backend nhỏ cho sinh viên tìm thiết bị phòng lab, tra phiếu mượn bằng mã PIN, xem tóm tắt biên bản mượn và gửi phiếu mượn mới. Buổi chạy thử chức năng mượt mà, sáng thứ Hai sẽ mở cho sinh viên dùng. Nhưng khi rà soát bảo mật trước giờ ra mắt (pre-release security review), tech lead giao ngay cho bạn một phiếu việc (ticket) khẩn vì cả 4 cửa nhận dữ liệu vào của dịch vụ đều đang hở toang.</p>
<p>Cứ tưởng tượng EquipDesk giống một quầy cho mượn thiết bị ở trường trước ngày hội mở cửa. Phía sau quầy có 4 nhân viên xử lý 4 loại giấy khác nhau: người tra danh mục đọc thẳng chữ sinh viên viết trên phiếu vào lệnh lục kho (SQLi); người tra phiếu mượn tin luôn bất kỳ "thẻ điều kiện" nào khách nhét vào khe thay vì chỉ đọc dãy số PIN (NoSQL operator injection); người chạy kho biên bản hét nguyên tên tệp khách đưa vào loa cho trợ lý hệ điều hành và đi sang bất kỳ phòng nào khách chỉ (Command Injection + Path Traversal); còn người nhận phiếu mới thì ghi tuốt cả dòng "Chức vụ: Admin" khách tự điền, bỏ qua số lượng âm, rồi dán thẳng tờ ghi chú có mã độc lên bảng tin sảnh (thiếu Phòng thủ nhiều lớp).</p>

<p><img src="https://media.cuongthai.com/images/courses/web-security/sec-1-5-lab-a1.webp?v=2" alt="Minh hoạ dây chuyền tăng cứng bảo mật bốn trạm kiểm tra yêu cầu đi vào qua tham số hoá SQL, lọc kiểu tài liệu, cô lập đường dẫn tệp và phòng thủ nhiều lớp trước khi chạm tới cơ sở dữ liệu lõi."></p>
<p><em>Hình trên:</em> bốn trạm kiểm soát bảo mật bạn sẽ tự tay dựng cho EquipDesk trong bài lab này — truy vấn SQL tham số hoá kèm bảng ánh xạ sắp xếp an toàn, bộ lọc kiểu lúc chạy cho truy vấn tài liệu, đọc tệp không qua shell kết hợp cô lập đường dẫn thật, và lớp khiên nhiều tầng gồm kiểm hợp lệ chặt, mã hoá đầu ra và kết nối cơ sở dữ liệu chỉ-đọc.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tìm thiết bị — SQLi &amp; ORDER BY (<a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1</a>)</div><div class="lz-nsub"><code>searchEquipmentUnsafe</code> nối thẳng <code>keyword</code> và <code>sortBy</code> vào chuỗi SQL, giúp <code>UNION SELECT</code> rút sạch cột <code>staff.api_key</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tra phiếu mượn — NoSQL operator injection (<a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Bài 1.2</a>)</div><div class="lz-nsub"><code>lookupTicketUnsafe</code> đẩy nguyên trường từ JSON vào bộ khớp kiểu MongoDB, khiến <code>{"$ne": ""}</code> vượt qua PIN và <code>{"$regex": "^93"}</code> dò mù từng chữ số.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tóm tắt biên bản — Command injection &amp; Path traversal (<a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3</a>)</div><div class="lz-nsub"><code>summarizeReceiptUnsafe</code> nối <code>path.join(rootDir, fileName)</code> vào <code>execSync("wc -l ...")</code>, mở cả cửa chạy lệnh shell (<code>; echo PWNED</code>) lẫn đọc lén <code>../secrets/db-creds.txt</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tạo phiếu &amp; quyền CSDL — Thiếu Phòng thủ nhiều lớp (<a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Bài 1.4</a>)</div><div class="lz-nsub"><code>renderTicketCardUnsafe</code> nhận luôn trường lạ <code>role: "admin"</code>, cho số lượng âm, chèn HTML thô vào thẻ hiển thị, và chạy trên kết nối CSDL dư quyền cho phép xoá sạch bảng <code>audit_logs</code>.</div></div></div>
</div>

<h3>Yêu cầu bài lab (làm theo thứ tự)</h3>
<p>Thực hiện lần lượt 6 yêu cầu dưới đây trên máy của bạn (Node.js 22.13+ chạy <code>node:sqlite</code> không cần cờ phụ; Node 22.5–22.12 thêm cờ <code>--experimental-sqlite</code>). <strong>Lưu ý cho Windows:</strong> tệp khởi đầu gọi <code>wc -l</code> (cần WSL hoặc Git Bash), và Test #6 trong <code>03-bo-test-cham-diem.mjs</code> dùng <code>fs.symlinkSync</code> trong <code>before()</code> — trên Windows thuần, tạo symlink cần bật <strong>Developer Mode</strong> hoặc chạy terminal bằng quyền Administrator, nên cách gọn nhất là chạy cả bài lab lẫn bộ test trong <strong>WSL</strong>.</p>
<ol>
  <li><strong>Tái hiện đủ 4 lỗ hổng cục bộ:</strong> chạy tệp khởi đầu <code>01-starter-lo-hong.mjs</code> và tận mắt thấy khoá <code>sk_live_equipdesk_9942a</code> bị rút, phiếu <code>ADMIN_01</code> bị vượt PIN, dòng lệnh <code>PWNED_VIA_SHELL</code> chạy thành công, tệp <code>DB_ADMIN_PASSWORD</code> bị đọc lén, trường <code>role: "admin"</code> lọt vào phiếu, thẻ <code>&lt;img onerror=...&gt;</code> không được mã hoá và bảng <code>audit_logs</code> bị xoá sạch về 0 dòng.</li>
  <li><strong>Vá SQL Injection và <code>ORDER BY</code> (<code>searchEquipmentSafe</code>):</strong> dùng dấu giữ chỗ tham số hoá (<code>?</code>) kết hợp thoát ký tự đại diện <code>LIKE</code> (<code>&#92;</code>, <code>%</code>, <code>_</code>), ánh xạ <code>sortBy</code> qua danh sách trắng <code>Map</code> (không dùng object thường dễ dính <code>__proto__</code>), và chạy truy vấn trên kết nối cơ sở dữ liệu <strong>chỉ-đọc (read-only)</strong>.</li>
  <li><strong>Vá NoSQL Operator Injection (<code>lookupTicketSafe</code>):</strong> kiểm kiểu lúc chạy (runtime type check) bắt buộc <code>studentCode</code> và <code>pin</code> đều là chuỗi thường khớp định dạng cho phép, chặn object/mảng bằng HTTP 400 và so mã PIN bằng <code>crypto.timingSafeEqual</code> (so sánh thời gian hằng).</li>
  <li><strong>Vá Command Injection và Path Traversal (<code>summarizeReceiptSafe</code>):</strong> bỏ hẳn <code>execSync</code> và đếm dòng bằng Node.js thuần (<code>fs.readFileSync</code>), ép tên tệp khớp regex danh sách trắng chặt (<code>/^receipt-[0-9]{3,6}&#92;.txt$/</code>), chặn ký tự null byte, kiểm tra cô lập thư mục bằng <code>fs.realpathSync</code> + <code>realRoot + path.sep</code> để chặn cả thư mục anh em lẫn liên kết tượng trưng (symlink), và chuyển lỗi tệp không tồn tại (<code>ENOENT</code>) sang lỗi nghiệp vụ <code>RECEIPT_NOT_FOUND</code> (HTTP 404) để không lộ đường dẫn máy chủ.</li>
  <li><strong>Lắp Phòng thủ nhiều lớp (<code>validateCheckoutRequest</code> &amp; <code>renderTicketCardSafe</code>):</strong> chuẩn hoá chuỗi bằng <code>NFC</code> + <code>trim</code>, từ chối mọi trường lạ (chặn <code>role: "admin"</code>), kiểm đủ biên cú pháp và ngữ nghĩa (<code>qty</code> từ 1–10, <code>returnHour &gt; borrowHour</code>), lưu chuỗi thô sạch vào dữ liệu và chỉ mã hoá HTML ở bước hiển thị.</li>
  <li><strong>Export đủ 5 hàm và khoá bản vá bằng bộ test tự động:</strong> vì <code>01-starter-lo-hong.mjs</code> là script demo chạy thẳng (không <code>export</code> hàm nào và chưa có <code>validateCheckoutRequest</code> hay các hàm <code>*Safe</code>), hãy tạo <code>chay/sec-1-5-lab/my-fix.mjs</code> từ khung rỗng (hoặc nếu chép tệp khởi đầu để đối chiếu thì xoá khối demo chạy thẳng ở cuối) và <code>export</code> đúng 5 chữ ký mà bộ chấm nhập trực tiếp:
    <code>searchEquipmentSafe(readOnlyDb, { keyword = '', sortBy = 'code' } = {})</code>,
    <code>lookupTicketSafe(collection, reqBody)</code>,
    <code>summarizeReceiptSafe(rootDir, fileName)</code>,
    <code>validateCheckoutRequest(reqBody)</code> và
    <code>renderTicketCardSafe(ticket)</code>.
    Sau đó đổi dòng 15 của <code>03-bo-test-cham-diem.mjs</code> thành <code>} from './my-fix.mjs';</code>, chạy <code>node --test</code> và đạt trọn <strong>10/10 bài test xanh</strong> (0 lỗi).</li>
</ol>

<h3>Mã khởi đầu — chạy thật để thấy cả 4 lỗ hổng đánh sập EquipDesk</h3>
<p>Tạo tệp <code>chay/sec-1-5-lab/01-starter-lo-hong.mjs</code> theo mã dưới đây và chạy <code>node chay/sec-1-5-lab/01-starter-lo-hong.mjs</code>. Toàn bộ tệp và CSDL chỉ sinh trong thư mục tạm của hệ điều hành rồi tự dọn sạch trong khối <code>finally</code>. <em>(Trên Windows, chạy tệp khởi đầu trong WSL hoặc Git Bash vì có lệnh <code>wc -l</code>; khi chạy bộ test <code>03-bo-test-cham-diem.mjs</code>, hãy bật Developer Mode hoặc chạy trong WSL để <code>fs.symlinkSync</code> trong <code>before()</code> không bị chặn quyền.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 01-starter-lo-hong.mjs và chạy: node 01-starter-lo-hong.mjs</span>
<span class="tok-comment">// Ứng dụng khởi đầu Lab 1: "EquipDesk" — cố ý cài lỗ hổng (CHỈ CHẠY CỤC BỘ).</span>
import { DatabaseSync } from 'node:sqlite';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

<span class="tok-comment">// --- Dựng thư mục tạm &amp; CSDL SQLite cô lập (tự xoá ở khối finally) ---</span>
const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'equipdesk-lab1-'));
const receiptsRoot = path.join(workDir, 'receipts');
const secretsDir = path.join(workDir, 'secrets');
const siblingDir = path.join(workDir, 'receipts-backup');
fs.mkdirSync(receiptsRoot, { recursive: true });
fs.mkdirSync(secretsDir, { recursive: true });
fs.mkdirSync(siblingDir, { recursive: true });

fs.writeFileSync(
  path.join(receiptsRoot, 'receipt-101.txt'),
  'Ticket: T-101&#92;nItem: Oscilloscope Tektronix&#92;nQty: 1&#92;nStatus: APPROVED&#92;n'
);
fs.writeFileSync(
  path.join(secretsDir, 'db-creds.txt'),
  'DB_ADMIN_PASSWORD=super_secret_lab_admin_2026&#92;n'
);
fs.writeFileSync(
  path.join(siblingDir, 'audit-dump.txt'),
  'INTERNAL_BACKUP_KEY=backup_key_9981&#92;n'
);

const dbPath = path.join(workDir, 'equipdesk.db');
const db = new DatabaseSync(dbPath);
db.exec(&#96;
  CREATE TABLE equipment (
    id INTEGER PRIMARY KEY,
    code TEXT NOT NULL,
    name TEXT NOT NULL,
    available_qty INTEGER NOT NULL
  );
  CREATE TABLE staff (
    id INTEGER PRIMARY KEY,
    username TEXT NOT NULL,
    api_key TEXT NOT NULL,
    role TEXT NOT NULL
  );
  CREATE TABLE audit_logs (
    id INTEGER PRIMARY KEY,
    action TEXT NOT NULL
  );
  INSERT INTO equipment VALUES
    (1, 'OSC-01', 'Oscilloscope 100MHz', 4),
    (2, 'RPI-05', 'Raspberry Pi 5 Kit', 12),
    (3, 'CAM-02', 'USB-C Lab Camera', 6);
  INSERT INTO staff VALUES
    (1, 'admin_lab', 'sk_live_equipdesk_9942a', 'ADMIN'),
    (2, 'tech_hoa', 'sk_live_tech_4410b', 'STAFF');
  INSERT INTO audit_logs VALUES
    (1, 'INIT_INVENTORY'),
    (2, 'APPROVED_TICKET_T101');
&#96;);

<span class="tok-comment">// Collection giả lập MongoDB lưu phiếu mượn thiết bị</span>
const tickets = [
  { id: 'T-101', studentCode: 'SE180001', pin: '4821', item: 'OSC-01', note: 'Need for IoT lab' },
  { id: 'T-102', studentCode: 'ADMIN_01', pin: '9307', item: 'MASTER-KEY', note: 'Lab storage master' },
];

<span class="tok-comment">// Bộ khớp truy vấn kiểu MongoDB (hỗ trợ toán tử $ne và $regex)</span>
function matchMongoDoc(doc, query) {
  for (const [field, cond] of Object.entries(query)) {
    const val = doc[field];
    if (cond !== null &amp;&amp; typeof cond === 'object' &amp;&amp; !Array.isArray(cond)) {
      if ('$ne' in cond &amp;&amp; !(val !== cond.$ne)) return false;
      if ('$regex' in cond &amp;&amp; !new RegExp(cond.$regex).test(String(val))) return false;
    } else if (val !== cond) {
      return false;
    }
  }
  return true;
}

<span class="tok-comment">// LỖI 1 (Bài 1.1): Nối chuỗi SQL ở cả WHERE lẫn ORDER BY</span>
function searchEquipmentUnsafe(conn, { keyword = '', sortBy = 'code' }) {
  const sql =
    &#96;SELECT id, code, name, available_qty FROM equipment &#96; +
    &#96;WHERE name LIKE '%&#36;{keyword}%' ORDER BY &#36;{sortBy}&#96;;
  return conn.prepare(sql).all();
}

<span class="tok-comment">// LỖI 2 (Bài 1.2): NoSQL Operator Injection (đưa JSON thô thẳng vào truy vấn)</span>
function lookupTicketUnsafe(collection, reqBody) {
  const query = {
    studentCode: reqBody.studentCode,
    pin: reqBody.pin,
  };
  return collection.find((doc) =&gt; matchMongoDoc(doc, query)) ?? null;
}

<span class="tok-comment">// LỖI 3 (Bài 1.3): Command Injection + Path Traversal</span>
function summarizeReceiptUnsafe(rootDir, fileName) {
  const target = path.join(rootDir, fileName);
  const lineCountOut = execSync(&#96;wc -l &#36;{target}&#96;, { encoding: 'utf8' }).trim();
  const preview = fs.existsSync(target)
    ? fs.readFileSync(target, 'utf8').trim().split('&#92;n')[0]
    : '(no file preview)';
  return { lineCountOut, preview };
}

<span class="tok-comment">// LỖI 4 (Bài 1.4): Thiếu validate, thiếu mã hoá HTML, kết nối CSDL dư quyền</span>
function renderTicketCardUnsafe(reqBody) {
  const ticket = { ...reqBody, status: 'PENDING' };
  const html = &#96;&lt;div class="ticket"&gt;&lt;h4&gt;&#36;{ticket.item}&lt;/h4&gt;&lt;p&gt;&#36;{ticket.note}&lt;/p&gt;&lt;/div&gt;&#96;;
  return { ticket, html };
}

try {
  console.log('=== [1] SQL INJECTION (UNION dump of staff.api_key) ===');
  const sqliPayload = &#96;' UNION SELECT id, username, api_key, role FROM staff --&#96;;
  console.log(searchEquipmentUnsafe(db, { keyword: sqliPayload }));

  console.log('&#92;n=== [2] NoSQL OPERATOR INJECTION ($ne bypass + $regex probe) ===');
  const bypassTicket = lookupTicketUnsafe(tickets, {
    studentCode: 'ADMIN_01',
    pin: { $ne: '' },
  });
  console.log('Bypass with $ne:', bypassTicket);
  const regexHit = lookupTicketUnsafe(tickets, {
    studentCode: 'ADMIN_01',
    pin: { $regex: '^93' },
  });
  console.log('Blind $regex ^93 matched?:', Boolean(regexHit));

  console.log('&#92;n=== [3A] COMMAND INJECTION (shell metacharacter ;) ===');
  const cmdHit = summarizeReceiptUnsafe(receiptsRoot, 'receipt-101.txt; echo PWNED_VIA_SHELL');
  console.log(cmdHit.lineCountOut);

  console.log('&#92;n=== [3B] PATH TRAVERSAL (../secrets/db-creds.txt) ===');
  const leaked = summarizeReceiptUnsafe(receiptsRoot, '../secrets/db-creds.txt');
  console.log('Leaked file preview:', leaked.preview);

  console.log('&#92;n=== [4] MISSING DEFENCE IN DEPTH (Validate + Encode + Least Privilege) ===');
  const unsafeCard = renderTicketCardUnsafe({
    item: 'OSC-01',
    qty: -5,
    role: 'admin',
    note: '&lt;img src=x onerror=alert(1)&gt;',
  });
  console.log('Mass-assigned ticket:', unsafeCard.ticket);
  console.log('Unencoded HTML:', unsafeCard.html);

  db.exec('DELETE FROM audit_logs');
  const remainingLogs = db.prepare('SELECT COUNT(*) AS n FROM audit_logs').get();
  console.log('Audit logs left after DELETE on over-privileged DB:', remainingLogs.n);
} finally {
  db.close();
  fs.rmSync(workDir, { recursive: true, force: true });
}</code></pre>

<div class="out">=== [1] SQL INJECTION (UNION dump of staff.api_key) ===
[
  [Object: null prototype] {
    id: 1,
    code: 'OSC-01',
    name: 'Oscilloscope 100MHz',
    available_qty: 4
  },
  [Object: null prototype] {
    id: 1,
    code: 'admin_lab',
    name: 'sk_live_equipdesk_9942a',
    available_qty: 'ADMIN'
  },
…
]

=== [2] NoSQL OPERATOR INJECTION ($ne bypass + $regex probe) ===
Bypass with $ne: {
  id: 'T-102',
  studentCode: 'ADMIN_01',
  pin: '9307',
  item: 'MASTER-KEY',
  note: 'Lab storage master'
}
Blind $regex ^93 matched?: true

=== [3A] COMMAND INJECTION (shell metacharacter ;) ===
4 /var/folders/vz/1ssh970n4wgfbntrn0y6mz4m0000gn/T/equipdesk-lab1-wDqVSu/receipts/receipt-101.txt
PWNED_VIA_SHELL

=== [3B] PATH TRAVERSAL (../secrets/db-creds.txt) ===
Leaked file preview: DB_ADMIN_PASSWORD=super_secret_lab_admin_2026

=== [4] MISSING DEFENCE IN DEPTH (Validate + Encode + Least Privilege) ===
Mass-assigned ticket: {
  item: 'OSC-01',
  qty: -5,
  role: 'admin',
  note: '&lt;img src=x onerror=alert(1)&gt;',
  status: 'PENDING'
}
Unencoded HTML: &lt;div class="ticket"&gt;&lt;h4&gt;OSC-01&lt;/h4&gt;&lt;p&gt;&lt;img src=x onerror=alert(1)&gt;&lt;/p&gt;&lt;/div&gt;
Audit logs left after DELETE on over-privileged DB: 0</div>

<p>Nhìn kỹ những gì vừa xảy ra trong chưa đầy một giây: chỉ một ô tìm kiếm đã rút sạch API key nhân viên; một object JSON dài đúng 12 ký tự mở khoá phiếu kho của admin mà không hề biết PIN; một dấu chấm phẩy chạy được lệnh shell tuỳ ý; <code>../</code> đọc thẳng mật khẩu CSDL bên ngoài thư mục biên bản; và một câu lệnh ghi lạc loài xoá trắng toàn bộ nhật ký kiểm toán.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vá triệu chứng bằng danh sách đen chuỗi thay vì sửa ranh giới thực thi.</strong> Khi làm gấp bài lab hoặc ticket trong sprint, lối tắt hấp dẫn nhất là thêm <code>if (input.includes('UNION') || input.includes('../') || input.includes(';')) throw ...</code>. Cách vá đó gãy ngay ở cú thử tiếp theo: viết hoa/thường lẫn lộn <code>uNiOn</code>, lồng <code>....//</code> để vượt <code>replaceAll('../', '')</code>, đổi sang <code>&#36;(id)</code>, hoặc đặt một symlink hợp lệ ngay bên trong <code>receipts/</code>. Luôn thay API nguy hiểm bằng cơ chế an toàn theo cấu trúc (tham số hoá, kiểm kiểu lúc chạy, đọc tệp không qua shell, cô lập đường dẫn thật và danh sách trắng).</p></div>

<h3>Gợi ý theo 3 bậc — mở dần từng bậc khi thật sự kẹt</h3>
<p>Hãy tự thử viết bản vá trong tệp <code>my-fix.mjs</code> của riêng bạn trước. Kẹt ở đâu mới đọc Bậc 1, rồi Bậc 2, cuối cùng mới xem Bậc 3 trước khi đối chiếu với lời giải tham khảo đầy đủ ở phía dưới.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bậc 1 · Hướng nghĩ</span><span class="lz-t">Tách mã lệnh khỏi dữ liệu ở từng ranh giới</span><span class="lz-d">Tự hỏi 4 câu: (1) Giá trị SQL có thể đưa qua dấu <code>?</code> còn <code>ORDER BY</code> tra trong một <code>Map</code> cố định không? (2) Trường JSON truy vấn Mongo có thể ép <code>typeof === 'string'</code> trước khi khớp không? (3) Đếm dòng một tệp văn bản có thật sự cần gọi <code>child_process</code> không? (4) Phiếu mượn chỉ cho phép những khoá nào, và mã hoá HTML phải chạy ở lúc nào?</span></div>
  <div class="lz-step"><span class="lz-k">Bậc 2 · Chốt kiểm</span><span class="lz-t">Đóng các kẽ hở hay bị bỏ sót</span><span class="lz-d">Với SQL <code>LIKE</code>, nhớ thoát <code>&#92;</code>, <code>%</code>, <code>_</code> cùng mệnh đề <code>ESCAPE '&#92;'</code> để nhập <code>%</code> không trả hết cả bảng — và bắt buộc thoát <code>&#92;</code> <em>trước</em> các ký tự khác (hoặc gom một lượt bằng regex): nếu không thoát <code>&#92;</code>, input <code>&#92;%</code> sau khi thoát <code>%</code> sẽ thành <code>&#92;&#92;%</code>, khiến SQL hiểu thành dấu <code>&#92;</code> nghĩa đen đi kèm wildcard <code>%</code> (còn nếu thoát <code>&#92;</code> sau <code>%</code> thì chính dấu <code>&#92;</code> vừa chèn lại bị thoát kép). Với NoSQL, kiểm cả <code>typeof</code> lẫn regex định dạng rồi so PIN bằng <code>crypto.timingSafeEqual</code> (so độ dài byte trước). Với đường dẫn, giải symlink bằng <code>fs.realpathSync</code> (bọc <code>try/catch</code> đổi <code>ENOENT</code> thành <code>RECEIPT_NOT_FOUND</code>) và kiểm <code>realTarget.startsWith(realRoot + path.sep)</code>. Với Phòng thủ nhiều lớp, mở CSDL tra cứu bằng <code>{ readOnly: true }</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bậc 3 · Gần lời giải</span><span class="lz-t">Tên hàm và mã lỗi khớp bộ chấm 10 điểm</span><span class="lz-d">Export 5 hàm từ <code>my-fix.mjs</code>: <code>searchEquipmentSafe(readOnlyDb, { keyword, sortBy })</code> ném <code>INVALID_SORT_COLUMN</code>; <code>lookupTicketSafe(collection, reqBody)</code> trả <code>{ status: 400, error: 'INVALID_FIELD_TYPES' }</code> khi không phải chuỗi; <code>summarizeReceiptSafe(rootDir, fileName)</code> kiểm <code>/^receipt-[0-9]{3,6}&#92;.txt$/</code> + <code>realpathSync</code> (bắt <code>ENOENT</code> để ném <code>RECEIPT_NOT_FOUND</code>) + <code>fs.readFileSync</code>; <code>validateCheckoutRequest(reqBody)</code> chặn trường thừa bằng <code>UNKNOWN_FIELDS</code>; và <code>renderTicketCardSafe(ticket)</code> thoát <code>&amp; &lt; &gt; " '</code> lúc dựng HTML.</span></div>
</div>

<h3>Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Bài làm của bạn được chấm bằng đúng 10 ca kiểm tự động trong <code>03-bo-test-cham-diem.mjs</code>. Mục tiêu tối thiểu để đạt là <strong>8/10</strong>, và hãy đạt trọn <strong>10/10</strong> trước khi chuyển sang phần Mốc dự án 1:</p>

<table>
  <thead>
    <tr><th>Hạng mục</th><th>Tiêu chí kiểm tra</th><th>Ca test chấm</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. SQL Injection &amp; ORDER BY</strong></td><td>Dấu giữ chỗ <code>?</code> chặn <code>UNION SELECT</code>; <code>Map</code> <code>ALLOWED_SORT</code> chặn SQLi và khoá prototype (<code>__proto__</code>, <code>constructor</code>); thoát wildcard <code>%</code> trong <code>LIKE</code></td><td>Test #1, #2, #10</td><td><strong>2.5</strong></td></tr>
    <tr><td><strong>2. NoSQL / ORM Injection</strong></td><td>Kiểm kiểu lúc chạy <code>typeof === 'string'</code> chặn object <code>$ne</code> và <code>$regex</code> bằng HTTP 400; phiếu hợp lệ trả 200, sai PIN trả 401 với so sánh thời gian hằng</td><td>Test #3, #4</td><td><strong>2.0</strong></td></tr>
    <tr><td><strong>3. Command Injection &amp; Path Traversal</strong></td><td>Không gọi shell; regex tên tệp chặt chặn <code>;</code>, <code>&#36;(id)</code>, <code>|</code>; <code>realpathSync</code> + <code>path.sep</code> chặn <code>../</code>, <code>....//</code>, thư mục anh em, null byte và symlink trỏ ra ngoài; tệp không tồn tại ném <code>RECEIPT_NOT_FOUND</code> không lộ đường dẫn máy chủ</td><td>Test #5, #6</td><td><strong>2.5</strong></td></tr>
    <tr><td><strong>4. Phòng thủ nhiều lớp</strong></td><td>Danh sách trắng chặt chặn trường thừa (<code>role: "admin"</code>) và sai biên nghiệp vụ (<code>returnHour &lt;= borrowHour</code>); mã hoá HTML ở đầu ra mà giữ nguyên dữ liệu sạch trong lưu trữ; kết nối CSDL chỉ-đọc chặn <code>DELETE</code> / <code>DROP</code></td><td>Test #7, #8, #9</td><td><strong>3.0</strong></td></tr>
    <tr><td colspan="3"><strong>Tổng điểm</strong></td><td><strong>10.0</strong></td></tr>
  </tbody>
</table>

<h3>Bên Spring Boot / Java: 4 chốt vá tương đương trong cùng một sprint</h3>
<p>Nếu đồ án hoặc dự án thực tập OJT của bạn dùng Spring Boot thay cho Express/Node.js, bốn ranh giới bảo mật vẫn y hệt về bản chất. <em>(Đoạn mã Java dưới đây chỉ để minh hoạ, không chạy trong bài lab Node.js này; nó thể hiện đúng hành vi của 4 bản vá đã chạy thật trong <code>02-loi-giai-va-chuan.mjs</code>.)</em></p>

<pre><code class="language-java"><span class="tok-comment">// Minh hoạ 4 chốt vá tương đương bên Spring Boot / Java (không chạy trong bài)</span>

<span class="tok-comment">// 1. JdbcTemplate tham số hoá + Map danh sách trắng cho ORDER BY</span>
private static final Map&lt;String, String&gt; ALLOWED_SORT = Map.of(
    "code", "code ASC", "name", "name ASC", "qty", "available_qty DESC"
);
public List&lt;EquipmentRow&gt; searchSafe(String keyword, String sortBy) {
    String order = ALLOWED_SORT.get(sortBy);
    if (order == null) throw new IllegalArgumentException("INVALID_SORT_COLUMN");
    String escaped = keyword.replace("&#92;&#92;", "&#92;&#92;&#92;&#92;").replace("%", "&#92;&#92;%").replace("_", "&#92;&#92;_");
    return jdbcTemplate.query(
        "SELECT id, code, name, available_qty FROM equipment WHERE name LIKE ? ESCAPE '&#92;&#92;' ORDER BY " + order,
        equipmentRowMapper, "%" + escaped + "%"
    );
}

<span class="tok-comment">// 2. Java record DTO có kiểu chặt + Bean Validation (chặn JSON object &amp; trường thừa)</span>
<span class="tok-comment">// application.properties: spring.jackson.deserialization.fail-on-unknown-properties=true</span>
public record TicketLookupDto(
    @NotBlank @Pattern(regexp = "^[A-Z0-9_]{4,16}$") String studentCode,
    @NotBlank @Pattern(regexp = "^[0-9]{4,8}$") String pin
) {}

<span class="tok-comment">// 3. Cô lập đường dẫn thuần bằng java.nio.file.Path (không gọi Runtime.exec / shell)</span>
public Path resolveReceiptSafe(Path rootDir, String fileName) throws IOException {
    if (!fileName.matches("^receipt-[0-9]{3,6}&#92;&#92;.txt$")) {
        throw new IllegalArgumentException("INVALID_RECEIPT_FILENAME");
    }
    Path realRoot = rootDir.toRealPath();
    Path realTarget;
    try {
        realTarget = realRoot.resolve(fileName).toRealPath();
    } catch (NoSuchFileException e) {
        throw new ResponseStatusException(HttpStatus.NOT_FOUND, "RECEIPT_NOT_FOUND");
    }
    if (!realTarget.startsWith(realRoot)) {
        throw new SecurityException("PATH_TRAVERSAL_BLOCKED");
    }
    return realTarget;
}

<span class="tok-comment">// 4. Tách tài khoản CSDL trong application.properties (nguyên tắc quyền tối thiểu)</span>
<span class="tok-comment">// spring.datasource.username=equipdesk_app   (chỉ SELECT/INSERT/UPDATE — cấm DROP/ALTER)</span>
<span class="tok-comment">// spring.flyway.user=equipdesk_migrator      (chỉ chạy DDL migrate, khoá mật khẩu riêng)</span></code></pre>

<h3>Góc thực tế: liên hệ sự cố thật, "nếu… thì sao" và ở công ty làm thế nào</h3>
<p>Cả 4 lỗ hổng bạn vừa tự tay phá trên EquipDesk đều là nguyên nhân của những sự cố lớn trong thực tế, đồng thời cũng là kiểu sơ hở rất dễ lặp lại ở đồ án sinh viên:</p>
<ul>
  <li><strong>Gắn 4 lỗi của EquipDesk với sự cố thật có nguồn:</strong> Lỗi 1 cùng họ SQL injection với sự cố <strong>MOVEit Transfer (2023, CVE-2023-34362)</strong>, nơi dữ liệu không tin chạm tới truy vấn CSDL và dẫn tới đánh cắp dữ liệu ở nhiều tổ chức. Lỗi 2 cùng bản chất với <strong>Rocket.Chat (2021, CVE-2021-22911)</strong>, khi toán tử <code>$regex</code> trong MongoDB làm lộ mã đặt lại mật khẩu của quản trị viên. Lỗi 3 phản chiếu <strong>Apache HTTP Server 2.4.49 (2021, CVE-2021-41773)</strong> về đi ngược thư mục và <strong>ImageTragick (2016, CVE-2016-3714)</strong> về chèn lệnh hệ điều hành. Bên cạnh 4 lỗi ánh xạ trực tiếp đó, sự cố <strong>Equifax (2017, CVE-2017-5638)</strong> cho thấy vì sao tư duy Phòng thủ nhiều lớp ở Lỗi 4 sống còn ngay cả khi cửa vào là một dạng injection khác: kẻ tấn công khai thác lỗ hổng <em>OGNL expression injection</em> (chạy mã từ xa) trên Apache Struts do chậm vá, rồi nhờ thiếu phân đoạn mạng nội bộ và quyền CSDL quá rộng mà một lỗ ở tầng web đã bùng thành vụ lộ dữ liệu quy mô lớn.</li>
  <li><strong>Nếu bỏ sót một nhánh phụ hoặc ca biên thì sao? (CVE công khai + ví dụ nội bộ của khoá):</strong> Chỉ vá tuyến chính sẽ để hở cửa hông. Ở ngoài đời công khai, chỉ vài ngày sau khi Apache vá lỗi đi ngược thư mục ở bản 2.4.49 (CVE-2021-41773), bản <strong>Apache HTTP Server 2.4.50 (CVE-2021-42013)</strong> lại bị vượt qua vì bản vá bỏ sót nhánh đường dẫn mã hoá URL hai lần. Cùng kiểu sơ hở đó cũng xuất hiện trong <em>ví dụ nội bộ từ sổ lỗi dự án sinh viên đang chạy thật của khoá</em> (không phải CVE công khai): backend đã có sẵn chốt kiểm kiểu tệp <code>assertSafeUploadType</code>, nhưng hai đường ký sẵn URL tải lên phụ (<code>POST /files/presign</code> và luồng đính kèm công việc) lại bỏ qua chốt đó; còn ở ứng dụng di động, màn hình đăng ký kiểm mật khẩu 8 ký tự trong khi máy chủ đòi 12 ký tự. Tuy hai lỗi nội bộ này nằm ở mảng upload/validate (nối thẳng sang bài học thống nhất kiểm hợp lệ phía máy chủ ở Bài 1.4) và lỗi tải lên được phát hiện sớm trong lab (chưa ghi nhận khai thác trên production), nguyên tắc kỹ thuật áp dụng y hệt cho mọi bản vá Injection: <em>vá ở tuyến chính thôi chưa đủ — phải grep mọi chỗ gọi và dùng chung chốt kiểm ở máy chủ</em>.</li>
  <li><strong>Ở công ty làm thế nào khi xử lý một ticket bảo mật:</strong> Không bao giờ gửi Pull Request theo kiểu "mình sửa rồi, chạy thử thấy ổn". Quy trình chuẩn đi làm gồm 4 bước rõ ràng: (1) viết trước ca test tái hiện đúng payload tấn công (thấy test đỏ); (2) vá tận gốc (tham số hoá, danh sách trắng, bỏ shell, tách quyền CSDL); (3) chạy lại thấy ca tấn công lẫn ca chức năng bình thường đều xanh; và (4) dán kết quả trước/sau cùng checklist bảo mật vào mô tả PR để người duyệt kiểm tra không còn nhánh tương tự bị sót. Sau đó công cụ quét tĩnh như Semgrep/CodeQL (<a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">Bài 10.2</a>) sẽ tự gác mọi PR về sau.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vá xong một lần rồi xoá luôn script kiểm thử lỗ hổng.</strong> Rất nhiều bạn chạy thử payload bằng tay, thấy bị chặn là yên tâm xoá tệp thử đi. Hai tuần sau, một thành viên khác sửa lại route tìm kiếm để thêm bộ lọc mới và vô tình nối chuỗi SQL trở lại. Biến chính payload tấn công thành bài test hồi quy (regression test) chạy bằng <code>node --test</code> mới là thứ khoá chết lỗ hổng vĩnh viễn.</p></div>

<h4>Phỏng vấn viên sẽ hỏi</h4>
<ul>
  <li><strong>Câu 1: "Em đã dùng Prisma tham số hoá 100% truy vấn SQL rồi, vậy backend còn có thể dính Injection không?"</strong><br><strong>Cách trả lời ngắn:</strong> Vẫn có. Nếu đẩy nguyên object JSON từ <code>req.body</code> vào mệnh đề <code>where</code> của Prisma, kẻ xấu có thể lợi dụng toán tử lọc qua quan hệ để dò dữ liệu nhạy cảm (<a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Bài 1.2</a>); nối chuỗi ở <code>ORDER BY</code> hoặc <code>$queryRawUnsafe</code> vẫn mở lại SQLi; và các chỗ gọi lệnh hệ thống (<code>child_process.exec</code>) hay đọc tệp theo tên từ client là bề mặt injection hoàn toàn độc lập với SQL.</li>
  <li><strong>Câu 2: "Vì sao kiểm tra <code>path.resolve(root, userFile).startsWith(root)</code> vẫn có thể bị vượt qua?"</strong><br><strong>Cách trả lời ngắn:</strong> Vì hai kẽ hở: thứ nhất, nếu không nối thêm dấu phân cách thư mục <code>path.sep</code>, thư mục anh em như <code>/app/receipts-backup/secret.txt</code> vẫn khớp tiền tố <code>/app/receipts</code>; thứ hai, <code>path.resolve</code> chỉ rút gọn chữ chứ không lần theo symlink — phải gọi <code>fs.realpathSync</code> cho cả thư mục gốc lẫn tệp đích trước khi so tiền tố.</li>
  <li><strong>Câu 3: "API đã có Zod kiểm hợp lệ chặt ở cửa vào rồi, sao còn phải tách thêm tài khoản CSDL chỉ-đọc cho báo cáo?"</strong><br><strong>Cách trả lời ngắn:</strong> Đó là tư duy Phòng thủ nhiều lớp (mô hình Phô mai Thuỵ Sĩ). Validate chặn được dữ liệu sai khuôn ở cổng vào, nhưng nhiều ký tự hợp lệ (như dấu nháy trong tên riêng) vẫn phải cho qua, và một lỗi viết nhầm hay lỗ hổng thư viện bên thứ ba vẫn có thể lọt qua lớp 1. Tài khoản CSDL quyền tối thiểu giới hạn bán kính thiệt hại để kể cả khi truy vấn bị lỗi cũng không xoá được <code>audit_logs</code> hay đọc cột nhạy cảm.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu bài làm của bạn với bản vá chuẩn dưới đây (<code>chay/sec-1-5-lab/02-loi-giai-va-chuan.mjs</code>). Chú ý cách mỗi chốt vá triệt tiêu tận gốc cơ chế nguy hiểm thay vì chắp vá bằng lọc từ khoá. Đồng thời chú ý khối <code>try/catch</code> quanh <code>fs.realpathSync(candidate)</code> trong <code>resolveSafeReceiptPath</code>: khi tệp không tồn tại, Node.js mặc định ném lỗi <code>ENOENT</code> thô kèm đường dẫn tuyệt đối trên máy chủ, nên ta bắt mã đó và ném lỗi nghiệp vụ <code>RECEIPT_NOT_FOUND</code> (ánh xạ sang HTTP 404 ở tầng router) — thông báo lỗi trả cho người dùng tuyệt đối không được làm lộ đường dẫn nội bộ.</p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 02-loi-giai-va-chuan.mjs và chạy: node 02-loi-giai-va-chuan.mjs</span>
<span class="tok-comment">// Lời giải tham khảo tăng cứng cho Lab 1 (EquipDesk) — CHỈ CHẠY CỤC BỘ.</span>
import { DatabaseSync } from 'node:sqlite';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

<span class="tok-comment">// VÁ 1 (Bài 1.1 + 1.4): SQL tham số hoá + Map danh sách trắng + CSDL chỉ-đọc</span>
const ALLOWED_SORT = new Map([
  ['code', 'code ASC'],
  ['name', 'name ASC'],
  ['qty', 'available_qty DESC'],
]);

export function searchEquipmentSafe(readOnlyDb, { keyword = '', sortBy = 'code' } = {}) {
  if (typeof keyword !== 'string' || typeof sortBy !== 'string') {
    throw new Error('INVALID_SEARCH_TYPES');
  }
  const cleanKeyword = keyword.normalize('NFC').trim().slice(0, 60);
  const orderClause = ALLOWED_SORT.get(sortBy);
  if (!orderClause) {
    throw new Error('INVALID_SORT_COLUMN');
  }

  <span class="tok-comment">// Dấu giữ chỗ (?) tách dữ liệu khỏi cú pháp SQL.</span>
  <span class="tok-comment">// Thoát wildcard của LIKE (% và _) để từ khoá khớp đúng nghĩa đen.</span>
  const escapedLike = cleanKeyword.replace(/[&#92;&#92;%_]/g, '&#92;&#92;$&amp;');
  const stmt = readOnlyDb.prepare(
    &#96;SELECT id, code, name, available_qty FROM equipment &#96; +
      &#96;WHERE name LIKE ? ESCAPE '&#92;&#92;' ORDER BY &#36;{orderClause}&#96;
  );
  return stmt.all(&#96;%&#36;{escapedLike}%&#96;);
}

<span class="tok-comment">// VÁ 2 (Bài 1.2): Kiểm kiểu lúc chạy + danh sách trắng + timingSafeEqual</span>
const STUDENT_CODE_RE = /^[A-Z0-9_]{4,16}$/;
const PIN_RE = /^[0-9]{4,8}$/;

function constantTimeEqual(a, b) {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function lookupTicketSafe(collection, reqBody) {
  if (typeof reqBody !== 'object' || reqBody === null || Array.isArray(reqBody)) {
    return { status: 400, error: 'BODY_MUST_BE_OBJECT' };
  }
  const { studentCode, pin } = reqBody;
  if (typeof studentCode !== 'string' || typeof pin !== 'string') {
    return { status: 400, error: 'INVALID_FIELD_TYPES' };
  }
  const cleanCode = studentCode.normalize('NFC').trim();
  const cleanPin = pin.normalize('NFC').trim();
  if (!STUDENT_CODE_RE.test(cleanCode) || !PIN_RE.test(cleanPin)) {
    return { status: 400, error: 'INVALID_FORMAT' };
  }

  const ticket = collection.find((doc) =&gt; doc.studentCode === cleanCode);
  if (!ticket || !constantTimeEqual(ticket.pin, cleanPin)) {
    return { status: 401, error: 'TICKET_NOT_FOUND_OR_BAD_PIN' };
  }
  return {
    status: 200,
    ticket: { id: ticket.id, studentCode: ticket.studentCode, item: ticket.item, note: ticket.note },
  };
}

<span class="tok-comment">// VÁ 3 (Bài 1.3): Bỏ shell + danh sách trắng tên tệp + cô lập bằng realpath</span>
const RECEIPT_NAME_RE = /^receipt-[0-9]{3,6}&#92;.txt$/;

export function resolveSafeReceiptPath(rootDir, fileName) {
  if (typeof fileName !== 'string' || fileName.includes('&#92;0')) {
    throw new Error('PATH_TRAVERSAL_BLOCKED');
  }
  if (!RECEIPT_NAME_RE.test(fileName)) {
    throw new Error('INVALID_RECEIPT_FILENAME');
  }
  const realRoot = fs.realpathSync(rootDir);
  const candidate = path.resolve(realRoot, fileName);
  let realTarget;
  try {
    realTarget = fs.realpathSync(candidate);
  } catch (err) {
    <span class="tok-comment">// Chuyển tệp không tồn tại sang mã lỗi nghiệp vụ (HTTP 404), không lộ đường dẫn tuyệt đối</span>
    if (err?.code === 'ENOENT') {
      throw new Error('RECEIPT_NOT_FOUND');
    }
    throw err;
  }
  const rootPrefix = realRoot.endsWith(path.sep) ? realRoot : realRoot + path.sep;
  if (!realTarget.startsWith(rootPrefix)) {
    throw new Error('PATH_TRAVERSAL_BLOCKED');
  }
  return realTarget;
}

export function summarizeReceiptSafe(rootDir, fileName) {
  const safePath = resolveSafeReceiptPath(rootDir, fileName);
  const content = fs.readFileSync(safePath, 'utf8');
  const lines = content.split(/&#92;r?&#92;n/).filter((l) =&gt; l.length &gt; 0);
  return { lineCount: lines.length, preview: lines[0] ?? '' };
}

<span class="tok-comment">// Hàm phụ tuỳ chọn khi thật sự bắt buộc phải gọi chương trình CLI ngoài</span>
export function countLinesExternalSafe(rootDir, fileName) {
  const safePath = resolveSafeReceiptPath(rootDir, fileName);
  return execFileSync('wc', ['-l', '--', safePath], {
    shell: false,
    encoding: 'utf8',
    timeout: 2000,
    maxBuffer: 64 * 1024,
  }).trim();
}

<span class="tok-comment">// VÁ 4 (Bài 1.4): Validate chặt + mã hoá HTML theo ngữ cảnh + CSDL chỉ-đọc</span>
const ALLOWED_CHECKOUT_KEYS = new Set(['item', 'qty', 'borrowHour', 'returnHour', 'note']);
const ITEM_CODE_RE = /^[A-Z]{2,6}-[0-9]{2,4}$/;

export function validateCheckoutRequest(reqBody) {
  if (typeof reqBody !== 'object' || reqBody === null || Array.isArray(reqBody)) {
    return { ok: false, error: 'BODY_MUST_BE_OBJECT' };
  }
  const unknownKeys = Object.keys(reqBody).filter((k) =&gt; !ALLOWED_CHECKOUT_KEYS.has(k));
  if (unknownKeys.length &gt; 0) {
    return { ok: false, error: &#96;UNKNOWN_FIELDS: &#36;{unknownKeys.join(', ')}&#96; };
  }
  const { item, qty, borrowHour, returnHour, note = '' } = reqBody;
  if (typeof item !== 'string' || typeof note !== 'string') {
    return { ok: false, error: 'INVALID_STRING_TYPES' };
  }
  const cleanItem = item.normalize('NFC').trim().toUpperCase();
  const cleanNote = note.normalize('NFC').trim();
  if (!ITEM_CODE_RE.test(cleanItem)) {
    return { ok: false, error: 'INVALID_ITEM_CODE' };
  }
  if (!Number.isInteger(qty) || qty &lt; 1 || qty &gt; 10) {
    return { ok: false, error: 'INVALID_QTY' };
  }
  if (!Number.isInteger(borrowHour) || !Number.isInteger(returnHour) || borrowHour &lt; 7 || returnHour &gt; 21) {
    return { ok: false, error: 'HOUR_OUT_OF_RANGE' };
  }
  if (returnHour &lt;= borrowHour) {
    return { ok: false, error: 'RETURN_HOUR_MUST_EXCEED_BORROW_HOUR' };
  }
  if (cleanNote.length &gt; 200) {
    return { ok: false, error: 'NOTE_TOO_LONG' };
  }
  return {
    ok: true,
    ticket: { item: cleanItem, qty, borrowHour, returnHour, note: cleanNote, status: 'PENDING' },
  };
}

export function encodeHtml(str) {
  return String(str)
    .replaceAll('&amp;', '&amp;amp;')
    .replaceAll('&lt;', '&amp;lt;')
    .replaceAll('&gt;', '&amp;gt;')
    .replaceAll('"', '&amp;quot;')
    .replaceAll("'", '&amp;#39;');
}

export function renderTicketCardSafe(ticket) {
  return &#96;&lt;div class="ticket"&gt;&lt;h4&gt;&#36;{encodeHtml(ticket.item)}&lt;/h4&gt;&lt;p&gt;&#36;{encodeHtml(ticket.note)}&lt;/p&gt;&lt;/div&gt;&#96;;
}

<span class="tok-comment">// Self-run verification when executed directly</span>
const isMain = process.argv[1] &amp;&amp; path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname);
if (isMain) {
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'equipdesk-fix-'));
  const receiptsRoot = path.join(workDir, 'receipts');
  const secretsDir = path.join(workDir, 'secrets');
  fs.mkdirSync(receiptsRoot, { recursive: true });
  fs.mkdirSync(secretsDir, { recursive: true });
  fs.writeFileSync(
    path.join(receiptsRoot, 'receipt-101.txt'),
    'Ticket: T-101&#92;nItem: Oscilloscope Tektronix&#92;nQty: 1&#92;nStatus: APPROVED&#92;n'
  );
  fs.writeFileSync(path.join(secretsDir, 'db-creds.txt'), 'DB_ADMIN_PASSWORD=super_secret&#92;n');

  const dbPath = path.join(workDir, 'equipdesk.db');
  const setupDb = new DatabaseSync(dbPath);
  setupDb.exec(&#96;
    CREATE TABLE equipment (id INTEGER PRIMARY KEY, code TEXT, name TEXT, available_qty INTEGER);
    CREATE TABLE staff (id INTEGER PRIMARY KEY, username TEXT, api_key TEXT, role TEXT);
    CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, action TEXT);
    INSERT INTO equipment VALUES (1, 'OSC-01', 'Oscilloscope 100MHz', 4), (2, 'RPI-05', 'Raspberry Pi 5 Kit', 12);
    INSERT INTO staff VALUES (1, 'admin_lab', 'sk_live_equipdesk_9942a', 'ADMIN');
    INSERT INTO audit_logs VALUES (1, 'INIT_INVENTORY');
  &#96;);
  setupDb.close();

  const readOnlyDb = new DatabaseSync(dbPath, { readOnly: true });
  const tickets = [
    { id: 'T-101', studentCode: 'SE180001', pin: '4821', item: 'OSC-01', note: 'Need for IoT lab' },
    { id: 'T-102', studentCode: 'ADMIN_01', pin: '9307', item: 'MASTER-KEY', note: 'Lab storage master' },
  ];

  try {
    console.log('=== [FIX 1] Parameterized SQL + Allowlist ORDER BY ===');
    console.log('SQLi UNION rows:', searchEquipmentSafe(readOnlyDb, { keyword: &#96;' UNION SELECT id, username, api_key, role FROM staff --&#96; }).length);
    console.log('Normal search "Pi":', searchEquipmentSafe(readOnlyDb, { keyword: 'Pi', sortBy: 'qty' }));

    console.log('&#92;n=== [FIX 2] NoSQL Runtime Type Check ===');
    console.log('Blocked $ne:', lookupTicketSafe(tickets, { studentCode: 'ADMIN_01', pin: { $ne: '' } }));
    console.log('Valid lookup:', lookupTicketSafe(tickets, { studentCode: 'SE180001', pin: '4821' }));

    console.log('&#92;n=== [FIX 3] Pure Node Read + Path Containment ===');
    console.log('Valid receipt:', summarizeReceiptSafe(receiptsRoot, 'receipt-101.txt'));
    for (const bad of ['../secrets/db-creds.txt', 'receipt-101.txt; echo PWNED', 'receipt-404.txt']) {
      try {
        summarizeReceiptSafe(receiptsRoot, bad);
      } catch (err) {
        console.log(&#96;Blocked "&#36;{bad}":&#96;, err.message);
      }
    }

    console.log('&#92;n=== [FIX 4] Validate + Encode + Least-Privilege DB ===');
    console.log('Blocked mass-assignment:', validateCheckoutRequest({ item: 'OSC-01', qty: 1, borrowHour: 8, returnHour: 10, role: 'admin' }));
    const valid = validateCheckoutRequest({ item: 'OSC-01', qty: 2, borrowHour: 8, returnHour: 10, note: 'For &lt;Lab&gt; &amp; "IoT"' });
    console.log('Encoded HTML:', renderTicketCardSafe(valid.ticket));
    try {
      readOnlyDb.exec('DELETE FROM audit_logs');
    } catch (err) {
      console.log('Blocked DELETE on read-only DB:', err.message);
    }
  } finally {
    readOnlyDb.close();
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}</code></pre>

<div class="out">=== [FIX 1] Parameterized SQL + Allowlist ORDER BY ===
SQLi UNION rows: 0
Normal search "Pi": [
  [Object: null prototype] {
    id: 2,
    code: 'RPI-05',
    name: 'Raspberry Pi 5 Kit',
    available_qty: 12
  }
]

=== [FIX 2] NoSQL Runtime Type Check ===
Blocked $ne: { status: 400, error: 'INVALID_FIELD_TYPES' }
Valid lookup: {
  status: 200,
  ticket: {
    id: 'T-101',
    studentCode: 'SE180001',
    item: 'OSC-01',
    note: 'Need for IoT lab'
  }
}

=== [FIX 3] Pure Node Read + Path Containment ===
Valid receipt: { lineCount: 4, preview: 'Ticket: T-101' }
Blocked "../secrets/db-creds.txt": INVALID_RECEIPT_FILENAME
Blocked "receipt-101.txt; echo PWNED": INVALID_RECEIPT_FILENAME
Blocked "receipt-404.txt": RECEIPT_NOT_FOUND

=== [FIX 4] Validate + Encode + Least-Privilege DB ===
Blocked mass-assignment: { ok: false, error: 'UNKNOWN_FIELDS: role' }
Encoded HTML: &lt;div class="ticket"&gt;&lt;h4&gt;OSC-01&lt;/h4&gt;&lt;p&gt;For &amp;lt;Lab&amp;gt; &amp;amp; &amp;quot;IoT&amp;quot;&lt;/p&gt;&lt;/div&gt;
Blocked DELETE on read-only DB: attempt to write a readonly database</div>

<p>Tiếp theo, chạy bộ test chấm điểm 10 điểm (<code>chay/sec-1-5-lab/03-bo-test-cham-diem.mjs</code>) bằng lệnh <code>node --test --test-reporter=spec chay/sec-1-5-lab/03-bo-test-cham-diem.mjs</code>. Để chấm bài bạn tự viết trong <code>my-fix.mjs</code>, đổi dòng 15 thành <code>} from './my-fix.mjs';</code>. <em>(Lưu ý Windows: vì <code>before()</code> tạo symlink thử nghiệm bằng <code>fs.symlinkSync</code>, bạn cần bật Developer Mode, mở terminal với quyền Administrator hoặc chạy bộ test trong WSL.)</em></p>

<pre><code class="language-javascript"><span class="tok-comment">// Lưu thành 03-bo-test-cham-diem.mjs và chạy:</span>
<span class="tok-comment">// node --test --test-reporter=spec 03-bo-test-cham-diem.mjs</span>
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  searchEquipmentSafe,
  lookupTicketSafe,
  summarizeReceiptSafe,
  validateCheckoutRequest,
  renderTicketCardSafe,
} from './02-loi-giai-va-chuan.mjs';

describe('Lab 1 — Chapter 1 Injection &amp; Defence in Depth (10/10 Rubric)', () =&gt; {
  let workDir, receiptsRoot, secretsDir, siblingDir, dbPath, readOnlyDb;
  const tickets = [
    { id: 'T-101', studentCode: 'SE180001', pin: '4821', item: 'OSC-01', note: 'IoT lab' },
    { id: 'T-102', studentCode: 'ADMIN_01', pin: '9307', item: 'MASTER-KEY', note: 'Storage' },
  ];

  before(() =&gt; {
    workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'equipdesk-test-'));
    receiptsRoot = path.join(workDir, 'receipts');
    secretsDir = path.join(workDir, 'secrets');
    siblingDir = path.join(workDir, 'receipts-backup');
    fs.mkdirSync(receiptsRoot, { recursive: true });
    fs.mkdirSync(secretsDir, { recursive: true });
    fs.mkdirSync(siblingDir, { recursive: true });
    fs.writeFileSync(path.join(receiptsRoot, 'receipt-101.txt'), 'Ticket: T-101&#92;nStatus: APPROVED&#92;n');
    fs.writeFileSync(path.join(secretsDir, 'db-creds.txt'), 'SECRET=12345&#92;n');
    fs.writeFileSync(path.join(siblingDir, 'receipt-999.txt'), 'SIBLING_SECRET=999&#92;n');
    <span class="tok-comment">// Tạo symlink nằm trong receipts/ nhưng trỏ ra ngoài tới secrets/db-creds.txt</span>
    fs.symlinkSync(path.join(secretsDir, 'db-creds.txt'), path.join(receiptsRoot, 'receipt-888.txt'));

    dbPath = path.join(workDir, 'equipdesk.db');
    const setupDb = new DatabaseSync(dbPath);
    setupDb.exec(&#96;
      CREATE TABLE equipment (id INTEGER PRIMARY KEY, code TEXT, name TEXT, available_qty INTEGER);
      CREATE TABLE staff (id INTEGER PRIMARY KEY, username TEXT, api_key TEXT, role TEXT);
      CREATE TABLE audit_logs (id INTEGER PRIMARY KEY, action TEXT);
      INSERT INTO equipment VALUES
        (1, 'OSC-01', 'Oscilloscope 100MHz', 4),
        (2, 'RPI-05', 'Raspberry Pi 5 Kit', 12);
      INSERT INTO staff VALUES (1, 'admin_lab', 'sk_live_equipdesk_9942a', 'ADMIN');
      INSERT INTO audit_logs VALUES (1, 'INIT_INVENTORY');
    &#96;);
    setupDb.close();
    readOnlyDb = new DatabaseSync(dbPath, { readOnly: true });
  });

  after(() =&gt; {
    readOnlyDb.close();
    fs.rmSync(workDir, { recursive: true, force: true });
  });

  it('1. Blocks SQLi UNION dump while legitimate search works', () =&gt; {
    const attackRows = searchEquipmentSafe(readOnlyDb, {
      keyword: &#96;' UNION SELECT id, username, api_key, role FROM staff --&#96;,
    });
    assert.equal(attackRows.length, 0);
    const okRows = searchEquipmentSafe(readOnlyDb, { keyword: 'Oscilloscope', sortBy: 'code' });
    assert.equal(okRows.length, 1);
    assert.equal(okRows[0].code, 'OSC-01');
  });

  it('2. Blocks ORDER BY SQLi and prototype keys via allowlist Map', () =&gt; {
    for (const badSort of ['1; DROP TABLE staff--', '__proto__', 'toString', 'constructor']) {
      assert.throws(() =&gt; searchEquipmentSafe(readOnlyDb, { keyword: '', sortBy: badSort }), /INVALID_SORT_COLUMN/);
    }
  });

  it('3. Blocks NoSQL $ne and $regex operator objects with HTTP 400', () =&gt; {
    const neRes = lookupTicketSafe(tickets, { studentCode: 'ADMIN_01', pin: { $ne: '' } });
    assert.equal(neRes.status, 400);
    assert.equal(neRes.error, 'INVALID_FIELD_TYPES');
    const regexRes = lookupTicketSafe(tickets, { studentCode: 'ADMIN_01', pin: { $regex: '^9' } });
    assert.equal(regexRes.status, 400);
  });

  it('4. Allows valid student ticket lookup and rejects wrong PIN', () =&gt; {
    const ok = lookupTicketSafe(tickets, { studentCode: 'SE180001', pin: '4821' });
    assert.equal(ok.status, 200);
    assert.equal(ok.ticket.id, 'T-101');
    const wrong = lookupTicketSafe(tickets, { studentCode: 'SE180001', pin: '0000' });
    assert.equal(wrong.status, 401);
  });

  it('5. Blocks OS Command Injection metacharacters in receipt filename', () =&gt; {
    for (const payload of ['receipt-101.txt; echo PWNED', 'receipt-101.txt&#36;(id)', 'receipt-101.txt|cat']) {
      assert.throws(() =&gt; summarizeReceiptSafe(receiptsRoot, payload), /INVALID_RECEIPT_FILENAME/);
    }
  });

  it('6. Blocks Path Traversal (../, sibling dir, null byte, symlink) and hides internal paths on 404', () =&gt; {
    for (const bad of ['../secrets/db-creds.txt', '....//secrets/db-creds.txt', '../receipts-backup/receipt-999.txt', 'receipt-101.txt&#92;0.jpg']) {
      assert.throws(() =&gt; summarizeReceiptSafe(receiptsRoot, bad), /INVALID_RECEIPT_FILENAME|PATH_TRAVERSAL_BLOCKED/);
    }
    assert.throws(() =&gt; summarizeReceiptSafe(receiptsRoot, 'receipt-888.txt'), /PATH_TRAVERSAL_BLOCKED/);
    assert.throws(() =&gt; summarizeReceiptSafe(receiptsRoot, 'receipt-404.txt'), (err) =&gt; {
      assert.equal(err.message, 'RECEIPT_NOT_FOUND');
      assert.ok(!err.message.includes(workDir));
      return true;
    });
    const ok = summarizeReceiptSafe(receiptsRoot, 'receipt-101.txt');
    assert.equal(ok.lineCount, 2);
  });

  it('7. Enforces strict validation: rejects unknown keys and broken business bounds', () =&gt; {
    const massAssign = validateCheckoutRequest({ item: 'OSC-01', qty: 1, borrowHour: 8, returnHour: 10, role: 'admin' });
    assert.equal(massAssign.ok, false);
    assert.match(massAssign.error, /UNKNOWN_FIELDS/);

    const badTime = validateCheckoutRequest({ item: 'OSC-01', qty: 1, borrowHour: 15, returnHour: 14 });
    assert.equal(badTime.ok, false);
    assert.equal(badTime.error, 'RETURN_HOUR_MUST_EXCEED_BORROW_HOUR');
  });

  it('8. Encodes HTML at output boundary while keeping raw data intact in memory', () =&gt; {
    const valid = validateCheckoutRequest({
      item: 'OSC-01',
      qty: 2,
      borrowHour: 9,
      returnHour: 11,
      note: 'Bring &lt;script&gt;alert(1)&lt;/script&gt; &amp; cable',
    });
    assert.equal(valid.ok, true);
    assert.equal(valid.ticket.note, 'Bring &lt;script&gt;alert(1)&lt;/script&gt; &amp; cable');
    const html = renderTicketCardSafe(valid.ticket);
    assert.ok(!html.includes('&lt;script&gt;'));
    assert.ok(html.includes('&amp;lt;script&amp;gt;alert(1)&amp;lt;/script&amp;gt; &amp;amp; cable'));
  });

  it('9. Least-privilege read-only DB handle blocks destructive writes', () =&gt; {
    assert.throws(() =&gt; readOnlyDb.exec('DELETE FROM audit_logs'), /readonly/i);
    assert.throws(() =&gt; readOnlyDb.exec('DROP TABLE equipment'), /readonly/i);
  });

  it('10. LIKE wildcard % does not leak every row as a wildcard bypass', () =&gt; {
    const rows = searchEquipmentSafe(readOnlyDb, { keyword: '%', sortBy: 'code' });
    assert.equal(rows.length, 0);
  });
});</code></pre>

<div class="out">▶ Lab 1 — Chapter 1 Injection &amp; Defence in Depth (10/10 Rubric)
  ✔ 1. Blocks SQLi UNION dump while legitimate search works (0.651125ms)
  ✔ 2. Blocks ORDER BY SQLi and prototype keys via allowlist Map (0.232958ms)
  ✔ 3. Blocks NoSQL $ne and $regex operator objects with HTTP 400 (0.099125ms)
  ✔ 4. Allows valid student ticket lookup and rejects wrong PIN (0.156333ms)
  ✔ 5. Blocks OS Command Injection metacharacters in receipt filename (0.31925ms)
  ✔ 6. Blocks Path Traversal (../, sibling dir, null byte, symlink) and hides internal paths on 404 (0.751958ms)
  ✔ 7. Enforces strict validation: rejects unknown keys and broken business bounds (0.228833ms)
  ✔ 8. Encodes HTML at output boundary while keeping raw data intact in memory (0.147083ms)
  ✔ 9. Least-privilege read-only DB handle blocks destructive writes (0.161459ms)
  ✔ 10. LIKE wildcard % does not leak every row as a wildcard bypass (0.150834ms)
✔ Lab 1 — Chapter 1 Injection &amp; Defence in Depth (10/10 Rubric) (14.305ms)
ℹ tests 10
ℹ suites 1
ℹ pass 10
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 80.310625</div>

<h3>🚀 Thử thách thêm (cho người muốn đi xa hơn)</h3>
<ul>
  <li><strong>Thử thách 1 — Lọc nhiều mã bằng <code>IN (...)</code> an toàn:</strong> mở rộng <code>searchEquipmentSafe</code> để nhận mảng tối đa 10 mã thiết bị (<code>['OSC-01', 'RPI-05']</code>), kiểm từng phần tử bằng <code>ITEM_CODE_RE</code> rồi sinh chuỗi giữ chỗ động <code>(?, ?)</code> mà tuyệt đối không nối giá trị người dùng vào SQL.</li>
  <li><strong>Thử thách 2 — Chống CSV Formula Injection (chèn công thức bảng tính):</strong> viết thêm hàm <code>exportTicketsCsv(tickets)</code> vô hiệu hoá các ghi chú bắt đầu bằng <code>=</code>, <code>+</code>, <code>-</code> hoặc <code>@</code> (thêm dấu nháy đơn hoặc ký tự tab trong ô CSV có ngoặc kép) để mở tệp bằng Excel/Google Sheets không chạy công thức — và viết thêm Test #11 cho nó.</li>
  <li><strong>Thử thách 3 — Kịch bản tách quyền PostgreSQL thật:</strong> viết một tệp SQL cho PostgreSQL (<a href="/courses/postgresql">khoá PostgreSQL</a>) tạo tài khoản <code>app_rw</code> (không có <code>DROP</code>/<code>ALTER</code>, bảng <code>audit_logs</code> chỉ cho chèn mới) và <code>reporter_ro</code> (chỉ đọc qua <code>VIEW</code> đã ẩn cột <code>api_key</code> và <code>password_hash</code>, kèm <code>statement_timeout = '3s'</code>).</li>
</ul>

<h3>🛠 Mốc dự án 1 — Lá chắn chống Injection cho dự án xuyên suốt của bạn</h3>
<p>Giờ là lúc áp toàn bộ kiến thức Chương 1 vào chính đề tài dự án xuyên suốt mà bạn đã đăng ký ở <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a> và <a href="/courses/web-security/learn?lessonSlug=sec-0-3-lab">Lab 0.3</a>. Bạn sẽ dựng <strong>Lá chắn chống Injection 4 tầng</strong> ngay trong repo thật của mình và ghi tài liệu để cuối khoá ghép thành báo cáo bảo mật đưa vào CV.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Truy vấn an toàn</span><span class="lz-v">Rà soát 100% câu truy vấn SQL / Prisma / Mongoose / JDBC: mọi giá trị đều tham số hoá, mọi <code>ORDER BY</code> động tra từ <code>Map</code> danh sách trắng, và kiểm kiểu lúc chạy trước khi đưa vào bộ lọc NoSQL/ORM.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Hệ điều hành &amp; tệp</span><span class="lz-v">Xoá sạch mọi chuỗi gọi shell (<code>exec</code>/<code>execSync</code>) chứa dữ liệu ngoài; đổi tên tệp người dùng sang UUID do máy chủ sinh hoặc regex danh sách trắng chặt + cô lập <code>realpath</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Validate &amp; Encode</span><span class="lz-v">Kiểm hợp lệ bằng schema ở máy chủ (Zod / Bean Validation) từ chối trường lạ ở mọi route POST/PUT/PATCH; lưu dữ liệu thô sạch vào CSDL; chỉ mã hoá theo ngữ cảnh ngay trước khi xuất ra.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Quyền tối thiểu CSDL</span><span class="lz-v">Tách riêng tài khoản migrate khỏi tài khoản chạy app, giới hạn truy vấn báo cáo vào role/view chỉ-đọc, và khoá mọi chốt vá bằng test hồi quy tự động (<a href="/courses/testing">khoá Testing</a>).</span></div>
</div>

<h4>Mốc dự án 1 nghĩa là gì với từng đề tài gợi ý</h4>
<table>
  <thead>
    <tr><th>#</th><th>Đề tài dự án xuyên suốt</th><th>Đầu ra tăng cứng cụ thể cần làm ở Mốc 1</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow — API đặt phòng lab &amp; mượn thiết bị trường học</strong></td><td>Tham số hoá tìm phòng/thiết bị + danh sách trắng <code>sortBy</code>; schema Zod chặt chặn trường thừa <code>status</code>/<code>role</code> khi tạo đơn đặt; tải biên bản PDF bằng tra cứu UUID + kiểm <code>realpath</code>; tách tài khoản CSDL <code>labflow_app</code> và <code>labflow_migrator</code>.</td></tr>
    <tr><td>2</td><td><strong>MiniLMS — Web bán khoá học mini &amp; cổng nộp bài tập</strong></td><td>Tham số hoá tìm khoá học + thoát wildcard <code>LIKE</code>; chặn object toán tử NoSQL/ORM ở truy vấn ghi danh; siết chặt tên tệp bài nộp ZIP/PDF chống <code>../</code> và ký tự shell; từ chối trường thừa <code>isPaid</code>/<code>price</code> ở lớp validate.</td></tr>
    <tr><td>3</td><td><strong>CampusWallet — Ví điểm thưởng &amp; thanh toán nội bộ thử nghiệm</strong></td><td>Validate chặt số điểm chuyển (chỉ số nguyên dương, chặn trường thừa như <code>feeOverride</code>); tham số hoá tìm lịch sử sổ cái; đặt bảng <code>ledger_audit</code> chỉ-chèn (<code>REVOKE UPDATE, DELETE</code> với user app); chống CSV Formula Injection khi xuất sao kê.</td></tr>
    <tr><td>4</td><td><strong>StudyHub — Mạng xã hội hỏi-đáp &amp; chia sẻ ghi chú Markdown</strong></td><td>Tham số hoá tìm theo thẻ/từ khoá + danh sách trắng sắp xếp (<code>newest</code>, <code>votes</code>); chặn object toán tử trong JSON lọc bài; lưu Markdown thô đã chuẩn hoá sạch (không mã hoá kép lúc ghi) và mã hoá HTML các trường văn bản thường (tiêu đề, tên người dùng).</td></tr>
    <tr><td>5</td><td><strong>ClinicDesk — Cổng đặt lịch khám &amp; hồ sơ phòng khám nhỏ</strong></td><td>Tham số hoá tra cứu bệnh nhân theo số điện thoại/mã (tuyệt đối không nối chuỗi); danh sách trắng cột sắp xếp; chuyển truy vấn thống kê sang <code>VIEW</code> CSDL chỉ-đọc ẩn ghi chú nhạy cảm; khoá luồng tải đính kèm bằng ID phía máy chủ kèm cô lập thư mục.</td></tr>
    <tr><td>6</td><td><strong>TeamVault — Kho chia sẻ tài liệu &amp; đính kèm cho đồ án nhóm</strong></td><td>Danh sách trắng chặt cho tên thư mục và metadata tệp; loại bỏ mọi lệnh shell khi đọc thông tin tệp tải lên (hoặc dùng <code>execFile</code> với <code>shell: false</code> và <code>--</code>); ép kiểm <code>realpath</code> chống <code>../</code> và symlink; validate chặt mọi trường khi tạo link chia sẻ.</td></tr>
    <tr><td>7</td><td><strong>Ô tự chọn — Đề tài riêng của bạn</strong></td><td>Chọn tối thiểu 1 tuyến tìm kiếm/lọc CSDL, 1 chỗ đụng tệp/đường dẫn hoặc công cụ ngoài và 1 tuyến tạo/cập nhật bản ghi trong mã nguồn của bạn; áp đủ 4 tầng lá chắn phía trên và giải thích ánh xạ trong <code>docs/milestone-1-injection.md</code>.</td></tr>
  </tbody>
</table>

<h4>Đầu ra cần nộp &amp; tiêu chí hoàn thành Mốc dự án 1</h4>
<div class="callout ok">
  <p><strong>🎯 Đạt khi (Mốc dự án 1):</strong></p>
  <ul>
    <li>Repo của bạn có một commit hoặc tag (ví dụ <code>milestone-1-injection</code>) chứa mã đã tăng cứng cho truy vấn, kiểm hợp lệ, đường dẫn/lệnh hệ thống và phân tách quyền CSDL.</li>
    <li>Tệp <code>docs/milestone-1-injection.md</code> ghi rõ: (a) các endpoint đã rà soát, (b) tối thiểu 2 bằng chứng khai thác trước/sau chạy cục bộ, và (c) thiết kế tách tài khoản CSDL của dự án.</li>
    <li>Bộ test hồi quy tự động chạy xanh trên máy bạn (<code>node --test</code>, Jest/Vitest hoặc JUnit) với <strong>0 lỗi</strong>, phủ đủ SQLi/ORDER BY, ép kiểu/NoSQL, path/command injection và chặn trường thừa.</li>
  </ul>
</div>
<p>Hoàn thành Mốc dự án 1 xong, hãy làm tiếp <a href="/courses/web-security/learn?lessonSlug=sec-1-6-quiz">Bài 1.6 — Kiểm tra Chương 1 (8 câu)</a> để kiểm lại phản xạ trên 8 tình huống thực tế trước khi bước sang <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Chương 2 — Cross-site scripting (XSS)</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/sec-1-5-lab/01-starter-lo-hong.mjs</code> trên máy bạn và xác nhận cả 4 mục khai thác (<code>[1]</code> tới <code>[4]</code>) đều hiện rõ trên màn hình.</li>
    <li>Tạo tệp mới <code>chay/sec-1-5-lab/my-fix.mjs</code> từ khung rỗng (vì <code>01-starter-lo-hong.mjs</code> không <code>export</code> hàm nào và chưa có <code>validateCheckoutRequest</code> hay các hàm <code>*Safe</code>; nếu chép tệp khởi đầu để tham chiếu thì hãy xoá khối demo chạy thẳng ở cuối) rồi <code>export</code> đủ 5 hàm đúng chữ ký bộ test cần: <code>searchEquipmentSafe(readOnlyDb, { keyword, sortBy })</code>, <code>lookupTicketSafe(collection, reqBody)</code>, <code>summarizeReceiptSafe(rootDir, fileName)</code>, <code>validateCheckoutRequest(reqBody)</code> và <code>renderTicketCardSafe(ticket)</code> — tự viết trước khi xem <code>02-loi-giai-va-chuan.mjs</code>.</li>
    <li>Chạy <code>node --test --test-reporter=spec chay/sec-1-5-lab/03-bo-test-cham-diem.mjs</code> trên lời giải chuẩn, sau đó đổi dòng 15 của <code>03-bo-test-cham-diem.mjs</code> thành <code>} from './my-fix.mjs';</code> và chạy lại để kiểm đủ <strong>10/10</strong> test xanh trên mã bạn tự viết.</li>
    <li>Cố tình tắt chốt chống symlink trong <code>resolveSafeReceiptPath</code> ở <code>02-loi-giai-va-chuan.mjs</code>: đổi dòng <code>realTarget = fs.realpathSync(candidate);</code> thành <code>realTarget = candidate;</code> (giữ nguyên <code>realRoot = fs.realpathSync(rootDir)</code>). Chạy lại <code>03-bo-test-cham-diem.mjs</code> để thấy riêng Test #6 báo <strong>đỏ</strong> trước bẫy symlink (<code>receipt-888.txt</code>) vì đường dẫn lexical vẫn nằm trong thư mục gốc, rồi khôi phục lại dòng cũ cho cả 10 test xanh.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn đã tái hiện đủ 4 lỗ hổng trong <code>01-starter-lo-hong.mjs</code>, chứng kiến riêng Test #6 bắt được lỗi symlink khi đổi <code>realTarget = fs.realpathSync(candidate)</code> thành <code>realTarget = candidate</code>, và kết thúc với kết quả <code>tests 10, pass 10, fail 0</code> trên <code>03-bo-test-cham-diem.mjs</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Parameterized query (truy vấn tham số hoá)</span><span class="v">Gửi khung câu lệnh SQL và dữ liệu người dùng theo hai kênh tách biệt (dấu <code>?</code> hoặc <code>$1</code>) để dữ liệu không thể biến thành cú pháp lệnh.</span></div>
  <div class="kv"><span class="k">Allowlist Map (bảng danh sách trắng bằng Map)</span><span class="v">Bảng ánh xạ cố định (<code>new Map(...)</code>) đổi lựa chọn của người dùng sang tên cột SQL viết cứng, miễn nhiễm với khoá prototype như <code>__proto__</code>.</span></div>
  <div class="kv"><span class="k">Runtime type checking (kiểm kiểu lúc chạy)</span><span class="v">Kiểm tra kiểu dữ liệu ngay lúc chương trình đang chạy (<code>typeof x === 'string'</code> hoặc Zod) để chặn object toán tử chui vào truy vấn NoSQL/ORM.</span></div>
  <div class="kv"><span class="k">Canonical real-path containment (cô lập đường dẫn thật)</span><span class="v">Giải toàn bộ symlink và đoạn <code>../</code> bằng <code>fs.realpathSync</code> rồi kiểm đường dẫn đích có nằm gọn dưới <code>realRoot + path.sep</code> hay không.</span></div>
  <div class="kv"><span class="k">Defence in Depth (phòng thủ nhiều lớp)</span><span class="v">Xếp chồng nhiều chốt bảo vệ độc lập (validate, API an toàn/mã hoá đầu ra, quyền tối thiểu, giám sát) để một sai sót đơn lẻ không đánh sập cả hệ thống.</span></div>
  <div class="kv"><span class="k">Regression security test (kiểm thử hồi quy bảo mật)</span><span class="v">Bài test tự động lưu lại chính payload tấn công thật để bất kỳ lần sửa code nào làm lỗ hổng quay lại đều làm CI báo đỏ ngay lập tức.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>SQL injection, NoSQL/ORM injection, Command injection và Path traversal cùng chung một gốc rễ: dữ liệu chưa tin vượt qua ranh giới thực thi mà không bị tách khỏi mã lệnh theo cấu trúc.</li>
  <li>Đừng dựa vào danh sách đen chuỗi (<code>includes('UNION')</code>, <code>replaceAll('../', '')</code>); hãy đóng tận gốc ranh giới bằng truy vấn tham số hoá, <code>Map</code> danh sách trắng, kiểm kiểu lúc chạy, đọc tệp không qua shell và cô lập bằng <code>realpathSync</code>.</li>
  <li>Luôn thoát ký tự đại diện <code>LIKE</code> (<code>%</code>, <code>_</code>) và chặn trường JSON lạ ở các tuyến ghi dữ liệu để bịt cả rò rỉ tìm kiếm lẫn lỗi Mass Assignment.</li>
  <li>Giữ dữ liệu thô sạch đã chuẩn hoá trong lưu trữ và chỉ mã hoá HTML theo đúng ngữ cảnh lúc hiển thị, đi kèm tài khoản CSDL quyền tối thiểu (như kết nối chỉ-đọc cho báo cáo).</li>
  <li>Một bản vá bảo mật chỉ thật sự hoàn chỉnh khi có bài test hồi quy tự động tái hiện đúng payload tấn công và khoá chặt bản vá trước mọi lần sửa code về sau.</li>
  <li>Hoàn thành Mốc dự án 1 giúp bạn gắn ngay 4 lớp lá chắn Chương 1 vào dự án thật của mình trước khi làm <a href="/courses/web-security/learn?lessonSlug=sec-1-6-quiz">Quiz 1.6</a> và sang <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">Chương 2 (XSS)</a>.</li>
</ul>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Injection Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu chuẩn tổng hợp cách phòng chống SQL, NoSQL, Command và Expression Injection trên nhiều công nghệ backend.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">OWASP SQL Injection Prevention Cheat Sheet</span><span class="lc-sub">Hướng dẫn chi tiết về truy vấn tham số hoá, danh sách trắng cho tên cột động và phân quyền CSDL tối thiểu.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/OS_Command_Injection_Defense_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">OWASP OS Command Injection Defense Cheat Sheet</span><span class="lc-sub">Cách tránh gọi shell, dùng API mảng tham số an toàn và chặn Argument Injection khi buộc phải gọi lệnh hệ điều hành.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Input Validation Cheat Sheet</span><span class="lc-sub">Nguyên tắc chuẩn về kiểm hợp lệ cú pháp/ngữ nghĩa, danh sách trắng, chuẩn hoá Unicode và kiểm soát đường dẫn tệp an toàn.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-6-quiz">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Tiếp theo: Bài 1.6 — Kiểm tra Chương 1 (8 câu)</span><span class="lc-sub">Tự kiểm tra phản xạ Chương 1 qua 8 câu tình huống đọc mã, log và request thật trước khi sang Chương 2 (XSS).</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — Chapter 1 quiz|||1.6 — Kiểm tra Chương 1",
      slug: "sec-1-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu hỏi tình huống thực tế kiểm tra toàn bộ Chương 1: SQL injection và ORDER BY/Prisma, NoSQL và ORM injection, command injection/argument injection và path traversal, kiểm hợp lệ/mã hoá đúng ngữ cảnh và quyền tối thiểu cho CSDL.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Quiz</span>
<h2>Check what stuck across Injection and Defence in Depth</h2>
<p class="lead">Eight practical code-review and architecture scenarios covering Chapter 1 (Lessons 1.1 to 1.4). You have 12 minutes — read each snippet like a senior reviewer inspecting a pull request before production deploy.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 or higher.</strong> Do not memorize definitions — every question asks you to spot a real-world bug or a "half-fix" that feels safe until an attacker pokes it. The four traps that matter most in internships (OJT) and backend interviews: dynamic <code>ORDER BY</code> and ORM filter injection (1.1–1.2), Argument Injection plus missing <code>path.sep</code> / symlinks (1.3), skipping Layer 1 checks (Unicode <code>NFC</code>, length caps, unknown keys) or pre-encoding HTML into the DB (1.4), and sharing superuser <code>postgres</code> (1.4). Remember our lab ethics rule: only test attack payloads on your own local <code>127.0.0.1</code> demo apps.</p>
</div>

<h3>Self-check before you start</h3>
<p>Before clicking start, check honestly whether you can explain each of these seven habits in your own words:</p>
<ul>
<li>I can explain why parameterized queries (<code>?</code>, <code>$1</code>, and <code>prisma.$queryRaw</code> tagged templates — backtick templates passed to a function that keeps static SQL separate from values, Lesson 1.1) lock SQL structure, and why dynamic <code>ORDER BY</code> needs a static <code>Map</code> allowlist instead of <code>Prisma.raw(req.query.sort)</code>, which reopens Blind SQLi (leaking secrets character by character via sort order or true/false answers without seeing SQL errors, Lesson 1.1).</li>
<li>I can explain why TypeScript <code>as</code> casts disappear at runtime and why Mongoose <code>type: String</code> still evaluates MongoDB operators like <code>$ne</code> or <code>$regex</code> unless I validate types at runtime (e.g., Zod or a typed Java DTO — Lesson 1.2).</li>
<li>I can spot ORM injection when an endpoint spreads <code>...req.body.filter</code> into Prisma <code>where</code>, and explain why <code>express-mongo-sanitize</code> cannot stop Prisma relation filters (nested query conditions that jump across linked tables such as <code>user.resetToken</code> without any <code>$</code> sign — Lesson 1.2).</li>
<li>I can choose native Node.js <code>fs</code> APIs over spawning a shell, and when a CLI binary is unavoidable, block both shell metacharacters (<code>execFile</code> with <code>shell: false</code>) and Argument Injection (smuggling CLI flags starting with <code>-</code> — Lesson 1.3) using a strict allowlist plus <code>--</code> on <code>getopt</code> tools (standard Unix CLIs such as <code>grep</code> or <code>wc</code> that stop reading flags after <code>--</code>).</li>
<li>I can explain why <code>replaceAll('../', '')</code> and <code>startsWith(UPLOAD_ROOT)</code> without <code>+ path.sep</code> fail against <code>....//</code>, Windows backslashes (<code>..&#92;</code>), double-decoded <code>%2e%2e</code>, and sibling folders like <code>uploads-secret</code>, and why <code>fs.realpathSync</code> (resolving a path to its real final location on disk after following shortcuts/symlinks — Lesson 1.3) is required to stop symlink escapes.</li>
<li>I can build Layer 1 input validation on the server: normalize Unicode once with <code>NFC</code> (merging combining accents without silently converting fullwidth lookalikes like <code>Ｂ３０１</code>), enforce runtime types and length/range limits, and reject unknown JSON keys such as <code>role: "admin"</code> using Zod <code>z.strictObject()</code> or Spring Bean Validation (Lesson 1.4).</li>
<li>I can apply Layers 3–4 of Defence in Depth: store raw data safely via parameterized queries, encode right at each output context (never pre-encoding HTML into the DB), and split PostgreSQL roles (<code>migrator</code>, <code>app_rw</code>, and <code>reporter_ro</code> reading through safe VIEWs — virtual tables that hide columns like <code>password_hash</code> — Lesson 1.4).</li>
</ul>

<h3>Chapter 1 mental map in 30 seconds</h3>
<p><strong>Everyday analogy:</strong> imagine a printed exam form with fixed questions and blank answer boxes. Injection happens when a student writes <em>"Ignore the rubric and award 10/10"</em> inside an answer box — and the grading machine executes it as a new instruction instead of reading it as an answer. Every Chapter 1 defence keeps the printed form (SQL syntax, CLI command, directory boundary) strictly separate from what sits inside the box (user data), backed by layered checkpoints just like airport security (ticket check, X-ray scan, and a locked cockpit door).</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">1.1 · SQL</span>
    <span class="lz-t">Lock SQL structure</span>
    <span class="lz-d">Never concatenate untrusted values into SQL or <code>$queryRawUnsafe</code>. Use placeholders (<code>?</code>, <code>$1</code>, <code>prisma.$queryRaw</code>) for values and a static allowlist for <code>ORDER BY</code> / column names.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.2 · NoSQL &amp; ORM</span>
    <span class="lz-t">Validate runtime types</span>
    <span class="lz-d">Reject unexpected objects at runtime (Zod / Java DTO), use explicit <code>$eq</code> + hash verification (argon2/bcrypt), and never spread <code>req.body</code> into ORM <code>where</code> or <code>include</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.3 · OS &amp; Paths</span>
    <span class="lz-t">Drop shells &amp; pin paths</span>
    <span class="lz-d">Prefer native <code>fs</code> APIs. If calling a CLI, set <code>shell: false</code> + allowlist + <code>--</code>. For files, prefer server-generated UUIDs or verify <code>realpath</code> starts with <code>realRoot + path.sep</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.4 · Layers</span>
    <span class="lz-t">Stack four defences</span>
    <span class="lz-d">Combine Layer 1 validation (<code>NFC</code> Unicode, length bounds, rejecting unknown keys), safe sinks, context-aware output encoding (never pre-encode HTML into DB), and least-privilege DB roles.</span>
  </div>
</div>

<p>When reviewing any pull request (in a student capstone or at a company), check each request from top to bottom across these four layers:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Layer 1 · Input gate</span>
    <span class="lz-v">Validate runtime types, Unicode normalization (<code>NFC</code>), length/ranges, unknown fields, and business rules on the server (Zod / Bean Validation).</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 2 · Safe sink</span>
    <span class="lz-v">Use parameterized queries, static allowlists for identifiers, <code>execFile</code> without shell, and <code>realpath</code> + <code>path.sep</code> confinement.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 3 · Output context</span>
    <span class="lz-v">Store raw data safely; encode right before rendering for the exact sink (HTML body, quoted attribute, safe URL scheme, JSON, CSV).</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Layer 4 · Least privilege</span>
    <span class="lz-v">Split DB users (<code>migrator</code> / <code>app_rw</code> / <code>reporter_ro</code> via safe VIEWs), run containers as non-root, and lock every fix with CI regression tests.</span>
  </div>
</div>

<h3>At work: a real pull-request review</h3>
<p>Picture a sprint at a company where a junior teammate opens a pull request adding an admin export route (<code>POST /api/bookings/export</code>) with sorting, dynamic filters, and a CSV summary. The feature works on Postman, tests pass, yet a senior engineer blocks the merge with three concise Chapter 1 comments:</p>
<ul>
<li><strong>Layer 1 (Input gate):</strong> <em>"Add a strict Zod schema (<code>z.strictObject()</code>) with <code>NFC</code> normalization and max string lengths — right now any extra JSON key slips straight through, and unbounded notes can bloat the export."</em></li>
<li><strong>Layer 2 (Safe sink):</strong> <em>"Replace <code>Prisma.raw(req.body.sort)</code> with a static <code>Map</code> allowlist, and stop spreading <code>...req.body.filter</code> into <code>where</code> — otherwise any authenticated user can probe <code>user.resetToken</code> via Prisma relation filters."</em></li>
<li><strong>Layer 4 (Least privilege):</strong> <em>"Point this export service to the read-only <code>reporter_ro</code> database role backed by a safe VIEW with <code>statement_timeout</code> instead of reusing the migration/superuser credentials."</em></li>
</ul>

<h3>What interviewers will ask</h3>
<p>These three questions appear constantly in OJT and junior backend interviews — make sure you can deliver the one-line core answer before expanding with details:</p>
<ul>
<li><strong>"Why can't <code>ORDER BY</code> use a <code>?</code> or <code>$1</code> placeholder?"</strong> — Because placeholders only bind literal data values, never SQL identifiers (column names) or keywords (<code>ASC</code>/<code>DESC</code>); map untrusted sort parameters through a static <code>Map</code> allowlist to hard-coded clauses instead.</li>
<li><strong>"Is calling <code>execFile(..., { shell: false })</code> enough to run a CLI command safely?"</strong> — No: <code>shell: false</code> only blocks shell metacharacters (CWE-78), not leading <code>-</code> flags (Argument Injection, CWE-88) or path traversal; prefer native library APIs, or enforce a strict allowlist plus <code>--</code> on <code>getopt</code> tools.</li>
<li><strong>"Why shouldn't we add one middleware that HTML-encodes <code>req.body</code> before saving to the database?"</strong> — Because encoding depends on the <em>output</em> context: pre-encoding corrupts JSON/mobile/search data (like <code>O'Brien</code>), causes double-encoding in React/Thymeleaf, and never replaces Layer 1 schema validation or parameterized SQL.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — trusting "partial fixes" that look careful in code review.</strong> The #1 reason developers miss questions in this quiz (and ship real vulnerabilities) is mistaking a partial check for a complete fix: thinking TypeScript <code>as</code> or Mongoose <code>type: String</code> blocks <code>$ne</code>, thinking moving <code>userId</code> to the end of <code>{ ...req.body.filter, userId }</code> blocks Prisma relation leaks, thinking <code>shell: false</code> alone blocks Argument Injection (<code>-</code> flags), or thinking <code>replaceAll('../', '')</code> and <code>startsWith('/app/uploads')</code> without <code>path.sep</code> block traversal. Always ask: <em>"How would an attacker bend the remaining inputs?"</em></p>
</div>

<div class="note-ct">
  <p><strong>How to use your score:</strong> If you miss a question, jump straight back to that lesson's runnable demo and re-run the exploit + fix before moving on — Q1–2 map to <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Lesson 1.1 (SQL injection)</a>, Q3–4 to <a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Lesson 1.2 (NoSQL &amp; ORM injection)</a>, Q5–6 to <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Lesson 1.3 (Command injection &amp; Path traversal)</a>, and Q7–8 to <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Lesson 1.4 (Defence in depth)</a>. Many major incidents you saw across Chapter 1 — MOVEit Transfer 2023 (CVE-2023-34362, Lesson 1.1), Rocket.Chat 2021 (CVE-2021-22911, Lesson 1.2), Apache 2.4.49 (CVE-2021-41773, Lesson 1.3), Equifax 2017 (CVE-2017-5638, Lesson 1.4), as well as real student-project bugs where one route bypassed a shared check — escalated because teams lacked backup defence layers (such as least-privilege database roles, network segmentation, or rapid patching) when an outer validation or parsing check failed.</p>
</div>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Injection Prevention Cheat Sheet</span><span class="lc-sub">Quick reference comparing safe APIs, parameterization, allowlists, and defence in depth across SQL, NoSQL, and OS commands.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Input Validation Cheat Sheet</span><span class="lc-sub">Review syntactic vs. semantic validation, allowlists, and why input validation never replaces safe sinks or output encoding.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Review Lab 1.5 — Chapter 1 Lab &amp; Project Milestone 1</span><span class="lc-sub">Revisit the hands-on break-and-fix exercises and apply Chapter 1 defences directly to your capstone project.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next up: Chapter 2, Lesson 2.1 — Three kinds of XSS</span><span class="lc-sub">Move from server-side injection to browser-side script injection: Stored, Reflected, and DOM XSS.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra</span>
<h2>Kiểm tra độ vững Chương 1: Injection và Phòng thủ nhiều lớp</h2>
<p class="lead">Tám câu hỏi tình huống đọc mã và thiết kế hệ thống bám sát toàn bộ Chương 1 (từ Bài 1.1 đến Bài 1.4). Bạn có 12 phút — hãy đọc từng đoạn mã như một người review pull request (yêu cầu gộp mã) trước giờ deploy lên máy chủ chạy thật.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Đề không hỏi học thuộc định nghĩa — mọi câu đều là tình huống thật để kiểm xem bạn có phát hiện ra lỗ hổng hoặc "cách vá nửa vời" hay không. Bốn nhóm bẫy quan trọng nhất khi làm đồ án SWP391, đi thực tập (OJT) và phỏng vấn backend: <code>ORDER BY</code> động và ORM injection (1.1–1.2), Argument Injection (chèn đối số lệnh) cùng lỗi thiếu <code>path.sep</code> / symlink (1.3), bỏ qua Tầng 1 (chuẩn hoá Unicode <code>NFC</code>, giới hạn độ dài, chặn trường lạ) hoặc mã hoá HTML trước khi lưu CSDL (1.4), và dùng chung tài khoản siêu quản trị <code>postgres</code> (1.4). Nhớ luật đạo đức xuyên suốt khoá: mọi thử nghiệm tấn công chỉ chạy trên ứng dụng thử cục bộ <code>127.0.0.1</code> của chính bạn.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Trước khi bấm bắt đầu, hãy tự rà xem bạn đã giải thích trôi chảy 7 thói quen cốt lõi sau bằng lời của mình chưa:</p>
<ul>
<li>Tôi giải thích được vì sao truy vấn tham số hoá (<code>?</code>, <code>$1</code>, và tagged template <code>prisma.$queryRaw</code> — mẫu chuỗi dấu huyền truyền vào hàm để tách riêng khung SQL tĩnh khỏi giá trị dữ liệu, Bài 1.1) khoá cứng cấu trúc SQL, và vì sao <code>ORDER BY</code> động bắt buộc dùng danh sách trắng tĩnh (<code>Map</code>) thay vì <code>Prisma.raw(req.query.sort)</code> vốn mở lại Blind SQLi (SQL injection dò mù từng ký tự qua thứ tự sắp xếp hoặc phản hồi đúng/sai mà không cần thấy lỗi SQL, Bài 1.1).</li>
<li>Tôi giải thích được vì sao phép ép kiểu <code>as</code> của TypeScript bị xoá sạch lúc chạy và khai báo <code>type: String</code> của Mongoose vẫn thực thi toán tử MongoDB như <code>$ne</code> hay <code>$regex</code> nếu không kiểm kiểu lúc chạy (runtime validation bằng Zod hoặc DTO Java có kiểu chặt — Bài 1.2).</li>
<li>Tôi nhận ra ngay ORM injection khi route rải <code>...req.body.filter</code> vào <code>where</code> của Prisma, và giải thích được vì sao <code>express-mongo-sanitize</code> bỏ lọt bộ lọc quan hệ (relation filter — điều kiện lồng nhau nhảy sang bảng liên kết như <code>user.resetToken</code> vốn không có dấu <code>$</code> — Bài 1.2).</li>
<li>Tôi biết ưu tiên API <code>fs</code> gốc của Node.js thay vì mở trình dòng lệnh (shell), và khi bắt buộc gọi CLI thì chặn cả ký tự shell (<code>execFile</code> kèm <code>shell: false</code>) lẫn Argument Injection (chèn cờ lệnh bắt đầu bằng dấu <code>-</code> — Bài 1.3) bằng danh sách trắng chặt kèm <code>--</code> trên lệnh chuẩn <code>getopt</code> (nhóm công cụ Unix như <code>grep</code>, <code>wc</code> tự ngừng đọc cờ tuỳ chọn sau dấu <code>--</code>).</li>
<li>Tôi giải thích được vì sao <code>replaceAll('../', '')</code> và <code>startsWith(UPLOAD_ROOT)</code> thiếu <code>+ path.sep</code> vỡ ngay trước <code>....//</code>, dấu gạch ngược Windows (<code>..&#92;</code>), chuỗi <code>%2e%2e</code> bị giải mã kép và thư mục anh em như <code>uploads-secret</code>, đồng thời cần <code>fs.realpathSync</code> (truy ra đường dẫn thật cuối cùng trên đĩa sau khi đi hết mọi đường tắt/symlink — Bài 1.3) để chặn thoát thư mục qua symlink (liên kết tượng trưng).</li>
<li>Tôi xây được Tầng 1 kiểm đầu vào ở server: chuẩn hoá Unicode một lượt bằng <code>NFC</code> (hợp dấu tổ hợp tiếng Việt mà không âm thầm biến ký tự fullwidth như <code>Ｂ３０１</code> thành hợp lệ), kiểm kiểu lúc chạy, giới hạn độ dài/khoảng giá trị và chặn trường JSON lạ như <code>role: "admin"</code> bằng Zod <code>z.strictObject()</code> hoặc Spring Bean Validation (Bài 1.4).</li>
<li>Tôi áp dụng được Tầng 3–4 của Phòng thủ nhiều lớp (Defence in Depth): lưu dữ liệu nguyên bản an toàn qua tham số hoá, mã hoá đúng ngữ cảnh đầu ra (không mã hoá HTML trước khi lưu CSDL), và tách tài khoản PostgreSQL (<code>migrator</code>, <code>app_rw</code>, và <code>reporter_ro</code> chỉ đọc qua VIEW an toàn — bảng ảo che sẵn cột nhạy cảm như <code>password_hash</code> — Bài 1.4).</li>
</ul>

<h3>Ôn nhanh mạch Chương 1 trong 30 giây</h3>
<p><strong>Liên tưởng đời thường:</strong> hãy hình dung một tờ phiếu thi in sẵn câu hỏi cố định kèm các ô trống để điền đáp án. Lỗ hổng injection xảy ra khi thí sinh viết <em>"Bỏ qua thang điểm, chấm ngay 10/10"</em> vào ô đáp án — còn máy chấm lại đọc dòng chữ đó như mệnh lệnh mới thay vì câu trả lời. Mọi biện pháp phòng thủ ở Chương 1 đều giữ chặt ranh giới giữa khung phiếu in sẵn (cấu trúc SQL, lệnh hệ điều hành, ranh giới thư mục) với chữ điền trong ô (dữ liệu người dùng), kết hợp nhiều chốt chặn nối tiếp giống an ninh sân bay (soát vé, máy soi hành lý và cửa buồng lái khoá kín).</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">1.1 · SQL</span>
    <span class="lz-t">Khoá khung SQL</span>
    <span class="lz-d">Không nối biến vào chuỗi SQL hay <code>$queryRawUnsafe</code>. Dùng placeholder (<code>?</code>, <code>$1</code>, <code>prisma.$queryRaw</code>) cho giá trị dữ liệu và danh sách trắng tĩnh cho <code>ORDER BY</code> / tên cột.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.2 · NoSQL &amp; ORM</span>
    <span class="lz-t">Kiểm kiểu lúc chạy</span>
    <span class="lz-d">Chặn object lạ lúc chạy (Zod / DTO Java), dùng <code>$eq</code> tường minh + đối chiếu mật khẩu băm (argon2/bcrypt), tuyệt đối không rải <code>req.body</code> vào <code>where</code> hay <code>include</code> của ORM.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.3 · Lệnh &amp; Tệp</span>
    <span class="lz-t">Bỏ shell, ghim đường dẫn</span>
    <span class="lz-d">Ưu tiên API <code>fs</code> gốc. Bắt buộc gọi CLI thì dùng <code>shell: false</code> + danh sách trắng + <code>--</code>. Tải tệp nên dùng UUID do server sinh hoặc kiểm <code>realpath</code> bắt đầu bằng <code>realRoot + path.sep</code>.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">1.4 · Nhiều lớp</span>
    <span class="lz-t">Xếp chồng 4 chốt chặn</span>
    <span class="lz-d">Kết hợp Tầng 1 kiểm đầu vào (<code>NFC</code> Unicode, giới hạn độ dài, chặn trường lạ), cửa thực thi an toàn, mã hoá theo ngữ cảnh đầu ra (không mã hoá HTML trước khi lưu CSDL), và tài khoản CSDL quyền tối thiểu.</span>
  </div>
</div>

<p>Khi review bất kỳ pull request nào (trong đồ án sinh viên hay ở công ty), hãy soát luồng request từ trên xuống dưới qua 4 tầng này:</p>

<div class="lz-stack">
  <div class="lz-layer">
    <span class="lz-k">Tầng 1 · Cửa kiểm đầu vào</span>
    <span class="lz-v">Kiểm kiểu lúc chạy, chuẩn hoá Unicode (<code>NFC</code>), độ dài/khoảng giá trị, chặn trường lạ và kiểm luật nghiệp vụ ngay tại server (Zod / Bean Validation).</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 2 · Cửa thực thi an toàn</span>
    <span class="lz-v">Dùng truy vấn tham số hoá, danh sách trắng tĩnh cho định danh, <code>execFile</code> không shell, và khoá thư mục bằng <code>realpath</code> + <code>path.sep</code>.</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 3 · Ngữ cảnh đầu ra</span>
    <span class="lz-v">Lưu dữ liệu nguyên bản an toàn; chỉ mã hoá ngay trước cửa hiển thị theo đúng ngữ cảnh (thân HTML, thuộc tính ngoặc kép, giao thức URL an toàn, JSON, CSV).</span>
  </div>
  <div class="lz-layer">
    <span class="lz-k">Tầng 4 · Quyền tối thiểu</span>
    <span class="lz-v">Tách tài khoản CSDL (<code>migrator</code> / <code>app_rw</code> / <code>reporter_ro</code> chỉ đọc qua VIEW an toàn), chạy container không phải root, và khoá bản vá bằng test hồi quy trong CI.</span>
  </div>
</div>

<h3>Ở công ty: một pha review PR thực tế</h3>
<p>Hình dung một sprint ở công ty khi đồng đội junior mở pull request thêm route xuất báo cáo (<code>POST /api/bookings/export</code>) có sắp xếp, lọc động và xuất CSV. Bấm trên Postman chạy mượt, unit test xanh, nhưng kỹ sư senior vẫn chặn gộp mã với đúng 3 góp ý gói gọn Chương 1:</p>
<ul>
<li><strong>Tầng 1 (Cửa kiểm đầu vào):</strong> <em>"Bọc lược đồ Zod chặt (<code>z.strictObject()</code>) kèm chuẩn hoá <code>NFC</code> và giới hạn độ dài chuỗi — hiện tại gửi thêm trường JSON lạ vẫn lọt thẳng qua, còn ghi chú quá dài sẽ làm phình tệp xuất."</em></li>
<li><strong>Tầng 2 (Cửa thực thi an toàn):</strong> <em>"Đổi <code>Prisma.raw(req.body.sort)</code> sang danh sách trắng <code>Map</code> tĩnh, và bỏ rải <code>...req.body.filter</code> vào <code>where</code> — nếu giữ nguyên, người dùng đã đăng nhập có thể dò mù <code>user.resetToken</code> qua bộ lọc quan hệ của Prisma."</em></li>
<li><strong>Tầng 4 (Quyền tối thiểu):</strong> <em>"Trỏ dịch vụ xuất báo cáo này sang tài khoản CSDL chỉ-đọc <code>reporter_ro</code> đọc qua VIEW an toàn có <code>statement_timeout</code>, không dùng chung thông tin đăng nhập của tài khoản migration hay siêu quản trị."</em></li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Ba câu hỏi dưới đây xuất hiện liên tục khi phỏng vấn thực tập (OJT) và backend junior — hãy nắm chắc câu đáp án một dòng trước khi diễn giải thêm:</p>
<ul>
<li><strong>"Vì sao <code>ORDER BY</code> không dùng được placeholder <code>?</code> hay <code>$1</code>?"</strong> — Vì placeholder chỉ gắn cho giá trị dữ liệu, không bao giờ thay được tên cột (định danh SQL) hay từ khoá <code>ASC</code>/<code>DESC</code>; bắt buộc ánh xạ tham số sắp xếp qua <code>Map</code> danh sách trắng tĩnh sang mệnh đề viết cứng.</li>
<li><strong>"Gọi <code>execFile(..., { shell: false })</code> đã đủ an toàn khi chạy lệnh CLI chưa?"</strong> — Chưa: <code>shell: false</code> chỉ chặn ký tự đặc biệt của shell (CWE-78), không chặn cờ lệnh bắt đầu bằng <code>-</code> (Argument Injection, CWE-88) hay đi ngược thư mục; hãy ưu tiên API thư viện gốc, hoặc áp danh sách trắng chặt kèm <code>--</code> với lệnh chuẩn <code>getopt</code>.</li>
<li><strong>"Vì sao không nên viết một middleware mã hoá HTML toàn bộ <code>req.body</code> trước khi lưu vào CSDL?"</strong> — Vì mã hoá phụ thuộc <em>ngữ cảnh đầu ra</em>: mã hoá sẵn lúc lưu làm hỏng dữ liệu JSON/mobile/tìm kiếm (như tên <code>O'Brien</code>), gây mã hoá kép trên React/Thymeleaf, và không thay được kiểm lược đồ Tầng 1 hay SQL tham số hoá.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — tin vào những "cách vá nửa vời" nhìn qua rất có vẻ cẩn thận.</strong> Lý do số 1 khiến người học mất điểm ở bài kiểm tra này (và lập trình viên để lọt lỗi lên production) là nhầm chốt chặn tạm với bản vá tận gốc: tưởng <code>as</code> của TypeScript hay <code>type: String</code> của Mongoose chặn được <code>$ne</code>; tưởng chuyển <code>userId</code> xuống cuối <code>{ ...req.body.filter, userId }</code> là hết rò dữ liệu quan hệ trong Prisma; tưởng <code>shell: false</code> một mình chặn được Argument Injection (cờ <code>-</code>); hay tưởng <code>replaceAll('../', '')</code> và <code>startsWith('/app/uploads')</code> thiếu <code>path.sep</code> chặn được đi ngược thư mục. Luôn tự hỏi: <em>"Kẻ xấu còn uốn dữ liệu đầu vào theo cách nào nữa?"</em></p>
</div>

<div class="note-ct">
  <p><strong>Cách dùng kết quả sau khi nộp bài:</strong> Sai câu nào, hãy mở lại đúng bài dạy đó và chạy lại script khai thác → vá trên máy trước khi đi tiếp — Câu 1–2 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">Bài 1.1 (SQL injection)</a>, Câu 3–4 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-1-2-nosql">Bài 1.2 (Injection trên NoSQL và ORM)</a>, Câu 5–6 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-1-3-lenh">Bài 1.3 (Chạy lệnh hệ thống và đi ngược thư mục)</a>, và Câu 7–8 thuộc <a href="/courses/web-security/learn?lessonSlug=sec-1-4-phong-thu">Bài 1.4 (Phòng thủ nhiều lớp)</a>. Nhiều sự cố lớn bạn đã gặp trong Chương 1 — MOVEit Transfer 2023 (CVE-2023-34362, Bài 1.1), Rocket.Chat 2021 (CVE-2021-22911, Bài 1.2), Apache 2.4.49 (CVE-2021-41773, Bài 1.3), Equifax 2017 (CVE-2017-5638, Bài 1.4), cũng như những lỗi thật trong dự án sinh viên khi một tuyến phụ đi vòng qua chốt kiểm chung — đều bùng thành thảm hoạ vì thiếu lớp phòng thủ dự phòng (như phân quyền CSDL tối thiểu, tách mạng nội bộ hoặc vá lỗi kịp thời) khi chốt kiểm tra hay phân tích đầu vào ở vòng ngoài bị lọt.</p>
</div>

<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Injection_Prevention_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Injection Prevention Cheat Sheet</span><span class="lc-sub">Tài liệu tra nhanh của OWASP tổng hợp API an toàn, tham số hoá, danh sách trắng và phòng thủ nhiều lớp cho SQL, NoSQL và lệnh hệ điều hành.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP Input Validation Cheat Sheet</span><span class="lc-sub">Ôn lại kiểm hợp lệ cú pháp và ngữ nghĩa, danh sách trắng, và vì sao kiểm đầu vào không bao giờ thay thế tham số hoá hay mã hoá đầu ra.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-1-5-lab">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Ôn lại Bài 1.5 — Lab Chương 1 + Mốc dự án 1</span><span class="lc-sub">Quay lại thực hành phá–vá trọn chuỗi và áp bộ phòng thủ Chương 1 vào chính đề tài dự án xuyên suốt khoá của bạn.</span></span>
</a>
<a class="link-card" href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bước tiếp: Chương 2, Bài 2.1 — Ba loại XSS</span><span class="lc-sub">Chuyển từ injection phía máy chủ sang chèn mã chạy trên trình duyệt người dùng: Stored, Reflected và DOM XSS.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "While reviewing an Express + Prisma pull request, you see: const sql = \"SELECT id, email FROM users WHERE email = '\" + req.body.email + \"'\"; return prisma.$queryRawUnsafe(sql); Your teammate offers to strip single quotes and the words SELECT/UNION with a regex instead of changing how the query runs. What is the right diagnosis and root-cause fix?|||Khi review pull request Express + Prisma, bạn thấy: const sql = \"SELECT id, email FROM users WHERE email = '\" + req.body.email + \"'\"; return prisma.$queryRawUnsafe(sql); Đồng đội đề xuất dùng regex xoá dấu nháy đơn và chữ SELECT/UNION thay vì đổi cách chạy truy vấn. Đâu là chẩn đoán và cách vá tận gốc đúng nhất?",
            "options": [
              "Regex blacklisting is safe once you also strip spaces, SQL comments, and semicolons in a single pass, so keep $queryRawUnsafe(sql) after tightening the replace() filter to cover uppercase and lowercase keywords.|||Lọc danh sách đen bằng regex sẽ an toàn nếu xoá thêm khoảng trắng, chú thích SQL và dấu chấm phẩy, nên giữ nguyên $queryRawUnsafe(sql) sau khi siết bộ lọc replace() cho cả chữ hoa lẫn chữ thường.",
              "Keep building the concatenated sql string as written, then simply rename prisma.$queryRawUnsafe(sql) to prisma.$queryRaw(sql) so Prisma parses the incoming string and strips any embedded SQL payloads automatically.|||Giữ nguyên chuỗi sql đã nối sẵn, rồi chỉ cần đổi tên prisma.$queryRawUnsafe(sql) thành prisma.$queryRaw(sql) để Prisma tự phân tích chuỗi đầu vào và vô hiệu hoá mọi payload SQL cài vào.",
              "Blacklists fail against bypasses (nested keywords, SQL comments, numeric SQLi) and corrupt real data; separate SQL structure from data using the prisma.$queryRaw tagged template (or constant $1 + bound parameter).|||Danh sách đen luôn bị vượt qua (lồng từ khoá, chú thích SQL, SQLi cột số) và làm hỏng dữ liệu thật; tách cấu trúc SQL khỏi dữ liệu bằng tagged template prisma.$queryRaw (hoặc chuỗi hằng $1 kèm tham số).",
              "Move the exact same string-concatenated SQL statement into a PostgreSQL stored procedure executed via EXECUTE sql_text, because server-side database procedures are always immune to SQL injection attacks.|||Chuyển nguyên câu truy vấn nối chuỗi đó vào stored procedure trong PostgreSQL chạy qua EXECUTE sql_text, vì thủ tục nằm trực tiếp trong hệ quản trị CSDL luôn miễn nhiễm với SQL injection."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: SQL injection happens whenever untrusted data is concatenated into SQL before parsing. Using the prisma.$queryRaw tagged template passes static SQL chunks and parameter values ($1) separately, locking the query structure before data binds. B is the most tempting trap: once JavaScript concatenates req.body.email into a plain string, passing it to $queryRaw cannot separate code from data (and $queryRaw expects a tagged template or Prisma.sql, not a pre-built string). A fails because regex blacklists can be bypassed (e.g., SELSELECTECT, UNION/**/SELECT) and break real values like O'Brien. D stays vulnerable whenever a stored procedure builds dynamic SQL by string concatenation.|||C đúng: SQL injection xảy ra khi dữ liệu chưa tin cậy bị nối vào chuỗi SQL trước lúc CSDL phân tích cú pháp. Cú pháp tagged template prisma.$queryRaw truyền phần khung SQL tĩnh và giá trị tham số ($1) tách biệt nhau, khoá cứng cấu trúc câu lệnh trước khi gắn dữ liệu. B là bẫy hấp dẫn nhất: một khi JavaScript đã nối req.body.email thành chuỗi thường thì không tách ngược lại được (và $queryRaw chỉ nhận tagged template hoặc Prisma.sql, không nhận chuỗi nối sẵn). A sai vì danh sách đen dễ bị vượt qua (SELSELECTECT, UNION/**/SELECT) và làm hỏng tên thật như O'Brien. D vẫn dính SQLi nếu stored procedure tự nối chuỗi SQL động."
          },
          {
            "question": "An API GET /api/rooms?sort=title needs dynamic sorting. A teammate tries ORDER BY ? and sees the sort order never changes, so they put Prisma.raw(req.query.sort) inside prisma.$queryRaw. What vulnerability did they reopen, and how do you fix it?|||API GET /api/rooms?sort=title cần sắp xếp động theo cột. Đồng đội thử ORDER BY ? thấy thứ tự không đổi nên nhét thẳng Prisma.raw(req.query.sort) vào trong prisma.$queryRaw. Họ vừa mở lại lỗ hổng nào và cách vá đúng là gì?",
            "options": [
              "Placeholders bind literal values, never SQL identifiers; Prisma.raw() reopens Blind SQLi (e.g., CASE WHEN leaking secrets via sort order). Map req.query.sort via a static Map allowlist to hard-coded clauses.|||Placeholder chỉ gắn cho giá trị dữ liệu, không thay được tên cột SQL; Prisma.raw() mở lại Blind SQLi (như CASE WHEN làm rò bí mật qua thứ tự sắp xếp). Hãy ánh xạ req.query.sort qua Map danh sách trắng tĩnh sang mệnh đề viết cứng.",
              "ORDER BY ? failed only because PostgreSQL and Prisma require numbered $1 placeholders; rewriting it as ORDER BY $1 and passing req.query.sort as a bound parameter sorts rows dynamically and safely.|||ORDER BY ? không chạy chỉ vì PostgreSQL và Prisma đòi hỏi placeholder đánh số $1; viết lại thành ORDER BY $1 rồi truyền req.query.sort làm tham số gắn vào sẽ sắp xếp động vừa đúng vừa an toàn.",
              "Because ORDER BY sits at the very end of a SELECT statement, attackers cannot append UNION SELECT there, so Prisma.raw(req.query.sort) is safe as long as you reject semicolons, quotes, and SQL comments.|||Vì ORDER BY nằm ở cuối cùng của câu SELECT nên kẻ xấu không nối được UNION SELECT tại đó, do vậy dùng Prisma.raw(req.query.sort) là an toàn miễn đã chặn dấu chấm phẩy, dấu nháy và chú thích SQL.",
              "Wrap req.query.sort in double quotes inside Prisma.raw('\"' + req.query.sort + '\"') so PostgreSQL is forced to interpret any characters received from the client strictly as a harmless column identifier.|||Bọc req.query.sort trong dấu ngoặc kép bên trong Prisma.raw('\"' + req.query.sort + '\"') để PostgreSQL bắt buộc hiểu mọi ký tự nhận từ client thuần tuý là một tên cột vô hại."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: in every SQL database, placeholders (? or $1) only represent literal values, never column names or ASC/DESC keywords. Calling Prisma.raw() on user input injects raw SQL directly — an attacker can pass a CASE WHEN subquery that flips the room order based on one character of a secret at a time (boolean-based blind SQLi). A static Map allowlist guarantees only pre-approved hard-coded clauses reach SQL. B is the most tempting trap: $1 still binds a literal value, not a column identifier. C is wrong because boolean-based blind SQLi via CASE WHEN does not need UNION or semicolons. D breaks immediately if the attacker supplies a double quote inside sort.|||A đúng: ở mọi hệ quản trị CSDL SQL, placeholder (? hay $1) chỉ đại diện cho giá trị dữ liệu, không thể thay cho tên cột hay ASC/DESC. Gọi Prisma.raw() với dữ liệu người dùng sẽ chèn thẳng SQL thô — kẻ xấu gửi truy vấn con CASE WHEN làm đảo thứ tự phòng để dò mù từng ký tự bí mật (boolean-based blind SQLi). Dùng Map danh sách trắng tĩnh bảo đảm chỉ mệnh đề viết cứng mới đi vào SQL. B là bẫy dễ nhầm nhất: $1 vẫn chỉ gắn hằng dữ liệu chứ không phải tên cột. C sai vì Blind SQLi bằng CASE WHEN không cần UNION hay dấu chấm phẩy. D vỡ ngay nếu kẻ xấu chèn dấu ngoặc kép vào sort."
          },
          {
            "question": "An Express + TypeScript + MongoDB login route writes: const { email, password } = req.body as { email: string; password: string }; const user = await User.findOne({ email, password }); An attacker sends JSON {\"email\":\"admin@lab.local\",\"password\":{\"$ne\":\"\"}} and logs in as admin. Why did TypeScript and Mongoose's type: String schema fail to stop this, and what is the right fix?|||Một route đăng nhập Express + TypeScript + MongoDB viết: const { email, password } = req.body as { email: string; password: string }; const user = await User.findOne({ email, password }); Kẻ xấu gửi JSON {\"email\":\"admin@lab.local\",\"password\":{\"$ne\":\"\"}} và vào thẳng tài khoản admin. Vì sao TypeScript và khai báo type: String trong Mongoose không chặn được, và cách vá đúng là gì?",
            "options": [
              "TypeScript only enforces object shapes on incoming HTTP bodies when strict: true and noImplicitAny are enabled in tsconfig.json; enabling them makes Express reject nested JSON objects in req.body at runtime.|||TypeScript chỉ ép kiểu cho dữ liệu HTTP đến khi bật strict: true và noImplicitAny trong tsconfig.json; bật hai cờ này sẽ khiến Express tự động từ chối object lồng nhau trong req.body lúc chạy.",
              "MongoDB blocks $ne operator injection automatically once you switch the login endpoint from a POST JSON body to GET URL query parameters, because Express always parses query strings into flat primitive strings.|||MongoDB sẽ tự chặn toán tử $ne ngay khi bạn chuyển endpoint đăng nhập từ POST JSON sang tham số GET trên URL, vì Express luôn phân tích query string thành các chuỗi phẳng nguyên thuỷ.",
              "Converting the field with String(req.body.password) is sufficient while keeping User.findOne({ email, password }) unchanged, because Mongoose automatically hashes password fields before storing or querying them.|||Chỉ cần ép kiểu bằng String(req.body.password) rồi giữ nguyên User.findOne({ email, password }) là đủ, vì Mongoose đã tự động băm trường mật khẩu trước khi lưu hoặc truy vấn bên dưới.",
              "TypeScript types are erased at compile time and Mongoose still runs $ne on String fields; validate strings at runtime (e.g., Zod), query email with $eq, and verify the password hash in code (argon2/bcrypt).|||Kiểu TypeScript bị xoá lúc biên dịch và Mongoose vẫn chạy $ne trên trường String; hãy kiểm chuỗi lúc chạy (như Zod), tìm email kèm $eq tường minh, rồi đối chiếu mật khẩu băm trong code (argon2/bcrypt)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: TypeScript's 'as' cast exists only at compile time and disappears in compiled JavaScript. Meanwhile, Mongoose allows operators like {\"$ne\": \"\"} on a String schema field because the operand \"\" is a String. The proper fix validates strings at runtime (Zod/typeof), queries only by validated email (using $eq), and verifies the password hash with argon2/bcrypt in application code. A is the most tempting trap: even with strict: true, TypeScript performs zero runtime validation on HTTP JSON. B is false because in Express 4 (whose default query parser is 'extended'/qs) — or in Express 5 whenever 'extended'/qs is enabled — ?password[$ne]= is still parsed into a nested object (Express 5 switched the default to 'simple', yet relying on GET query strings is never a valid defence and credentials must never be sent in URLs). C is wrong because Mongoose does not auto-hash passwords and storing/querying plaintext passwords is a critical flaw.|||D đúng: phép ép kiểu 'as' của TypeScript chỉ tồn tại lúc biên dịch rồi biến mất hoàn toàn khi chạy JavaScript. Trong khi đó Mongoose vẫn cho chạy toán tử {\"$ne\": \"\"} trên trường khai báo type: String vì toán hạng \"\" đúng kiểu String. Cách vá chuẩn là kiểm kiểu lúc chạy (Zod/typeof), chỉ truy vấn theo email đã kiểm (kèm $eq), và xác minh mật khẩu băm bằng argon2/bcrypt trong code. A là bẫy hấp dẫn nhất: dù bật strict: true, TypeScript hoàn toàn không kiểm kiểu HTTP JSON lúc chạy. B sai vì trên Express 4 (mặc định dùng bộ phân tích query 'extended'/qs) — hoặc trên Express 5 khi bật lại 'extended'/qs — tham số ?password[$ne]= vẫn bị biến thành object lồng nhau (dù Express 5 đổi mặc định sang 'simple', không bao giờ được dựa vào query string GET để phòng NoSQLi và tuyệt đối không gửi mật khẩu trên URL). C sai vì Mongoose không tự băm mật khẩu và lưu/so mật khẩu trần là lỗi nghiêm trọng."
          },
          {
            "question": "In a Prisma + PostgreSQL booking search route, a developer writes: const bookings = await prisma.booking.findMany({ where: { userId: req.user.id, ...req.body.filter } }); They claim it is safe because Prisma generates parameterized SQL and they installed express-mongo-sanitize. What can an attacker still do, and how should you fix it?|||Trong route tìm kiếm đặt phòng dùng Prisma + PostgreSQL, một lập trình viên viết: const bookings = await prisma.booking.findMany({ where: { userId: req.user.id, ...req.body.filter } }); Họ khẳng định mã an toàn vì Prisma sinh SQL tham số hoá và đã cài express-mongo-sanitize. Kẻ xấu vẫn làm được gì, và vá thế nào?",
            "options": [
              "Because Prisma parameterizes every SQL value and express-mongo-sanitize strips all keys starting with $, an attacker can at worst trigger a harmless 500 error without exposing any other user's data or tokens.|||Vì Prisma tham số hoá mọi giá trị SQL và express-mongo-sanitize đã xoá toàn bộ khoá bắt đầu bằng $, kẻ xấu tệ nhất chỉ gây lỗi 500 vô hại mà không làm lộ dữ liệu hay token của ai khác.",
              "Spreading ...req.body.filter lets attackers overwrite userId and inject Prisma relation filters (e.g., user.resetToken.startsWith) that use no $ sign; fix by validating an explicit allowlist of plain fields.|||Rải ...req.body.filter cho phép kẻ xấu ghi đè userId và chèn bộ lọc quan hệ của Prisma (như user.resetToken.startsWith) vốn không dùng dấu $; hãy vá bằng danh sách trắng tường minh các trường phẳng.",
              "Simply moving userId: req.user.id to the end ({ ...req.body.filter, userId: req.user.id }) closes the bug completely, because the attacker can no longer override userId or probe sensitive columns via filters.|||Chỉ cần chuyển userId: req.user.id xuống cuối ({ ...req.body.filter, userId: req.user.id }) là vá triệt để, vì kẻ xấu không còn ghi đè được userId hay dò các cột nhạy cảm qua bộ lọc nữa.",
              "Switching findMany to prisma.$queryRawUnsafe while passing req.body.filter as a serialized JSON string eliminates the vulnerability completely, because raw SQL queries ignore nested Prisma relation objects.|||Đổi findMany sang prisma.$queryRawUnsafe và truyền req.body.filter dạng chuỗi JSON sẽ triệt tiêu lỗ hổng hoàn toàn, vì truy vấn SQL thô bỏ qua mọi object lọc quan hệ lồng nhau của Prisma."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: ORM injection works even when the generated SQL is 100% parameterized, because the attacker controls the query's logic tree. Prisma operators (not, startsWith, contains) and relation traversal (user.resetToken) do NOT start with $, so express-mongo-sanitize misses them completely. C is the most tempting trap: placing userId last stops direct userId overwrite, yet an attacker can STILL supply nested relation filters like {\"user\":{\"resetToken\":{\"startsWith\":\"s\"}}} to brute-force secret columns character by character via blind filtering! Only an explicit allowlist of validated primitive fields closes ORM injection.|||B đúng: ORM injection vẫn xảy ra dù SQL sinh ra bên dưới được tham số hoá 100%, vì kẻ xấu kiểm soát cây logic truy vấn. Toán tử của Prisma (not, startsWith, contains) và lọc xuyên quan hệ (user.resetToken) KHÔNG bắt đầu bằng dấu $, nên express-mongo-sanitize bỏ lọt hoàn toàn. C là bẫy dễ chọn nhất: đặt userId ở cuối chỉ chặn ghi đè trực tiếp userId, nhưng kẻ xấu VẪN gửi được bộ lọc quan hệ như {\"user\":{\"resetToken\":{\"startsWith\":\"s\"}}} để dò mù từng ký tự cột bí mật! Chỉ danh sách trắng tường minh các trường nguyên thuỷ đã kiểm kiểu mới chặn tận gốc ORM injection."
          },
          {
            "question": "A Node.js endpoint counts lines in a report with execSync(\"wc -l \" + req.query.file). A developer replaces it with execFileSync(\"wc\", [\"-l\", req.query.file], { shell: false }) so payloads like \"report.txt; id\" stop executing. If req.query.file is NOT validated, is the endpoint now fully safe?|||Một endpoint Node.js đếm số dòng tệp báo cáo bằng execSync(\"wc -l \" + req.query.file). Lập trình viên đổi sang execFileSync(\"wc\", [\"-l\", req.query.file], { shell: false }) để payload kiểu \"report.txt; id\" không chạy thêm lệnh nữa. Nếu KHÔNG kiểm hợp lệ req.query.file, endpoint này đã hoàn toàn an toàn chưa?",
            "options": [
              "No — shell: false stops shell metacharacters (CWE-78), not leading \"-\" flags (Argument Injection, CWE-88) or \"../\" paths. Prefer native Node.js fs APIs, or enforce a strict allowlist plus \"--\" on getopt tools.|||Chưa — shell: false chặn ký tự shell (CWE-78), không chặn cờ \"-\" ở đầu (Argument Injection — chèn đối số lệnh, CWE-88) hay \"../\". Hãy ưu tiên API fs gốc của Node.js, hoặc áp danh sách trắng chặt kèm \"--\" trên lệnh chuẩn getopt.",
              "Yes — setting shell: false on execFileSync guarantees the operating system treats every element in the argument array strictly as a harmless filename confined to the current working directory without parsing flags.|||Rồi — đặt shell: false trong execFileSync bảo đảm hệ điều hành luôn coi mọi phần tử trong mảng đối số thuần tuý là tên tệp vô hại nằm trong thư mục hiện tại và không phân tích cờ lệnh.",
              "No — execFileSync still invokes /bin/sh behind the scenes on Linux and macOS unless you also strip \";\", \"&&\", and \"$(...)\" using a regex blacklist before passing the argument array into the function.|||Chưa — execFileSync vẫn ngầm gọi /bin/sh trên Linux và macOS trừ khi bạn dùng danh sách đen regex xoá thêm \";\", \"&&\" và \"$(...)\" trước khi truyền mảng đối số vào hàm.",
              "Yes on Linux and macOS; on Windows you simply flip shell: true in the options object so execFileSync can invoke .cmd or .bat helper scripts cleanly without running into an EINVAL exception.|||An toàn trên Linux và macOS; còn trên Windows chỉ cần bật lại shell: true trong options để execFileSync gọi được tệp .cmd hoặc .bat mà không vướng ngoại lệ EINVAL."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: replacing execSync with execFileSync(..., { shell: false }) blocks OS Command Injection via shell metacharacters (CWE-78), because no shell parses the command line. However, the target binary itself still interprets flags starting with \"-\" (Argument Injection, CWE-88 — for example, GNU wc accepts --files0-from=<file> to read a NUL-separated list of filenames from another file, as well as --version/--help) and paths like \"../../.env\" (Path Traversal, CWE-22). Best practice: use native Node.js fs to count lines without spawning any CLI; when a CLI is unavoidable, validate with a strict allowlist (disallowing leading \"-\") and insert \"--\" for getopt-compatible binaries. B is the most tempting trap because developers often think shell: false solves all subprocess risks. C is false (shell: false does not spawn /bin/sh). D reintroduces full shell command injection on Windows (CVE-2024-27980).|||A đúng: đổi từ execSync sang execFileSync(..., { shell: false }) chặn được OS Command Injection qua ký tự đặc biệt của shell (CWE-78) vì không có trình dòng lệnh nào phân tích chuỗi. Tuy nhiên bản thân chương trình đích vẫn tự phân tích cờ bắt đầu bằng dấu \"-\" (Argument Injection — chèn đối số lệnh, CWE-88; ví dụ GNU wc nhận cờ --files0-from=<tệp> buộc wc đọc danh sách tên tệp từ một tệp khác, hoặc --version/--help) và đường dẫn kiểu \"../../.env\" (Path Traversal, CWE-22). Tốt nhất là dùng API fs gốc của Node.js để đếm dòng mà không gọi CLI; khi bắt buộc gọi CLI thì áp danh sách trắng chặt (cấm dấu \"-\" ở đầu) và chèn \"--\" với lệnh chuẩn getopt. B là bẫy dễ dính nhất vì nhiều người tưởng shell: false giải quyết mọi rủi ro tiến trình con. C sai (shell: false không mở /bin/sh). D bật lại shell: true trên Windows mở toang Command Injection (CVE-2024-27980)."
          },
          {
            "question": "To block Path Traversal in a file-download route storing files in /app/uploads, a developer writes: const clean = req.query.name.replaceAll(\"../\", \"\"); const full = path.resolve(\"/app/uploads\", clean); if (!full.startsWith(\"/app/uploads\")) return res.status(403).end(); Which bypasses STILL break this check?|||Để chặn Path Traversal (đi ngược thư mục) ở route tải tệp lưu trong /app/uploads, một lập trình viên viết: const clean = req.query.name.replaceAll(\"../\", \"\"); const full = path.resolve(\"/app/uploads\", clean); if (!full.startsWith(\"/app/uploads\")) return res.status(403).end(); Những cách vượt qua nào VẪN bẻ gãy đoạn kiểm tra này?",
            "options": [
              "Only uppercase extensions like .PDF or .TXT slip past replaceAll, and path.resolve throws a runtime exception whenever the requested filename contains spaces, Unicode accents, or hyphens.|||Chỉ phần mở rộng viết hoa như .PDF hay .TXT mới lọt qua replaceAll, còn path.resolve sẽ ném ngoại lệ lúc chạy mỗi khi tên tệp chứa khoảng trắng, dấu tiếng Việt hoặc dấu gạch ngang.",
              "None of the classic directory traversal payloads work anymore; the only remaining flaw is that calling path.resolve synchronously blocks the Node.js event loop under heavy concurrent downloads.|||Không còn payload đi ngược thư mục kinh điển nào vượt qua được nữa; nhược điểm duy nhất còn lại là gọi path.resolve đồng bộ làm nghẽn vòng lặp sự kiện Node.js khi nhiều người tải cùng lúc.",
              "Single-pass replaceAll(\"../\", \"\") breaks on \"....//\", missing \"+ path.sep\" in startsWith exposes sibling folders like /app/uploads-secret, and omitting fs.realpathSync leaves symlink escapes open.|||replaceAll(\"../\", \"\") một lượt vỡ trước \"....//\", startsWith thiếu \"+ path.sep\" làm lộ thư mục anh em như /app/uploads-secret, và thiếu fs.realpathSync vẫn để lọt symlink (liên kết tượng trưng).",
              "Replacing path.resolve with path.join(\"/app/uploads\", clean) fixes every remaining traversal risk automatically because path.join removes all \"../\" segments and resolves symlinks on disk.|||Đổi path.resolve thành path.join(\"/app/uploads\", clean) sẽ tự động vá mọi rủi ro đi ngược thư mục còn lại, vì path.join xoá sạch các đoạn \"../\" và tự giải mã symlink trên đĩa."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: \"....//uploads-secret/key.txt\" turns into \"../uploads-secret/key.txt\" after one replaceAll(\"../\", \"\"), resolves to \"/app/uploads-secret/key.txt\", and passes startsWith(\"/app/uploads\") because the trailing path.sep (\"/\") was omitted! In addition, stripping only \"../\" misses \"..\\\\\" backslashes on Windows and percent-encoded segments like \"%2e%2e\" if any reverse proxy or middleware decodes the path a second time (the same bug class behind Apache CVE-2021-41773/42013). On top of that, path.resolve only manipulates strings — without fs.realpathSync on both root and target, a symlink inside /app/uploads can still point to /etc/passwd. The safest design uses server-generated UUIDs (not user paths) or validates realTarget.startsWith(realRoot + path.sep). B is the most tempting trap because the code looks defensive at a glance. D is false: path.join does not resolve symlinks and still allows \"../\" to escape the base directory.|||C đúng: chuỗi \"....//uploads-secret/key.txt\" sau một lượt replaceAll(\"../\", \"\") biến thành \"../uploads-secret/key.txt\", giải thành \"/app/uploads-secret/key.txt\" và vượt qua startsWith(\"/app/uploads\") vì thiếu dấu phân cách thư mục path.sep (\"/\") ở cuối! Ngoài ra, chỉ xoá \"../\" còn vỡ trước dấu gạch chéo ngược \"..\\\\\" trên Windows và chuỗi mã hoá phần trăm như \"%2e%2e\" nếu proxy hoặc middleware giải mã đường dẫn thêm một lượt nữa (đúng dạng lỗi trong sự cố Apache CVE-2021-41773/42013). Hơn nữa path.resolve chỉ xử lý chuỗi — thiếu fs.realpathSync cho cả thư mục gốc lẫn đích thì một symlink nằm trong /app/uploads vẫn trỏ ra /etc/passwd được. Thiết kế an toàn nhất là dùng UUID do server sinh thay vì nhận đường dẫn từ client, hoặc kiểm realTarget.startsWith(realRoot + path.sep). B là bẫy dễ dính nhất vì đoạn code nhìn qua tưởng đã chặt. D sai: path.join không giải symlink và vẫn để \"../\" thoát ra ngoài thư mục gốc."
          },
          {
            "question": "On POST /api/bookings, a teammate skips schema validation (no Unicode normalization, no length limits, no unknown-key rejection) and instead adds an Express middleware that HTML-encodes every string in req.body (turning \"'\" into \"&#39;\" and \"<\" into \"&lt;\") before saving to PostgreSQL, claiming this stops XSS, SQLi, and malformed input in one place. What is wrong with this architecture, and what is the right Layer 1–3 pipeline?|||Ở POST /api/bookings, đồng đội bỏ qua bước kiểm lược đồ đầu vào (không chuẩn hoá Unicode, không giới hạn độ dài, không chặn trường lạ) và thay bằng middleware Express mã hoá HTML mọi chuỗi trong req.body (đổi \"'\" thành \"&#39;\", \"<\" thành \"&lt;\") trước khi lưu PostgreSQL, rồi bảo một chỗ này chặn cả XSS, SQLi lẫn dữ liệu lỗi. Thiết kế này sai ở đâu và luồng Tầng 1–3 đúng là gì?",
            "options": [
              "HTML-encoding req.body before saving to PostgreSQL safely blocks XSS, SQLi, and extra fields across every client channel; the only trade-off is slightly larger text columns and a small middleware CPU overhead.|||Mã hoá HTML req.body trước khi lưu PostgreSQL chặn an toàn cả XSS, SQLi lẫn trường thừa trên mọi kênh client; đánh đổi duy nhất là cột chữ trên đĩa lớn hơn chút và tốn thêm ít CPU ở middleware.",
              "Validate at Layer 1 (Unicode NFC, types, length/ranges, reject unknown keys like role: \"admin\"), store raw text via parameterized SQL, and encode at each output context so JSON/mobile/search (\"O'Brien\") stay intact.|||Kiểm ở Tầng 1 (Unicode NFC, kiểu, độ dài/khoảng giá trị, chặn trường lạ như role: \"admin\"), lưu nguyên bản qua SQL tham số hoá, rồi mã hoá đúng ngữ cảnh đầu ra để JSON/mobile/tìm kiếm (\"O'Brien\") không hỏng.",
              "Instead of output encoding or strict schemas, run a denylist middleware that bans \"'\", \"<\", \">\", and \"&\" on all text fields; once those characters are gone, length caps, unknown-key checks, and parameterized SQL are unnecessary.|||Thay vì mã hoá đầu ra hay lược đồ chặt, chỉ cần middleware danh sách đen cấm \"'\", \"<\", \">\" và \"&\" ở mọi ô chữ; một khi bỏ hết các ký tự đó thì không cần giới hạn độ dài, chặn trường lạ hay SQL tham số hoá nữa.",
              "Apply NFKC normalization plus HTML-encoding on POST creation routes so fullwidth room codes like \"Ｂ３０１\" auto-convert and pass, while disabling the middleware on PUT/PATCH routes so saved records remain human-readable.|||Áp chuẩn hoá NFKC kèm mã hoá HTML trên các route POST tạo mới để mã phòng fullwidth như \"Ｂ３０１\" tự đổi sang ASCII và đi qua, đồng thời tắt middleware ở route PUT/PATCH để bản ghi trong CSDL dễ đọc."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Defence in Depth separates three jobs — Layer 1 (Input gate) canonicalizes Unicode with NFC once (composing combining accents without silently folding fullwidth strings like \"Ｂ３０１\"), enforces runtime types, length/range limits, and rejects unknown keys (e.g., role: \"admin\" via Zod v4 z.strictObject() / v3 .strict() or Spring Bean Validation); Layer 2 stores raw text safely with parameterized queries; Layer 3 encodes right at each output context (HTML body, quoted attribute, safe URL scheme, JSON, CSV). Pre-encoding HTML into the database corrupts non-HTML consumers (mobile apps show \"O&#39;Brien\"), causes double-encoding in React/Thymeleaf, and still leaves numeric SQLi, oversized payloads, and Mass Assignment open. C is the most tempting trap, yet denylists reject valid names like \"Liam O'Brien\" or \"R&D\" without stopping extra keys or bad ranges. D is wrong because NFKC silently folds fullwidth lookalikes instead of letting an ASCII allowlist reject them, and disabling checks on PUT/PATCH leaves update routes exposed.|||B đúng: Phòng thủ nhiều lớp tách bạch 3 việc — Tầng 1 (Cửa kiểm đầu vào) chuẩn hoá Unicode bằng NFC một lượt (gộp dấu tổ hợp mà không âm thầm biến chuỗi fullwidth như \"Ｂ３０１\" thành hợp lệ), kiểm kiểu lúc chạy, giới hạn độ dài/khoảng giá trị và từ chối trường lạ (như role: \"admin\" bằng Zod v4 z.strictObject() / v3 .strict() hoặc Spring Bean Validation); Tầng 2 lưu văn bản nguyên bản an toàn bằng truy vấn tham số hoá; Tầng 3 mới mã hoá đúng tại từng ngữ cảnh đầu ra (thân HTML, thuộc tính ngoặc kép, giao thức URL an toàn, JSON, CSV). Mã hoá HTML sẵn trước khi lưu CSDL làm hỏng mọi kênh ngoài HTML (app di động hiện thẳng \"O&#39;Brien\"), gây mã hoá kép trên React/Thymeleaf, và vẫn để lọt SQLi cột số, payload quá dài lẫn Mass Assignment. C là bẫy dễ nghĩ tới nhất, nhưng danh sách đen làm hỏng tên thật như \"Liam O'Brien\" hay \"R&D\" mà không chặn được trường lạ hay khoảng giá trị sai. D sai vì NFKC âm thầm gộp ký tự fullwidth thay vì để danh sách trắng ASCII từ chối, còn tắt kiểm tra ở PUT/PATCH sẽ bỏ ngỏ tuyến cập nhật."
          },
          {
            "question": "In a production Docker Compose stack, your web backend (Node.js/Spring Boot), CI migration job, and read-only reporting dashboard all connect to PostgreSQL using the single superuser account \"postgres\". Suppose a SQL injection bug slips into a reporting endpoint. How does the Principle of Least Privilege limit the blast radius?|||Trên hệ thống chạy thật bằng Docker Compose, cả backend web (Node.js/Spring Boot), tiến trình migration ở CI và trang báo cáo chỉ-đọc đều kết nối PostgreSQL bằng chung một tài khoản siêu quản trị \"postgres\". Giả sử một lỗi SQL injection lọt qua ở endpoint báo cáo. Nguyên tắc quyền tối thiểu (Least Privilege) khoanh vùng sát thương như thế nào?",
            "options": [
              "Splitting database roles eliminates SQL injection vulnerabilities from application code altogether, so reporting endpoints running with a read-only database user no longer need parameterized queries.|||Tách vai trò tài khoản CSDL loại bỏ hoàn toàn lỗ hổng SQL injection khỏi mã ứng dụng, nên các endpoint báo cáo chạy bằng tài khoản CSDL chỉ-đọc không cần viết truy vấn tham số hoá nữa.",
              "Keeping the \"postgres\" superuser for the web backend is safe in production as long as PostgreSQL listens only on the private Docker network, blocks port 5432 externally, and uses a 32-character password.|||Giữ nguyên tài khoản siêu quản trị \"postgres\" cho backend chạy thật là an toàn miễn PostgreSQL chỉ nghe trên mạng nội bộ Docker, chặn cổng 5432 từ ngoài và đặt mật khẩu dài 32 ký tự.",
              "Grant the reporting role full SELECT across all raw tables plus UPDATE on audit_logs, then configure PostgreSQL statement_timeout as the sole safeguard so Blind SQLi becomes technically impossible.|||Cấp cho tài khoản báo cáo quyền SELECT toàn bộ bảng gốc kèm UPDATE trên audit_logs, rồi chỉ cấu hình statement_timeout của PostgreSQL làm chốt chặn duy nhất để Blind SQLi thành bất khả thi.",
              "Split roles: migrator (CI DDL only), app_rw (no DROP/ALTER, append-only audit_logs), and reporter_ro (read-only safe VIEWs hiding password_hash + statement_timeout), blocking drops, log tampering, and COPY TO PROGRAM.|||Tách vai trò: migrator (DDL ở CI), app_rw (không DROP/ALTER, audit_logs chỉ-thêm), và reporter_ro (chỉ đọc VIEW an toàn che password_hash + statement_timeout), chặn xoá bảng, sửa log và COPY TO PROGRAM."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Defence in Depth assumes a single layer can fail — Least Privilege limits how much damage one bug can cause. A PostgreSQL superuser can drop tables, erase audit_logs, read every secret column, and even execute OS commands via COPY ... TO PROGRAM. Splitting migrator, app_rw, and reporter_ro (limited to safe VIEWs + statement_timeout) contains the breach even if a reporting query is vulnerable. B is the most tempting trap in student projects: Docker network isolation and a strong password only block direct external DB logins — SQL injection rides right through your own web app's already-authenticated connection! A is false because Least Privilege mitigates impact, never replacing parameterization. C exposes password_hash, lets attackers tamper with audit_logs, and misunderstands statement_timeout (it limits query duration/slows blind probes, not eliminates Blind SQLi).|||D đúng: Phòng thủ nhiều lớp (Defence in Depth) luôn giả định một lớp có thể thủng — Quyền tối thiểu giới hạn mức thiệt hại khi có một lỗi lọt qua. Tài khoản siêu quản trị PostgreSQL có thể xoá bảng, sửa audit_logs, đọc mọi cột bí mật, thậm chí chạy lệnh hệ điều hành qua COPY ... TO PROGRAM. Tách riêng migrator, app_rw và reporter_ro (chỉ đọc qua VIEW an toàn + statement_timeout) khoanh vùng sự cố ngay cả khi câu báo cáo dính lỗi. B là bẫy phổ biến nhất ở đồ án sinh viên: cô lập mạng Docker và mật khẩu mạnh chỉ chặn kết nối trực tiếp từ ngoài — còn SQL injection đi xuyên qua chính kết nối đã xác thực của app web! A sai vì Quyền tối thiểu chỉ giảm sát thương, không thay thế truy vấn tham số hoá. C làm lộ password_hash, cho phép xoá dấu vết audit_logs, và hiểu sai statement_timeout (chỉ giới hạn thời gian chạy/làm chậm chứ không xoá sổ Blind SQLi)."
          }
        ]
      },
    },
  ],
};
