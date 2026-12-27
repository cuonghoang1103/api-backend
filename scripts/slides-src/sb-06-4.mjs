/**
 * sb-06-4 — Spring Boot · Chapter 6 · Lesson 6.4 "Queries: JPQL, @Query, projections and paging" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (E64App + E64YtApp, Spring Boot 4.1.2, Spring Data JPA 4.1.2, Hibernate 7.4.13.Final, PostgreSQL 16.15, Prisma 7.10.1).
 */
import {
  lamDeck, java, js, term, runJava, bang, two, cot, box, steps, icards, iconSvg, hub, vsd, c,
} from './_sb-chung.mjs';

export const deck = {
  key: 'sb-06-4',
  code: 'SB 6.4',
  title: 'Queries: JPQL, @Query, projections and paging',
  sub: 'JPQL · native SQL · projections · Page vs Slice · Specifications · JPQL injection',
};

/* SVG 1 (Slide 3): Library catalogue (JPQL) vs talking to the librarian directly (native SQL). */
const librarySvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="arO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="12" y="14" width="320" height="204" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="172" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Library Catalogue</text>
  <text x="172" y="72" text-anchor="middle" font-size="17" fill="#555">classes &amp; fields (JPQL)</text>
  <rect x="30" y="88" width="284" height="114" rx="10" fill="#fff" stroke="#c9dbec" stroke-width="2"/>
  <text x="172" y="116" text-anchor="middle" font-size="16" fill="#555">"books by author, after 2020"</text>
  <text x="172" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">Booking b join b.lab l</text>
  <text x="172" y="178" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">where l.code = :code</text>

  <line x1="334" y1="84" x2="408" y2="84" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arO)"/>
  <text x="371" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">JPQL</text>

  <rect x="414" y="14" width="282" height="140" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Hibernate</text>
  <text x="555" y="78" text-anchor="middle" font-size="17" fill="#404040">maps classes &amp; fields</text>
  <text x="555" y="104" text-anchor="middle" font-size="17" fill="#404040">to tables &amp; columns</text>
  <text x="555" y="136" text-anchor="middle" font-size="17" font-weight="800" fill="#1f7a45">validated at startup ✓</text>

  <line x1="698" y1="84" x2="772" y2="84" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="735" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#2f7d4f">SQL</text>

  <rect x="778" y="14" width="320" height="204" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="938" y="46" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">PostgreSQL Shelves</text>
  <text x="938" y="72" text-anchor="middle" font-size="17" fill="#555">tables, columns &amp; indexes</text>
  <rect x="796" y="88" width="284" height="114" rx="10" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="938" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">bookings · labs</text>
  <text x="938" y="150" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">date_trunc('day', ...)</text>
  <text x="938" y="180" text-anchor="middle" font-size="16" fill="#555">special indexes &amp; dialect</text>

  <line x1="334" y1="194" x2="772" y2="194" stroke="#b85a2b" stroke-width="3" stroke-dasharray="8 6" marker-end="url(#arO)"/>
  <text x="555" y="182" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Native SQL — talk to the librarian directly</text>

  <text x="555" y="266" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">Use JPQL by default (portable, checked at boot). Drop to Native SQL for PostgreSQL features.</text>
</svg>`;

/* SVG 2 (Slide 9): Page<T> (2 SQL queries) vs Slice<T> (1 SQL query, size + 1). */
const pageVsSliceSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <rect x="10" y="6" width="535" height="238" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="277" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Page&lt;Booking&gt; — 2 SQL queries</text>
  <rect x="28" y="54" width="499" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="277" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">1. SELECT … OFFSET ? FETCH FIRST 5 ROWS</text>
  <rect x="28" y="112" width="499" height="48" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="277" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12" font-family="Menlo,monospace">2. SELECT count(id) FROM bookings WHERE …</text>
  <text x="277" y="194" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">total = 1,500 rows · 300 pages</text>
  <text x="277" y="222" text-anchor="middle" font-size="17" fill="#555">For numbered pages: [1] [2] [3] … [300]</text>

  <rect x="565" y="6" width="535" height="238" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="832" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Slice&lt;Booking&gt; — 1 SQL query (no COUNT)</text>
  <rect x="583" y="54" width="499" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="832" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">1. SELECT … OFFSET ? FETCH FIRST 6 ROWS</text>
  <g font-family="Arial" font-weight="800" font-size="17">
    <rect x="586" y="114" width="62" height="44" rx="7" fill="#2f7d4f" fill-opacity=".18" stroke="#2f7d4f" stroke-width="2"/><text x="617" y="142" text-anchor="middle" fill="#1f6b40">row 1</text>
    <rect x="656" y="114" width="62" height="44" rx="7" fill="#2f7d4f" fill-opacity=".18" stroke="#2f7d4f" stroke-width="2"/><text x="687" y="142" text-anchor="middle" fill="#1f6b40">row 2</text>
    <rect x="726" y="114" width="62" height="44" rx="7" fill="#2f7d4f" fill-opacity=".18" stroke="#2f7d4f" stroke-width="2"/><text x="757" y="142" text-anchor="middle" fill="#1f6b40">row 3</text>
    <rect x="796" y="114" width="62" height="44" rx="7" fill="#2f7d4f" fill-opacity=".18" stroke="#2f7d4f" stroke-width="2"/><text x="827" y="142" text-anchor="middle" fill="#1f6b40">row 4</text>
    <rect x="866" y="114" width="62" height="44" rx="7" fill="#2f7d4f" fill-opacity=".18" stroke="#2f7d4f" stroke-width="2"/><text x="897" y="142" text-anchor="middle" fill="#1f6b40">row 5</text>
    <rect x="942" y="114" width="138" height="44" rx="7" fill="#fff3c4" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/><text x="1011" y="142" text-anchor="middle" fill="#9a4a12">+1 peek row</text>
  </g>
  <text x="832" y="194" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">returns 5 rows · hasNext = true</text>
  <text x="832" y="222" text-anchor="middle" font-size="17" fill="#555">For infinite scroll / "Load more" feeds</text>
</svg>`;

/* SVG 3 (Slide 10): Unstable sort vs unique tie-breaker (real IDs from E64App). */
const unstableSortSvg = () => {
  const pill = (x, y, txt, bg, bd, fg) =>
    `<rect x="${x}" y="${y}" width="104" height="34" rx="7" fill="${bg}" stroke="${bd}" stroke-width="2"/>` +
    `<text x="${x + 52}" y="${y + 23}" text-anchor="middle" font-size="17" font-weight="700" fill="${fg}" font-family="Menlo,monospace">${txt}</text>`;
  const r1 = ['149', '1229', '509', '2129', '2669'];
  const r2 = ['689', '149', '1229', '2309', '509'];
  const r3 = ['1049', '869', '689', '509', '329'];
  return `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
    <rect x="10" y="6" width="1090" height="104" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
    <text x="28" y="38" font-size="18" font-weight="800" fill="#a52a1d">ORDER BY start_at DESC</text>
    <text x="28" y="66" font-size="16" fill="#555">many bookings tie on start_at</text>
    <text x="28" y="92" font-size="16" font-weight="800" fill="#c0392b">same page 3 → DIFFERENT rows!</text>
    <text x="466" y="42" text-anchor="end" font-size="17" font-weight="700" fill="#666" font-family="Menlo,monospace">Page :</text>
    <text x="466" y="86" text-anchor="end" font-size="17" font-weight="700" fill="#666" font-family="Menlo,monospace">Slice:</text>
    ${r1.map((v, i) => pill(482 + i * 120, 18, v, i >= 3 ? '#fde2e0' : '#fff', i >= 3 ? '#c0392b' : '#d6a49e', i >= 3 ? '#a52a1d' : '#333')).join('')}
    ${r2.map((v, i) => pill(482 + i * 120, 62, v, (i === 0 || i === 3) ? '#fde2e0' : '#fff', (i === 0 || i === 3) ? '#c0392b' : '#d6a49e', (i === 0 || i === 3) ? '#a52a1d' : '#333')).join('')}

    <rect x="10" y="122" width="1090" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
    <text x="28" y="154" font-size="18" font-weight="800" fill="#1f6b40">ORDER BY start_at DESC, id DESC</text>
    <text x="28" y="182" font-size="16" fill="#555">unique id breaks every tie</text>
    <text x="28" y="208" font-size="16" font-weight="800" fill="#1f6b40">same page 3 → IDENTICAL rows ✓</text>
    <text x="466" y="158" text-anchor="end" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Page :</text>
    <text x="466" y="202" text-anchor="end" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">Slice:</text>
    ${r3.map((v, i) => pill(482 + i * 120, 134, v, '#fff', '#2f7d4f', '#1f6b40')).join('')}
    ${r3.map((v, i) => pill(482 + i * 120, 178, v, '#fff', '#2f7d4f', '#1f6b40')).join('')}
  </svg>`;
};

/* SVG 4 (Slide 11): Specification optional filter composition. */
const specFlowSvg = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <defs><marker id="arS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="6" width="256" height="32" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="136" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">labCode("NET-02")</text>
  <rect x="8" y="46" width="256" height="32" rx="7" fill="#f5f5f5" stroke="#aaa" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="136" y="68" text-anchor="middle" font-size="16" fill="#777" font-family="Menlo,monospace">status(null) → skip</text>
  <rect x="8" y="86" width="256" height="32" rx="7" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="136" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">emailChua("AN")</text>

  <line x1="266" y1="22" x2="326" y2="52" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arS)"/>
  <line x1="266" y1="102" x2="326" y2="72" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#arS)"/>

  <rect x="332" y="24" width="240" height="76" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="452" y="56" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Specification.allOf()</text>
  <text x="452" y="82" text-anchor="middle" font-size="16" fill="#555">null = ignored cleanly</text>

  <line x1="574" y1="62" x2="626" y2="62" stroke="#b85a2b" stroke-width="3" marker-end="url(#arS)"/>

  <rect x="632" y="10" width="470" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="867" y="36" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Generated SQL (only 2 parameterised filters)</text>
  <text x="652" y="68" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">where l1_0.code = ?</text>
  <text x="652" y="96" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">  and lower(b1_0.student_email) like ?</text>
</svg>`;

/* SVG 5 (Slide 12): @Modifying bulk update bypasses persistence context. */
const modifyingSvg = () => `<svg viewBox="0 0 1110 206" width="1110" height="206" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arGr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="8" width="386" height="190" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="203" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">App Memory (Persistence Context)</text>
  <rect x="28" y="54" width="350" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="203" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#333">Booking #32 (loaded before update)</text>
  <text x="203" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">status = "PENDING" ← STALE</text>
  <text x="203" y="176" text-anchor="middle" font-size="16" fill="#555">loaded entities are NOT auto-updated</text>

  <rect x="714" y="8" width="386" height="190" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="907" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">PostgreSQL Database</text>
  <rect x="732" y="54" width="350" height="84" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="907" y="84" text-anchor="middle" font-size="17" font-weight="800" fill="#333">bookings table (100 rows updated)</text>
  <text x="907" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#1f7a45" font-family="Menlo,monospace">id=32: status = 'CANCELLED'</text>
  <text x="907" y="176" text-anchor="middle" font-size="16" fill="#555">changed directly in 1 fast SQL UPDATE</text>

  <line x1="400" y1="74" x2="706" y2="74" stroke="#c0392b" stroke-width="4" marker-end="url(#arR)"/>
  <text x="555" y="42" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">@Modifying UPDATE</text>
  <text x="555" y="62" text-anchor="middle" font-size="16" fill="#a52a1d">skips persistence context!</text>

  <line x1="706" y1="152" x2="400" y2="152" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#arGr)"/>
  <text x="555" y="138" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">refresh() / clearAutomatically</text>
  <text x="555" y="176" text-anchor="middle" font-size="16" fill="#555">reloads CANCELLED from DB</text>
</svg>`;

/* SVG 6 (Slide 14): Blind JPQL injection yes/no oracle. */
const blindInjectionSvg = () => `<svg viewBox="0 0 1110 216" width="1110" height="216" font-family="Arial">
  <defs><marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="10" y="20" width="220" height="174" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="120" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Attacker</text>
  <text x="120" y="96" text-anchor="middle" font-size="17" fill="#404040">queries ANY entity</text>
  <text x="120" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">(even Account!)</text>
  <text x="120" y="160" text-anchor="middle" font-size="16" fill="#666">repeats char by char</text>

  <line x1="232" y1="108" x2="292" y2="108" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arB)"/>

  <rect x="298" y="8" width="466" height="200" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="531" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Injected JPQL Subquery (Yes / No Oracle)</text>
  <rect x="318" y="54" width="426" height="60" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="531" y="79" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">substring((select a.passwordHash from</text>
  <text x="531" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">Account a where a.id=1),1,4)='$2a$'</text>
  <rect x="318" y="130" width="426" height="60" rx="9" fill="#fff" stroke="#999" stroke-width="2"/>
  <text x="531" y="155" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">substring((select a.passwordHash from</text>
  <text x="531" y="178" text-anchor="middle" font-size="16" font-weight="700" fill="#666" font-family="Menlo,monospace">Account a where a.id=1),1,4)='$2b$'</text>

  <line x1="766" y1="84" x2="824" y2="62" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>
  <line x1="766" y1="160" x2="824" y2="160" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <rect x="830" y="14" width="270" height="84" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="965" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">5 bookings returned</text>
  <text x="965" y="78" text-anchor="middle" font-size="17" fill="#333">YES → prefix is <tspan font-family="Menlo,monospace" font-weight="700">$2a$</tspan></text>

  <rect x="830" y="116" width="270" height="84" rx="12" fill="#f5f5f5" stroke="#888" stroke-width="2.5"/>
  <text x="965" y="150" text-anchor="middle" font-size="19" font-weight="800" fill="#555">[ ] (empty list)</text>
  <text x="965" y="180" text-anchor="middle" font-size="17" fill="#555">NO → try next guess</text>
</svg>`;

/* Crisp thin-stroke SVG icons for Slide 16. */
const icoSearch = () => iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/><path d="M11 8v6M8 11h6"/>', '#c0392b');
const icoList = () => iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>', '#336791');
const icoGauge = () => iconSvg('<path d="M12 13l4-4"/><path d="M20 15a8 8 0 1 0-16 0"/><path d="M4 15h16"/>', '#e08a1e');

export const slides = lamDeck({ chuong: 'Chapter 6 — Spring Data JPA +…', bai: '6.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Queries: JPQL, @Query,<br>projections and paging',
    sub: 'JPQL · native SQL · records &amp; interfaces · Page vs Slice ·<br>Specifications · @Modifying · JPQL injection',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
<li>Write <b>JPQL</b> with ${c('@Query')} — and know when to use <b>native SQL</b></li>
<li>Select only needed columns with <b>projections</b> (records, interfaces, dynamic)</li>
<li>Page safely with ${c('Page')} vs ${c('Slice')} — and fix <b>unstable sorting</b></li>
<li>Compose optional filters with <b>Specifications</b>; handle ${c('@Modifying')} safely</li>
<li>Defend against <b>JPQL injection</b> and <b>sort injection</b> (${c('CVE-2016-6652')})</li>
</ul>
${box('Real test data in this lesson', `3 labs &amp; <b>3,000 bookings</b> generated with ${c('generate_series')} — run on Spring Boot 4.1.2, Spring Data JPA 4.1.2, Hibernate 7.4.13 and PostgreSQL 16.15.`, 'lam')}`,
  },

  /* 3. Everyday example first */
  {
    t: 'Everyday example first: the library catalogue',
    body: `
${librarySvg()}
${two(
  box('JPQL = the catalogue language', `You ask in terms of <b>classes and fields</b> (${c('Booking b join b.lab l')}). Hibernate translates it into SQL tables and columns and validates it on startup.`, 'xanh'),
  box('Why not method names forever?', `Derived query names stop being readable after <b>two conditions</b>. Once you add joins, ranges or projections, switch to ${c('@Query')}.`, 'lam'),
)}`,
  },

  /* 4. Toolbox hub */
  {
    t: 'The Spring Data JPA query toolbox',
    body: `
${hub(['Spring Data', 'Queries'], [
  { t: '@Query (JPQL)', s: 'entities, joins, :params', mau: '#336791' },
  { t: 'Projections', s: 'records &amp; interfaces', mau: '#2f7d4f' },
  { t: 'Native SQL', s: 'date_trunc &amp; PG features', mau: '#b85a2b' },
  { t: 'Page &amp; Slice', s: 'paging + unique tie-breaker', mau: '#e08a1e' },
  { t: 'Specification', s: 'optional search filters', mau: '#336791' },
  { t: '@Modifying', s: 'bulk UPDATE / DELETE', mau: '#c0392b' },
], { h: 438, bw: 292, bh: 82, fs: 20 })}
<p style="font-size:21px;margin:0;text-align:center">Six tools in one repository — each solves a specific job; we inspect the <b>real SQL</b> Hibernate generates for every one.</p>`,
  },

  /* 5. @Query with JPQL */
  {
    t: '@Query with JPQL: relationships & named parameters',
    body: `
${runJava(`@Query("""
       select b from Booking b join b.lab l
       where l.code = :code and b.startAt >= :from and b.startAt < :to
       order by b.startAt""")
List<Booking> lichPhong(@Param("code") String code,
                        @Param("from") LocalDateTime from,
                        @Param("to") LocalDateTime to);`,
`=== 1. @Query JPQL: lịch IOT-01 sáng 01/12, 7h–10h
DEBUG SQL : select b1_0.id,b1_0.lab_id,b1_0.start_at,b1_0.status,b1_0.student_email
            from bookings b1_0 join labs l1_0 on l1_0.id=b1_0.lab_id
            where l1_0.code=? and b1_0.start_at>=? and b1_0.start_at<? order by b1_0.start_at
…`, { sm: true, hl: [2, 3], hlOut: [4] })}
${two(
  box('Relationship join + text blocks', `${c('join b.lab l')} follows the Java field, not a FK column. Java 15+ text blocks (${c('"""')}) keep multi-line JPQL readable.`, 'lam'),
  box('Named params &amp; half-open range', `${c(':code')}, ${c(':from')}, ${c(':to')} bound via ${c('@Param')} stay as SQL ${c('?')}. Use ${c('>= :from and < :to')} — same overlap rule as Ch 5.`, 'xanh'),
)}`,
  },

  /* 6. Projections 1/2: record & closed interface */
  {
    t: 'Projections (1/2): select only the columns you need',
    body: `
${two(
  cot(
    java(`// Record + constructor expression + Limit
public record BookingRow(
  Long id, String labCode, LocalDateTime startAt) {}

@Query("select new …BookingRow(b.id, b.lab.code,"
     + " b.startAt) from Booking b"
     + " where b.status = :st order by b.startAt")
List<BookingRow> hang(@Param("st") String st,
                      Limit limit);`, { sm: true, hl: [5] }),
    term(`DEBUG SQL : select b1_0.id,l1_0.code,b1_0.start_at
  from bookings b1_0 join labs l1_0 …
  where b1_0.status=? order by b1_0.start_at
  fetch first ? rows only
BookingRow[id=360, labCode=IOT-01, startAt=…]`, { sm: true, hl: [1], title: '2. Record projection + Limit.of(3)' }),
  ),
  cot(
    java(`// Closed interface on a derived query
public interface BookingSummary {
    String getStudentEmail();
    String getStatus();
}

List<BookingSummary>
  findTop3ByStatusOrderByIdAsc(String status);`, { sm: true, hl: [3, 4] }),
    term(`DEBUG SQL : select b1_0.student_email,b1_0.status
  from bookings b1_0 where b1_0.status=?
  order by b1_0.id fetch first ? rows only
… APPROVED  lớp: $Proxy131`, { sm: true, hl: [1, 4], title: '3. Closed interface projection' }),
  ),
)}
${box('Why projections beat entities on read screens', `Only 2–3 columns selected — no entity tracked by persistence context, no lazy blow-up, and impossible to leak a phone number never selected (Ch 6.3). ${c('Limit.of(3)')} (Spring Data 3.2+) → ${c('fetch first ? rows only')}.`, 'xanh')}`,
  },

  /* 7. Projections 2/2: which styles really save columns */
  {
    t: 'Projections (2/2): which styles really save columns?',
    body: `
${java(`// Dynamic projection: one repo method, caller picks the return type (record, closed view, or entity)
<T> List<T> findTop3ByStatusOrderByIdAsc(String status, Class<T> type);`, { sm: true, hl: [2] })}
${bang(
  ['Style', 'Shape', 'Columns selected in SQL', 'Saves cols?'],
  [
    ['A. Derived record', c('BookingDerived(id, studentEmail, startAt)'), '3 cols: id, student_email, start_at', '<span class="xanh">✓ Yes</span>'],
    ['B. Closed interface', c('getStudentEmail() · getStatus()'), '2 cols: student_email, status', '<span class="xanh">✓ Yes</span>'],
    ['C. Open interface', c('@Value("#{target.studentEmail…}")'), 'ALL 5 cols of bookings (full entity!)', '<span class="do">✗ No!</span>'],
    ['D. Nested interface', c('getStudentEmail() · getLab().getCode()'), '1 left join labs (all labs cols)', '<span class="lam">~ Partial</span>'],
    ['E. Entity (baseline)', c('Booking'), 'ALL 5 cols of bookings', '— (tracked)'],
  ],
  { crit: true, hl: [2], co: 18 },
)}
${box('Key surprises (measured on Spring Data JPA 4.1.2)', `<b>Open projections</b> (${c('@Value')} SpEL) cannot be analysed ahead of time — Spring Data loads the <b>whole entity</b> and computes the string in Java. <b>Nested interfaces</b> ran 1 ${c('left join')} with no N+1 on 4.1.2 (older versions issued N+1 — measure on yours).`, 'do2')}`,
  },

  /* 8. Native SQL vs JPQL */
  {
    t: 'Native SQL: when you need PostgreSQL features',
    body: `
${runJava(`@Query(value = """
       select l.code, date_trunc('day', b.start_at)::date as ngay, count(*) as so
       from bookings b join labs l on l.id = b.lab_id
       where b.status = 'APPROVED' group by 1, 2 order by 3 desc limit 3""",
       nativeQuery = true)
List<Object[]> ngayDongNhat();`,
`[AI-03, 2026-12-06, 50]
[AI-03, 2026-12-09, 50]
[AI-03, 2026-12-03, 50]`, { sm: true, hl: [2, 5], title: '4. Native query: 3 busiest days' })}
${bang(
  ['Criterion', 'JPQL (@Query)', 'Native SQL (nativeQuery = true)'],
  [
    ['Targets', 'Entity classes &amp; Java fields', `PostgreSQL tables &amp; syntax (${c('date_trunc')}, ${c('::date')})`],
    ['Startup check', '<span class="xanh">Validated at boot</span> (fail fast)', '<span class="do">Sent as written</span> (typos fail at call time)'],
    ['Return type', 'Entities, records or interfaces', `${c('Object[]')} rows unless mapped manually`],
    ['Use it for', 'Most app queries (portable)', `Reports, windows, ${c('ON CONFLICT')}, FTS — in repo only`],
  ],
  { crit: true, co: 18 },
)}`,
  },

  /* 9. Paging: Page vs Slice */
  {
    t: 'Paging: Page vs Slice',
    body: `
${pageVsSliceSvg()}
${java(`Page<Booking>  findByStatus(String status, Pageable p);      // 2 queries: data + count
Slice<Booking> findSliceByStatus(String status, Pageable p); // 1 query: fetches size + 1`, { sm: true })}
${two(
  box('The COUNT(*) production outage', `Running ${c('Page')} (full count on every load) on a <b>50-million-row</b> table can take down a site. Prefer ${c('Slice')} or cache the count.`, 'do2'),
  box('Deep pages &amp; OFFSET cost', `${c('OFFSET')} still reads and discards all prior rows. For deep pages use <b>keyset pagination</b> (lesson 4.5: <b>132 ms</b> vs <b>0.045 ms</b>).`, 'lam'),
)}`,
  },

  /* 10. Trap: unstable sort on paged queries */
  {
    t: 'Trap: unstable sort on paged queries',
    body: `
${unstableSortSvg()}
${vsd(
  `<p style="font-size:19px;margin:0 0 6px">Sort only by a non-unique column:</p>` +
  java(`PageRequest.of(3, 5,
  Sort.by("startAt").descending())`, { sm: true }) +
  `<p style="font-size:18px;margin:6px 0 0">PostgreSQL may return tied rows in <b>any order</b> — users see duplicates across pages and miss bookings.</p>`,
  `<p style="font-size:19px;margin:0 0 6px">Always append a unique tie-breaker (${c('id')}):</p>` +
  java(`PageRequest.of(3, 5,
  Sort.by("startAt").descending()
      .and(Sort.by("id").descending()))`, { sm: true }) +
  `<p style="font-size:18px;margin:6px 0 0"><b>Rule:</b> every paged sort ends with a unique column.</p>`,
)}`,
  },

  /* 11. Specifications for optional filters */
  {
    t: 'Dynamic search filters: Specification (Criteria API)',
    body: `
${specFlowSvg()}
${two(
  java(`// BookingSpecs — returning null = no filter
static Specification<Booking> labCode(String s) {
  return (r, q, cb) -> s == null ? null
    : cb.equal(r.get("lab").get("code"), s);
}
static Specification<Booking> status(String st) {
  return (r, q, cb) -> st == null ? null
    : cb.equal(r.get("status"), st);
}
static Specification<Booking> emailChua(String p) {
  return (r, q, cb) -> p == null ? null
    : cb.like(cb.lower(r.get("studentEmail")),
        "%" + p.toLowerCase() + "%");
}`, { sm: true, hl: [3, 7, 11] }),
  cot(
    term(`// extends JpaSpecificationExecutor<Booking>
Specification.allOf(
  labCode("NET-02"), status(null), emailChua("AN"))
DEBUG SQL : select count(b1_0.id) from bookings b1_0
  join labs l1_0 on l1_0.id=b1_0.lab_id
  where l1_0.code=?
    and lower(b1_0.student_email) like ? escape ''
khớp: 399`, { sm: true, hl: [6, 7, 8], title: '6. Specification run' }),
    box('Why Specifications?', `5 optional search fields would need <b>2<sup>5</sup> = 32</b> derived methods. Combine with ${c('allOf')}/${c('anyOf')} (or chain from ${c('Specification.unrestricted()')}).`, 'xanh'),
  ),
)}`,
  },

  /* 12. Trap: @Modifying skips persistence context */
  {
    t: 'Trap: @Modifying skips the persistence context',
    body: `
${modifyingSvg()}
${two(
  cot(
    java(`@Modifying
@Query("update Booking b set b.status = 'CANCELLED'"
  + " where b.status = 'PENDING' and b.startAt < :t")
int huyQuaHan(@Param("t") LocalDateTime t);`, { sm: true, hl: [1] }),
    term(`trước: booking 32 = PENDING
DEBUG SQL : update bookings b1_0 set status='CANCELLED' …
đã huỷ 100 dòng; đối tượng trong bộ nhớ vẫn = PENDING
sau refresh = CANCELLED`, { sm: true, hl: [3, 4], title: '7. @Modifying run' }),
  ),
  cot(
    box('Why bulk @Modifying?', 'Updating 100 rows in <b>one SQL statement</b> beats loading 100 entities into RAM and saving each one.', 'lam'),
    box('Avoid stale entities', `Add ${c('@Modifying(clearAutomatically = true, flushAutomatically = true)')} or run in a <b>new transaction</b>.`, 'xanh'),
  ),
  'r64',
)}`,
  },

  /* 13. Hacker corner 1/2: JPQL injection */
  {
    t: 'Hacker corner (1/2): JPQL is NOT immune to injection',
    body: `
${vsd(
  java(`@GetMapping("/bookings/cua-toi")
List<BookingRow> cuaToi(@RequestParam String email){
  String jpql = "select new …BookingRow(…) "
    + "from Booking b where b.studentEmail = '"
    + email + "'";
  return em.createQuery(jpql, BookingRow.class)
           .setMaxResults(5).getResultList();
}`, { sm: true, hl: [4, 5] }),
  java(`@GetMapping("/v2/bookings/cua-toi")
List<BookingRow> cuaToiV2(@RequestParam String email){
  String jpql = "select new …BookingRow(…) "
    + "from Booking b where b.studentEmail = :email";
  return em.createQuery(jpql, BookingRow.class)
           .setParameter("email", email)
           .setMaxResults(5).getResultList();
}`, { sm: true, hl: [4, 6] }),
  '✗ Vulnerable — string concatenation',
  '✓ Safe — named parameter (:email)',
)}
${term(`$ curl -s "localhost:41880/bookings/cua-toi?email=x' or '1'='1"
[{"id":1,"labCode":"NET-02",…},{"id":2,"labCode":"AI-03",…}, … (5 rows leaked!)]
$ curl -s "…/cua-toi?email=x' or substring((select a.passwordHash from Account a …),1,4)='$2a$'"
[{"id":603,"labCode":"IOT-01",…}, … (5 rows → YES, hash starts with $2a$)]
$ curl -s "…/cua-toi?email=x' or substring((select a.passwordHash from Account a …),1,4)='$2b$'"
[]
$ curl -s "localhost:41880/v2/bookings/cua-toi?email=x' or '1'='1"
[]   ← DEBUG SQL: … where b1_0.student_email=? fetch first ? rows only`, { sm: true, hl: [2, 4, 8], title: 'Real attack vs safe /v2 endpoint (E64App)' })}`,
  },

  /* 14. Hacker corner 2/2: blind injection & sort injection */
  {
    t: 'Hacker corner (2/2): blind extraction & sort injection',
    body: `
${blindInjectionSvg()}
${two(
  box('Second door: sort param (CVE-2016-6652)', `<ul style="font-size:18px;gap:5px;margin:4px 0 0">
<li>Spring Data JPA before <b>1.9.6 / 1.10.4</b> let crafted ${c('sort')} values inject JPQL into ${c('@Query')}.</li>
<li>Now ${c('sort=passwordHash')} and ${c('sort=(select 1)')} throw <b>500</b> — validate an <b>allow-list</b> and return <b>400</b> instead.</li>
</ul>`, 'do2'),
  box('4-point defence checklist', `<ol style="font-size:18px;gap:4px;margin:4px 0 0">
<li><b>Named params</b> everywhere (${c(':email')}, derived, ${c('Specification')})</li>
<li>Never use ${c('JpaSort.unsafe')} or string-built ${c('ORDER BY')}</li>
<li>Map ${c('sort')} through an <b>allow-list</b> (${c('Map.of(...)')}) → 400</li>
<li>Code review: grep for ${c('createQuery(')} + ${c('"+"')}</li>
</ol>`, 'xanh'),
)}`,
  },

  /* 15. Real incident (TalkTalk 2015) & Prisma comparison */
  {
    t: 'Real incident (TalkTalk 2015) & Node.js (Prisma)',
    body: `
${box('Real incident — TalkTalk, October 2015', 'SQL injection on legacy pages acquired from Tiscali exposed personal data of <b>156,959 customers</b>, including <b>15,656 bank account numbers and sort codes</b>. The UK ICO issued a record <b>£400,000 fine</b> (Oct 2016) — the vulnerable pages were known and a fix had existed since 2012.', 'do2')}
${two(
  cot(
    js(`const email = "x' or '1'='1";
// UNSAFE: string interpolation
const sai = await prisma.$queryRawUnsafe(
  \`select id from bookings
   where student_email = '\${email}' limit 3\`);
// SAFE: tagged template sends a parameter
const dung = await prisma.$queryRaw\`
  select id from bookings
  where student_email = \${email} limit 3\`;`, { sm: true, hl: [3, 7] }),
    term(`email = "x' or '1'='1"
$queryRawUnsafe (nối chuỗi): [ { id: 1n }, { id: 2n }, { id: 3n } ]
$queryRaw (tagged template): []`, { sm: true, hl: [2, 3], title: 'Prisma 7.10.1 · Node 22' }),
  ),
  cot(
    box('Same rule in every ecosystem', `<p style="margin:4px 0 0">Whether Java/JPA or Node.js/Prisma, the <b>safe parameterised API is the default</b> — and the dangerous one has ${c('Unsafe')} (or string ${c('+')} / ${c('${...}')}) right in front of you.</p><p style="margin:8px 0 0">Parameters protect you; string concatenation never does.</p>`, 'lam'),
    box('Safe defaults', `<b>JPA:</b> ${c(':param')} &amp; ${c('Specification')}<br><b>Prisma:</b> ${c('$queryRaw`…`')} (tagged)`, 'xanh'),
  ),
  'r64',
)}`,
  },

  /* 16. In real life, at work & interviews */
  {
    t: 'At work & in technical interviews',
    body: `
${icards([
  [icoSearch(), 'Admin "advanced search"', 'Where concatenated JPQL hides most often — "only staff use it", until a staff account is phished.'],
  [icoList(), 'Default list-screen shape', 'In code reviews, every list query is expected to have <b>projection + paging + stable sort</b>.'],
  [icoGauge(), 'Counting huge tables', `${c('Page')} counting 50M rows on every load is a real outage — switch to ${c('Slice')} or cache the total.`],
], 3, { fs: 18 })}
${bang(
  ['Interview question', 'Crisp, senior-level answer'],
  [
    ['JPQL vs Native SQL?', 'JPQL targets entities, validated at boot &amp; portable; native SQL for DB-specific work.'],
    ['Return only some columns?', `Record or closed interface projection — no entity, no dirty checking (skip open ${c('@Value')}).`],
    ['Page vs Slice?', `${c('Page')} runs an extra ${c('COUNT')} for totals; ${c('Slice')} fetches ${c('size + 1')} for ${c('hasNext')}.`],
    ['Is JPA safe from injection?', `Only with parameters! Concatenated JPQL allows subqueries; ${c('sort')} needs an allow-list.`],
    ['Dynamic optional filters?', `${c('Specification')} (Criteria API) or Querydsl — parameterised, ${c('null')} = no filter.`],
  ],
  { crit: true, co: 17 },
)}`,
  },

  /* 17. Practice brief */
  {
    t: 'Practice (25 min): build a safe dynamic search endpoint',
    to: true,
    body: `
${steps([
  `Add ${c('GET /bookings/search?lab=&status=&from=&to=&page=&size=')} — all filters optional, built with <b>Specifications</b>, returning paged ${c('BookingRow')}.`,
  `Allow ${c('sort')} only in ${c('startAt')}, ${c('labCode')}; anything else → <b>400</b> (never 500). Append ${c('id')} as tie-breaker.`,
  `<b>Done when:</b> repeat calls return identical IDs, ${c('sort=passwordHash')} → <b>400</b>, and <span style="white-space:nowrap">${c("lab=x' or '1'='1")}</span> returns an empty page.`,
])}
${box('Two real gotchas you will hit', `1) With ${c('open-in-view=false')}, ${c('b.getLab().getCode()')} outside a transaction throws ${c('LazyInitializationException')} — add ${c('@Transactional(readOnly = true)')}.<br>2) Returning ${c('Page')} directly warns in Spring Data 4 — wrap it in ${c('new PagedModel<>(…)')}.`, 'lam')}`,
  },

  /* 18. Practice solution */
  {
    t: 'Practice solution: Specifications + PagedModel',
    body: `
${java(`private static final Map<String, String> SORT = Map.of("startAt", "startAt", "labCode", "lab.code");
@GetMapping("/bookings/search") @Transactional(readOnly = true) // keeps session open for getLab()
PagedModel<BookingRow> search(String lab, String status, LocalDateTime from, LocalDateTime to,
    @RequestParam(defaultValue = "startAt") String sort, int page, int size) {
  String field = SORT.get(sort);
  if (field == null) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "invalid sort");
  var spec = Specification.allOf(labCode(lab), status(status), tuNgay(from), denNgay(to));
  var p = PageRequest.of(page, Math.min(size, 100), Sort.by(field).and(Sort.by("id")));
  return new PagedModel<>(repo.findAll(spec, p).map(
      b -> new BookingRow(b.getId(), b.getLab().getCode(), b.getStartAt())));
}`, { sm: true, hl: [1, 2, 6, 8] })}
${term(`$ (called twice) /bookings/search?lab=NET-02&status=APPROVED&page=3&size=4
[2161, 2341, 2521, 2701] {'size': 4, 'number': 3, 'totalElements': 500, 'totalPages': 125}
sort=passwordHash ⇒ 400    |    tấn công ⇒ 0 dòng`, { sm: true, hl: [2, 3], title: 'Verified output (E64App) — both calls identical' })}
${box('Next improvement (Chapter 7)', `Touching ${c('b.getLab()')} per row can still cause N+1 queries (here ≤ 3 extra SELECTs for 3 labs) — Chapter 7 fixes it with a <b>fetch join</b>.`, 'xanh')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why does an <b>open interface projection</b> (${c('@Value')} SpEL) fail to save columns vs a <b>closed interface</b> or <b>record</b>?</li>
<li>Two requests for page 3 sorted by ${c('startAt desc')} returned different IDs. Why, and how do you fix it?</li>
<li>Why is <i>"we use JPA, so SQL injection is impossible"</i> false — and what two doors do attackers try?</li>
</ol>
${box('Answers', `1) Spring Data cannot analyse SpEL ahead of time, so it selects the <b>whole entity</b> and evaluates in Java. 2) Tied ${c('startAt')} rows have arbitrary order in PostgreSQL — append a unique tie-breaker (${c('id')}). 3) Concatenated JPQL allows subqueries across entities (blind extraction), and unvalidated ${c('sort')} is a second door (${c('CVE-2016-6652')}); use named params + an allow-list.`, 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li>${c('@Query')} <b>JPQL</b> joins relationships with named params; <b>native SQL</b> for PG features</li>
<li><b>Record</b> &amp; <b>closed interface</b> projections select 2–3 cols (skip open ${c('@Value')})</li>
<li>${c('Page')} = data + ${c('COUNT')}; ${c('Slice')} = data + 1 row; always end sort with ${c('id')}</li>
<li><b>Specifications</b> compose optional filters; ${c('@Modifying')} skips persistence context</li>
<li>Never concatenate JPQL or trust ${c('sort')} — params + allow-list (TalkTalk 2015)</li>
</ul>
${box('Go deeper &amp; next', 'Docs: Spring Data JPA <b>@Query</b> &amp; <b>Projections</b> · ICO TalkTalk report (2016). Coming in <b>Chapter 7</b>: solving N+1 with <b>fetch join</b>.', 'lam')}`,
  },
]);
