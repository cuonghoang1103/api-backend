/**
 * sb-10-1 — Spring Boot · Chapter 10 · Lesson 10.1 "Mass assignment" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 10 · Lesson 10.1 — Mass assignment).
 * Output chạy thật từ labflow.DemoApp (Spring Boot 4.1.2, Jackson 3.1.7, Hibernate 7.4.13.Final, PostgreSQL 16.15) và Node 22.
 */
import { lamDeck, java, js, term, bang, two, box, icards, iconSvg, flow, kw, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-10-1',
  code: 'SB 10.1',
  title: 'Mass assignment',
  sub: 'OWASP API3:2023 · DTO allow-list · Spring4Shell · Node.js comparison',
};

/* SVG 1: Phiếu đăng ký khách sạn — lễ tân cẩn thận vs lễ tân lười. */
const hotelCard = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="mhG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mhR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="12" y="8" width="416" height="262" rx="12" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="12" y="8" width="416" height="42" rx="12" fill="#336791"/>
  <rect x="12" y="34" width="416" height="16" fill="#336791"/>
  <text x="220" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">HOTEL REGISTRATION CARD</text>
  <rect x="30" y="62" width="380" height="34" rx="6" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="44" y="85" font-size="17" fill="#245077" font-family="Menlo,monospace">Name:    Lan Nguyen</text>
  <rect x="30" y="104" width="380" height="34" rx="6" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="44" y="127" font-size="17" fill="#245077" font-family="Menlo,monospace">Phone:   0901 234 567</text>
  <rect x="30" y="146" width="380" height="34" rx="6" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="44" y="169" font-size="17" fill="#245077" font-family="Menlo,monospace">Nights:  2</text>
  <rect x="30" y="192" width="380" height="64" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="44" y="216" font-size="16" fill="#a52a1d" font-style="italic">Added at the bottom in same handwriting:</text>
  <text x="44" y="242" font-size="17" font-weight="800" fill="#c0392b">“Room: presidential suite, price: 0”</text>

  <path d="M432,102 L526,72" stroke="#2f7d4f" stroke-width="3.5" fill="none" marker-end="url(#mhG)"/>
  <path d="M432,198 L526,210" stroke="#c0392b" stroke-width="3.5" fill="none" marker-end="url(#mhR)"/>

  <rect x="536" y="10" width="562" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="558" y="42" font-size="20" font-weight="800" fill="#1f6b40">Careful receptionist (= DTO allow-list)</text>
  <text x="558" y="74" font-size="17" fill="#333">Types ONLY the 3 printed boxes into the system.</text>
  <text x="558" y="105" font-size="17" font-weight="700" fill="#1f6b40">Saved: name, phone, nights  ✓  extra line ignored</text>

  <rect x="536" y="150" width="562" height="120" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="558" y="182" font-size="20" font-weight="800" fill="#a52a1d">Lazy receptionist (= Mass assignment)</text>
  <text x="558" y="214" font-size="17" fill="#333">Types EVERY line on the paper straight into the system.</text>
  <text x="558" y="246" font-size="17" font-weight="700" fill="#c0392b">Saved: room = presidential suite, price = 0  ✗</text>
</svg>`;

/* SVG 2: OWASP API3:2023 BOPLA — hai mặt của thói quen dùng trực tiếp Entity. */
const boplaSvg = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="mbR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mbO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="8" y="26" width="310" height="214" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="163" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Mass assignment</text>
  <text x="163" y="84" text-anchor="middle" font-size="16" fill="#666">client writes forbidden fields</text>
  <rect x="24" y="100" width="278" height="82" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="38" y="130" font-size="16" fill="#333" font-family="Menlo,monospace">{"displayName":"Lan",</text>
  <text x="38" y="160" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace"> "role":"ADMIN"}</text>
  <text x="163" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">bound straight to setters</text>

  <line x1="322" y1="158" x2="386" y2="158" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mbR)"/>

  <rect x="392" y="8" width="326" height="252" rx="12" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="392" y="8" width="326" height="40" rx="12" fill="#336791"/>
  <rect x="392" y="32" width="326" height="16" fill="#336791"/>
  <text x="555" y="35" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">@Entity Account</text>

  <rect x="408" y="56" width="294" height="28" rx="5" fill="#f1f9f4" stroke="#9fd0b2"/>
  <text x="418" y="75" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">displayName</text>
  <text x="692" y="75" text-anchor="end" font-size="16" fill="#1f6b40">editable</text>

  <rect x="408" y="89" width="294" height="28" rx="5" fill="#f1f9f4" stroke="#9fd0b2"/>
  <text x="418" y="108" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">avatarUrl</text>
  <text x="692" y="108" text-anchor="end" font-size="16" fill="#1f6b40">editable</text>

  <rect x="408" y="122" width="294" height="28" rx="5" fill="#eef4fa" stroke="#c9dbec"/>
  <text x="418" y="141" font-size="16" fill="#245077" font-family="Menlo,monospace">username</text>
  <text x="692" y="141" text-anchor="end" font-size="16" fill="#245077">read only</text>

  <rect x="408" y="155" width="294" height="28" rx="5" fill="#fdf0ee" stroke="#e3a59c"/>
  <text x="418" y="174" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">role</text>
  <text x="692" y="174" text-anchor="end" font-size="16" font-weight="700" fill="#a52a1d">no write!</text>

  <rect x="408" y="188" width="294" height="28" rx="5" fill="#fff7ef" stroke="#e3c9ae"/>
  <text x="418" y="207" font-size="16" fill="#b85a2b" font-family="Menlo,monospace">id, studentId</text>
  <text x="692" y="207" text-anchor="end" font-size="16" fill="#b85a2b">internal</text>

  <rect x="408" y="221" width="294" height="28" rx="5" fill="#fdf0ee" stroke="#c0392b"/>
  <text x="418" y="240" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">passwordHash</text>
  <text x="692" y="240" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">SECRET!</text>

  <line x1="722" y1="210" x2="786" y2="210" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#mbO)"/>

  <rect x="792" y="26" width="310" height="214" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="947" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Excessive exposure</text>
  <text x="947" y="84" text-anchor="middle" font-size="16" fill="#666">server returns forbidden fields</text>
  <rect x="808" y="100" width="278" height="82" rx="8" fill="#fff" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="820" y="130" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">"passwordHash":"…"</text>
  <text x="820" y="160" font-size="16" fill="#b85a2b" font-family="Menlo,monospace">"id":2, "studentId":1</text>
  <text x="947" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">entity serialized as JSON</text>
</svg>`;

/* SVG 3: Leo thang 2 bước và vì sao JWT cũ vẫn bị 403. */
const jwtEscSvg = () => {
  const cols = [
    ['1. PATCH /v0/me', '"role":"ADMIN"', 'DB row becomes ADMIN', '#e08a1e', '#fff7ef'],
    ['2. Old token $LAN', 'roles: [STUDENT]', 'approve → HTTP 403', '#336791', '#eef4fa'],
    ['3. Log in again', 'reads DB at login', 'new $LAN2: [ADMIN]', '#b85a2b', '#fff7ef'],
    ['4. Approve booking', '/bookings/5/approve', 'HTTP 200 APPROVED!', '#c0392b', '#fdf0ee'],
  ];
  const bw = 244, gap = 42;
  let s = `<svg viewBox="0 0 1110 140" width="1110" height="140" font-family="Arial">` +
    `<defs><marker id="mjA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  cols.forEach(([t, m1, m2, c1, bg], i) => {
    const x = 4 + i * (bw + gap);
    s += `<rect x="${x}" y="8" width="${bw}" height="122" rx="12" fill="${bg}" stroke="${c1}" stroke-width="2.5"/>`;
    s += `<text x="${x + bw / 2}" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="${c1}">${t}</text>`;
    s += `<text x="${x + bw / 2}" y="74" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">${m1}</text>`;
    s += `<text x="${x + bw / 2}" y="108" text-anchor="middle" font-size="17" font-weight="700" fill="${c1}">${m2}</text>`;
    if (i < 3) s += `<line x1="${x + bw + 4}" y1="69" x2="${x + bw + gap - 6}" y2="69" stroke="#b85a2b" stroke-width="3" marker-end="url(#mjA)"/>`;
  });
  return s + '</svg>';
};

/* SVG 4: Kiến trúc DTO vào — Entity ở trong — DTO ra. */
const dtoArchSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="mdA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mdB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mdR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="24" width="234" height="196" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="123" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Client JSON</text>
  <text x="24" y="88" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">displayName</text>
  <text x="24" y="116" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">avatarUrl</text>
  <line x1="22" y1="132" x2="224" y2="132" stroke="#e3c9ae" stroke-dasharray="4 3"/>
  <text x="24" y="160" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">role: "ADMIN"</text>
  <text x="24" y="188" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">passwordHash</text>

  <line x1="244" y1="98" x2="288" y2="98" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mdA)"/>
  <line x1="244" y1="184" x2="288" y2="202" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 3" marker-end="url(#mdR)"/>

  <rect x="294" y="12" width="246" height="142" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="417" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">CapNhatHoSo (DTO)</text>
  <text x="312" y="76" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">displayName @Size</text>
  <text x="312" y="104" font-size="16" fill="#1f6b40" font-family="Menlo,monospace">avatarUrl @Pattern</text>
  <text x="417" y="136" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">allow-list · no setters</text>

  <rect x="294" y="170" width="246" height="68" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="417" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">role, passwordHash</text>
  <text x="417" y="224" text-anchor="middle" font-size="16" fill="#c0392b">✗ ignored (or 400 strict)</text>

  <line x1="544" y1="86" x2="594" y2="86" stroke="#336791" stroke-width="3.5" marker-end="url(#mdB)"/>
  <text x="569" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">copy</text>

  <rect x="600" y="24" width="212" height="196" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="706" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Account (@Entity)</text>
  <text x="706" y="92" text-anchor="middle" font-size="16" fill="#333">stays private inside</text>
  <text x="706" y="116" text-anchor="middle" font-size="16" fill="#333">the service / tx</text>
  <text x="706" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">only 2 fields set</text>
  <text x="706" y="186" text-anchor="middle" font-size="16" fill="#555">dirty check → DB</text>

  <line x1="816" y1="122" x2="860" y2="122" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mdA)"/>
  <text x="838" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">of()</text>

  <rect x="866" y="24" width="238" height="196" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="985" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">HoSoView (DTO)</text>
  <text x="886" y="88" font-size="16" fill="#333" font-family="Menlo,monospace">username</text>
  <text x="886" y="116" font-size="16" fill="#333" font-family="Menlo,monospace">role</text>
  <text x="886" y="144" font-size="16" fill="#333" font-family="Menlo,monospace">displayName</text>
  <text x="886" y="172" font-size="16" fill="#333" font-family="Menlo,monospace">avatarUrl</text>
  <text x="985" y="204" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">no hash · no id ✓</text>
</svg>`;

/* SVG 5: Danh sách cấm vs danh sách cho phép khi thêm cột mới. */
const allowVsDenySvg = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <defs>
    <marker id="maR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="maG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="6" width="538" height="156" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Deny-list (@JsonIgnore on Entity)</text>
  <rect x="24" y="50" width="222" height="96" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="135" y="76" text-anchor="middle" font-size="16" fill="#555">Next year, add column:</text>
  <text x="135" y="104" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">resetToken</text>
  <text x="135" y="132" text-anchor="middle" font-size="16" fill="#a52a1d">annotation forgotten</text>
  <line x1="250" y1="98" x2="290" y2="98" stroke="#c0392b" stroke-width="3" marker-end="url(#maR)"/>
  <rect x="296" y="50" width="230" height="96" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="411" y="90" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">Bound &amp; leaked!</text>
  <text x="411" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">unsafe by default ✗</text>

  <rect x="566" y="6" width="538" height="156" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Allow-list (record DTO per use case)</text>
  <rect x="584" y="50" width="222" height="96" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="695" y="76" text-anchor="middle" font-size="16" fill="#555">Next year, add column:</text>
  <text x="695" y="104" text-anchor="middle" font-size="18" font-weight="700" fill="#336791" font-family="Menlo,monospace">resetToken</text>
  <text x="695" y="132" text-anchor="middle" font-size="16" fill="#1f6b40">not listed in DTO</text>
  <line x1="810" y1="98" x2="850" y2="98" stroke="#2f7d4f" stroke-width="3" marker-end="url(#maG)"/>
  <rect x="856" y="50" width="230" height="96" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="971" y="90" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Invisible to API!</text>
  <text x="971" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">safe by default ✓</text>
</svg>`;

/* SVG 6: Hai sự cố lịch sử — GitHub 2012 & Spring4Shell 2022. */
const incidentsSvg = () => {
  const row = (y, title, bg, stroke, mk, stepsArr) => {
    const bw = 240, gap = 32;
    let out = `<rect x="6" y="${y}" width="1098" height="134" rx="12" fill="${bg}" stroke="${stroke}" stroke-width="2.5"/>`;
    out += `<text x="24" y="${y + 30}" font-size="19" font-weight="800" fill="${stroke}">${title}</text>`;
    stepsArr.forEach(([h, sub, hi], i) => {
      const x = 24 + i * (bw + gap);
      out += `<rect x="${x}" y="${y + 44}" width="${bw}" height="76" rx="9" fill="${hi ? '#fff3c4' : '#fff'}" stroke="${hi ? '#c0392b' : stroke}" stroke-width="${hi ? 2.5 : 1.8}"/>`;
      out += `<text x="${x + bw / 2}" y="${y + 74}" text-anchor="middle" font-size="17" font-weight="800" fill="${hi ? '#a52a1d' : '#262626'}">${h}</text>`;
      out += `<text x="${x + bw / 2}" y="${y + 102}" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
      if (i < 3) out += `<line x1="${x + bw + 3}" y1="${y + 82}" x2="${x + bw + gap - 5}" y2="${y + 82}" stroke="${stroke}" stroke-width="3" marker-end="url(#${mk})"/>`;
    });
    return out;
  };
  return `<svg viewBox="0 0 1110 294" width="1110" height="294" font-family="Arial">` +
    `<defs>` +
      `<marker id="miA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>` +
      `<marker id="miR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>` +
    `</defs>` +
    row(6, 'GitHub · 4 March 2012 — Egor Homakov (Rails mass assignment)', '#fff7ef', '#b85a2b', 'miA', [
      ['Public-key form', 'binds all form params', false],
      ['Add hidden field', 'user_id = committer', false],
      ['SSH key attached', 'to Rails maintainer', false],
      ['Pushed a commit', 'to rails/rails master!', true],
    ]) +
    row(154, 'Spring4Shell · March 2022 — CVE-2022-22965 (Spring MVC DataBinder)', '#fdf0ee', '#c0392b', 'miR', [
      ['Form DataBinder', 'walks paths on JDK 9+', false],
      ['Nested parameter', 'class.module.classLoader', false],
      ['Tomcat log valve', 'writes JSP web shell', false],
      ['Remote code exec', 'runs shell commands!', true],
    ]) + '</svg>';
};

/* Icon nét mảnh dùng cho thẻ icards. */
const icoFilter = iconSvg('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>', '#2f7d4f', 40);
const icoCheck  = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#336791', 40);
const icoEye    = iconSvg('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>', '#e08a1e', 40);
const icoAlert  = iconSvg('<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b', 38);
const icoTable  = iconSvg('<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/>', '#e08a1e', 38);
const icoLock   = iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#b85a2b', 38);
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 38);
const icoFile   = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>', '#336791', 38);
const icoSearch = iconSvg('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>', '#c0392b', 38);

export const slides = lamDeck({ chuong: "Chapter 10 — The hacker's view", bai: '10.1' }, [
  /* 1. Bìa */
  {
    cover: true,
    t: 'Mass assignment',
    sub: 'Send one extra JSON field and become ADMIN —<br>and how DTO allow-lists close the hole for good.',
  },

  /* 2. Mục tiêu bài học */
  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
<li>What <b>mass assignment</b> and <b>excessive data exposure</b> are (OWASP API3:2023)</li>
<li>Two Spring traps: Jackson ${c('readerForUpdating')} and MVC ${c('@ModelAttribute')}</li>
<li>Measured privilege escalation: <b>STUDENT → ADMIN</b> in two requests — and why a JWT needs re-login</li>
<li>The fix: <b>request &amp; response record DTOs</b>, validation, and strict Jackson mode</li>
<li>Real breaches (<b>GitHub 2012</b>, <b>Spring4Shell 2022</b>) and the Node.js equivalent</li>
</ul>
${box('Chapter 9 → Chapter 10', 'Chapter 9 locked the front door (passwords, JWTs, roles). Now we attack LabFlow <b>from the inside</b> as a logged-in student reading the API carefully.', 'lam')}`,
  },

  /* 3. Ví dụ đời thường trước */
  {
    t: 'Everyday example first: the hotel registration card',
    body: `
${hotelCard()}
<p style="font-size:22px;margin:0"><b>Mass assignment</b> is the lazy receptionist: the server assigns <i>every</i> property from the request onto an object — including ones the UI form never showed.</p>
${two(
  box('What attackers slip in', `Hidden internal fields: ${c('role')}, ${c('id')}, ${c('passwordHash')}, ${c('balance')}.`, 'do2'),
  box('No exploit kit needed', 'No password cracking — just one extra JSON field and a convenient line of server code.', '')
)}`,
  },

  /* 4. Định nghĩa + OWASP API3:2023 */
  {
    t: 'OWASP API3:2023 — two sides of the same habit',
    body: `
<p style="margin:0">${kw('BOPLA', 'Broken Object Property Level Authorization — OWASP API3:2023')}</p>
${boplaSvg()}
${two(
  box('Write side: Mass assignment', 'User may edit their profile, but NOT every property on it (e.g. changing <b>role</b> to ADMIN).', 'do2'),
  box('Read side: Excessive exposure', 'Returning the JPA entity leaks <b>passwordHash</b> and internal IDs on an ordinary request.', '')
)}`,
  },

  /* 5. Mã có lỗ: HoSoV0 */
  {
    t: 'The vulnerable code: two “convenient” routes',
    body: `
<p style="font-size:21px;margin:0">Migration <b>V5</b> adds ${c('display_name')} &amp; ${c('avatar_url')}; ${c('Account')} has getters/setters on every field (like Lombok ${c('@Data')}).</p>
${java(`@RestController class HoSoV0 {
  @PatchMapping("/v0/me") @Transactional
  Account sua(@RequestBody String body, Authentication a) {
    Account acc = repo.findByUsername(a.getName()).orElseThrow();
    json.readerForUpdating(acc).readValue(body); // binds every setter
    return acc;                                  // dirty check → UPDATE
  }
  @ModelAttribute("acc")
  Account nap(Authentication a) {
    return a == null ? null : repo.findByUsername(a.getName()).orElse(null);
  }
  @PostMapping("/v0/me/form")
  Account form(@ModelAttribute("acc") Account acc) { return repo.save(acc); }
}`, { sm: true, hl: [5, 13] })}
${two(
  box('Trap 1 — Jackson + Hibernate', `${c('readerForUpdating')} merges any JSON field with a setter; Hibernate dirty checking commits without calling ${c('save')}.`, 'do2'),
  box('Trap 2 — Spring MVC DataBinder', `${c('@ModelAttribute')} loads the entity, then ${c('DataBinder')} assigns every form param matching a property name.`, 'do2')
)}`,
  },

  /* 6. Thí nghiệm 1a: Request lương thiện đã lộ + thêm 1 trường thành ADMIN */
  {
    t: 'Experiment 1a: honest edit leaks, extra field escalates',
    body: `
<p style="font-size:21px;margin:0">Lan (${c('SE180123')}) is a <b>STUDENT</b>. Tokens live in shell variables (${c('$LAN')}, ${c('$AN')}) — measured on LabFlow:</p>
${term(`# 1. Honest profile edit on /v0/me — look at what comes back
$ curl -X PATCH /v0/me -H "Authorization: Bearer $LAN" -d '{"displayName":"Lan Nguyen"}'
{"avatarUrl":null,"displayName":"Lan Nguyen","id":2,
 "passwordHash":"{bcrypt}$2a$10$7RuYqrOB…","role":"STUDENT","studentId":1,"username":"SE180123"}
HTTP 200

# 2. Add ONE extra field to the body
$ curl -X PATCH /v0/me -H "Authorization: Bearer $LAN" -d '{"displayName":"Lan Nguyen","role":"ADMIN"}'
{"avatarUrl":null,"displayName":"Lan Nguyen","id":2,
 "passwordHash":"{bcrypt}$2a$10$7RuYqrOB…","role":"ADMIN","studentId":1,"username":"SE180123"}
HTTP 200`, { sm: true, hl: [4, 10] })}
${two(
  box('Request 1 already leaks', `Returns ${c('passwordHash')} (offline cracking material) and internal keys (${c('id')}, ${c('studentId')}).`, 'do2'),
  box('Request 2 writes ADMIN', `DB ${c('CHECK')} constraint on ${c('role')} does NOT help — ${c('ADMIN')} is a valid role value!`, 'do2')
)}`,
  },

  /* 7. Thí nghiệm 1b: JWT snapshot + thử đổi id ra 500 */
  {
    t: 'Experiment 1b: JWT snapshot & probing internal IDs',
    body: `
${jwtEscSvg()}
${term(`# 3. Old token still says STUDENT (403); log in again → new token carries ADMIN (200)
$ curl -X PATCH /bookings/5/approve -H "Authorization: Bearer $LAN" -d '{"version":0}'
HTTP 403
$ (re-login) new token payload: {"sub":"SE180123","roles":["ADMIN"]}
$ curl -X PATCH /bookings/5/approve -H "Authorization: Bearer $LAN2" -d '{"version":0}'
{"id":5,"labCode":"AI-03","studentCode":"SE180207",…,"status":"APPROVED","version":1}
HTTP 200
# 4. Try overwriting id → Hibernate throws 500 ("Identifier … altered from 2 to 1")
$ curl -X PATCH /v0/me -H "Authorization: Bearer $LAN" -d '{"id":1}'
{"timestamp":"2026-11-20T03:03:14.959Z","status":500,"error":"Internal Server Error","path":"/v0/me"}`, { sm: true, hl: [3, 6, 10] })}
${box('Two subtle lessons', `A JWT is a <b>login-time snapshot</b> (privilege escalation in 2 requests). Request 4 fails, but the <b>500</b> tells the attacker you bind straight into a JPA entity.`, '')}`,
  },

  /* 8. Thí nghiệm 2: Form HTML + tham số Spring4Shell */
  {
    t: 'Experiment 2: HTML forms & a Spring4Shell probe',
    body: `
<p style="font-size:21px;margin:0">An (${c('SE180124')}, ${c('$AN')}) posts ${c('application/x-www-form-urlencoded')} to the ${c('@ModelAttribute')} route:</p>
${term(`# 5. HTML form — @ModelAttribute binds by name, not by intention
$ curl -X POST /v0/me/form -H "Authorization: Bearer $AN" -d 'displayName=An+Tran&role=ADMIN'
{"avatarUrl":null,"displayName":"An Tran","id":3,
 "passwordHash":"{bcrypt}$2a$10$thuxdOhs…","role":"ADMIN","studentId":2,"username":"SE180124"}
HTTP 200

# 6. Spring4Shell parameter (CVE-2022-22965)
$ curl -X POST /v0/me/form -H "Authorization: Bearer $AN" \\
  -d 'displayName=An&class.module.classLoader.resources.context.parent.pipeline.first.pattern=hacked'
{"avatarUrl":null,"displayName":"An","id":3,
 "passwordHash":"{bcrypt}$2a$10$thuxdOhs…","role":"ADMIN","studentId":2,"username":"SE180124"}
HTTP 200`, { sm: true, hl: [4, 11] })}
${two(
  box('Same bug in classic forms', `${c('displayName=An+Tran&role=ADMIN')} makes An an <b>ADMIN</b> and still leaks his BCrypt hash.`, 'do2'),
  box('Framework patch ≠ safe design', `Spring <b>5.3.18 / 5.2.20+</b> silently blocks ${c('class.*')} paths — it does NOT block your ${c('role')} setter.`, 'lam')
)}`,
  },

  /* 9. Cách vá: kiến trúc DTO in / DTO out */
  {
    t: 'The fix: a DTO in, a DTO out',
    body: `
${dtoArchSvg()}
${icards([
  [icoFilter, 'Request record', `Lists <b>only</b> fields the user may change (${c('displayName')}, ${c('avatarUrl')}) + Bean Validation.`],
  [icoCheck, 'Explicit copy', 'Manual allow-list sets one field at a time; the JPA entity never crosses the HTTP boundary.'],
  [icoEye, 'Response record', `Returns <b>only</b> fields the client should see — no ${c('passwordHash')}, no internal IDs.`],
], 3, { fs: 18 })}`,
  },

  /* 10. Mã nguồn bản đã vá: HoSoController */
  {
    t: 'The fixed controller: HoSoController',
    body: `
${java(`record CapNhatHoSo(@Size(max = 100) String displayName,
                   @Size(max = 255) @Pattern(regexp = "https://.+") String avatarUrl) {}
record HoSoView(String username, String role, String displayName, String avatarUrl) {
  static HoSoView of(Account a) {
    return new HoSoView(a.getUsername(), a.getRole(), a.getDisplayName(), a.getAvatarUrl());
  }
}
@PatchMapping("/me") @Transactional
HoSoView sua(@Valid @RequestBody CapNhatHoSo r, Authentication a) {
  Account acc = repo.findByUsername(a.getName()).orElseThrow();
  if (r.displayName() != null) acc.setDisplayName(r.displayName()); // manual allow-list
  if (r.avatarUrl() != null)   acc.setAvatarUrl(r.avatarUrl());
  return HoSoView.of(acc);
}`, { sm: true, hl: [1, 2, 3, 11, 12] })}
${two(
  box('Compile-time allow-list', `Java ${c('record')} is immutable with only 2 components — Jackson has nowhere to put ${c('role')}. ${c('GET /me')} also returns ${c('HoSoView')}.`, 'xanh'),
  box('Bean Validation built in', `${c('@Valid')} checks ${c('@Size')} and ${c('@Pattern("https://.+")')} on the DTO before your handler runs.`, 'lam')
)}`,
  },

  /* 11. Kiểm chứng bản vá bằng output thật */
  {
    t: 'Verifying the fix: measured output',
    body: `
${term(`# 7. Fixed PATCH /me accepts record CapNhatHoSo
$ curl -X PATCH /me -H "Authorization: Bearer $AN" \\
  -d '{"displayName":"An Tran","role":"ADMIN","passwordHash":"{noop}123"}'
{"username":"SE180124","role":"STUDENT","displayName":"An Tran","avatarUrl":null}
HTTP 200
$ psql: STUDENT {bcrypt}$2a$1

$ curl -X PATCH /me -H "Authorization: Bearer $AN" -d '{"avatarUrl":"javascript:alert(1)"}'
{"detail":"Invalid request content.","instance":"/me","status":400,"title":"Bad Request"}
HTTP 400`, { sm: true, hl: [4, 6, 10] })}
${vsd(
  `<p style="font-size:19px;margin:0"><b>PATCH /v0/me</b> (Entity in &amp; out)</p><p style="font-size:18px;margin:6px 0 0">• ${c('role')} overwritten to <b>ADMIN</b><br>• ${c('passwordHash')} &amp; IDs leaked in response<br>• Accepts ${c('javascript:alert(1)')} (stored XSS)</p>`,
  `<p style="font-size:19px;margin:0"><b>PATCH /me</b> (Record DTO in &amp; out)</p><p style="font-size:18px;margin:6px 0 0">• DB stays <b>STUDENT</b> &amp; ${c('{bcrypt}')}<br>• Response has only 4 safe view fields<br>• ${c('@Pattern("https://.+")')} blocks XSS → <b>400</b></p>`
)}`,
  },

  /* 12. Bỏ qua trường lạ hay từ chối với 400? */
  {
    t: 'Ignore unknown fields, or reject them?',
    body: `
<p style="font-size:20px;margin:0">Spring Boot ignores unknown JSON fields by default. Flip one property to reject probes with <b>400</b>: ${c('spring.jackson.deserialization.fail-on-unknown-properties=true')}</p>
${term(`# 8. Same malicious body with fail-on-unknown-properties=true
$ curl -X PATCH /me -H "Authorization: Bearer $AN" -d '{"displayName":"An Tran","role":"ADMIN"}'
{"detail":"Failed to read request","instance":"/me","status":400,"title":"Bad Request"}
HTTP 400`, { sm: true, hl: [3, 4] })}
${bang(['Mode', 'Pros', 'Trade-off'], [
  ['Lenient (default)', 'Old mobile apps sending removed fields keep working', 'Silent 200 hides probes & frontend typos (' + c('displayname') + ')'],
  ['Strict (400)', 'Logs/alerts flag probes; catches typos immediately', 'Old clients with extra fields fail with 400'],
  ['Middle ground', 'Strict on admin & security routes, lenient elsewhere', '<b>DTO is mandatory in both modes</b>'],
], { crit: true, co: 18 })}
${box('Strict mode WITHOUT a DTO still fails', `Without a DTO, strict mode STILL accepts ${c('"role":"ADMIN"')} — because ${c('role')} is a known property of the ${c('Account')} entity!`, 'do2')}`,
  },

  /* 13. Danh sách cho phép vs danh sách cấm & các công cụ khác */
  {
    t: 'Allow-list vs deny-list: other tools you will meet',
    body: `
${allowVsDenySvg()}
${bang(['Tool', 'Strategy', 'When & why'], [
  [`Request/Response ${c('record')} DTO`, '<span class="xanh">Allow-list</span>', '<b>Default choice</b> — per use case; new columns stay hidden by default'],
  [`${c('@JsonIgnore')} / ${c('READ_ONLY')}`, '<span class="do">Deny-list</span>', 'Fragile on a shared entity — easy to forget on new fields; also hides reads'],
  [`${c('@InitBinder')} + ${c('setAllowedFields')}`, '<span class="xanh">Allow-list</span>', 'Same allow-list idea for classic Spring MVC HTML forms (older style)'],
  ['MapStruct / constructor copy', '<span class="xanh">Mapper</span>', 'Safe <b>as long as</b> the source is a DTO containing only allowed fields'],
], { crit: true, co: 19 })}`,
  },

  /* 14. Góc hacker: GitHub 2012 & Spring4Shell 2022 */
  {
    t: 'Hacker corner: GitHub (2012) & Spring4Shell (2022)',
    body: `
${incidentsSvg()}
${two(
  box('GitHub 2012 lesson', 'Attacker steps: read the form, guess an internal attribute, add it, submit. GitHub fixed it in hours; <b>Rails 4</b> made strong parameters (allow-list) the default.', 'lam'),
  box('Spring4Shell lesson', 'Exploited within days of disclosure. Defence: upgrade to Spring <b>5.3.18+ / 5.2.20+</b> AND never bind request data into objects wider than the form.', 'xanh')
)}`,
  },

  /* 15. So sánh với Node.js (Express & Prisma) */
  {
    t: 'Compared with Node.js (Express & Prisma)',
    body: `
<p style="font-size:20px;margin:0">JS equivalents: ${c('Object.assign(user, req.body)')}, ${c('{...user, ...req.body}')}, Prisma ${c('update({ data: req.body })')}.</p>
${js(`const user = { id: 2, username: 'SE180123', role: 'STUDENT', displayName: null };
const body = JSON.parse('{"displayName":"Lan","role":"ADMIN","__proto__":{"isAdmin":true}}');
const sai  = Object.assign({ ...user }, body);                      // escalates + pollutes!
const CHO_PHEP = ['displayName', 'avatarUrl'];
const dung = { ...user, ...Object.fromEntries(
  Object.entries(body).filter(([k]) => CHO_PHEP.includes(k))) };    // allow-list
const la   = Object.keys(body).filter((k) => !CHO_PHEP.includes(k)); // zod .strict() style`, { sm: true, hl: [2, 3] })}
${term(`Object.assign       : {"id":2,"username":"SE180123","role":"ADMIN","displayName":"Lan"} | isAdmin = true
allow-list          : {"id":2,"username":"SE180123","role":"STUDENT","displayName":"Lan"}
kiểu zod .strict()  : 400 — trường không được phép: role, __proto__`, { sm: true, hl: [1], title: 'node 22 · measured output' })}
${two(
  box('JavaScript-only twist', `${c('__proto__')} in JSON mutates the prototype → <b>prototype pollution</b> (${c('isAdmin = true')}).`, 'do2'),
  box('Same fix in both ecosystems', `Express: <b>zod</b> with ${c('.strict()')} or ${c('.pick()')} · Spring Boot: Java ${c('record')} DTO.`, 'xanh')
)}`,
  },

  /* 16. Đời thường, đi làm & danh sách soát mã */
  {
    t: 'In real life, at work & code review checklist',
    body: `
${icards([
  [icoAlert, 'SWP391 tutorial trap', `Tutorial code like ${c('@RequestBody User u')} is everywhere. Grep your repo for ${c('@RequestBody')} + entity names.`],
  [icoTable, 'Hidden admin tools', 'CSV user importers that map every column, or “PATCH any field” endpoints built for frontend convenience.'],
  [icoLock, 'Future column leaks', `Returning an entity today silently leaks every column added next year — like a ${c('reset_token')}.`],
  [icoShield, 'No @Entity in routes', `Never put a JPA ${c('@Entity')} in controller signatures — neither as input nor as return type.`],
  [icoFile, 'One record per use case', `Dedicated request ${c('record')} with ${c('@Valid')}, dedicated response view ${c('record')} for output.`],
  [icoSearch, 'Code review red flags', `Flag ${c('readerForUpdating')}, ${c('BeanUtils.copyProperties')}, and ${c('@ModelAttribute')} on entities.`],
], 3, { fs: 18 })}
${box('One rule for every PR', 'If a controller method mentions an <b>@Entity</b> in its parameters or return type, request a DTO before approving.', 'xanh')}`,
  },

  /* 17. Phỏng vấn viên sẽ hỏi */
  {
    t: 'What the interviewer will ask',
    body: `
${bang(['Interview question', 'Strong, concise answer'], [
  ['1. Mass assignment & Spring fix?', `Binding client input onto an object with extra fields. Fix: request ${c('record')} DTOs + explicit mapping; never ${c('@Entity')} as ${c('@RequestBody')}.`],
  [`2. Why not ${c('@JsonIgnore')} on ${c('role')}?`, 'It is a <b>deny-list</b> on a shared class: easy to forget on new sensitive fields, and it hides the field in responses where you may need it.'],
  ['3. Role changed, still 403 until re-login?', 'The JWT is a <b>snapshot</b> from login time; authorization reads token claims, not the DB (why access tokens stay short, lesson 9.5).'],
  ['4. What was Spring4Shell?', `<b>CVE-2022-22965</b>: ${c('DataBinder')} bound ${c('class.module.classLoader')} on JDK 9+ → Tomcat JSP shell RCE; fixed in Spring 5.3.18 / 5.2.20.`],
  ['5. What is OWASP API3:2023?', '<b>BOPLA</b> (Broken Object Property Level Authorization) — covers both writing (mass assignment) and reading (excessive data exposure).'],
], { crit: true, co: 18 })}
${box('Interview tip', 'Always name <b>both sides</b> of OWASP API3 (write + read) and frame DTOs as an <b>allow-list per use case</b>.', 'lam')}`,
  },

  /* 18. Bài tập nhỏ + lời giải */
  {
    t: 'Exercise: predict all nine outcomes',
    body: `
<ol style="font-size:20px">
<li>Predict status code &amp; DB ${c('role')} for 3 bodies against vulnerable ${c('PATCH /v0/me')}.</li>
<li>Predict the same 3 bodies against fixed ${c('PATCH /me')} — default vs. strict mode.</li>
<li>List every field in the ${c('PATCH /v0/me')} response a student should never see, and why.</li>
</ol>
${bang(['Request body', '/v0/me', '/me (default)', '/me (strict)'], [
  [c('{"displayName":"A"}'), '200 · STUDENT', '200 · STUDENT', '200 · STUDENT'],
  [c('{"displayName":"A","role":"ADMIN"}'), '<span class="do">200 · ADMIN</span>', '<span class="xanh">200 · STUDENT</span> (ignored)', '<span class="xanh">400 · STUDENT</span>'],
  [c('{"id":1}'), '<span class="do">500 · unchanged</span> (JPA)', '<span class="xanh">200 · STUDENT</span> (no-op)', '<span class="xanh">400 · STUDENT</span>'],
], { crit: true, co: 18, cap: 'Answer matrix — HTTP status &amp; resulting DB role (PATCH)' })}
${box('Answer — leaked fields in /v0/me', `• ${c('passwordHash')} — BCrypt hash gives attackers material for offline cracking.<br>• ${c('id')} &amp; ${c('studentId')} — internal keys that make IDOR guessing easier (lesson 10.2).<br>• ${c('role')} — harmless to read, yet proves the raw JPA entity is being serialized.`, 'xanh')}`,
  },

  /* 19. Tự kiểm 3 câu */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why didn’t the database ${c('CHECK')} constraint on ${c('role')} block ${c('{"role":"ADMIN"}')} on ${c('PATCH /v0/me')}?</li>
<li>If you enable ${c('fail-on-unknown-properties=true')}, do you still need a request DTO? Why?</li>
<li>What two vulnerabilities belong to OWASP API3:2023, and what single habit causes both?</li>
</ol>
${box('Answers', `1) ${c('ADMIN')} is a valid role in the CHECK — the DB checks value validity, not who may set it. 2) <b>Yes</b> — without a DTO, ${c('role')} is a known entity property so strict mode still accepts it. 3) <b>Mass assignment</b> (write) &amp; <b>excessive exposure</b> (read) — both from using an entity as API body.`, 'xanh')}`,
  },

  /* 20. Tóm tắt + bài sau */
  {
    t: 'Summary',
    body: `
${flow([
  { t: 'Request record', s: 'allow-list + @Valid', mau: '#2f7d4f' },
  { t: 'Explicit copy', s: 'only allowed fields', mau: '#e08a1e' },
  { t: 'JPA Entity', s: 'private in service', mau: '#336791' },
  { t: 'Response record', s: 'safe view, no secrets', mau: '#2f7d4f' },
], { h: 122, fs: 21 })}
<ul style="font-size:21px">
<li>${c('readerForUpdating')} into an entity + one extra field = <b>ADMIN</b> after re-login (measured)</li>
<li>Returning an entity leaks <b>BCrypt hashes</b> and internal IDs even on honest requests</li>
<li>${c('@ModelAttribute')} on entities has the same bug; Spring only blocks ${c('class.*')} since Spring4Shell</li>
<li>Fix: <b>request record</b> (allow-list) + <b>response record</b> + validation + optional strict mode (400)</li>
<li>Node.js has the same bug (${c('Object.assign')}) plus <b>prototype pollution</b> — fix with ${c('zod .strict()')}</li>
</ul>
${box('Next: Lesson 10.2 — IDOR (Broken Object Level Authorization)', 'Properties are locked down — next we test what happens when a student changes an object ID in the URL.', 'lam')}`,
  },
]);
