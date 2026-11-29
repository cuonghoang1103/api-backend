/**
 * sb-01-1 — Spring Boot · Chapter 1 · Lesson 1.1 "Records, var and immutability" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Java 21 · Spring Boot 4 · Jackson 3.1.7 · Node.js 22.22.2).
 * Mọi đoạn mã và output đều lấy từ bài web nguồn (output chạy thật).
 */
import {
  lamDeck, java, term, runJava, bang, two, cot, box, steps, icards, iconSvg, layers, flow, kw, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-01-1',
  code: 'SB 1.1',
  title: 'Records, var and immutability',
  sub: 'record · compact constructor · shallow immutability · var · DTO vs Entity',
};

/* SVG 1 (Slide 3): Ẩn dụ đời thường — Hoá đơn in (Record) vs Thẻ tích điểm (Entity). */
const receiptVsCard = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <g>
    <rect x="12" y="8" width="522" height="288" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="273" y="42" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">Record = Printed Receipt</text>
    <path d="M46,64 L228,64 L228,202 L218,195 L208,202 L198,195 L188,202 L178,195 L168,202 L158,195 L148,202 L138,195 L128,202 L118,195 L108,202 L98,195 L88,202 L78,195 L68,202 L58,195 L46,202 Z" fill="#fff" stroke="#336791" stroke-width="2.2"/>
    <text x="137" y="90" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">RECEIPT #1</text>
    <line x1="60" y1="100" x2="214" y2="100" stroke="#c9dbec" stroke-width="1.5"/>
    <text x="137" y="124" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">Coffee   35k</text>
    <text x="137" y="148" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">Cake     45k</text>
    <line x1="60" y1="160" x2="214" y2="160" stroke="#c9dbec" stroke-width="1.5" stroke-dasharray="4 3"/>
    <text x="137" y="182" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">Total    80k</text>

    <circle cx="273" cy="132" r="24" fill="#2f7d4f"/>
    <text x="273" y="142" text-anchor="middle" font-size="30" font-weight="800" fill="#fff">=</text>

    <path d="M318,64 L500,64 L500,202 L490,195 L480,202 L470,195 L460,202 L450,195 L440,202 L430,195 L420,202 L410,195 L400,202 L390,195 L380,202 L370,195 L360,202 L350,195 L340,202 L330,195 L318,202 Z" fill="#fff" stroke="#336791" stroke-width="2.2"/>
    <text x="409" y="90" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">RECEIPT #2</text>
    <line x1="332" y1="100" x2="486" y2="100" stroke="#c9dbec" stroke-width="1.5"/>
    <text x="409" y="124" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">Coffee   35k</text>
    <text x="409" y="148" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">Cake     45k</text>
    <line x1="332" y1="160" x2="486" y2="160" stroke="#c9dbec" stroke-width="1.5" stroke-dasharray="4 3"/>
    <text x="409" y="182" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">Total    80k</text>

    <text x="273" y="242" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Same items &amp; total → same receipt</text>
    <text x="273" y="272" text-anchor="middle" font-size="17" fill="#555">Something changes? Print a new receipt</text>
  </g>

  <g>
    <rect x="576" y="8" width="522" height="288" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
    <text x="837" y="42" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">Entity = Customer Loyalty Card</text>
    <rect x="652" y="66" width="370" height="136" rx="14" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
    <rect x="652" y="66" width="370" height="40" rx="12" fill="#e08a1e"/>
    <rect x="652" y="92" width="370" height="14" fill="#e08a1e"/>
    <text x="837" y="93" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">MEMBER CARD  ·  ID #4821</text>
    <text x="837" y="142" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Points: 120 → 185 → 240</text>
    <text x="837" y="178" text-anchor="middle" font-size="16" fill="#555">Owner: Minh  ·  Active for years</text>

    <text x="837" y="242" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">One identity (ID #4821) over its lifetime</text>
    <text x="837" y="272" text-anchor="middle" font-size="17" fill="#555">Points mutate every week on the same card</text>
  </g>
</svg>`;

/* SVG 2 (Slide 4): Thanh so sánh 32 dòng vs 1 dòng. */
const lineBar = () => `<svg viewBox="0 0 536 86" width="536" height="86" font-family="Arial">
  <text x="0" y="28" font-size="18" font-weight="700" fill="#c0392b">LabClass</text>
  <rect x="98" y="9" width="330" height="26" rx="6" fill="#c0392b"/>
  <text x="438" y="29" font-size="18" font-weight="800" fill="#c0392b">32 lines</text>
  <text x="0" y="68" font-size="18" font-weight="700" fill="#1f6b40">record</text>
  <rect x="98" y="49" width="14" height="26" rx="4" fill="#2f7d4f"/>
  <text x="124" y="69" font-size="18" font-weight="700" fill="#1f6b40">1 line — same members generated</text>
</svg>`;

/* SVG 3 (Slide 6): Ngữ nghĩa giá trị trên heap (a, b, bigger). */
const valueHeap = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <defs><marker id="mv" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="16" y="14" width="296" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="164" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">a  (object #1)</text>
  <text x="164" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">id=1, name="Lab AI"</text>
  <text x="164" y="106" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#245077">capacity = 30</text>

  <line x1="316" y1="74" x2="398" y2="74" stroke="#8a8a8a" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="357" y="62" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">equals</text>

  <rect x="404" y="14" width="296" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="552" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">b  (object #2)</text>
  <text x="552" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">id=1, name="Lab AI"</text>
  <text x="552" y="106" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#245077">capacity = 30</text>

  <line x1="704" y1="74" x2="788" y2="74" stroke="#b85a2b" stroke-width="3" marker-end="url(#mv)"/>
  <text x="746" y="60" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">new Lab</text>

  <rect x="796" y="14" width="298" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="945" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">bigger  (object #3)</text>
  <text x="945" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">id=1, name="Lab AI"</text>
  <text x="945" y="106" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">capacity = 40</text>

  <rect x="16" y="148" width="296" height="40" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="164" y="174" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">a == b → false (2 refs)</text>
  <rect x="404" y="148" width="296" height="40" rx="8" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="552" y="174" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">a.equals(b) → true · same hash</text>
  <rect x="796" y="148" width="298" height="40" rx="8" fill="#fff7ef" stroke="#e3c9ae" stroke-width="1.8"/>
  <text x="945" y="174" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">a &amp; b untouched (still 30)</text>
</svg>`;

/* SVG 4 (Slide 8): Con trỏ bộ nhớ — bất biến nông (Schedule) vs chép phòng thủ (SafeSchedule). */
const shallowDiagram = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs>
    <marker id="mr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>

  <rect x="10" y="6" width="536" height="302" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="278" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">✗ Schedule (shallow — TRAP)</text>

  <rect x="30" y="62" width="206" height="88" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="133" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">s : Schedule</text>
  <text x="133" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">final slots ──●</text>

  <line x1="236" y1="112" x2="282" y2="112" stroke="#c0392b" stroke-width="3" marker-end="url(#mr)"/>

  <rect x="288" y="62" width="238" height="122" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="407" y="94" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">ArrayList (mutable)</text>
  <text x="407" y="128" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">[08:00, 10:00<tspan fill="#c0392b" font-weight="700">, 13:00</tspan>]</text>
  <text x="407" y="162" text-anchor="middle" font-size="16" fill="#a52a1d">changed from outside!</text>

  <rect x="30" y="196" width="206" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="133" y="224" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">caller's slots</text>
  <text x="133" y="250" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">.add("13:00")</text>

  <path d="M236,230 Q268,230 330,188" fill="none" stroke="#e08a1e" stroke-width="3" marker-end="url(#mo)"/>
  <text x="278" y="294" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">final locks the reference — NOT the list</text>

  <rect x="564" y="6" width="536" height="302" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="832" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">✓ SafeSchedule (List.copyOf)</text>

  <rect x="584" y="62" width="218" height="88" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="693" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">safe : SafeSchedule</text>
  <text x="693" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">final slots ──●</text>

  <line x1="802" y1="112" x2="844" y2="112" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mg)"/>

  <rect x="850" y="62" width="232" height="102" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="966" y="90" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Unmodifiable copy</text>
  <text x="966" y="120" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">[08:00, 10:00]</text>
  <text x="966" y="148" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">.add() → throws</text>

  <rect x="584" y="196" width="218" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="693" y="224" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">caller's slots</text>
  <text x="693" y="250" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">.add("13:00")</text>

  <line x1="802" y1="230" x2="844" y2="230" stroke="#e08a1e" stroke-width="3" marker-end="url(#mo)"/>

  <rect x="850" y="196" width="232" height="68" rx="10" fill="#fff" stroke="#8a8a8a" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="966" y="222" text-anchor="middle" font-size="16" font-weight="700" fill="#666">Original ArrayList</text>
  <text x="966" y="248" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#666">[08:00, 10:00, 13:00]</text>

  <text x="832" y="294" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Separate copy — caller edits never leak in</text>
</svg>`;

/* SVG 6 (Slide 14): 3 xung đột giữa Hibernate JPA và Java record. */
const jpaClash = () => {
  const cols = [
    ['No-arg constructor', 'Canonical ctor only'],
    ['Mutable fields (dirty check)', 'private final fields'],
    ['Subclass for lazy proxies', 'final class (no extends)'],
  ];
  let s = `<svg viewBox="0 0 1110 164" width="1110" height="164" font-family="Arial">`;
  cols.forEach(([need, has], i) => {
    const x = i * 378, cx = x + 177;
    s += `<rect x="${x}" y="4" width="354" height="156" rx="12" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>`;
    s += `<rect x="${x}" y="4" width="354" height="78" rx="12" fill="#eef4fa"/>`;
    s += `<rect x="${x}" y="68" width="354" height="14" fill="#eef4fa"/>`;
    s += `<rect x="${x}" y="82" width="354" height="78" rx="12" fill="#fdf0ee"/>`;
    s += `<rect x="${x}" y="82" width="354" height="14" fill="#fdf0ee"/>`;
    s += `<line x1="${x}" y1="82" x2="${x + 354}" y2="82" stroke="#e3a59c" stroke-width="1.5"/>`;
    s += `<text x="${cx}" y="27" text-anchor="middle" font-size="16" fill="#555">Hibernate needs</text>`;
    s += `<text x="${cx}" y="53" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">${need}</text>`;
    s += `<circle cx="${cx}" cy="82" r="13" fill="#c0392b"/><text x="${cx}" y="88" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">✗</text>`;
    s += `<text x="${cx}" y="118" text-anchor="middle" font-size="16" fill="#555">Record gives</text>`;
    s += `<text x="${cx}" y="146" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">${has}</text>`;
  });
  return s + '</svg>';
};

/* SVG 7 (Slide 16): Góc hacker — Mass assignment tấn công vs chặn bằng Record DTO. */
const massAssign = () => `<svg viewBox="0 0 1110 198" width="1110" height="198" font-family="Arial">
  <defs>
    <marker id="maR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="maG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="38" width="318" height="122" rx="12" fill="#1e1e1e" stroke="#c0392b" stroke-width="3"/>
  <text x="167" y="68" text-anchor="middle" font-size="18" font-weight="800" fill="#ff7b72">Attacker sends JSON</text>
  <text x="167" y="104" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#d4d4d4">{"name":"Minh",</text>
  <text x="167" y="134" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#ff7b72">"admin":true}</text>

  <path d="M328,82 C376,82 384,48 430,48" fill="none" stroke="#c0392b" stroke-width="3.2" marker-end="url(#maR)"/>
  <path d="M328,116 C376,116 384,150 430,150" fill="none" stroke="#2f7d4f" stroke-width="3.2" marker-end="url(#maG)"/>

  <rect x="436" y="10" width="322" height="76" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="597" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">class User (setAdmin)</text>
  <text x="597" y="68" text-anchor="middle" font-size="16" fill="#555">Jackson obeys and calls setAdmin(true)</text>

  <line x1="760" y1="48" x2="808" y2="48" stroke="#c0392b" stroke-width="3" marker-end="url(#maR)"/>

  <rect x="814" y="10" width="288" height="76" rx="10" fill="#c0392b"/>
  <text x="958" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">✗ User.admin = true</text>
  <text x="958" y="68" text-anchor="middle" font-size="16" fill="#fde2e0">Privilege escalation!</text>

  <rect x="436" y="112" width="322" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="597" y="142" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">record SignupRequest(name)</text>
  <text x="597" y="170" text-anchor="middle" font-size="16" fill="#555">No admin component → field ignored</text>

  <line x1="760" y1="150" x2="808" y2="150" stroke="#2f7d4f" stroke-width="3" marker-end="url(#maG)"/>

  <rect x="814" y="112" width="288" height="76" rx="10" fill="#2f7d4f"/>
  <text x="958" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">✓ SignupRequest[name=Minh]</text>
  <text x="958" y="170" text-anchor="middle" font-size="16" fill="#dff3e7">Extra field dropped safely</text>
</svg>`;

/* SVG 8 (Slide 18): Luật khoảng nửa mở [a, b) và [c, d) cho bài tập TimeSlot. */
const intervalSvg = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <line x1="60" y1="28" x2="720" y2="28" stroke="#bfbfbf" stroke-width="2"/>
  <g font-size="16" fill="#666" text-anchor="middle">
    <line x1="80" y1="22" x2="80" y2="34" stroke="#8a8a8a" stroke-width="2"/><text x="80" y="17">07:00</text>
    <line x1="200" y1="22" x2="200" y2="34" stroke="#8a8a8a" stroke-width="2"/><text x="200" y="17">08:00</text>
    <line x1="320" y1="22" x2="320" y2="34" stroke="#8a8a8a" stroke-width="2"/><text x="320" y="17">09:00</text>
    <line x1="440" y1="22" x2="440" y2="34" stroke="#8a8a8a" stroke-width="2"/><text x="440" y="17">10:00</text>
    <line x1="560" y1="22" x2="560" y2="34" stroke="#8a8a8a" stroke-width="2"/><text x="560" y="17">11:00</text>
    <line x1="680" y1="22" x2="680" y2="34" stroke="#8a8a8a" stroke-width="2"/><text x="680" y="17">12:00</text>
  </g>

  <rect x="200" y="42" width="238" height="36" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="319" y="66" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">08:00–10:00</text>
  <rect x="442" y="42" width="238" height="36" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="561" y="66" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">10:00–12:00</text>
  <text x="742" y="67" font-size="19" font-weight="800" fill="#1f6b40">✓ touching → overlaps = false</text>

  <rect x="200" y="92" width="240" height="36" rx="6" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="290" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">08:00–10:00</text>
  <rect x="380" y="92" width="180" height="36" rx="6" fill="#fff7ef" fill-opacity=".85" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="380" y="92" width="60" height="36" fill="#c0392b" fill-opacity=".26" stroke="#c0392b" stroke-width="2" stroke-dasharray="4 3"/>
  <text x="500" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">09:30–11:00</text>
  <text x="742" y="117" font-size="19" font-weight="800" fill="#c0392b">✗ overlap → overlaps = true</text>

  <text x="555" y="160" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Half-open intervals [a, b) and [c, d) overlap iff  a &lt; d  and  c &lt; b</text>
</svg>`;

/* 4 icon nét mảnh cho Slide 12 (Why immutability matters). */
const icoThread = iconSvg('<path d="M4 7h12M13 4l3 3-3 3M4 17h12M13 14l3 3-3 3M20 4v16"/>', '#336791');
const icoKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L20 3M17 6l2 2M14.5 8.5l2 2"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoCache = iconSvg('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 1 — Modern Java (1)', bai: '1.1' }, [
  /* 1. Bìa */
  {
    cover: true,
    t: 'Records, var<br>and immutability',
    sub: 'One-line data carriers, compact constructors,<br>and why unchangeable objects prevent real bugs.',
  },

  /* 2. Mục tiêu bài */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `
${flow([
  { t: 'record', s: '1 line · javap', mau: '#336791' },
  { t: 'Compact ctor', s: 'validate &amp; copy', mau: '#2f7d4f' },
  { t: 'var', s: 'static inference', mau: '#e08a1e' },
  { t: 'DTO vs Entity', s: 'where it fits', mau: '#336791' },
  { t: 'Jackson 3', s: 'stop attacks', mau: '#c0392b' },
], { h: 102, fs: 21 })}
${steps([
  `Turn <b>32 lines</b> of value-class boilerplate into a <b>1-line</b> ${c('record')} (Java 16, JEP 395) — verified with ${c('javap')}`,
  `Validate &amp; normalise at the door with a <b>compact constructor</b>, and fix <b>shallow immutability</b>`,
  `Use ${c('var')} (Java 10, JEP 286) cleanly without losing static type safety`,
  `Place records where they shine (<b>DTOs, projections, events, config</b>) — and keep <b>JPA entities</b> as normal classes`,
  `Stop <b>mass assignment</b> attacks using Jackson 3 record DTOs in Spring Boot 4`,
])}
${box('Why this comes first in Spring Boot', 'Almost every class that is not a controller, service or repository is a small bag of data — request body, response, event, query row. Making that bag <b>immutable</b> is the cheapest bug-prevention you will ever buy.', 'lam')}`,
  },

  /* 3. Ví dụ đời thường trước, định nghĩa sau */
  {
    t: 'Everyday example first: a receipt vs a loyalty card',
    body: `
${receiptVsCard()}
<p style="font-size:22px;margin:0">In a backend, some objects are <b>snapshots of facts</b> at one moment, while others have a <b>long-lived identity</b> whose state changes over time.</p>
${two(
  box('Use a record (value)', 'No identity of its own — equality is by content. Need a change? Create a new value.', 'lam'),
  box('Use a class (entity)', 'Tracked by an ID across time; fields mutate as the business state evolves.', ''),
)}`,
  },

  /* 4. Vấn đề: 32 dòng chỉ cho 3 trường */
  {
    t: 'The problem: 32 lines for 3 fields',
    body: `
${two(
  java(`public final class LabClass {
  private final long id;
  private final String name;
  private final int capacity;
  public LabClass(long id, String name, int cap) { … }
  public long getId() { return id; }
  public String getName() { return name; }
  public int getCapacity() { return capacity; }
  @Override public boolean equals(Object o) { … }
  @Override public int hashCode() {
    return Objects.hash(id, name, capacity);
  }
  @Override public String toString() { … }
}`, { sm: true }),
  cot(
    java(`public record Lab(
    long id, String name, int capacity) {}`, { sm: true }),
    term(`$ wc -l LabClass.java Lab.java
 32 LabClass.java
  1 Lab.java`, { sm: true }),
    lineBar(),
  ),
)}
${box('Why boilerplate causes real bugs', `Every field appears <b>five times</b> in ${c('LabClass')}. Add a fourth field and forget to update ${c('equals')}, ${c('hashCode')} or ${c('toString')} → silent bugs in maps and logs (lesson 1.5).`, 'do2')}`,
  },

  /* 5. Trình biên dịch sinh ra những gì (javap) */
  {
    t: 'What the compiler actually generates',
    body: `
${two(
  term(`$ javac -d out Lab.java && javap -p out/Lab.class
Compiled from "Lab.java"
public final class Lab extends java.lang.Record {
  private final long id;
  private final java.lang.String name;
  private final int capacity;
  public Lab(long, java.lang.String, int);
  public final java.lang.String toString();
  public final int hashCode();
  public final boolean equals(java.lang.Object);
  public long id();
  public java.lang.String name();
  public int capacity();
}`, { sm: true, hl: [3, 7, 11] }),
  bang(['Generated member', 'What it gives you'], [
    [c('final class … extends Record'), 'Cannot extend or be extended (may implement interfaces)'],
    [c('private final') + ' fields', 'One per component — assigned once, never mutated'],
    ['Canonical constructor', `${c('Lab(long, String, int)')} — every component, in order`],
    [`Accessors ${c('id()')}, ${c('name()')}`, `No ${c('get')} prefix — Jackson 3, Spring &amp; JPA projections support it`],
    [`${c('equals')} / ${c('hashCode')} / ${c('toString')}`, 'Computed from <b>all</b> components automatically'],
  ], { co: 18, crit: true }),
)}
${box('Real bytecode, not magic', `Running the JDK disassembler ${c('javap -p')} shows every member ${c('javac')} emits into ${c('Lab.class')}.`, 'lam')}`,
  },

  /* 6. Ngữ nghĩa giá trị — chạy thật */
  {
    t: 'Value semantics, measured',
    body: `
${two(
  java(`record Lab(long id, String name, int capacity) {}

var a = new Lab(1, "Lab AI", 30);
var b = new Lab(1, "Lab AI", 30);
System.out.println(a);
System.out.println("a.name()     = " + a.name());
System.out.println("a == b       = " + (a == b));
System.out.println("a.equals(b)  = " + a.equals(b));
System.out.println("same hash    = "
    + (a.hashCode() == b.hashCode()));
var bigger = new Lab(a.id(), a.name(), 40);`, { sm: true, hl: [7, 8, 11] }),
  term(`$ java Demo1.java
Lab[id=1, name=Lab AI, capacity=30]
a.name()     = Lab AI
a == b       = false
a.equals(b)  = true
same hash    = true
Lab[id=1, name=Lab AI, capacity=40] | a vẫn là 30`, { sm: true, hl: [4, 5, 7] }),
)}
${valueHeap()}`,
  },

  /* 7. Compact constructor & wither */
  {
    t: 'Compact constructors: validate once, at the door',
    body: `
${runJava(`record Lab(long id, String name, int capacity) {
    Lab {                                   // runs BEFORE fields are assigned
        if (capacity <= 0) throw new IllegalArgumentException("capacity must be > 0, got " + capacity);
        name = name.strip();                // normalise a parameter
    }
    Lab withCapacity(int c) { return new Lab(id, name, c); }   // hand-written "wither"
}
// calls: new Lab(1, "  Lab AI  ", 30) · .withCapacity(45) · new Lab(2, "Lab IoT", 0)`,
`$ java Compact.java
Lab[id=1, name=Lab AI, capacity=30]
Lab[id=1, name=Lab AI, capacity=45]
…
Exception in thread "main" java.lang.IllegalArgumentException: capacity must be > 0, got 0
	at Compact$Lab.<init>(Compact.java:7)`, { sm: true, hl: [2, 3, 4, 6], hlOut: [2, 3, 5] })}
${two(
  box('Compact constructor', `No params, no ${c('this.x = x')}. Runs before fields are assigned — one place to validate &amp; normalise.`, 'xanh'),
  box('Wither pattern', `No setters exist; ${c('withCapacity(45)')} returns a modified copy while keeping the original untouched.`, 'lam'),
)}`,
  },

  /* 8. Bẫy bất biến nông — sơ đồ bộ nhớ */
  {
    t: 'Trap: records are only shallowly immutable',
    body: `
${shallowDiagram()}
${two(
  box('Why the trap happens', `Making a field ${c('final')} stops it from pointing elsewhere, but if it points to a mutable ${c('ArrayList')}, anyone holding the original list can still edit it.`, 'do2'),
  box('The one-line defensive copy', `In the compact constructor, replace mutable collections with ${c('List.copyOf')}, ${c('Set.copyOf')}, or ${c('Map.copyOf')} — unmodifiable copy, safe forever.`, 'xanh'),
)}`,
  },

  /* 9. Chứng minh bất biến nông vs chép phòng thủ */
  {
    t: 'Shallow trap vs defensive copy — real JVM output',
    body: `
${vsd(
  java(`record Schedule(String lab, List<String> slots) {}
// shallow: caller's List can still change`, { sm: true }),
  java(`record SafeSchedule(
    String lab, List<String> slots) {
  SafeSchedule { slots = List.copyOf(slots); }
}`, { sm: true, hl: [3] }),
  '✗ Shallow (mutable list leaks in)',
  '✓ Defensive copy in compact constructor',
)}
${runJava(`var slots = new ArrayList<>(List.of("08:00", "10:00"));
var s = new Schedule("Lab AI", slots);
var safe = new SafeSchedule("Lab AI", slots);
slots.add("13:00");   // someone edits the original list
// safe.slots().add("15:00") -> throws UnsupportedOperationException`,
`$ java Compact.java
…
record thường: [08:00, 10:00, 13:00]
record an toàn: [08:00, 10:00]
safe.slots().add -> java.lang.UnsupportedOperationException`, { sm: true, hl: [4], hlOut: [3, 4, 5] })}`,
  },

  /* 10. var: suy luận kiểu biến cục bộ */
  {
    t: 'var: local-variable type inference (Java 10)',
    body: `
${runJava(`var labs = new HashMap<String, List<Integer>>();   // type named once on the right
labs.put("Alpha", List.of(30, 36));
for (var e : labs.entrySet())
    System.out.println(e.getKey() + " -> " + e.getValue());

var n = 10;                                        // int
var big = 10L;                                     // long
var list = new ArrayList<>();                      // ArrayList<Object> — element type lost!
list.add("Lab AI"); list.add(42);                  // prints runtime types + list below`,
`$ java VarDemo.java
Alpha -> [30, 36]
Integer Long [Lab AI, 42]`, { sm: true, hl: [1, 7, 8], hlOut: [3] })}
${two(
  box('Still 100% static typing', `${c('var n = 10')} is ${c('int')}; ${c('var big = 10L')} is ${c('long')}. The compiler fixes one type at compile time — you just stop writing it twice.`, 'lam'),
  box('Diamond trap: new ArrayList<>()', `With ${c('var')}, ${c('<>')} has nothing to infer from → ${c('ArrayList<Object>')} accepts both ${c('"Lab AI"')} and ${c('42')}! Write ${c('new ArrayList<String>()')}.`, 'do2'),
)}`,
  },

  /* 11. Chỗ cấm dùng var + luật nhóm */
  {
    t: 'Where var is NOT allowed — and team style rule',
    body: `
${two(
  java(`public class VarSai {
  var count = 0;           // field
  public static void main(String[] a) {
    var x;                 // no init
    var y = null;          // null
    var f = () -> 1;       // lambda
  }
}`, { sm: true, hl: [2, 4, 5, 6] }),
  term(`$ javac VarSai.java
VarSai.java:2: error: 'var' is not allowed here
    var count = 0;
    ^
$ javac VarSai.java          # after deleting field
VarSai.java:3: error: cannot infer type for local variable x
  (cannot use 'var' on variable without initializer)
VarSai.java:4: error: cannot infer type for local variable y
  (variable initializer is 'null')
VarSai.java:5: error: cannot infer type for local variable f
  (lambda expression needs an explicit target-type)`, { sm: true, hl: [2, 6, 8, 10] }),
  'r46',
)}
${vsd(
  `<p style="font-size:19px;margin:0">${c('var result = service.process(x);')}</p><p style="font-size:18px;margin:4px 0 0;color:#555">Hides the return type during a code review — reader must jump to the method.</p>`,
  `<p style="font-size:19px;margin:0">${c('var labs = new HashMap<String, List<Integer>>();')}</p><p style="font-size:18px;margin:4px 0 0;color:#555">Use when the RHS names the type (${c('new')}, ${c('List.of')}, cast) or in ${c('for (var e : ...)')}.</p>`,
  '✗ Avoid when type is hidden',
  '✓ Use when RHS shows the type',
)}`,
  },

  /* 12. Vì sao bất biến quan trọng với backend */
  {
    t: 'Why immutability matters for a backend',
    body: `
${icards([
  [icoThread, 'Safe across threads (JLS §17.5)', `Spring Boot handles requests on separate threads (Tomcat defaults to up to <b>200</b>, Ch. 2). Immutable objects need <b>no locks</b>; ${c('final')} fields are safely published once construction finishes.`],
  [icoKey, 'Safe HashMap / HashSet keys', `Mutate an object after inserting it as a key and the map loses it (lesson 1.5). A record with immutable components keeps a stable ${c('hashCode')}.`],
  [icoShield, 'Easier to reason about', 'When a method receives a record, you know the caller cannot mutate it behind your back — no defensive copies scattered everywhere.'],
  [icoCache, 'Safe for caching (Redis)', 'Chapter 13 stores objects in Redis. An immutable value can be cached and shared across callers without corrupting shared state.'],
], 2, { fs: 19 })}
${box('Design takeaway', 'Immutability removes entire classes of concurrency, aliasing, and cache bugs before a single test even runs.', 'xanh')}`,
  },

  /* 13. Record đặt ở đâu trong Spring Boot */
  {
    t: 'Where records go in Spring Boot — and where not',
    body: `
${layers([
  { t: 'Controller (HTTP)', s: 'CreateBookingRequest', mau: '#2f7d4f', ben: '✅ Record DTOs (Jackson + Bean Validation)' },
  { t: 'Service & Config', s: 'BookingApproved · TimeSlot', mau: '#336791', ben: '✅ Events, values, @ConfigurationProperties' },
  { t: 'Query Projections', s: 'LabSummary(name, bookings)', mau: '#2f7d4f', ben: '✅ Read-only JPQL / JDBC results (Ch. 6)' },
  { t: 'JPA Entities', s: '@Entity class Lab', mau: '#c0392b', ben: '❌ Normal class — Hibernate needs proxies' },
], { bh: 66, gap: 26, fs: 21, mui: ['maps DTO → domain', 'reads via JPQL / JDBC', 'vs persistent @Entity'] })}
${box('Rule of thumb', `Data crossing a boundary (HTTP, queue, read query, config) → ${c('record')}. Persistent row tracked by Hibernate → normal ${c('class')}.`, 'lam')}`,
  },

  /* 14. Vì sao JPA entity KHÔNG thể là record */
  {
    t: 'Why a JPA entity CANNOT be a record',
    body: `
${jpaClash()}
${two(
  java(`public class KeThua {
  record Lab(long id, String name) {}
  static class LabProxy extends Lab {
    LabProxy() { super(0, null); }
  }
  record Booking(long id) {
    private String note; // extra field
  }
}`, { sm: true, hl: [3, 7] }),
  term(`$ javac KeThua.java
KeThua.java:7: error: field declaration must be static
        private String note;
                       ^
  (consider replacing field with record component)
$ javac KeThua.java          # after deleting note
KeThua.java:3: error: cannot inherit from final Lab
    static class LabProxy extends Lab {
                                  ^`, { sm: true, hl: [2, 7] }),
  'r46',
)}
${box('Enforced by javac', `Trying to add an extra instance field or write ${c('extends Lab')} fails immediately at compile time — Hibernate proxies simply cannot subclass a record.`, 'do2')}`,
  },

  /* 15. Record và JSON: Jackson 3 */
  {
    t: 'Records and JSON: Jackson 3 in Spring Boot 4',
    body: `
${runJava(`import tools.jackson.databind.DeserializationFeature;
import tools.jackson.databind.json.JsonMapper;
public record Lab(long id, String name, int capacity) {}
var json = JsonMapper.builder()
        .disable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES) // Spring Boot default
        .build();
System.out.println(json.writeValueAsString(new Lab(1, "Lab AI", 30)));
System.out.println(json.readValue("""
        {"id":2,"name":"Lab IoT","capacity":24}""", Lab.class));`,
`$ java -cp jackson-databind-3.1.7.jar:jackson-core-3.1.7.jar:jackson-annotations-2.21.jar JsonDemo.java
{"id":1,"name":"Lab AI","capacity":30}
Lab[id=2, name=Lab IoT, capacity=24]`, { sm: true, hl: [1, 2, 3], hlOut: [2, 3] })}
${two(
  box('Jackson 3 package move', `Spring Boot 4 ships Jackson 3: packages moved from ${c('com.fasterxml.jackson')} to ${c('tools.jackson')}.`, 'lam'),
  box('Zero annotations needed', `Jackson reads ${c('id()')}, ${c('name()')}, ${c('capacity()')} and binds JSON straight into the canonical constructor.`, 'xanh'),
)}`,
  },

  /* 16. Góc hacker: Mass assignment + sự cố GitHub 2012 */
  {
    t: 'Hacker’s corner: mass assignment (GitHub, 2012)',
    body: `
${massAssign()}
${term(`User.admin sau khi bind  = true
SignupRequest            = SignupRequest[name=Minh]`, { sm: true, hl: [1, 2], title: 'JsonDemo.java · Jackson 3.1.7' })}
${two(
  box('Real incident — GitHub (4 March 2012)', `<b>Egor Homakov</b> exploited Rails mass assignment to add his public key to the ${c('rails')} org and push a commit to Rails. Fixed the same day; Rails switched to strong parameters.`, 'do2'),
  box('3-step defense', '1) One <b>record DTO</b> per endpoint with only allowed fields. 2) Map DTO → entity by hand in the service. 3) Never put <b>role, owner, price, or status</b> in create/update DTOs.', 'xanh'),
)}`,
  },

  /* 17. So với Node.js / TypeScript & Khi đi làm */
  {
    t: 'Compared with Node.js / TypeScript — and on the job',
    body: `
${bang(['Feature', 'Java record', 'JS Object.freeze', 'TS readonly'], [
  ['Enforced at', 'Compile time <b>and</b> runtime', 'Runtime only', 'Compile time only'],
  ['Structural equality', `Generated (${c('equals')}/${c('hashCode')})`, `None (${c('===')} is false)`, 'None'],
  ['Nested mutable list', `Shallow (fix: ${c('List.copyOf')})`, 'Shallow (still mutable!)', 'Shallow'],
], { co: 19, crit: true })}
${term(`$ node freeze.mjs        # Node.js 22.22.2
TypeError: Cannot assign to read only property 'name' of object '#<Object>'
{ id: 1, name: 'Lab AI', slots: [ '08:00', '10:00' ] }
{ id: 1, name: 'Lab AI', slots: [ '08:00', '10:00' ], capacity: 40 } true`, { sm: true, hl: [2], title: 'Node.js 22.22.2' })}
${box('On the job (VN outsourcing & Java 11)', `Code reviewers flag a 60-line DTO (“use a record”) AND an ${c('@Entity record')} (compiles, crashes at startup). Still on <b>Java 11</b>? Lombok’s ${c('@Value')} is the older equivalent.`, 'lam')}`,
  },

  /* 18. Thực hành (20 phút) */
  {
    t: 'Practice (20 min): TimeSlot and Room',
    body: `
${steps([
  `Write ${c('record TimeSlot(LocalDate date, LocalTime start, LocalTime end)')}: compact constructor rejects ${c('start')} not before ${c('end')} and times outside <b>07:00–21:00</b>.`,
  `Add ${c('boolean overlaps(TimeSlot other)')}: 08:00–10:00 and 10:00–12:00 must <b>not</b> overlap; 08:00–10:00 and 09:30–11:00 <b>must</b>.`,
  `Write ${c('record Room(String name, List<String> equipment)')}: prove outside mutation leaks in, then fix with a defensive copy.`,
  `Run ${c('javap -p')} on ${c('TimeSlot.class')} and spot your custom method among the compiler-generated ones.`,
])}
${intervalSvg()}`,
  },

  /* 19. Lời giải thực hành */
  {
    t: 'Practice solution: TimeSlot and Room',
    body: `
${java(`record TimeSlot(LocalDate date, LocalTime start, LocalTime end) {
    static final LocalTime OPEN = LocalTime.of(7, 0), CLOSE = LocalTime.of(21, 0);
    TimeSlot {
        if (!start.isBefore(end))
            throw new IllegalArgumentException("start must be before end");
        if (start.isBefore(OPEN) || end.isAfter(CLOSE))
            throw new IllegalArgumentException("labs open 07:00–21:00");
    }
    boolean overlaps(TimeSlot o) {
        return date.equals(o.date) && start.isBefore(o.end) && o.start.isBefore(end);
    }
}
record Room(String name, List<String> equipment) { Room { equipment = List.copyOf(equipment); } }`, { sm: true, hl: [3, 9, 10, 13] })}
${two(
  box('Why strict isBefore works', `Two half-open intervals ${c('[a, b)')} and ${c('[c, d)')} overlap iff ${c('a < d && c < b')}. Using strict ${c('isBefore')} makes touching slots (10:00) legal.`, 'lam'),
  box('Done when · Reused in Lab 1.6', `${c('main')} prints ${c('false')} for touching, ${c('true')} for overlapping, and ${c('Room')} throws ${c('UnsupportedOperationException')} on ${c('add')}. Reused in Chapter 1 lab!`, 'xanh'),
)}`,
  },

  /* 20. Tự kiểm & câu hỏi phỏng vấn */
  {
    t: 'Check yourself & interview questions',
    giua: true,
    body: `
<ol style="font-size:22px">
  <li><b>What does a ${c('record')} generate — and what can it not do?</b></li>
  <li><b>Can a ${c('record')} be a JPA entity?</b> Why or why not?</li>
  <li><b>Is a ${c('record')} truly immutable?</b> How do you protect a ${c('List')} component?</li>
  <li><b>Does ${c('var')} make Java dynamically typed?</b></li>
</ol>
${box('Answers', `
1) Generates ${c('private final')} fields, canonical constructor, accessors without ${c('get')}, and ${c('equals')}/${c('hashCode')}/${c('toString')}. It is ${c('final')}, cannot extend a class or add instance fields (may implement interfaces, add methods, static fields, compact ctor).<br>
2) <b>No</b> — Hibernate needs a no-arg constructor, mutable fields, and subclassable classes for lazy proxies. Use records for DTOs &amp; projections.<br>
3) <b>Shallowly</b> — fields cannot be reassigned, but mutable objects inside can still change; copy with ${c('List.copyOf')} in the compact constructor.<br>
4) <b>No</b> — type is inferred once at compile time and fixed forever; local variables with an initializer only.`, 'xanh')}`,
  },

  /* 21. Tóm tắt & Thuật ngữ */
  {
    t: 'Summary & key terms',
    giua: true,
    body: `
<ul style="font-size:22px">
  <li>A ${c('record')} turns 32 lines of value class into 1; ${c('javap -p')} shows every generated member.</li>
  <li>Validate &amp; copy mutable inputs in the <b>compact constructor</b>; “change” a record by creating a new one.</li>
  <li>${c('var')} is static typing with less repetition — local variables only, and watch out for ${c('new ArrayList<>()')}.</li>
  <li><b>Records</b> for DTOs, query projections, events &amp; config; <b>normal classes</b> for JPA entities.</li>
  <li>One <b>record DTO</b> per endpoint (only allowed fields) is your first defense against <b>mass assignment</b>.</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:4px">
  ${kw('Record', 'JEP 395')} ${kw('Component', 'header field')} ${kw('Compact ctor', 'validate/copy')} ${kw('Value semantics', 'equal by data')} ${kw('Defensive copy', 'List.copyOf')} ${kw('var', 'JEP 286')} ${kw('DTO', 'boundary shape')} ${kw('Mass assignment', 'extra JSON field')}
</div>
${box('Go deeper', 'JEP 395 (Records) · JEP 286 (var) · JLS 21 §8.10 &amp; §17.5 · Next up in Chapter 1: Modern Java continues.', 'lam')}`,
  },
]);
