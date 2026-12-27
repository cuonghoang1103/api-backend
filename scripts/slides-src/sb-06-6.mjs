/**
 * sb-06-6 — Spring Boot · Chapter 6 · Lesson 6.6 "Chapter 6 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Lab6App + E66YtApp trên Spring Boot 4.1.2, Hibernate ORM 7.4.13.Final, PostgreSQL 16.15).
 */
import {
  lamDeck, java, sql, term, bang, two, three, cot, box, icards, iconSvg, layers, flow, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-06-6',
  code: 'SB 6.6',
  title: 'Chapter 6 lab + interview questions',
  sub: 'LabFlow JPA data layer · 8 checks · Hibernate Statistics · 5 interview Q&As',
};

/* Icon SVG nét mảnh (24×24) cho thẻ icards. */
const icDb = (m = '#336791') => iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', m);
const icCheck = (m = '#2f7d4f') => iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 5-5.5"/>', m);
const icBolt = (m = '#e08a1e') => iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', m);
const icMic = (m = '#b85a2b') => iconSvg('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/><path d="M9 21h6"/>', m);
const icLock = (m = '#e08a1e') => iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', m);
const icSearch = (m = '#b85a2b') => iconSvg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', m);
const icLayers = (m = '#336791') => iconSvg('<path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5L12 21l9-4.5"/>', m);
const icLink = (m = '#e08a1e') => iconSvg('<path d="M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11.2 4.7"/><path d="M14 11a5 5 0 0 0-7.1 0l-2.8 2.8a5 5 0 0 0 7.1 7.1l1.6-1.6"/>', m);
const icClock = (m = '#2f7d4f') => iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', m);
const icShield = (m = '#c0392b') => iconSvg('<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/>', m);

/* Slide 3: Ẩn dụ ngôi nhà đã xây sẵn (ddl-auto=validate vs update). */
const builtHouse = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs><marker id="mHouse" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="500" height="254" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="258" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Toy project: ddl-auto=update</text>
  <path d="M108,118 L258,64 L408,118" fill="none" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="8 6"/>
  <rect x="128" y="118" width="260" height="92" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <rect x="150" y="138" width="96" height="52" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="198" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">ALTER</text>
  <rect x="270" y="138" width="96" height="52" rx="6" fill="#fde2e0" stroke="#c0392b" stroke-width="2"/>
  <text x="318" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">CREATE</text>
  <text x="258" y="242" text-anchor="middle" font-size="17" fill="#555">Hibernate knocks down &amp; alters walls on startup</text>

  <line x1="518" y1="135" x2="582" y2="135" stroke="#b85a2b" stroke-width="4" marker-end="url(#mHouse)"/>
  <text x="550" y="118" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Real</text>
  <text x="550" y="162" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">jobs</text>

  <rect x="594" y="8" width="508" height="254" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="848" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Lab 6: ddl-auto=validate (fixed walls)</text>
  <path d="M648,118 L848,64 L1048,118" fill="none" stroke="#2f7d4f" stroke-width="4"/>
  <rect x="664" y="118" width="368" height="92" rx="6" fill="#fff" stroke="#2f7d4f" stroke-width="3.5"/>
  <rect x="680" y="138" width="104" height="52" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="732" y="170" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Lab ✓</text>
  <rect x="796" y="138" width="104" height="52" rx="6" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="848" y="170" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Booking ✓</text>
  <rect x="912" y="138" width="104" height="52" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="964" y="170" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Student ✓</text>
  <text x="848" y="242" text-anchor="middle" font-size="17" fill="#555">Tables already exist — entities must match columns</text>
</svg>`;

/* Slide 4: ERD schema cố định của LabFlow (labs, bookings, students). */
const schemaErd = () => {
  const boxTbl = (x, w, title, mau, rows) => {
    let s = `<rect x="${x}" y="12" width="${w}" height="248" rx="12" fill="#fff" stroke="${mau}" stroke-width="3"/>`;
    s += `<rect x="${x}" y="12" width="${w}" height="46" rx="10" fill="${mau}"/>`;
    s += `<text x="${x + w / 2}" y="43" text-anchor="middle" font-size="22" font-weight="800" fill="#fff" font-family="Menlo,monospace">${title}</text>`;
    rows.forEach(([tag, col, note], i) => {
      const y = 92 + i * 36;
      if (tag) {
        const bg = tag === 'PK' ? '#e08a1e' : tag === 'FK' ? '#336791' : '#2f7d4f';
        s += `<rect x="${x + 12}" y="${y - 20}" width="40" height="26" rx="5" fill="${bg}"/>`;
        s += `<text x="${x + 32}" y="${y - 1}" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${tag}</text>`;
      }
      s += `<text x="${x + (tag ? 60 : 16)}" y="${y}" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">${col}</text>`;
      if (note) s += `<text x="${x + w - 12}" y="${y}" text-anchor="end" font-size="16" fill="#666">${note}</text>`;
    });
    return s;
  };
  return `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">` +
    boxTbl(8, 298, 'labs', '#336791', [
      ['PK', 'id', 'bigint ID'],
      ['UQ', 'code', 'varchar(20)'],
      ['', 'name', 'varchar(100)'],
      ['', 'capacity', 'int NN'],
    ]) +
    boxTbl(386, 338, 'bookings', '#e08a1e', [
      ['PK', 'id', 'bigint ID'],
      ['FK', 'lab_id', '→ labs'],
      ['FK', 'student_id', '→ students'],
      ['', 'start_at / end_at', 'timestamp'],
      ['', 'status', "'PENDING'"],
    ]) +
    boxTbl(804, 298, 'students', '#2f7d4f', [
      ['PK', 'id', 'bigint ID'],
      ['UQ', 'student_code', 'varchar(8)'],
      ['', 'email', 'private'],
      ['', 'phone', 'private'],
    ]) +
    `<line x1="306" y1="128" x2="386" y2="128" stroke="#404040" stroke-width="3"/>` +
    `<text x="346" y="115" text-anchor="middle" font-size="17" font-weight="800" fill="#336791">1 : N</text>` +
    `<line x1="724" y1="164" x2="804" y2="164" stroke="#404040" stroke-width="3"/>` +
    `<text x="764" y="151" text-anchor="middle" font-size="17" font-weight="800" fill="#2f7d4f">N : 1</text>` +
    `</svg>`;
};

/* Slide 9: Bẫy 1 — Batch không có @Transactional vs có @Transactional. */
const batchTrapSvg = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs><marker id="mBatch" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="6" y="6" width="1098" height="108" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="24" y="34" font-size="18" font-weight="800" fill="#a52a1d">✗ No @Transactional on datLo() — each save() auto-commits</text>
  <rect x="24" y="48" width="190" height="50" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="119" y="79" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">save(item 1) ✓</text>
  <line x1="214" y1="73" x2="254" y2="73" stroke="#404040" stroke-width="2.5" marker-end="url(#mBatch)"/>
  <rect x="260" y="48" width="188" height="50" rx="8" fill="#2f7d4f"/>
  <text x="354" y="79" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">COMMIT (6 → 7)</text>
  <line x1="448" y1="73" x2="488" y2="73" stroke="#404040" stroke-width="2.5" marker-end="url(#mBatch)"/>
  <rect x="494" y="48" width="230" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="609" y="79" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">item 2 overlaps → 409</text>
  <line x1="724" y1="73" x2="764" y2="73" stroke="#404040" stroke-width="2.5" marker-end="url(#mBatch)"/>
  <rect x="770" y="48" width="314" height="50" rx="8" fill="#c0392b"/>
  <text x="927" y="79" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">HTTP 409 · DB leaked row 7 ✗</text>

  <rect x="6" y="128" width="1098" height="108" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="156" font-size="18" font-weight="800" fill="#1f6b40">✓ @Transactional on datLo() — one atomic transaction</text>
  <rect x="24" y="168" width="700" height="56" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5" stroke-dasharray="7 5"/>
  <rect x="38" y="176" width="176" height="40" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="126" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">save(item 1)</text>
  <line x1="214" y1="196" x2="250" y2="196" stroke="#404040" stroke-width="2.5" marker-end="url(#mBatch)"/>
  <rect x="256" y="176" width="230" height="40" rx="7" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="371" y="202" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">item 2 → RuntimeEx</text>
  <line x1="486" y1="196" x2="522" y2="196" stroke="#404040" stroke-width="2.5" marker-end="url(#mBatch)"/>
  <rect x="528" y="176" width="182" height="40" rx="7" fill="#e08a1e"/>
  <text x="619" y="202" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">ROLLBACK ALL</text>
  <line x1="724" y1="196" x2="764" y2="196" stroke="#404040" stroke-width="2.5" marker-end="url(#mBatch)"/>
  <rect x="770" y="172" width="314" height="48" rx="8" fill="#2f7d4f"/>
  <text x="927" y="202" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">HTTP 409 · DB stays 6 rows ✓</text>
</svg>`;

/* Slide 10: Bẫy 2 — Tự map entity = 8 câu SELECT vs 1 câu JPQL join projection. */
const nPlusOneTrapSvg = () => `<svg viewBox="0 0 1110 222" width="1110" height="222" font-family="Arial">
  <defs><marker id="mTrap" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="8" width="632" height="206" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="322" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ findAll(sort) + Java filter + lazy getters</text>
  <rect x="26" y="58" width="182" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="117" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">1 SELECT</text>
  <text x="117" y="122" text-anchor="middle" font-size="16" fill="#555">all bookings</text>
  <text x="225" y="108" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">+</text>
  <rect x="242" y="58" width="176" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="330" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">3 SELECTs</text>
  <text x="330" y="122" text-anchor="middle" font-size="16" fill="#555">3 lab proxies</text>
  <text x="435" y="108" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">+</text>
  <rect x="452" y="58" width="168" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="536" y="92" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">4 SELECTs</text>
  <text x="536" y="122" text-anchor="middle" font-size="16" fill="#555">4 students</text>
  <text x="322" y="188" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">= 8 SELECTs for 5 rows (thousands in prod!)</text>

  <line x1="646" y1="111" x2="698" y2="111" stroke="#b85a2b" stroke-width="4" marker-end="url(#mTrap)"/>

  <rect x="708" y="8" width="396" height="206" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="906" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ JPQL constructor projection</text>
  <rect x="734" y="60" width="344" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="906" y="94" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">1 SELECT (2 JOINs)</text>
  <text x="906" y="124" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">select new BookingView(…)</text>
  <text x="906" y="188" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Passes Check 2 &amp; Check 8 ✓</text>
</svg>`;

/* Slide 11: Khoảng nửa mở [08:00, 10:00) vs [10:00, 12:00). */
const halfOpenSvg = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <rect x="6" y="6" width="1098" height="136" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <line x1="48" y1="96" x2="640" y2="96" stroke="#888" stroke-width="3"/>
  <text x="86" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">08:00</text>
  <text x="340" y="126" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">10:00</text>
  <text x="594" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">12:00</text>
  <rect x="86" y="34" width="242" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="207" y="62" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Existing [08:00, 10:00)</text>
  <circle cx="86" cy="96" r="6" fill="#336791"/>
  <circle cx="328" cy="96" r="6" fill="#fff" stroke="#336791" stroke-width="3"/>
  <rect x="352" y="34" width="242" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="473" y="62" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Adjacent [10:00, 12:00)</text>
  <circle cx="352" cy="96" r="6" fill="#2f7d4f"/>
  <circle cx="594" cy="96" r="6" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <text x="680" y="54" font-size="18" font-weight="800" fill="#1f6b40">✓ startAt &lt; :end AND endAt &gt; :start</text>
  <text x="702" y="78" font-size="16" fill="#555">10:00 &gt; 10:00 is false → 201 Created</text>
  <text x="680" y="112" font-size="18" font-weight="800" fill="#a52a1d">✗ Using &lt;= and &gt;= blocks 10:00 → 409!</text>
</svg>`;

/* Slide 12: Biểu đồ thanh Hibernate Statistics (4 vs 1 vs 1). */
const statsBarsSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <rect x="6" y="4" width="1098" height="168" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="26" y="38" font-size="18" font-weight="800" fill="#a52a1d">A. LAZY loop</text>
  <rect x="210" y="18" width="440" height="30" rx="6" fill="#c0392b"/>
  <text x="666" y="39" font-size="17" font-weight="700" fill="#a52a1d">4 SELECTs (1 bookings + 3 cached labs)</text>

  <text x="26" y="82" font-size="18" font-weight="800" fill="#1f6b40">B. @EntityGraph</text>
  <rect x="210" y="62" width="110" height="30" rx="6" fill="#2f7d4f"/>
  <text x="336" y="83" font-size="17" font-weight="700" fill="#1f6b40">1 SELECT (LEFT JOIN labs)</text>

  <text x="26" y="126" font-size="18" font-weight="800" fill="#245077">C. JOIN FETCH</text>
  <rect x="210" y="106" width="110" height="30" rx="6" fill="#336791"/>
  <text x="336" y="127" font-size="17" font-weight="700" fill="#245077">1 SELECT (INNER JOIN labs)</text>

  <text x="26" y="160" font-size="16" fill="#555" font-family="Menlo,monospace">hibernate.generate_statistics=true → Statistics.getPrepareStatementCount()</text>
</svg>`;

/* Slide 18: Stretch — 10 sinh viên đặt cùng một khung giờ (race condition). */
const raceSvg = () => `<svg viewBox="0 0 640 426" width="640" height="426" font-family="Arial">
  <defs><marker id="mRace" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="6" y="6" width="628" height="414" rx="14" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2.5"/>
  <text x="320" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">10 parallel requests for the same slot</text>

  <rect x="34" y="62" width="250" height="44" rx="8" fill="#336791"/>
  <text x="159" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Request #1</text>
  <rect x="356" y="62" width="250" height="44" rx="8" fill="#e08a1e"/>
  <text x="481" y="90" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Request #2 … #10</text>

  <line x1="159" y1="106" x2="159" y2="140" stroke="#404040" stroke-width="2.5" marker-end="url(#mRace)"/>
  <line x1="481" y1="106" x2="481" y2="140" stroke="#404040" stroke-width="2.5" marker-end="url(#mRace)"/>

  <rect x="34" y="146" width="250" height="68" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="159" y="176" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">SELECT overlap</text>
  <text x="159" y="200" text-anchor="middle" font-size="16" fill="#555">sees 0 rows ✓</text>

  <rect x="356" y="146" width="250" height="68" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="481" y="176" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">SELECT overlap</text>
  <text x="481" y="200" text-anchor="middle" font-size="16" fill="#555">also sees 0 rows ✓</text>

  <line x1="159" y1="214" x2="159" y2="248" stroke="#404040" stroke-width="2.5" marker-end="url(#mRace)"/>
  <line x1="481" y1="214" x2="481" y2="248" stroke="#404040" stroke-width="2.5" marker-end="url(#mRace)"/>

  <rect x="34" y="254" width="250" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="159" y="289" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">INSERT + COMMIT</text>

  <rect x="356" y="254" width="250" height="58" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="481" y="289" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">INSERT + COMMIT</text>

  <rect x="34" y="336" width="572" height="64" rx="10" fill="#c0392b"/>
  <text x="320" y="366" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Double booking! Check-then-insert races</text>
  <text x="320" y="390" text-anchor="middle" font-size="16" fill="#fde2e0">Same pattern as Lesson 6.5's wallet → fixed in Chapter 7</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 6 — Spring Data JPA +…', bai: '6.6' }, [
  {
    cover: true,
    t: 'Chapter 6 Lab &amp;<br>Interview Questions',
    sub: 'Build LabFlow’s JPA data layer on a fixed PostgreSQL schema ·<br>8 automated checks · Hibernate Statistics · 5 interview Q&amp;As',
  },

  {
    t: 'What you will build and prove',
    giua: true,
    body: icards([
      [icDb(), 'Fixed-schema JPA', 'Match existing PostgreSQL tables (<b>labs</b>, <b>students</b>, <b>bookings</b>) with <code class="i">ddl-auto=validate</code> — zero DDL edits.'],
      [icCheck(), '8 automated checks', 'Grader <code class="i">cham.sh</code> verifies HTTP status codes, PostgreSQL rows, and SQL statement counts in the server log.'],
      [icBolt(), 'Measure N+1 in Java', 'Enable Hibernate <code class="i">Statistics</code> and cut 4 SELECTs down to 1 with <code class="i">@EntityGraph</code> or <code class="i">JOIN FETCH</code>.'],
      [icMic(), '5 interview Q&amp;As', 'Answer persistence context, owning side, <code class="i">LAZY</code>, rollback, and JPQL injection in under 1 minute with real numbers.'],
    ], 2, { fs: 21 }) +
    box('Verified scores on real stack', 'Starter scores <b>1/8</b> · two realistic traps score <b>7/8</b> each · reference solution scores <b>8/8 three runs in a row</b> (Spring Boot 4.1.2 · Hibernate ORM 7.4.13.Final · PostgreSQL 16.15).', 'lam'),
  },

  {
    t: 'Everyday example first: moving into a built house',
    body: `${builtHouse()}
<p style="font-size:22px;margin:0">In real backend jobs, the database tables <b>already exist</b> before you write your first entity. Your job is to measure the rooms and fit your code inside — never knock down shared walls.</p>
${two(
  box('Why validate beats update', 'With <code class="i">ddl-auto=validate</code>, Hibernate refuses to boot if a column name, type, or constraint mismatches — catching bugs before traffic hits.', 'xanh'),
  box('What the grader inspects', 'Not just JSON responses: <code class="i">cham.sh</code> checks the <b>actual rows</b> in PostgreSQL and counts the <b>SQL statements</b> Hibernate sent.', 'lam'),
)}`,
  },

  {
    t: 'The fixed PostgreSQL schema (LabFlow)',
    body: `${schemaErd()}
${two(
  box('Seed data (reloaded on every run)', '<b>3 labs</b> (<code class="i">IOT-01</code>, <code class="i">NET-02</code>, <code class="i">AI-03</code>) · <b>4 students</b> (<code class="i">SE180123</code>–<code class="i">SE180126</code> with email &amp; phone) · <b>5 bookings</b> (4 on 2030-01-15, 1 on 2030-01-16).', 'lam'),
  box('Mapping rules to match', 'All PKs use <code class="i">GENERATED BY DEFAULT AS IDENTITY</code> → <code class="i">GenerationType.IDENTITY</code>. Columns <code class="i">email</code> and <code class="i">phone</code> are <b>private</b> — never return them in booking JSON.', 'do2'),
)}`,
  },

  {
    t: 'The API contract: six endpoints',
    body: bang(
      ['Endpoint', 'Response / behavior', 'Rules &amp; status codes'],
      [
        [c('GET /labs'), '{id, code, name, capacity} sorted by code', 'Done in starter as worked example'],
        [c('GET /labs/{code}/bookings?date='), 'One day’s bookings sorted by startAt', '{id, labCode, studentCode, startAt, endAt, status} — <b>no email/phone</b>'],
        [c('POST /bookings'), 'Body {labCode, studentCode, startAt, endAt}', '<b>201</b> created · unknown lab/student → <b>404</b> · overlap → <b>409</b> · ignore id/status'],
        [c('POST /bookings/batch'), 'JSON array of booking bodies', '<b>All or nothing</b>: 1 conflict → <b>409</b>, zero rows saved'],
        [c('PATCH /bookings/{id}/cancel'), 'Marks status CANCELLED', 'Slot becomes free for rebooking'],
        [c('GET /bookings?studentCode=&page=&size='), '{items, total}', 'Sorted by startAt then id; cap size &lt;= 50'],
      ],
      { crit: true, co: 18 },
    ) +
    box('Starter BookingController', 'Implements <code class="i">GET /labs</code> via <code class="i">LabRepository.findAllByOrderByCodeAsc()</code> + <code class="i">LabView</code> record. The other five endpoints throw <code class="i">501 NOT_IMPLEMENTED ("TODO")</code>.', 'lam'),
  },

  {
    t: 'Setup, grading flow &amp; starter baseline (1/8)',
    body: `${flow([
      { t: '1. run.sh net', s: 'Postgres 16 · log_statement=all', mau: '#336791' },
      { t: '2. chay.sh (build &amp; run)', s: 'reload schema · mvn · Lab6App', mau: '#e08a1e' },
      { t: '3. cham.sh', s: 'HTTP + DB rows + SQL count', mau: '#2f7d4f' },
    ], { h: 112, fs: 21 })}
${term(`C6_LOGSQL=all bash lab/c6/run.sh net              # Postgres sb-c6-pg + port 41880
bash lab/c6/lab6/chay.sh $PWD/lab/c6/lab6/starter # reload schema, build, run Lab6App
bash lab/c6/lab6/cham.sh                          # 8 checks`, { sm: true, title: 'run & grade commands' })}
${term(`PASS 1 GET /labs ⇒ 200, 3 lab sắp theo mã
FAIL 2 lịch ngày ⇒ 3 lượt, có studentCode, không lộ email/phone — nhận 501 [] …
FAIL 3 đặt 201 / lab lạ 404 / trùng giờ 409 — nhận 501 (id=), 501, 501
FAIL 4 lô có lượt trùng ⇒ 409, không lưu lượt nào — nhận 501, số dòng 5 ⇒ 5
FAIL 5 huỷ ⇒ CANCELLED, khung giờ đặt lại được — nhận 501, status=PENDING, đặt lại 501
FAIL 6 body có id/status ⇒ dòng mới PENDING, lượt 1 không đổi — nhận 501 …
FAIL 7 phân trang (1 mục, tổng 2) + chuỗi tấn công ⇒ 0 — nhận 501 [], tấn công 501 …
FAIL 8 lịch ngày ⇒ ≤ 2 câu SELECT — đếm được 0 câu SELECT (cần bật log_statement=all)`, { sm: true, hl: [1], title: 'starter output — 1/8' })}`,
  },

  {
    t: 'The eight automated checks',
    body: bang(
      ['Check', 'What cham.sh verifies (HTTP + DB + SQL log)', 'Lesson'],
      [
        ['1 · GET /labs', 'Boots with <code class="i">ddl-auto=validate</code> and returns 3 labs sorted by code', '6.1'],
        ['2 · Day schedule', 'Exact bookings 1, 2, 3 with student codes; zero email or phone in JSON', '6.3, 6.4'],
        ['3 · Create', '201 for 10:00–12:00 after 08:00–10:00 (half-open); 404 unknown lab; 409 for 09:00–09:30', '5.5, 6.4'],
        ['4 · Batch', 'Second item overlaps ⇒ <b>409</b> and PostgreSQL row count is unchanged', '6.5'],
        ['5 · Cancel', 'DB stores <code class="i">CANCELLED</code>; 13:30–14:30 can be booked again (dirty checking)', '6.2'],
        ['6 · id/status body', '<code class="i">{"id":1,"status":"APPROVED",…}</code> inserts new PENDING row; booking 1 unchanged', '6.2'],
        ['7 · Paging + SQLi', '<code class="i">page=0&amp;size=1</code> ⇒ 1 item, total 2, id 1; <code class="i">x\' or \'1\'=\'1</code> ⇒ total 0', '6.4'],
        ['8 · SQL count', 'Day schedule sends <b>≤ 2 SELECTs</b> to PostgreSQL (counted in PG log)', '6.3, 6.4'],
      ],
      { crit: true, co: 17 },
    ) +
    box('Done when', '<code class="i">cham.sh</code> prints <b>8/8 three times in a row</b> (rerun <code class="i">chay.sh</code> before each), and your code uses <b>no entity</b> as a request or response body.', 'xanh'),
  },

  {
    t: 'Grading rubric (10 points) &amp; local Docker setup',
    body: icards([
      [icCheck(), 'Correctness — 6 pts', '<b>8/8</b> three times: <b>6</b> · <b>7/8</b>: <b>4</b> · <b>6/8</b>: <b>3</b> · fewer: 1 pt per two PASS checks.'],
      [icDb(), 'Mapping — 2 pts', 'Entities pass <code class="i">validate</code>; every <code class="i">@ManyToOne</code> is <code class="i">LAZY</code>; no child→parent cascade; no unsafe setters.'],
      [icLock(), 'Transactions — 1 pt', '<code class="i">@Transactional</code> on service methods (not controllers), <code class="i">readOnly</code> on reads, no self-invocation trap.'],
      [icSearch(), 'Queries — 1 pt', 'Bound parameters everywhere; projections for read endpoints; deterministic <code class="i">ORDER BY</code>.'],
    ], 2, { fs: 20 }) +
    box('Running without the course scripts', 'Start <code class="i">postgres:16</code> with <code class="i">-c log_statement=all</code>, load <code class="i">schema.sql</code> via <code class="i">psql</code>, launch <code class="i">Lab6App</code> on port 8080, and call <code class="i">cham.sh 8080</code> (check 8 reads <code class="i">docker logs sb-c6-pg</code>). Rerun after every edit — the schema reloads fresh each time.', 'lam'),
  },

  {
    t: 'Trap 1: batch without @Transactional (scores 7/8)',
    body: `${batchTrapSvg()}
${term(`PASS 3 đặt 201 / lab lạ 404 / trùng giờ 409
FAIL 4 lô có lượt trùng ⇒ 409, không lưu lượt nào — nhận 409, số dòng 6 ⇒ 7`, { sm: true, hl: [2], title: 'real trap output — 7/8' })}
${box('Why a quick manual test misses it', 'The HTTP status is a valid <b>409</b>, so testing in Postman looks right. Only inspecting the PostgreSQL row count (<b>6 ⇒ 7</b>) proves the first item of the “failed” batch was committed.', 'do2')}`,
  },

  {
    t: 'Trap 2: manual entity mapping = 8 SELECTs (7/8)',
    body: `${nPlusOneTrapSvg()}
${term(`PASS 7 phân trang (1 mục, tổng 2) + chuỗi tấn công ⇒ 0
FAIL 8 lịch ngày ⇒ ≤ 2 câu SELECT — đếm được 8 câu SELECT (cần bật log_statement=all)
== 7/8 ==`, { sm: true, hl: [2, 3], title: 'real trap output — 7/8' })}
${box('Right JSON, wrong query count', 'Calling <code class="i">findAll(sort)</code>, filtering in Java, then calling <code class="i">getLab().getCode()</code> &amp; <code class="i">getStudent().getStudentCode()</code> triggers <b>1 + 3 + 4 = 8 SELECTs</b> — thousands on a real table.', 'do2')}`,
  },

  {
    t: 'Three more traps: leaks, mass assignment &amp; &lt;=',
    body: `${halfOpenSvg()}
${vsd(
  `<ul style="font-size:19px;margin:0;gap:8px">
    <li><b>Return Entity</b> (even with <code class="i">@JsonIgnore</code>): a column added next month leaks automatically (Check 2).</li>
    <li><code class="i">save(bodyMappedToEntity)</code>: JSON with <code class="i">"id":1</code> overwrites booking 1 in PostgreSQL (Check 6).</li>
    <li><code class="i">&lt;=</code> <b>instead of</b> <code class="i">&lt;</code>: flags adjacent 10:00–12:00 booking as 409 conflict (Check 3).</li>
  </ul>`,
  `<ul style="font-size:19px;margin:0;gap:8px">
    <li><b>DTO / JPQL projection</b> (<code class="i">BookingView</code>): allow-lists output columns permanently.</li>
    <li><code class="i">BookingRequest</code> <b>record</b>: no <code class="i">id</code> or <code class="i">status</code> field — always inserts a new <code class="i">PENDING</code> row.</li>
    <li><b>Strict</b> <code class="i">&lt;</code> <b>and</b> <code class="i">&gt;</code>: half-open check allows back-to-back slots immediately.</li>
  </ul>`,
  '✗ Classic JPA traps',
  '✓ Production fixes',
)}`,
  },

  {
    t: 'Measure, don’t guess: Hibernate Statistics &amp; N+1',
    body: `${java(`public interface BookingRepo extends JpaRepository<Booking, Long> {
    // A. N+1: lab LAZY, loop touches b.getLab().getCode() on 10 APPROVED bookings
    List<Booking> findTop10ByStatusOrderByIdAsc(String status);

    // B. Fix 1: @EntityGraph => Spring Data adds LEFT JOIN FETCH
    @EntityGraph(attributePaths = "lab")
    List<Booking> findTop10ByStudentEmailNotNullAndStatusOrderByIdAsc(String status);

    // C. Fix 2: explicit JOIN FETCH in JPQL
    @Query("select b from Booking b join fetch b.lab "
         + "where b.status = :st order by b.id limit 10")
    List<Booking> joinFetch(String st);
}`, { sm: true, hl: [3, 6, 10] })}
${statsBarsSvg()}`,
  },

  {
    t: 'Real SQL output: 4 statements down to 1',
    body: `${term(`=== A. findTop10…: lab LAZY, chạm getLab().getCode() từng dòng
DEBUG SQL : select b1_0.id,b1_0.lab_id,… from bookings b1_0 where b1_0.status=? order by b1_0.id …
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code from labs l1_0 where l1_0.id=?
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code from labs l1_0 where l1_0.id=?
DEBUG SQL : select l1_0.id,l1_0.capacity,l1_0.code from labs l1_0 where l1_0.id=?
số câu SQL (Statistics.getPrepareStatementCount) = 4

=== B. @EntityGraph(attributePaths = "lab")
DEBUG SQL : select b1_0.id,l1_0.id,… from bookings b1_0 left join labs l1_0 on l1_0.id=b1_0.lab_id …
số câu SQL (Statistics.getPrepareStatementCount) = 1

=== C. JPQL join fetch
DEBUG SQL : select b1_0.id,l1_0.id,… from bookings b1_0 join labs l1_0 on l1_0.id=b1_0.lab_id …
số câu SQL (Statistics.getPrepareStatementCount) = 1`, { sm: true, hl: [6, 10, 14], title: 'E66YtApp — 10 APPROVED bookings, lab LAZY' })}
${two(
  box('Why 4 SELECTs, not 11?', 'The 10 bookings use only <b>3 distinct labs</b> (NET-02, AI-03, IOT-01). The 1st-level cache reuses already-loaded labs — why N+1 hides in small test DBs and explodes in prod.', 'do2'),
  box('Guard builds automatically', 'Assert <code class="i">Statistics.getPrepareStatementCount()</code> in integration tests (Ch 11) to fail CI whenever a page adds extra queries. <b>Chapter 7</b> starts right here.', 'xanh'),
)}`,
  },

  {
    t: 'Reference solution: four clean layers',
    body: `${layers([
      { t: 'BookingController', s: 'HTTP ↔ DTO records', mau: '#e08a1e', ben: 'BookingRequest in · BookingView out' },
      { t: 'BookingService', s: '@Transactional boundary', mau: '#336791', ben: 'readOnly reads · atomic batch · dirty check' },
      { t: 'BookingRepository', s: 'JPQL projections &amp; queries', mau: '#2f7d4f', ben: 'select new BookingView · countQuery' },
      { t: 'PostgreSQL (fixed)', s: 'ddl-auto=validate', mau: '#b85a2b', ben: 'labs · students · bookings (IDENTITY)' },
    ], { bh: 66, gap: 28, fs: 21, mui: ['DTOs only (never entities)', 'runs inside transaction', '1–2 bound SQL statements'] })}
${box('Boundary rule', 'JPA entities stay strictly inside <code class="i">BookingService</code> and <code class="i">BookingRepository</code>. Controllers only exchange immutable Java <code class="i">record</code> views and request DTOs.', 'xanh')}`,
  },

  {
    t: 'Solution (1/3): the safe Booking entity',
    body: `${java(`@Entity @Table(name = "bookings")
public class Booking {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "lab_id")     private Lab lab;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id") private Student student;
    @Column(name = "start_at", nullable = false) private LocalDateTime startAt;
    @Column(name = "end_at", nullable = false)   private LocalDateTime endAt;
    @Column(nullable = false, length = 20)       private String status = "PENDING";
    protected Booking() { }
    public Booking(Lab lab, Student st, LocalDateTime s, LocalDateTime e) { … }
    public void cancel() { this.status = "CANCELLED"; }
}`, { sm: true, hl: [3, 4, 6, 13] })}
${three(
  box('LAZY associations', 'Both <code class="i">@ManyToOne</code> fields are <code class="i">LAZY</code>, non-optional, with zero child→parent cascade.', 'lam'),
  box('Minimal mutators', 'No setters for <code class="i">id</code> or <code class="i">status</code> — only <code class="i">cancel()</code>, triggering dirty checking on commit.', 'xanh'),
  box('Schema exactness', '<code class="i">IDENTITY</code>, snake_case names, <code class="i">nullable=false</code>, and <code class="i">length=20</code> pass <code class="i">validate</code>.', ''),
)}`,
  },

  {
    t: 'Solution (2/3): BookingRepository projections',
    body: `${java(`public interface BookingRepository extends JpaRepository<Booking, Long> {
    String VIEW = "select new labflow.BookingView(b.id, l.code, s.studentCode, "
                + "b.startAt, b.endAt, b.status) from Booking b join b.lab l join b.student s ";
    @Query(VIEW + "where l.code = :code and b.startAt >= :from and b.startAt < :to "
                + "order by b.startAt, b.id")
    List<BookingView> lichNgay(@Param("code") String code, @Param("from") LocalDateTime from, …);
    @Query(value = VIEW + "where s.studentCode = :sc",
           countQuery = "select count(b) from Booking b where b.student.studentCode = :sc")
    Page<BookingView> cuaSinhVien(@Param("sc") String studentCode, Pageable p);
    @Query("select b.id from Booking b where b.lab = :lab and b.status <> 'CANCELLED' "
         + "and b.startAt < :end and b.endAt > :start order by b.id")
    List<Long> trung(@Param("lab") Lab lab, @Param("start") LocalDateTime start, …, Limit limit);
}`, { sm: true, hl: [2, 8, 11] })}
${two(
  box('One SELECT, zero leaks', 'Constructor expression (<code class="i">select new BookingView</code>) joins <code class="i">lab</code> &amp; <code class="i">student</code> in <b>1 SQL query</b> and never selects <code class="i">email</code> or <code class="i">phone</code>.', 'xanh'),
  box('Safe paging &amp; overlap', 'Dedicated <code class="i">countQuery</code> skips joins; <code class="i">Limit.of(1)</code> stops at first overlap; named <code class="i">:params</code> block SQL injection.', 'lam'),
)}`,
  },

  {
    t: 'Solution (3/3): BookingService &amp; 8/8 ×3',
    body: `${java(`@Service public class BookingService {
    @Transactional(readOnly = true) public List<BookingView> lichNgay(String code, LocalDate d) { … }
    @Transactional public BookingView dat(BookingRequest r) {
        Lab lab = labs.findByCode(r.labCode()).orElseThrow(…);
        Student st = students.findByStudentCode(r.studentCode()).orElseThrow(…);
        bookings.trung(lab, r.startAt(), r.endAt(), Limit.of(1)).stream().findFirst()…; // 409
        Booking b = bookings.save(new Booking(lab, st, r.startAt(), r.endAt()));
        bookings.flush(); return bookings.view(b.getId());
    }
    @Transactional public List<BookingView> datLo(List<BookingRequest> ds) {
        return ds.stream().map(this::dat).toList(); // outer TX active ⇒ rollback all
    }
    @Transactional public BookingView huy(Long id) { … b.cancel(); bookings.flush(); … }
}`, { sm: true, hl: [2, 10, 11, 13] })}
${two(
  term(`== 8/8 ==
== 8/8 ==
== 8/8 ==`, { sm: true, hl: [1, 2, 3], title: '3 runs in a row' }),
  box('Thin controller &amp; self-invocation note', '<code class="i">BookingController</code> caps <code class="i">Math.min(size, 50)</code> and sorts by <code class="i">startAt, id</code>. Inside <code class="i">datLo</code>, <code class="i">this::dat</code> is harmless because <code class="i">datLo</code> is already <code class="i">@Transactional</code>.', 'xanh'),
  'r37',
)}`,
  },

  {
    t: 'Stretch challenges: race &amp; native usage query',
    giua: true,
    body: two(
      raceSvg(),
      cot(
        box('Stretch 1 — Prove the concurrency race', 'Fire <b>10 parallel POST /bookings</b> requests for the same slot and count rows in PostgreSQL. Plain <code class="i">SELECT + INSERT</code> allows double bookings — solved with locking in <b>Chapter 7</b>.', 'do2'),
        box('Stretch 2 — Native PostgreSQL report', 'Add <code class="i">GET /labs/{code}/usage?from=&amp;to=</code> for daily booked hours using a native query:', 'lam'),
        sql(`SELECT date_trunc('day', start_at),
       sum(extract(epoch from
         end_at - start_at)) / 3600
FROM bookings …`, { sm: true }),
      ),
      'r64',
    ),
  },

  {
    t: 'Interview round (1/2): persistence, owning side &amp; LAZY',
    body: icards([
      [icLayers(), 'Q1 · “Explain the persistence context and dirty checking.”', 'The set of <b>managed entities</b> inside the current transaction. Hibernate stores initial snapshots and compares them at flush — modifying a managed entity generates an <code class="i">UPDATE</code> with <b>no save() call</b>.'],
      [icLink(), 'Q2 · “What is the owning side, and why did my FK stay null?”', 'The side with <code class="i">@JoinColumn</code>; only it is written to SQL. Modifying only the <code class="i">mappedBy</code> collection leaves the foreign key column <code class="i">NULL</code> — always sync both sides in a helper method.'],
      [icClock(), 'Q3 · “Why should @ManyToOne be LAZY?”', 'JPA defaults <code class="i">@ManyToOne</code> to <b>EAGER</b>, joining on every load and triggering N+1 on lists. Always declare <code class="i">FetchType.LAZY</code> and fetch per use case with joins or projections.'],
    ], 1, { fs: 20 }) +
    box('Under-1-minute structure', 'State the <b>mechanism</b> in one sentence, name the <b>exact bug</b> it prevents, and give the <b>production fix</b> — then drop one concrete number from Chapter 6.', 'lam'),
  },

  {
    t: 'Interview round (2/2): transactions, SQLi &amp; numbers',
    body: icards([
      [icLock('#b85a2b'), 'Q4 · “Checked exception in @Transactional?”', '<b>Commits by default!</b> Spring rolls back only on unchecked (<code class="i">RuntimeException</code> / <code class="i">Error</code>). Use <code class="i">rollbackFor</code> or throw unchecked business exceptions.'],
      [icShield(), 'Q5 · “Is JPA immune to SQL injection?”', '<b>Only with parameters.</b> Concatenated JPQL leaks other entities (we extracted a hash prefix in 6.4), and dynamic <code class="i">Sort</code> columns require an <b>allow-list</b>.'],
    ], 2, { fs: 20 }) +
    bang(
      ['Topic', 'Measured Chapter 6 number', 'Why interviewers care'],
      [
        ['PK generation', '<code class="i">IDENTITY</code> was <b>2.6–2.9× slower</b> than batched sequence', 'Proves you know JDBC batching trade-offs'],
        ['Concurrency', '<b>10 transactions → 9 lost updates</b> without locking', 'Shows you tested races, not just happy paths'],
        ['Query count', '<b>8 SELECTs → 1</b> (Lab 6) · <b>4 → 1</b> (10 rows, 3 cached labs)', 'Demonstrates measuring SQL, not guessing'],
      ],
      { crit: true, co: 19, cap: 'Concrete Chapter 6 numbers that make an answer sound like real experience' },
    ),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>Why did Trap 1 (batch without <code class="i">@Transactional</code>) return HTTP <b>409</b> yet still fail Check 4?</li>
  <li>In <code class="i">E66YtApp</code>, why did looping 10 <code class="i">APPROVED</code> bookings with <code class="i">LAZY</code> lab run <b>4 SELECTs</b> instead of <b>11</b>?</li>
  <li>Why is <code class="i">datLo()</code> calling <code class="i">this::dat</code> NOT broken by Spring’s self-invocation trap here?</li>
</ol>
${box('Answers', '1) Each <code class="i">save()</code> committed in its own transaction, leaving item 1 in PostgreSQL (rows 6 ⇒ 7) even after item 2 threw 409. 2) The 10 bookings shared only 3 distinct labs, and the 1st-level cache reused loaded labs (1 + 3 = 4). 3) <code class="i">datLo()</code> itself is <code class="i">@Transactional</code> and entered through the proxy, so <code class="i">this::dat</code> simply joins the open transaction.', 'xanh')}`,
  },

  {
    t: 'Summary &amp; what comes next',
    giua: true,
    body: `<ul>
  <li><b>Fixed schema (<code class="i">ddl-auto=validate</code>)</b>: entities match existing tables; <code class="i">LAZY</code> associations, minimal mutators</li>
  <li><b>DTOs &amp; projections</b>: zero entity leaks (Check 2), zero mass-assignment overwrites (Check 6), <b>1 SELECT</b> (Check 8)</li>
  <li><b>Atomic services</b>: <code class="i">@Transactional</code> on writes (Check 4), <code class="i">readOnly</code> on reads, dirty checking on <code class="i">cancel()</code></li>
  <li><b>Measure SQL</b>: PostgreSQL <code class="i">log_statement=all</code> + Hibernate <code class="i">Statistics.getPrepareStatementCount()</code></li>
  <li><b>Next — Chapter 7</b>: N+1 at scale, locking, and fixing the 10-student concurrent booking race</li>
</ul>
${box('Verified environment', 'Lab6App &amp; E66YtApp ran on <b>Spring Boot 4.1.2</b>, <b>Hibernate ORM 7.4.13.Final</b>, and <b>PostgreSQL 16.15</b> (<code class="i">log_statement=all</code>). Rehearse all 5 interview Q&amp;As under 1 minute each.', 'lam')}`,
  },
]);
