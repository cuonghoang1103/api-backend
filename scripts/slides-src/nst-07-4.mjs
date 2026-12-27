/**
 * nst-07-4 — NestJS · Chapter 7 · Lesson 7.4 "Ownership and policies: stopping IDOR, and CASL for fine-grained rules" (slide EN).
 * Source: ngu-canh/bai-web.html (Chapter 7 · Lesson 7.4). All code and terminal outputs come directly from the lesson.
 */
import { lamDeck, ts, term, runTs, bang, two, box, steps, cards, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-07-4',
  code: 'NEST 7.4',
  title: 'Ownership & policies: stopping IDOR with CASL',
  sub: 'IDOR/BOLA · per-record ownership · 404 vs 403 · CASL abilities',
};

/* SVG 1: Coat check analogy — saying a number aloud vs matching the ticket in hand. */
const coatCheckSvg = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs>
    <marker id="ccR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ccG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Bad counter -->
  <rect x="10" y="8" width="530" height="284" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Bad counter (IDOR)</text>
  <line x1="55" y1="68" x2="495" y2="68" stroke="#8a8a8a" stroke-width="4" stroke-linecap="round"/>
  <rect x="75" y="76" width="115" height="66" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="132" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">Coat #101</text>
  <text x="132" y="130" text-anchor="middle" font-size="16" fill="#666">An’s coat</text>
  <rect x="218" y="76" width="115" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="275" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Coat #102</text>
  <text x="275" y="130" text-anchor="middle" font-size="16" fill="#666">your ticket</text>
  <rect x="361" y="76" width="115" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="418" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Coat #103</text>
  <text x="418" y="130" text-anchor="middle" font-size="16" fill="#666">nicer coat</text>
  <rect x="38" y="172" width="206" height="54" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="141" y="205" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Says: “103 please”</text>
  <line x1="248" y1="199" x2="294" y2="199" stroke="#c0392b" stroke-width="3" marker-end="url(#ccR)"/>
  <rect x="300" y="172" width="212" height="54" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="406" y="205" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Hands over #103!</text>
  <text x="275" y="268" text-anchor="middle" font-size="17" fill="#a52a1d">Trusts the number spoken aloud — never checks the ticket</text>
  <!-- Right: Good counter -->
  <rect x="570" y="8" width="530" height="284" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Good counter (Ownership check)</text>
  <line x1="615" y1="68" x2="1055" y2="68" stroke="#8a8a8a" stroke-width="4" stroke-linecap="round"/>
  <rect x="635" y="76" width="115" height="66" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="692" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">Coat #101</text>
  <text x="692" y="130" text-anchor="middle" font-size="16" fill="#666">An’s coat</text>
  <rect x="778" y="76" width="115" height="66" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="835" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Coat #102</text>
  <text x="835" y="130" text-anchor="middle" font-size="16" fill="#666">your ticket</text>
  <rect x="921" y="76" width="115" height="66" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="978" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Coat #103</text>
  <text x="978" y="130" text-anchor="middle" font-size="16" fill="#666">nicer coat</text>
  <rect x="592" y="172" width="218" height="54" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="701" y="205" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Ticket in hand: #102</text>
  <line x1="814" y1="199" x2="854" y2="199" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ccG)"/>
  <rect x="860" y="172" width="218" height="54" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="969" y="205" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">102 ≠ 103 → Refused</text>
  <text x="835" y="268" text-anchor="middle" font-size="17" fill="#1f6b40">Matches the ticket in your hand against the coat requested</text>
</svg>`;

/* SVG 2: Guard sees route & role only; Service loads the record and sees ownerId. */
const guardVsServiceSvg = () => `<svg viewBox="0 0 1110 230" width="1110" height="230" font-family="Arial">
  <defs>
    <marker id="gsA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="20" width="236" height="142" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">HTTP Request</text>
  <text x="126" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">DELETE /bookings/102</text>
  <text x="126" y="128" text-anchor="middle" font-size="16" fill="#555">JWT: An (id=3, student)</text>

  <line x1="246" y1="91" x2="280" y2="91" stroke="#b85a2b" stroke-width="3" marker-end="url(#gsA)"/>

  <rect x="284" y="20" width="244" height="142" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="406" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Auth &amp; Roles Guard</text>
  <text x="406" y="92" text-anchor="middle" font-size="16" fill="#555">Sees route + user.role</text>
  <text x="406" y="128" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ student allowed</text>
  <text x="406" y="198" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Sees route only — no row!</text>

  <line x1="530" y1="91" x2="564" y2="91" stroke="#b85a2b" stroke-width="3" marker-end="url(#gsA)"/>

  <rect x="568" y="20" width="294" height="142" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="715" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Service / Policy</text>
  <text x="715" y="92" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">load #102 → ownerId: 4</text>
  <text x="715" y="128" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">ownerId 4 !== 3 → DENY</text>
  <text x="715" y="198" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Loads row → sees owner</text>

  <line x1="864" y1="91" x2="898" y2="91" stroke="#b85a2b" stroke-width="3" marker-end="url(#gsA)"/>

  <rect x="902" y="20" width="200" height="142" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="1002" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Blocked</text>
  <text x="1002" y="98" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">404 / 403</text>
  <text x="1002" y="132" text-anchor="middle" font-size="16" fill="#555">record untouched</text>
</svg>`;

/* SVG 3: Four people in the lab setup. */
const setupMapSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <rect x="7" y="8" width="256" height="116" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="135" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">An (#3)</text>
  <text x="135" y="72" text-anchor="middle" font-size="17" fill="#555">role: student</text>
  <text x="135" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">owns #101 (PENDING)</text>

  <rect x="287" y="8" width="256" height="116" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="415" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Bình (#4)</text>
  <text x="415" y="72" text-anchor="middle" font-size="17" fill="#555">role: student</text>
  <text x="415" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">#102 (PEND) &amp; #103 (APPR)</text>

  <rect x="567" y="8" width="256" height="116" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="695" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Lecturer (#20)</text>
  <text x="695" y="72" text-anchor="middle" font-size="17" fill="#555">role: lecturer</text>
  <text x="695" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">manages Room 1 only</text>

  <rect x="847" y="8" width="256" height="116" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="975" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Admin (#1)</text>
  <text x="975" y="72" text-anchor="middle" font-size="17" fill="#555">role: admin</text>
  <text x="975" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">can manage all</text>

  <rect x="7" y="144" width="1096" height="48" rx="10" fill="#fffaf5" stroke="#b85a2b" stroke-width="2"/>
  <text x="555" y="175" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">Same 9 requests sent to 3 implementations:   CACH=ngay-tho   ·   CACH=where   ·   CACH=casl</text>
</svg>`;

/* SVG 4: 404 vs 403 decision tree. */
const decision404vs403Svg = () => `<svg viewBox="0 0 1110 276" width="1110" height="276" font-family="Arial">
  <defs>
    <marker id="dG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="dR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="14" y="92" width="236" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="132" y="130" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">ability.can(act, b)?</text>
  <text x="132" y="158" text-anchor="middle" font-size="16" fill="#555">requested action</text>

  <path d="M250,115 L376,56" stroke="#2f7d4f" stroke-width="3" marker-end="url(#dG)"/>
  <text x="302" y="68" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">YES</text>
  <rect x="384" y="12" width="276" height="84" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="522" y="48" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">200 OK — Proceed</text>
  <text x="522" y="76" text-anchor="middle" font-size="16" fill="#555">perform the requested action</text>

  <path d="M250,160 L376,192" stroke="#c0392b" stroke-width="3" marker-end="url(#dR)"/>
  <text x="304" y="202" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">NO</text>
  <rect x="384" y="148" width="276" height="92" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="522" y="185" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">act !== 'read' &amp;&amp;</text>
  <text x="522" y="215" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">ability.can('read', b)?</text>

  <path d="M660,174 L772,112" stroke="#2f7d4f" stroke-width="3" marker-end="url(#dG)"/>
  <text x="712" y="124" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">YES</text>
  <rect x="780" y="62" width="316" height="88" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="938" y="98" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">403 Forbidden + reason</text>
  <text x="938" y="128" text-anchor="middle" font-size="16" fill="#555">e.g. “Lịch đã huỷ rồi” (because)</text>

  <path d="M660,214 L772,226" stroke="#c0392b" stroke-width="3" marker-end="url(#dR)"/>
  <text x="714" y="246" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">NO</text>
  <rect x="780" y="178" width="316" height="88" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="938" y="214" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">404 Not Found</text>
  <text x="938" y="244" text-anchor="middle" font-size="16" fill="#555">hide that the record exists</text>
</svg>`;

/* SVG 5: In-memory filter vs DB query pushdown for list endpoints. */
const listPushdownSvg = () => `<svg viewBox="0 0 1110 228" width="1110" height="228" font-family="Arial">
  <defs>
    <marker id="lpR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="lpG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Row 1: In-memory -->
  <rect x="6" y="12" width="178" height="86" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="95" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">In-memory</text>
  <text x="95" y="76" text-anchor="middle" font-size="16" fill="#555">fine for 3 rows</text>
  <line x1="186" y1="55" x2="212" y2="55" stroke="#c0392b" stroke-width="3" marker-end="url(#lpR)"/>
  <rect x="218" y="12" width="230" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="333" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">SELECT * (100k rows)</text>
  <text x="333" y="76" text-anchor="middle" font-size="16" fill="#555">loads whole table</text>
  <line x1="450" y1="55" x2="476" y2="55" stroke="#c0392b" stroke-width="3" marker-end="url(#lpR)"/>
  <rect x="482" y="12" width="340" height="86" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="652" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">ds.filter(b =&gt; a.can(...))</text>
  <text x="652" y="76" text-anchor="middle" font-size="16" fill="#555">discards 99.9% in Node</text>
  <line x1="824" y1="55" x2="850" y2="55" stroke="#c0392b" stroke-width="3" marker-end="url(#lpR)"/>
  <rect x="856" y="12" width="248" height="86" rx="10" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="980" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Slow &amp; heavy RAM</text>
  <text x="980" y="76" text-anchor="middle" font-size="16" fill="#555">breaks pagination too</text>

  <!-- Row 2: DB pushdown -->
  <rect x="6" y="126" width="178" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="95" y="162" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">DB pushdown</text>
  <text x="95" y="190" text-anchor="middle" font-size="16" fill="#555">for real tables</text>
  <line x1="186" y1="169" x2="212" y2="169" stroke="#2f7d4f" stroke-width="3" marker-end="url(#lpG)"/>
  <rect x="218" y="126" width="230" height="86" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="333" y="162" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">JWT → user.id</text>
  <text x="333" y="190" text-anchor="middle" font-size="16" fill="#555">never ?studentId=</text>
  <line x1="450" y1="169" x2="476" y2="169" stroke="#2f7d4f" stroke-width="3" marker-end="url(#lpG)"/>
  <rect x="482" y="126" width="340" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="652" y="162" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">where: { userId } / @casl/prisma</text>
  <text x="652" y="190" text-anchor="middle" font-size="16" fill="#555">rule pushed into SQL WHERE</text>
  <line x1="824" y1="169" x2="850" y2="169" stroke="#2f7d4f" stroke-width="3" marker-end="url(#lpG)"/>
  <rect x="856" y="126" width="248" height="86" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="980" y="162" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Fast &amp; safe</text>
  <text x="980" y="190" text-anchor="middle" font-size="16" fill="#555">DB returns allowed rows</text>
</svg>`;

/* SVG 6: Real incident — First American Financial (2019). */
const incidentSvg = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="inR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- URL tamper -->
  <rect x="18" y="12" width="444" height="86" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="240" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Link sent for your own home purchase</text>
  <text x="240" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">.../doc?id=10042</text>

  <line x1="466" y1="55" x2="636" y2="55" stroke="#c0392b" stroke-width="3.5" marker-end="url(#inR)"/>
  <text x="551" y="42" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">change 1 digit</text>
  <text x="551" y="78" text-anchor="middle" font-size="16" fill="#666">no login check</text>

  <rect x="646" y="12" width="446" height="86" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="869" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Another buyer’s private documents</text>
  <text x="869" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">.../doc?id=10043</text>

  <!-- Timeline -->
  <line x1="80" y1="166" x2="1030" y2="166" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>
  <circle cx="145" cy="166" r="12" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="145" y="142" text-anchor="middle" font-size="20" font-weight="800" fill="#336791">2003</text>
  <text x="145" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Oldest records</text>
  <text x="145" y="228" text-anchor="middle" font-size="16" fill="#555">16 years of files</text>

  <circle cx="418" cy="166" r="12" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <text x="418" y="142" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Jan 2019</text>
  <text x="418" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Found internally</text>
  <text x="418" y="228" text-anchor="middle" font-size="16" fill="#555">unfixed for months</text>

  <circle cx="692" cy="166" r="12" fill="#c0392b" stroke="#fff" stroke-width="3"/>
  <text x="692" y="142" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">24 May 2019</text>
  <text x="692" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">KrebsOnSecurity</text>
  <text x="692" y="228" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">~885M records exposed</text>

  <circle cx="965" cy="166" r="12" fill="#b85a2b" stroke="#fff" stroke-width="3"/>
  <text x="965" y="142" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Jun 2021</text>
  <text x="965" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">SEC $487,616 fine</text>
  <text x="965" y="228" text-anchor="middle" font-size="16" fill="#555">+ NY $1M settlement</text>
</svg>`;

/* Crisp 1-color thin-stroke icons for icards. */
const icoFilter = iconSvg('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>', '#336791', 36);
const icoBan = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/>', '#c0392b', 36);
const icoLink = iconSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', '#2f7d4f', 36);
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#336791', 38);
const icoDoor = iconSvg('<path d="M13 4h3a2 2 0 0 1 2 2v14"/><path d="M2 20h3"/><path d="M13 20h9"/><path d="M10 12v.01"/><path d="M13 4.562v16.157a1 1 0 0 1-1.242.97L5 20V5.562a2 2 0 0 1 1.515-1.94l4-1A2 2 0 0 1 13 4.561z"/>', '#e08a1e', 38);
const icoEyeOff = iconSvg('<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>', '#c0392b', 38);
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>', '#2f7d4f', 38);

export const slides = lamDeck({ chuong: 'Chapter 7 — Authentication and…', bai: '7.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Ownership &amp; policies:<br>stopping IDOR with CASL',
    sub: 'Why roles are not enough — per-record checks,<br>404 vs 403, and declarative rules in one place.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
${steps([
  `Why <b>IDOR / BOLA</b> (OWASP API1:2023) slips right past role-based Guards`,
  `Three implementations tested on the same 9 requests: <b>naive</b>, hand-written ${c('where')}, and <b>CASL</b>`,
  `When to return <b>404 Not Found</b> vs <b>403 Forbidden</b> with a human-readable reason`,
  `How to write declarative rules in <b>one place</b> with ${c('@casl/ability')} and test them in 9 ms`,
  `Production traps to avoid: trusting ${c('?studentId=')}, in-memory list filters, and relying on UUIDs`,
])}
${box('Coming from Lesson 7.3 (RBAC)', `Roles let a student call ${c('DELETE /bookings/:id')}. They say nothing about <b>which</b> booking — today we close that gap.`, 'lam')}`,
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday analogy: the coat check',
    body: `
${coatCheckSvg()}
${two(
  box('Your API’s :id', `The number in ${c('DELETE /bookings/103')} is the <b>number you say aloud</b> — any caller can change a digit.`, 'do2'),
  box('Your API’s JWT', `The verified token is the <b>ticket in your hand</b> — only comparing it with the record proves ownership.`, 'xanh'),
)}`,
  },

  /* 4. Roles vs ownership + IDOR/BOLA */
  {
    t: 'Roles cannot answer: is this record yours?',
    body: `
<p style="margin:0;font-size:22px"><b>IDOR</b> (Insecure Direct Object Reference) — called <b>BOLA</b> (Broken Object Level Authorization) by OWASP — is <b>#1</b> in the <b>OWASP API Security Top 10 (2023)</b>.</p>
${guardVsServiceSvg()}
${two(
  box('Guard = route + role', `Runs before the handler and only sees the request. Good for “may a student call ${c('DELETE /bookings/:id')}?”`, 'lam'),
  box('Service / Policy = the record', `Only code that has loaded the record (or filtered the query) can see ${c('ownerId')} and enforce ownership.`, 'xanh'),
)}`,
  },

  /* 5. Setup: 3 bookings, 4 people */
  {
    t: 'The setup: three bookings, four people',
    body: `
${bang(
  ['id', 'ownerId', 'roomId', 'status', 'phone (the data that leaks)'],
  [
    ['101', '3 (An)', '1 (mgr #20)', 'PENDING', '0912 000 003'],
    ['102', '4 (Bình)', '1 (mgr #20)', 'PENDING', '0912 000 004'],
    ['103', '4 (Bình)', '2 (mgr #21)', 'APPROVED', '0912 000 004'],
  ],
  { cap: 'BookingsService.ds — 3 in-memory bookings', co: 18, crit: true, hl: [1, 2] },
)}
${setupMapSvg()}
${box('Why include a phone number?', `Every unauthorized ${c('200')} immediately leaks another student’s personal phone number.`, 'do2')}`,
  },

  /* 6. BookingsService code (1/2) */
  {
    t: 'BookingsService (1/2): get, cancel, approve',
    body: `
${ts(`// CACH=ngay-tho: no check | CACH=where: inline if | CACH=casl: this.kiem(...)
get(u: User, id: number) {
  const b = this.find(id);
  if (CACH === 'where' && u.role === 'student' && b.ownerId !== u.id) throw new NotFoundException();
  if (CACH === 'casl') this.kiem(u, 'read', b);
  return b;
}
cancel(u: User, id: number) {
  const b = this.find(id);
  if (CACH === 'where' && b.ownerId !== u.id) throw new NotFoundException();
  if (CACH === 'casl') this.kiem(u, 'cancel', b);
  b.status = 'CANCELLED'; return b;
}
// approve(u, id): where checks lecturer && ROOMS.some(r => r.id === b.roomId && r.managerId === u.id)`, { sm: true, hl: [4, 10] })}
${two(
  box('Spot the drift in cancel()', `${c('b.ownerId !== u.id')} stops An from cancelling #102 — but forgets <b>admins</b> and forgets <b>APPROVED</b> bookings.`, 'do2'),
  box('Not bad luck — normal drift', `When ownership checks are scattered across every method, small omissions creep in every time rules grow.`, 'lam'),
)}`,
  },

  /* 7. BookingsService code (2/2) */
  {
    t: 'BookingsService (2/2): list() and kiem()',
    body: `
${ts(`list(u: User, studentId?: number) {
  if (CACH === 'ngay-tho') return this.ds.filter((b) => !studentId || b.ownerId === studentId);
  if (CACH === 'where') return this.ds.filter((b) => u.role !== 'student' || b.ownerId === u.id);
  const a = abilityFor(u);
  return this.ds.filter((b) => a.can('read', subject('Booking', b)));
}`, { sm: true, hl: [2, 5] })}
${ts(`private kiem(u: User, act: 'read' | 'cancel' | 'approve', b: Booking) {
  const a = abilityFor(u);
  if (a.can(act, subject('Booking', b))) return;
  if (act !== 'read' && a.can('read', subject('Booking', b))) {
    const ly = a.relevantRuleFor(act, subject('Booking', b))?.reason;
    throw new ForbiddenException(ly ?? \`Không được \${act} lịch này\`);
  }
  throw new NotFoundException();
}`, { sm: true, hl: [4, 6, 8] })}
${two(
  box('list() trap', `${c('ngay-tho')} trusts ${c('?studentId=4')}; ${c('casl')} returns only rows passing ${c("a.can('read', …)")}.`, 'lam'),
  box('kiem() helper', `Can read but cannot act → <b>403 with reason</b>. Cannot even read → <b>404 Not Found</b>.`, 'xanh'),
)}`,
  },

  /* 8. Run 1: ngay-tho */
  {
    t: 'Run 1 (ngay-tho): authenticated, NOT authorized',
    body: `
${term(`$ CACH=ngay-tho node dist/b74/so-huu.js
tk-an    GET /bookings/102           → 200 #102 chủ 4 PENDING 0912 000 004
tk-an    GET /bookings?studentId=4   → 200 [#102 chủ 4 PENDING 0912 000 004 | #103 chủ 4 APPROVED 0912 000 004]
tk-an    DELETE /bookings/102        → 200 #102 chủ 4 CANCELLED 0912 000 004
tk-an    DELETE /bookings/101        → 200 #101 chủ 3 CANCELLED 0912 000 003
tk-an    DELETE /bookings/101        → 200 #101 chủ 3 CANCELLED 0912 000 003
tk-binh  DELETE /bookings/103        → 200 #103 chủ 4 CANCELLED 0912 000 004
tk-gv20  PATCH /bookings/103/approve → 200 #103 chủ 4 APPROVED 0912 000 004
tk-an    PATCH /bookings/101/approve → 200 #101 chủ 3 APPROVED 0912 000 003
tk-admin DELETE /bookings/103        → 200 #103 chủ 4 CANCELLED 0912 000 004`, { sm: true, hl: [2, 3, 4, 8, 9] })}
${cards([
  ['1. Data leak', `An reads Bình’s #102 and phone (${c('0912 000 004')}), and lists all of Bình’s bookings via ${c('?studentId=4')}.`],
  ['2. Destructive IDOR', `An cancels Bình’s #102, cancels #101 twice, and Bình cancels already-approved #103.`],
  ['3. Broken rules', `An approves her own #101; Lecturer #20 approves #103 in Room 2 (not their room).`],
], 3)}
<p style="font-size:21px;margin:0"><b>9/9 returned 200</b> — every request was authenticated; <span class="do">none was authorized</span>.</p>`,
  },

  /* 9. Run 2: where */
  {
    t: 'Run 2 (CACH=where): IDOR stopped, but rules drift',
    body: `
${term(`$ CACH=where node dist/b74/so-huu.js
tk-an    GET /bookings/102           → 404 Not Found
tk-an    GET /bookings?studentId=4   → 200 [#101 chủ 3 PENDING 0912 000 003]
tk-an    DELETE /bookings/102        → 404 Not Found
tk-an    DELETE /bookings/101        → 200 #101 chủ 3 CANCELLED 0912 000 003
tk-an    DELETE /bookings/101        → 200 #101 chủ 3 CANCELLED 0912 000 003
tk-binh  DELETE /bookings/103        → 200 #103 chủ 4 CANCELLED 0912 000 004
tk-gv20  PATCH /bookings/103/approve → 404 Not Found
tk-an    PATCH /bookings/101/approve → 404 Not Found
tk-admin DELETE /bookings/103        → 404 Not Found`, { sm: true, hl: [7, 10] })}
${vsd(
  `<ul style="font-size:19px;gap:5px">
<li><b>Bình cancelled APPROVED #103</b> (should be refused)</li>
<li><b>Admin got 404 on #103</b> — ${c('cancel()')} forgot admins</li>
<li>An cancelled #101 twice — no state check</li>
</ul>`,
  `<ul style="font-size:19px;gap:5px">
<li><b>IDOR is gone</b>: Bình’s #102 returns <b>404</b> for An</li>
<li>List ignores client ${c('?studentId=4')}</li>
<li>Lecturer #20 blocked from Room 2 (#103)</li>
</ul>`,
  '✗ What slipped through',
  '✓ What hand-written where fixed',
)}`,
  },

  /* 10. Run 3: casl + 3-way comparison */
  {
    t: 'Run 3 (CACH=casl): all 9/9 right, with reasons',
    body: `
${term(`$ CACH=casl node dist/b74/so-huu.js
tk-an    GET /bookings/102           → 404 Not Found
tk-an    GET /bookings?studentId=4   → 200 [#101 chủ 3 PENDING 0912 000 003]
tk-an    DELETE /bookings/102        → 404 Not Found
tk-an    DELETE /bookings/101        → 200 #101 chủ 3 CANCELLED 0912 000 003
tk-an    DELETE /bookings/101        → 403 Lịch đã huỷ rồi
tk-binh  DELETE /bookings/103        → 403 Không được cancel lịch này
tk-gv20  PATCH /bookings/103/approve → 404 Not Found
tk-an    PATCH /bookings/101/approve → 403 Không được approve lịch này
tk-admin DELETE /bookings/103        → 200 #103 chủ 4 CANCELLED 0912 000 004`, { sm: true, hl: [6, 7, 9, 10] })}
${bang(
  ['Approach', 'IDOR stopped?', 'Edge rules &amp; admin', 'Refusal feedback'],
  [
    ['Naive (ngay-tho)', '<span class="do">✗ 9/9 leaked / succeeded</span>', '<span class="do">✗ None</span>', 'None (returns 200)'],
    ['Hand-written where', '<span class="xanh">✓ Blocked (#102 → 404)</span>', '<span class="do">✗ 2 bugs (approved, admin)</span>', 'Only 404'],
    ['CASL policy', '<span class="xanh">✓ Blocked (#102 → 404)</span>', '<span class="xanh">✓ All 9/9 exact</span>', '<span class="xanh">404 hidden · 403 + reason</span>'],
  ],
  { crit: true, co: 18, hl: [2] },
)}`,
  },

  /* 11. 404 vs 403 decision tree */
  {
    t: '404 Not Found or 403 Forbidden?',
    body: `
${decision404vs403Svg()}
${two(
  box('Cannot even SEE the record → 404', `Returning 403 confirms “booking 102 exists”. With sequential ids, anyone can enumerate and count your records.`, 'do2'),
  box('CAN see it, cannot act → 403 + reason', `An already knows #101 is hers. Answering <b>403 Lịch đã huỷ rồi</b> explains why the action was refused.`, 'xanh'),
)}`,
  },

  /* 12. CASL rules in one place */
  {
    t: 'All rules in one place: CASL abilityFor()',
    body: `
${ts(`export function abilityFor(u: User): Ability {
  const { can, cannot, build } = new AbilityBuilder<Ability>(createMongoAbility);
  if (u.role === 'admin') can('manage', 'all');
  if (u.role === 'student') {
    can('read', 'Booking', { ownerId: u.id });
    can('cancel', 'Booking', { ownerId: u.id, status: 'PENDING' });
  } else if (u.role === 'lecturer') {
    const phong = ROOMS.filter((r) => r.managerId === u.id).map((r) => r.id);
    can('read', 'Booking', { roomId: { $in: phong } });
    can('approve', 'Booking', { roomId: { $in: phong }, status: 'PENDING' });
  }
  cannot('cancel', 'Booking', { status: 'CANCELLED' }).because('Lịch đã huỷ rồi');
  return build();
}`, { sm: true, hl: [3, 6, 9, 12] })}
${icards([
  [icoFilter, 'can() &amp; subject()', `MongoDB conditions (${c('$in')}). ${c("subject('Booking', b)")} tags plain objects.`],
  [icoBan, 'cannot().because()', `Overrides earlier ${c('can')} rules; ${c('relevantRuleFor()')} extracts the 403 reason.`],
  [icoLink, 'External data', `Lecturer rules need managed rooms — load them into ability (or join ${c('managerId')}).`],
], 3, { fs: 17 })}`,
  },

  /* 13. Scaling lists & never trusting client IDs */
  {
    t: 'Scaling lists to a real DB &amp; client-input traps',
    body: `
${listPushdownSvg()}
${vsd(
  `<p style="font-size:19px;margin:0">Trusting ${c('?studentId=4')} or ${c('body.ownerId')} from the client lets any user impersonate another — that is how An dumped Bình’s list.</p>`,
  `<p style="font-size:19px;margin:0">Always take the owner from the <b>verified JWT</b>. Push filters into the query via ${c('where: { userId }')} (e.g. ${c('/bookings/mine')}) or ${c('@casl/prisma')}.</p>`,
  '✗ Never trust client owner IDs',
  '✓ Derive owner from JWT + push to DB',
)}`,
  },

  /* 14. Two classic traps: UUIDs & Guards */
  {
    t: 'Two traps: “just use UUIDs” &amp; ownership in Guards',
    body: `
${vsd(
  `<p style="font-size:19px;margin:0">Switching ${c('102')} to a random UUID makes guessing harder, <b>not impossible</b>. IDs still leak through URLs, logs, e-mails, and other endpoints.</p>`,
  `<p style="font-size:19px;margin:0">UUIDs are a <b>speed bump, not an authorization check</b>. Enforce ownership/CASL on every lookup regardless of what the ID looks like.</p>`,
  '✗ Myth: “UUIDs hide records”',
  '✓ Reality: check ownership anyway',
)}
${bang(
  ['Layer / tactic', 'What it actually sees', 'Stops IDOR?', 'Best job'],
  [
    ['Roles Guard', 'Route metadata + JWT role', '<span class="do">✗ No (no record loaded)</span>', 'Coarse endpoint access'],
    ['Guard + DB lookup', 'Loads row before handler', '<span style="color:#b85a2b;font-weight:700">⚠ Works, queries DB 2×</span>', 'Avoid — check in Service'],
    ['UUID / opaque ID', 'Randomness of the identifier', '<span class="do">✗ No (leaks in logs/URLs)</span>', 'Slow down enumeration'],
    ['Service + where / CASL', 'Loaded record + caller JWT', '<span class="xanh">✓ Yes (per-object rule)</span>', 'Ownership &amp; fine-grained policy'],
  ],
  { crit: true, co: 19, hl: [3] },
)}
${box('Rule of thumb — where each check belongs', `Keep <b>Guards</b> for coarse roles (${c("@Roles('student')")}), treat <b>UUIDs</b> as a speed bump only, and enforce per-record ownership &amp; business rules in the <b>Service / CASL policy</b>.`, 'lam')}`,
  },

  /* 15. Real incident: First American Financial, 2019 */
  {
    t: 'Real incident: First American Financial (2019)',
    body: `
${incidentSvg()}
${two(
  box('What leaked (~885 million records)', `Bank account numbers, mortgage &amp; tax records, Social Security numbers, and driver’s licence images back to 2003 — reachable with <b>no login</b>.`, 'do2'),
  box('Same bug as our “naive” column', `The server checked nothing between the sequential number in the URL and the person asking. Cost: <b>$487,616</b> SEC fine + <b>$1M</b> NY settlement.`, 'lam'),
)}`,
  },

  /* 16. Exercise & pure table-driven policy test */
  {
    t: 'Exercise (15 min): table-driven policy tests',
    body: `
<p style="font-size:20px;margin:0">Pure unit test for ${c('abilityFor')} (no HTTP, no DB) — <b>15 cases in 9 ms</b>; edits turn the exact changed cell red.</p>
${runTs(
`const an: User = { id: 3, role: 'student' }, gv20: User = { id: 20, role: 'lecturer' };
const admin: User = { id: 1, role: 'admin' };
const lich = (o: Partial<Booking>): Booking =>
  ({ id: 1, ownerId: 3, roomId: 1, status: 'PENDING', phone: '-', ...o });
const BANG: [User, 'read' | 'cancel' | 'approve', Partial<Booking>, boolean][] = [
  [an, 'read', { ownerId: 4 }, false], [an, 'cancel', { status: 'APPROVED' }, false],
  [gv20, 'approve', { roomId: 2 }, false], [admin, 'cancel', { status: 'CANCELLED' }, false], // …15
];
it.each(BANG)('%#', (u, a, o, dung) =>
  expect(abilityFor(u).can(a, subject('Booking', lich(o)))).toBe(dung));`,
`$ npx vitest run src/b74 --reporter=verbose
 ✓ src/b74/policy.spec.ts > ma trận quyền Booking > student#3 read {"ownerId":4} ⇒ false 0ms
 ✓ src/b74/policy.spec.ts > ma trận quyền Booking > student#3 cancel {"status":"APPROVED"} ⇒ false 0ms
 … (10 ca ✓ khác — sinh viên huỷ/duyệt, giảng viên phòng 1/phòng 2, admin huỷ lịch đã duyệt)
 ✓ src/b74/policy.spec.ts > ma trận quyền Booking > admin#1 cancel {"status":"CANCELLED"} ⇒ false 0ms
      Tests  15 passed (15)
   Duration  348ms (transform 70ms, setup 0ms, import 91ms, tests 9ms, environment 0ms)`,
  { sm: true, hl: [6, 7, 10], hlOut: [3, 5, 6], title: 'vitest · src/b74/policy.spec.ts' },
)}`,
  },

  /* 17. On the job & Interview questions */
  {
    t: 'On the job &amp; what interviewers will ask',
    body: `
${box('💼 On the job — test IDOR yourself before the pentest', `Security testers and bug-bounty hunters try IDOR first: log in as user A, copy a request from user B, swap the token. Check every ${c(':id')} route in an afternoon — it is the cheapest high-severity fix you will ship.`, 'do2')}
${icards([
  [icoShield, 'Prevent IDOR / BOLA?', `Check ownership in the service after loading (or in the query ${c('where')}) — never rely on a role guard alone.`],
  [icoDoor, 'Why not a Guard?', `Guards run before the handler and only see the request; checking ownership there means loading the record twice.`],
  [icoEyeOff, '404 or 403?', `<b>404</b> when the caller must not learn it exists; <b>403</b> when they can see it but cannot act.`],
  [icoLayers, 'What does CASL add?', `Declarative field-condition rules in one place, pure-function unit tests, and ${c('because()')} refusal reasons.`],
], 2, { fs: 18 })}
${box('Key terms to remember', `<b>IDOR / BOLA</b> (OWASP API1:2023) · <b>Ownership check</b> (after load or in ${c('where')}) · <b>CASL ability</b> (${c('can')} / ${c('cannot')} with MongoDB conditions) · ${c('relevantRuleFor()')} / ${c('because()')}`, 'lam')}`,
  },

  /* 18. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why can a ${c("@Roles('student')")} Guard not stop An from calling <span style="white-space:nowrap">${c('DELETE /bookings/102')}</span>?</li>
<li>Which status code for Bình’s #102 vs An’s own cancelled #101 — and why?</li>
<li>Why does switching numeric IDs to random UUIDs not fix IDOR?</li>
</ol>
${box('Answers', `<div style="display:flex;flex-direction:column;gap:6px">
<div><b>1.</b> Guards only see route &amp; role, not ${c('ownerId')} — check ownership after loading or in DB ${c('where')}.</div>
<div><b>2.</b> <b>404</b> for #102 (hide existence); <b>403</b> + reason for #101 (visible, action refused).</div>
<div><b>3.</b> IDs still leak in URLs, logs, and e-mails — UUIDs are a speed bump, not an authorization check.</div>
</div>`, 'xanh')}`,
  },

  /* 19. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Roles</b> decide the action; <b>ownership</b> decides the record (not Guards)</li>
<li><b>Naive</b>: 9/9 leaked · ${c('where')}: 2 bugs · <b>CASL</b>: 9/9 exact with reasons</li>
<li><b>404</b> hides existence; <b>403</b> explains refusal on visible records</li>
<li>Never trust client owner IDs (${c('?studentId=')}) or rely on UUIDs</li>
<li>Test ${c('abilityFor')} as a table; push list filters to DB ${c('where')} / ${c('@casl/prisma')}</li>
</ul>
${box('Next lesson', '<b>7.5 — Throttler &amp; Helmet</b>: rate limiting and HTTP security headers · Practice on <b>cuongthai.com/courses/nestjs</b>', 'lam')}`,
  },
]);
