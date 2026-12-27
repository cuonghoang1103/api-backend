/**
 * mgo-05-2 — MongoDB · Chapter 5 · Lesson 5.2 "$unwind and $lookup: joins, and what they cost" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0, output mongosh chạy thật trên ctshop / ch4 / ch5).
 */
import { lamDeck, mongosh, term, runMongo, bang, two, cot, box, steps, icards, iconSvg, kw, vsd, c, cap } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-05-2',
  code: 'MGO 5.2',
  title: '$unwind and $lookup: joins, and what they cost',
  sub: '$unwind · double counting · $lookup · join strategies · schema trade-offs',
};

/* SVG 1: Túi hàng ($unwind) & tủ hồ sơ ($lookup). */
const bagAndCabinet = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs><marker id="m52a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="536" height="279" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="276" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">$unwind: unpacking the shopping bag</text>
  <rect x="26" y="64" width="158" height="114" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="105" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">1 bag (order)</text>
  <text x="105" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#336791">[A, B, C]</text>
  <text x="105" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">total: $30</text>
  <line x1="188" y1="121" x2="236" y2="121" stroke="#b85a2b" stroke-width="3" marker-end="url(#m52a)"/>
  <rect x="242" y="62" width="284" height="34" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="384" y="85" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">item: A | total: $30</text>
  <rect x="242" y="104" width="284" height="34" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="384" y="127" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">item: B | total: $30</text>
  <rect x="242" y="146" width="284" height="34" rx="7" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="384" y="169" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">item: C | total: $30</text>
  <rect x="26" y="196" width="500" height="76" rx="9" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="276" y="224" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">Add bag totals across lines → $90 (3× wrong!)</text>
  <text x="276" y="254" text-anchor="middle" font-size="17" fill="#555">An empty bag [] never appears on the table at all</text>

  <rect x="566" y="8" width="536" height="279" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="834" y="40" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">$lookup: checking the filing cabinet</text>
  <rect x="584" y="68" width="154" height="106" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="661" y="98" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">Receipt</text>
  <text x="661" y="126" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#336791">cust: KH192</text>
  <text x="661" y="154" text-anchor="middle" font-size="16" fill="#666">who bought?</text>
  <line x1="742" y1="121" x2="788" y2="121" stroke="#b85a2b" stroke-width="3" marker-end="url(#m52a)"/>
  <rect x="794" y="62" width="290" height="54" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="939" y="85" text-anchor="middle" font-size="16" font-weight="800" fill="#b0281a">No A–Z order (no index)</text>
  <text x="939" y="107" text-anchor="middle" font-size="16" fill="#555">1M receipts → takes all day</text>
  <rect x="794" y="126" width="290" height="54" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="939" y="149" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">A–Z index tabs (indexed)</text>
  <text x="939" y="171" text-anchor="middle" font-size="16" fill="#555">jump straight to card → ms</text>
  <rect x="584" y="196" width="500" height="76" rx="9" fill="#fff" stroke="#c9dbec" stroke-width="1.8"/>
  <text x="834" y="224" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">5 cards = quick · 1M unindexed = slow page</text>
  <text x="834" y="254" text-anchor="middle" font-size="17" fill="#555">Missing card → empty [] (receipt is never dropped)</text>
</svg>`;

/* SVG 2: $unwind biến 1 đơn 3 món thành 3 tài liệu mang theo bản sao total. */
const unwindSvg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <defs><marker id="m52b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="320" height="178" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="168" y="34" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1 order document</text>
  <rect x="42" y="74" width="114" height="24" rx="4" fill="#fff3c4"/>
  <g font-family="Menlo,monospace" font-size="16" fill="#262626">
    <text x="30" y="64">{ _id: 101,</text>
    <text x="46" y="92" font-weight="700" fill="#b85a2b">total: 300,</text>
    <text x="46" y="120">items: ['A','B','C']</text>
    <text x="30" y="146">}</text>
  </g>
  <text x="168" y="174" text-anchor="middle" font-size="16" fill="#555">3 elements in items[]</text>

  <line x1="336" y1="97" x2="528" y2="97" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m52b)"/>
  <rect x="342" y="46" width="184" height="36" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="434" y="70" text-anchor="middle" font-size="16" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">$unwind: '$items'</text>
  <text x="434" y="126" text-anchor="middle" font-size="16" fill="#666">1 doc → 3 docs</text>

  <rect x="540" y="8" width="562" height="52" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <rect x="679" y="20" width="110" height="28" rx="4" fill="#fff3c4"/>
  <text x="560" y="40" font-size="17" font-family="Menlo,monospace" fill="#262626">{ _id: 101, <tspan font-weight="700" fill="#b85a2b">total: 300</tspan>, items: 'A' }</text>

  <rect x="540" y="71" width="562" height="52" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <rect x="679" y="83" width="110" height="28" rx="4" fill="#fff3c4"/>
  <text x="560" y="103" font-size="17" font-family="Menlo,monospace" fill="#262626">{ _id: 101, <tspan font-weight="700" fill="#b85a2b">total: 300</tspan>, items: 'B' }</text>

  <rect x="540" y="134" width="562" height="52" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <rect x="679" y="146" width="110" height="28" rx="4" fill="#fff3c4"/>
  <text x="560" y="166" font-size="17" font-family="Menlo,monospace" fill="#262626">{ _id: 101, <tspan font-weight="700" fill="#b85a2b">total: 300</tspan>, items: 'C' }</text>
</svg>`;

/* SVG 3: 4 tài liệu mẫu ch5.donThu đi qua $unwind mặc định. */
const unwindDropSvg = () => `<svg viewBox="0 0 1110 130" width="1110" height="130" font-family="Arial">
  <text x="555" y="18" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">4 input documents in ch5.donThu</text>
  <rect x="6" y="28" width="258" height="96" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="135" y="54" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#262626">_id: 1</text>
  <text x="135" y="79" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">items: ['A', 'B']</text>
  <text x="135" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">→ 2 rows out</text>

  <rect x="286" y="28" width="258" height="96" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="415" y="54" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#262626">_id: 2</text>
  <text x="415" y="79" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">items: []</text>
  <text x="415" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#b0281a">→ dropped by default!</text>

  <rect x="566" y="28" width="258" height="96" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="695" y="54" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#262626">_id: 3</text>
  <text x="695" y="79" text-anchor="middle" font-size="16" fill="#666">(no items field)</text>
  <text x="695" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#b0281a">→ dropped by default!</text>

  <rect x="846" y="28" width="258" height="96" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="975" y="54" text-anchor="middle" font-size="17" font-weight="800" font-family="Menlo,monospace" fill="#262626">_id: 4</text>
  <text x="975" y="79" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">items: 'C'</text>
  <text x="975" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">→ 1 row (non-array)</text>
</svg>`;

/* SVG 4: Reinhart–Rogoff (2010) vs Herndon–Ash–Pollin (Apr 2013). */
const reinhartSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <rect x="8" y="8" width="548" height="234" rx="14" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <text x="282" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Average GDP growth when public debt &gt; 90% GDP</text>
  <line x1="68" y1="180" x2="528" y2="180" stroke="#404040" stroke-width="2.5"/>
  <text x="56" y="185" text-anchor="end" font-size="16" font-weight="700" fill="#555">0%</text>

  <text x="190" y="156" text-anchor="middle" font-size="17" font-weight="800" fill="#b0281a">Reported (2010)</text>
  <rect x="125" y="180" width="130" height="14" rx="3" fill="#c0392b"/>
  <text x="190" y="222" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">−0.1%</text>

  <text x="405" y="68" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40">+2.2%</text>
  <rect x="340" y="78" width="130" height="102" rx="4" fill="#2f7d4f"/>
  <text x="405" y="210" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Corrected (Apr 2013)</text>

  <rect x="576" y="8" width="526" height="234" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="839" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">No formula raised an error</text>
  <rect x="598" y="64" width="144" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="670" y="90" text-anchor="middle" font-size="16" font-weight="800" fill="#b0281a">Excel (2010)</text>
  <text x="758" y="90" font-size="17" fill="#333">Rows silently left out of average</text>

  <rect x="598" y="122" width="144" height="40" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="670" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">MongoDB</text>
  <text x="758" y="148" font-size="17" fill="#333">$unwind drops [] or 3× sums</text>

  <rect x="598" y="180" width="144" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="670" y="206" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Defense</text>
  <text x="758" y="206" font-size="17" font-weight="700" fill="#1f6b40">Reconcile against a 2nd query</text>
</svg>`;

/* SVG 5: Thứ tự stage tốt cho $lookup. */
const lookupFlowSvg = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs><marker id="m52c" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="4" y="18" width="186" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="97" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">orders</text>
    <text x="97" y="84" text-anchor="middle" font-size="16" fill="#555">2,000 docs</text>
    <line x1="194" y1="63" x2="230" y2="63" stroke="#b85a2b" stroke-width="3" marker-end="url(#m52c)"/>

    <rect x="234" y="18" width="186" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="327" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">$match</text>
    <text x="327" y="84" text-anchor="middle" font-size="16" fill="#555">PAID / SHIPPED</text>
    <line x1="424" y1="63" x2="460" y2="63" stroke="#b85a2b" stroke-width="3" marker-end="url(#m52c)"/>

    <rect x="464" y="18" width="186" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="557" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">$group</text>
    <text x="557" y="84" text-anchor="middle" font-size="16" fill="#555">by customerId</text>
    <line x1="654" y1="63" x2="690" y2="63" stroke="#b85a2b" stroke-width="3" marker-end="url(#m52c)"/>

    <rect x="694" y="18" width="186" height="90" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="787" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">$sort + $limit</text>
    <text x="787" y="84" text-anchor="middle" font-size="16" fill="#555">top 5 only</text>
    <line x1="884" y1="63" x2="920" y2="63" stroke="#b85a2b" stroke-width="3" marker-end="url(#m52c)"/>

    <rect x="924" y="18" width="182" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="1015" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">$lookup</text>
    <text x="1015" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">5 joins only!</text>
  </g>
  <rect x="4" y="132" width="1102" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="172" text-anchor="middle" font-size="20" font-weight="700" fill="#1f6b40">Shrink first, join last: $lookup runs 5 times here — not 1,425 times on every order.</text>
</svg>`;

/* SVG 6: Ba chiến lược EQ_LOOKUP. */
const strategiesSvg = () => `<svg viewBox="0 0 1110 190" width="1110" height="190" font-family="Arial">
  <defs><marker id="m52d" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="4" y="6" width="352" height="178" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="180" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">NestedLoopJoin</text>
  <rect x="20" y="62" width="104" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="72" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#333">20 inputs</text>
  <line x1="128" y1="86" x2="212" y2="86" stroke="#404040" stroke-width="2.5" marker-end="url(#m52d)"/>
  <text x="170" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="#b0281a">20 scans</text>
  <rect x="218" y="62" width="122" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="1.8"/>
  <text x="279" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#333">1M orders</text>
  <text x="180" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#b0281a">4,741 ms · no index</text>

  <rect x="379" y="6" width="352" height="178" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">IndexedLoopJoin</text>
  <rect x="395" y="62" width="104" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="447" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#333">20 inputs</text>
  <line x1="503" y1="86" x2="587" y2="86" stroke="#404040" stroke-width="2.5" marker-end="url(#m52d)"/>
  <text x="545" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">B-tree</text>
  <rect x="593" y="62" width="122" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="654" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#333">385 keys</text>
  <text x="555" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">6 ms · production default</text>

  <rect x="754" y="6" width="352" height="178" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="930" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">HashJoin</text>
  <rect x="770" y="62" width="104" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="822" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#333">6 rows</text>
  <line x1="878" y1="86" x2="962" y2="86" stroke="#404040" stroke-width="2.5" marker-end="url(#m52d)"/>
  <text x="920" y="75" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">1 pass</text>
  <rect x="968" y="62" width="122" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="1029" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Hash RAM</text>
  <text x="930" y="156" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">small reference tables</text>
</svg>`;

/* SVG 7: Cây quyết định — khi nào dùng $lookup. */
const lookupDecisionSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs><marker id="m52e" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="90" width="248" height="92" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="132" y="128" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Need data from</text>
  <text x="132" y="156" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">another collection?</text>

  <path d="M258,116 L326,44" stroke="#b85a2b" stroke-width="3" marker-end="url(#m52e)"/>
  <path d="M258,136 L326,136" stroke="#b85a2b" stroke-width="3" marker-end="url(#m52e)"/>
  <path d="M258,156 L326,228" stroke="#b85a2b" stroke-width="3" marker-end="url(#m52e)"/>

  <rect x="332" y="8" width="336" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="500" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b0281a">Every hot API request</text>
  <text x="500" y="64" text-anchor="middle" font-size="16" fill="#555">runs on every page view</text>
  <text x="694" y="36" font-size="19" font-weight="800" fill="#b0281a">Review your schema!</text>
  <text x="694" y="62" font-size="17" fill="#555">embed or copy (Extended Reference, 3.3)</text>

  <rect x="332" y="99" width="336" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="500" y="129" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Reports &amp; admin screens</text>
  <text x="500" y="155" text-anchor="middle" font-size="16" fill="#555">nightly jobs, ad-hoc questions</text>
  <text x="694" y="127" font-size="19" font-weight="800" fill="#1f6b40">Use $lookup</text>
  <text x="694" y="153" font-size="17" fill="#555">index foreignField · watch 16 MB limit</text>

  <rect x="332" y="190" width="336" height="74" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="500" y="220" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Append or recursive tree</text>
  <text x="500" y="246" text-anchor="middle" font-size="16" fill="#555">stack collections or walk parents</text>
  <text x="694" y="218" font-size="19" font-weight="800" fill="#245077">$unionWith / $graphLookup</text>
  <text x="694" y="244" font-size="17" fill="#555">UNION ALL · category trees (3.4)</text>
</svg>`;

/* SVG 8: Trang quản trị chậm — trước và sau khi sửa. */
const adminFixSvg = () => `<svg viewBox="0 0 1110 256" width="1110" height="256" font-family="Arial">
  <defs><marker id="m52f" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="8" y="8" width="1094" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="28" y="38" font-size="18" font-weight="800" fill="#b0281a">BEFORE — 8 seconds: joins EVERY order in the database just to show 20</text>
  <rect x="28" y="52" width="196" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="126" y="83" text-anchor="middle" font-size="18" font-weight="700" fill="#333">orders (all)</text>
  <line x1="228" y1="77" x2="268" y2="77" stroke="#404040" stroke-width="2.5" marker-end="url(#m52f)"/>
  <rect x="274" y="52" width="316" height="50" rx="8" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="432" y="83" text-anchor="middle" font-size="18" font-weight="800" fill="#b0281a">$lookup customers (all!)</text>
  <line x1="594" y1="77" x2="634" y2="77" stroke="#404040" stroke-width="2.5" marker-end="url(#m52f)"/>
  <rect x="640" y="52" width="176" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="728" y="83" text-anchor="middle" font-size="18" font-weight="700" fill="#333">$sort</text>
  <line x1="820" y1="77" x2="860" y2="77" stroke="#404040" stroke-width="2.5" marker-end="url(#m52f)"/>
  <rect x="866" y="52" width="214" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="973" y="83" text-anchor="middle" font-size="18" font-weight="700" fill="#333">$limit: 20</text>

  <rect x="8" y="138" width="1094" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="28" y="168" font-size="18" font-weight="800" fill="#1f6b40">AFTER — milliseconds: sort &amp; page first, then 20 indexed lookups</text>
  <rect x="28" y="182" width="176" height="50" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="116" y="213" text-anchor="middle" font-size="18" font-weight="700" fill="#333">orders</text>
  <line x1="208" y1="207" x2="248" y2="207" stroke="#404040" stroke-width="2.5" marker-end="url(#m52f)"/>
  <rect x="254" y="182" width="176" height="50" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="342" y="213" text-anchor="middle" font-size="18" font-weight="700" fill="#333">$sort</text>
  <line x1="434" y1="207" x2="474" y2="207" stroke="#404040" stroke-width="2.5" marker-end="url(#m52f)"/>
  <rect x="480" y="182" width="246" height="50" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="603" y="213" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">$skip/keyset + $limit 20</text>
  <line x1="730" y1="207" x2="770" y2="207" stroke="#404040" stroke-width="2.5" marker-end="url(#m52f)"/>
  <rect x="776" y="182" width="304" height="50" rx="8" fill="#d9f2e3" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="928" y="213" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">$lookup (20 × indexed)</text>
</svg>`;

const icArr = iconSvg('<rect x="3" y="5" width="18" height="14" rx="2"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="15" x2="16" y2="15"/>', '#336791');
const icFuse = iconSvg('<path d="M8 6h8M8 12h8M8 18h8"/><circle cx="5" cy="6" r="1.5"/><circle cx="5" cy="12" r="1.5"/><circle cx="5" cy="18" r="1.5"/>', '#e08a1e');
const icShield = iconSvg('<path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 5 — The aggregation pipeline', bai: '5.2' }, [
  { cover: true, t: '$unwind and $lookup:<br>joins, and what they cost', sub: 'Flattening arrays, joining collections,<br>and measuring what makes reports wrong or slow.' },

  { t: 'What you will get from this lesson', to: true, giua: true, body: `
${steps([
  `<b>${c('$unwind')}</b>: turn one document with an array into one document per element`,
  `<b>Two silent report bugs</b>: double counting order totals after unwinding, and silently dropping empty or missing arrays`,
  `<b>${c('$lookup')}</b>: left outer joins, sub-pipelines (5.0+), and counting zero matches`,
  `<b>Measured join cost</b>: ${c('NestedLoopJoin')} vs ${c('IndexedLoopJoin')} vs ${c('HashJoin')}`,
  `<b>Schema rule</b>: when a join belongs in reports vs when to embed or copy fields`,
])}
${box('From Lesson 5.1 to 5.2', `Lesson 5.1 grouped whole orders. Now we answer what is <b>inside</b> an order ("which product sells best?") and pull data from <b>another</b> collection ("show the customer's name") — and measure when each goes wrong or slow.`, 'lam')}` },

  { t: 'Everyday picture: shopping bag & filing cabinet', body: `
${bagAndCabinet()}
<p style="font-size:22px;margin:0">Both stages are easy to write, and both fail silently in different ways: <b>${c('$unwind')}</b> can inflate totals or drop empty records; <b>${c('$lookup')}</b> without an index scans the whole cabinet for every receipt.</p>
${box('Mental hook', 'Unpack a bag → count only items, never the bag total. Check a cabinet → make sure the drawers have A–Z index tabs.', 'xanh')}` },

  { t: '$unwind: one document per array element', body: `
${unwindSvg()}
${runMongo(`({ soDon: db.orders.countDocuments(),
   soDongSauUnwind: db.orders.aggregate([
     { $unwind: '$items' }, { $count: 'n' }
   ]).next().n })`, `{ soDon: 2000, soDongSauUnwind: 4969 }`, { sm: true, hl: [3] })}
<p style="font-size:21px;margin:0"><b>2,000 orders → 4,969 documents:</b> each copy carries the entire order, with ${c('items')} replaced by a single element.</p>` },

  { t: 'Sales per product: $unwind + $group', body: `
${two(
  cot(
    mongosh(`db.orders.aggregate([
  { $match: { status: { $in: ['PAID', 'SHIPPED'] } } },
  { $unwind: '$items' },
  { $group: {
      _id: '$items.productId',
      ten: { $first: '$items.name' },
      soLuong: { $sum: '$items.qty' },
      doanhThu: { $sum: {
        $multiply: ['$items.price', '$items.qty']
      } }
  } },
  { $sort: { doanhThu: -1 } }, { $limit: 5 }
])`, { sm: true, hl: [3, 9] }),
    box('Snapshot price (Lesson 3.1)', `Revenue uses ${c('$items.price × qty')} saved inside the order at purchase time — not today's catalogue price.`, 'lam')
  ),
  cot(
    term(`[
  {
    _id: 'SP003',
    ten: 'Laptop Đồ Hoạ 16',
    soLuong: 134,
    doanhThu: Decimal128('5094144000')
  },
  {
    _id: 'SP005',
    ten: 'Laptop Gaming 17',
    soLuong: 130,
    doanhThu: Decimal128('4942080000')
  },
  … // SP008 (130), SP004 (137), SP002 (129)
]`, { sm: true, hl: [6] }),
    box('Result', `<b>Laptop Đồ Hoạ 16</b> leads with <b>5.09 billion đồng</b> from 134 units sold.`, 'xanh')
  )
)}` },

  { t: 'Trap 1: double counting after $unwind', body: `
${runMongo(`({
  dung_khongTrai: db.orders.aggregate([
    { $group: { _id: null, t: { $sum: '$total' } } }]).next().t,
  sai_congSauUnwind: db.orders.aggregate([
    { $unwind: '$items' },
    { $group: { _id: null, t: { $sum: '$total' } } }]).next().t
})`, `{
  dung_khongTrai: Decimal128('36926959600'),
  sai_congSauUnwind: Decimal128('110864794000')
}`, { sm: true, hl: [5, 6], hlOut: [2, 3] })}
${vsd(
  `<p style="font-size:19px;margin:0">Summing parent field ${c('$total')} after ${c('$unwind')} counts each order <b>once per item</b>: <b>110.9B</b> — 3× too big!</p>`,
  `<p style="font-size:19px;margin:0">Sum only element fields (${c('items.qty')}, ${c('price × qty')}). Need order totals? Compute <b>before</b> ${c('$unwind')}, or re-group by ${c('$_id')}.</p>`
)}` },

  { t: 'Trap 2: $unwind silently drops documents', body: `
${unwindDropSvg()}
${vsd(
  `${mongosh(`db.donThu.aggregate([{ $unwind: '$items' }])`, { sm: true })}
${term(`[
  { _id: 1, items: 'A' },
  { _id: 1, items: 'B' },
  { _id: 4, items: 'C' }
]`, { sm: true })}
<p style="font-size:18px;margin:6px 0 0">Orders <b>2</b> and <b>3</b> vanished silently; ${c("'C'")} is treated as a 1-item array.</p>`,
  `${mongosh(`db.donThu.aggregate([{ $unwind: {
  path: '$items', includeArrayIndex: 'viTri',
  preserveNullAndEmptyArrays: true
} }])`, { sm: true, hl: [2, 3] })}
${term(`[
  { _id: 1, items: 'A', viTri: Long('0') },
  { _id: 1, items: 'B', viTri: Long('1') },
  { _id: 2, viTri: null },
  { _id: 3, viTri: null },
  { _id: 4, items: 'C', viTri: null }
]`, { sm: true, hl: [4, 5] })}`,
  '✗ Default: drops [], null, missing',
  '✓ Explicit: keep empty + record index'
)}` },

  { t: 'Real case: a spreadsheet changed policy (2010–2013)', body: `
${reinhartSvg()}
${two(
  box('What happened', `<b>Reinhart &amp; Rogoff (2010)</b>, <i>"Growth in a Time of Debt"</i>, was cited globally for post-2008 austerity. In <b>April 2013</b>, <b>Herndon, Ash &amp; Pollin</b> (UMass Amherst) audited their Excel file and found excluded rows, coding errors, and odd weighting: growth above 90% debt was <b>+2.2%</b>, not <b>−0.1%</b>.`, 'do2'),
  box('The lesson for aggregation reports', `No formula threw an error — rows simply vanished from an average. That is the exact failure mode of ${c('$unwind')} on empty arrays or double counting. <b>Always reconcile</b> report totals against a number computed another way.`, 'xanh')
)}` },

  { t: '$lookup: joining another collection', body: `
${lookupFlowSvg()}
${icards([
  [icArr, 'Always returns an array', `Matching ${c('localField')} to ${c('foreignField')} adds an array (${c('as')}) because there may be 0, 1, or many matches.`],
  [icFuse, '$lookup + $unwind fusion', `Follow ${c('$lookup')} directly with ${c('$unwind')} for a 1-to-1 match: MongoDB merges them internally so no big array is built.`],
  [icShield, 'Left outer join', `Unlike ${c('$unwind')}, ${c('$lookup')} <b>never drops</b> the input document. Zero matches simply produce an empty array ${c('[]')}.`],
], 3, { fs: 18 })}
${cap('Both collections must live in the same database. Reduce the input stream first so the join runs as few times as possible.')}` },

  { t: '$lookup in action: top 5 customers by revenue', body: `
${two(
  cot(
    mongosh(`db.orders.aggregate([
  { $match: { status: { $in: ['PAID','SHIPPED'] } } },
  { $group: {
      _id: '$customerId',
      doanhThu: { $sum: '$total' }, soDon: { $sum: 1 }
  } },
  { $sort: { doanhThu: -1 } }, { $limit: 5 },
  { $lookup: { from: 'customers', localField: '_id',
      foreignField: '_id', as: 'kh' } },
  { $unwind: '$kh' },
  { $project: { _id: 0, ma: '$_id', ten: '$kh.name',
      thanhPho: '$kh.city', soDon: 1, doanhThu: 1 } }
])`, { sm: true, hl: [7, 8, 9, 10] }),
    box('$lookup + $unwind', `MongoDB fuses the pair internally — no large intermediate ${c('kh')} array is built.`, 'lam')
  ),
  cot(
    term(`[
  {
    doanhThu: Decimal128('440514800'),
    soDon: 12, ma: 'KH0192',
    ten: 'Ngô Thu Hà', thanhPho: 'Đà Nẵng'
  },
  {
    doanhThu: Decimal128('404309600'),
    soDon: 11, ma: 'KH0170',
    ten: 'Bùi Gia Nam', thanhPho: 'Hải Phòng'
  },
  … // KH0120, KH0066, KH0141
]`, { sm: true }),
    box('Why it is fast', `${c('$limit: 5')} runs first → only <b>5 joins</b> against ${c('customers._id')} (indexed by default).`, 'xanh')
  )
)}` },

  { t: '$lookup with a sub-pipeline (MongoDB 5.0+)', body: `
<div style="display:grid;grid-template-columns:46fr 54fr;gap:18px;align-items:start">
${cot(
  mongosh(`db.customers.aggregate([
  { $match: { _id: { $in: ['KH0001','KH0002'] } } },
  { $lookup: {
    from: 'orders', localField: '_id',
    foreignField: 'customerId', as: 'ganNhat',
    pipeline: [
      { $sort: { createdAt: -1 } }, { $limit: 2 },
      { $project: { _id:1, status:1, total:1 } }
    ]
  } },
  { $project: { name: 1, ganNhat: 1 } }
])`, { sm: true, hl: [6, 7, 8, 9] }),
  box('Concise syntax since 5.0', `Combine ${c('localField')}/${c('foreignField')} with ${c('pipeline')} to sort, limit, and project joined docs.`, 'lam')
)}
${cot(
  term(`[
  { _id: 'KH0001', name: 'Hoàng Quốc An', ganNhat: [
    { _id: 127, status: 'PAID', total: Decimal128('760000') },
    { _id: 1149, status: 'SHIPPED', total: Decimal128('1912800') }
  ] },
  { _id: 'KH0002', name: 'Ngô Ngọc Khoa', ganNhat: [
    { _id: 530, status: 'PAID', total: Decimal128('3790000') },
    { _id: 1473, status: 'SHIPPED', total: Decimal128('21022400') }
  ] }
]`, { sm: true }),
  box('Only what you need', `Fetches the <b>2 latest orders</b> with <b>3 fields</b> instead of embedding every full order document.`, 'xanh')
)}
</div>` },

  { t: 'Counting matches: $size keeps zero-order customers', body: `
${runMongo(`db.customers.aggregate([
  { $lookup: { from: 'orders', localField: '_id', foreignField: 'customerId', as: 'd' } },
  { $project: { n: { $size: '$d' } } },
  { $group: { _id: null,
      itNhat: { $min: '$n' }, nhieuNhat: { $max: '$n' }, tb: { $avg: '$n' } } }
])`, `[ { _id: null, itNhat: 3, nhieuNhat: 20, tb: 10 } ]`, { sm: true, hl: [3] })}
<p style="font-size:21px;margin:0">Every CT Shop customer has 3–20 orders (average 10). What if a brand-new customer has <b>zero</b> orders?</p>
${vsd(
  `<p style="font-size:19px;margin:0">${c('$lookup')} → ${c("$unwind: '$d'")} → ${c('$group')} (${c('$sum: 1')})<br>Empty array ${c('d: []')} is dropped — the 0-order customer <b>disappears</b>.</p>`,
  `<p style="font-size:19px;margin:0">${c('$lookup')} → ${c("{ n: { $size: '$d' } }")}<br>Empty array has size <b>0</b> — the customer stays in the report (or use ${c('preserveNullAndEmptyArrays: true')}).</p>`
)}` },

  { t: 'Measuring $lookup: no index vs indexed (1M orders)', body: `
${runMongo(`// 20 customers (ch4.k20) -> 1,000,000 orders (ch4.don) — NO index on khach
const p = [{ $lookup: { from: 'don', localField: '_id', foreignField: 'khach', as: 'ds' } },
           { $project: { n: { $size: '$ds' } } }];
const x = db.k20.explain('executionStats').aggregate(p).stages[0].$cursor;
({ strategy: x.queryPlanner.winningPlan.queryPlan.strategy,
   ms: x.executionStats.executionTimeMillis,
   soDonTimDuoc: db.k20.aggregate(p).toArray().reduce((s, d) => s + d.n, 0) })`, `{ strategy: 'NestedLoopJoin', ms: 4741, soDonTimDuoc: 385 }`, { sm: true, hlOut: [1], title: 'terminal · mongosh · ch4 (before index)' })}
${runMongo(`db.don.createIndex({ khach: 1 })  // -> khach_1 · re-run the exact same pipeline`, `{ strategy: 'IndexedLoopJoin', ms: 6, keys: 385, soDonTimDuoc: 385 }`, { sm: true, hlOut: [1], title: 'terminal · mongosh · ch4 (after index)' })}
${box('4,741 ms → 6 ms (~790× faster)', `<b>NestedLoopJoin</b> scanned 1M orders 20 times. <b>IndexedLoopJoin</b> read 385 index keys for 385 orders. Rule: index the ${c('foreignField')} of every production ${c('$lookup')} (${c('_id')} already has one).`, 'xanh')}` },

  { t: 'The third strategy: HashJoin for small tables', body: `
${two(
  cot(
    mongosh(`const p = [
  { $lookup: {
      from: 'vung', localField: 'city',
      foreignField: 'ten', as: 'v'
  } },
  { $group: {
      _id: { $first: '$v.mien' },
      soKhach: { $sum: 1 }
  } },
  { $sort: { _id: 1 } }
];
const x = db.customers
  .explain('executionStats').aggregate(p);`, { sm: true, hl: [2, 3, 4, 5] }),
    box('Small reference data only', `Fine for a 6-row region table (${c('vung')}). On a big foreign collection, hashing eats RAM and spills to disk — <b>not</b> a substitute for an index.`, '')
  ),
  cot(
    term(`{
  strategy: 'HashJoin',
  ketQua: [
    { _id: 'Bắc', soKhach: 77 },
    { _id: 'Nam', soKhach: 51 },
    { _id: 'Trung', soKhach: 72 }
  ]
}`, { sm: true, hl: [2] }),
    box('How to inspect any $lookup', `Check ${c('explain(\'executionStats\')')} → ${c('EQ_LOOKUP')} stage → ${c('strategy')} (slot-based execution engine).`, 'lam')
  )
)}` },

  { t: 'Three $lookup strategies compared', body: `
${strategiesSvg()}
${bang(
  ['Strategy', 'How it works', 'Measured / when used', 'Verdict'],
  [
    [c('NestedLoopJoin'), 'Full scan of foreign collection per input doc', '4,741 ms (20 → 1M, no index)', '<span class="do">Avoid on big collections</span>'],
    [c('IndexedLoopJoin'), 'One B-tree index probe per input doc', '6 ms, 385 keys (20 → 1M)', '<span class="xanh">Normal production case</span>'],
    [c('HashJoin'), 'Read foreign side once into RAM hash table', '6-row vung table, no index', '<span class="lam">Tiny lookup tables only</span>'],
  ],
  { crit: true, co: 19 }
)}
${cap('Same ideas in relational databases — see PostgreSQL 10.2: Nested loop, Hash join, and Merge join.')}` },

  { t: 'When $lookup is the wrong tool (+ related stages)', body: `
${lookupDecisionSvg()}
${two(
  box('Watch the 16 MB BSON limit', `Every joined array lives inside <b>one output document</b>. Joining thousands of child records into one document can hit the <b>16 MB</b> limit (Lesson 5.5).`, 'do2'),
  box('Two rarer cousins', `${c('$unionWith')} appends documents from another collection (like SQL ${c('UNION ALL')}). ${c('$graphLookup')} follows references recursively (category trees, Lesson 3.4).`, 'lam')
)}` },

  { t: 'At work: fixing the 8-second admin page', body: `
${adminFixSvg()}
${two(
  box('Two changes fix the OJT ticket', `1) Move <b>${c('$sort')} + ${c('$limit')}</b> (with ${c('$skip')} or keyset paging) <b>before</b> ${c('$lookup')}.<br>2) Verify ${c('foreignField')} has an index.`, 'xanh'),
  box('What to put in your pull request', `Attach before/after ${c('explain')} output: <b>strategy</b> and <b>executionTimeMillis</b>. Reviewers trust numbers, not "should be faster".`, 'lam')
)}` },

  { t: 'What an interviewer will ask', body: `
${bang(
  ['Interview question', 'Sharp, production-ready answer'],
  [
    [`What does ${c('$unwind')} do, and what can go wrong?`, 'Outputs 1 doc per array element. Multiplies parent fields (double counting) and drops empty/missing arrays by default.'],
    [`How do you make ${c('$lookup')} fast?`, `Index ${c('foreignField')}; reduce input first (${c('$match')}, ${c('$group')}, ${c('$limit')}); project only needed fields via a lookup ${c('pipeline')}.`],
    ['What join strategies does MongoDB use?', `${c('NestedLoopJoin')} (no index), ${c('IndexedLoopJoin')} (indexed), ${c('HashJoin')} (small foreign side) — visible in ${c('EQ_LOOKUP')} explain.`],
    [`Why does ${c('$lookup')} return an array?`, `Matches can be 0, 1, or many; follow with ${c('$unwind')} or ${c('$first')} to unwrap a single match.`],
    [`${c('$lookup')} on every request — what do you revisit?`, 'The schema: embed or copy needed fields (Extended Reference) instead of joining on every read.'],
  ],
  { crit: true, co: 18 }
)}
${cap('Tip: always mention explain("executionStats") and EQ_LOOKUP strategy — it shows you measure instead of guessing.')}` },

  { t: 'Practice (30 minutes) & suggested answers', body: `
${steps([
  `<b>Revenue per category</b> (${c('PAID')}+${c('SHIPPED')}): ${c('$unwind')} + ${c('$group')} by product first, then ${c('$lookup')} 60 products — not once per order line.`,
  `<b>Zero-order customer test</b>: count orders per customer with ${c('$unwind')} vs ${c('$size')} after inserting a customer with no orders.`,
  `<b>200-customer benchmark</b>: on ${c('ch4.don')}, measure ${c('$lookup')} from 200 customer codes with and without the ${c('khach')} index.`,
])}
${box('Suggested answers', `<p style="font-size:18px;margin:0"><b>1)</b> ${c('[{ $match }, { $unwind: \'$items\' }, { $group: { _id: \'$items.productId\', dt: ... } }, { $lookup: { from: \'products\', ... } }, { $group: { _id: { $first: \'$p.category\' }, dt: { $sum: \'$dt\' } } }, { $sort: { dt: -1 } }]')} — shrinks ~3,500 lines to ≤60 docs before joining (laptops lead by far).<br><b>2)</b> ${c('$unwind')} drops the 0-order customer; ${c('$size')} keeps them with <b>0</b> (or use ${c('preserveNullAndEmptyArrays: true')} and count non-null).<br><b>3)</b> No index: ${c('NestedLoopJoin')} grows linearly (~<b>44 s</b> for 200 customers on the course machine). Indexed: ${c('IndexedLoopJoin')}, <b>17 ms</b>.</p>`, 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>After ${c("$unwind: '$items'")}, why did summing ${c('$total')} triple revenue — and what happens to ${c('items: []')}?</li>
<li>Your ${c('$lookup')} shows ${c('NestedLoopJoin')} (4.7 s). What two fixes speed it up?</li>
<li>A hot API endpoint runs a ${c('$lookup')} on every request. Only add an index, or review the schema too?</li>
</ol>
${box('Answers', `1) Each item copies ${c('$total')} (3× double count); empty arrays vanish unless ${c('preserveNullAndEmptyArrays: true')}. 2) Index ${c('foreignField')} (${c('IndexedLoopJoin')}) and shrink input (${c('$match')}/${c('$limit')}) first. 3) Review the schema too — embed or copy fields (Extended Reference, 3.3).`, 'xanh')}` },

  { t: 'Summary', body: `
<ul style="font-size:22px">
<li>${c('$unwind')} turns 2,000 orders into 4,969 item lines — <b>sum item fields only</b>; parent totals inflate 3×</li>
<li>${c('$unwind')} <b>drops empty/missing arrays</b> by default — pass ${c('preserveNullAndEmptyArrays: true')} when you need them</li>
<li>${c('$lookup')} adds an array (left outer join) — <b>reduce input before joining</b> and use a sub-pipeline to trim fields</li>
<li><b>Index every ${c('foreignField')}</b>: ${c('NestedLoopJoin')} takes seconds (4,741 ms); ${c('IndexedLoopJoin')} takes milliseconds (6 ms)</li>
<li>A join on every hot request is a <b>schema question</b>; always <b>reconcile</b> report totals against a second check</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:2px">
${kw('$unwind', '1 doc per element')}
${kw('$lookup', 'left outer join')}
${kw('EQ_LOOKUP', 'join strategy in explain')}
${kw('$unionWith', 'UNION ALL')}
${kw('$graphLookup', 'recursive join')}
</div>
${box('Next & Practice', 'Next: <b>Lesson 5.3 — Aggregation expressions</b> · Practice on Code Lab — <b>cuongthai.com/code-lab</b>', 'lam')}` },
]);
