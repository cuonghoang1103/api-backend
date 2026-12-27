/**
 * sb-09-2 — Spring Boot · Chapter 9 · Lesson 9.2 "Password hashing with PasswordEncoder".
 * Source: ngu-canh/bai-web.html. Real runs: c9.c.Bam (1 CPU core), c9.d.App, bcryptjs 3 on Node 22 —
 * Spring Security 7.1.2, Bouncy Castle 1.80, Java 21.0.12.1.
 */
import { lamDeck, java, term, runJava, bang, two, box, steps, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-09-2',
  code: 'SB 9.2',
  title: 'Password hashing with PasswordEncoder',
  sub: 'BCrypt cost · salt · DelegatingPasswordEncoder · 72 bytes · timing leaks',
};

/* SVG 1 — Everyday analogy: one-way slow lock (normal user vs thief). */
const slowLock = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="8" width="534" height="252" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="275" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Legitimate user (1 login)</text>
  <rect x="28" y="68" width="136" height="84" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="96" y="104" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Typed</text>
  <text x="96" y="130" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">password</text>
  <line x1="168" y1="110" x2="232" y2="110" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <text x="200" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">1 sec</text>
  <rect x="240" y="68" width="166" height="84" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="323" y="104" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">One-way</text>
  <text x="323" y="130" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">fingerprint</text>
  <line x1="410" y1="110" x2="452" y2="110" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <circle cx="486" cy="110" r="28" fill="#2f7d4f"/>
  <path d="M473,110 L482,120 L500,100" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="275" y="196" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">1 check = 1 second (nothing to you)</text>
  <text x="275" y="228" text-anchor="middle" font-size="17" fill="#555">Server keeps a way to check, never the password</text>

  <rect x="568" y="8" width="534" height="252" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="835" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Thief with stolen DB (10M guesses)</text>
  <rect x="596" y="76" width="142" height="76" rx="10" fill="#fff" stroke="#c0392b" stroke-width="1.5" opacity=".55"/>
  <rect x="590" y="70" width="142" height="76" rx="10" fill="#fff" stroke="#c0392b" stroke-width="1.5" opacity=".75"/>
  <rect x="584" y="64" width="142" height="76" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.2"/>
  <text x="655" y="98" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">10,000,000</text>
  <text x="655" y="122" text-anchor="middle" font-size="17" fill="#555">guesses</text>
  <line x1="742" y1="110" x2="806" y2="110" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <text x="774" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">× 1 sec</text>
  <rect x="814" y="68" width="166" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="897" y="104" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Slow lock</text>
  <text x="897" y="130" text-anchor="middle" font-size="17" fill="#555">every single try</text>
  <line x1="984" y1="110" x2="1024" y2="110" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <circle cx="1056" cy="110" r="28" fill="#c0392b"/>
  <path d="M1045,99 L1067,121 M1067,99 L1045,121" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>
  <text x="835" y="196" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">10M × 1 second ≈ 4 months!</text>
  <text x="835" y="228" text-anchor="middle" font-size="17" fill="#555">Deliberate slowness destroys offline cracking</text>
</svg>`;

/* SVG 2 — Proportional bar chart of real measured BCrypt cost times. */
const costBars = () => {
  const rows = [
    ['cost 4',  '2^4 = 16',      1,   '#8a9bae', '1 ms  (too weak)'],
    ['cost 8',  '2^8 = 256',     15,  '#5b84a8', '15 ms'],
    ['cost 10', '2^10 = 1,024',  59,  '#336791', '59 ms  ← Spring default'],
    ['cost 12', '2^12 = 4,096',  240, '#2f7d4f', '240 ms  ← ~few hundred ms'],
    ['cost 13', '2^13 = 8,192',  479, '#e08a1e', '479 ms'],
    ['cost 14', '2^14 = 16,384', 945, '#c0392b', '945 ms  (≈ 1 s / login)'],
  ];
  const maxMs = 945, maxW = 520, x0 = 285;
  let s = `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">`;
  s += `<line x1="${x0}" y1="12" x2="${x0}" y2="278" stroke="#bfbfbf" stroke-width="2"/>`;
  rows.forEach(([lbl, rnd, ms, mau, note], i) => {
    const y = 20 + i * 44;
    const bw = Math.max(6, Math.round((ms / maxMs) * maxW));
    s += `<text x="10" y="${y + 24}" font-size="20" font-weight="800" fill="${mau}">${lbl}</text>`;
    s += `<text x="116" y="${y + 24}" font-size="16" fill="#666" font-family="Menlo,monospace">(${rnd})</text>`;
    s += `<rect x="${x0 + 4}" y="${y + 3}" width="${bw}" height="28" rx="6" fill="${mau}"/>`;
    s += `<text x="${x0 + bw + 16}" y="${y + 24}" font-size="18" font-weight="700" fill="${i >= 2 ? mau : '#555'}">${note}</text>`;
  });
  s += `<rect x="678" y="16" width="420" height="84" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>`;
  s += `<text x="888" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">+1 cost = 2× rounds &amp; 2× time</text>`;
  s += `<text x="888" y="78" text-anchor="middle" font-size="17" fill="#555">Measured median on 1 CPU core (Java 21)</text>`;
  return s + '</svg>';
};

/* SVG 3 — Dissecting the 60-character BCrypt hash string. */
const bcryptParts = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <text x="555" y="24" text-anchor="middle" font-size="18" font-weight="700" fill="#555">Real 60-character BCrypt string — salt is embedded inside the hash (no extra DB column)</text>
  <rect x="14" y="42" width="84" height="54" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="56" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">$2a$</text>
  <text x="56" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">version</text>
  <text x="56" y="146" text-anchor="middle" font-size="16" fill="#666">4 chars</text>

  <rect x="108" y="42" width="76" height="54" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="146" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">10$</text>
  <text x="146" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">cost</text>
  <text x="146" y="146" text-anchor="middle" font-size="16" fill="#666">2¹⁰ rnds</text>

  <rect x="194" y="42" width="376" height="54" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="382" y="76" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">VvrZpKsSUQoU/U7uXGhlYe</text>
  <text x="382" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">random salt (22 characters)</text>
  <text x="382" y="146" text-anchor="middle" font-size="16" fill="#666">fresh random value per encode()</text>

  <rect x="580" y="42" width="516" height="54" rx="8" fill="#fdf4ec" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="838" y="76" text-anchor="middle" font-size="19" font-weight="800" fill="#7a3d12" font-family="Menlo,monospace">8K6H3tihXPtoGY9.KUeSgmmiujcJ8FK</text>
  <text x="838" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">hash digest (31 characters)</text>
  <text x="838" y="146" text-anchor="middle" font-size="16" fill="#666">4 + 3 + 22 + 31 = 60 chars total</text>
</svg>`;

/* SVG 4 — Fast hash (SHA-256) vs slow hash (BCrypt cost 10). */
const fastVsSlow = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <rect x="10" y="10" width="420" height="190" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="220" y="48" text-anchor="middle" font-size="25" font-weight="800" fill="#a52a1d">SHA-256 (fast hash)</text>
  <text x="220" y="102" text-anchor="middle" font-size="31" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">14,061,979 / s</text>
  <text x="220" y="142" text-anchor="middle" font-size="18" fill="#555">Built for checksums &amp; file integrity</text>
  <text x="220" y="172" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">GPU farms brute-force billions/s</text>

  <rect x="454" y="44" width="202" height="122" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="92" text-anchor="middle" font-size="30" font-weight="800" fill="#b85a2b">836,124×</text>
  <text x="555" y="124" text-anchor="middle" font-size="18" font-weight="700" fill="#555">fewer guesses</text>
  <text x="555" y="150" text-anchor="middle" font-size="16" fill="#666">on one CPU thread</text>

  <rect x="680" y="10" width="420" height="190" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="890" y="48" text-anchor="middle" font-size="25" font-weight="800" fill="#1f6b40">BCrypt (cost 10)</text>
  <text x="890" y="102" text-anchor="middle" font-size="31" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">16.8 / s</text>
  <text x="890" y="142" text-anchor="middle" font-size="18" fill="#555">Built for passwords — tunable cost</text>
  <text x="890" y="172" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Thief's GPU farm 836,124× weaker</text>
</svg>`;

/* SVG 5 — DelegatingPasswordEncoder dispatching by {id} prefix. */
const delegatingFlow = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs>
    <marker id="arD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arDG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arDB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arDR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="44" width="214" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="84" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Stored hash</text>
  <text x="115" y="114" text-anchor="middle" font-size="18" fill="#555" font-family="Menlo,monospace">{id}payload</text>

  <line x1="226" y1="92" x2="278" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#arD)"/>

  <rect x="286" y="24" width="268" height="136" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="420" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Delegating</text>
  <text x="420" y="82" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">PasswordEncoder</text>
  <text x="420" y="114" text-anchor="middle" font-size="16" fill="#555">encode() → always {bcrypt}</text>
  <text x="420" y="138" text-anchor="middle" font-size="16" fill="#555">matches() → routes by {id}</text>

  <path d="M558,54 L614,24" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#arDG)"/>
  <path d="M558,78 L614,69" stroke="#336791" stroke-width="2.5" marker-end="url(#arDB)"/>
  <path d="M558,104 L614,115" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arD)"/>
  <path d="M558,130 L614,160" stroke="#c0392b" stroke-width="2.5" marker-end="url(#arDR)"/>

  <rect x="622" y="4" width="480" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="638" y="29" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">{bcrypt}</text>
  <text x="742" y="29" font-size="17" fill="#333">→ BCryptPasswordEncoder (default)</text>

  <rect x="622" y="50" width="480" height="38" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="638" y="75" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">{SHA-256}</text>
  <text x="742" y="75" font-size="17" fill="#333">→ legacy verifier (flag upgrade)</text>

  <rect x="622" y="96" width="480" height="38" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="638" y="121" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">{noop}</text>
  <text x="742" y="121" font-size="17" fill="#333">→ plain text (dev / legacy import)</text>

  <rect x="622" y="142" width="480" height="38" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="638" y="167" font-size="17" font-weight="800" fill="#a52a1d">no {id}</text>
  <text x="742" y="167" font-size="17" font-weight="700" fill="#c0392b">→ IllegalArgumentException!</text>
</svg>`;

/* SVG 6 — Zero-downtime re-hashing lifecycle on login. */
const upgradeFlow = () => {
  const boxes = [
    ['1. User logs in',    'DB has {SHA-256}',   '#336791', '#eef4fa'],
    ['2. matches() true',  'old prefix works',   '#b85a2b', '#fdf4ec'],
    ['3. upgradeEncoding', 'returns true',       '#e08a1e', '#fff7ef'],
    ['4. Re-hash & save',  'new {bcrypt}$2a$10', '#2f7d4f', '#f1f9f4'],
  ];
  const bw = 244, gap = 42;
  let s = `<svg viewBox="0 0 1110 114" width="1110" height="114" font-family="Arial">` +
    `<defs><marker id="arU" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  boxes.forEach(([t, sub, m, bg], i) => {
    const x = 4 + i * (bw + gap);
    s += `<rect x="${x}" y="12" width="${bw}" height="90" rx="12" fill="${bg}" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="80" text-anchor="middle" font-size="16" fill="#444">${sub}</text>`;
    if (i < 3) s += `<line x1="${x + bw + 4}" y1="57" x2="${x + bw + gap - 4}" y2="57" stroke="#b85a2b" stroke-width="3" marker-end="url(#arU)"/>`;
  });
  return s + '</svg>';
};

/* SVG 7 — BCrypt 72-byte wall & UTF-8 byte expansion. */
const limit72 = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <text x="724" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">72-byte wall</text>
  <rect x="14" y="38" width="702" height="54" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="365" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Bytes 1 … 72  →  BCrypt hashes these (60-char output)</text>
  <line x1="724" y1="30" x2="724" y2="112" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="6 4"/>
  <rect x="734" y="38" width="362" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="915" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Byte 73+  →  THROWS!</text>
  <text x="915" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Spring Security 7 throws exception</text>
  <text x="365" y="114" text-anchor="middle" font-size="16" fill="#555">Older libraries silently ignored everything after byte 72</text>

  <rect x="14" y="132" width="1082" height="70" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="162" text-anchor="middle" font-size="20" font-weight="800" fill="#262626" font-family="Menlo,monospace">"Mật khẩu tiếng Việt có dấu: "</text>
  <text x="555" y="190" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">28 characters  ≠  28 bytes  →  39 UTF-8 bytes (Vietnamese accents use 2–3 bytes each)</text>
</svg>`;

/* SVG 8 — Timing leak: naive login vs Spring DaoAuthenticationProvider. */
const timingFix = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <rect x="8" y="6" width="534" height="266" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Naive /auth/login-ngay-tho</text>
  <text x="28" y="74" font-size="17" font-weight="700" fill="#333">User exists, wrong password:</text>
  <rect x="28" y="84" width="56" height="36" rx="6" fill="#336791"/>
  <text x="56" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">DB</text>
  <rect x="88" y="84" width="330" height="36" rx="6" fill="#e08a1e"/>
  <text x="253" y="108" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">BCrypt.matches(real)</text>
  <text x="428" y="108" font-size="18" font-weight="800" fill="#a52a1d">61.7 ms</text>

  <text x="28" y="158" font-size="17" font-weight="700" fill="#333">User does NOT exist:</text>
  <rect x="28" y="168" width="56" height="36" rx="6" fill="#336791"/>
  <text x="56" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">DB</text>
  <text x="102" y="192" font-size="18" font-weight="800" fill="#c0392b">skips BCrypt! → 2.9 ms</text>
  <text x="275" y="248" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">21× faster → leaks valid usernames!</text>

  <rect x="568" y="6" width="534" height="266" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Spring /auth/login (DaoAuthProvider)</text>
  <text x="588" y="74" font-size="17" font-weight="700" fill="#333">User exists, wrong password:</text>
  <rect x="588" y="84" width="56" height="36" rx="6" fill="#336791"/>
  <text x="616" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">DB</text>
  <rect x="648" y="84" width="322" height="36" rx="6" fill="#2f7d4f"/>
  <text x="809" y="108" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">BCrypt.matches(real)</text>
  <text x="980" y="108" font-size="18" font-weight="800" fill="#1f6b40">61.1 ms</text>

  <text x="588" y="158" font-size="17" font-weight="700" fill="#333">User does NOT exist:</text>
  <rect x="588" y="168" width="56" height="36" rx="6" fill="#336791"/>
  <text x="616" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">DB</text>
  <rect x="648" y="168" width="322" height="36" rx="6" fill="#2f7d4f" fill-opacity=".22" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="7 4"/>
  <text x="809" y="192" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">BCrypt.matches(dummy)</text>
  <text x="980" y="192" font-size="18" font-weight="800" fill="#1f6b40">60.5 ms</text>
  <text x="835" y="248" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Same message, same status, same clock (~60 ms)</text>
</svg>`;

/* SVG 9 — Timeline of three real password storage failures (2009 → 2012/16 → 2024). */
const breachTimeline = () => `<svg viewBox="0 0 1110 86" width="1110" height="86" font-family="Arial">
  <defs><marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="40" y="6" width="280" height="40" rx="20" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="180" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">2009 · Plain text (32M)</text>
  <text x="180" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">SQLi leak → no hashing at all</text>

  <line x1="328" y1="26" x2="407" y2="26" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="415" y="6" width="280" height="40" rx="20" fill="#fdf4ec" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="555" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#9a4a12">2012/16 · Unsalted SHA-1</text>
  <text x="555" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">Fast hash, no salt → cracked in days</text>

  <line x1="703" y1="26" x2="782" y2="26" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="790" y="6" width="280" height="40" rx="20" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="930" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">2024 · BCrypt 72-byte bug</text>
  <text x="930" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">52+ char username → any pw matched</text>
</svg>`;

/* Reusable line icons (24×24, single accent color). */
const icoClock  = (m = '#336791') => iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', m);
const icoBranch = (m = '#2f7d4f') => iconSvg('<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M6 8.5v2.5a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V8.5M12 14v1.5"/>', m);
const icoShield = (m = '#e08a1e') => iconSvg('<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><path d="M12 8v4M12 15.5h.01"/>', m);
const icoAlert  = (m = '#c0392b') => iconSvg('<path d="M10.3 3.9L2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 16.5h.01"/>', m);
const icoKey    = (m = '#b85a2b') => iconSvg('<circle cx="8" cy="14" r="4"/><path d="M11.2 11.2L20 4M17 6.5l2 2M14.5 8.5l2 2"/>', m);
const icoChat   = (m = '#336791') => iconSvg('<path d="M21 12a8 8 0 0 1-8 8H5l-2 2V12a8 8 0 1 1 18 0z"/><path d="M9.5 10.5a2.5 2.5 0 0 1 4.8.8c0 1.5-2.3 2-2.3 3.2M12 17h.01"/>', m);

export const slides = lamDeck({ chuong: 'Chapter 9 — Spring Security + JWT', bai: '9.2' }, [
  { cover: true, t: 'Password hashing with<br>PasswordEncoder', sub: 'BCrypt cost, salts, DelegatingPasswordEncoder,<br>the 72-byte limit &amp; login timing leaks.' },

  { t: 'What you will get from this lesson', giua: true, body: `
${icards([
  [icoClock('#336791'),  'BCrypt cost &amp; salt', 'Measure cost 4 → 14 in milliseconds, dissect the 60-char hash, and compare SHA-256 vs BCrypt (836,124×).'],
  [icoBranch('#2f7d4f'), 'DelegatingPasswordEncoder', 'How the {bcrypt} prefix verifies legacy hashes and upgrades algorithms on login without password resets.'],
  [icoShield('#e08a1e'), 'Algorithms &amp; 72-byte limit', 'Compare BCrypt, PBKDF2, SCrypt, and Argon2id — and why Spring Security 7 rejects &gt; 72 bytes.'],
  [icoAlert('#c0392b'),  'Timing leaks &amp; real breaches', 'Measure user enumeration by response time, see Spring’s dummy hash, and review RockYou, LinkedIn &amp; Okta.'],
], 2, { fs: 20 })}
${box('Assume the database will be stolen one day', 'SQL injection, a leaked backup, or a laptop left on a bus — the only question is what the thief can do with your ' + c('password_hash') + ' column.', 'do2')}` },

  { t: 'Everyday example first: a slow hotel key check', body: `
${slowLock()}
<p style="font-size:22px;margin:0">A hotel does not keep your room key at reception; it keeps a way to <b>check</b> a key. Password hashing stores a <b>one-way, deliberately slow fingerprint</b> — never the password itself.</p>
${two(
  box('One-way fingerprint', 'Easy to compute from what you typed at login, infeasible to reverse back into plain text.', 'lam'),
  box('Deliberately slow', 'Like a lock that takes 1 second to turn: invisible to you once, devastating across 10 million guesses.', 'xanh'),
)}` },

  { t: 'Experiment 1: measuring BCrypt cost', body: `
${runJava(`static void cost() {
    for (int c : new int[] {4, 8, 10, 12, 13, 14}) {
        BCryptPasswordEncoder e = new BCryptPasswordEncoder(c);
        e.encode(PW);                                   // làm nóng JIT
        int n = c <= 10 ? 15 : c == 12 ? 7 : 5;
        long ms = trungVi(() -> e.encode(PW), n);
        System.out.printf("cost %2d  (2^%-2d = %6d vòng)  %5d ms%n", c, c, 1 << c, ms);
    }
}`, `== BCrypt: thời gian một lần encode theo cost (trung vị) ==
cost  4  (2^4  =     16 vòng)      1 ms
cost  8  (2^8  =    256 vòng)     15 ms
cost 10  (2^10 =   1024 vòng)     59 ms
cost 12  (2^12 =   4096 vòng)    240 ms
cost 13  (2^13 =   8192 vòng)    479 ms
cost 14  (2^14 =  16384 vòng)    945 ms`, { hl: [3, 6], hlOut: [4, 5, 7], title: 'c9.c.Bam · Spring Security 7.1.2 · Java 21 · 1 CPU core' })}
${box('Exponential knob', 'Every <b>+1 cost</b> doubles the rounds (2<sup>cost</sup>) and roughly doubles the time: <b>59 ms</b> at default 10 → <b>240 ms</b> at 12 → <b>945 ms</b> at 14.', 'lam')}` },

  { t: 'How BCrypt cost scales (2^cost rounds)', body: `
${costBars()}
${two(
  box('OWASP guidance', 'Pick the <b>highest cost</b> that keeps login acceptable on <i>your</i> hardware — typically a few hundred milliseconds.', 'xanh'),
  box('Measure in production', 'Numbers on a dev laptop mean little. Measure on the real production CPU, and test under peak load (Chapter 16).', ''),
)}` },

  { t: 'Salt & the 60-character BCrypt string', body: `
${bcryptParts()}
${term(`h1 = $2a$10$VvrZpKsSUQoU/U7uXGhlYe8K6H3tihXPtoGY9.KUeSgmmiujcJ8FK
h2 = $2a$10$1A7ffG7UmokHdRPOsncpRuTKIu/rNFE/mziXqAh4OXXlIhRtZZSgm
h1.equals(h2)      = false
matches(PW, h1)    = true
matches(PW, h2)    = true
matches(sai, h1)   = false`, { sm: true, hl: [3, 4, 5], title: 'Same password encoded twice' })}
${box('Why salt matters', 'Two students with password ' + c('123456') + ' get <b>different rows</b>, and precomputed <b>rainbow tables</b> become useless — with zero extra DB columns.', 'xanh')}` },

  { t: 'Fast vs slow hashing: the 836,124× gap', body: `
${fastVsSlow()}
${term(`== Băm nhanh vs băm chậm: số lần thử mỗi giây trên MỘT luồng ==
SHA-256          14,061,979 lần/giây
BCrypt cost 10         16.8 lần/giây
chênh lệch          836,124 lần`, { sm: true, hl: [4], title: 'c9.c.Bam · guesses per second (single thread)' })}
${box('Do not roll your own', c('sha256(salt + password)') + ' is <b>still fast</b>. Salt stops rainbow tables, NOT brute force — password hashing must be slow, salted, and tunable.', 'do2')}` },

  { t: 'DelegatingPasswordEncoder: the {id} prefix', body: `
${java(`@Bean
PasswordEncoder passwordEncoder() {
    return PasswordEncoderFactories.createDelegatingPasswordEncoder();
}`, { sm: true, hl: [3] })}
${delegatingFlow()}
${term(`encode         = {bcrypt}$2a$10$aLG6mUjJsWvrwQLgC9Ic5eM0lPYDB2sb98zfiDPOflNGhiVO7PjLG
bcrypt cost 10  matches=true  upgradeEncoding=false   {bcrypt}$2a$10$aLG6mUjJsWvrwQLgC9Ic5…
noop            matches=true  upgradeEncoding=true   {noop}LabFlow-2026!
SHA-256         matches=true  upgradeEncoding=true   {SHA-256}{Cbin+JUFVESMQcfeFgU68RqDSf…
không có {id}  ⇒ IllegalArgumentException: Given that there is no default password encoder…`, { sm: true, hl: [1, 5], title: 'DelegatingPasswordEncoder output' })}` },

  { t: 'Zero-downtime upgrades with upgradeEncoding', body: `
${upgradeFlow()}
${bang(['Stored format', 'matches()', 'upgradeEncoding()', 'What it means'], [
  [c('{bcrypt}$2a$10$…'), 'true', '<span class="lam">false</span>', 'Already matches current default'],
  [c('{bcrypt}$2a$04$…'), 'true', '<span class="xanh">true</span>', 'Weak cost 4 → re-hash at cost 10'],
  [c('{SHA-256}{…}'),     'true', '<span class="xanh">true</span>', 'Legacy hash → upgrade to BCrypt'],
  [c('{noop}LabFlow-2026!'), 'true', '<span class="xanh">true</span>', 'Plain text → upgrade immediately'],
  [c('BCrypt(12)') + ' on cost-10 hash', 'true', '<span class="xanh">true</span>', 'Raising cost later is painless'],
], { co: 18, crit: true })}
${box('Automatic in Spring Security', 'Have your ' + c('UserDetailsService') + ' also implement ' + c('UserDetailsPasswordService') + ' to re-hash on successful login. When importing legacy ' + c('$2a$/$2b$') + ' rows, add the ' + c('{bcrypt}') + ' prefix during migration.', 'lam')}` },

  { t: 'Comparing password encoders (Spring Security 5.8+)', body: `
${bang(['Encoder (v5_8)', 'Time', 'Hardness', 'Extra jar', 'Role'], [
  ['BCrypt (cost 10)', '59 ms', 'CPU-hard', 'Built-in', 'Safe default in Spring'],
  ['PBKDF2 v5_8',      '67 ms', 'CPU-hard', 'Built-in', 'Legacy / FIPS environments'],
  ['SCrypt v5_8',     '148 ms', '<b>Memory-hard</b>', c('bcprov-jdk18on'), 'Needs RAM per guess'],
  ['Argon2id v5_8',    '25 ms', '<b>Memory-hard</b> (16 MiB, 2×)', c('bcprov-jdk18on'), '<b>OWASP #1</b> today'],
], { co: 18, crit: true, hl: [3] })}
${term(`bcrypt (cost 10)     59 ms   $2a$10$4fAPvhM1ije.9C3uPSjvBOfjYNTyXkwDdWgrXNWNHP8e4la36kd8C
pbkdf2 v5_8          67 ms   cb3bf58b28374277fbaaefcbc1f1de228bc5e8f5d186271fa693f5cfb3a6…
scrypt v5_8         148 ms   $100801$SNKyYyR1uxPiri4uInW8Og==$uUXG/NYjYFCrDKM6V3q8LDMeSBq…
argon2 v5_8          25 ms   $argon2id$v=19$m=16384,t=2,p=1$+ARkT89nH2PgIh4rdTo8Rw$jEtWOo…`, { sm: true, hl: [4], title: 'Spring Security 5.8+ recommended defaults' })}
${box('Why memory-hard matters', '<b>Argon2id</b> and <b>SCrypt</b> demand RAM per guess, hurting parallel GPU cracking rigs far more than CPUs. Both need Bouncy Castle (' + c('bcprov-jdk18on') + ') on the classpath.', 'xanh')}` },

  { t: 'BCrypt’s 72-byte limit & the UTF-8 trap', body: `
${limit72()}
${term(`72 byte  ⇒ encode OK, độ dài hash 60
73 byte  ⇒ IllegalArgumentException: password cannot be more than 72 bytes
"Mật khẩu tiếng Việt có dấu: " = 28 ký tự nhưng 39 byte UTF-8`, { sm: true, hl: [2], title: 'c9.c.Bam · 72-byte limit' })}
${box('Fail loudly, never truncate silently', 'Spring Security 7 throws ' + c('IllegalArgumentException') + ' above 72 bytes instead of silently ignoring the tail. Watch UTF-8 length for Vietnamese passwords — and never concatenate long inputs before BCrypt.', 'do2')}` },

  { t: 'Experiment 2: the login that leaks usernames', body: `
${runJava(`/** BẢN NGÂY THƠ (chỉ để đo thời gian): không thấy tên ⇒ trả 401 NGAY, không băm gì. */
@PostMapping("/login-ngay-tho")
ResponseEntity<?> ngayTho(@RequestBody DangNhap r) {
    var h = db.sql("select password_hash from users where username = ?")
              .param(r.username()).query(String.class).optional();
    if (h.isEmpty() || !pe.matches(r.password(), h.get()))
        return loi401("sai tên đăng nhập hoặc mật khẩu");
    return ResponseEntity.ok(Map.of("ok", true));
}`, `endpoint               trường hợp              trung vị 25 lần (giây)
/auth/login-ngay-tho   tên CÓ, sai mật khẩu   0.061705
/auth/login-ngay-tho   tên KHÔNG có              0.002884
/auth/login            tên CÓ, sai mật khẩu   0.061073
/auth/login            tên KHÔNG có              0.060451`, { hl: [6], hlOut: [2, 3], title: 'c9.d.App · median of 25 attempts' })}
${box('Same error message, 21× faster clock', 'Unknown username answers in <b>3 ms</b> vs <b>62 ms</b> for a real one. An attacker probes a list of student codes to learn which accounts exist (<b>user enumeration</b>), then attacks only those.', 'do2')}` },

  { t: 'Closing the timing leak: dummy hash comparison', body: `
${timingFix()}
${two(
  box('Three things must stay identical', 'Every failed login returns the <b>same message</b>, the <b>same HTTP status (401)</b>, and the <b>same response time</b> (~60 ms).', 'xanh'),
  box('How Spring Security does it', c('DaoAuthenticationProvider') + ' runs BCrypt against a dummy hash when the user is missing, and ' + c('BadCredentialsException') + ' hides ' + c('UsernameNotFoundException') + ' by default.', 'lam'),
)}` },

  { t: 'Hacker corner: three real-world leaks', giua: true, body: `
${breachTimeline()}
${icards([
  [icoAlert('#c0392b'),  'RockYou · Dec 2009', '<b>32 million</b> passwords stored in <b>plain text</b> leaked via SQL injection. Its list (' + c('rockyou.txt') + ') is still dictionary #1 in every cracking tool.'],
  [icoKey('#b85a2b'),    'LinkedIn · Jun 2012', '<b>6.5M</b> hashes posted online (full set <b>May 2016</b>: ~117M) — <b>unsalted SHA-1</b>. Most were cracked in days. Fast unsalted hash ≈ plain text.'],
  [icoShield('#e08a1e'), 'Okta · Oct 2024', 'AD/LDAP cache hashed ' + c('userId + username + password') + ' with BCrypt. Usernames ≥ <b>52 chars</b> pushed the password past <b>72 bytes</b> → any password matched! Advisory <b>01/11/2024</b> switched to PBKDF2.'],
], 3, { fs: 18 })}
${box('Our defence checklist (Chapter 9)', 'Use <b>BCrypt</b> or <b>Argon2id</b> via ' + c('DelegatingPasswordEncoder') + ' · enforce a <b>minimum length (10)</b> instead of composition rules · keep login failure message, status &amp; timing identical · add <b>rate limiting</b> in Lesson 10.5.', 'xanh')}` },

  { t: 'Compared with Node.js: interchangeable hashes', body: `
${term(`bcryptjs hash  = $2b$10$Ny4/1qpDKtvNwUOHFQbTMej0e9fDxlLKfPsudj3hsI7ZdA3pDkvX6
thời gian      = 79 ms
compare đúng   = true`, { sm: true, title: 'Node 22 · bcryptjs 3' })}
${runJava(`// KiemNode.java — hash do bcryptjs (Node.js) tạo
String tuNode = a[0];
System.out.println("BCrypt.matches            = "
    + new BCryptPasswordEncoder().matches("LabFlow-2026!", tuNode));
System.out.println("Delegating {bcrypt}+hash  = "
    + PasswordEncoderFactories.createDelegatingPasswordEncoder()
        .matches("LabFlow-2026!", "{bcrypt}" + tuNode));`, `BCrypt.matches            = true
Delegating {bcrypt}+hash  = true`, { hl: [4, 7], title: 'Java 21 · Spring Security 7.1.2' })}
${box('Seamless Node ↔ Spring migration', 'Both ' + c('$2b$') + ' (Node) and ' + c('$2a$') + ' (Spring default) are accepted. Prefix existing user rows with ' + c('{bcrypt}') + ' during migration and no user notices.', 'xanh')}` },

  { t: 'Common mistakes & production pitfalls', giua: true, body: `
${vsd(`<ul style="font-size:20px;gap:8px">
  <li>Hash with <b>SHA-256</b> (even with salt) — 14M guesses/s</li>
  <li>Return <b>401 immediately</b> when username is missing (3 ms vs 62 ms)</li>
  <li>Log JSON request bodies on ${c('/auth/login')} or ${c('/auth/register')}</li>
  <li>Email the user’s old password on “Forgot password”</li>
</ul>`, `<ul style="font-size:20px;gap:8px">
  <li>Slow, salted <b>BCrypt / Argon2id</b> via ${c('DelegatingPasswordEncoder')}</li>
  <li>Dummy-hash check (${c('DaoAuthenticationProvider')}) — ~60 ms both ways</li>
  <li>Never log auth bodies — a debug JSON log is a plain-text password file</li>
  <li>Send a reset token — if a site emails your password, it stores it wrongly</li>
</ul>`, '✗ Dangerous trap', '✓ Production practice')}
${box('Watch out for login storms (CPU load)', 'Hashing runs on the request thread. A <b>08:00 registration-day login burst</b> is a CPU storm — size your BCrypt cost with peak concurrency in mind and load-test it (Chapter 16).', 'lam')}` },

  { t: 'What the interviewer will ask', giua: true, body: `
${icards([
  [icoChat('#336791'),   '“Why not SHA-256 for passwords?”', 'It is built to be fast: 14M guesses/s per core vs 16.8/s for BCrypt cost 10. Password hashing must be slow, salted, and tunable.'],
  [icoKey('#2f7d4f'),    '“Where is the salt stored?”', 'Inside the BCrypt hash string itself (the 22 characters right after the cost), so no extra database column is needed.'],
  [icoBranch('#e08a1e'), '“How to change algorithm with no reset?”', c('DelegatingPasswordEncoder') + ' with ' + c('{id}') + ' prefixes: verify old hashes and re-hash on login when ' + c('upgradeEncoding') + ' is true.'],
  [icoClock('#c0392b'),  '“How can login leak existing users?”', 'Different message, status code, or timing. Return one generic message and keep timing equal via a dummy hash.'],
], 2, { fs: 19 })}
${box('How to stand out', 'Back every answer with concrete measurements: <b>836,124× ratio</b>, <b>60-char BCrypt layout</b>, <b>72-byte limit (Okta 2024)</b>, and <b>3 ms vs 62 ms</b> timing leak.', 'xanh')}` },

  { t: 'Practice exercise (15 minutes)', giua: true, body: `
${steps([
  'Predict, then measure one ' + c('encode') + ' at cost <b>10, 12, and 14</b> on your machine. Pick a cost for <b>LabFlow</b> and justify it in one sentence.',
  'Given ' + c('{bcrypt}$2a$04$…') + ', ' + c('{noop}abc') + ', and ' + c('{bcrypt}$2a$10$…') + ', which ones does the default delegating encoder flag with ' + c('upgradeEncoding = true') + '?',
  'Explain why ' + c('/login-ngay-tho') + ' is fast for unknown names, and how ' + c('DaoAuthenticationProvider') + ' removes the difference.',
])}
${box('Done when &amp; expected answers', '<b>1)</b> Time roughly doubles per step (~×4 per two steps: 59 → 240 → 945 ms here).<br><b>2)</b> ' + c('{noop}abc') + ' → <b>true</b>, ' + c('{bcrypt}$2a$04$…') + ' → <b>true</b>, ' + c('{bcrypt}$2a$10$…') + ' → <b>false</b>.<br><b>3)</b> Naive skips ' + c('matches()') + ' when the row is missing; ' + c('DaoAuthenticationProvider') + ' compares against a prepared dummy BCrypt hash (60 ms vs 61 ms).', 'xanh')}` },

  { t: 'Key terms at a glance', giua: true, body: `
${bang(['Term', 'Meaning'], [
  ['Hash', 'One-way fingerprint: easy to compute, infeasible to reverse.'],
  ['Salt', 'Random value mixed into each hash so equal passwords give different hashes.'],
  ['Cost / work factor', 'BCrypt’s tuning knob: 2<sup>cost</sup> rounds; +1 doubles the time.'],
  ['Memory-hard', 'Algorithms (SCrypt, Argon2) that also need RAM per guess, slowing GPUs.'],
  ['DelegatingPasswordEncoder', 'Encoder that writes ' + c('{id}hash') + ' and verifies any known ' + c('{id}') + '.'],
  ['User enumeration', 'Learning which accounts exist from differences in responses or timing.'],
], { co: 20, crit: true })}
${box('Measured environment &amp; caveat', 'Real outputs: ' + c('c9.c.Bam') + ' (' + c('--cpus 1') + '), ' + c('c9.d.App') + ' (timing table), ' + c('bcryptjs') + ' 3 on Node 22 — <b>Spring Security 7.1.2</b>, <b>Bouncy Castle 1.80</b>, <b>Java 21.0.12.1</b>.<br>The test machine was under load: compare numbers <b>with each other</b>, not across different hardware.', 'lam')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
${steps([
  'Why is ' + c('sha256(salt + password)') + ' still unsafe for storing user passwords?',
  'What happens in Spring Security 7 if a 73-byte password is passed to ' + c('BCryptPasswordEncoder') + ' — and why?',
  'How does ' + c('DelegatingPasswordEncoder') + ' migrate old hashes without forcing users to reset passwords?',
])}
${box('Answers', '<b>1)</b> Salt stops rainbow tables, but SHA-256 is still ~836,124× faster than BCrypt cost 10 for brute force. <b>2)</b> It throws ' + c('IllegalArgumentException') + ' instead of silently truncating past 72 bytes (preventing bugs like Okta 2024). <b>3)</b> It verifies legacy ' + c('{id}') + ' hashes, flags ' + c('upgradeEncoding = true') + ', and re-hashes on the next successful login via ' + c('UserDetailsPasswordService') + '.', 'xanh')}` },

  { t: 'Summary', to: true, giua: true, body: `
<ul>
  <li>Store only <b>slow, salted hashes</b>: BCrypt (default, cost 10 = 59 ms) or <b>Argon2id</b></li>
  <li><b>SHA-256</b> is <b>836,124×</b> faster than BCrypt cost 10 — wrong tool for passwords</li>
  <li>${c('PasswordEncoderFactories.createDelegatingPasswordEncoder()')}: ${c('{bcrypt}')} prefix, verifies old formats, ${c('upgradeEncoding')} guides re-hashing</li>
  <li>BCrypt reads <b>72 bytes</b>; Spring Security 7 throws past that (<b>Okta 2024</b>)</li>
  <li>Failed logins: <b>one message, one status, equal time</b> (dummy hash stops probes)</li>
</ul>
${box('Next &amp; go deeper', 'Next: <b>Lesson 9.3</b> — ' + c('/auth/login') + ' with ' + c('DaoAuthenticationProvider') + '<br>References: <b>OWASP Password Storage</b> · <b>Spring Security Docs</b> · <b>Okta Advisory (2024)</b>', 'lam')}` },
]);
