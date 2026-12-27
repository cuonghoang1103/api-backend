/**
 * mgo-00-1 — MongoDB · Section 0 · Lesson 0.1 "MongoDB or PostgreSQL? When to choose MongoDB, and when not to".
 * Source: ngu-canh/bai-web.html (cuongthai.com/courses/mongodb). All mongosh & PostgreSQL 16 outputs copied verbatim.
 */
import { lamDeck, sql, psql, runMongo, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-00-1',
  code: 'MGO 0.1',
  title: 'MongoDB or PostgreSQL?',
  sub: 'When to choose MongoDB, and when not to',
};

/* SVG 1: Wardrobe with outfit boxes vs Filing cabinet with drawers (Slide 3). */
const wardrobeSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <rect x="8" y="8" width="532" height="290" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="274" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Wardrobe with boxes  →  MongoDB</text>
  <rect x="30" y="56" width="228" height="146" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="144" y="83" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Summer Box</text>
  <text x="144" y="113" text-anchor="middle" font-size="17" fill="#333">• Shirt (blue)</text>
  <text x="144" y="140" text-anchor="middle" font-size="17" fill="#333">• Trousers</text>
  <text x="144" y="167" text-anchor="middle" font-size="17" fill="#333">• Belt</text>
  <rect x="278" y="56" width="240" height="166" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="398" y="83" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Winter Box (larger)</text>
  <text x="398" y="113" text-anchor="middle" font-size="17" fill="#333">• Shirt (blue)</text>
  <text x="398" y="140" text-anchor="middle" font-size="17" fill="#333">• Trousers</text>
  <text x="398" y="167" text-anchor="middle" font-size="17" fill="#333">• Belt</text>
  <text x="398" y="194" text-anchor="middle" font-size="17" font-weight="700" fill="#2f7d4f">• Scarf (+ extra item)</text>
  <text x="274" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">✓ Grab 1 complete outfit: instant</text>
  <text x="274" y="280" text-anchor="middle" font-size="17" fill="#a52a1d">✗ Replace every blue shirt: open every box</text>

  <rect x="570" y="8" width="532" height="290" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="836" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Filing cabinet  →  PostgreSQL</text>
  <rect x="592" y="56" width="218" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="701" y="77" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Shirts drawer</text>
  <text x="701" y="96" text-anchor="middle" font-size="16" fill="#666">#12 blue, #13 white</text>
  <rect x="592" y="114" width="218" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="701" y="135" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Trousers drawer</text>
  <text x="701" y="154" text-anchor="middle" font-size="16" fill="#666">#4 navy, #5 grey</text>
  <rect x="592" y="172" width="218" height="48" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="701" y="193" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Belts drawer</text>
  <text x="701" y="212" text-anchor="middle" font-size="16" fill="#666">#2 brown, #3 black</text>

  <line x1="846" y1="98" x2="810" y2="80" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4"/>
  <line x1="846" y1="126" x2="810" y2="138" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4"/>
  <rect x="846" y="56" width="236" height="94" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="964" y="82" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Outfit Card</text>
  <text x="964" y="109" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">shirt #12</text>
  <text x="964" y="134" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">+ trousers #4</text>

  <rect x="846" y="164" width="236" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="964" y="188" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">shirt #99?</text>
  <text x="964" y="210" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">✗ Card refused!</text>

  <text x="836" y="252" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">✓ Replace all blue shirts: 1 drawer</text>
  <text x="836" y="280" text-anchor="middle" font-size="17" fill="#555">△ Assemble 1 outfit: a few steps</text>
</svg>`;

/* SVG 2: Document (Aggregate) vs Normalized Tables + Foreign Keys (Slide 4). */
const modelSvg = () => `<svg viewBox="0 0 1110 316" width="1110" height="316" font-family="Arial">
  <defs><marker id="mFk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <rect x="8" y="8" width="526" height="300" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="271" y="42" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">MongoDB — Document (Aggregate)</text>
  <rect x="24" y="58" width="494" height="196" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="38" y="86" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">{ _id: 2, customerId: 'KH0001', status: 'PAID',</text>
  <rect x="40" y="100" width="462" height="50" rx="8" fill="#f1f9f4" stroke="#9fd0b2" stroke-width="2"/>
  <text x="54" y="131" font-size="16" font-family="Menlo,monospace" fill="#262626">items:   [ { sku: 'BK-1', qty: 1 }, ... ],</text>
  <rect x="40" y="160" width="462" height="50" rx="8" fill="#fff7ef" stroke="#e3c9ae" stroke-width="2"/>
  <text x="54" y="191" font-size="16" font-family="Menlo,monospace" fill="#262626">history: [ { at: '2026-11-24', to: 'PAID' } ]</text>
  <text x="38" y="238" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">}</text>
  <text x="271" y="288" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">1 lookup · 1 atomic write · flexible fields</text>

  <rect x="576" y="8" width="526" height="300" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="839" y="40" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">PostgreSQL — Normalized Tables</text>
  <rect x="598" y="54" width="196" height="92" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <rect x="598" y="54" width="196" height="32" rx="8" fill="#336791"/>
  <text x="696" y="76" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">customers</text>
  <text x="614" y="109" font-size="16" font-family="Menlo,monospace" fill="#245077" font-weight="700">PK id ('KH0001')</text>
  <text x="614" y="133" font-size="16" font-family="Menlo,monospace" fill="#555">name, email</text>

  <rect x="866" y="54" width="214" height="106" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="866" y="54" width="214" height="32" rx="8" fill="#e08a1e"/>
  <text x="973" y="76" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">orders</text>
  <text x="882" y="107" font-size="16" font-family="Menlo,monospace" fill="#333">PK id</text>
  <text x="882" y="129" font-size="16" font-family="Menlo,monospace" fill="#c0392b" font-weight="700">FK customer_id</text>
  <text x="882" y="150" font-size="16" font-family="Menlo,monospace" fill="#555">status (CHECK)</text>

  <line x1="866" y1="124" x2="798" y2="104" stroke="#336791" stroke-width="3" marker-end="url(#mFk)"/>
  <text x="832" y="99" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">FK</text>

  <rect x="650" y="196" width="430" height="66" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="650" y="196" width="430" height="30" rx="8" fill="#2f7d4f"/>
  <text x="865" y="217" text-anchor="middle" font-size="18" font-weight="800" fill="#fff" font-family="Menlo,monospace">order_items</text>
  <text x="865" y="248" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">FK order_id  |  product_id  |  qty</text>

  <line x1="973" y1="196" x2="973" y2="164" stroke="#336791" stroke-width="3" marker-end="url(#mFk)"/>
  <text x="996" y="185" font-size="16" font-weight="800" fill="#c0392b">FK</text>
  <text x="839" y="290" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Fixed columns · FK rejects orphans · JOINs</text>
</svg>`;

/* SVG 3: Atomic single-document aggregate update (Slide 7). */
const atomicSvg = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs><marker id="mAt" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="18" width="252" height="148" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="134" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1 · Guard filter</text>
  <text x="134" y="82" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">_id: 2</text>
  <text x="134" y="108" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">status: 'PAID'</text>
  <text x="134" y="144" text-anchor="middle" font-size="16" fill="#666">won't ship if cancelled</text>

  <line x1="262" y1="92" x2="342" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#mAt)"/>
  <text x="302" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1 write</text>
  <text x="302" y="116" text-anchor="middle" font-size="16" fill="#666">atomic</text>

  <rect x="348" y="10" width="424" height="164" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="560" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">2 · Single order document (Aggregate)</text>
  <rect x="368" y="56" width="384" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="560" y="84" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">$set  status: 'PAID' → 'SHIPPED'</text>
  <rect x="368" y="112" width="384" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="560" y="140" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#262626">$push history += { to:'SHIPPED' }</text>

  <line x1="774" y1="92" x2="824" y2="92" stroke="#b85a2b" stroke-width="3" marker-end="url(#mAt)"/>

  <rect x="830" y="18" width="272" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="966" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Honest MongoDB case</text>
  <text x="966" y="82" text-anchor="middle" font-size="17" fill="#333">No multi-doc txn needed</text>
  <text x="966" y="110" text-anchor="middle" font-size="17" fill="#333">Built-in replication &amp;</text>
  <text x="966" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">sharding (Chapter 7)</text>
</svg>`;

/* SVG 4: Silent fallout tracker — 903 -> 904 instead of 905 (Slide 9). */
const falloutSvg = () => `<svg viewBox="0 0 432 380" width="432" height="380" font-family="Arial">
  <rect x="4" y="4" width="424" height="372" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2.5"/>
  <text x="216" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Why the count stopped at 904</text>

  <rect x="22" y="52" width="388" height="48" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="216" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Before demo:  903 PAID orders</text>

  <rect x="22" y="114" width="388" height="74" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="38" y="142" font-size="18" font-weight="800" fill="#b85a2b">+ Order 9001  (status: 'PAID')</text>
  <text x="38" y="170" font-size="16" fill="#555">Orphan customer KH9999  →  +1 (904)</text>

  <rect x="22" y="202" width="388" height="88" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="38" y="230" font-size="18" font-weight="800" fill="#a52a1d">+ Order 9002  (stauts: 'PAID')</text>
  <text x="38" y="256" font-size="16" fill="#a52a1d">Typo + plain 120000  →  +0 (still 904!)</text>
  <text x="38" y="280" font-size="16" font-weight="700" fill="#c0392b">Invisible to every status query</text>

  <rect x="22" y="304" width="388" height="58" rx="8" fill="#c0392b"/>
  <text x="216" y="329" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Zero errors logged at write time</text>
  <text x="216" y="351" text-anchor="middle" font-size="16" fill="#fde2e0">Revenue report drifts weeks later</text>
</svg>`;

/* SVG 5: Scope of $jsonSchema validator vs SQL Foreign Key (Slide 11). */
const validatorSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs><marker id="mVal" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker></defs>
  <rect x="8" y="6" width="532" height="220" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="274" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">MongoDB $jsonSchema Validator</text>

  <rect x="22" y="52" width="202" height="156" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="123" y="79" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">orders (1 doc)</text>
  <text x="123" y="112" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">stauts: 'PAID'</text>
  <text x="123" y="140" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ Caught! (shape)</text>
  <text x="123" y="186" text-anchor="middle" font-size="16" fill="#666">Lesson 1.3</text>

  <line x1="228" y1="126" x2="374" y2="126" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5"/>
  <circle cx="301" cy="126" r="17" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="301" y="133" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">✗</text>
  <text x="301" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">cannot look</text>
  <text x="301" y="168" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">KH9999 passes</text>

  <rect x="378" y="52" width="144" height="156" rx="10" fill="#f5f5f5" stroke="#999" stroke-width="2"/>
  <text x="450" y="79" text-anchor="middle" font-size="18" font-weight="800" fill="#555">customers</text>
  <text x="450" y="118" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">KH0001</text>
  <text x="450" y="152" text-anchor="middle" font-size="16" fill="#888">(no KH9999)</text>

  <rect x="570" y="6" width="532" height="220" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="836" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">PostgreSQL Fixed Schema + Foreign Key</text>

  <rect x="588" y="52" width="214" height="156" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="695" y="79" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">orders</text>
  <text x="695" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">stauts → Rejected</text>
  <text x="695" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">KH9999 → Rejected</text>
  <text x="695" y="186" text-anchor="middle" font-size="16" fill="#666">both at write time</text>

  <line x1="806" y1="126" x2="922" y2="126" stroke="#336791" stroke-width="3.5" marker-end="url(#mVal)"/>
  <text x="864" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">FK check</text>
  <text x="864" y="152" text-anchor="middle" font-size="16" fill="#555">automatic</text>

  <rect x="930" y="52" width="154" height="156" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="1007" y="79" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">customers</text>
  <text x="1007" y="118" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">PK: KH0001</text>
  <text x="1007" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">verified by DB</text>
</svg>`;

/* SVG 6: Three questions before naming any product (Slide 14). */
const threeQSvg = () => {
  const cols = [
    {
      n: '1', t: 'What is read together?', sub: 'List screens & what each shows',
      m1: 'Shown together on most screens', m2: '→ candidate document',
      p1: 'Combined differently per screen', p2: '→ normalized tables',
    },
    {
      n: '2', t: 'What is shared?', sub: 'Data referenced by many records',
      m1: 'Stale copy is acceptable', m2: '(e.g. customer name in order)',
      p1: 'Must stay consistent everywhere', p2: '(e.g. balance across transfers)',
    },
    {
      n: '3', t: 'Who enforces rules?', sub: 'The database, or your code?',
      m1: 'App code & shape validators', m2: 'are sufficient for this data',
      p1: 'Wrong ref costs money or law', p2: '→ database must refuse it',
    },
  ];
  let s = `<svg viewBox="0 0 1110 332" width="1110" height="332" font-family="Arial">` +
    `<defs><marker id="m3q" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>`;
  cols.forEach((col, i) => {
    const x = i * 382;
    s += `<rect x="${x + 2}" y="6" width="342" height="320" rx="14" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2.5"/>`;
    s += `<circle cx="${x + 34}" cy="40" r="19" fill="#e08a1e"/>`;
    s += `<text x="${x + 34}" y="47" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">${col.n}</text>`;
    s += `<text x="${x + 64}" y="47" font-size="20" font-weight="800" fill="#262626">${col.t}</text>`;
    s += `<text x="${x + 173}" y="82" text-anchor="middle" font-size="16" fill="#666">${col.sub}</text>`;

    s += `<rect x="${x + 18}" y="100" width="310" height="96" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>`;
    s += `<text x="${x + 32}" y="126" font-size="17" font-weight="800" fill="#1f6b40">Leans MongoDB</text>`;
    s += `<text x="${x + 32}" y="153" font-size="16" fill="#333">${col.m1}</text>`;
    s += `<text x="${x + 32}" y="178" font-size="16" fill="#555">${col.m2}</text>`;

    s += `<rect x="${x + 18}" y="210" width="310" height="96" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>`;
    s += `<text x="${x + 32}" y="236" font-size="17" font-weight="800" fill="#245077">Leans PostgreSQL</text>`;
    s += `<text x="${x + 32}" y="263" font-size="16" fill="#333">${col.p1}</text>`;
    s += `<text x="${x + 32}" y="288" font-size="16" fill="#555">${col.p2}</text>`;

    if (i < 2) {
      s += `<line x1="${x + 346}" y1="166" x2="${x + 378}" y2="166" stroke="#b85a2b" stroke-width="3" marker-end="url(#m3q)"/>`;
    }
  });
  return s + '</svg>';
};

/* SVG 7: Senior proposal at kickoff — Hybrid vs Single DB (Slide 16). */
const kickoffSvg = () => `<svg viewBox="0 0 645 388" width="645" height="388" font-family="Arial">
  <rect x="4" y="4" width="637" height="142" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="34" font-size="19" font-weight="800" fill="#1f6b40">Option A — Hybrid (two focused stores)</text>
  <rect x="22" y="48" width="282" height="82" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="163" y="75" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">MongoDB</text>
  <text x="163" y="100" text-anchor="middle" font-size="16" fill="#333">Product catalogue</text>
  <text x="163" y="121" text-anchor="middle" font-size="16" fill="#666">(varied shapes)</text>
  <text x="322" y="97" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">+</text>
  <rect x="340" y="48" width="282" height="82" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="481" y="75" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">PostgreSQL</text>
  <text x="481" y="100" text-anchor="middle" font-size="16" fill="#333">Orders &amp; payments</text>
  <text x="481" y="121" text-anchor="middle" font-size="16" fill="#666">(FKs, ledger, ACID)</text>

  <text x="322" y="172" text-anchor="middle" font-size="17" font-weight="700" fill="#777">— OR (if you want one database) —</text>

  <rect x="4" y="188" width="637" height="122" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="24" y="218" font-size="19" font-weight="800" fill="#245077">Option B — Single Database (simpler ops)</text>
  <rect x="22" y="232" width="600" height="62" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="322" y="259" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">PostgreSQL: Orders &amp; Payments (tables + FK)</text>
  <text x="322" y="283" text-anchor="middle" font-size="16" fill="#555">+ Catalogue attributes stored in a JSONB column</text>

  <rect x="4" y="324" width="637" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="322" y="349" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Insist on two guardrails either way:</text>
  <text x="322" y="372" text-anchor="middle" font-size="16" fill="#333">1) $jsonSchema validator (1.3)  ·  2) Written query list (Ch. 3)</text>
</svg>`;

/* Thin-stroke icons for icards. */
const ico = {
  box: iconSvg('<path d="M12 2l9 4.5v11L12 22l-9-4.5v-11L12 2z"/><path d="M12 22V11M21 6.5L12 11 3 6.5"/>', '#2f7d4f'),
  shapes: iconSvg('<rect x="3" y="3" width="7" height="7" rx="1"/><circle cx="17.5" cy="6.5" r="3.5"/><path d="M14 14h7v7h-7z"/><path d="M6.5 14l3.5 7H3l3.5-7z"/>', '#2f7d4f'),
  scale: iconSvg('<rect x="2" y="3" width="20" height="6" rx="2"/><rect x="2" y="15" width="20" height="6" rx="2"/><path d="M6 6h.01M6 18h.01M12 9v6"/>', '#2f7d4f'),
  team: iconSvg('<circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75M21 21v-2a4 4 0 0 0-3-3.85"/>', '#2f7d4f'),
  money: iconSvg('<circle cx="12" cy="12" r="9"/><path d="M15 9.5a2.5 2.5 0 0 0-2.5-2.5h-1a2.5 2.5 0 0 0 0 5h1a2.5 2.5 0 0 1 0 5h-1A2.5 2.5 0 0 1 9 14.5M12 5v2m0 10v2"/>', '#c0392b'),
  graph: iconSvg('<circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="12" cy="19" r="2.5"/><path d="M7.5 5h9M6.2 7.2l4.8 9.6M17.8 7.2l-4.8 9.6"/>', '#c0392b'),
  chart: iconSvg('<path d="M3 3v18h18"/><path d="M7 15v3M12 10v8M17 6v12"/>', '#c0392b'),
  warn: iconSvg('<path d="M10.3 3.6L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>', '#c0392b'),
  db: iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>', '#b85a2b'),
  speed: iconSvg('<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>', '#336791'),
  shield: iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#336791'),
  ban: iconSvg('<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>', '#b85a2b'),
  doc: iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h4"/>', '#336791'),
};

export const slides = lamDeck({ chuong: 'Section 0 — Start here', bai: '0.1' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'MongoDB or PostgreSQL?',
    sub: 'When to choose MongoDB, and when not to —<br>proved with real queries on both databases.',
  },

  /* 2. Learning goals + opening myth */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `${box('The kickoff myth', '“Let’s use MongoDB — it’s faster and we don’t have to design the database.” <b>Both halves of that sentence are wrong.</b> By the end of this lesson you can prove why with real output.', 'do2')}
${steps([
  'Everyday mental model: <b>wardrobe with boxes</b> vs <b>filing cabinet</b>',
  '<b>Three real strengths</b> of MongoDB — run on CT Shop catalogue &amp; orders',
  '<b>Two silent bugs</b> MongoDB accepts that PostgreSQL 16 refuses immediately',
  'A <b>three-question framework</b> and <b>six-row decision table</b> for real apps',
  'Kickoff playbook for a team lead — and four classic <b>interview questions</b>',
])}
${box('', '<b>Real proof, zero hype:</b> every command and output in this lesson was run on <b>MongoDB</b> (CT Shop) and <b>PostgreSQL 16</b>.', 'lam')}`,
  },

  /* 3. Everyday analogy first */
  {
    t: 'Everyday picture: wardrobe vs filing cabinet',
    body: `${wardrobeSvg()}
${two(
  box('Wardrobe (MongoDB)', 'Each box holds one complete outfit (different sizes allowed). Grabbing one outfit is <b>instant</b> — updating every blue shirt means opening <b>every box</b>.', 'xanh'),
  box('Filing cabinet (PostgreSQL)', 'Separate drawers + an outfit card. Replacing all blue shirts hits <b>one drawer</b> — and the cabinet <b>refuses</b> a card pointing to nonexistent shirt #99.', 'lam'),
)}`,
  },

  /* 4. Technical definition after analogy */
  {
    t: 'From analogy to databases: Document vs Tables',
    body: `${modelSvg()}
${box('Neither is “faster” in general', 'Each database is fast at what its <b>shape makes cheap</b>. MongoDB stores one <b>aggregate</b> (an order with its items and history) together for single-step reads and writes; PostgreSQL normalizes shared data into tables guarded by <b>foreign keys</b>.', 'lam')}`,
  },

  /* 5. Strength 1/3: Varied shapes */
  {
    t: 'Where MongoDB shines (1/3): varied shapes',
    body: `${two(
      cot(
        `<div style="display:flex;flex-direction:column;gap:6px">${runMongo(
          `db.products.aggregate([
  { $group: { _id: '$category',
              soSP: { $sum: 1 } } },
  { $sort: { _id: 1 } }
])`,
          `[
  { _id: 'accessory', soSP: 8 },
  { _id: 'book', soSP: 8 },
  { _id: 'course', soSP: 32 },
  { _id: 'laptop', soSP: 8 },
  { _id: 'shirt', soSP: 4 }
]`,
          { title: 'ctshop · 5 product kinds' },
        )}</div>`,
        `<p style="font-size:17px;margin:0;color:#404040"><b>5 kinds</b> in ${c('products')}: books use ${c('author')}/${c('pages')}; accessories use ${c('warrantyMonths')}/${c('wireless')}.</p>`,
      ),
      cot(
        `<div style="display:flex;flex-direction:column;gap:6px">${runMongo(
          `db.products.findOne({ category: 'book' },
  { _id: 0, name: 1, author: 1, pages: 1, tags: 1 })`,
          `{
  name: 'Clean Code',
  author: 'Robert C. Martin',
  pages: 464,
  tags: [ 'career', 'advanced' ]
}`,
          { title: 'ctshop · book document' },
        )}</div>`,
        `<div style="display:flex;flex-direction:column;gap:6px">${runMongo(
          `db.products.findOne({ category: 'accessory' },
  { _id: 0, name: 1, warrantyMonths: 1, wireless: 1 })`,
          `{ name: 'Chuột không dây', warrantyMonths: 6, wireless: true }`,
          { title: 'ctshop · accessory document' },
        )}</div>`,
      ),
      'r46',
    )}
${box('In SQL', 'You must pick a wide table full of NULLs, one table per kind, an EAV table, or a PostgreSQL ' + c('JSONB') + ' column (compared in PostgreSQL 17.3).', 'lam')}`,
  },

  /* 6. Strength 2/3: Querying inside arrays */
  {
    t: 'Where MongoDB shines (2/3): querying inside arrays',
    body: `${runMongo(
      `db.products.find(
  { variants: { $elemMatch: { size: 'M', stock: { $gte: 20 } } } },
  { _id: 0, name: 1, 'variants.$': 1 }
)`,
      `[
  {
    name: 'Áo polo CT',
    variants: [ { size: 'M', color: 'đen', stock: 28 } ]
  },
  {
    name: 'Áo khoác gió CT',
    variants: [ { size: 'M', color: 'đen', stock: 22 } ]
  }
]`,
      { hl: [2, 3], hlOut: [4, 8], title: 'ctshop · mongosh' },
    )}
${two(
  box('$elemMatch', 'Checks that ' + c("size: 'M'") + ' and ' + c('stock >= 20') + ' hold on the <b>same</b> variant element — not across two different elements.', 'xanh'),
  box("Positional projection 'variants.$'", 'Returns <b>only the matching variant</b> instead of every size/color stored in the shirt’s array.', 'lam'),
)}`,
  },

  /* 7. Strength 3/3: Atomic aggregate updates */
  {
    t: 'Where MongoDB shines (3/3): atomic updates',
    body: `${runMongo(
      `db.orders.updateOne(
  { _id: 2, status: 'PAID' },
  { $set:  { status: 'SHIPPED' },
    $push: { history: { at: new Date('2026-11-24T08:00:00Z'), to: 'SHIPPED' } } }
)`,
      `{
  acknowledged: true,
  insertedId: null,
  matchedCount: 1,
  modifiedCount: 1,
  upsertedCount: 0
}`,
      { hl: [2, 3, 4], hlOut: [4, 5], title: 'ctshop · mongosh' },
    )}
${atomicSvg()}`,
  },

  /* 8. Where MongoDB stays silent: two classic bugs */
  {
    t: 'Where MongoDB stays silent: two classic bugs',
    body: `${runMongo(
      `// Bug 1: customer 'KH9999' does not exist
db.orders.insertOne({ _id: 9001, customerId: 'KH9999',
  status: 'PAID', items: [], total: NumberDecimal('0') })`,
      `{ acknowledged: true, insertedId: 9001 }`,
      { hl: [2], hlOut: [1], title: 'ctshop · orphan insert' },
    )}
${runMongo(
      `// Bug 2: typo 'stauts' + plain number instead of Decimal128
db.orders.insertOne({ _id: 9002, customerId: 'KH0001',
  stauts: 'PAID', items: [], total: 120000 })`,
      `{ acknowledged: true, insertedId: 9002 }`,
      { hl: [3], hlOut: [1], title: 'ctshop · typo + type drift' },
    )}
${two(
  box('Silent orphan (_id: 9001)', 'Customer ' + c('KH9999') + ' does not exist anywhere in ' + c('customers') + '. MongoDB accepted the order with zero complaints.', 'do2'),
  box('Silent typo & type drift (_id: 9002)', c('stauts') + ' became a new field and ' + c('total') + ' became a plain number while every other order uses ' + c('Decimal128') + '.', 'do2'),
)}`,
  },

  /* 9. The silent fallout: 904 instead of 905 */
  {
    t: 'The silent fallout: 904 instead of 905',
    body: `${two(
      cot(
        runMongo(
          `db.orders.countDocuments({ status: 'PAID' })`,
          `904`,
          { hlOut: [1], title: 'ctshop · count paid orders' },
        ),
        runMongo(
          `db.orders.find({ _id: { $gte: 9001 } },
  { _id: 1, customerId: 1, status: 1, stauts: 1, total: 1 })`,
          `[
  {
    _id: 9001,
    customerId: 'KH9999',
    status: 'PAID',
    total: Decimal128('0')
  },
  { _id: 9002, customerId: 'KH0001', stauts: 'PAID', total: 120000 }
]`,
          { hlOut: [8], title: 'ctshop · inspect inserted orders' },
        ),
      ),
      falloutSvg(),
      'r64',
    )}
${box('', '<b>903 → 904, not 905:</b> order 9002 is invisible to every ' + c('status') + ' query and its ' + c('total') + ' is a plain number instead of ' + c('Decimal128') + ' — weeks later the revenue report is off.', 'do2')}`,
  },

  /* 10. Exact same two inserts in PostgreSQL 16 */
  {
    t: 'The same two inserts in PostgreSQL 16',
    body: `${sql(`CREATE TABLE customers (id text PRIMARY KEY);
CREATE TABLE orders (
  id int PRIMARY KEY,
  customer_id text NOT NULL REFERENCES customers(id),
  status text NOT NULL CHECK (status IN ('PENDING','PAID','SHIPPED','CANCELLED'))
);
INSERT INTO customers VALUES ('KH0001');
INSERT INTO orders VALUES (9001, 'KH9999', 'PAID');
INSERT INTO orders (id, customer_id, stauts) VALUES (9002, 'KH0001', 'PAID');`, { sm: true, hl: [4, 8, 9] })}
${psql(`ERROR:  insert or update on table "orders" violates foreign key constraint "orders_customer_id_fkey"
DETAIL:  Key (customer_id)=(KH9999) is not present in table "customers".
ERROR:  column "stauts" of relation "orders" does not exist
LINE 1: INSERT INTO orders (id, customer_id, stauts) VALUES (9002, '...
                                             ^`, { sm: true, hl: [1, 3], title: 'psql (PostgreSQL 16) — mgo-pg' })}
${box('Caught at write time', 'PostgreSQL refuses both immediately with exact messages. In MongoDB, ' + c('$jsonSchema') + ' (Lesson 1.3) catches the ' + c('stauts') + ' typo — but there are <b>no foreign keys, ever</b>.', 'xanh')}`,
  },

  /* 11. Trap: $jsonSchema validator != foreign key */
  {
    t: 'Trap: "$jsonSchema validator = foreign key"',
    body: `${validatorSvg()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>“Adding a ${c('$jsonSchema')} validator gives us foreign-key safety.”</b></p><p style="font-size:19px;margin:8px 0 0">A validator only checks the <b>shape of one document</b> (field names, types, required keys). It cannot look into another collection.</p>`,
  `<p style="font-size:20px;margin:0"><b>${c("customerId: 'KH9999'")} passes every validator.</b></p><p style="font-size:19px;margin:8px 0 0">Use ${c('$jsonSchema')} to catch typos and type drift (Lesson 1.3). Referential integrity across collections stays <b>your application’s job</b>.</p>`,
  '✗ Common trap',
  '✓ Reality',
)}`,
  },

  /* 12. When to choose MongoDB */
  {
    t: 'When to choose MongoDB',
    body: `${icards([
      [ico.box, 'Aggregates read as a whole', 'An order with its lines, a blog post with bounded comments, a user profile with preferences, a device with latest readings.'],
      [ico.shapes, 'Varied & evolving shapes', 'Product catalogues, CMS content, form builders, and event payloads from many sources where fields differ per record.'],
      [ico.scale, 'Outgrowing one machine', 'Write volume or data size will exceed a single server, and you want <b>built-in replication and sharding</b> (Chapter 7).'],
      [ico.team, 'Team operational strength', 'Your team already runs MongoDB well — backups, monitoring, upgrades. Operational experience is a real factor.'],
    ], 2, { fs: 20 })}
${box('The honest rule', 'Choose MongoDB when <b>the unit you read and write together is stored together</b>, shapes vary per record, or horizontal sharding is a real requirement.', 'xanh')}`,
  },

  /* 13. When NOT to choose MongoDB */
  {
    t: '…and when NOT to choose MongoDB',
    body: `${icards([
      [ico.money, 'Money & ledgers', 'Balances, payments, stock movements that must reconcile. MongoDB has transactions, yet nothing stops a bug from writing an orphan.'],
      [ico.graph, 'Highly connected data', 'Students–classes–teachers–rooms–schedules, permissions. Every join becomes ' + c('$lookup') + ' or extra queries.'],
      [ico.chart, 'Ad-hoc BI & SQL reports', 'Analysts who know SQL running flexible queries across many entities.'],
    ], 3, { fs: 18 })}
${icards([
      [ico.warn, '“So we don’t have to design” (worst reason)', 'MongoDB needs <b>more</b> design up front because the schema follows your queries (Chapter 3). Skipping design gives you the ' + c('stauts') + ' bug at scale.'],
      [ico.db, 'Small app + one flexible column', 'If PostgreSQL + one ' + c('JSONB') + ' column already covers the varied attributes, running <b>one</b> database is cheaper than two.'],
    ], 2, { fs: 19 })}
${box('Default safely', 'When <b>constraints, joins, or strict reconciliation</b> matter, start with PostgreSQL — add MongoDB only when the data shape truly calls for it.', 'do2')}`,
  },

  /* 14. Three questions before naming any product */
  {
    t: 'Three questions before naming any product',
    body: `${threeQSvg()}
${box('Before you pick a brand', 'Answer these three questions about your <b>screens, shared data, and integrity risk</b> first — the database choice usually becomes obvious.', 'lam')}`,
  },

  /* 15. Decision table + using both */
  {
    t: 'The decision table — and using both',
    body: `${bang(
      ['Question', 'Leans MongoDB', 'Leans PostgreSQL'],
      [
        ['Main unit read as one whole?', 'Yes — order + lines, post + comments', 'No — pieces combined differently per screen'],
        ['Records have very different fields?', 'Yes, and they change often', 'Mostly the same columns'],
        ['Same data shared by many records?', 'Rarely, or a copy is acceptable', 'Often, and must stay consistent everywhere'],
        ['Must DB reject invalid references?', 'App can enforce it', 'Yes — money, inventory, legal records'],
        ['Who writes reports?', 'Developers, known queries', 'Analysts, ad-hoc SQL'],
        ['Will one server be too small?', 'Likely — sharding built in', 'Not for years — one good server goes far'],
      ],
      { crit: true, co: 18 },
    )}
${box('Most real systems use both', '<b>cuongthai.com</b> runs on PostgreSQL (courses, users, payments are connected relational data); a high-volume event or activity log is where MongoDB fits. Read <b>PostgreSQL 17.3</b> (Docs vs JSONB) and <b>17.4</b> (4-family decision tree).', 'lam')}`,
  },

  /* 16. At work: kickoff playbook */
  {
    t: 'At work: "just use Mongo, no need to design"',
    body: `${two(
      `<div style="font-size:20px">${steps([
        '<b>Do not argue brands</b> when a team lead says this at kickoff.',
        '<b>Ask the 3 questions:</b> what is read together, shared, and reported?',
        '<b>Propose clear options:</b> hybrid (Option A) or PostgreSQL + JSONB (Option B).',
        '<b>Insist on guardrails:</b> validator (1.3) and written query list (Ch. 3).',
      ])}</div>`,
      kickoffSvg(),
      'r46',
    )}
${box('That is what a senior says', 'Calm questions + concrete options + written guardrails beat a brand debate every time.', 'xanh')}`,
  },

  /* 17. What an interviewer will ask */
  {
    t: 'What an interviewer will ask',
    body: `${icards([
      [ico.speed, '“Is MongoDB faster than PostgreSQL?”', 'Wrong question. Reading one embedded aggregate is 1 lookup in MongoDB; combining many related entities is usually cheaper in PostgreSQL. <b>Measure with your access pattern.</b>'],
      [ico.shield, '“How do you keep referential integrity?”', 'Design so references are rare (embed what belongs together); validate in the app or a transaction; run periodic orphan-check aggregations; use ' + c('$jsonSchema') + ' for shape.'],
      [ico.ban, '“When would you NOT use MongoDB?”', 'A payment ledger, or highly connected data with ad-hoc reporting. State the reason clearly: <b>database constraints and joins</b>.'],
      [ico.doc, '“What does schemaless mean?”', 'Not “no schema”: the schema lives in your <b>code and queries</b> instead of the DB. MongoDB calls it a <b>flexible schema</b>, and can enforce one with validation.'],
    ], 2, { fs: 18 })}
${box('Interview tip', 'Frame every answer around <b>access patterns, constraints, and real trade-offs</b> — never hype.', '')}`,
  },

  /* 18. Practice (25 minutes) */
  {
    t: 'Practice: choose the right database',
    giua: true,
    body: `${bang(
      ['System', 'Suggested choice', 'Reason (citing the decision table)'],
      [
        ['(a) University course registration', '<b>PostgreSQL</b>', 'Highly connected (students, classes, schedules); DB constraints matter'],
        ['(b) IoT: 10,000 sensors every 10s', '<b>MongoDB</b> (or TSDB)', 'Huge write volume, simple shape, sharding (time series, Lesson 10.5)'],
        ['(c) Recipe site (varied sections)', '<b>MongoDB</b> (or PG + JSONB)', 'Varied shapes read as one whole recipe'],
        ['(d) Wallet (top-ups & transfers)', '<b>PostgreSQL</b>', 'Money — must reconcile; foreign keys and constraints required'],
      ],
      { crit: true, co: 19 },
    )}
${box('Plus two quick checks (25-minute practice)', '<b>Q2 — Why 904 instead of 905?</b> Order 9002 has ' + c('stauts') + ', so ' + c("{ status: 'PAID' }") + ' does not match it; MongoDB accepted the unknown field because no validator was defined.<br><b>Q3 — Ask the team lead:</b> “Which screens read which data together, what is shared, and who writes reports?”', 'xanh')}`,
  },

  /* 19. Five key terms */
  {
    t: 'Five key terms to remember',
    body: `${bang(
      ['Term', 'Meaning'],
      [
        ['Aggregate', 'A cluster of data read and changed as one unit (an order with its lines) — the natural size of a MongoDB document.'],
        ['Foreign key', 'A SQL constraint that rejects a reference to a row that does not exist. MongoDB has none.'],
        ['Orphan', 'A record pointing to something that does not exist, like an order for customer ' + c('KH9999') + '.'],
        ['Flexible schema', 'Documents in one collection may have different fields; validation is optional (not “no schema”).'],
        ['Referential integrity', 'Every reference points to something real — enforced by SQL, or by your code in MongoDB.'],
      ],
      { crit: true, co: 20 },
    )}
${box('Where these return', '<b>Lesson 1.3</b> adds ' + c('$jsonSchema') + ' validation · <b>Chapter 3</b> models aggregates from queries · <b>Chapter 7</b> adds replication &amp; sharding.', 'lam')}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why is “MongoDB is faster and needs no design” wrong on <b>both</b> halves?</li>
<li>Does a ${c('$jsonSchema')} validator stop orphan orders like ${c("customerId: 'KH9999'")}? Why or why not?</li>
<li>Your team needs both a <b>payment ledger</b> and a <b>varied product catalogue</b>. What database setup would you propose?</li>
</ol>
${box('Answers', '1) Neither DB is faster overall — each wins on its own access pattern; MongoDB needs <b>more</b> up-front design because schema follows queries. 2) <b>No</b> — a validator checks only one document’s shape and cannot inspect another collection. 3) PostgreSQL for payments (constraints, FKs, reconciliation) and MongoDB — or PostgreSQL + ' + c('JSONB') + ' — for the varied catalogue.', 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li><b>MongoDB is natural</b> for aggregates read as a whole, varied shapes, queries inside arrays, and built-in sharding</li>
<li><b>It silently accepts</b> orphans and typo fields; PostgreSQL rejects both at write time — validation fixes typos, nothing gives you foreign keys</li>
<li><b>Avoid MongoDB</b> for ledgers, highly connected data, ad-hoc SQL reporting, or “skipping design”</li>
<li><b>Real systems often use both</b> — decide per subsystem using the three questions and the decision table</li>
</ul>
${box('Next & Practice', 'Next in Section 0: install MongoDB 8.0 &amp; <b>mongosh</b> and load CT Shop — then dive into <b>Lesson 1.3</b> (' + c('$jsonSchema') + ') and <b>Chapter 3</b> (Schema Design) on <b>cuongthai.com/courses/mongodb</b>.', 'lam')}`,
  },
]);
