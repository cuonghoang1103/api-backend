/**
 * mgo-05-4 — MongoDB · Chapter 5 · Lesson 5.4 "Window functions with $setWindowFields" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (chạy thật trên mongosh · MongoDB 8.0 · ctshop, ch5, ch4).
 */
import { lamDeck, mongosh, term, runMongo, bang, two, box, steps, icards, iconSvg, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-05-4',
  code: 'MGO 5.4',
  title: 'Window functions with $setWindowFields',
  sub: 'partitionBy · sortBy · documents & range windows · $shift · $rank · $densify & $fill',
};

/* SVG 1 — Everyday example: class grade book (partitions + sliding window). */
const gradeBook = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <defs><marker id="m1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="8" width="564" height="264" rx="12" fill="#fafafa" stroke="#d5d5d5" stroke-width="2"/>
  <text x="290" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#262626">Rank within each class (partitionBy + sortBy)</text>
  <rect x="26" y="52" width="254" height="204" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="153" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Class 10A1</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#262626">
    <rect x="38" y="92" width="230" height="32" rx="6" fill="#fff" stroke="#c9dbec"/>
    <text x="50" y="114">An</text><text x="126" y="114">9.5</text><text x="184" y="114" fill="#245077" font-weight="700">→ #1</text>
    <rect x="38" y="132" width="230" height="32" rx="6" fill="#fff" stroke="#c9dbec"/>
    <text x="50" y="154">Bình</text><text x="126" y="154">8.0</text><text x="184" y="154" fill="#245077" font-weight="700">→ #2</text>
    <rect x="38" y="172" width="230" height="32" rx="6" fill="#fff" stroke="#c9dbec"/>
    <text x="50" y="194">Chi</text><text x="126" y="194">8.0</text><text x="184" y="194" fill="#245077" font-weight="700">→ #2</text>
  </g>
  <text x="153" y="238" text-anchor="middle" font-size="16" fill="#245077" font-weight="700">rank added to each row</text>

  <rect x="300" y="52" width="254" height="204" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="427" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Class 10A2 (restarts)</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#262626">
    <rect x="312" y="92" width="230" height="32" rx="6" fill="#fff" stroke="#9fd0b2"/>
    <text x="324" y="114">Dũng</text><text x="400" y="114">9.0</text><text x="458" y="114" fill="#1f6b40" font-weight="700">→ #1</text>
    <rect x="312" y="132" width="230" height="32" rx="6" fill="#fff" stroke="#9fd0b2"/>
    <text x="324" y="154">Hà</text><text x="400" y="154">7.5</text><text x="458" y="154" fill="#1f6b40" font-weight="700">→ #2</text>
    <rect x="312" y="172" width="230" height="32" rx="6" fill="#fff" stroke="#9fd0b2"/>
    <text x="324" y="194">Lan</text><text x="400" y="194">7.0</text><text x="458" y="194" fill="#1f6b40" font-weight="700">→ #3</text>
  </g>
  <text x="427" y="238" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">0 rows removed</text>

  <rect x="592" y="8" width="510" height="264" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="847" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Sliding window: average of last 3 tests</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#262626">
    <rect x="614" y="54" width="226" height="34" rx="6" fill="#fff" stroke="#e3c9ae" opacity=".55"/>
    <text x="628" y="77" fill="#777">Test 1</text><text x="708" y="77" fill="#777">7.0</text>
    <rect x="614" y="96" width="226" height="34" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
    <text x="628" y="119">Test 2</text><text x="708" y="119">8.0</text>
    <rect x="614" y="138" width="226" height="34" rx="6" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
    <text x="628" y="161">Test 3</text><text x="708" y="161">8.5</text>
    <rect x="614" y="180" width="226" height="34" rx="6" fill="#ffe69c" stroke="#b85a2b" stroke-width="2.5"/>
    <text x="628" y="203" font-weight="700">Test 4</text><text x="708" y="203" font-weight="700">9.5</text><text x="756" y="203" font-weight="700" fill="#b85a2b">← now</text>
  </g>
  <path d="M848,98 L866,98 L866,212 L848,212" fill="none" stroke="#b85a2b" stroke-width="3"/>
  <line x1="866" y1="155" x2="896" y2="155" stroke="#b85a2b" stroke-width="3" marker-end="url(#m1)"/>
  <rect x="902" y="116" width="184" height="78" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="994" y="148" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">avg = 8.67</text>
  <text x="994" y="176" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">docs: [-2, 0]</text>
  <text x="847" y="250" text-anchor="middle" font-size="16" fill="#7a3d12" font-weight="700">window slides down the page row by row</text>
</svg>`;

/* SVG 2 — $group collapses vs $setWindowFields enriches every doc. */
const groupVsWindow = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs><marker id="m2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <rect x="8" y="6" width="534" height="200" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="275" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">$group — collapses documents</text>
  <g font-family="Menlo,monospace" font-size="16">
    <rect x="28" y="50" width="142" height="26" rx="5" fill="#eef4fa" stroke="#336791"/><text x="99" y="69" text-anchor="middle" fill="#245077">HN · 100</text>
    <rect x="28" y="82" width="142" height="26" rx="5" fill="#eef4fa" stroke="#336791"/><text x="99" y="101" text-anchor="middle" fill="#245077">HN · 200</text>
    <rect x="28" y="114" width="142" height="26" rx="5" fill="#f1f9f4" stroke="#2f7d4f"/><text x="99" y="133" text-anchor="middle" fill="#1f6b40">DN · 300</text>
    <rect x="28" y="146" width="142" height="26" rx="5" fill="#f1f9f4" stroke="#2f7d4f"/><text x="99" y="165" text-anchor="middle" fill="#1f6b40">DN · 250</text>
  </g>
  <line x1="180" y1="111" x2="264" y2="111" stroke="#a52a1d" stroke-width="3" marker-end="url(#m2)"/>
  <text x="222" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">collapse</text>
  <g font-family="Menlo,monospace" font-size="17" font-weight="700">
    <rect x="276" y="64" width="244" height="38" rx="7" fill="#fff" stroke="#336791" stroke-width="2"/><text x="398" y="89" text-anchor="middle" fill="#245077">HN · sum: 300</text>
    <rect x="276" y="118" width="244" height="38" rx="7" fill="#fff" stroke="#2f7d4f" stroke-width="2"/><text x="398" y="143" text-anchor="middle" fill="#1f6b40">DN · sum: 550</text>
  </g>
  <text x="275" y="196" text-anchor="middle" font-size="16" fill="#a52a1d" font-weight="700">4 docs → 2 docs (individual rows discarded)</text>

  <rect x="568" y="6" width="534" height="200" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="835" y="34" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">$setWindowFields — keeps every doc</text>
  <g font-family="Menlo,monospace" font-size="16">
    <rect x="586" y="50" width="142" height="26" rx="5" fill="#eef4fa" stroke="#336791"/><text x="657" y="69" text-anchor="middle" fill="#245077">HN · 100</text>
    <rect x="586" y="82" width="142" height="26" rx="5" fill="#eef4fa" stroke="#336791"/><text x="657" y="101" text-anchor="middle" fill="#245077">HN · 200</text>
    <rect x="586" y="114" width="142" height="26" rx="5" fill="#fff" stroke="#2f7d4f"/><text x="657" y="133" text-anchor="middle" fill="#1f6b40">DN · 300</text>
    <rect x="586" y="146" width="142" height="26" rx="5" fill="#fff" stroke="#2f7d4f"/><text x="657" y="165" text-anchor="middle" fill="#1f6b40">DN · 250</text>
  </g>
  <line x1="736" y1="111" x2="796" y2="111" stroke="#1f6b40" stroke-width="3" marker-end="url(#m2)"/>
  <text x="766" y="99" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">add</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="806" y="50" width="276" height="26" rx="5" fill="#fff" stroke="#336791"/><text x="944" y="69" text-anchor="middle" fill="#245077">HN · 100 · sum: 300</text>
    <rect x="806" y="82" width="276" height="26" rx="5" fill="#fff" stroke="#336791"/><text x="944" y="101" text-anchor="middle" fill="#245077">HN · 200 · sum: 300</text>
    <rect x="806" y="114" width="276" height="26" rx="5" fill="#fff" stroke="#2f7d4f"/><text x="944" y="133" text-anchor="middle" fill="#1f6b40">DN · 300 · sum: 550</text>
    <rect x="806" y="146" width="276" height="26" rx="5" fill="#fff" stroke="#2f7d4f"/><text x="944" y="165" text-anchor="middle" fill="#1f6b40">DN · 250 · sum: 550</text>
  </g>
  <text x="835" y="196" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">4 docs → 4 docs (MongoDB 5.0+)</text>
</svg>`;

/* SVG 3 — Running total ['unbounded', 'current'] + $shift by: -1. */
const runningAndShift = () => `<svg viewBox="0 0 1110 158" width="1110" height="158" font-family="Arial">
  <defs><marker id="m3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <path d="M24,48 L24,34 L816,34 L816,48" fill="none" stroke="#336791" stroke-width="3"/>
  <text x="420" y="24" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">luyKe · documents: ['unbounded', 'current']  →  2300.8 + 3097.2 + 1797 = 7195.0M</text>
  <g font-family="Menlo,monospace" font-size="16" font-weight="700">
    <rect x="24"  y="54" width="224" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/><text x="136" y="83" text-anchor="middle" fill="#245077">2026-01 · 2300.8M</text>
    <rect x="308" y="54" width="224" height="46" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/><text x="420" y="83" text-anchor="middle" fill="#245077">2026-02 · 3097.2M</text>
    <rect x="592" y="54" width="224" height="46" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/><text x="704" y="83" text-anchor="middle" fill="#7a3d12">2026-03 · 1797.0M</text>
    <rect x="876" y="54" width="214" height="46" rx="8" fill="#f5f5f5" stroke="#bfbfbf" stroke-width="2"/><text x="983" y="83" text-anchor="middle" fill="#666">2026-04 · 2942.2M</text>
  </g>
  <text x="136" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">$shift(-1) → null</text>
  <path d="M210,104 Q278,136 346,106" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m3)"/>
  <text x="278" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">$shift(-1)</text>
  <path d="M494,104 Q562,136 630,106" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m3)"/>
  <text x="562" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">$shift(-1)</text>
  <path d="M778,104 Q846,136 914,106" fill="none" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m3)"/>
  <text x="846" y="148" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">$shift(-1)</text>
</svg>`;

/* SVG 4 — documents: [-6, 0] vs range: [-6, 'current'] when a day is missing. */
const docVsRange = () => {
  const days = ['Mar 1', 'Mar 2', 'Mar 3', 'Mar 4', 'Mar 5', 'Mar 6', 'Mar 7', 'Mar 8', 'Mar 9'];
  let s = `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">`;
  s += `<path d="M134,88 L134,70 L1096,70 L1096,88" fill="none" stroke="#e08a1e" stroke-width="3.5"/>`;
  s += `<text x="615" y="30" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">documents: [-6, 0]  →  takes 7 ROWS (reaches back to Mar 2 = 8 calendar days!)</text>`;
  s += `<text x="615" y="56" text-anchor="middle" font-size="16" fill="#7a3d12">skips missing Mar 5 and grabs Mar 2 to fill 7 rows</text>`;
  days.forEach((d, i) => {
    const x = 12 + i * 122;
    const miss = i === 4, cur = i === 8;
    const fill = miss ? '#fdf0ee' : cur ? '#fff3c4' : i >= 2 ? '#f1f9f4' : i === 1 ? '#fff7ef' : '#f5f5f5';
    const str = miss ? '#c0392b' : cur ? '#b85a2b' : i >= 2 ? '#2f7d4f' : i === 1 ? '#e08a1e' : '#bfbfbf';
    s += `<rect x="${x}" y="94" width="108" height="54" rx="8" fill="${fill}" stroke="${str}" stroke-width="${cur || miss ? 3 : 2}"${miss ? ' stroke-dasharray="6 4"' : ''}/>`;
    s += `<text x="${x + 54}" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="${miss ? '#a52a1d' : '#262626'}">${d}</text>`;
    s += `<text x="${x + 54}" y="140" text-anchor="middle" font-size="16" fill="${miss ? '#c0392b' : '#555'}">${miss ? 'no doc' : cur ? 'current' : 'orders'}</text>`;
  });
  s += `<path d="M256,154 L256,172 L1096,172 L1096,154" fill="none" stroke="#2f7d4f" stroke-width="3.5"/>`;
  s += `<text x="676" y="204" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">range: [-6, 'current'], unit: 'day'  →  strictly 7 CALENDAR DAYS (Mar 3 – Mar 9)</text>`;
  s += `<text x="676" y="230" text-anchor="middle" font-size="16" fill="#2f7d4f">averages the 6 existing days (or $densify + $fill 0 first if Mar 5 truly had 0 orders)</text>`;
  return s + '</svg>';
};

/* SVG 5 — Why $densify drifts in UTC and how 00:00 UTC day-1 keys fix it. */
const densifyDrift = () => {
  const bad = [
    ['Dec 31 17:00', 'ok'], ['Jan 31 17:00', 'ok'], ['Feb 28 17:00', 'warn'],
    ['Mar 28 17:00', 'bad'], ['Apr 28 17:00', 'bad'], ['May 28 ≠ 31', 'hit'],
  ];
  const good = ['2026-01-01', '2026-02-01', '2026-03-01', '2026-04-01', '2026-05-01', '2026-06-01'];
  let s = `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">`;
  s += `<defs><marker id="m5r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>`;
  s += `<marker id="m5g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>`;
  s += `<text x="16" y="20" font-size="17" font-weight="800" fill="#a52a1d">✗ UTC stepping from VN midnight (17:00Z): no Feb 31 → keys drift to the 28th and miss real May 31 / Jun 30</text>`;
  bad.forEach(([t, st], i) => {
    const x = 16 + i * 184;
    const fill = st === 'hit' ? '#fde2e0' : st === 'bad' ? '#fdf0ee' : st === 'warn' ? '#fff3c4' : '#f5f5f5';
    const str = st === 'ok' ? '#888' : st === 'warn' ? '#e08a1e' : '#c0392b';
    s += `<rect x="${x}" y="30" width="158" height="44" rx="8" fill="${fill}" stroke="${str}" stroke-width="2.5"/>`;
    s += `<text x="${x + 79}" y="58" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="${st === 'ok' ? '#333' : '#a52a1d'}">${t}</text>`;
    if (i < 5) s += `<line x1="${x + 160}" y1="52" x2="${x + 180}" y2="52" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m5r)"/>`;
  });
  s += `<text x="16" y="106" font-size="17" font-weight="800" fill="#1f6b40">✓ Fix: build day-1 calendar keys from VN year &amp; month at 00:00 UTC — day 1 exists in every month (zero drift)</text>`;
  good.forEach((t, i) => {
    const x = 16 + i * 184;
    s += `<rect x="${x}" y="116" width="158" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>`;
    s += `<text x="${x + 79}" y="144" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">${t}</text>`;
    if (i < 5) s += `<line x1="${x + 160}" y1="138" x2="${x + 180}" y2="138" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m5g)"/>`;
  });
  return s + '</svg>';
};

/* SVG 6 — Inter-purchase time: $shift(-1) + $dateDiff. */
const interPurchase = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs>
    <marker id="m6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m6g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <g font-family="Menlo,monospace" font-size="16">
    <rect x="12" y="14" width="210" height="62" rx="9" fill="#f5f5f5" stroke="#999" stroke-width="2"/>
    <text x="117" y="39" text-anchor="middle" font-weight="700" fill="#333">Order #1</text>
    <text x="117" y="63" text-anchor="middle" fill="#a52a1d">truoc: null (drop)</text>

    <rect x="326" y="14" width="210" height="62" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="431" y="39" text-anchor="middle" font-weight="700" fill="#245077">Order #2</text>
    <text x="431" y="63" text-anchor="middle" fill="#245077">truoc = Order #1</text>

    <rect x="640" y="14" width="210" height="62" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="745" y="39" text-anchor="middle" font-weight="700" fill="#245077">Order #3</text>
    <text x="745" y="63" text-anchor="middle" fill="#245077">truoc = Order #2</text>
  </g>
  <line x1="226" y1="45" x2="320" y2="45" stroke="#b85a2b" stroke-width="3" marker-end="url(#m6)"/>
  <text x="273" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">$dateDiff</text>
  <text x="273" y="68" text-anchor="middle" font-size="16" fill="#666">gap 1</text>

  <line x1="540" y1="45" x2="634" y2="45" stroke="#b85a2b" stroke-width="3" marker-end="url(#m6)"/>
  <text x="587" y="34" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">$dateDiff</text>
  <text x="587" y="68" text-anchor="middle" font-size="16" fill="#666">gap 2</text>

  <line x1="854" y1="45" x2="898" y2="45" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m6g)"/>
  <rect x="904" y="10" width="194" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1001" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">$avg per user</text>
  <text x="1001" y="64" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">28.2d · 16.5d</text>
  <text x="555" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Churn trigger: send a reminder when a customer goes 2× their usual gap without ordering.</text>
</svg>`;

/* SVG 7 — Production monthly leaderboard pipeline. */
const leaderboardArch = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs><marker id="m7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="12"  y="12" width="234" height="92" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="129" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">db.orders</text>
  <text x="129" y="78" text-anchor="middle" font-size="16" fill="#555">raw orders &amp; events</text>

  <line x1="250" y1="58" x2="294" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#m7)"/>
  <rect x="300" y="12" width="234" height="92" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="417" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">$setWindowFields</text>
  <text x="417" y="78" text-anchor="middle" font-size="16" fill="#555">partition + rank stage</text>

  <line x1="538" y1="58" x2="582" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#m7)"/>
  <rect x="588" y="12" width="214" height="92" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="695" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">nightly $merge</text>
  <text x="695" y="78" text-anchor="middle" font-size="16" fill="#555">Lesson 5.5</text>

  <line x1="806" y1="58" x2="850" y2="58" stroke="#b85a2b" stroke-width="3" marker-end="url(#m7)"/>
  <rect x="856" y="12" width="242" height="92" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="977" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">leaderboard col.</text>
  <text x="977" y="78" text-anchor="middle" font-size="16" fill="#555">fast read by userId</text>

  <rect x="12" y="124" width="1086" height="42" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="555" y="151" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">✗ Before window functions: load the entire list into app code and sort in memory — slow, and wrong on ties.</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icoWave = iconSvg('<path d="M3 17l5-5 4 4 9-10"/><path d="M16 6h5v5"/>', '#336791');
const icoGauge = iconSvg('<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>', '#e08a1e');
const icoStep = iconSvg('<path d="M4 18h5v-6h6V6h5"/>', '#2f7d4f');
const icoTop = iconSvg('<path d="M6 18V9m6 9V5m6 13v-7"/>', '#b85a2b');
const icoSplit = iconSvg('<rect x="3" y="4" width="7" height="16" rx="2"/><rect x="14" y="4" width="7" height="16" rx="2"/>', '#336791');
const icoMedal = iconSvg('<circle cx="12" cy="9" r="5"/><path d="M9 13.8L7 21l5-3 5 3-2-7.2"/>', '#e08a1e');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 5 — The aggregation pipeline', bai: '5.4' }, [
  /* 1. Cover */
  { cover: true, t: 'Window functions with<br>$setWindowFields',
    sub: 'Running totals, ranks, moving averages and gap filling —<br>without collapsing your documents.' },

  /* 2. Learning goals */
  { t: 'What you will get from this lesson', to: true, body: `
<ul>
<li>How ${c('$setWindowFields')} (5.0+) computes over neighbours without collapsing docs</li>
<li><b>Running totals</b>, <b>MoM growth</b> (${c('$shift')}), <b>event gaps</b> and <b>share of total</b></li>
<li><b>Ranking per partition</b>: ${c('$rank')}, ${c('$denseRank')} and ${c('$documentNumber')}</li>
<li>${c('documents')} vs ${c('range')} windows — and why missing days separate them</li>
<li>Filling gaps with ${c('$densify')} + ${c('$fill')} without the <b>UTC drift trap</b></li>
</ul>
${box('🔁 Coming from SQL / PostgreSQL?', `Same ideas as ${c('OVER (PARTITION BY … ORDER BY …)')}: ${c('LAG/LEAD')} → ${c('$shift')} · ${c('RANK')} → ${c('$rank')} · ${c('DENSE_RANK')} → ${c('$denseRank')} · ${c('ROW_NUMBER')} → ${c('$documentNumber')}.`, 'lam')}` },

  /* 3. Everyday example first */
  { t: 'Everyday example first: the class grade book', body: `
${gradeBook()}
<p style="font-size:21px;margin:0">Nothing is removed from the grade book: each student row gets an extra number computed from its <b>neighbours</b>.</p>
${two(
  box('Split &amp; order', `Split by class (10A1, 10A2…) → ${c('partitionBy')}. Order rows by score or date → ${c('sortBy')}.`, 'lam'),
  box('Slide &amp; write', `Pick which neighbours count → ${c('window')}. Write the computed column onto every row → ${c('output')}.`, 'xanh')
)}` },

  /* 4. $group vs $setWindowFields + 4 clauses */
  { t: '$group vs $setWindowFields — and the four clauses', body: `
${groupVsWindow()}
${flow([
  { t: 'partitionBy', s: 'split into groups', mau: '#336791' },
  { t: 'sortBy', s: 'order inside group', mau: '#e08a1e' },
  { t: 'window', s: 'docs · range · full', mau: '#b85a2b' },
  { t: 'output', s: '$sum $avg $rank…', mau: '#2f7d4f' },
], { h: 128, fs: 21 })}
${box('When to reach for it', `Whenever a report asks for <b>both</b> the individual item <i>and</i> its context: “this month’s revenue <b>and</b> the running total”, “this customer <b>and</b> their rank in the city”.`, 'lam')}` },

  /* 5. Running total & MoM growth — pipeline */
  { t: 'Running total and month-over-month growth (1/2)', body: `
${mongosh(`db.orders.aggregate([
  { $match: { status: { $in: ['PAID', 'SHIPPED'] } } },
  { $group: {
    _id: { $dateToString: { date: '$createdAt', format: '%Y-%m', timezone: 'Asia/Ho_Chi_Minh' } },
    dt:  { $sum: { $toDouble: '$total' } } } },
  { $setWindowFields: { sortBy: { _id: 1 }, output: {
    luyKe:      { $sum: '$dt', window: { documents: ['unbounded', 'current'] } },
    thangTruoc: { $shift: { output: '$dt', by: -1 } } } } },
  { $project: {
    trieu:      { $round: [{ $divide: ['$dt', 1e6] }, 1] },
    luyKeTrieu: { $round: [{ $divide: ['$luyKe', 1e6] }, 1] },
    tangTruong: { $cond: [{ $eq: ['$thangTruoc', null] }, null, { $concat: [{ $toString: { $round: [
      { $multiply: [{ $subtract: [{ $divide: ['$dt', '$thangTruoc'] }, 1] }, 100] }, 1] } }, '%'] }] } } }
])`, { sm: true, hl: [6, 7, 8] })}
${runningAndShift()}` },

  /* 6. Running total & MoM growth — real output */
  { t: 'Running total and month-over-month growth (2/2)', body: `
${term(`[
  { _id: '2026-01', trieu: 2300.8, luyKeTrieu:  2300.8, tangTruong: null },
  { _id: '2026-02', trieu: 3097.2, luyKeTrieu:  5398,   tangTruong: '34.6%' },
  { _id: '2026-03', trieu: 1797,   luyKeTrieu:  7195,   tangTruong: '-42%' },
  { _id: '2026-04', trieu: 2942.2, luyKeTrieu: 10137.2, tangTruong: '63.7%' },
  { _id: '2026-05', trieu: 2764.3, luyKeTrieu: 12901.5, tangTruong: '-6%' },
  { _id: '2026-06', trieu: 3073.3, luyKeTrieu: 15974.8, tangTruong: '11.2%' },
  { _id: '2026-07', trieu: 2112.4, luyKeTrieu: 18087.2, tangTruong: '-31.3%' },
  { _id: '2026-08', trieu: 2780.9, luyKeTrieu: 20868.1, tangTruong: '31.6%' },
  { _id: '2026-09', trieu: 3358.9, luyKeTrieu: 24227,   tangTruong: '20.8%' },
  { _id: '2026-10', trieu: 2491.3, luyKeTrieu: 26718.2, tangTruong: '-25.8%' }
]`, { sm: true, hl: [2, 3, 4, 11], title: 'ctshop · db.orders · 2026 monthly revenue (million VND)' })}
${two(
  box('Stage order matters', `${c('$group')} first (one doc per month), ${c('$setWindowFields')} second. By October, ${c('luyKeTrieu')} reaches <b>26.7 billion</b>.`, 'xanh'),
  box('Handle the first row', `${c('$shift')} by ${c('-1')} is <b>null</b> in Jan — ${c('$cond')} returns ${c('null')} instead of dividing by nothing. Feb: <b>+34.6%</b>, Mar: <b>−42%</b>.`, 'lam')
)}` },

  /* 7. Ranking inside each partition */
  { t: 'Ranking inside each partition: top 2 per city', body: `
${runMongo(`db.orders.aggregate([
  { $match: { status: { $in: ['PAID', 'SHIPPED'] } } },
  { $group: { _id: { city: '$shipTo.city', kh: '$customerId' }, dt: { $sum: '$total' } } },
  { $setWindowFields: { partitionBy: '$_id.city', sortBy: { dt: -1 }, output: { hang: { $rank: {} } } } },
  { $match: { hang: { $lte: 2 } } },
  { $project: { _id: 0, thanhPho: '$_id.city', kh: '$_id.kh', hang: 1, dt: 1 } },
  { $sort: { thanhPho: 1, hang: 1 } }, { $limit: 6 }
])`, `[
  { thanhPho: 'Cần Thơ', kh: 'KH0066', hang: 1, dt: Decimal128('384710400') },
  { thanhPho: 'Cần Thơ', kh: 'KH0191', hang: 2, dt: Decimal128('319656000') },
  { thanhPho: 'Huế',     kh: 'KH0174', hang: 1, dt: Decimal128('333320800') },
  { thanhPho: 'Huế',     kh: 'KH0128', hang: 2, dt: Decimal128('219430800') },
  { thanhPho: 'Hà Nội',  kh: 'KH0023', hang: 1, dt: Decimal128('255304000') },
  { thanhPho: 'Hà Nội',  kh: 'KH0111', hang: 2, dt: Decimal128('248727600') }
]`, { hl: [4, 5], hlOut: [2, 4, 6], title: 'ctshop · db.orders' })}
${box('Why not $topN (Lesson 5.1)?', `${c('partitionBy')} restarts per city, and ${c('hang')} is a field you can display (“#2 in Cần Thơ”) and filter on.`, 'xanh')}` },

  /* 8. Ties: $rank, $denseRank, $documentNumber */
  { t: 'Ties: $rank, $denseRank and $documentNumber', body: `
${runMongo(`db.diem.aggregate([
  { $setWindowFields: { sortBy: { d: -1 }, output: {
    rank: { $rank: {} }, denseRank: { $denseRank: {} }, documentNumber: { $documentNumber: {} } } } },
  { $project: { _id: 0 } }
])`, `[
  { ten: 'An',   d: 9, rank: 1, denseRank: 1, documentNumber: 1 },
  { ten: 'Bình', d: 8, rank: 2, denseRank: 2, documentNumber: 2 },
  { ten: 'Chi',  d: 8, rank: 2, denseRank: 2, documentNumber: 3 },
  { ten: 'Dũng', d: 7, rank: 4, denseRank: 3, documentNumber: 4 },
  { ten: 'Hà',   d: 6, rank: 5, denseRank: 4, documentNumber: 5 }
]`, { hl: [3], hlOut: [3, 4, 5], title: 'ch5 · db.diem' })}
${bang(['Operator', 'Scores 9, 8, 8, 7, 6', 'Tie rule & best use'], [
  [c('$rank'), '<b>1, 2, 2, 4, 5</b> (skips 3)', 'Olympic medals (two silvers, no bronze)'],
  [c('$denseRank'), '<b>1, 2, 2, 3, 4</b> (no gaps)', 'Top-N score tiers and brackets'],
  [c('$documentNumber'), '<b>1, 2, 3, 4, 5</b> (arbitrary tie)', 'Pagination — add a 2nd sort key for deterministic ties'],
], { crit: true, co: 18 })}` },

  /* 9. Trap: a window without an order */
  { t: 'Trap: a window without an order', body: `
${runMongo(`db.diem.aggregate([{ $setWindowFields: { output: {
  luyKe: { $sum: '$d', window: { documents: ['unbounded', 'current'] } }
} } }])`, `MongoServerError: Document-based bounds require a sortBy`, { hl: [2], hlOut: [1], title: 'ch5 · db.diem' })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Missing or wrong sort key</b></p>
<p style="font-size:19px;margin:6px 0 0">Forgetting ${c('sortBy')} throws an error (a gift!).</p>
<p style="font-size:19px;margin:6px 0 0">The <b>silent</b> bug: sorting on ${c("'10/2026'")} instead of ISO — string order puts October before February (${c("'02/2026'")}).</p>`,
  `<p style="font-size:20px;margin:0"><b>Sort by Date or ISO string</b></p>
<p style="font-size:19px;margin:6px 0 0">Always include ${c('sortBy')} on a real ${c('ISODate')} or an ISO key (${c("'2026-02'")} &lt; ${c("'2026-10'")}).</p>
<p style="font-size:19px;margin:6px 0 0">For ties, add a deterministic second sort field.</p>`
)}
${box('When is sortBy optional?', `Only when the window covers the <b>whole partition</b> with no bounds (e.g., computing a grand total for percentage share).`, 'lam')}` },

  /* 10. Moving average over time: range windows */
  { t: 'Moving average over time: range windows', body: `
${runMongo(`db.don.aggregate([
  { $match: { ngay: { $gte: ISODate('2026-02-28T17:00:00Z'), $lt: ISODate('2026-03-14T17:00:00Z') } } },
  { $group: { _id: { $dateTrunc: { date: '$ngay', unit: 'day', timezone: 'Asia/Ho_Chi_Minh' } },
              n: { $sum: 1 } } },
  { $setWindowFields: { sortBy: { _id: 1 }, output: {
    tb7:              { $avg: '$n', window: { range: [-6, 'current'], unit: 'day' } },
    soNgayTrongCuaSo: { $count: {}, window: { range: [-6, 'current'], unit: 'day' } } } } },
  { $project: { _id: 0, ngay: { $dateToString: { date: '$_id', format: '%d/%m',
                timezone: 'Asia/Ho_Chi_Minh' } }, n: 1, tb7: { $round: ['$tb7', 0] }, soNgayTrongCuaSo: 1 } },
  { $skip: 4 }, { $limit: 5 }
])`, `[
  { n: 1385, soNgayTrongCuaSo: 5, ngay: '05/03', tb7: 1384 },
  { n: 1387, soNgayTrongCuaSo: 6, ngay: '06/03', tb7: 1384 },
  { n: 1456, soNgayTrongCuaSo: 7, ngay: '07/03', tb7: 1395 },
  { n: 1432, soNgayTrongCuaSo: 7, ngay: '08/03', tb7: 1399 },
  { n: 1456, soNgayTrongCuaSo: 7, ngay: '09/03', tb7: 1407 }
]`, { hl: [6, 7], hlOut: [2, 3], title: 'ch4 · db.don (1M orders)' })}
<p style="font-size:20px;margin:0"><b>Watch warm-up days:</b> ${c('soNgayTrongCuaSo')} is <b>5</b> on 05/03 and <b>6</b> on 06/03 (data starts 01/03). Hide warm-up rows or label them “available days”.</p>` },

  /* 11. documents vs range when days are missing */
  { t: 'documents vs range when days are missing', body: `
${docVsRange()}
${bang(['Window kind', 'Bounds count', 'When a day is absent', 'Typical use'], [
  [c('documents: [-6, 0]'), 'Position (rows)', 'Reaches further back — 7 rows may span 8+ days', 'Last N orders, last 3 tests'],
  [c("range: [-6, 'current'], unit: 'day'"), 'sortBy value distance', 'Always 7 calendar days (averages 6 existing docs)', 'True 7-day moving average'],
], { crit: true, co: 19 })}
<p style="font-size:20px;margin:0">If a missing day genuinely had <b>zero orders</b> and should pull the average down, fill it with ${c('$densify')} + ${c('$fill')} first.</p>` },

  /* 12. Filling gaps: $densify & $fill — the time zone trap */
  { t: 'Filling gaps: $densify & $fill — the time zone trap', body: `
${runMongo(`db.orders.aggregate([
  { $match: { customerId: 'KH0001' } },
  { $group: { _id: { $dateTrunc: { date: '$createdAt', unit: 'month',
              timezone: 'Asia/Ho_Chi_Minh' } }, n: { $sum: 1 } } },
  { $densify: { field: '_id', range: { step: 1, unit: 'month',
    bounds: [ISODate('2025-12-31T17:00:00Z'), ISODate('2026-06-30T17:00:00Z')] } } },
  { $fill: { output: { n: { value: 0 } } } }, { $sort: { _id: 1 } }
])`, `[
  { _id: ISODate('2025-12-31T17:00:00.000Z'), n: 2 },
  { _id: ISODate('2026-01-31T17:00:00.000Z'), n: 1 },
  { _id: ISODate('2026-02-28T17:00:00.000Z'), n: 1 },
  { _id: ISODate('2026-03-28T17:00:00.000Z'), n: 0 },
  …
  { _id: ISODate('2026-05-28T17:00:00.000Z'), n: 0 },
  { _id: ISODate('2026-05-31T17:00:00.000Z'), n: 2 },
]`, { hl: [3, 4, 5, 6], hlOut: [5, 7, 8], title: 'ctshop · db.orders (broken chart!)' })}
${box('Trap — $densify has no timezone', `No error, yet fake <b>28th-of-month</b> docs (${c('n: 0')}) sit right beside real <b>31st/30th</b> docs — breaking the chart.`, 'do2')}` },

  /* 13. Fixing $densify */
  { t: 'Fixing $densify: calendar-day keys at 00:00 UTC', body: `
${densifyDrift()}
${two(
  mongosh(`db.orders.aggregate([
  { $match: { customerId: 'KH0001' } },
  { $group: { _id: { $dateFromParts: {
    year:  { $year:  { date: '$createdAt', timezone: 'Asia/Ho_Chi_Minh' } },
    month: { $month: { date: '$createdAt', timezone: 'Asia/Ho_Chi_Minh' } }
  } }, n: { $sum: 1 } } },
  { $densify: { field: '_id', range: { step: 1, unit: 'month',
    bounds: [ISODate('2026-01-01'), ISODate('2026-11-01')] } } },
  { $fill: { output: { n: { value: 0 } } } }, { $sort: { _id: 1 } },
  { $project: { _id: 0, n: 1,
    thang: { $dateToString: { date: '$_id', format: '%m/%Y' } } } }
])`, { sm: true, hl: [3, 4, 5, 8] }),
  term(`[
  { n: 2, thang: '01/2026' },
  { n: 1, thang: '02/2026' },
  { n: 1, thang: '03/2026' },
  { n: 0, thang: '04/2026' },
  { n: 0, thang: '05/2026' },
  { n: 2, thang: '06/2026' },
  { n: 3, thang: '07/2026' },
  { n: 0, thang: '08/2026' },
  { n: 1, thang: '09/2026' },
  { n: 0, thang: '10/2026' }
]`, { sm: true, hl: [5, 6, 9, 11], title: '10 months · sum = 10' }),
  'r73'
)}` },

  /* 14. Pattern 1: time between events */
  { t: 'Pattern 1: time between events ($shift + $dateDiff)', body: `
${interPurchase()}
${runMongo(`db.orders.aggregate([
  { $match: { customerId: { $in: ['KH0001', 'KH0002'] } } },
  { $setWindowFields: { partitionBy: '$customerId', sortBy: { createdAt: 1 },
    output: { truoc: { $shift: { output: '$createdAt', by: -1 } } } } },
  { $match: { truoc: { $ne: null } } },
  { $group: { _id: '$customerId', soLanQuayLai: { $sum: 1 },
    tbNgay: { $avg: { $dateDiff: { startDate: '$truoc', endDate: '$createdAt', unit: 'day' } } } } },
  { $project: { soLanQuayLai: 1, tbNgay: { $round: ['$tbNgay', 1] } } }, { $sort: { _id: 1 } }
])`, `[
  { _id: 'KH0001', soLanQuayLai: 9, tbNgay: 28.2 },
  { _id: 'KH0002', soLanQuayLai: 15, tbNgay: 16.5 }
]`, { hl: [3, 4, 7], hlOut: [2, 3], title: 'ctshop · db.orders' })}` },

  /* 15. Pattern 2: share of total & other operators */
  { t: 'Pattern 2: share of total & more window operators', body: `
${two(
  mongosh(`db.orders.aggregate([
  { $match: { status: { $in: ['PAID', 'SHIPPED'] } } },
  { $group: { _id: '$shipTo.city',
              dt: { $sum: { $toDouble: '$total' } } } },
  { $setWindowFields: { output: { tong: { $sum: '$dt' } } } },
  { $project: { phanTram: { $round: [
    { $multiply: [{ $divide: ['$dt', '$tong'] }, 100] }, 1] } } },
  { $sort: { phanTram: -1 } }
])`, { sm: true, hl: [5] }),
  term(`[
  { _id: 'Đà Nẵng',   phanTram: 23.2 },
  { _id: 'Hải Phòng', phanTram: 18.5 },
  { _id: 'Hà Nội',    phanTram: 16.2 },
  { _id: 'Cần Thơ',   phanTram: 15.3 },
  { _id: 'Huế',       phanTram: 14.1 },
  { _id: 'TP.HCM',    phanTram: 12.7 }
]`, { sm: true, hl: [2], title: 'ctshop · one-pass share (%)' }),
  'r64'
)}
<p style="font-size:20px;margin:0">No ${c('sortBy')} &amp; no bounds = whole partition → grand total in <b>one pass</b>. More operators:</p>
${icards([
  [icoWave, '$expMovingAvg', 'Exponential moving average — weights recent points more.'],
  [icoGauge, '$derivative / $integral', 'Rate of change and area under curve for sensor data.'],
  [icoStep, '$locf', 'Last observation carried forward — fills nulls from prior row.'],
  [icoTop, '$minN / $maxN', 'Smallest or largest N values inside each window.'],
], 2, { fs: 17 })}` },

  /* 16. At work: the sales leaderboard */
  { t: 'At work: the monthly sales leaderboard', body: `
${leaderboardArch()}
<p style="font-size:21px;margin:0"><b>Three decisions a code reviewer will ask you to write down:</b></p>
${icards([
  [icoSplit, '1. Partition scope', `Rank per region, per city, or per class? Define ${c('partitionBy')} explicitly before coding.`],
  [icoMedal, '2. Tie rule', `Pick ${c('$rank')} vs ${c('$denseRank')} deliberately — plus a 2nd ${c('sortBy')} key if ties must break.`],
  [icoClock, '3. Month time zone', `State which time zone defines “this month” (${c('Asia/Ho_Chi_Minh')}) so midnight orders land right.`],
], 3, { fs: 18 })}
${box('Why nightly $merge?', `Pre-computing ranks into a small collection lets every user profile page load “your rank” with one indexed lookup.`, 'xanh')}` },

  /* 17. What interviewers ask */
  { t: 'What an interviewer will ask', body: `
${bang(['Interview question', 'Crisp, senior answer'], [
  [`${c('$group')} vs ${c('$setWindowFields')}?`, `${c('$group')} collapses each group into one doc; ${c('$setWindowFields')} keeps every doc and adds window-computed fields.`],
  [`${c('documents')} vs ${c('range')} window?`, `Position (last N rows) vs ${c('sortBy')} value distance (last N days) — they differ whenever days are missing.`],
  [`${c('$rank')} / ${c('$denseRank')} / ${c('$documentNumber')}?`, `<b>1-2-2-4</b> (gaps) vs <b>1-2-2-3</b> (dense) vs <b>1-2-3-4</b> (arbitrary row number).`],
  [`Month-over-month growth?`, `${c('$group')} per month → ${c('$shift')} by ${c('-1')} sorted by month → guard the first month’s ${c('null')}.`],
  [`Chart has gaps on empty months?`, `${c('$densify')} + ${c('$fill')} using a non-drifting calendar month key (${c('00:00 UTC')}), not local midnight.`],
], { crit: true, co: 19 })}
${box('Whiteboard habit', `Before coding any “compare with neighbours” query, name four things first: <b>partitionBy</b>, <b>sortBy</b>, <b>window</b>, and <b>operator</b>.`, 'xanh')}` },

  /* 18. Practice */
  { t: 'Practice: three exercises (30 minutes)', body: `
${steps([
  `<b>Category running total (2026, VN time):</b> monthly revenue + running total <i>per category</i> on ${c('ctshop')}. Which clause restarts the total?`,
  `<b>Rank 200 customers by order count</b> with ${c('$denseRank')}. How many distinct ranks appear, and why is it less than 200?`,
  `<b>Missing-day test on ${c('ch4.don')} (Feb 2026):</b> 7-day moving average with ${c('documents: [-6, 0]')} vs ${c('range')} after deleting one day in a copy.`,
])}
${box('Suggested answers', `<b>1)</b> ${c('$unwind')} items → ${c('$lookup')} category → ${c('$group')} by ${c('{ cat, thang }')} → ${c("$setWindowFields: { partitionBy: '$_id.cat', sortBy: { '_id.thang': 1 }, … }")}. ${c('partitionBy')} restarts it.<br><b>2)</b> Order counts range from 3 to 20 → only <b>18</b> distinct ranks (many customers tie).<br><b>3)</b> With 1 day deleted, ${c('documents')} spans <b>8 calendar days</b> (7 rows); ${c('range')} stays on <b>7 calendar days</b> (6 values — or ${c('$densify')} + ${c('$fill')} 0 first).`, 'xanh')}` },

  /* 19. Check yourself */
  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why does a running total fail without ${c('sortBy')} — and when <i>can</i> you omit it?</li>
<li>Scores are 9, 8, 8, 7. What rank does 7 get with ${c('$rank')}, ${c('$denseRank')}, ${c('$documentNumber')}?</li>
<li>Why does ${c('$densify')} drift to the 28th on VN-time months, and how do you fix it?</li>
</ol>
${box('Answers', `<b>1)</b> Order defines what “so far” means; omit ${c('sortBy')} only for whole-partition windows (grand total).<br><b>2)</b> ${c('$rank')}: <b>4</b> (skips 3) · ${c('$denseRank')}: <b>3</b> (no gap) · ${c('$documentNumber')}: <b>4</b> (row position).<br><b>3)</b> ${c('$densify')} steps in UTC (Dec 31 → Jan 31 → Feb 28 → Mar 28…); key on day 1 at ${c('00:00 UTC')} with ${c('$dateFromParts')}.`, 'xanh')}` },

  /* 20. Summary */
  { t: 'Summary', to: true, giua: true, body: `
<ul>
<li>${c('$setWindowFields')} keeps every doc (${c('$group')} collapses)</li>
<li>Running total = ${c('$sum')} ${c("['unbounded','current']")} · ${c('$shift')} = prev/next</li>
<li>${c('partitionBy')} restarts per group; ranks need ${c('sortBy')} + tie rule</li>
<li>${c('documents')} counts <b>rows</b> · ${c('range')} counts <b>time</b></li>
<li>${c('$densify')} has no timezone: key on day 1 (${c('00:00 UTC')})</li>
<li>Next: <b>5.5 — Writing results with ${c('$merge')} and ${c('$out')}</b></li>
</ul>
${box('Practice', `Name partition, order, window and operator before coding — <b>cuongthai.com/courses/mongodb</b>`, 'lam')}` },
]);
