/**
 * mgo-05-5 — MongoDB · Chapter 5 · Lesson 5.5 "Optimizing pipelines, the 100 MB limit, $merge and $out".
 * Source: ngu-canh/bai-web.html (MongoDB 8.0 real runs on ch4.don & ctshop).
 */
import {
  lamDeck, mongosh, js, term, runMongo, bang, two, cot, box, steps, cards, icards, iconSvg,
  layers, flow, vsd, c,
} from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-05-5',
  code: 'MGO 5.5',
  title: 'Optimizing pipelines, the 100 MB limit, $merge and $out',
  sub: 'explain plans · 100 MB spill · 16 MB BSON · $merge vs $out · pipeline injection',
};

/* Inline SVG 0 (Slide 3): Busy restaurant kitchen -> 5 MongoDB pipeline rules. */
const kitchenSvg = () => {
  const cols = [
    { x: 4, c: '#336791', bg: '#eef4fa', tc: '#245077', k1: 'Read orders first', k2: 'take only needed', k3: 'ingredients',
      m1: 'Early $match', m2: 'on indexed stored', m3: 'fields at front',
      ico: (cx) => `<line x1="${cx - 56}" y1="36" x2="${cx + 56}" y2="36" stroke="#336791" stroke-width="4" stroke-linecap="round"/>` +
        `<rect x="${cx - 46}" y="38" width="26" height="44" rx="4" fill="#fff" stroke="#336791" stroke-width="2.5"/>` +
        `<line x1="${cx - 40}" y1="52" x2="${cx - 26}" y2="52" stroke="#336791" stroke-width="2"/><line x1="${cx - 40}" y1="62" x2="${cx - 26}" y2="62" stroke="#336791" stroke-width="2"/>` +
        `<rect x="${cx - 13}" y="38" width="26" height="52" rx="4" fill="#fff" stroke="#336791" stroke-width="2.5"/>` +
        `<line x1="${cx - 7}" y1="52" x2="${cx + 7}" y2="52" stroke="#336791" stroke-width="2"/><line x1="${cx - 7}" y1="62" x2="${cx + 7}" y2="62" stroke="#336791" stroke-width="2"/><line x1="${cx - 7}" y1="72" x2="${cx + 7}" y2="72" stroke="#336791" stroke-width="2"/>` +
        `<rect x="${cx + 20}" y="38" width="26" height="44" rx="4" fill="#fff" stroke="#336791" stroke-width="2.5"/>` +
        `<path d="M${cx + 26},62 l5,5 l9,-10" fill="none" stroke="#2f7d4f" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` },
    { x: 229, c: '#e08a1e', bg: '#fff7ef', tc: '#b85a2b', k1: 'Prep counter', k2: 'limited workspace', k3: 'for active dishes',
      m1: '100 MB / stage', m2: 'RAM ceiling for', m3: 'blocking stages',
      ico: (cx) => `<rect x="${cx - 54}" y="76" width="108" height="12" rx="4" fill="#e08a1e"/>` +
        `<line x1="${cx - 44}" y1="88" x2="${cx - 44}" y2="108" stroke="#b85a2b" stroke-width="4" stroke-linecap="round"/>` +
        `<line x1="${cx + 44}" y1="88" x2="${cx + 44}" y2="108" stroke="#b85a2b" stroke-width="4" stroke-linecap="round"/>` +
        `<rect x="${cx - 34}" y="62" width="32" height="10" rx="4" fill="#fff" stroke="#b85a2b" stroke-width="2"/>` +
        `<rect x="${cx - 34}" y="48" width="32" height="10" rx="4" fill="#fff" stroke="#b85a2b" stroke-width="2"/>` +
        `<rect x="${cx + 4}" y="62" width="32" height="10" rx="4" fill="#fff" stroke="#b85a2b" stroke-width="2"/>` +
        `<line x1="${cx - 54}" y1="36" x2="${cx + 54}" y2="36" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>` },
    { x: 454, c: '#b85a2b', bg: '#fffaf5', tc: '#b85a2b', k1: 'Side table', k2: 'slower overflow,', k3: 'or stop if banned',
      m1: 'Spill to disk', m2: 'allowDiskUse: true', m3: '(default ≥ 6.0)',
      ico: (cx) => `<rect x="${cx - 42}" y="58" width="84" height="10" rx="3" fill="#b85a2b"/>` +
        `<rect x="${cx - 42}" y="84" width="84" height="8" rx="3" fill="#e08a1e"/>` +
        `<line x1="${cx - 34}" y1="68" x2="${cx - 34}" y2="102" stroke="#b85a2b" stroke-width="3.5"/>` +
        `<line x1="${cx + 34}" y1="68" x2="${cx + 34}" y2="102" stroke="#b85a2b" stroke-width="3.5"/>` +
        `<circle cx="${cx - 34}" cy="105" r="5" fill="#404040"/><circle cx="${cx + 34}" cy="105" r="5" fill="#404040"/>` +
        `<rect x="${cx - 24}" y="44" width="48" height="10" rx="4" fill="#fff" stroke="#b85a2b" stroke-width="2"/>` +
        `<rect x="${cx - 24}" y="30" width="48" height="10" rx="4" fill="#fff" stroke="#b85a2b" stroke-width="2"/>` },
    { x: 679, c: '#c0392b', bg: '#fdf0ee', tc: '#a52a1d', k1: 'One plate', k2: 'cannot hold the', k3: 'whole buffet',
      m1: '16 MB / doc', m2: 'BSON max size', m3: 'per single doc',
      ico: (cx) => `<circle cx="${cx}" cy="68" r="38" fill="#fff" stroke="#c0392b" stroke-width="3.5"/>` +
        `<circle cx="${cx}" cy="68" r="24" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2.5"/>` +
        `<circle cx="${cx - 7}" cy="66" r="7" fill="#e08a1e" opacity=".75"/>` +
        `<circle cx="${cx + 8}" cy="72" r="6" fill="#2f7d4f" opacity=".75"/>` +
        `<circle cx="${cx + 4}" cy="58" r="5" fill="#c0392b" opacity=".75"/>` },
    { x: 904, c: '#2f7d4f', bg: '#f1f9f4', tc: '#1f6b40', k1: 'Soup of the day', k2: 'cooked once,', k3: 'served all day',
      m1: '$merge view', m2: 'pre-computed &', m3: 'refreshed on cron',
      ico: (cx) => `<rect x="${cx - 38}" y="54" width="76" height="50" rx="10" fill="#2f7d4f" opacity=".2" stroke="#2f7d4f" stroke-width="3"/>` +
        `<line x1="${cx - 48}" y1="64" x2="${cx - 38}" y2="64" stroke="#2f7d4f" stroke-width="4" stroke-linecap="round"/>` +
        `<line x1="${cx + 38}" y1="64" x2="${cx + 48}" y2="64" stroke="#2f7d4f" stroke-width="4" stroke-linecap="round"/>` +
        `<line x1="${cx - 42}" y1="54" x2="${cx + 42}" y2="54" stroke="#1f6b40" stroke-width="4" stroke-linecap="round"/>` +
        `<path d="M${cx - 18},44 Q${cx - 22},35 ${cx - 16},28 M${cx},44 Q${cx - 4},34 ${cx + 2},26 M${cx + 18},44 Q${cx + 14},35 ${cx + 20},28" fill="none" stroke="#e08a1e" stroke-width="2.8" stroke-linecap="round"/>` },
  ];
  return `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">` +
    cols.map((o) => {
      const cx = o.x + 101;
      return `<rect x="${o.x}" y="8" width="202" height="324" rx="12" fill="${o.bg}" stroke="${o.c}" stroke-width="2.5"/>` +
        o.ico(cx) +
        `<text x="${cx}" y="142" text-anchor="middle" font-size="18" font-weight="800" fill="${o.tc}">${o.k1}</text>` +
        `<text x="${cx}" y="168" text-anchor="middle" font-size="16" fill="#555">${o.k2}</text>` +
        `<text x="${cx}" y="190" text-anchor="middle" font-size="16" fill="#555">${o.k3}</text>` +
        `<line x1="${o.x + 20}" y1="212" x2="${o.x + 182}" y2="212" stroke="${o.c}" stroke-width="1.5" stroke-dasharray="5 4" opacity=".6"/>` +
        `<text x="${cx}" y="244" text-anchor="middle" font-size="19" font-weight="800" fill="${o.tc}">${o.m1}</text>` +
        `<text x="${cx}" y="274" text-anchor="middle" font-size="16" fill="#333">${o.m2}</text>` +
        `<text x="${cx}" y="298" text-anchor="middle" font-size="16" fill="#333">${o.m3}</text>`;
    }).join('') + '</svg>';
};

/* Inline SVG 1 (Slide 5): Optimizer — move, stuck, split $match. */
const optMatchSvg = () => `<svg viewBox="0 0 1110 374" width="1110" height="374" font-family="Arial">
  <defs>
    <marker id="m5g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m5r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m5o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- Row 1: stored field -> moved & covered -->
  <rect x="4" y="6" width="346" height="106" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="177" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Late $match on stored field</text>
  <text x="177" y="64" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#222">[$set nam] → [$match trangThai]</text>
  <text x="177" y="92" text-anchor="middle" font-size="16" fill="#555">does not depend on computed nam</text>
  <line x1="354" y1="59" x2="424" y2="59" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m5g)"/>
  <text x="389" y="47" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">moved!</text>
  <rect x="430" y="6" width="352" height="106" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="606" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Pushed to index + covered</text>
  <text x="606" y="64" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">PROJECTION_COVERED ← IXSCAN</text>
  <text x="606" y="92" text-anchor="middle" font-size="16" fill="#555">index: trangThai_1_ngay_1</text>
  <line x1="786" y1="59" x2="834" y2="59" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m5g)"/>
  <rect x="840" y="6" width="266" height="106" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="973" y="42" text-anchor="middle" font-size="24" font-weight="800" fill="#1f6b40">20 ms · 0 docs</text>
  <text x="973" y="72" text-anchor="middle" font-size="17" fill="#333">9,909 keys examined</text>
  <text x="973" y="97" text-anchor="middle" font-size="16" fill="#555">n = 9,909 · no spill</text>

  <!-- Row 2: computed field -> COLLSCAN -->
  <rect x="4" y="132" width="346" height="106" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="177" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. $match on computed field</text>
  <text x="177" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#222">[$set nam] → [$match nam:2026]</text>
  <text x="177" y="218" text-anchor="middle" font-size="16" fill="#555">nam only exists after $set runs</text>
  <line x1="354" y1="185" x2="424" y2="185" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m5r)"/>
  <text x="389" y="173" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">stuck!</text>
  <rect x="430" y="132" width="352" height="106" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="606" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Cannot use any index</text>
  <text x="606" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">PROJECTION_SIMPLE ← COLLSCAN</text>
  <text x="606" y="218" text-anchor="middle" font-size="16" fill="#555">reads every document first</text>
  <line x1="786" y1="185" x2="834" y2="185" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m5r)"/>
  <rect x="840" y="132" width="266" height="106" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="973" y="168" text-anchor="middle" font-size="24" font-weight="800" fill="#a52a1d">1,421 ms</text>
  <text x="973" y="198" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">1,000,000 docs</text>
  <text x="973" y="223" text-anchor="middle" font-size="16" fill="#555">0 keys · full scan</text>

  <!-- Row 3: mixed -> split -->
  <rect x="4" y="258" width="346" height="106" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="177" y="286" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">3. Mixed $match (both)</text>
  <text x="177" y="316" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#222">{ trangThai:'NEW', nam:2026 }</text>
  <text x="177" y="344" text-anchor="middle" font-size="16" fill="#555">1 stored + 1 computed field</text>
  <line x1="354" y1="311" x2="424" y2="311" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#m5o)"/>
  <text x="389" y="299" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">split!</text>
  <rect x="430" y="258" width="352" height="106" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="606" y="286" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Optimizer splits $match</text>
  <text x="606" y="316" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">trangThai → IXSCAN (covered)</text>
  <text x="606" y="344" text-anchor="middle" font-size="16" fill="#555">nam: 2026 stays behind $set</text>
  <line x1="786" y1="311" x2="834" y2="311" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#m5o)"/>
  <rect x="840" y="258" width="266" height="106" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="973" y="294" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">18 ms · 0 docs</text>
  <text x="973" y="324" text-anchor="middle" font-size="17" fill="#333">9,909 keys examined</text>
  <text x="973" y="349" text-anchor="middle" font-size="16" fill="#555">still checks all NEW keys</text>
</svg>`;

/* Inline SVG 2 (Slide 9): 100 MB blocking-stage memory ceiling -> error vs disk spill. */
const limit100Svg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="m9b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m9r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m9g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="26" width="268" height="178" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="138" y="60" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Blocking stages</text>
  <text x="138" y="94" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#222">$group · $sort</text>
  <text x="138" y="122" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#222">$bucket</text>
  <text x="138" y="150" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#222">$setWindowFields</text>
  <text x="138" y="186" text-anchor="middle" font-size="16" fill="#555">hold full state in RAM</text>

  <line x1="276" y1="115" x2="338" y2="115" stroke="#336791" stroke-width="3.5" marker-end="url(#m9b)"/>

  <rect x="344" y="12" width="246" height="206" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <rect x="347" y="58" width="240" height="157" rx="8" fill="#e08a1e" opacity=".22"/>
  <line x1="344" y1="58" x2="590" y2="58" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="467" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">100 MB ceiling</text>
  <text x="467" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Stage RAM</text>
  <text x="467" y="136" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">104,857,600 bytes</text>
  <text x="467" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">1M docs overflow!</text>
  <text x="467" y="198" text-anchor="middle" font-size="16" fill="#555">($push: '$$ROOT')</text>

  <path d="M594,86 L666,58" stroke="#c0392b" stroke-width="3.5" fill="none" marker-end="url(#m9r)"/>
  <path d="M594,146 L666,174" stroke="#2f7d4f" stroke-width="3.5" fill="none" marker-end="url(#m9g)"/>

  <rect x="672" y="8" width="434" height="100" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="889" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">allowDiskUse: false → ERROR</text>
  <text x="889" y="64" text-anchor="middle" font-size="16" fill="#333">Pipeline stops immediately — no temp files</text>
  <text x="889" y="92" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">Exceeded memory limit for $group</text>

  <rect x="672" y="122" width="434" height="102" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="889" y="150" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">allowDiskUse: true (default ≥ 6.0)</text>
  <text x="889" y="178" text-anchor="middle" font-size="16" fill="#333">Spills to disk temp files (correct, but slow I/O)</text>
  <text x="889" y="206" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">spills: 5 · 181.7 MB · 231,683 recs</text>
</svg>`;

/* Inline SVG 3 (Slide 10): Proportional spilledBytes bars (181.7 MB -> 36.6 MB -> 0 MB). */
const spillBarsSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <text x="6" y="44" font-size="18" font-weight="800" fill="#a52a1d">$push: '$$ROOT'</text>
  <text x="6" y="66" font-size="16" fill="#666">whole document</text>
  <rect x="290" y="20" width="540" height="38" rx="6" fill="#c0392b"/>
  <text x="844" y="46" font-size="19" font-weight="800" fill="#a52a1d">181.7 MB spilled</text>

  <text x="6" y="102" font-size="18" font-weight="800" fill="#b85a2b">$push: { ngay, tong }</text>
  <text x="6" y="124" font-size="16" fill="#666">only 2 needed fields</text>
  <rect x="290" y="78" width="109" height="38" rx="6" fill="#e08a1e"/>
  <text x="414" y="104" font-size="19" font-weight="800" fill="#b85a2b">36.6 MB spilled (5× less)</text>

  <text x="6" y="160" font-size="18" font-weight="800" fill="#1f6b40">n: { $sum: 1 }</text>
  <rect x="290" y="136" width="8" height="34" rx="4" fill="#2f7d4f"/>
  <text x="312" y="160" font-size="19" font-weight="800" fill="#1f6b40">0 MB — fits completely in RAM!</text>
</svg>`;

/* Inline SVG 4 (Slide 11): Cursor of many small docs vs One giant BSON doc (> 16 MB). */
const limit16Svg = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <rect x="4" y="4" width="526" height="140" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="267" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ Cursor: many small documents</text>
  <rect x="34" y="48" width="96" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="82" y="78" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">doc 1</text>
  <rect x="150" y="48" width="96" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="198" y="78" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">doc 2</text>
  <rect x="266" y="48" width="96" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="314" y="78" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#1f6b40">doc 3</text>
  <rect x="382" y="48" width="118" height="48" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="441" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">… any N</text>
  <text x="267" y="128" text-anchor="middle" font-size="17" fill="#1f6b40">Each doc ≤ 16 MB · total result = unlimited</text>

  <rect x="580" y="4" width="526" height="140" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="843" y="32" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ One giant BSON document</text>
  <rect x="606" y="48" width="320" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <rect x="926" y="48" width="150" height="48" rx="8" fill="#c0392b" fill-opacity=".18" stroke="#c0392b" stroke-width="2" stroke-dasharray="6 4"/>
  <line x1="926" y1="42" x2="926" y2="104" stroke="#c0392b" stroke-width="3"/>
  <text x="766" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">_id:null, ds:[300k items]</text>
  <text x="1001" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">21.8 MB!</text>
  <text x="843" y="128" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Exceeds 16 MB ceiling → BSONObjectTooLarge</text>
</svg>`;

/* Inline SVG 5 (Slide 15): Hacker corner — 3 attack vectors via client pipeline. */
const attackSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="m15r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="4" y="104" width="214" height="132" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="111" y="146" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Attacker</text>
  <text x="111" y="178" text-anchor="middle" font-size="17" fill="#333">sends JSON stages</text>
  <text x="111" y="206" text-anchor="middle" font-size="16" fill="#666">to "custom report"</text>

  <line x1="222" y1="170" x2="268" y2="170" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m15r)"/>

  <rect x="274" y="92" width="268" height="156" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="408" y="124" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Server API</text>
  <text x="408" y="156" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">[{ $match: PAID },</text>
  <text x="408" y="184" text-anchor="middle" font-size="16" font-weight="800" font-family="Menlo,monospace" fill="#c0392b"> ...userPipeline ]</text>
  <text x="408" y="222" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">$match is NOT a sandbox!</text>

  <path d="M546,134 L608,60" stroke="#c0392b" stroke-width="3.5" fill="none" marker-end="url(#m15r)"/>
  <line x1="546" y1="170" x2="608" y2="170" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m15r)"/>
  <path d="M546,206 L608,280" stroke="#c0392b" stroke-width="3.5" fill="none" marker-end="url(#m15r)"/>

  <rect x="614" y="10" width="492" height="98" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="860" y="39" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">1. Read any collection — $lookup</text>
  <text x="860" y="67" text-anchor="middle" font-size="16" fill="#333">Joins into users → dumps emails &amp; passwordHash</text>
  <text x="860" y="92" text-anchor="middle" font-size="16" fill="#666">ignores the initial PAID orders filter completely</text>

  <rect x="614" y="121" width="492" height="98" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="860" y="150" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2. Write any collection — $merge / $out</text>
  <text x="860" y="178" text-anchor="middle" font-size="16" fill="#333">$replaceWith + $merge into products</text>
  <text x="860" y="203" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">SP001 laptop price: 9,504,000 → 1,000 VND!</text>

  <rect x="614" y="232" width="492" height="98" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="860" y="261" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3. Execute server-side JS — $function</text>
  <text x="860" y="289" text-anchor="middle" font-size="16" fill="#333">Server-side JS is enabled by default in mongod</text>
  <text x="860" y="314" text-anchor="middle" font-size="16" fill="#666">Runs arbitrary JavaScript inside the DB server</text>
</svg>`;

/* Inline SVG 6 (Slide 19): At work — dashboard slowing checkout (Before vs After). */
const dashboardSvg = () => `<svg viewBox="0 0 1110 314" width="1110" height="314" font-family="Arial">
  <defs>
    <marker id="m19r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m19g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m19o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- Left: Before -->
  <rect x="4" y="6" width="538" height="302" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Before: 9 a.m. checkout slowdown</text>
  <rect x="24" y="62" width="198" height="80" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="123" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Wall screen</text>
  <text x="123" y="124" text-anchor="middle" font-size="16" fill="#555">refreshes every min</text>
  <rect x="24" y="166" width="198" height="80" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="123" y="200" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Checkout API</text>
  <text x="123" y="228" text-anchor="middle" font-size="16" fill="#555">paying customers</text>
  <line x1="226" y1="102" x2="306" y2="136" stroke="#c0392b" stroke-width="3" marker-end="url(#m19r)"/>
  <line x1="226" y1="206" x2="306" y2="176" stroke="#c0392b" stroke-width="3" marker-end="url(#m19r)"/>
  <rect x="312" y="92" width="210" height="128" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="417" y="128" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Primary DB</text>
  <text x="417" y="158" text-anchor="middle" font-size="16" fill="#333">5 heavy pipelines</text>
  <text x="417" y="184" text-anchor="middle" font-size="16" fill="#333">over ALL orders</text>
  <text x="417" y="208" text-anchor="middle" font-size="16" fill="#a52a1d">disk &amp; CPU busy!</text>
  <text x="273" y="286" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Checkout latency doubles at 9 a.m.</text>

  <!-- Right: After -->
  <rect x="568" y="6" width="538" height="302" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ After: one-PR architecture fix</text>
  <rect x="584" y="58" width="196" height="72" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="682" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Scheduled job</text>
  <text x="682" y="114" text-anchor="middle" font-size="16" fill="#555">runs off-peak</text>
  <line x1="784" y1="94" x2="854" y2="94" stroke="#e08a1e" stroke-width="3" marker-end="url(#m19o)"/>
  <text x="819" y="83" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">$merge</text>
  <rect x="860" y="58" width="226" height="72" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="973" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Summary colls</text>
  <text x="973" y="114" text-anchor="middle" font-size="16" fill="#555">small, pre-computed</text>

  <line x1="973" y1="132" x2="973" y2="160" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="5 3" marker-end="url(#m19g)"/>
  <text x="986" y="152" font-size="16" fill="#1f6b40">replicated</text>

  <rect x="584" y="164" width="196" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="682" y="197" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Dashboard API</text>
  <text x="682" y="225" text-anchor="middle" font-size="16" fill="#555">maxTimeMS + RO user</text>
  <line x1="784" y1="205" x2="854" y2="205" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m19g)"/>
  <rect x="860" y="164" width="226" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="973" y="196" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Secondary (Ch 7)</text>
  <text x="973" y="224" text-anchor="middle" font-size="16" fill="#555">fast reads of summaries</text>
  <text x="837" y="286" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Primary stays free for checkout</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 5 — The aggregation pipeline', bai: '5.5' }, [
  {
    cover: true,
    t: 'Optimizing pipelines,<br>the 100 MB limit,<br>$merge and $out',
    sub: 'Reading explain plans, memory & BSON limits,<br>materialized views — and pipeline injection.',
  },

  {
    t: 'What you will get from this lesson',
    body: icards([
      [iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M8 11h6M11 8v6"/>', '#336791'),
        'Read pipeline plans', 'Use <code class="i">explain(\'executionStats\')</code> and <code class="i">ke()</code> to spot index scans, full scans and disk spills.'],
      [iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#2f7d4f'),
        'Optimizer rewrites', 'Know what MongoDB moves or splits (<code class="i">$match</code>, <code class="i">$sort+$limit</code>) — and what it cannot fix.'],
      [iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M8 15h8"/>', '#e08a1e'),
        'Two hard limits', 'Handle the <b>100 MB</b> per-stage RAM ceiling (spilling) and the <b>16 MB</b> per-document BSON limit.'],
      [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#c0392b'),
        'Materialize & secure', 'Store repeated reports with <code class="i">$merge</code> / <code class="i">$out</code>, and block client pipeline injection (OWASP A03).'],
    ], 2, { fs: 21 }) +
    two(
      box('Why this matters in production', 'Pipelines that run in milliseconds on 2,000 test orders can scan <b>1,000,000 documents</b>, spill <b>181.7 MB</b> to disk, or crash with <code class="i">BSONObjectTooLarge</code>.', 'lam'),
      box('Live MongoDB 8.0 datasets', 'Every plan and output in this lesson comes from real runs on <b>ch4.don</b> (1M orders, index <code class="i">{ trangThai: 1, ngay: 1 }</code>) and <b>ctshop</b> (2,000 orders).', 'xanh'),
    ),
  },

  {
    t: 'Everyday picture: a busy restaurant kitchen',
    body: kitchenSvg() +
    box('The intuition', 'A good kitchen never peels every potato before reading the orders, never piles a whole buffet onto one plate, and cooks the soup of the day once — not from scratch for every guest.', 'xanh'),
  },

  {
    t: 'Reading pipeline plans with ke()',
    body: js(`function ke(coll, pipeline, opts = {}) { // _demo/ke-pipeline.js
  const x = coll.explain('executionStats').aggregate(pipeline, opts);
  const c = x.stages ? x.stages[0].$cursor : x;  // pushed down => no "stages"
  const plan = c.queryPlanner.winningPlan.queryPlan || c.queryPlanner.winningPlan;
  const chuoi = []; let ix;
  const di = (p) => { if (!p) return; chuoi.push(p.stage); ix = ix || p.indexName;
    di(p.inputStage); (p.inputStages || []).forEach(di); };
  di(plan); const e = c.executionStats;
  const tran = (x.stages || []).some((s) => s.usedDisk || (s.spills > 0))
    || JSON.stringify(e).includes('"usedDisk":true');
  return { stageConLai: /* $ stages */, keHoach: chuoi.join(' ← '), index: ix || '—',
    keys: e.totalKeysExamined, docs: e.totalDocsExamined, n: e.nReturned,
    ms: e.executionTimeMillis, tranDia: tran };
}`, { sm: true, hl: [2, 3, 9] }) +
    cards([
      ['stageConLai & keHoach', 'Stages left after optimization + access plan read <b>bottom-up</b> (Lesson 4.2).'],
      ['keys · docs · n · ms', 'The counters that scale: <b>0 docs</b> = covered query; <b>1,000,000 docs</b> = full scan.'],
      ['tranDia (spilled?)', 'Checks <code class="i">usedDisk</code> and <code class="i">spills &gt; 0</code> on <b>ch4.don</b> (1M orders, index <code class="i">{ trangThai: 1, ngay: 1 }</code>).'],
    ], 3),
  },

  {
    t: 'Optimizer (1/2): moving and splitting $match',
    body: optMatchSvg() +
    box('Chapter 4 rule still holds inside pipelines', 'An index helps <b>only</b> a condition on the <b>stored indexed field</b> itself — never on an expression computed from it (<code class="i">$year: \'$ngay\'</code>). All runs above are on <b>ch4.don</b> (1,000,000 orders, index <code class="i">{ trangThai: 1, ngay: 1 }</code>).', 'lam'),
  },

  {
    t: 'Fix computed $match: write a stored date range',
    body: vsd(
      `<p style="font-size:19px;margin:0"><code class="i">{ $set: { nam: { $year: '$ngay' } } }, { $match: { nam: 2026 } }</code></p>
       <p style="font-size:18px;margin:6px 0 0"><b>COLLSCAN</b> · 0 keys · <span class="do">1,000,000 docs · 1,421 ms</span></p>`,
      `<p style="font-size:19px;margin:0"><code class="i">{ $match: { trangThai: 'NEW', ngay: { $gte: …, $lt: … } } }</code></p>
       <p style="font-size:18px;margin:6px 0 0"><b>GROUP ← COUNT_SCAN</b> · 4,840 keys · <span class="xanh">0 docs · 1 ms</span></p>`,
    ) +
    runMongo(`// "Year 2026 in Vietnam time" written as a range on stored field ngay
ke(db.don, [
  { $match: { trangThai: 'NEW',
    ngay: { $gte: ISODate('2025-12-31T17:00:00Z'),
            $lt:  ISODate('2026-12-31T17:00:00Z') } } },
  { $count: 'n' }
])`, `{
  stageConLai: [ '$cursor', '$project' ],
  keHoach: 'GROUP ← COUNT_SCAN',
  index: 'trangThai_1_ngay_1',
  keys: 4840, docs: 0, n: 1, ms: 1, tranDia: false
}`, { hl: [4, 5], hlOut: [3, 5] }),
  },

  {
    t: 'Optimizer (2/2): $match after $group & $sort + $limit',
    body: two(
      cot(
        mongosh(`// $match after $group: key vs accumulated
[{ $group: { _id: '$trangThai',
             n: { $sum: 1 } } },
 { $match: { _id: 'NEW' } }]       // pushed down
// vs { $match: { n: { $lt: 20000 } } } // stuck`, { sm: true, hl: [4, 5] }),
        bang(['Filter', 'Plan', 'Keys / Docs', 'ms'], [
          [c("_id: 'NEW'"), c('GROUP ← PROJ_COV ← IXSCAN'), '9,909 / <b>0</b>', '<span class="xanh">7</span>'],
          [c('n < 20000'), c('GROUP ← COLLSCAN'), '0 / <span class="do">1,000,000</span>', '<span class="do">328</span>'],
        ], { crit: true, co: 16 }),
      ),
      cot(
        mongosh(`// $sort + $limit -> top-k on the index
ke(db.don, [
  { $match: { trangThai: 'NEW' } },
  { $sort:  { ngay: -1 } },
  { $limit: 5 }
])`, { sm: true, hl: [4, 5] }),
        term(`{
  stageConLai: ['(đẩy hết xuống tầng truy vấn)'],
  keHoach: 'LIMIT ← FETCH ← IXSCAN',
  index: 'trangThai_1_ngay_1',
  keys: 5, docs: 5, n: 5, ms: 0, tranDia: false
}`, { sm: true, hl: [3, 5] }),
      ),
    ) +
    box('Rule', 'With a matching index, <code class="i">$sort + $limit</code> reads only 5 keys and stops; without one, it still keeps top-k in RAM. Still, <b>put <code class="i">$match</code> first yourself</b> — never rely on a rewrite you have not verified in explain.', 'xanh'),
  },

  {
    t: 'Four-step pipeline optimization rule',
    body: flow([
      { t: '1. Filter first', s: '$match on stored fields', mau: '#336791' },
      { t: '2. Shrink early', s: '$project / $group', mau: '#e08a1e' },
      { t: '3. Join late', s: '$lookup after $limit', mau: '#2f7d4f' },
      { t: '4. Verify', s: 'explain every hot path', mau: '#b85a2b' },
    ], { h: 146, fs: 21 }) +
    icards([
      [iconSvg('<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>', '#336791'),
        'Only the start uses an index', 'Place <code class="i">$match</code> on indexed stored fields at the front before transforming documents.'],
      [iconSvg('<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>', '#e08a1e'),
        'Carry fewer bytes & docs', 'Drop unused fields with <code class="i">$project</code> or aggregate early before heavy blocking stages.'],
      [iconSvg('<circle cx="7" cy="12" r="4"/><circle cx="17" cy="12" r="4"/><path d="M11 12h2"/>', '#2f7d4f'),
        'Join as late as possible', 'Run <code class="i">$lookup</code> after <code class="i">$limit</code>, always on an indexed <code class="i">foreignField</code> (Lesson 5.2).'],
      [iconSvg('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>', '#b85a2b'),
        'Trust explain, not guesses', 'Rewrites you have not seen in <code class="i">explain(\'executionStats\')</code> do not exist.'],
    ], 2, { fs: 19 }),
  },

  {
    t: 'The 100 MB limit per blocking stage',
    body: limit100Svg() +
    term(`ch4> db.don.aggregate([{ $group: { _id: '$khach', ds: { $push: '$$ROOT' } } }, { $count: 'n' }],
...    { allowDiskUse: false }).toArray()
PlanExecutor error during aggregation :: caused by ::
  Exceeded memory limit for $group, but didn't allow external spilling; pass allowDiskUse:true to opt in`, { sm: true, hl: [3, 4] }) +
    box('Why spilling still hurts', 'Since MongoDB 6.0, <code class="i">allowDiskUseByDefault</code> is <b>true</b>, so queries succeed via temp files — here <b>5 spills, 181.7 MB</b> written and read back. On a busy server, shared disk I/O slows everyone down.', ''),
  },

  {
    t: 'Beat the 100 MB spill: carry less data',
    body: spillBarsSvg() +
    two(
      mongosh(`// Same 1M orders, 3 different $group payloads
// 1) push whole doc  -> 181,731,964 B
{ $group: { _id: '$khach',
            ds: { $push: '$$ROOT' } } }
// 2) push 2 fields   ->  36,599,820 B
{ $group: { _id: '$khach',
            ds: { $push: { ngay: '$ngay',
                           tong: '$tong' } } } }
// 3) count only      ->           0 B
{ $group: { _id: '$khach', n: { $sum: 1 } } }`, { sm: true, hl: [4, 7, 8, 10] }),
      cot(
        term(`{
  byteTran_pushCaTaiLieu: 181731964,
  byteTran_pushHaiTruong: 36599820,
  byteTran_chiDem: 0
}`, { sm: true, hl: [2, 3, 4] }),
        box('Cheapest fix of all', 'Before every <code class="i">$group</code>, ask: <b>"what does the next stage really need?"</b> Dropping <code class="i">$$ROOT</code> cut disk spill from <b>181.7 MB → 36.6 MB → 0</b>.', 'xanh'),
      ),
    ),
  },

  {
    t: 'The 16 MB limit per result document',
    body: limit16Svg() +
    runMongo(`db.don.aggregate([{ $match: { _id: { $lte: 300000 } } },
  { $group: { _id: null, ds: { $push: '$items' } } }]).toArray()`, `BSONObjectTooLarge: BSON size limit hit while building Message.
  Size: 21811123 (0x14CCFB3); maxSize: 16809984(16MB)`, { hl: [2], hlOut: [1, 2] }) +
    two(
      box('3 usual culprits', '<code class="i">$group: { _id: null, …, $push }</code> · unbounded <code class="i">$lookup</code> array (5.2) · <code class="i">$facet</code> returning lists.', 'do2'),
      box('How to fix', 'Return <b>many small documents</b> via the cursor, or bound every array with <code class="i">$slice</code> or <code class="i">$topN</code>.', 'xanh'),
    ),
  },

  {
    t: 'Materialized views with $merge',
    body: runMongo(`const tongHop = (tu) => db.orders.aggregate([
  { $match: { status: { $in: ['PAID', 'SHIPPED'] }, createdAt: { $gte: tu } } },
  { $group: { _id: { $dateToString: { date: '$createdAt', format: '%Y-%m-%d',
      timezone: 'Asia/Ho_Chi_Minh' } }, soDon: { $sum: 1 }, doanhThu: { $sum: '$total' } } },
  { $set: { capNhatLuc: '$$NOW' } },
  { $merge: { into: 'doanhThuNgay', on: '_id', whenMatched: 'replace', whenNotMatched: 'insert' } }
]);`, `{
  lan1: 287, lan2_chayLai: 287,
  mau: [
    { _id: '2026-01-01', soDon: 3, doanhThu: Decimal128('69300000') },
    { _id: '2026-01-02', soDon: 5, doanhThu: Decimal128('147591200') }
  ]
}`, { hl: [6], hlOut: [2] }) +
    box('Idempotent by design', 'Running the same <code class="i">$merge</code> twice still produces <b>287</b> documents — <code class="i">whenMatched: \'replace\'</code> updates each day instead of duplicating it. Batch jobs <i>will</i> be rerun after a failure.', 'xanh'),
  },

  {
    t: 'Incremental refresh & two $merge traps',
    body: runMongo(`// Recompute ONLY 2026-10-14 (Vietnam time) after a new order arrives
db.orders.aggregate([
  { $match: { status: { $in: ['PAID', 'SHIPPED'] },
    createdAt: { $gte: ISODate('2026-10-13T17:00:00Z'), $lt: ISODate('2026-10-14T17:00:00Z') } } },
  { $group: { _id: /* %Y-%m-%d VN */, soDon: { $sum: 1 }, doanhThu: { $sum: '$total' } } },
  { $set: { capNhatLuc: '$$NOW' } }, { $merge: { into: 'doanhThuNgay', whenMatched: 'replace' } }
]);`, `{ truoc: [ 5, Decimal128('16568000') ],
  sau:   [ 6, Decimal128('26072000') ],
  tongSoDong: 287 }`, { hl: [4, 6], hlOut: [1, 2, 3] }) +
    two(
      box('Trap 1: non-_id without unique index', 'Matching <code class="i">on: \'ma\'</code> without a unique index fails:<br><span class="do" style="font-size:17px">Location51183: Cannot find index to verify that join fields will be unique</span><br>Fix: create unique <code class="i">{ ma: 1 }</code> first, or use <code class="i">_id</code>.', 'do2'),
      box('Trap 2: cancelled last order', '<code class="i">$merge</code> only writes days that <b>still have orders</b>. If a day\'s last order is cancelled, its old row lingers — delete un-rewritten rows in the job (Lab 5.6).', ''),
    ),
  },

  {
    t: '$out vs $merge vs Standard View',
    body: two(
      cot(
        mongosh(`// $out: replaces whole collection, keeps indexes
db.orders.aggregate([
  { $group: { _id: '$status',
              soDon: { $sum: 1 } } },
  { $out: 'bc' }
]);`, { sm: true, hl: [5] }),
        term(`{ soTaiLieu: 4, conTaiLieuCu: 0,
  index: [ '_id_', 'soDon_-1' ] }`, { sm: true }),
      ),
      cot(
        mongosh(`// Standard View: saved pipeline, stores nothing
db.createView('donMoi', 'orders', [
  { $match: { status: 'PENDING' } },
  { $project: { customerId: 1, total: 1 } }
]);`, { sm: true, hl: [2] }),
        term(`{ soDon: 299, laView: 'view',
  mot: [{ _id: 16, customerId: 'KH0012',
          total: Decimal128('117711600') }] }`, { sm: true }),
      ),
    ) +
    bang(['Criterion', 'Standard View', '$out', '$merge'], [
      ['Stores data?', 'No — recomputes every read', 'Yes (full rebuild)', 'Yes (materialized view)'],
      ['Update style', 'Always live', 'Atomic full replace', 'Per-doc upsert / incremental'],
      ['Indexes', 'Uses source collection indexes', 'Keeps target indexes', 'Needs unique index on <code class="i">on</code>'],
      ['Best for', 'Hide fields, clean BI name', 'Nightly full export', 'Fast dashboards (PG 12.4 eq.)'],
    ], { crit: true, co: 17 }),
  },

  {
    t: 'Hacker corner: the "custom report" API',
    body: attackSvg() +
    box('OWASP Top 10 2021 — A03 Injection', 'Prepending <code class="i">{ $match: { status: \'PAID\' } }</code> does <b>not</b> confine later stages. Accepting raw pipeline stages from a client is the MongoDB equivalent of letting users submit raw SQL.', 'do2'),
  },

  {
    t: 'Watching all three attacks succeed on ctshop',
    body: two(
      cot(
        mongosh(`// 1) Read users via PAID orders report
baoCao([{ $limit: 1 },
  { $lookup: { from: 'users',
      pipeline: [], as: 'lo' } },
  { $project: { _id: 0, lo: 1 } }])`, { sm: true, hl: [3] }),
        term(`[{ lo: [
  { _id: 'admin', email: 'admin@ctshop.vn',
    passwordHash: '$2b$12$Qm9yZWQuSnVzd…' },
  { _id: 'kh1', email: 'kh1@example.com', … }
]}]`, { sm: true, hl: [2, 3] }),
      ),
      cot(
        mongosh(`// 2) Rewrite laptop price to 1,000 VND!
baoCao([{ $limit: 1 },
 { $replaceWith: { _id: 'SP001',
   price: { $literal: NumberDecimal('1000') } } },
 { $merge: { into: 'products',
   whenMatched: 'merge',
   whenNotMatched: 'discard' } }])`, { sm: true, hl: [4, 5] }),
        term(`{ giaCu: Decimal128('9504000'),
  giaSauKhiTanCong: Decimal128('1000') }`, { sm: true, hl: [2] }),
      ),
    ) +
    runMongo(`// 3) Server-side JS runs inside mongod (enabled by default!)
db.aggregate([{ $documents: [{}] }, { $project: { _id: 0, mayChuChayJS: { $function: {
  body: 'function() { return "chạy JavaScript tuỳ ý trên máy chủ: " + typeof sleep; }',
  args: [], lang: 'js' } } } }])`, `[ { mayChuChayJS: 'chạy JavaScript tuỳ ý trên máy chủ: function' } ]`, { hl: [2], hlOut: [1] }),
  },

  {
    t: 'Defending against pipeline injection (4 layers)',
    body: layers([
      { t: '1. Parameters only', s: 'Never accept stages from clients', mau: '#2f7d4f', ben: 'Strongest: data, not code (OWASP A03)' },
      { t: '2. Least privilege', s: 'find on orders only', mau: '#336791', ben: 'Blocks $lookup users & $merge products' },
      { t: '3. --noscripting', s: 'security.javascriptEnabled: false', mau: '#e08a1e', ben: 'Disables $function, $where, $accumulator' },
      { t: '4. Allowlist + scan', s: 'Last resort for internal BI', mau: '#b85a2b', ben: 'Deep scan + max len + $limit + maxTimeMS' },
    ], { bh: 52, gap: 18, fs: 20 }) +
    term(`$ docker exec mgo-js mongosh --quiet --eval "db.aggregate([…, { \\$function: … }])"
MongoServerError: PlanExecutor error during aggregation :: caused by ::
  Cannot run server-side javascript without the javascript engine enabled`, { sm: true, hl: [2, 3] }) +
    box('Server-enforced privileges', 'MongoDB checks permissions on <b>every collection</b> a pipeline touches (Ch 9 builds least-privilege roles).', 'lam'),
  },

  {
    t: 'Last resort: stage allowlist + deep operator scan',
    body: mongosh(`const CHO_PHEP = new Set(['$match','$group','$sort','$limit','$project','$count']);
const CAM = new Set(['$lookup','$unionWith','$graphLookup','$out','$merge',
                     '$function','$accumulator','$where','$expr']);
const quet = (v) => v && typeof v === 'object' && Object.entries(v).forEach(([k, x]) => {
  if (CAM.has(k)) throw Error('toán tử bị cấm: ' + k); quet(x); });
const baoCaoAnToan = (p) => {
  if (!Array.isArray(p) || p.length > 5) throw Error('pipeline không hợp lệ');
  p.forEach((s) => { const k = Object.keys(s);
    if (k.length !== 1 || !CHO_PHEP.has(k[0])) throw Error('stage không được phép: ' + k);
    quet(s); });
  return db.orders.aggregate([{ $match: { status: 'PAID' } }, ...p, { $limit: 100 }],
    { maxTimeMS: 2000 }).toArray(); };`, { sm: true, hl: [2, 5, 11] }) +
    two(
      term(`{
  hopLe: '6 dòng',
  lookup: 'TỪ CHỐI — stage không được phép: $lookup',
  giauTrongMatch: 'TỪ CHỐI — toán tử bị cấm: $expr'
}`, { sm: true, hl: [3, 4] }),
      box('Last line, not first', 'Deep scan catches <code class="i">$function</code> hidden inside <code class="i">$match</code> via <code class="i">$expr</code> — but one forgotten operator is a hole. Ch 9 covers <code class="i">?status[$ne]=…</code>.', 'do2'),
      'r64',
    ),
  },

  {
    t: 'At work: the dashboard that slowed down checkout',
    body: dashboardSvg() +
    box('What to bring in your pull request', '1) Scheduled <code class="i">$merge</code> into small summary collections (Ch 7: read from a secondary) · 2) <code class="i">maxTimeMS</code> on dashboard endpoints · 3) Dedicated read-only DB user · 4) <b>Before &amp; after <code class="i">explain</code></b> proving lower keys/docs examined and zero disk spill.', 'xanh'),
  },

  {
    t: 'Practice (35 minutes)',
    body: steps([
      'Run Lesson 5.4\'s monthly report through <code class="i">ke()</code> on <code class="i">ctshop.orders</code> without an index, then with <code class="i">{ status: 1, createdAt: 1 }</code>. Compare plan and counters.',
      'Write an idempotent, incremental <code class="i">$merge</code> job maintaining <code class="i">topKhachThang</code> (top 10 customers per month, Vietnam time).',
      'Rewrite <code class="i">[{ $set: { thang: { $month: \'$ngay\' } } }, { $match: { thang: 3, trangThai: \'PAID\' } }, { $count: \'n\' }]</code> on <code class="i">ch4.don</code> to read only needed index keys. Prove with <code class="i">ke()</code>.',
    ]) +
    box('Suggested answers', `<ul style="font-size:19px;gap:5px">
      <li><b>1)</b> <code class="i">COLLSCAN</code> 2,000 docs → <code class="i">IXSCAN</code> <code class="i">status_1_createdAt_1</code> (~1,425 keys; ESR: equality <code class="i">$in</code> before range).</li>
      <li><b>2)</b> <code class="i">$match</code> → <code class="i">$group</code> by <code class="i">{ thang, kh }</code> → <code class="i">$setWindowFields</code> (<code class="i">$rank</code>) → <code class="i">$match: { hang: { $lte: 10 } }</code> → <code class="i">$merge</code> (<code class="i">replace</code>). Delete the month\'s old rows first (or store 1 doc/month) so dropped customers do not linger.</li>
      <li><b>3)</b> Write <code class="i">$or</code> of per-year March ranges on <code class="i">ngay</code> → OR of two <code class="i">IXSCAN</code>s: <b>22,240 keys, 0 docs</b> (vs 250,324 PAID keys = <b>11× less work</b>).</li>
    </ul>`, 'xanh'),
  },

  {
    t: 'Check yourself — interview questions',
    to: true,
    giua: true,
    body: `<ol>
      <li>How do you verify a pipeline uses an index — and what happens when a blocking stage hits the <b>100 MB</b> limit?</li>
      <li>When should you choose a <b>standard view</b>, <code class="i">$out</code>, or <code class="i">$merge</code>?</li>
      <li>Why is accepting a pipeline from the client unsafe, and what are the top defences?</li>
    </ol>` +
    box('Answers', `<p style="margin:0;font-size:19px;line-height:1.4"><b>1)</b> Check <code class="i">explain</code> for <code class="i">IXSCAN</code> at the start (only early <code class="i">$match</code>/<code class="i">$sort</code> can use an index). At 100 MB, <code class="i">allowDiskUse</code> (default <code class="i">true</code> since 6.0) spills to disk or else fails — fix by carrying fewer fields.<br>
    <b>2)</b> <b>View</b> recomputes on every read (hide fields / clean name); <code class="i">$out</code> replaces the whole collection atomically (full rebuild); <code class="i">$merge</code> upserts per doc for incremental materialized views (needs unique index on <code class="i">on</code>).<br>
    <b>3)</b> <code class="i">$lookup</code> reads other collections, <code class="i">$merge</code>/<code class="i">$out</code> write, <code class="i">$function</code> runs server JS. Fix: parameters only, least-privilege user, <code class="i">--noscripting</code>.</p>`, 'xanh'),
  },

  {
    t: 'Summary & next lesson',
    body: icards([
      [iconSvg('<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>', '#336791'),
        'Explain every hot path', 'Only the start of a pipeline can use an index; check keys, docs and <code class="i">usedDisk</code>.'],
      [iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#2f7d4f'),
        'Filter on stored fields', 'Optimizer moves & splits <code class="i">$match</code>, but never indexes computed fields.'],
      [iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/>', '#e08a1e'),
        '100 MB per stage', 'Spilling works but hurts I/O; carry fewer fields (<b>181.7 → 36.6 → 0 MB</b>).'],
      [iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>', '#b85a2b'),
        '16 MB per document', 'Avoid giant <code class="i">$push</code>, unbounded <code class="i">$lookup</code> and list <code class="i">$facet</code>.'],
      [iconSvg('<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>', '#336791'),
        '$merge · $out · View', 'Store repeated reports with <code class="i">$merge</code> (idempotent, incremental); <code class="i">$out</code> rebuilds; view recomputes.'],
      [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#c0392b'),
        'No client pipelines', 'Accept parameters only, enforce least privilege, disable server-side JS (<code class="i">--noscripting</code>).'],
    ], 3, { fs: 18 }) +
    box('Next lesson', '<b>Lesson 5.6 — Chapter 5 Lab</b>: measure stale rows in <code class="i">$merge</code> and tune production reports · Practice at <b>cuongthai.com/courses/mongodb</b>', 'lam'),
  },
]);
