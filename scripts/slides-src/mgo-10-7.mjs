/**
 * mgo-10-7 — MongoDB · Chapter 10 · Lesson 10.7 "Lab: the 14:03 accidental delete — restore with zero order loss".
 * Source: ngu-canh/bai-web.html (MongoDB 8.0, mgo-lab replica set). All code & terminal outputs verbatim from source.
 */
import { lamDeck, sql, term, bang, two, box, steps, icards, iconSvg, vsd, cap } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-10-7',
  code: 'MGO 10.7',
  title: 'Lab: the 14:03 accidental delete',
  sub: 'Restore lab10.orders with zero order loss — PITR on a scratch server',
};

const bash = (src, opts = {}) => sql(src, { lang: 'bash', sm: true, ...opts });

/* SVG 1 — Everyday analogy: pages torn out of a live shop ledger. */
const ledgerAnalogy = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs><marker id="la1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  <marker id="la2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <g>
    <rect x="8" y="12" width="306" height="252" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
    <text x="161" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Safe copies on hand</text>
    <rect x="24" y="66" width="128" height="122" rx="10" fill="#fff" stroke="#336791" stroke-width="2.2"/>
    <text x="88" y="108" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">02:00</text>
    <text x="88" y="134" text-anchor="middle" font-size="17" fill="#333">photocopy</text>
    <text x="88" y="164" text-anchor="middle" font-size="16" fill="#666">full book</text>
    <rect x="166" y="66" width="132" height="122" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.2"/>
    <text x="232" y="108" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Day log</text>
    <text x="232" y="134" text-anchor="middle" font-size="17" fill="#333">every write</text>
    <text x="232" y="164" text-anchor="middle" font-size="16" fill="#666">in order</text>
    <text x="161" y="232" text-anchor="middle" font-size="16" fill="#245077" font-weight="700">backup + oplog = time machine</text>
  </g>
  <line x1="316" y1="138" x2="364" y2="138" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#la1)"/>
  <g>
    <rect x="370" y="12" width="296" height="252" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3" stroke-dasharray="8 5"/>
    <text x="518" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Separate side desk</text>
    <rect x="392" y="66" width="252" height="122" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.2"/>
    <text x="518" y="102" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Rebuild book to 14:02</text>
    <text x="518" y="132" text-anchor="middle" font-size="16" fill="#555">stop right before the tear</text>
    <text x="518" y="166" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">pull ONLY missing pages</text>
    <text x="518" y="232" text-anchor="middle" font-size="16" fill="#9a4a12" font-weight="700">live shop never pauses</text>
  </g>
  <line x1="670" y1="138" x2="768" y2="138" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#la2)"/>
  <text x="720" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">insert</text>
  <text x="720" y="164" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">gap only</text>
  <g>
    <rect x="774" y="12" width="328" height="252" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
    <text x="938" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Live counter ledger</text>
    <rect x="790" y="66" width="94" height="122" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2" stroke-dasharray="5 4"/>
    <text x="837" y="114" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Torn out</text>
    <text x="837" y="140" text-anchor="middle" font-size="16" fill="#a52a1d">at 14:03</text>
    <text x="837" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">refilled</text>
    <rect x="892" y="66" width="94" height="122" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
    <text x="939" y="118" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">Intact</text>
    <text x="939" y="144" text-anchor="middle" font-size="16" fill="#555">orders</text>
    <rect x="994" y="66" width="94" height="122" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.2"/>
    <text x="1041" y="118" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">New</text>
    <text x="1041" y="144" text-anchor="middle" font-size="16" fill="#555">after 14:03</text>
    <text x="938" y="232" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">missing back · new untouched</text>
  </g>
</svg>`;

/* SVG 2 — The 14:03 incident timeline (4 phases). */
const incidentTimeline = () => {
  const items = [
    { k: '02:00', t: 'Full backup', l1: 'mongodump --oplog', l2: '3,000 orders', b: 'saved to /goc', m: '#336791', bg: '#eef4fa', mono: true },
    { k: '02:00–14:03', t: 'Phase a (live)', l1: '+100 new orders', l2: '200 status updates', b: 'in oplog, NOT backup', m: '#2f7d4f', bg: '#f1f9f4' },
    { k: '14:03', t: 'Wrong deleteMany', l1: 'ran on lab10.orders', l2: 'ngay &lt; 2026-10-20', b: '−1,120 orders gone!', m: '#c0392b', bg: '#fdf0ee' },
    { k: 'After 14:03', t: 'Phase b (live)', l1: '+60 new orders', l2: '90 hit · 60 missed', b: 'must survive recovery', m: '#e08a1e', bg: '#fff7ef' },
  ];
  const bw = 256, gap = 22;
  let s = `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">`;
  s += `<line x1="40" y1="54" x2="1055" y2="54" stroke="#b85a2b" stroke-width="5" stroke-linecap="round"/>`;
  s += `<path d="M1055,43 L1078,54 L1055,65 z" fill="#b85a2b"/>`;
  items.forEach((it, i) => {
    const x = 10 + i * (bw + gap), cx = x + bw / 2;
    s += `<circle cx="${cx}" cy="54" r="12" fill="#fff" stroke="${it.m}" stroke-width="4.5"/>`;
    s += `<text x="${cx}" y="28" text-anchor="middle" font-size="20" font-weight="800" fill="${it.m}">${it.k}</text>`;
    s += `<line x1="${cx}" y1="66" x2="${cx}" y2="88" stroke="${it.m}" stroke-width="3"/>`;
    s += `<rect x="${x}" y="88" width="${bw}" height="174" rx="12" fill="${it.bg}" stroke="${it.m}" stroke-width="2.5"/>`;
    s += `<text x="${cx}" y="122" text-anchor="middle" font-size="20" font-weight="800" fill="${it.m}">${it.t}</text>`;
    s += `<text x="${cx}" y="156" text-anchor="middle" font-size="17" fill="#333"${it.mono ? ' font-family="Menlo,monospace"' : ''}>${it.l1}</text>`;
    s += `<text x="${cx}" y="186" text-anchor="middle" font-size="17" fill="#555">${it.l2}</text>`;
    s += `<rect x="${x + 16}" y="206" width="${bw - 32}" height="38" rx="8" fill="#fff" stroke="${it.m}" stroke-width="1.5"/>`;
    s += `<text x="${cx}" y="231" text-anchor="middle" font-size="16" font-weight="700" fill="${it.m}">${it.b}</text>`;
  });
  return s + '</svg>';
};

/* SVG 3 — Anatomy of all 3,160 orders & fingerprint grader. */
const orderAnatomy = () => {
  const segs = [
    { x: 10, w: 312, m: '#c0392b', bg: '#fdf0ee', top: '1,120 deleted', l1: 'ngay &lt; 2026-10-20', l2: 'gone from prod at 14:03', tgt: 'Target: state at 14:02:59', sub: '(includes phase a edits)' },
    { x: 332, w: 378, m: '#336791', bg: '#eef4fa', top: '1,880 survived', l1: 'ngay &gt;= 2026-10-20', l2: 'never deleted in prod', tgt: 'Target: live state now', sub: '(includes phase a &amp; b edits)' },
    { x: 720, w: 192, m: '#2f7d4f', bg: '#f1f9f4', top: '100 phase a', l1: '_id 3001..3100', l2: '02:00–14:03', tgt: 'Target: live now', sub: '(not in 02:00 dump)' },
    { x: 922, w: 178, m: '#e08a1e', bg: '#fff7ef', top: '60 phase b', l1: '_id 3101..3160', l2: 'after 14:03', tgt: 'Target: live now', sub: '(not on scratch)' },
  ];
  let s = `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">`;
  segs.forEach((g) => {
    const cx = g.x + g.w / 2;
    s += `<rect x="${g.x}" y="10" width="${g.w}" height="48" rx="9" fill="${g.m}"/>`;
    s += `<text x="${cx}" y="41" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">${g.top}</text>`;
    s += `<line x1="${cx}" y1="58" x2="${cx}" y2="76" stroke="${g.m}" stroke-width="2.5"/>`;
    s += `<rect x="${g.x}" y="76" width="${g.w}" height="134" rx="10" fill="${g.bg}" stroke="${g.m}" stroke-width="2.2"/>`;
    s += `<text x="${cx}" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">${g.l1}</text>`;
    s += `<text x="${cx}" y="132" text-anchor="middle" font-size="16" fill="#555">${g.l2}</text>`;
    s += `<text x="${cx}" y="164" text-anchor="middle" font-size="16" font-weight="800" fill="${g.m}">${g.tgt}</text>`;
    s += `<text x="${cx}" y="190" text-anchor="middle" font-size="16" fill="#555">${g.sub}</text>`;
  });
  s += `<rect x="10" y="228" width="1090" height="56" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>`;
  s += `<text x="555" y="263" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">lab10-cham.sh: compares _id + md5(EJSON) on all 3,160 orders → 0 missing · 0 extra · 0 wrong</text>`;
  return s + '</svg>';
};

/* SVG 4 — 4-step PITR recovery architecture. */
const pitrArch = () => `<svg viewBox="0 0 1110 365" width="1110" height="365" font-family="Arial">
  <defs>
    <marker id="pa1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="pa2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="pa3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="18" width="254" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="135" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">02:00 Backup (/goc)</text>
  <text x="135" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">mongodump --oplog</text>
  <text x="135" y="108" text-anchor="middle" font-size="16" fill="#555">3,000 orders + snapshot</text>
  <text x="135" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">read base ts via bsondump</text>

  <rect x="8" y="186" width="254" height="160" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="135" y="218" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Production (mgo-lab)</text>
  <text x="135" y="248" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">local.oplog.rs</text>
  <text x="135" y="276" text-anchor="middle" font-size="16" fill="#555">lab10.orders: 2,040 live</text>
  <text x="135" y="304" text-anchor="middle" font-size="16" fill="#555">export oplog + live _ids</text>
  <text x="135" y="330" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">stays online, untouched</text>

  <rect x="336" y="10" width="404" height="344" rx="14" fill="#f8fcf9" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="538" y="40" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Scratch mgo-l10kp · --network none · 2 GB</text>

  <rect x="356" y="56" width="364" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="538" y="86" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">3a. mongorestore --oplogReplay /goc</text>
  <text x="538" y="114" text-anchor="middle" font-size="16" fill="#555">full instance restored → 3,000 orders</text>

  <line x1="538" y1="132" x2="538" y2="156" stroke="#b85a2b" stroke-width="3" marker-end="url(#pa2)"/>

  <rect x="356" y="160" width="364" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="538" y="190" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">3b. --oplogReplay --oplogLimit ts</text>
  <text x="538" y="218" text-anchor="middle" font-size="16" fill="#555">stops before delete → 3,100 orders (14:02)</text>

  <line x1="538" y1="236" x2="538" y2="260" stroke="#2f7d4f" stroke-width="3" marker-end="url(#pa3)"/>

  <rect x="356" y="264" width="364" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="538" y="294" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">4a. $nin live _ids → can_tra_lai</text>
  <text x="538" y="322" text-anchor="middle" font-size="16" fill="#555">exact diff = 1,120 missing orders</text>

  <line x1="262" y1="92" x2="350" y2="92" stroke="#336791" stroke-width="3" marker-end="url(#pa1)"/>
  <text x="299" y="82" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">02:00</text>

  <line x1="262" y1="220" x2="350" y2="198" stroke="#b85a2b" stroke-width="3" marker-end="url(#pa2)"/>
  <text x="299" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1 &amp; 2</text>

  <line x1="262" y1="302" x2="350" y2="302" stroke="#b85a2b" stroke-width="3" marker-end="url(#pa2)"/>
  <text x="299" y="292" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">_ids</text>

  <path d="M720,302 L796,302 L796,182 L846,182" fill="none" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#pa3)"/>
  <text x="796" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">4b. insert</text>
  <text x="796" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">only</text>

  <rect x="852" y="84" width="250" height="196" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="977" y="120" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Production (mgo-lab)</text>
  <text x="977" y="154" text-anchor="middle" font-size="17" fill="#333">2,040 live (untouched)</text>
  <text x="977" y="182" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">+ 1,120 inserted</text>
  <line x1="880" y1="198" x2="1074" y2="198" stroke="#2f7d4f" stroke-width="2"/>
  <text x="977" y="232" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">3,160 / 3,160 exact</text>
  <text x="977" y="260" text-anchor="middle" font-size="16" fill="#555">no --drop · 0 overwritten</text>
</svg>`;

/* SVG 5 — Oplog window check: continuous chain vs rolled-over gap. */
const oplogWindow = () => `<svg viewBox="0 0 1110 186" width="1110" height="186" font-family="Arial">
  <rect x="6" y="8" width="1098" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="42" font-size="18" font-weight="800" fill="#1f6b40">Window OK</text>
  <text x="24" y="66" font-size="16" fill="#555">PITR succeeds</text>
  <rect x="172" y="34" width="644" height="32" rx="6" fill="#2f7d4f"/>
  <line x1="226" y1="18" x2="226" y2="74" stroke="#336791" stroke-width="3.5"/>
  <circle cx="226" cy="50" r="6" fill="#fff" stroke="#336791" stroke-width="3"/>
  <text x="236" y="28" font-size="16" font-weight="700" fill="#245077">02:00 backup ts</text>
  <text x="526" y="56" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">local.oplog.rs covers 02:00 → 14:03 → now (264K)</text>
  <text x="836" y="42" font-size="17" font-weight="800" fill="#1f6b40">Continuous chain</text>
  <text x="836" y="66" font-size="16" fill="#555">all 100 phase-a orders safe</text>

  <rect x="6" y="100" width="1098" height="78" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="24" y="134" font-size="18" font-weight="800" fill="#a52a1d">Too short</text>
  <text x="24" y="158" font-size="16" fill="#555">data loss</text>
  <line x1="226" y1="110" x2="226" y2="166" stroke="#336791" stroke-width="3.5"/>
  <text x="236" y="120" font-size="16" font-weight="700" fill="#245077">02:00 backup ts</text>
  <rect x="226" y="126" width="234" height="32" rx="6" fill="#c0392b" fill-opacity=".18" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="343" y="148" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">GAP: overwritten!</text>
  <rect x="462" y="126" width="354" height="32" rx="6" fill="#336791"/>
  <text x="639" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">oldest oplog entry → now</text>
  <text x="836" y="134" font-size="17" font-weight="800" fill="#a52a1d">Broken chain</text>
  <text x="836" y="158" font-size="16" fill="#555">writes in gap cannot replay</text>
</svg>`;

/* SVG 6 — Phase b's 150 updates: 90 hits vs 60 matched-0 misses. */
const matchedZeroFlow = () => `<svg viewBox="0 0 1110 254" width="1110" height="254" font-family="Arial">
  <defs>
    <marker id="mz1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mz2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mz3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="66" width="250" height="122" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="135" y="102" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Phase b (after 14:03)</text>
  <text x="135" y="134" text-anchor="middle" font-size="19" font-weight="700" fill="#333">150 updateOne calls</text>
  <text x="135" y="164" text-anchor="middle" font-size="16" fill="#555">staff updating statuses</text>

  <line x1="260" y1="108" x2="344" y2="62" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mz1)"/>
  <line x1="260" y1="146" x2="344" y2="192" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mz2)"/>

  <rect x="350" y="12" width="340" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="520" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">90 updates → matchedCount: 1</text>
  <text x="520" y="74" text-anchor="middle" font-size="16" fill="#555">hit surviving orders in mgo-lab</text>
  <text x="520" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">applied in DB + recorded in oplog</text>

  <line x1="690" y1="64" x2="754" y2="64" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mz1)"/>

  <rect x="760" y="12" width="340" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="930" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Already live in production</text>
  <text x="930" y="76" text-anchor="middle" font-size="16" fill="#555">insert-only merge never overwrites</text>
  <text x="930" y="100" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">them → 100% preserved</text>

  <rect x="350" y="138" width="340" height="104" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="520" y="172" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">60 updates → matchedCount: 0</text>
  <text x="520" y="200" text-anchor="middle" font-size="16" fill="#555">target order was already deleted</text>
  <text x="520" y="226" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">silent no-op — NOT in oplog!</text>

  <line x1="690" y1="190" x2="754" y2="190" stroke="#336791" stroke-width="3.5" marker-end="url(#mz3)"/>

  <rect x="760" y="138" width="340" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="930" y="174" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Not in restored orders (correct!)</text>
  <text x="930" y="202" text-anchor="middle" font-size="16" fill="#555">list 60 attempts from app logs</text>
  <text x="930" y="226" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">so staff can review &amp; redo them</text>
</svg>`;

/* Clean 24x24 line icons for icards. */
const icSearch = iconSvg('<circle cx="11" cy="11" r="7"/><path d="M20 20l-4.2-4.2"/><path d="M11 8v3l2 1.5"/>', '#336791');
const icShield = iconSvg('<path d="M12 3l8 3v6c0 5-3.4 8.2-8 9-4.6-.8-8-4-8-9V6l8-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icMerge = iconSvg('<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M8.5 7.2L15.5 11"/><path d="M8.5 16.8L15.5 13"/>', '#e08a1e');
const icClip = iconSvg('<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2"/><path d="M9 11l2 2 4-4"/><path d="M9 16h6"/>', '#b85a2b');
const icLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#336791', 38);
const icCheck = iconSvg('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>', '#2f7d4f', 38);
const icDrill = iconSvg('<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/><path d="M12 7v5l3 2"/>', '#e08a1e', 38);
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>', '#336791');
const icEdit = iconSvg('<path d="M4 20h4l11-11-4-4L4 16v4z"/><path d="M13 7l4 4"/>', '#e08a1e');
const icGauge = iconSvg('<path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.5"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 10 — Operations', bai: '10.7' }, [
  {
    cover: true,
    t: 'Lab: the 14:03<br>accidental delete',
    sub: 'Restore lab10.orders with zero order loss —<br>PITR on a scratch server, verified by an automatic grader.',
  },

  {
    t: 'What you will practice in this lab',
    body: `
<p style="margin:0;font-size:23px">The Lesson 10.1 incident made real and graded by a script: the shop stayed open after 14:03, and <b>all 3,160 orders</b> must end up exact.</p>
${icards([
  [icSearch, 'Pinpoint in the oplog', 'Find the exact <b>Timestamp(t:i)</b> of the accidental <code class="i">deleteMany</code> — never guess a wall-clock second.'],
  [icShield, 'Scratch PITR replay', 'Rebuild 14:02:59 inside an isolated container (<code class="i" style="white-space:nowrap">--network none</code>, 2&nbsp;GB) without touching production.'],
  [icMerge, 'Insert-only recovery', 'Copy back only the <b>1,120 deleted orders</b> so every order and status written after 14:03 survives intact.'],
  [icClip, 'Automate & postmortem', 'Pass the 3,160-order fingerprint grader in one re-runnable script, then write a blameless postmortem.'],
], 2, { fs: 20 })}
${box('Key takeaway', 'Point-in-time recovery (PITR) is not “restore the night backup over production” — it is rebuilding the past safely off to the side and merging only what disappeared.', 'xanh')}`,
  },

  {
    t: 'Analogy: pages torn out while the shop stays open',
    body: `
${ledgerAnalogy()}
<p style="margin:0;font-size:22px">At 02:00 you photocopied the shop ledger. At 14:03 someone tore out older pages while clerks kept writing <b>new orders</b> in the live book.</p>
${two(
  box('Wrong instinct', 'Replacing the live book with the 02:00 photocopy brings old orders back — and <b>erases every order written today</b>.', 'do2'),
  box('Right instinct', 'Rebuild the 14:02 book on a <b>separate desk</b> from photocopy + day log, then copy <b>only the torn-out pages</b> back.', 'xanh'),
)}`,
  },

  {
    t: 'The 14:03 incident timeline',
    body: `
${incidentTimeline()}
${two(
  box('What happened at 14:03', 'Someone meant to clean <code class="i">lab10.orders_luu_tru</code>, but ran <code class="i">deleteMany({ ngay: { $lt: ISODate("2026-10-20") } })</code> on <code class="i">lab10.orders</code> instead.', 'do2'),
  box('Success condition', 'Every one of the <b>3,160 orders</b> must match: 1,120 deleted orders as they were right before 14:03, and all other 2,040 orders as they are now.', 'xanh'),
)}`,
  },

  {
    t: 'Lab setup & creating the deterministic incident',
    body: `
<ul style="font-size:21px">
<li>Requires <b>mgo-lab</b> replica set from Lesson 0.2 (the <b>oplog</b> makes PITR possible); work inside <code class="i">_demo/</code></li>
<li><code class="i">./lab10-su-co.sh</code> builds the exact same incident every run (LCG seed <code class="i">1403</code>) and stores the 02:00 backup in <code class="i">/tmp/mgo-lab10/goc</code></li>
</ul>
${term(`$ ./lab10-su-co.sh
lab10.orders: 3000 đơn, 1120 đơn trước 20/10
02:00 — đã sao lưu cả máy vào /tmp/mgo-lab10/goc
pha a: 100 đơn mới, 200 lần sửa trúng, 0 lần sửa trượt (matched 0 — đơn đã không còn)
14:03 — deleteMany: 1120 đơn bị xoá
pha b: 60 đơn mới, 90 lần sửa trúng, 60 lần sửa trượt (matched 0 — đơn đã không còn)
sự cố đã xảy ra. Khách bắt đầu gọi: "đơn tôi biến mất". Bản sao lưu: /tmp/mgo-lab10/goc — chúc may mắn.`, { sm: true, hl: [4, 5, 6], title: 'terminal · _demo · lab10-su-co.sh' })}
${box('Reset & grade anytime', 'Run <code class="i">./lab10-su-co.sh</code> to start over cleanly, and <code class="i">./lab10-cham.sh</code> to grade <code class="i">lab10.orders</code> (exit code 0 = pass; do not open <code class="i">.dap-an</code>).', 'lam')}`,
  },

  {
    t: 'Anatomy of the 3,160 orders & the grader',
    body: `
${orderAnatomy()}
${box('Why strict EJSON fingerprinting?', '<code class="i">lab10-cham.sh</code> hashes each order with <code class="i">md5(EJSON.stringify(d, { relaxed: false }))</code>. Strict EJSON preserves BSON types (<code class="i">NumberDecimal</code>, <code class="i">ISODate</code>) — even one wrong status or missing <code class="i">ghiChu</code> note fails the check.', 'lam')}`,
  },

  {
    t: 'First, the wrong way: naive --drop restore',
    body: `
${bash(`# lab10-ngay-tho.sh — NEVER do this on a live database: overwrite lab10 with 02:00 backup
docker cp -q /tmp/mgo-lab10/goc mgo-lab:/tmp/lab10-goc
docker exec mgo-lab mongorestore --drop --nsInclude 'lab10.*' /tmp/lab10-goc 2>&1 | tail -1
docker exec mgo-lab rm -rf /tmp/lab10-goc`, { hl: [3] })}
${term(`$ ./lab10-ngay-tho.sh && ./lab10-cham.sh; echo "mã thoát: $?"
2026-11-24T09:06:29.975+0000	3000 document(s) restored successfully. 0 document(s) failed to restore.
đúng 2740 / 3160 đơn | thiếu 160 | thừa 0 | sai nội dung 260
CHƯA ĐẠT
mã thoát: 1`, { sm: true, hl: [3, 4], title: 'terminal · naive restore + grader' })}
${two(
  box('160 orders missing', '100 created in phase a (02:00–14:03) + 60 in phase b (after 14:03) — the 02:00 backup never had them.', 'do2'),
  box('260 wrong content', 'Every status update made today — before and after 14:03 — was rolled back. 160 new customers are about to call.', 'do2'),
)}`,
  },

  {
    t: 'Trap: panicked --drop vs surgical scratch PITR',
    body: `
${vsd(
  `<ul style="font-size:21px;margin:0">
<li>Runs <code class="i">mongorestore --drop</code> directly on <code class="i">mgo-lab</code></li>
<li>Brings back the 1,120 deleted orders, but <b>wipes 160 new orders</b></li>
<li>Reverts <b>260 updated orders</b> to their 02:00 state</li>
<li>Turns one incident into a <b>second outage</b></li>
</ul>`,
  `<ul style="font-size:21px;margin:0">
<li>Leaves production <code class="i">mgo-lab</code> online and untouched during rebuild</li>
<li>Replays 02:00 backup + oplog up to <code class="i">--oplogLimit</code> on a <b>scratch server</b></li>
<li>Computes the exact missing set (<code class="i">_id</code> not in prod = 1,120)</li>
<li><b>Inserts only missing orders</b> — zero overwrites, zero order loss</li>
</ul>`,
  '✗ Wrong — overwrite production with --drop',
  '✓ Right — scratch PITR + insert-only merge',
)}
${box('Golden rule of incident recovery', 'Never restore a backup over a live database that kept accepting writes. Rebuild the target moment <b>off to the side</b>, verify the document count, then insert only what is missing.', 'xanh')}`,
  },

  {
    t: 'The 4-step PITR recovery architecture',
    body: `
${pitrArch()}
${box('Four steps, ~12.5 seconds on the lab', 'Every destructive or full-instance step runs inside <code class="i">mgo-l10kp</code> (no network, 2 GB cap). Production only receives 1,120 pure inserts.', 'xanh')}`,
  },

  {
    t: 'Step 1: Find the exact delete timestamp in the oplog',
    body: `
${bash(`# 1a. Read the backup's oplog timestamp (t, i) from /goc/oplog.bson
GOC_TS=$(docker run --rm --memory 2g --memory-swap 2g --cpus 2 -v $L/goc:/g:ro mongo:8.0 \\
  bsondump --quiet /g/oplog.bson | head -1 | sed -E 's/.*"t":([0-9]+),"i":([0-9]+).*/\\1 \\2/')
set -- $GOC_TS

# 1b. First applyOps entry containing op:'d' on lab10.orders AFTER backup ts
MOC=$(docker exec mgo-lab mongosh --quiet local --eval "
  const x = db.oplog.rs.find({
    ts: { \\$gt: Timestamp({ t: $1, i: $2 }) },
    op: 'c', 'o.applyOps': { \\$elemMatch: { op: 'd', ns: 'lab10.orders' } }
  }).sort({ \\$natural: 1 }).limit(1).next();
  print(x.ts.t + ':' + x.ts.i + ' ' + x.wall.toISOString())")`, { hl: [9, 10] })}
${two(
  box('Why op:"c" + o.applyOps?', 'Bulk <code class="i">deleteMany</code> writes batched <code class="i">applyOps</code> command entries holding individual <code class="i">op: "d"</code> ops on <code class="i">lab10.orders</code>.', 'lam'),
  box('Defence Q4: Why not "14:03:00"?', 'A wall-clock second can include part of the delete or drop valid writes in the same second. <code class="i">Timestamp(t:i)</code> (<code class="i">1795511196:1</code>) is exact.', 'do2'),
)}`,
  },

  {
    t: 'Step 2: Dump the oplog window since the 02:00 backup',
    body: `
${bash(`# 2. Dump local.oplog.rs from backup ts onwards and rename to oplog.bson
docker exec mgo-lab sh -c "rm -rf /tmp/l10op && mongodump -d local -c oplog.rs \\
  --query '{\\"ts\\":{\\"\\$gte\\":{\\"\\$timestamp\\":{\\"t\\":$1,\\"i\\":$2}}}}' \\
  --out /tmp/l10op --quiet"
mkdir -p $L/oplog
docker cp -q mgo-lab:/tmp/l10op/local/oplog.rs.bson $L/oplog/oplog.bson`, { hl: [2, 3, 6] })}
${oplogWindow()}
${box('Defence Q3: What if the oplog window is shorter than 02:00 → now?', 'The gap between the backup and the oldest oplog entry cannot be replayed — orders written then are lost. Size/archive the oplog and alert on the window (Lesson 10.2).', 'do2')}`,
  },

  {
    t: 'Step 3: Replay to 14:02:59 on a scratch server',
    body: `
${bash(`# 3. Launch isolated scratch mongod (no network, 2 GB RAM, 2 CPUs)
docker run -d --memory 2g --memory-swap 2g --cpus 2 \\
  --name mgo-l10kp --network none mongo:8.0 >/dev/null
until docker exec mgo-l10kp mongosh --quiet --eval 1 >/dev/null 2>&1; do sleep 1; done
docker cp -q $L/goc mgo-l10kp:/goc; docker cp -q $L/oplog mgo-l10kp:/oplog

docker exec mgo-l10kp mongorestore --oplogReplay /goc --quiet
docker exec mgo-l10kp mongorestore --oplogReplay --oplogLimit "\${MOC%% *}" /oplog --quiet`, { hl: [3, 7, 8] })}
<p style="margin:0;font-size:21px">Check on scratch: <code class="i">db.orders.countDocuments()</code> → <b class="xanh">3,100 orders</b> (3,000 at 02:00 + 100 in phase a, one moment before 14:03).</p>
${two(
  box('Defence Q1: Why no --nsInclude?', '<code class="i">--oplogReplay</code> applies all namespaces in strict order; filtering would leave a half-applied state. Restore the whole instance on scratch, then filter when copying back.', 'lam'),
  box('Why --network none & 2 GB?', 'An isolated container can never talk to live apps or starve host RAM — and is deleted right after the merge with <code class="i">docker rm -f mgo-l10kp</code>.', 'xanh'),
)}`,
  },

  {
    t: 'Step 4: Selective insert-only merge & verified run',
    body: `
${bash(`# 4. Diff surviving _ids via $nin -> can_tra_lai, pipe insert-only back to prod
docker exec mgo-lab mongosh --quiet lab10 --eval \\
  'db.orders.find({},{_id:1}).forEach(d => print(d._id))' > $L/con.txt
docker exec -e CON="$(tr '\\n' ',' < $L/con.txt)" mgo-l10kp mongosh --quiet lab10 --eval '
  const con = process.env.CON.split(",").filter(Boolean).map(Number);
  db.orders.aggregate([{$match:{_id:{$nin:con}}},{$out:"can_tra_lai"}]).toArray()'
docker exec mgo-l10kp mongodump -d lab10 -c can_tra_lai --archive --quiet |
  docker exec -i mgo-lab mongorestore --archive --nsFrom lab10.can_tra_lai --nsTo lab10.orders`, { hl: [6, 8] })}
${term(`$ ./lab10-su-co.sh >/dev/null && time ./lab10-giai.sh && ./lab10-cham.sh; echo "mã thoát: $?"
1. lệnh xoá đầu tiên: ts 1795511196:1 2026-11-24T09:06:36.773Z
2. oplog từ bản sao lưu tới giờ: 264K
3. máy nháp ở thời điểm ngay trước lệnh xoá: 3100 đơn
4. đơn cần trả lại: 1120
2026-11-24T09:06:49.812+0000	1120 document(s) restored successfully. 0 document(s) failed to restore.
đúng 3160 / 3160 đơn | thiếu 0 | thừa 0 | sai nội dung 0
ĐẠT: không mất đơn nào, không đơn nào sai trạng thái
mã thoát: 0
real	0m12.490s`, { sm: true, hl: [6, 7, 8, 9], title: 'terminal · lab10-giai.sh + lab10-cham.sh (PASS)' })}
${cap('Final line of lab10-giai.sh cleans up scratch and temp files: docker rm -f mgo-l10kp &amp;&amp; rm -rf $L/oplog $L/con.txt')}`,
  },

  {
    t: 'The 60 "matched 0" updates: honest recovery',
    body: `
${matchedZeroFlow()}
${two(
  box('Defence Q2: Is omitting them correct?', '<b>Yes.</b> Those 60 phase-b updates never happened — MongoDB writes nothing to the oplog when <code class="i">matchedCount === 0</code>, so recovery cannot invent them.', 'xanh'),
  box('What to tell the business', 'Be direct: all 1,120 deleted orders are restored to 14:02:59, and here is the list of 60 failed status updates pulled from application logs for staff to redo.', 'lam'),
)}`,
  },

  {
    t: 'Your lab tasks & 10-point grading rubric',
    giua: true,
    body: `
${two(
  steps([
    'Run <code class="i">./lab10-su-co.sh</code> to create the incident',
    'Find the delete <code class="i">ts</code> in <code class="i">local.oplog.rs</code>',
    'Replay 14:02:59 on scratch (<code class="i" style="white-space:nowrap">--network none</code>, 2&nbsp;GB)',
    'Insert only missing orders — zero overwrites',
    'Pass <code class="i">./lab10-cham.sh</code> + write a 5-line postmortem',
    'Wrap into <b>one re-runnable script</b> for 3 AM',
  ]),
  bang(['Pts', 'Rubric criterion (10 points total)'], [
    ['3', 'Grader passes: <b>3,160/3,160</b>, 0 missing, 0 extra, 0 wrong'],
    ['2', 'Exact oplog <code class="i">ts</code> of first delete (not wall-clock guess)'],
    ['2', 'Prod touched only by inserts — no <code class="i">--drop</code> or overwrites'],
    ['1', 'One script, re-runnable from a fresh <code class="i">lab10-su-co.sh</code>'],
    ['1', 'Scratch server resource-limited and removed afterwards'],
    ['1', 'Blameless postmortem: timeline, root cause, ≥2 owned actions'],
  ], { crit: true, co: 19 }),
)}
${box('Repeatable verification (3 AM test)', 'Run <code class="i">./lab10-su-co.sh &amp;&amp; ./your-fix.sh &amp;&amp; ./lab10-cham.sh</code> end to end — it must print <b>ĐẠT</b> (3,160 / 3,160), exit <code class="i">0</code> on every fresh incident, and leave no <code class="i">mgo-l10kp</code> container behind.', 'xanh')}`,
  },

  {
    t: 'Blameless postmortem & prevention controls',
    body: `
${two(
  bang(['Postmortem section', 'What to capture (no personal blame)'], [
    ['Summary', '14:03 <code class="i">deleteMany</code> on wrong collection removed 1,120 orders; restored 14:41, 0 lost.'],
    ['Impact', '38 min old orders invisible; 60 status updates <code class="i">matched 0</code> (replayed).'],
    ['Timeline', '02:00 backup → 14:03 delete → 14:09 call → 14:12 oplog ts → 14:20 scratch → 14:35 insert → 14:41 verified.'],
    ['Root cause', 'Manual prod command with <code class="i">remove</code> role; no “count before delete” step.'],
    ['What went well', 'Backup had <code class="i">--oplog</code> and was tested; oplog window held.'],
  ], { crit: true, co: 17 }),
  icards([
    [icLock, 'Read-only personal prod accounts', 'Humans get read-only access on production; bulk mutations run via reviewed scripts.'],
    [icCheck, 'Dry-run count + doc limit', 'Bulk delete scripts print <code class="i">countDocuments()</code>, ask confirmation, and cap max docs.'],
    [icDrill, 'Quarterly PITR drills', 'Rehearse this exact runbook every quarter with named owners and deadlines.'],
  ], 1, { fs: 18 }),
  'r64',
)}
${box('', '<b>Blameless rule:</b> fix missing guardrails (roles, dry-run checks, drills) — never blame the engineer who mistyped a collection name.', 'lam')}`,
  },

  {
    t: 'Five defence questions (review & interview ready)',
    body: `
${bang(['Defence question', 'Concise answer'], [
  ['1. Why does --oplogReplay refuse --nsInclude?', 'Oplog replay applies all namespaces in order; filtering leaves a half-applied state → restore full instance on scratch, then filter on copy-back.'],
  ['2. 60 phase-b updates matched 0 — omit them?', 'Yes: those updates never took effect and are not in the oplog. Extract the 60 attempts from app logs so staff can redo them.'],
  ['3. What if the oplog window was too short?', 'Writes between the 02:00 backup and oldest oplog entry are lost → size/archive oplog properly and alert on window (Lesson 10.2).'],
  ['4. Why not pass wall-clock "14:03:00"?', 'Same-second ops may include deletes or skip valid writes. The oplog <code class="i">Timestamp(t:i)</code> stops cleanly right before the delete.'],
  ['5. How do you prevent this next time?', 'Read-only personal prod accounts, reviewed bulk scripts with <code class="i">countDocuments</code> dry-run + cap, and quarterly PITR drills.'],
], { crit: true, co: 19 })}
${box('Defence mindset', 'Every answer links a MongoDB internal (oplog ordering, <code class="i">matchedCount</code>, window retention) to a concrete operational safeguard.', 'lam')}`,
  },

  {
    t: 'Going further: three lab extensions',
    body: `
<p style="margin:0;font-size:22px">Once your script passes <code class="i">./lab10-cham.sh</code>, push the same scenario further with three production challenges:</p>
${icards([
  [icClock, 'Delayed hidden member', 'Add a 1-hour delayed hidden replica (Lesson 7.3) and recover the 1,120 deleted orders straight from it — without restoring any backup.'],
  [icEdit, 'Accidental updateMany', 'Swap the delete for an <code class="i">updateMany</code> setting every status to <code class="i">CANCELLED</code> (Lesson 10.1, practice 3): decide which orders get their old status back.'],
  [icGauge, 'Scale to 1M orders', 'Time every step on <code class="i" style="white-space:nowrap">don-trieu.js</code> (1 million orders): measure dump, replay, diff, and restore — then pick the first bottleneck to optimize.'],
], 3, { fs: 19 })}
${two(
  box('Delayed member vs PITR', 'A 1-hour delayed member makes fast rollbacks trivial — but only if you catch the mistake <b>within that 1-hour window</b>.', 'xanh'),
  box('Scaling hint (1M orders)', 'Passing 1M <code class="i">_id</code>s in an env var (<code class="i">CON=...</code>) hits OS arg limits — import live <code class="i">_id</code>s into a scratch collection and diff in MongoDB instead.', 'lam'),
)}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why does <code class="i">mongorestore --drop --nsInclude 'lab10.*'</code> fail the grader with 160 missing and 260 wrong orders?</li>
<li>Which oplog filter pinpoints a bulk <code class="i">deleteMany</code> on <code class="i">lab10.orders</code>, and why is <code class="i">Timestamp(t:i)</code> better than <code class="i">"14:03:00"</code>?</li>
<li>Why must we replay the backup + oplog on an isolated scratch server instead of directly on <code class="i">mgo-lab</code>?</li>
</ol>
${box('Answers', '1) It rewinds the entire collection to 02:00, wiping 100 phase-a + 60 phase-b orders and reverting 260 status updates. 2) <code class="i">op: "c"</code> with <code class="i">o.applyOps</code> <code class="i">$elemMatch { op: "d", ns: "lab10.orders" }</code>; <code class="i">ts</code> avoids same-second ambiguity. 3) <code class="i">--oplogReplay</code> restores all namespaces in order (no <code class="i" style="white-space:nowrap">--nsInclude</code>) and would overwrite live post-14:03 writes.', 'xanh')}`,
  },

  {
    t: 'Summary',
    giua: true,
    body: `
<ul>
<li><b>Never <code class="i">--drop</code> over live writes</b>: naive restore trades one outage for 160 missing + 260 rolled-back orders</li>
<li><b>Pinpoint with the oplog</b>: find the first <code class="i">applyOps</code> delete entry’s exact <code class="i">Timestamp(t:i)</code></li>
<li><b>PITR on scratch</b>: replay 02:00 backup + oplog with <code class="i">--oplogLimit</code> in a <code class="i" style="white-space:nowrap">--network none</code> container</li>
<li><b>Insert-only merge</b>: diff live <code class="i">_id</code>s via <code class="i">$nin</code> and insert only the 1,120 deleted orders → <b>3,160 / 3,160 in ~12.5s</b></li>
<li><b>Close the loop</b>: hand the 60 <code class="i">matched 0</code> app-log updates to staff, write a blameless postmortem, lock down prod writes, drill quarterly</li>
</ul>
${box('Practice', 'Run <code class="i">./lab10-su-co.sh</code>, automate your own recovery script, and verify <code class="i">./lab10-cham.sh</code> exits 0 — <b>cuongthai.com/courses/mongodb</b>', 'lam')}`,
  },
]);
