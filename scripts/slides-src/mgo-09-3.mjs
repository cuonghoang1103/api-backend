/**
 * mgo-09-3 — MongoDB · Chapter 9 · Lesson 9.3 "NoSQL injection: operator injection, $where & regex DoS".
 * Source: ngu-canh/bai-web.html (EN + VI). Every curl/node/mongosh output is copied from real lab runs.
 */
import { lamDeck, js, term, bang, two, cot, box, steps, icards, iconSvg, layers, flow, kw, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-09-3',
  code: 'MGO 9.3',
  title: 'NoSQL injection: operator injection, $where & regex DoS',
  sub: 'How JSON objects hijack MongoDB queries — and how to fix every layer',
};

/* Slide 3: Everyday analogy — bank withdrawal form blank vs literal clerk. */
const bankForm = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <rect x="12" y="8" width="496" height="196" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="260" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Normal customer</text>
  <rect x="40" y="58" width="440" height="78" rx="10" fill="#fff" stroke="#9dbbd8" stroke-width="2"/>
  <text x="60" y="104" font-size="19" font-weight="700" fill="#404040">Account #:</text>
  <rect x="172" y="76" width="286" height="42" rx="6" fill="#f7fafd" stroke="#336791" stroke-width="2"/>
  <text x="315" y="104" text-anchor="middle" font-size="20" font-weight="700" fill="#245077" font-family="Menlo,monospace">1048291</text>
  <text x="260" y="176" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Clerk checks account 1048291 only</text>

  <circle cx="555" cy="106" r="26" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="113" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">vs</text>

  <rect x="602" y="8" width="496" height="196" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="850" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Tricky customer</text>
  <rect x="630" y="58" width="440" height="78" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="650" y="104" font-size="19" font-weight="700" fill="#404040">Account #:</text>
  <rect x="762" y="76" width="286" height="42" rx="6" fill="#fff5f4" stroke="#c0392b" stroke-width="2"/>
  <text x="905" y="103" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">"any account != empty"</text>
  <text x="850" y="176" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Literal clerk obeys → hands over money!</text>

  <rect x="12" y="218" width="1086" height="40" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="244" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Form blank = JSON field  ·  Instruction = {"$ne": null}  ·  Clerk = findOne({ matKhau: req.body.matKhau })</text>
</svg>`;

/* Slide 4: Expected string filter vs injected operator object. */
const strVsObj = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="8" width="520" height="234" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="270" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Expected: value is a STRING</text>
  <rect x="34" y="58" width="472" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="270" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">{"email":"an@vd.vn","matKhau":"sai"}</text>
  <line x1="270" y1="104" x2="270" y2="134" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ag)"/>
  <rect x="34" y="138" width="472" height="44" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="270" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">filter: matKhau === "sai"</text>
  <text x="270" y="218" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Exact match fails → 401 rejected</text>

  <text x="555" y="134" text-anchor="middle" font-size="28" font-weight="800" fill="#b85a2b">→</text>

  <rect x="580" y="8" width="520" height="234" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="840" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Injected: value is an OBJECT</text>
  <rect x="604" y="58" width="472" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="840" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">{"email":"admin@…","matKhau":{"$ne":null}}</text>
  <line x1="840" y1="104" x2="840" y2="134" stroke="#c0392b" stroke-width="3" marker-end="url(#ar)"/>
  <rect x="604" y="138" width="472" height="44" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="840" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">filter: matKhau != null  (operator!)</text>
  <text x="840" y="218" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Matches ANY password → 200 admin!</text>
</svg>`;

/* Slide 7: Password reset $regex oracle diagram. */
const oracleSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="ao" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ag2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="24" width="190" height="128" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="105" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Attacker</text>
  <text x="105" y="102" text-anchor="middle" font-size="17" fill="#555">sends $regex</text>
  <text x="105" y="126" text-anchor="middle" font-size="17" fill="#555">prefix probes</text>

  <line x1="202" y1="56" x2="438" y2="56" stroke="#b85a2b" stroke-width="3" marker-end="url(#ao)"/>
  <text x="320" y="45" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">{"$regex":"^k"}</text>
  <line x1="202" y1="124" x2="438" y2="124" stroke="#b85a2b" stroke-width="3" marker-end="url(#ao)"/>
  <text x="320" y="113" text-anchor="middle" font-size="16" font-weight="700" fill="#666" font-family="Menlo,monospace">{"$regex":"^z"}</text>

  <rect x="444" y="16" width="268" height="144" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="578" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">POST /dat-lai/kiem</text>
  <text x="578" y="90" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">users.findOne({</text>
  <text x="578" y="114" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">  resetToken: body.token</text>
  <text x="578" y="138" text-anchor="middle" font-size="16" fill="#404040" font-family="Menlo,monospace">})</text>

  <line x1="714" y1="56" x2="836" y2="56" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ag2)"/>
  <text x="775" y="45" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">200 true</text>
  <line x1="714" y1="124" x2="836" y2="124" stroke="#c0392b" stroke-width="3" marker-end="url(#ar2)"/>
  <text x="775" y="113" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">404 false</text>

  <rect x="842" y="12" width="258" height="152" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="971" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Secret leaked!</text>
  <text x="971" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">k → k7 → k7Q…</text>
  <text x="971" y="114" text-anchor="middle" font-size="16" fill="#555">or skip via {"$ne":null}</text>
  <text x="971" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">→ overwrite admin pass</text>
</svg>`;

/* Slide 8: Rocket.Chat CVE-2021-22911 real incident chain. */
const rocketChain = () => {
  const nodes = [
    ['No account', 'unauthenticated', '#555555'],
    ['getPasswordPolicy', '$regex oracle', '#e08a1e'],
    ['Reset token', 'leaked bit by bit', '#b85a2b'],
    ['users.list', '$where bypass', '#c0392b'],
    ['Admin → RCE', 'CVSS 9.8 (2021)', '#8f1d1d'],
  ];
  const bw = 188, gap = 36, y = 16, bh = 104;
  let s = `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">` +
    `<defs><marker id="rc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  nodes.forEach(([t, d, m], i) => {
    const x = 13 + i * (bw + gap);
    s += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="12" fill="${m}14" stroke="${m}" stroke-width="3"/>`;
    s += `<text x="${x + bw / 2}" y="${y + 44}" text-anchor="middle" font-size="16" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="${y + 76}" text-anchor="middle" font-size="16" fill="#404040">${d}</text>`;
    if (i < nodes.length - 1) {
      s += `<line x1="${x + bw + 2}" y1="${y + bh / 2}" x2="${x + bw + gap - 4}" y2="${y + bh / 2}" stroke="#b85a2b" stroke-width="3" marker-end="url(#rc)"/>`;
    }
  });
  s += `<text x="555" y="152" text-anchor="middle" font-size="18" font-weight="700" fill="#555">Rocket.Chat 3.11–3.13 · CVE-2021-22911 · Paul Gerste (Sonar) · published 27/05/2021</text></svg>`;
  return s;
};

/* Slide 10: ReDoS measured latency comparison on /tim. */
const redosChart = () => `<svg viewBox="0 0 530 288" width="530" height="288" font-family="Arial">
  <rect x="2" y="2" width="526" height="284" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="265" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Measured /tim latency (MongoDB 8.0)</text>

  <text x="150" y="80" text-anchor="end" font-size="16" font-weight="700" fill="#404040">q=an</text>
  <rect x="162" y="60" width="8" height="28" rx="4" fill="#2f7d4f"/>
  <text x="180" y="80" font-size="16" font-weight="700" fill="#1f6b40">2 ms</text>

  <text x="150" y="130" text-anchor="end" font-size="16" font-weight="700" fill="#404040">(a+)+$ (0 docs)</text>
  <rect x="162" y="110" width="5" height="28" rx="4" fill="#2f7d4f"/>
  <text x="177" y="130" font-size="16" font-weight="700" fill="#1f6b40">1 ms</text>

  <text x="150" y="180" text-anchor="end" font-size="16" font-weight="700" fill="#a52a1d">(a+)+$ (200)</text>
  <rect x="162" y="160" width="230" height="28" rx="4" fill="#c0392b"/>
  <text x="402" y="180" font-size="17" font-weight="800" fill="#c0392b">445 ms!</text>

  <text x="150" y="230" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">Patched (200)</text>
  <rect x="162" y="210" width="10" height="28" rx="4" fill="#2f7d4f"/>
  <text x="182" y="230" font-size="16" font-weight="700" fill="#1f6b40">3 ms (escaped literal)</text>

  <text x="265" y="268" text-anchor="middle" font-size="16" fill="#555">~4× per 2 chars → capped ~2 ms/doc × N docs</text>
</svg>`;

/* Crisp single-colour stroke icons for icards. */
const icoOp = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>', '#c0392b', 38);
const icoRe = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/><path d="M11 8v6"/><path d="M8 11h6"/>', '#e08a1e', 38);
const icoJs = iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#7c3aed', 38);
const icoType = iconSvg('<path d="M4 7V4h16v3"/><path d="M9 20h6"/><path d="M12 4v16"/>', '#336791', 36);
const icoList = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f', 36);
const icoLock = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#b85a2b', 36);
const icoCpu = iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>', '#e08a1e', 36);
const icoBan = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>', '#c0392b', 36);
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#245077', 36);

export const slides = lamDeck({ chuong: 'Chapter 9 — Security', bai: '9.3' }, [
  {
    cover: true,
    t: 'NoSQL injection:<br>operator injection,<br>$where &amp; regex DoS',
    sub: 'Why JSON objects hijack MongoDB queries —<br>and how to lock down every layer.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>Why MongoDB is <b>not immune</b>: queries are objects, not strings</li>
<li>How <b>operator injection</b> (${c('$ne')}, ${c('$regex')}, ${c('$where')}) breaks auth</li>
<li>Why <b>Express 5</b>’s query parser helps — yet JSON bodies still bite</li>
<li>How <b>ReDoS</b>, <b>mass assignment</b>, and leaked errors hurt production</li>
<li>A <b>5-layer fix</b> + Mongoose ${c('sanitizeFilter')} and ${c('--noscripting')}</li>
</ul>
${box('Lab safety rule', 'Every attack in this lesson runs only against the deliberately vulnerable API on <b>127.0.0.1</b>. Sending these requests to systems you do not own or lack written permission to test is illegal.', 'do2')}`,
  },

  {
    t: 'Everyday picture: a blank you can write into',
    body: `
${bankForm()}
<p style="font-size:23px;margin:0">JSON lets a client fill a blank with an <b>instruction</b> instead of a plain value — and ${c('findOne({ matKhau: req.body.matKhau })')} is the clerk who obeys it literally.</p>
${two(
  box('SQL injection', 'User input becomes part of a SQL <b>string</b> and alters the grammar of the statement.', 'lam'),
  box('NoSQL injection', 'User input becomes an <b>object</b> carrying query operators and changes what the filter means.', 'do2'),
)}`,
  },

  {
    t: 'Why MongoDB is not immune: strings vs objects',
    body: `
${strVsObj()}
${icards([
  [icoOp, '$ne · $gt · $in', 'Turn “equals this secret” into “matches any non-empty value” — login and reset checks fail open.'],
  [icoRe, '$regex', 'Turns a yes/no endpoint into a secret-leaking <b>oracle</b> — or burns server CPU via backtracking (ReDoS).'],
  [icoJs, '$where · $function', 'Runs <b>server-side JavaScript</b> inside MongoDB; bypasses blocklists unless <code class="i">--noscripting</code> is set.'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'The vulnerable Express API (looks normal at a glance)',
    body: `
${js(`// _demo/node/s09-api-lo.mjs — five ordinary-looking lines, five security holes
app.use(express.json());  // JSON body => req.body fields can arrive as OBJECTS

// 1. Login: object enters the filter directly
users.findOne({ email: req.body.email, matKhau: req.body.matKhau });
// 2. Password-reset check: yes/no answer (200 / 404) on resetToken
users.findOne({ resetToken: req.body.token });
// 3. Search: raw user string becomes a regex pattern
users.find({ ten: { $regex: req.query.q, $options: 'i' } }).toArray();
// 4. Profile update: client chooses every field inside $set
users.updateOne({ _id: Number(req.params.id) }, { $set: req.body });
// 5. Error handler: returns MongoDB’s internal error message to the client
app.use((err, req, res, next) => res.status(500).json({ loi: err.message }));`, { sm: true, hl: [5, 7, 9, 11, 13] })}
${box('Why code review misses this', 'Every line above is valid JavaScript and valid MongoDB syntax. The bug is never a crash — it is trusting the <b>type</b> and <b>shape</b> of client input.', 'do2')}`,
  },

  {
    t: 'Login bypass: how an object fails open',
    body: `
${flow([
  { t: 'HTTP JSON body', s: 'field arrives as object', mau: '#e08a1e' },
  { t: 'req.body.matKhau', s: "typeof === 'object'", mau: '#c0392b' },
  { t: 'findOne(filter)', s: 'object becomes operator', mau: '#c0392b' },
  { t: 'Fix at the door', s: 'string check / Zod → 400', mau: '#2f7d4f' },
], { h: 128, fs: 21 })}
${term(`$ curl -s 127.0.0.1:47024/dang-nhap -H 'content-type: application/json' \\
  -d '{"email":"an@vd.vn","matKhau":"sai"}'
{"loi":"sai-thong-tin"}
$ curl -s 127.0.0.1:47024/dang-nhap -H 'content-type: application/json' \\
  -d '{"email":"admin@ctshop.vn","matKhau":{"$ne":null}}'
{"chao":"Quản trị","vaiTro":"admin"}
$ curl -s 127.0.0.1:47024/dang-nhap -H 'content-type: application/json' \\
  -d '{"email":{"$regex":"^adm"},"matKhau":{"$gt":""}}'
{"chao":"Quản trị","vaiTro":"admin"}`, { sm: true, hl: [6, 9], title: 'terminal · attacking /dang-nhap on 127.0.0.1:47024' })}
${box('Root cause: missing type check, not a DB bug', 'MongoDB raises no error because <code class="i">{"$ne": null}</code> is a valid query. Even the admin email does not need to be known — <code class="i">{"$regex": "^adm"}</code> finds it.', 'lam')}`,
  },

  {
    t: 'Password reset: a yes/no answer is already a leak',
    body: `
${oracleSvg()}
${term(`$ curl -s 127.0.0.1:47024/dat-lai/kiem -H 'content-type: application/json' \\
  -d '{"token":{"$regex":"^k"}}' -w '  HTTP %{http_code}\\n'
{"hopLe":true}  HTTP 200
$ curl -s 127.0.0.1:47024/dat-lai/kiem … -d '{"token":{"$regex":"^z"}}' -w '  HTTP %{http_code}\\n'
{"hopLe":false}  HTTP 404
$ curl -s 127.0.0.1:47024/dat-lai … -d '{"token":{"$ne":null},"matKhauMoi":"cua-ke-xau"}'
{"daDoi":"admin@ctshop.vn"}
$ curl -s 127.0.0.1:47024/dang-nhap … -d '{"email":"admin@ctshop.vn","matKhau":"cua-ke-xau"}'
{"chao":"Quản trị","vaiTro":"admin"}`, { sm: true, hl: [3, 7, 9], title: 'terminal · reset-token oracle & takeover on 127.0.0.1:47024' })}
<p style="font-size:20px;margin:0">A 200/404 check endpoint turns ${c('$regex')} into an <b>oracle</b> that leaks the token character by character — and ${c('{"$ne":null}')} directly resets the admin password.</p>`,
  },

  {
    t: 'Real incidents: Rocket.Chat (2021) & $where (2024)',
    body: `
${rocketChain()}
${two(
  box('Rocket.Chat · CVE-2021-22911 (CVSS 9.8)', 'Unauthenticated <code class="i">getPasswordPolicy</code> passed <code class="i">params.token</code> straight into <code class="i">Users.findOne()</code>. A <code class="i">$regex</code> oracle leaked the reset token; a second bug in <code class="i">users.list</code> bypassed a blocklist via <code class="i">$where</code> → admin → RCE. Fix: <b>validate types</b> and use <b>allowlists</b>.', 'do2'),
  box('Mongoose · CVE-2024-53900 (Lesson 8.3)', '<code class="i">$where</code> was reached through Mongoose <code class="i">populate match</code> — server-side JavaScript triggered through a library. Starting <code class="i">mongod</code> with <code class="i">--noscripting</code> kills server-side JS execution completely (Lesson 9.1).', 'lam'),
)}
<p style="margin:4px 0 0;font-size:20px">${kw('Oracle', 'any yes/no difference (status, message, timing) that leaks a secret')} &nbsp; ${kw('Allowlist', 'list what IS allowed — blocklists miss operators')}</p>`,
  },

  {
    t: 'Query strings: Express 5 changed the default',
    body: `
${term(`$ curl -sg '127.0.0.1:47024/khach?email[$ne]=x'
{"q":{"email[$ne]":"x"},"ketQua":null}
# same code, after adding: app.set('query parser', 'extended')
$ curl -sg '127.0.0.1:47024/khach?email[$ne]=x'
{"q":{"email":{"$ne":"x"}},"ketQua":{"email":"admin@ctshop.vn","ten":"Quản trị"}}`, { sm: true, hl: [2, 5], title: 'terminal · Express 5 simple vs extended query parser' })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Relying on Express 5’s default parser</b></p>
<p style="font-size:19px;margin:6px 0 0">Express 5 uses the <b>simple</b> parser, keeping <code class="i">email[$ne]</code> as a literal key. But JSON bodies still produce objects — and one migration line (<code class="i">app.set('query parser', 'extended')</code>) restores <code class="i">qs</code> and re-opens every route.</p>`,
  `<p style="font-size:20px;margin:0"><b>Type-checking every input source</b></p>
<p style="font-size:19px;margin:6px 0 0">Validate <code class="i">req.body</code>, <code class="i">req.query</code>, <code class="i">req.params</code>, and headers with <code class="i">typeof v === 'string'</code> or a schema. Never depend on framework parser defaults for security.</p>`,
)}
${box('Express 4 vs Express 5', 'In Express 4, <code class="i">qs</code> was on by default so <code class="i">?email[$ne]=x</code> became an object immediately. Treat query strings as untrusted everywhere.', 'lam')}`,
  },

  {
    t: 'Regex DoS (ReDoS): CPU as the target',
    body: `
${two(
  cot(
    term(`$ curl -s -G .../tim --data-urlencode 'q=an'
{"soKetQua":1,"ms":2}
$ curl -s -G .../tim --data-urlencode 'q=(a+)+$'
{"soKetQua":0,"ms":1}
# register 200 accounts: "aaaaaaaaaaaaaaaaaaaa!"
$ curl -s -G .../tim --data-urlencode 'q=(a+)+$'
{"soKetQua":0,"ms":445}
{"soKetQua":0,"ms":450}
{"soKetQua":0,"ms":421}
# 8 parallel requests (12-core machine):
real 0m0.665s`, { sm: true, hl: [7, 8, 9, 11], title: 'terminal · ReDoS against /tim' }),
  ),
  redosChart(),
)}
${box('Bounded per document — multiplied by collection size (and Cloudflare 2019)', 'In MongoDB 8.0 the regex engine caps steps at ~2 ms/doc (~4× slower per 2 extra chars until the cap), but a user regex skips indexes and multiplies across every scanned doc. A few hundred parallel calls saturate all CPU cores — the same bug class took down Cloudflare’s WAF in 2019 (Lesson 4.6).', 'do2')}`,
  },

  {
    t: 'Mass assignment & leaked error messages',
    body: `
${term(`$ curl -s -X PATCH 127.0.0.1:47024/ho-so/2 -H 'content-type: application/json' \\
  -d '{"ten":"An Nguyễn","vaiTro":"admin"}'
{"email":"an@vd.vn","ten":"An Nguyễn","vaiTro":"admin"}
$ curl -s -X PATCH 127.0.0.1:47024/ho-so/3 -H 'content-type: application/json' \\
  -d '{"ten.$x":1}'
{"loi":"Cannot create field '$x' in element {ten: \\"Bình\\"}"}`, { sm: true, hl: [3, 6], title: 'terminal · mass assignment & internal error leak' })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Client controls fields &amp; reads raw errors</b></p>
<p style="font-size:19px;margin:6px 0 0"><code class="i">$set: req.body</code> lets any customer promote themselves to <code class="i">vaiTro: "admin"</code>. Returning <code class="i">err.message</code> exposes internal field names (<code class="i">ten</code>) and query structure to attackers.</p>`,
  `<p style="font-size:20px;margin:0"><b>Server allowlist &amp; short error codes</b></p>
<p style="font-size:19px;margin:6px 0 0">Explicitly allowlist editable fields (<code class="i">['ten', 'sdt']</code>) and return <code class="i">400</code> on anything else. Send generic error codes to clients and write full error details to server logs.</p>`,
)}
${box('Same principle', 'The server decides which fields exist and what errors clients see — never copy <code class="i">req.body</code> into a write or <code class="i">err.message</code> into a response.', 'lam')}`,
  },

  {
    t: 'The fix: defence in five layers',
    body: `
${layers([
  { t: '1 · Type check at door', s: 'typeof === string / Zod', mau: '#336791', ben: 'reject objects with 400 before DB' },
  { t: '2 · Auth &amp; secrets', s: 'scrypt + SHA-256 + TTL', mau: '#2f7d4f', ben: 'verify hash outside the query' },
  { t: '3 · Safe regex search', s: 'escape + ^ + limit + maxTimeMS', mau: '#e08a1e', ben: 'literal text, bounded CPU &amp; time' },
  { t: '4 · Field allowlist', s: "CHO_PHEP = ['ten', 'sdt']", mau: '#b85a2b', ben: 'server owns every writable field' },
  { t: '5 · Clean errors + DB net', s: 'codes out · --noscripting', mau: '#7c3aed', ben: 'log details, map code 50 → 503' },
], { bh: 58, gap: 20, fs: 20 })}
${box('Same principle across every layer', 'The server decides types, fields, and query operators — never the client. Each layer catches mistakes that slip past another.', 'xanh')}`,
  },

  {
    t: 'Patched Express API (1/2): type check, auth & reset',
    body: `
${js(`const chuoi = (v, ten, max = 200) => {              // (1) type check at the door
  if (typeof v !== 'string' || v.length === 0 || v.length > max) throw new LoiVao(ten);
  return v;
};
app.post('/dang-nhap', async (req, res) => {        // (2) lookup by email only
  const email = chuoi(req.body?.email, 'email'), mk = chuoi(req.body?.matKhau, 'matKhau');
  const u = await users.findOne({ email });         // scrypt + timingSafeEqual
  if (!u || !dung(mk, u.matKhauBam)) return res.status(401).json({ loi: 'sai-thong-tin' });
  res.json({ chao: u.ten, vaiTro: u.vaiTro });
});
app.post('/dat-lai/kiem', async (req, res) => {     // (3) sha256 + 15-min expiry
  const tk = chuoi(req.body?.token, 'token', 64);
  const u = await users.findOne({ resetBam: sha(tk), resetHet: { $gt: new Date() } });
  res.status(u ? 200 : 404).json({ hopLe: !!u }); });`, { sm: true, hl: [2, 7, 13] })}
${two(
  box('Compare passwords outside the query', 'Query only by <code class="i">email</code>; verify the salted <b>scrypt</b> hash with <code class="i">timingSafeEqual</code> in application code.', 'xanh'),
  box('Hashed, expiring reset tokens', 'Store only <code class="i">sha256(token)</code> with a 15-minute TTL — a leaked backup exposes neither passwords nor active tokens.', 'lam'),
)}`,
  },

  {
    t: 'Patched Express API (2/2): regex, allowlist & Zod',
    body: `
${js(`const thoatRegex = (s) => s.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&');
app.get('/tim', async (req, res) => {               // (4) escape, ^ anchor, limit + maxTimeMS
  const q = chuoi(req.query.q, 'q', 40);
  const ds = await users.find({ ten: { $regex: '^' + thoatRegex(q), $options: 'i' } })
    .limit(20).maxTimeMS(200).toArray();
  res.json({ soKetQua: ds.length }); });
const CHO_PHEP = ['ten', 'sdt'];                    // (5) allowlist writable fields
app.patch('/ho-so/:id', async (req, res) => {
  const la = Object.keys(req.body ?? {}).filter((k) => !CHO_PHEP.includes(k));
  if (la.length) return res.status(400).json({ loi: 'truong-khong-duoc-sua', truong: la }); });
app.use((err, req, res, next) => {                  // (6) error codes out, details to log
  if (err instanceof LoiVao) return res.status(400).json({ loi: 'du-lieu-sai', truong: err.message });
  if (err?.code === 50) return res.status(503).json({ loi: 'qua-thoi-gian' });
  console.error(err); res.status(500).json({ loi: 'loi-may-chu' }); });`, { sm: true, hl: [1, 4, 7, 13] })}
${js(`// Production schema validation with Zod (Express / NestJS) — always use r.data, never req.body
const DangNhap = z.object({ email: z.string().email().max(200),
  matKhau: z.string().min(1).max(200) }).strict();
const r = DangNhap.safeParse(req.body); // {"$ne": null} => success: false => return 400`, { sm: true, hl: [4] })}`,
  },

  {
    t: 'Measuring the patched API: before vs after',
    body: `
${bang(
  ['Attack / request', 'Vulnerable (:47024)', 'Patched (:47025)'],
  [
    [c('matKhau: {"$ne": null}'), '<span class="do">200 · admin login</span>', '<span class="xanh">400 · truong: "matKhau"</span>'],
    [c('token: {"$regex": "^k"}'), '<span class="do">200 · {"hopLe":true}</span>', '<span class="xanh">400 · truong: "token"</span>'],
    [c('q=(a+)+$') + ' (200 "aaaa…!")', '<span class="do">421–450 ms CPU burn</span>', '<span class="xanh">3 ms · literal ^\\(a\\+\\)\\+\\$</span>'],
    [c('PATCH {"vaiTro":"admin"}'), '<span class="do">200 · role escalated</span>', '<span class="xanh">400 · truong: ["vaiTro"]</span>'],
  ],
  { crit: true, co: 18 },
)}
${term(`$ docker exec mgo-lab mongosh --quiet ch9 --eval 'db.users.findOne({_id:1},{matKhauBam:1,resetBam:1})'
{
  _id: 1,
  matKhauBam: 'e5ef31de177b016f9e037bb0c6ed2d8a:d8d7dbf7b2ae6e395d449bbe05a53b0b…',
  resetBam: '33d7f716e85c671f7cae9c8c601b6247b3425960a10916c02a72468c0de773a1'
}`, { sm: true, hl: [4, 5], title: 'mongosh · ch9 · stored hashes (backup leaks neither secret)' })}
<p class="nho" style="margin:0">Valid traffic still works: login → 200, token <code class="i">k7Qm2xR9vL4p</code> → 200, <code class="i">q=aaaa</code> → 20 (2 ms), <code class="i">q=Bì</code> → 1 (1 ms).</p>`,
  },

  {
    t: 'Mongoose: sanitizeFilter as a second net',
    body: `
${term(`$ node node/s09-mg-sanitize.mjs
mặc định               {"email":"admin@ctshop.vn","matKhau":{"$ne":null}}
                       => ĐĂNG NHẬP ĐƯỢC (admin)
sanitizeFilter: true   {"email":"admin@ctshop.vn","matKhau":{"$eq":{"$ne":null}}}
  => CastError: Cast to string failed for value "{ '$ne': null }" (type Object) at path "matKhau"
trusted({ $gte: 1 })   => admin@ctshop.vn`, { sm: true, hl: [3, 4, 5], title: 'terminal · node node/s09-mg-sanitize.mjs' })}
${two(
  box('How sanitizeFilter + trusted() work', '<code class="i">mongoose.set(\'sanitizeFilter\', true)</code> wraps any object inside a filter value in <code class="i">$eq</code>, so schema casting rejects it (<code class="i">CastError</code> → map to 400). Wrap intentional operators in <code class="i">mongoose.trusted()</code>.', 'xanh'),
  box('Safety net only — what it misses', '<ul style="margin:4px 0 0;font-size:19px"><li>Raw MongoDB Node.js driver queries</li><li>Update documents (<code class="i">$set: req.body</code>)</li><li>User-supplied <code class="i">$regex</code> strings (ReDoS)</li></ul>', 'do2'),
)}
<p style="font-size:21px;margin:0">Turn on ${c("mongoose.set('sanitizeFilter', true)")} globally as defence in depth — <b>after</b> boundary validation, never instead of it.</p>`,
  },

  {
    t: 'Attacker’s view & on-the-job code review checklist',
    body: `
${box('Attacker’s view: probing by type, not guessing blindly', 'Testers send an <b>object</b> instead of a string or an <b>array</b> instead of a number and watch for a different status code or error message. Returning the same short <b>400</b> on type mismatch gives them zero lead.', 'do2')}
${icards([
  [icoType, 'Validate every boundary', 'Type-check <code class="i">body</code>, <code class="i">query</code>, <code class="i">params</code>, headers with a schema before any filter.'],
  [icoList, 'Allowlist writes', 'No <code class="i">$set: req.body</code> and no <code class="i">{ ...req.body }</code> into insert — allowlist fields.'],
  [icoCpu, 'Lock down $regex', 'Escape, anchor <code class="i">^</code>, cap length, set <code class="i">maxTimeMS</code> — or use text / Atlas Search.'],
  [icoBan, 'Disable server JS', 'No <code class="i">$where</code>, <code class="i">$function</code>, <code class="i">$accumulator</code>; run <code class="i">mongod --noscripting</code>.'],
  [icoLock, 'Hash secrets & clean logs', 'scrypt/bcrypt/argon2 outside query; random hashed expiring tokens; never return <code class="i">err.message</code>.'],
  [icoShield, 'Spring Boot too', 'Use <code class="i">@Valid</code> typed DTOs — never <code class="i">Map&lt;String, Object&gt;</code> or raw JSON <code class="i">BasicQuery</code>.'],
], 3, { fs: 17 })}`,
  },

  {
    t: 'Practice: spot the gaps & design safe search',
    body: `
${steps([
  'You patch <b>only</b> ' + c('/dang-nhap') + ' with a type check (no hashing yet). Which attacks stop — and why is the job still unfinished?',
  'Design ' + c('timKiem(q)') + ' for products: case-insensitive, Vietnamese-friendly, safe against 200 ' + c('"aaaa…!"') + ' names, and able to use an index.',
  'Rewrite ' + c('PATCH /ho-so/:id') + ' in Spring Boot with a DTO. What blocks ' + c('vaiTro') + ' — and how do you return <b>400</b> instead of silently ignoring it?',
])}
${box('Suggested answers', `<p style="margin:0;font-size:19px"><b>1.</b> <code class="i">$ne</code>/<code class="i">$gt</code> login attempts get <b>400</b>, but passwords remain plaintext in DB (a leaked backup exposes all of them) and reset/search endpoints are still open — injection must be fixed per endpoint.</p>
<p style="margin:6px 0 0;font-size:19px"><b>2.</b> Store an indexed lowercase diacritic-stripped field <code class="i">tenKhongDau</code>; query <code class="i">{ tenKhongDau: { $regex: '^' + thoat(chuanHoa(q)) } }</code> (case-sensitive prefix uses the index!), cap length 40, <code class="i">.limit(20).maxTimeMS(200)</code> → ~1–2&nbsp;ms.</p>
<p style="margin:6px 0 0;font-size:19px"><b>3.</b> Bind a DTO containing only <code class="i">ten</code> and <code class="i">sdt</code> (<code class="i">@Size(max = 60)</code>) with <code class="i">@Valid @RequestBody</code>. Enable Jackson’s <code class="i">FAIL_ON_UNKNOWN_PROPERTIES</code> to return 400 (Spring’s default builder turns it off).</p>`, 'xanh')}`,
  },

  {
    t: 'Check yourself (interview questions)',
    giua: true,
    body: `
${steps([
  '“MongoDB doesn’t use SQL. Can it be injected — and what is the primary fix?”',
  '“Express 5 doesn’t parse query strings into objects. Does that make us safe?”',
  '“What does Mongoose ' + c('sanitizeFilter') + ' do, and why isn’t it enough on its own?”',
  '“How should a password-reset token be stored, checked, and guarded from ' + c('$regex') + '?”',
])}
${box('Answers', `<p style="margin:0;font-size:19px"><b>1.</b> <b>Yes:</b> if input becomes an <b>object</b>, it carries operators (<code class="i">$ne</code>, <code class="i">$gt</code>, <code class="i">$regex</code>, <code class="i">$where</code>); fix = type validation at the boundary, not string escaping.</p>
<p style="margin:6px 0 0;font-size:19px"><b>2.</b> <b>No:</b> JSON bodies still produce objects, and one line (<code class="i">app.set('query parser', 'extended')</code>) restores <code class="i">qs</code> — validate every input source.</p>
<p style="margin:6px 0 0;font-size:19px"><b>3.</b> Wraps <code class="i">$</code>-objects in <code class="i">$eq</code> inside Mongoose filters — does not protect the raw driver, update documents (<code class="i">$set</code>), or <code class="i">$regex</code> strings.</p>
<p style="margin:6px 0 0;font-size:19px"><b>4.</b> Random (≥ 128 bits), store only its hash with a short TTL, single-use; type-check as string first and return a uniform <b>400</b> on bad types.</p>`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `
${two(
  cot(
    `<ul style="font-size:21px;gap:8px">
<li><b>Queries are objects</b> ⇒ validate types at the boundary first</li>
<li>Never trust parser defaults (Express 5 <code class="i">simple</code> vs JSON bodies)</li>
<li>Hash passwords &amp; compare outside the query; hash expiring reset tokens</li>
<li>User <code class="i">$regex</code>: escape, <code class="i">^</code> anchor, length cap, <code class="i">maxTimeMS</code> (or search index)</li>
<li><b>Allowlist</b> writable fields; return short error codes</li>
<li><code class="i">sanitizeFilter</code> and <code class="i">--noscripting</code> are second nets, not the main defence</li>
</ul>`,
  ),
  bang(
    ['Term', 'Meaning'],
    [
      ['Operator injection', 'Sending {"$ne":…}, {"$regex":…} where a value was expected'],
      ['Oracle', 'Yes/no difference (status, text, time) leaking a secret'],
      ['ReDoS', 'Backtracking regex exhausting server CPU'],
      ['Mass assignment', 'Passing $set: req.body so clients edit role fields'],
      ['Allowlist', 'Listing permitted fields/ops (safer than a blocklist)'],
    ],
    { crit: true, co: 17 },
  ),
)}
${box('Next lesson', '<b>9.4 — Encryption &amp; auditing</b>: protecting data in transit and at rest, and recording who ran what.', 'lam')}`,
  },
]);
