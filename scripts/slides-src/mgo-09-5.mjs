/**
 * mgo-09-5 — MongoDB · Chapter 9 · Lesson 9.5 "Lab: break into a vulnerable API, then fix it".
 * Nguồn: ngu-canh/bai-web.html (phần ml-en & ml-vi). Mã và output đều lấy từ lượt chạy thật trong bài web.
 */
import { lamDeck, js, sql, term, bang, two, cot, box, steps, icards, iconSvg, vsd, flow, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-09-5',
  code: 'MGO 9.5',
  title: 'Lab: break into a vulnerable API, then fix it',
  sub: 'NoSQL injection · ReDoS · mass assignment · least-privilege MongoDB 8.0',
};

const IC = {
  target: iconSvg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', '#c0392b'),
  shield: iconSvg('<path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f'),
  lock: iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791'),
  chat: iconSvg('<path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 1 1 18 0z"/><path d="M9 11h6"/><path d="M9 15h4"/>', '#b85a2b'),
  key: iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9"/><path d="M17 6l3 3"/><path d="M14 9l2 2"/>', '#2f7d4f'),
  audit: iconSvg('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h6"/><path d="M9 16h6"/>', '#e08a1e'),
  code: iconSvg('<path d="M8 8l-4 4 4 4"/><path d="M16 8l4 4-4 4"/><path d="M14 5l-4 14"/>', '#336791'),
};

/* SVG 1 — Ẩn dụ đời thường: kiểm tra hai lớp khoá trước ngày khai trương. */
const auditSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="m1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m1g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="15" y="34" width="275" height="190" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <circle cx="152" cy="82" r="24" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <circle cx="149" cy="79" r="9" fill="none" stroke="#c0392b" stroke-width="2.5"/>
  <line x1="156" y1="86" x2="165" y2="95" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/>
  <text x="152" y="136" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Security Auditor</text>
  <text x="152" y="164" text-anchor="middle" font-size="17" fill="#555">tries every door &amp; lock</text>
  <text x="152" y="189" text-anchor="middle" font-size="16" fill="#777">= lab9-thu.mjs (15 checks)</text>

  <line x1="294" y1="129" x2="376" y2="129" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m1)"/>
  <text x="335" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">attack</text>

  <rect x="382" y="18" width="335" height="220" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <rect x="526" y="48" width="46" height="32" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <path d="M537,48 V40 a12,12 0 0 1 24,0 V48" fill="none" stroke="#e08a1e" stroke-width="3"/>
  <text x="549" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Layer 1 · Front Counter</text>
  <text x="549" y="140" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">= your Node.js API</text>
  <text x="549" y="170" text-anchor="middle" font-size="16" fill="#555">checks every field type &amp; length</text>
  <text x="549" y="194" text-anchor="middle" font-size="16" fill="#555">allowlists updates · hides stacks</text>
  <text x="549" y="218" text-anchor="middle" font-size="16" fill="#555">hashes passwords &amp; reset codes</text>

  <line x1="721" y1="129" x2="799" y2="129" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m1g)"/>
  <text x="760" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">min keys</text>

  <rect x="805" y="34" width="290" height="190" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <circle cx="950" cy="80" r="22" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="950" cy="80" r="7" fill="#2f7d4f"/>
  <line x1="950" y1="58" x2="950" y2="102" stroke="#2f7d4f" stroke-width="2"/>
  <line x1="928" y1="80" x2="972" y2="80" stroke="#2f7d4f" stroke-width="2"/>
  <text x="950" y="134" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Layer 2 · Steel Vault</text>
  <text x="950" y="160" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">= hardened MongoDB</text>
  <text x="950" y="188" text-anchor="middle" font-size="16" fill="#555">--auth · --noscripting · no zlib</text>
  <text x="950" y="210" text-anchor="middle" font-size="16" fill="#555">lab9Api: find / insert / update only</text>

  <text x="555" y="264" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Defense in depth: even if one front-counter check slips, the vault still limits the blast radius.</text>
</svg>`;

/* SVG 2 — Kiến trúc phòng lab: bản ngây thơ (2/15) vs bản đã vá (15/15). */
const archSvg = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs>
    <marker id="mr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="8" width="1098" height="142" rx="14" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="26" y="36" font-size="18" font-weight="800" fill="#a52a1d">1. BEFORE — Vulnerable baseline (2/15)</text>
  <rect x="26" y="50" width="225" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="138" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">lab9-thu.mjs</text>
  <text x="138" y="114" text-anchor="middle" font-size="16" fill="#555">attack + audit suite</text>
  <line x1="255" y1="92" x2="345" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#mr)"/>
  <text x="300" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">:47091</text>
  <rect x="352" y="50" width="295" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="499" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">lab9-ngay-tho.mjs</text>
  <text x="499" y="114" text-anchor="middle" font-size="16" fill="#555">raw req.body · plaintext pw</text>
  <line x1="651" y1="92" x2="742" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#mr)"/>
  <text x="696" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">no auth</text>
  <rect x="748" y="50" width="336" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="916" y="84" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">mgo-lab (:47017)</text>
  <text x="916" y="114" text-anchor="middle" font-size="16" fill="#555">open DB · JS on · zlib on</text>

  <rect x="6" y="166" width="1098" height="144" rx="14" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="26" y="194" font-size="18" font-weight="800" fill="#1f6b40">2. AFTER — Your hardened delivery (15/15)</text>
  <rect x="26" y="208" width="225" height="86" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="138" y="242" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">lab9-thu.mjs</text>
  <text x="138" y="272" text-anchor="middle" font-size="16" fill="#555">same 15 checks</text>
  <line x1="255" y1="251" x2="345" y2="251" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg)"/>
  <text x="300" y="239" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">:47092</text>
  <rect x="352" y="208" width="295" height="86" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="499" y="242" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">lab9-giai.mjs</text>
  <text x="499" y="272" text-anchor="middle" font-size="16" fill="#555">types · scrypt · allowlist</text>
  <line x1="651" y1="251" x2="742" y2="251" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg)"/>
  <text x="696" y="239" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">lab9Api</text>
  <rect x="748" y="208" width="336" height="86" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="916" y="242" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">mgo-lab9 (:47093)</text>
  <text x="916" y="272" text-anchor="middle" font-size="16" fill="#555">--auth · --noscripting · no zlib</text>
</svg>`;

/* SVG 3 — Luồng tấn công chèn toán tử $ne / $regex vào đăng nhập. */
const injectSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs><marker id="mi" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="14" width="332" height="190" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="174" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1. Attacker JSON body</text>
  <text x="24" y="84" font-size="16" font-family="Menlo,monospace" fill="#262626">{ "email": "admin@ctshop.vn",</text>
  <text x="24" y="114" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">  "matKhau": { "$ne": null } }</text>
  <text x="174" y="160" text-anchor="middle" font-size="16" fill="#555">express.json() parses nested</text>
  <text x="174" y="184" text-anchor="middle" font-size="16" fill="#555">JSON directly into an object</text>

  <line x1="344" y1="109" x2="394" y2="109" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mi)"/>

  <rect x="400" y="14" width="338" height="190" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="569" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Naive MongoDB query</text>
  <text x="420" y="82" font-size="16" font-family="Menlo,monospace" fill="#262626">users.findOne({</text>
  <text x="420" y="108" font-size="16" font-family="Menlo,monospace" fill="#262626">  email: "admin@ctshop.vn",</text>
  <text x="420" y="134" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">  matKhau: { $ne: null } })</text>
  <text x="569" y="176" text-anchor="middle" font-size="16" fill="#555">Any non-null password matches!</text>

  <line x1="742" y1="109" x2="792" y2="109" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mi)"/>

  <rect x="798" y="14" width="304" height="190" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="950" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">3. Admin takeover</text>
  <text x="950" y="92" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">200 OK</text>
  <text x="950" y="128" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">{ token, vaiTro: "admin" }</text>
  <text x="950" y="170" text-anchor="middle" font-size="16" fill="#555">Also leaks all orders on /tra-cuu</text>
</svg>`;

/* SVG 4 — Oracle đặt lại mật khẩu ($regex ^k) vs SHA-256 + hạn 15 phút. */
const oracleSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <rect x="6" y="8" width="535" height="194" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ Naive: Regex Oracle leaks code char-by-char</text>
  <text x="28" y="74" font-size="16" font-family="Menlo,monospace" fill="#262626">{ token: { "$regex": "^k" } }</text>
  <text x="360" y="74" font-size="16" font-family="Menlo,monospace" fill="#262626">→ <tspan fill="#c0392b" font-weight="700">200</tspan></text>
  <text x="28" y="102" font-size="16" font-family="Menlo,monospace" fill="#262626">{ token: { "$regex": "^k7" } }</text>
  <text x="360" y="102" font-size="16" font-family="Menlo,monospace" fill="#262626">→ <tspan fill="#c0392b" font-weight="700">200</tspan></text>
  <text x="28" y="130" font-size="16" font-family="Menlo,monospace" fill="#262626">{ token: { "$regex": "^k7Q" } }</text>
  <text x="360" y="130" font-size="16" font-family="Menlo,monospace" fill="#262626">→ <tspan fill="#c0392b" font-weight="700">200</tspan></text>
  <text x="273" y="168" text-anchor="middle" font-size="16" fill="#555">12 chars guessed one at a time → steals MA_DAT_LAI</text>
  <text x="273" y="190" text-anchor="middle" font-size="16" fill="#777">and no expiry date on resetToken!</text>

  <rect x="569" y="8" width="535" height="194" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Fixed: String check + SHA-256 + 15m expiry</text>
  <text x="590" y="74" font-size="16" font-family="Menlo,monospace" fill="#262626">chuoi(req.body?.token, 'token', 64) → <tspan fill="#1f6b40" font-weight="700">400</tspan></text>
  <text x="590" y="102" font-size="16" font-family="Menlo,monospace" fill="#262626">resetBam: sha(token)</text>
  <text x="808" y="102" font-size="16" font-family="Menlo,monospace" fill="#555">// exact hash match</text>
  <text x="590" y="130" font-size="16" font-family="Menlo,monospace" fill="#262626">resetHet: { $gt: new Date() }, { _id: 1 }</text>
  <text x="836" y="168" text-anchor="middle" font-size="16" fill="#555">Object rejected at door · raw code never stored</text>
  <text x="836" y="190" text-anchor="middle" font-size="16" fill="#777">Real MA_DAT_LAI still returns 200 within 15 min</text>
</svg>`;

/* SVG 5 — ReDoS backtracking trên 300 đơn "aaaa…!" + lỗi wildcard "a.". */
const redosSvg = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <rect x="8" y="8" width="548" height="220" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="282" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1. Catastrophic backtracking (ReDoS)</text>
  <text x="282" y="68" text-anchor="middle" font-size="17" fill="#404040">Pattern <tspan font-family="Menlo,monospace" font-weight="700" fill="#c0392b">(a+)+$</tspan> against 300 orders of customer 3:</text>
  <rect x="34" y="84" width="440" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="254" y="110" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">a a a a a a a a a a a a a a a a a a a a</text>
  <rect x="480" y="84" width="48" height="40" rx="8" fill="#c0392b"/>
  <text x="504" y="111" text-anchor="middle" font-size="22" font-family="Menlo,monospace" font-weight="800" fill="#fff">!</text>
  <text x="282" y="154" text-anchor="middle" font-size="17" fill="#555">Tries 2²⁰ ≈ 1,048,576 ways to split the a's before failing on "!"</text>
  <rect x="34" y="170" width="494" height="42" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="281" y="197" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">300 docs = 698 ms · 3 million docs = hours of CPU!</text>

  <rect x="576" y="8" width="526" height="220" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="839" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Unescaped wildcard bug</text>
  <text x="839" y="72" text-anchor="middle" font-size="17" fill="#404040">User searches literal text <tspan font-family="Menlo,monospace" font-weight="700" fill="#336791">q = "a."</tspan></text>
  <rect x="602" y="90" width="474" height="54" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="839" y="114" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Naive: "." means ANY character</text>
  <text x="839" y="136" text-anchor="middle" font-size="16" fill="#555">Matches all 300 "aaaa…!" orders (expected: 0)</text>
  <rect x="602" y="158" width="474" height="54" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="839" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Escaped: "\\." matches a real dot</text>
  <text x="839" y="204" text-anchor="middle" font-size="16" fill="#555">"a." → 0 results · "Giày" → 1 result · "(a+)+$" &lt; 100 ms</text>
</svg>`;

/* SVG 6 — Tách quyền MongoDB: quantri (seed/index) vs lab9Api (find/insert/update). */
const rbacSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="mo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="mg2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="10" width="330" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="173" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Admin / Seed step (short-lived)</text>
  <text x="173" y="66" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">quantri (role: root)</text>
  <text x="173" y="94" text-anchor="middle" font-size="16" fill="#555">drop · seed · TTL &amp; unique index → close</text>

  <rect x="8" y="134" width="330" height="106" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="173" y="162" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Running API (lab9-giai.mjs)</text>
  <text x="173" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#262626">lab9Api (role: lab9Ung)</text>
  <text x="173" y="218" text-anchor="middle" font-size="16" fill="#555">appName: lab9-api · seen in currentOp</text>

  <line x1="342" y1="63" x2="422" y2="80" stroke="#e08a1e" stroke-width="3" marker-end="url(#mo)"/>
  <line x1="342" y1="187" x2="422" y2="170" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg2)"/>

  <rect x="430" y="10" width="672" height="230" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="766" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">mgo-lab9 (127.0.0.1:47093) — Hardened MongoDB 8.0</text>
  <rect x="446" y="58" width="308" height="122" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="600" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Allowed for lab9Api</text>
  <text x="468" y="114" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">✓ find   (db: lab9)</text>
  <text x="468" y="140" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">✓ insert (db: lab9)</text>
  <text x="468" y="166" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">✓ update (db: lab9)</text>

  <rect x="772" y="58" width="314" height="122" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="929" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Denied for lab9Api</text>
  <text x="790" y="114" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">✗ remove · dropCollection</text>
  <text x="790" y="140" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">✗ dropDatabase · collMod</text>
  <text x="790" y="166" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">✗ createIndex · createUser</text>

  <rect x="446" y="192" width="640" height="36" rx="8" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="766" y="216" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">--auth · --noscripting · compressors: snappy,zstd</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 9 — Security', bai: '9.5' }, [
  {
    cover: true,
    t: 'Lab: break into a vulnerable<br>API, then fix it',
    sub: 'Attack CT Shop’s order API on 127.0.0.1, read 13 failures,<br>and harden both the Node.js API and MongoDB 8.0 to 15/15.',
  },

  {
    t: 'What you will do in this lab',
    body: `${icards([
      [IC.target, '1. Attack the naive API', 'Run the automated test suite against CT Shop’s rushed order API and read all <b>13 failures</b> (score: 2/15).'],
      [IC.shield, '2. Close all 9 API holes', 'Block operator injection, reset-token oracles, ReDoS regexes, mass assignment, and stack-trace leaks.'],
      [IC.lock, '3. Harden MongoDB 8.0', 'Enable <b>--auth</b>, disable server-side JS and <b>zlib</b>, separate admin seeding, and run with least privilege.'],
      [IC.chat, '4. Defend every choice', 'Score <b>15/15</b> (10/10 rubric) and answer 5 security-review defence questions like a real pre-launch audit.'],
    ], 2, { fs: 20 })}
${box('Safety boundary', 'Everything runs strictly on ' + c('127.0.0.1') + ' against Docker containers you own (' + c('mgo-lab') + ' and ' + c('mgo-lab9') + '). Never run attack scripts against systems you do not own.', 'lam')}`,
  },

  {
    t: 'Everyday example first: a pre-opening security audit',
    body: `${auditSvg()}
${two(
  box('Why break it first?', 'Seeing a real exploit return an <b>admin token</b> or <b>698 ms</b> stall turns abstract security rules into concrete failures you can verify.', ''),
  box('Why fix both layers?', 'App validation stops bad input at the door; MongoDB hardening keeps a bug from dropping databases or running server-side code.', 'xanh'),
)}`,
  },

  {
    t: 'Lab architecture: naive baseline vs. hardened delivery',
    body: `${archSvg()}
${two(
  box('Starter files in _demo/node', c('lab9-du-lieu.mjs') + ' (shared seed)<br>' + c('lab9-ngay-tho.mjs') + ' (vulnerable API)<br>' + c('lab9-thu.mjs') + ' (15-check suite)', 'lam'),
  box('Files you deliver', c('lab9-may-chu.sh') + ' (locked ' + c('mgo-lab9') + ' server) + ' + c('lab9-giai.mjs') + ' (fixed API). <b>Restart API</b> before each run to reseed.', 'xanh'),
)}`,
  },

  {
    t: 'Shared seed data & the 6 endpoints under review',
    body: `${bang(['Endpoint', 'Auth', 'Purpose in CT Shop', 'Naive vulnerability'], [
      [c('POST /dang-ky'), 'Guest', 'Register a customer account', 'Spreads raw ' + c('req.body') + '; plaintext password'],
      [c('POST /dang-nhap'), 'Guest', 'Log in → receive session token', 'Accepts ' + c('{"$ne":null}') + ' & ' + c('$regex') + ' objects'],
      [c('POST /quen-mat-khau/kiem'), 'Guest', 'Check if a reset code is valid', 'Oracle via ' + c('{"$regex":"^k"}') + '; no expiry'],
      [c('POST /tra-cuu'), 'Guest', 'Look up 1 order (phone + code)', c('maDon:{"$ne":null}') + ' dumps all orders'],
      [c('GET /don/tim?q=…'), 'Token', 'Search own orders by product', 'Unescaped ' + c('$regex') + ' → ReDoS + wildcard'],
      [c('PATCH /don/:ma'), 'Token', 'Edit order note (' + c('ghiChu') + ')', c('$set: req.body') + ' overwrites ' + c('trangThai')],
    ], { co: 19, crit: true })}
${box('Shared seed (' + c('lab9-du-lieu.mjs') + ')', '3 accounts (<b>admin@ctshop.vn</b> with pending reset code ' + c('k7Qm2xR9vL4p') + ', <b>an@vd.vn</b>, <b>binh@vd.vn</b>) · 3 real orders (' + c('DH001') + '–' + c('DH003') + ') · <b>300 orders</b> (' + c('DX000') + '–' + c('DX299') + ') of customer 3 named ' + c("'a'.repeat(20) + '!'") + '.', 'lam')}`,
  },

  {
    t: 'Step 1: attack the naive API (score: 2/15)',
    body: `${sql(`cd _demo
node node/lab9-ngay-tho.mjs &                                 # 127.0.0.1:47091
node node/lab9-thu.mjs http://127.0.0.1:47091 "mongodb://127.0.0.1:47017/?directConnection=true"`, { lang: 'bash', sm: true })}
${term(`✔ A1 đăng nhập đúng ⇒ 200 + token
✘ A2 matKhau {"$ne":null} ⇒ bị từ chối, không token  ← 200 {"token":"5c7bbf94…","vaiTro":"admin"}
✘ A4 mã đặt lại {"$regex":"^k"} ⇒ 400; mã thật ⇒ 200  ← 200 / 200
✘ A5 tra cứu maDon {"$ne":null} ⇒ không lộ đơn  ← 200 [{"_id":"DH001","khach":2,"sdt":"0901000002",…
✘ A6 tìm "(a+)+$" < 100 ms; "a." là chữ thường  ← (a+)+$ 200 698 ms · a. 300 · Giày 1
✘ A7 PATCH trangThai ⇒ 400; ghiChu ⇒ 200; đơn người khác ⇒ 404  ← 200 / 200 / 404
✔ A8 đăng ký gửi kèm vaiTro admin ⇒ vẫn là khach, đăng nhập được
✘ A9 JSON hỏng ⇒ 400, không lộ stack/đường dẫn  ← 500 {"loi":"Expected double-quoted…","stack":"SyntaxErr
✘ D1 không tài liệu users nào chứa mật khẩu thô  ← 4/4 tài liệu lộ: admin@ctshop.vn, an@vd.vn, …
✘ D2 DH001 vẫn CHO_THANH_TOAN sau A7  ← DA_THANH_TOAN
✘ S1 client không mật khẩu bị từ chối  ← đọc được danh sách database
…
ĐIỂM: 2/15`, { sm: true, title: 'terminal · real run against naive API', hl: [2, 5, 9, 13] })}
${box('Reading the report', 'Only <b>A1</b> and <b>A8</b> pass. Every <b>✘</b> shows what the attacker stole: admin tokens, all orders for a phone, 698 ms regex lag, forged payment status, plaintext passwords, stack traces, and an open DB.', 'do2')}`,
  },

  {
    t: 'The 15 checks & 10-point rubric',
    body: `${bang(['Points', 'Checks', 'Layer', 'What passing proves'], [
      ['1', 'A2 + A3', 'API', 'Operator injection on login is blocked at the door'],
      ['1', 'A4', 'API', 'Reset code: no regex oracle, real code still returns 200'],
      ['1', 'A5', 'API', 'Guest lookup leaks nothing on object; exact lookup works'],
      ['1', 'A6', 'API', 'Regex is literal and bounded (&lt; 100 ms); Vietnamese search works'],
      ['1', 'A7 + D2', 'API + Data', 'Customer cannot edit status, can edit note; ownership enforced'],
      ['0.5 + 0.5', 'A8 · A9', 'API', 'Register ignores ' + c('vaiTro') + ' · malformed JSON returns clean 400'],
      ['1', 'D1', 'Data', 'Zero plaintext passwords in any ' + c('users') + ' document'],
      ['1 + 1', 'S1 · S2', 'Server', 'Anonymous clients refused · ' + c('--noscripting') + ' and no ' + c('zlib')],
      ['1', 'S3 + S4', 'Server', 'Least-privilege ' + c('lab9Api') + ' account, actively used in ' + c('currentOp')],
    ], { co: 17, crit: true, hl: [0, 6, 8] })}
${box('Gate rule: A1 (normal login works)', 'If <b>A1</b> fails, the entire submission scores <b>0</b> — a locked-down API that real customers cannot log into is not a valid fix.', 'do2')}`,
  },

  {
    t: 'Attack 1: NoSQL operator injection (A2, A3, A5)',
    body: `${injectSvg()}
${two(
  cot(
    js(`// lab9-ngay-tho.mjs (vulnerable)
const u = await users.findOne({
  email: req.body.email,
  matKhau: req.body.matKhau,
});
const ds = await don.find({
  sdt: req.body.sdt,
  _id: req.body.maDon,
}).toArray();`, { sm: true, hl: [3, 4, 8] }),
  ),
  cot(
    box('3 attacks that walk right in', `<ul style="font-size:18px;margin:4px 0 0;gap:5px">
<li><b>A2:</b> ${c('{email:"admin@ctshop.vn", matKhau:{$ne:null}}')} → admin</li>
<li><b>A3:</b> ${c('{email:{$regex:"^adm"}, matKhau:{$gt:""}}')} → admin</li>
<li><b>A5:</b> ${c('{sdt:"0901000002", maDon:{$ne:null}}')} → all orders</li>
</ul>`, 'do2'),
    box('Root cause', 'JavaScript has no runtime type check: passing raw ' + c('req.body') + ' fields lets JSON objects become MongoDB operators.', ''),
  ),
  'r46',
)}`,
  },

  {
    t: 'Fix 1: type guard, scrypt hashing & minimal projection',
    body: `${js(`const bam = (mk, muoi = randomBytes(16)) =>
  \`\${muoi.toString('hex')}:\${scryptSync(mk, muoi, 32).toString('hex')}\`;
const dung = (mk, luu) => { const [m, h] = String(luu).split(':');
  return !!h && timingSafeEqual(scryptSync(mk, Buffer.from(m, 'hex'), 32), Buffer.from(h, 'hex')); };
const chuoi = (v, ten, max = 200) => {
  if (typeof v !== 'string' || !v || v.length > max) throw new LoiVao(ten); return v; };
app.post('/dang-nhap', async (req, res) => {
  const email = chuoi(req.body?.email, 'email'), mk = chuoi(req.body?.matKhau, 'matKhau');
  const u = await users.findOne({ email });
  if (!u || !dung(mk, u.matKhauBam)) return res.status(401).json({ loi: 'sai-thong-tin' });
  const token = randomBytes(16).toString('hex');
  await phien.insertOne({ token, uid: u._id, tao: new Date() });
  res.json({ token, vaiTro: u.vaiTro });
});`, { sm: true, hl: [6, 8, 9, 10] })}
${two(
  box('Password never enters the query (D1)', 'Query only by validated string ' + c('email') + '; compare salted <b>scrypt</b> hash in Node using ' + c('timingSafeEqual') + ' — closes A2, A3, and D1 together.', 'xanh'),
  box('Guest lookup /tra-cuu (A5)', 'Validate both ' + c('sdt') + ' and ' + c('maDon') + ' with ' + c('chuoi()') + '; use ' + c('findOne') + ' + ' + c('projection: { sdt: 0, khach: 0 }') + ' to return at most 1 order with minimal fields.', 'lam'),
)}`,
  },

  {
    t: 'Reset-code oracle (A4): SHA-256 vs. scrypt',
    body: `${oracleSvg()}
${bang(['Property', 'User password (matKhauBam)', 'Reset code (resetBam)'], [
  ['Entropy source', 'Chosen by humans — short, guessable', 'Random value (72+ bits, e.g. ' + c('k7Qm2xR9vL4p') + ')'],
  ['Hash algorithm', '<b>scrypt</b> + 16-byte random salt (slow)', '<b>SHA-256</b> (fast — brute-forcing 72 bits is infeasible)'],
  ['Lifetime', 'Long-lived until user changes it', 'Short window: ' + c('resetHet: now + 15 min')],
  ['Verification', 'Compare in app via ' + c('timingSafeEqual'), 'Exact lookup by ' + c('resetBam') + ' + ' + c('$gt: new Date()')],
], { co: 18, crit: true })}`,
  },

  {
    t: 'Attack 3: ReDoS & unescaped regex search (A6)',
    body: `${redosSvg()}
${two(
  js(`// lab9-ngay-tho.mjs
app.get('/don/tim', canDangNhap,
  async (req, res) => {
    res.json(await don.find({
      khach: req.uid,
      sp: { $regex: req.query.q },
    }).toArray());
  });`, { sm: true, hl: [6] }),
  cot(
    term(`✘ A6 tìm "(a+)+$" < 100 ms; "a." là chữ thường (0 kết quả); "Giày" ⇒ 1
  ← (a+)+$ 200 698 ms · a. 300 · Giày 1`, { sm: true, title: 'real failure on 300 seeded orders', hl: [2] }),
    box('Scale warning (Defence Q3)', 'At ~2 ms per doc, <b>300</b> docs cost 698 ms — on <b>3 million</b> docs, one unguarded request burns <b>hours of CPU</b>.', 'do2'),
  ),
  'r46',
)}`,
  },

  {
    t: 'Fix 3: escape regex, limit & maxTimeMS (A6)',
    body: `${js(`const thoat = (s) => s.replace(/[.*+?^\${}()|[\\]\\\\]/g, '\\\\$&');

app.get('/don/tim', canDangNhap, async (req, res) => {
  const q = chuoi(req.query.q, 'q', 40);
  res.json(await don
    .find({ khach: req.uid, sp: { $regex: thoat(q), $options: 'i' } })
    .limit(50).maxTimeMS(200).toArray());
});`, { hl: [1, 4, 6, 7] })}
${steps([
  '<b>Escape metacharacters</b> (' + c('thoat(q)') + '): turns ' + c('(a+)+$') + ' and ' + c('a.') + ' into plain literal text — zero backtracking, ' + c('a.') + ' returns 0.',
  '<b>Cap input length</b> (' + c('max = 40') + ') & <b>case-insensitive</b> (' + c("$options: 'i'") + '): Vietnamese search ' + c('Giày') + ' returns 1.',
  '<b>Bound output & CPU</b> (' + c('.limit(50).maxTimeMS(200)') + '): worst case aborts at 200 ms (Mongo code 50 → HTTP ' + c('503') + ').',
])}`,
  },

  {
    t: 'Mass assignment & unsafe errors (A7–A9, D2)',
    body: `${vsd(
      js(`// PATCH /don/:ma — overwrites ANY field!
await don.findOneAndUpdate(
  { _id: req.params.ma, khach: req.uid },
  { $set: req.body }, ...);
// POST /dang-ky — spreads raw req.body
await users.insertOne({
  _id: Date.now(), ...req.body, vaiTro: 'khach',
});
// Error handler — leaks message & stack!
app.use((err, req, res, next) =>
  res.status(500).json({ loi: err.message,
    stack: err.stack }));`, { sm: true, hl: [4, 7, 11, 12] }),
      js(`// PATCH /don/:ma — allowlist (ghiChu only)
const la = Object.keys(b).filter(k=>k!=='ghiChu');
if (la.length) return res.status(400).json(…);
const g = chuoi(b.ghiChu, 'ghiChu', 300);
await don.findOneAndUpdate({ khach: req.uid,
  _id: chuoi(req.params.ma, 'ma', 20) },
  { $set: { ghiChu: g } });
// /dang-ky picks fields · json({ limit: '10kb' })
if (err instanceof LoiVao) return res.status(400)…
if (err?.type === 'entity.parse.failed') // → 400
if (err?.code === 50) // → 503; 11000 → 409
console.error(err); res.status(500).json({ loi });`, { sm: true, hl: [2, 3, 7, 9, 10] }),
      '✗ Naive (A7, A9, D2 fail)',
      '✓ Fixed (A7, A8, A9, D2 pass)',
    )}
${box('Ownership & honesty check', 'In ' + c('PATCH /don/:ma') + ', filtering by ' + c('{ _id, khach: req.uid }') + ' guarantees An’s request on Bình’s ' + c('DH002') + ' returns <b>404</b>, and ' + c('DH001') + ' stays ' + c('CHO_THANH_TOAN') + ' (D2).', 'xanh')}`,
  },

  {
    t: 'Hardening MongoDB 8.0: flags & least privilege (S1–S4)',
    body: `${rbacSvg()}
${icards([
  [IC.lock, '--auth + env passwords', 'Refuses anonymous clients (S1). Passwords come from ' + c('LAB9_ADMIN_PW') + ' / ' + c('LAB9_API_PW') + ', never hardcoded.'],
  [IC.shield, '--noscripting & no zlib', 'Blocks server-side ' + c('$where') + ' JS and removes ' + c('zlib') + ' compression (CVE-2025-14847) via ' + c('snappy,zstd') + ' (S2).'],
  [IC.key, 'Why no remove / index?', 'Sessions expire automatically via a <b>TTL index</b> run by MongoDB; indexes are created once by admin seeding (S3–S4).'],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Server script & separated seeding (solution code)',
    body: `${two(
      cot(
        `<div class="tcap" style="font-size:18px">lab9-may-chu.sh — locked server + custom role</div>`,
        sql(`docker run -d --name mgo-lab9 \\
  -p 127.0.0.1:47093:27017 mongo:8.0 \\
  mongod --auth --bind_ip_all --noscripting \\
  --networkMessageCompressors snappy,zstd
# Localhost exception inside container → admin
docker exec -e PW="$LAB9_ADMIN_PW" mgo-lab9 \\
  mongosh --quiet admin --eval 'db.createUser({
    user:"quantri", pwd:process.env.PW, roles:["root"]})'
# Custom role lab9Ung (find/insert/update only)
db.createRole({ role: "lab9Ung", roles: [],
  privileges: [{
    resource: { db: "lab9", collection: "" },
    actions: ["find", "insert", "update"] }] });`, { lang: 'bash', sm: true, hl: [3, 4, 13] }),
      ),
      cot(
        `<div class="tcap" style="font-size:18px">lab9-giai.mjs — admin seed, then lab9Api runtime</div>`,
        js(`if (process.env.LAB9_SEED_URI) {
  const sc = new MongoClient(process.env.LAB9_SEED_URI);
  const sdb = sc.db('lab9');
  await napDuLieu(sdb, (mk) =>
    ({ matKhauBam: bam(mk) }));
  await sdb.collection('users').updateOne({ _id: 1 },
    { $set: { resetBam: sha(MA_DAT_LAI),
      resetHet: new Date(Date.now() + 15 * 60_000) } });
  await sdb.collection('phien').createIndex(
    { tao: 1 }, { expireAfterSeconds: 3600 });
  await sdb.collection('users').createIndex(
    { email: 1 }, { unique: true });
  await sc.close(); }`, { sm: true, hl: [1, 9, 10, 13] }),
      ),
    )}
${box('Fail fast on missing URI', 'Notice ' + c("new MongoClient(process.env.LAB9_URI, { appName: 'lab9-api' })") + ' has <b>no fallback default</b>: if ' + c('LAB9_URI') + ' is missing, the API crashes immediately instead of silently connecting to an open lab server.', 'xanh')}`,
  },

  {
    t: 'Step 2: verify with tu-kiem.js and lab9-thu.mjs (15/15)',
    body: `${term(`LỖI  bindIp                     *  ⇒ nghe mọi giao diện, chỉ an toàn nếu tầng ngoài chặn
OK   security.authorization     enabled
OK   CVE-2025-14847             bản 8.0.38, vá từ 8.0.17
OK   net.compression            snappy,zstd
OK   javascriptEnabled          false
LỖI  net.tls.mode               disabled`, { sm: true, title: 'terminal · tu-kiem.js on mgo-lab9 (:47093)', hl: [2, 3, 4, 5] })}
${term(`✔ A1 đăng nhập đúng ⇒ 200 + token
✔ A2 matKhau {"$ne":null} ⇒ bị từ chối, không token
…
✔ A6 tìm "(a+)+$" < 100 ms; "a." là chữ thường (0 kết quả); "Giày" ⇒ 1
✔ A7 PATCH trangThai ⇒ 400; ghiChu ⇒ 200; đơn người khác ⇒ 404
…
✔ D1 không tài liệu users nào chứa mật khẩu thô
✔ S3 user lab9Api có find/insert/update, KHÔNG có quyền xoá collection/index/user
ĐIỂM: 15/15`, { sm: true, title: 'terminal · lab9-thu.mjs on fixed API (:47092) + mgo-lab9 (:47093)', hl: [9] })}
${box('About the two LỖI lines in tu-kiem (Defence Q5)', c('bindIp *') + ' is safe inside Docker because the host only publishes ' + c('127.0.0.1:47093') + '; on a real VM, bind only ' + c('127.0.0.1') + ' + private NIC. TLS is added in Extension 1.', 'lam')}`,
  },

  {
    t: 'Common traps — and the team rules that stop them',
    giua: true,
    body: `${vsd(
      `<ul style="font-size:19px;margin:4px 0 0;gap:7px">
<li><b>Fix login only:</b> a teammate adds a new endpoint tomorrow passing raw ${c('req.body')} into ${c('find()')} — same bug returns!</li>
<li><b>Keep a fallback URI:</b> ${c('LAB9_URI ?? "mongodb://127.0.0.1:47017"')} silently connects to an unlocked server in prod.</li>
<li><b>Secrets in CLI / scripts:</b> ${c('mongosh -p mypass')} leaks passwords in ${c('ps')} and Git history.</li>
<li><b>Share admin credentials:</b> running the API as ${c('quantri')} lets one bug drop the whole database.</li>
</ul>`,
      `<ul style="font-size:19px;margin:4px 0 0;gap:7px">
<li><b>Review + lint rule:</b> every input goes through a typed schema/helper (${c('chuoi()')}); never pass raw ${c('req.body')} into queries.</li>
<li><b>Fail fast:</b> require ${c('process.env.LAB9_URI')} with no default — crash on startup if misconfigured.</li>
<li><b>Env-injected secrets:</b> generate with ${c('openssl rand')}, pass via ${c('docker exec -e PW=…')}, never commit.</li>
<li><b>Separate duties:</b> admin runs migrations/seeding once; runtime API uses ${c('lab9Api')} (${c('find/insert/update')}).</li>
</ul>`,
      '✗ Traps that reopen holes',
      '✓ Production habits',
    )}
${box('Defence Q1 takeaway', 'Security is a <b>codebase rule</b>, not a one-time patch: enforce typed validation in code review and linting so new endpoints stay safe.', 'lam')}`,
  },

  {
    t: 'Going further: 3 production extensions',
    body: `${flow([
      { t: 'Lab baseline', s: '15/15 · 4/6 tu-kiem', mau: '#336791' },
      { t: '+ TLS & bindIp', s: '6/6 tu-kiem OK', mau: '#2f7d4f' },
      { t: '+ Audit log', s: 'insert-only in tx', mau: '#e08a1e' },
      { t: '+ Typed DTOs', s: 'Spring Boot (8.5)', mau: '#b85a2b' },
    ], { h: 106, fs: 21 })}
${icards([
      [IC.lock, '1. Add TLS → 6/6 OK', 'Reuse the Lesson 9.4 local CA on ' + c('mgo-lab9') + ' so ' + c('tu-kiem.js') + ' flips ' + c('net.tls.mode') + ' from LỖI to <b>OK</b> (6/6 on a VM with private bindIp).'],
      [IC.audit, '2. Insert-only audit log', 'Log who, what, before, and after on every ' + c('PATCH') + ' inside the same transaction; grant ' + c('lab9Api') + ' <b>insert-only</b> on the audit collection.'],
      [IC.code, '3. Spring Boot DTOs', 'Port the fixed API to Java/Spring Boot (Lesson 8.5) and re-run ' + c('lab9-thu.mjs') + ' — typed DTOs reject ' + c('{"$ne":null}') + ' automatically.'],
    ], 3, { fs: 19 })}
${box('Real-world CVE spotlight: CVE-2025-14847', 'Our ' + c('tu-kiem.js') + ' run verified <b>MongoDB 8.0.38</b> (patched since <b>8.0.17</b>) and disabled <b>zlib</b> (' + c('snappy,zstd') + '). Server patching + minimal network attack surface protect you even before application code executes.', 'lam')}`,
  },

  {
    t: 'Check yourself — security review defence',
    to: true,
    giua: true,
    body: `<ol>
<li>Login rejects objects now — where could operator injection reappear tomorrow, and what <b>code-review rule</b> prevents it?</li>
<li>Why does ${c('lab9Api')} have no ${c('remove')} and no ${c('createIndex')} — and how do old sessions in ${c('phien')} get cleaned up?</li>
<li>Why is fast <b>SHA-256</b> acceptable for ${c('resetToken')}, while user passwords require slow salted <b>scrypt</b>?</li>
</ol>
${box('Answers', '<b>1)</b> Any new route putting raw ' + c('req.body') + ' into a filter/update — rule: all inputs go through a typed helper/schema, enforced in review & lint. <b>2)</b> MongoDB’s own <b>TTL index</b> (created by the admin seed/migration step) expires sessions automatically; the API never drops or deletes. <b>3)</b> Reset tokens are high-entropy random values (72+ bits, unguessable); human passwords are short and predictable, so they need a slow salted hash.', 'xanh')}`,
  },

  {
    t: 'Summary — from 2/15 to 15/15',
    body: `${flow([
      { t: '1. Attack', s: 'lab9-thu → 2/15', mau: '#c0392b' },
      { t: '2. Validate & Hash', s: 'types · scrypt · escape', mau: '#e08a1e' },
      { t: '3. Harden DB', s: 'auth · no JS · lab9Api', mau: '#336791' },
      { t: '4. Verify', s: 'tu-kiem + 15/15', mau: '#2f7d4f' },
    ], { h: 120, fs: 21 })}
<ul style="font-size:21px;gap:6px">
<li><b>Validate every input type</b> before it touches a filter or update — never pass raw ${c('req.body')} or ${c('req.query')}</li>
<li><b>Hash secrets appropriately</b>: slow salted <b>scrypt</b> + ${c('timingSafeEqual')} for passwords; <b>SHA-256</b> + expiry for random reset codes</li>
<li><b>Defend regex & writes</b>: escape user text, cap length, set ${c('.limit(50).maxTimeMS(200)')}, allowlist ${c('PATCH')} fields, hide stack traces</li>
<li><b>Lock MongoDB 8.0</b>: ${c('--auth')}, ${c('--noscripting')}, ${c('snappy,zstd')}, admin-only seeding, runtime API on least-privilege ${c('lab9Api')}</li>
</ul>
${box('Chapter 9 complete', 'You attacked a live vulnerable API, fixed every layer, and proved 15/15 on real containers. Try the TLS, audit-log, and Spring Boot extensions next — <b>cuongthai.com/courses/mongodb</b>', 'lam')}`,
  },
]);
