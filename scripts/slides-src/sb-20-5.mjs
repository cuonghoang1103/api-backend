/**
 * sb-20-5 — Spring Boot · Chapter 20 · Lesson 20.5 "Chapter 20 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabFlow polyglot feedback lab: 6 tasks, 10-point rubric, 7 interview questions).
 */
import { lamDeck, java, json, bang, two, cot, box, steps, icards, iconSvg, layers, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-20-5',
  code: 'SB 20.5',
  title: 'Chapter 20 lab + interview questions',
  sub: 'Polyglot LabFlow: bookings in PostgreSQL, lab feedback in MongoDB',
};

/* Icon SVG nét mảnh 1 màu nhấn cho thẻ icards. */
const IC = {
  doc: iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#336791'),
  guard: iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f'),
  zap: iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#e08a1e'),
  list: iconSvg('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><circle cx="4" cy="6" r="1.5"/><circle cx="4" cy="12" r="1.5"/><circle cx="4" cy="18" r="1.5"/>', '#336791'),
  chart: iconSvg('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>', '#b85a2b'),
  check: iconSvg('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>', '#2f7d4f'),
};

/* SVG #1: Ẩn dụ đời thường — sổ đặt phòng (PostgreSQL) vs phiếu góp ý linh hoạt (MongoDB). */
const analogySvg = () => `<svg viewBox="0 0 1110 276" width="1110" height="276" font-family="Arial">
  <rect x="10" y="8" width="505" height="260" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="262" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Booking ledger (PostgreSQL)</text>
  <rect x="34" y="60" width="457" height="36" rx="4" fill="#336791"/>
  <g font-size="16" font-weight="700" fill="#fff">
    <text x="52" y="84">id</text><text x="128" y="84">lab</text><text x="242" y="84">student</text><text x="372" y="84">status</text>
  </g>
  <rect x="34" y="96" width="457" height="36" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <g font-size="16" font-family="Menlo,monospace" fill="#333">
    <text x="52" y="120">101</text><text x="128" y="120">AL-305</text><text x="242" y="120">s_42</text><text x="372" y="120" fill="#1f6b40" font-weight="700">ENDED</text>
  </g>
  <rect x="34" y="132" width="457" height="36" fill="#f7fafd" stroke="#c9dbec" stroke-width="1.5"/>
  <g font-size="16" font-family="Menlo,monospace" fill="#333">
    <text x="52" y="156">102</text><text x="128" y="156">AL-305</text><text x="242" y="156">s_19</text><text x="372" y="156" fill="#b85a2b" font-weight="700">ACTIVE</text>
  </g>
  <rect x="34" y="168" width="457" height="42" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="262" y="195" text-anchor="middle" font-size="16" fill="#555">Strict columns · ACID locks · no double booking</text>
  <text x="262" y="246" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Fixed schema · system of record</text>

  <line x1="518" y1="138" x2="592" y2="138" stroke="#b85a2b" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="555" y="124" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">ref id</text>

  <rect x="595" y="8" width="505" height="260" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="847" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Feedback card (MongoDB)</text>
  <rect x="619" y="60" width="457" height="150" rx="10" fill="#fff" stroke="#e3c9ae" stroke-width="2"/>
  <text x="638" y="88" font-size="17" font-weight="700" fill="#262626">bookingId: 101  ·  rating: 4 / 5</text>
  <text x="638" y="114" font-size="16" fill="#555">"Great lab, HDMI flickered &amp; Wi-Fi lagged."</text>
  <rect x="638" y="128" width="202" height="66" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="739" y="154" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">equipment</text>
  <text x="739" y="179" text-anchor="middle" font-size="16" fill="#444">item: HDMI · broken</text>
  <rect x="854" y="128" width="202" height="66" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="955" y="154" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">network</text>
  <text x="955" y="179" text-anchor="middle" font-size="16" fill="#444">band: 5G · drops</text>
  <text x="847" y="246" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Variable issues[] · read as one doc</text>
</svg>`;

/* SVG #2: Kiến trúc đa CSDL (Polyglot LabFlow). */
const archSvg = () => `<svg viewBox="0 0 1110 326" width="1110" height="326" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="8" y="34" width="196" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="106" y="76" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Student</text>
  <text x="106" y="106" text-anchor="middle" font-size="16" fill="#555">rate &amp; vote helpful</text>

  <rect x="8" y="196" width="196" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="106" y="238" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Staff</text>
  <text x="106" y="268" text-anchor="middle" font-size="16" fill="#555">30-day lab reports</text>

  <line x1="206" y1="82" x2="266" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <line x1="206" y1="244" x2="266" y2="244" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="272" y="10" width="474" height="306" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="509" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">LabFlow Spring Boot API</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="292" y="62" width="434" height="50" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="310" y="93" fill="#245077">POST /api/bookings/{id}/feedback</text>
    <rect x="292" y="124" width="434" height="50" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="310" y="155" fill="#1f6b40">POST /api/feedback/{id}/helpful</text>
    <rect x="292" y="186" width="434" height="50" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="310" y="217" fill="#b85a2b">GET /api/labs/{id}/feedback?before=</text>
    <rect x="292" y="248" width="434" height="50" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
    <text x="310" y="279" fill="#7a3d12">GET /api/reports/labs?days=30</text>
  </g>

  <line x1="748" y1="86" x2="826" y2="86" stroke="#336791" stroke-width="3.5" marker-end="url(#arL)"/>
  <text x="780" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">read</text>

  <line x1="748" y1="226" x2="826" y2="226" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="780" y="208" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">R / W</text>

  <rect x="832" y="20" width="270" height="128" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="967" y="56" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">PostgreSQL</text>
  <text x="967" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#333">bookings table</text>
  <text x="967" y="118" text-anchor="middle" font-size="16" fill="#555">verify owner &amp; end time</text>

  <rect x="832" y="178" width="270" height="128" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="967" y="214" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">MongoDB</text>
  <text x="967" y="246" text-anchor="middle" font-size="17" font-weight="700" fill="#333">lab_feedback</text>
  <text x="967" y="276" text-anchor="middle" font-size="16" fill="#555">insert · $inc · ESR · agg</text>
</svg>`;

/* SVG #3: Cấu trúc document @Document("lab_feedback") đặt trong cột phải (640×410). */
const docTreeSvg = () => `<svg viewBox="0 0 640 412" width="640" height="412" font-family="Arial">
  <rect x="6" y="6" width="628" height="400" rx="14" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <rect x="6" y="6" width="628" height="48" rx="12" fill="#b85a2b"/>
  <text x="320" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">@Document("lab_feedback")</text>

  <rect x="24" y="68" width="592" height="138" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="40" y="98" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">bookingId</text>
  <text x="296" y="98" font-size="16" fill="#444">unique index · PG reference</text>
  <text x="40" y="128" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">labId, studentId</text>
  <text x="296" y="128" font-size="16" fill="#444">referenced IDs from PG</text>
  <text x="40" y="158" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">rating (1–5), text</text>
  <text x="296" y="158" font-size="16" fill="#444">score &amp; student comment</text>
  <text x="40" y="188" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">helpfulCount, createdAt</text>
  <text x="296" y="188" font-size="16" fill="#444">$inc · keyset cursor</text>

  <rect x="24" y="220" width="592" height="170" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="40" y="248" font-size="18" font-weight="800" fill="#1f6b40">issues: [ ... ]  (embedded · fields vary by type)</text>

  <rect x="38" y="264" width="180" height="110" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="128" y="292" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">equipment</text>
  <text x="128" y="322" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">item: "HDMI"</text>
  <text x="128" y="350" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">broken: true</text>

  <rect x="230" y="264" width="180" height="110" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="320" y="292" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">cleanliness</text>
  <text x="320" y="322" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">area: "desk"</text>
  <text x="320" y="350" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">level: 2</text>

  <rect x="422" y="264" width="180" height="110" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="512" y="292" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">network</text>
  <text x="512" y="322" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">ssid: "Lab5G"</text>
  <text x="512" y="350" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">drops: true</text>
</svg>`;

/* SVG #4: Race condition khi kiểm bằng Java vs unique index MongoDB. */
const raceSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="rcR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="rcG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="532" height="196" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Java check only — race condition</text>
  <rect x="26" y="52" width="224" height="42" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="138" y="79" text-anchor="middle" font-size="16" fill="#333">Req A: exists? → false</text>
  <rect x="26" y="106" width="224" height="42" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="138" y="133" text-anchor="middle" font-size="16" fill="#333">Req B: exists? → false</text>
  <line x1="252" y1="73" x2="306" y2="92" stroke="#c0392b" stroke-width="3" marker-end="url(#rcR)"/>
  <line x1="252" y1="127" x2="306" y2="108" stroke="#c0392b" stroke-width="3" marker-end="url(#rcR)"/>
  <rect x="312" y="62" width="210" height="76" rx="9" fill="#c0392b"/>
  <text x="417" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">2 docs inserted!</text>
  <text x="417" y="122" text-anchor="middle" font-size="16" fill="#fde2e0">duplicate bookingId</text>
  <text x="274" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Double-click or retry slips between check &amp; save</text>

  <rect x="570" y="8" width="532" height="196" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Unique index on bookingId — atomic guard</text>
  <rect x="588" y="52" width="196" height="42" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="686" y="79" text-anchor="middle" font-size="16" fill="#333">Req A: insert</text>
  <rect x="588" y="106" width="196" height="42" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="686" y="133" text-anchor="middle" font-size="16" fill="#333">Req B: insert</text>
  <line x1="786" y1="73" x2="844" y2="73" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rcG)"/>
  <line x1="786" y1="127" x2="844" y2="127" stroke="#c0392b" stroke-width="3" marker-end="url(#rcR)"/>
  <rect x="850" y="52" width="234" height="42" rx="7" fill="#2f7d4f"/>
  <text x="967" y="79" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">201 Created ✓</text>
  <rect x="850" y="106" width="234" height="42" rx="7" fill="#c0392b"/>
  <text x="967" y="133" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">DuplicateKey → 409</text>
  <text x="836" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Database enforces once-only under any concurrency</text>
</svg>`;

/* SVG #5: Quy tắc chỉ mục ESR cho phân trang keyset. */
const esrSvg = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs><marker id="esA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="14" width="260" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="138" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1 · Equality (E)</text>
  <text x="138" y="86" text-anchor="middle" font-size="19" font-weight="700" font-family="Menlo,monospace" fill="#262626">labId = :id</text>
  <text x="138" y="120" text-anchor="middle" font-size="16" fill="#555">narrows to one lab</text>

  <line x1="272" y1="80" x2="310" y2="80" stroke="#b85a2b" stroke-width="3" marker-end="url(#esA)"/>

  <rect x="316" y="14" width="260" height="132" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="446" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2 · Sort (S)</text>
  <text x="446" y="86" text-anchor="middle" font-size="19" font-weight="700" font-family="Menlo,monospace" fill="#262626">createdAt DESC</text>
  <text x="446" y="120" text-anchor="middle" font-size="16" fill="#555">newest first · no SORT</text>

  <line x1="580" y1="80" x2="618" y2="80" stroke="#b85a2b" stroke-width="3" marker-end="url(#esA)"/>

  <rect x="624" y="14" width="260" height="132" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="754" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3 · Range (R)</text>
  <text x="754" y="86" text-anchor="middle" font-size="19" font-weight="700" font-family="Menlo,monospace" fill="#262626">createdAt &lt; before</text>
  <text x="754" y="120" text-anchor="middle" font-size="16" fill="#555">keyset cursor slice</text>

  <line x1="888" y1="80" x2="922" y2="80" stroke="#b85a2b" stroke-width="3" marker-end="url(#esA)"/>

  <rect x="928" y="14" width="174" height="132" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="1015" y="52" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">PAGE CAP</text>
  <text x="1015" y="96" text-anchor="middle" font-size="30" font-weight="800" fill="#a52a1d">≤ 50</text>
  <text x="1015" y="126" text-anchor="middle" font-size="16" fill="#555">bounded memory</text>

  <text x="555" y="182" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Compound index: { labId: 1, createdAt: -1 }  →  IXSCAN · zero skipped pages</text>
</svg>`;

/* SVG #6: Luồng chặn NoSQL injection ngay tầng DTO trước khi chạm MongoDB. */
const injectionSvg = () => `<svg viewBox="0 0 1110 116" width="1110" height="116" font-family="Arial">
  <defs>
    <marker id="ijR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ijG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="10" width="310" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="163" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">1 · Attacker payload</text>
  <text x="163" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">{"text": {"$ne": ""}}</text>

  <line x1="322" y1="58" x2="362" y2="58" stroke="#c0392b" stroke-width="3" marker-end="url(#ijR)"/>

  <rect x="368" y="10" width="350" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="543" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">2 · Typed DTO + @Valid</text>
  <text x="543" y="80" text-anchor="middle" font-size="16" fill="#444">String text · rejects JSON object</text>

  <line x1="722" y1="58" x2="762" y2="58" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ijG)"/>

  <rect x="768" y="10" width="334" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="935" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3 · Blocked before DB ✓</text>
  <text x="935" y="80" text-anchor="middle" font-size="16" fill="#444">400 Bad Request · DB untouched</text>
</svg>`;

/* SVG #7: Tình huống phỏng vấn Q6 — MongoDB sập 10 phút nhưng PostgreSQL vẫn chạy. */
const outageSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="ouG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ouR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ouO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="8" y="50" width="224" height="112" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="120" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">LabFlow API</text>
  <text x="120" y="128" text-anchor="middle" font-size="17" fill="#555">two data stores</text>

  <line x1="234" y1="84" x2="378" y2="54" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#ouG)"/>
  <rect x="384" y="10" width="322" height="84" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="545" y="45" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">PostgreSQL · UP ✓</text>
  <text x="545" y="75" text-anchor="middle" font-size="17" fill="#333">Bookings keep working</text>
  <line x1="708" y1="52" x2="752" y2="52" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ouG)"/>
  <rect x="758" y="14" width="344" height="76" rx="10" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="930" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Blast radius contained</text>
  <text x="930" y="74" text-anchor="middle" font-size="16" fill="#555">never couple bookings to Mongo</text>

  <line x1="234" y1="128" x2="378" y2="158" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#ouR)"/>
  <rect x="384" y="116" width="322" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="545" y="152" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">MongoDB · DOWN 10m ✗</text>
  <text x="545" y="182" text-anchor="middle" font-size="17" fill="#333">Feedback &amp; reports impacted</text>
  <line x1="708" y1="159" x2="752" y2="159" stroke="#e08a1e" stroke-width="3" marker-end="url(#ouO)"/>
  <rect x="758" y="120" width="344" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="930" y="152" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Degrade gracefully</text>
  <text x="930" y="180" text-anchor="middle" font-size="16" fill="#555">short timeout → 503 OR outbox</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 20 — Spring Data MongoDB', bai: '20.5' }, [
  {
    cover: true,
    t: 'Chapter 20 lab<br>+ interview questions',
    sub: 'Polyglot LabFlow: bookings in PostgreSQL,<br>lab feedback in MongoDB — build, test & defend.',
  },

  {
    t: 'What you will build & defend',
    body: icards([
      [IC.doc, '1 · Document model', `Create ${c('@Document("lab_feedback")')} with embedded variable ${c('issues')}.`],
      [IC.guard, '2 · Cross-store rules', `Check owner & end time in PostgreSQL; enforce once-only in MongoDB → <b>409</b>.`],
      [IC.zap, '3 · Atomic counter', `Increment helpful votes with ${c('$inc')} — zero lost updates under concurrency.`],
      [IC.list, '4 · ESR & keyset', `Newest-first paging capped at <b>50</b>, proven with a real ${c('explain()')}.`],
      [IC.chart, '5 · Staff report', `Aggregation pipeline: average rating, count & top issue per lab.`],
      [IC.check, '6 · Tests & security', `${c('@DataMongoTest')}, NoSQL injection MockMvc test → <b>400</b>, locked-down compose.`],
    ], 3, { fs: 18 }) +
      box('Lab goal', 'Add lab feedback to <b>LabFlow</b> (or reviews to the sample club-gear app): bookings stay in <b>PostgreSQL</b>; feedback lives in <b>MongoDB</b> — then practice all <b>7 chapter interview questions</b>.', 'lam'),
  },

  {
    t: 'Everyday example first: ledger vs feedback card',
    body: analogySvg() +
      `<p style="font-size:22px;margin:0">Think of a lab office with two tools: a <b>strict reservation ledger</b> where every column is fixed and double-booking is impossible, and <b>paper feedback cards</b> where students attach whatever issue notes apply.</p>` +
      two(
        box('Bookings stay in PostgreSQL', 'Relational rows, strict constraints and transactions protect lab schedules.', 'lam'),
        box('Feedback lives in MongoDB', 'Variable issue shapes fit one self-contained document — no sparse columns or join explosion.', 'xanh'),
      ),
  },

  {
    t: 'Polyglot LabFlow: architecture at a glance',
    body: archSvg() +
      box('Cross-store boundary', `Never duplicate booking state in MongoDB. On write, read the authoritative booking from <b>PostgreSQL</b>; write and aggregate feedback in <b>MongoDB</b>.`, 'lam'),
  },

  {
    t: 'Task 1: model @Document("lab_feedback")',
    body: two(
      cot(
        `<ul style="font-size:21px">
          <li>Java <b>record</b> annotated with ${c('@Document("lab_feedback")')}</li>
          <li><b>Referenced IDs</b>: ${c('bookingId')}, ${c('labId')}, ${c('studentId')} (owned by PostgreSQL)</li>
          <li><b>Core fields</b>: ${c('rating')} (1–5), ${c('text')}, helpful counter &amp; timestamp</li>
          <li><b>Embedded</b> ${c('issues')} list: equipment, cleanliness, network — each type carries its own fields</li>
        </ul>`,
        box('README (2 pts)', 'Justify <b>embed vs reference</b> and explain why MongoDB fits better than extra SQL tables here.', 'xanh'),
      ),
      docTreeSvg(),
      'r46',
    ),
  },

  {
    t: 'Task 2: create feedback & unique index → 409',
    body: flow([
      { t: '1 · POST feedback', s: '/bookings/{id}/feedback', mau: '#336791' },
      { t: '2 · Check PG', s: 'owner + booking ended', mau: '#e08a1e' },
      { t: '3 · Insert Mongo', s: 'unique index: bookingId', mau: '#2f7d4f' },
      { t: '4 · Response', s: '201 Created or 409', mau: '#b85a2b' },
    ], { h: 148, fs: 21 }) +
      java(`// Index runner: enforce once-per-booking at the database level
new Index("bookingId", Sort.Direction.ASC).unique()`, { hl: [2] }) +
      two(
        box('Three business rules', 'Only the <b>booking owner</b>, only <b>after the booking ended</b> (checked in PostgreSQL), and only <b>once</b> (enforced by MongoDB unique index).', 'lam'),
        box('Milestone 8 reuse', `Duplicate insert throws ${c('DuplicateKeyException')} (a ${c('DataIntegrityViolationException')}). Your existing PG <b>409</b> ${c('@ExceptionHandler')} already covers it — verify it!`, 'xanh'),
      ),
  },

  {
    t: 'Trap: checking uniqueness only in Java',
    body: raceSvg() +
      vsd(
        `<p style="font-size:19px;margin:0">Only calling ${c('existsByBookingId(id)')} before ${c('save()')}</p>
         <ul style="font-size:18px;margin:6px 0 0">
           <li>Two concurrent requests both read <b>false</b></li>
           <li>Both insert → duplicate feedback for one booking</li>
         </ul>`,
        `<p style="font-size:19px;margin:0">Unique index on ${c('bookingId')} + ${c('@ExceptionHandler')}</p>
         <ul style="font-size:18px;margin:6px 0 0">
           <li>MongoDB rejects the second insert atomically</li>
           <li>Maps ${c('DuplicateKeyException')} cleanly to <b>409 Conflict</b></li>
         </ul>`,
      ),
  },

  {
    t: 'Task 3: atomic $inc for helpful votes',
    body: vsd(
      `<p style="font-size:20px;margin:0"><b>Read–modify–write with ${c('save()')}</b></p>
       <ul style="font-size:19px;margin:8px 0 0">
         <li>Thread A reads ${c('helpful = 5')}, computes 6</li>
         <li>Thread B reads ${c('helpful = 5')}, computes 6</li>
         <li>Both call ${c('save()')} → final value is <span class="do">6 instead of 7</span></li>
         <li>One user’s vote is <b>silently lost</b></li>
       </ul>`,
      `<p style="font-size:20px;margin:0"><b>Atomic ${c('$inc')} on ${c('POST /api/feedback/{id}/helpful')}</b></p>
       <ul style="font-size:19px;margin:8px 0 0">
         <li>Server runs ${c('$inc: { helpfulCount: 1 }')} in place</li>
         <li>Thread A moves 5 → 6; Thread B moves 6 → 7</li>
         <li>Zero race window, minimal network payload</li>
         <li>Final value is <span class="xanh">always exact</span></li>
       </ul>`,
      '✗ Wrong — lost update',
      '✓ Right — atomic $inc',
    ) +
      two(
        box('Use $inc for counters', 'Independent numeric counters (helpful votes, views, likes) need a single atomic server-side increment.', 'xanh'),
        box('Use @Version for multi-field edits', `When an update depends on reading several fields together, add optimistic locking with ${c('@Version')} so stale writes fail and retry.`, 'lam'),
      ),
  },

  {
    t: 'Task 4: keyset paging & the ESR index rule',
    body: esrSvg() +
      bang(
        ['ESR step', 'LabFlow field', 'What explain() must prove'],
        [
          ['E · Equality', `${c('labId')}`, `Uses ${c('IXSCAN')} on the compound index — never ${c('COLLSCAN')}`],
          ['S · Sort', `${c('createdAt DESC')}`, `Results come out newest-first with <b>no in-memory SORT</b> stage`],
          ['R · Range', `${c('createdAt < before')}`, `Keyset cursor skips old pages in O(1); page size capped at <b>50</b>`],
        ],
        { crit: true, co: 19 },
      ),
  },

  {
    t: 'Task 5: staff aggregation report (last 30 days)',
    body: flow([
      { t: '1 · $match', s: 'createdAt >= last N days', mau: '#336791' },
      { t: '2 · $facet', s: 'split ratings vs issues', mau: '#e08a1e' },
      { t: '3 · $group', s: 'avg, count & top issue', mau: '#2f7d4f' },
      { t: '4 · Report DTO', s: 'per-lab STAFF response', mau: '#b85a2b' },
    ], { h: 132, fs: 21 }) +
      two(
        box('Endpoint contract', `${c('GET /api/reports/labs?days=30')} (<b>STAFF</b> only): returns per-lab <b>average rating</b>, <b>feedback count</b>, and the <b>most frequent issue type</b> on seeded data.`, 'lam'),
        box('Classic $unwind trap', `Unwinding ${c('issues')} <b>before</b> averaging duplicates a feedback’s rating once per issue (and drops 0-issue docs). Keep ratings &amp; issue counts in separate ${c('$facet')} branches!`, 'do2'),
      ) +
      box('Performance rule', `Always place ${c('$match')} <b>first</b> so the index filters out old documents before grouping or unwinding.`, 'xanh'),
  },

  {
    t: 'Task 6: testing & security — the hacker angle',
    body: injectionSvg() +
      two(
        cot(
          `<p style="font-size:20px;margin:0"><b>NoSQL injection payload (MockMvc test)</b></p>`,
          json(`{
  "text": { "$ne": "" }
}`),
          box('Hacker angle', `If raw JSON maps straight into a Mongo query, ${c('$ne')} turns a plain text value into a query operator — bypassing checks or dumping documents.`, 'do2'),
        ),
        steps([
          `<b>Typed DTO + ${c('@Valid')}</b>: binding ${c('text')} to a Java ${c('String')} rejects an object payload immediately with <b>400 Bad Request</b>.`,
          `<b>MockMvc security test</b>: send ${c('{"text": {"$ne": ""}}')} and assert HTTP <b>400</b>.`,
          `<b>${c('@DataMongoTest')}</b> with a <b>pinned container image</b>: verify unique ${c('bookingId')} and atomic ${c('$inc')}.`,
          `<b>Compose hardening</b>: bind MongoDB to ${c('127.0.0.1')} with <b>authentication enabled</b>.`,
        ]),
        'r46',
      ),
  },

  {
    t: 'Lab grading rubric (10 points)',
    body: bang(
      ['Criterion', 'What reviewers check', 'Pts'],
      [
        ['Document model', 'Justified in README: embed vs reference & why not PostgreSQL', '<b>2</b>'],
        ['Booking rules', 'Owner only, after booking end, once-only (unique index ⇒ <b>409</b>)', '<b>2</b>'],
        ['Atomic updates', `${c('$inc')} for helpful counter; no read–modify–write ${c('save()')}`, '<b>1</b>'],
        ['Index & paging', `ESR index + pasted ${c('explain()')} proof; keyset paging capped at 50`, '<b>2</b>'],
        ['Aggregation report', 'Average rating, count & top issue type accurate on seeded data', '<b>1</b>'],
        ['Tests & security', `Green tests incl. injection → 400; MongoDB on ${c('127.0.0.1')} + auth`, '<b>2</b>'],
      ],
      { crit: true, co: 18 },
    ) +
      box('Common point-losers', `Do not forget: (1) explain your modeling trade-offs in <b>README</b>, (2) paste real ${c('explain()')} output, and (3) keep MongoDB off ${c('0.0.0.0')}.`, ''),
  },

  {
    t: 'Interview Q1 & Q2: database choice · embed vs ref',
    body: bang(
      ['Criterion', 'PostgreSQL tables', 'PostgreSQL JSONB', 'MongoDB'],
      [
        ['Best fit', 'Strict relations, joins, ACID', 'Mostly relational + 1 flexible column', 'Document-centric, evolving sub-shapes'],
        ['LabFlow use', `${c('bookings')}, ${c('labs')}, ${c('users')}`, 'Small extra metadata on an existing row', `${c('lab_feedback')} + variable ${c('issues[]')}`],
        ['Trade-off', 'Schema migrations for variants', 'Harder deep nested ops & sharding', 'No cross-store ACID joins'],
      ],
      { crit: true, co: 19, cap: 'Q1 · When MongoDB vs PostgreSQL vs JSONB?' },
    ) +
      two(
        box('Q2 · Embed example (LabFlow)', `${c('issues[]')} inside ${c('lab_feedback')}: bounded list, owned by one feedback, always fetched together, fields vary by type.`, 'xanh'),
        box('Q2 · Reference example (LabFlow)', `${c('bookingId')}, ${c('labId')}, ${c('studentId')}: independent entities in PostgreSQL referenced by many feedback docs.`, 'lam'),
      ),
  },

  {
    t: 'Interview Q3 & Q4: lost updates & NoSQL injection',
    body: two(
      cot(
        box('Q3 · Why repository.save() loses updates', `${c('save()')} writes the <b>entire document</b> back. Two concurrent threads read the same state, modify locally, and the second write silently overwrites the first.`, 'do2'),
        box('How $inc and @Version fix it', `<b>${c('$inc')}</b> applies the delta atomically inside MongoDB (ideal for counters). <b>${c('@Version')}</b> adds optimistic locking: a stale ${c('save()')} fails so your code can retry.`, 'xanh'),
      ),
      cot(
        `<p style="font-size:20px;margin:0"><b>Q4 · Payload &amp; blocking fix</b></p>`,
        json(`{
  "text": { "$ne": "" }
}`),
        box('Code change that blocks it', `Replace untyped ${c('Map<String, Object>')} / raw JSON filters with a <b>typed Java DTO</b> (${c('String text')}) and parameterized Spring Data ${c('Criteria')}. Non-string operators fail with <b>400</b>.`, 'lam'),
      ),
    ) +
      box('Interview tip', 'Name the exact mechanism: <b>read–modify–write vs atomic operator / optimistic lock</b> for Q3, and <b>typed deserialization + parameterized Criteria</b> for Q4.', ''),
  },

  {
    t: 'Interview Q5 & Q6: ESR explain() & MongoDB outage',
    body: outageSvg() +
      two(
        box('Q5 · Explain ESR from a real explain()', `Walk the interviewer through your ${c('explain()')}: point to ${c('IXSCAN')} (no ${c('COLLSCAN')}), confirm <b>no blocking in-memory SORT</b>, and compare ${c('totalKeysExamined')} against ${c('nReturned')}.`, 'lam'),
        box('Q6 · MongoDB down for 10 minutes', `Bookings in PostgreSQL stay online. Add tight Mongo timeouts + circuit breaker, return <b>503</b> for feedback, or store pending writes in a PG <b>outbox</b> and replay on recovery.`, 'xanh'),
      ),
  },

  {
    t: 'Interview Q7: Spring Boot 4 MongoDB config',
    body: layers([
      { t: '1 · Config file', s: 'spring.mongodb.*', mau: '#336791', ben: 'Boot 4 consolidated prefix' },
      { t: '2 · Auto-config', s: 'MongoClient bean', mau: '#e08a1e', ben: 'Wrong key falls back silently!' },
      { t: '3 · Fast check', s: 'Health + Testcontainers', mau: '#2f7d4f', ben: 'Fails in seconds on bad URI' },
    ], { bh: 58, gap: 24, fs: 21, mui: ['binds properties', 'verifies live target'] }) +
      two(
        box('What Spring Boot 4 reads', `Spring Boot 4 reads the ${c('spring.mongodb.*')} namespace (such as ${c('spring.mongodb.uri')}) instead of older ${c('spring.data.mongodb.*')} keys.`, 'lam'),
        box('How to spot a wrong property fast', `A typo silently falls back to ${c('localhost:27017')}. Catch it via <b>startup logs</b>, ${c('/actuator/health')}, IDE config-metadata warnings, and ${c('@DataMongoTest')} with a dynamic container port.`, 'xanh'),
      ),
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li>Why enforce “one feedback per booking” with a MongoDB unique index instead of only checking in Java, and what HTTP status should a duplicate return?</li>
      <li>Why must ${c('POST /api/feedback/{id}/helpful')} use ${c('$inc')} rather than ${c('findById()')} + ${c('save()')}?</li>
      <li>What happens when a client sends ${c('{"text": {"$ne": ""}}')} to a properly typed Spring Boot endpoint?</li>
    </ol>` +
      box('Answers', `1) Concurrent requests can slip past a Java check; a unique index on ${c('bookingId')} enforces once-only atomically and maps ${c('DuplicateKeyException')} to <b>409 Conflict</b>. 2) ${c('save()')} suffers lost updates under concurrent votes; ${c('$inc')} increments atomically on the server. 3) Jackson fails to bind an object to ${c('String text')}, rejecting the payload with <b>400 Bad Request</b>.`, 'xanh'),
  },

  {
    t: 'Summary & Chapter 20 wrap-up',
    giua: true,
    body: icards([
      [IC.doc, 'Model with intent', `Keep transactional bookings in <b>PostgreSQL</b>; put variable ${c('lab_feedback')} + embedded ${c('issues')} in <b>MongoDB</b>.`],
      [IC.guard, 'Guard every edge', `Unique index → <b>409</b>, atomic ${c('$inc')}, ESR keyset cap <b>50</b>, typed DTOs → <b>400</b>, and ${c('127.0.0.1')} + auth.`],
      [IC.check, 'Prove & explain', `Back every claim with ${c('explain()')}, green ${c('@DataMongoTest')} + MockMvc tests, and clear answers to all 7 interview Qs.`],
    ], 3, { fs: 19 }) +
      `<ul>
        <li><b>Polyglot rule</b>: pick each store for its strength — and isolate failure blast radius</li>
        <li><b>Concurrency rule</b>: enforce uniqueness with indexes, counters with ${c('$inc')}, multi-field edits with ${c('@Version')}</li>
        <li><b>Query rule</b>: follow <b>E → S → R</b>, cap page sizes at 50, and verify with real ${c('explain()')}</li>
      </ul>` +
      box('Ready for review', `Complete all 6 lab tasks against the 10-point rubric, paste your real ${c('explain()')} output, and rehearse the 7 interview answers out loud.`, 'xanh'),
  },
]);
