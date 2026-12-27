/**
 * mgo-05-6 — MongoDB · Chapter 5 · Lesson 5.6 "Lab: the CT Shop sales dashboard" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (MongoDB 8.0 · ctshop · _demo/lab5-giai.js). Mọi mã và output đều lấy từ bài web.
 */
import { lamDeck, js, term, runMongo, tbl, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-05-6',
  code: 'MGO 5.6',
  title: 'Lab: the CT Shop sales dashboard',
  sub: 'Five reports · proofs · reconciliation · one index',
};

/* SVG 1: Unverified pipeline vs Audit-ready dashboard workflow */
const auditSvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <defs>
    <marker id="ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <rect x="6" y="10" width="490" height="250" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="251" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">✗ Pipeline without proof</text>
  <rect x="30" y="64" width="205" height="74" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="132" y="95" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Dev A (all statuses)</text>
  <text x="132" y="122" text-anchor="middle" font-size="17" fill="#c0392b" font-family="Menlo,monospace">203 orders</text>
  <rect x="267" y="64" width="205" height="74" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="369" y="95" text-anchor="middle" font-size="18" font-weight="700" fill="#333">Dev B (sold · VN)</text>
  <text x="369" y="122" text-anchor="middle" font-size="17" fill="#c0392b" font-family="Menlo,monospace">146 orders</text>
  <text x="251" y="176" text-anchor="middle" font-size="19" font-weight="700" fill="#a52a1d">Two clerks, two different numbers</text>
  <text x="251" y="206" text-anchor="middle" font-size="17" fill="#555">No written status/TZ rule, no verification</text>
  <text x="251" y="234" text-anchor="middle" font-size="17" fill="#555">→ manager stops trusting the dashboard</text>

  <rect x="530" y="10" width="574" height="250" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="817" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">✓ Trusted dashboard workflow</text>
  <rect x="554" y="72" width="152" height="94" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="630" y="104" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. Define</text>
  <text x="630" y="128" text-anchor="middle" font-size="16" fill="#555">1 sentence in</text>
  <text x="630" y="150" text-anchor="middle" font-size="16" fill="#555">BAO-CAO.md</text>
  <line x1="708" y1="119" x2="736" y2="119" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ag)"/>
  <rect x="740" y="72" width="156" height="94" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="818" y="104" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">2. Build+Index</text>
  <text x="818" y="128" text-anchor="middle" font-size="16" fill="#555">stage by stage</text>
  <text x="818" y="150" text-anchor="middle" font-size="16" fill="#555">+ IXSCAN proof</text>
  <line x1="898" y1="119" x2="926" y2="119" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ag)"/>
  <rect x="930" y="72" width="152" height="94" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1006" y="104" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">3. Reconcile</text>
  <text x="1006" y="128" text-anchor="middle" font-size="16" fill="#555">match direct</text>
  <text x="1006" y="150" text-anchor="middle" font-size="16" fill="#555">count + 23:30</text>
  <text x="817" y="206" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40">Every number is provable and repeatable</text>
  <text x="817" y="234" text-anchor="middle" font-size="17" fill="#555">Still fast when CT Shop grows to 1,000,000 orders</text>
</svg>`;

/* SVG 2: CT Shop 5-report dashboard architecture */
const dashArchSvg = () => {
  const reps = [
    ['R1 · Monthly revenue (2026)', '$group (%Y-%m, VN) · $setWindowFields ($shift)', '#336791'],
    ['R2 · Top-5 products (Q3)', '$unwind · $group · $limit 5 · $lookup products', '#2f7d4f'],
    ['R3 · Top-2 customers / city', '$group · partitionBy city · $rank · $lookup', '#e08a1e'],
    ['R4 · One-month overview (Oct)', '$facet: kpi · $sortByCount · $bucket + default', '#b85a2b'],
    ['R5 · Daily summary job', '$group (%Y-%m-%d) · $merge · stale-day sweep', '#7b3fa0'],
  ];
  let s = `<svg viewBox="0 0 1110 365" width="1110" height="365" font-family="Arial">` +
    `<defs><marker id="ad" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>` +
    `<marker id="ab" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>` +
    `<marker id="ag2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>` +
    `<marker id="ao2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>` +
    `<marker id="ap2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#7b3fa0"/></marker></defs>`;
  /* Sources on left */
  s += `<rect x="4" y="12" width="244" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>`;
  s += `<text x="126" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">orders</text>`;
  s += `<text x="126" y="84" text-anchor="middle" font-size="16" fill="#555">one compound index:</text>`;
  s += `<rect x="14" y="98" width="224" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="1.5"/>`;
  s += `<text x="126" y="126" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">status_1_createdAt_1</text>`;

  s += `<rect x="4" y="182" width="244" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>`;
  s += `<text x="126" y="214" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">products</text>`;
  s += `<text x="126" y="242" text-anchor="middle" font-size="16" fill="#555">$lookup category (R2)</text>`;

  s += `<rect x="4" y="278" width="244" height="76" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>`;
  s += `<text x="126" y="310" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">customers</text>`;
  s += `<text x="126" y="338" text-anchor="middle" font-size="16" fill="#555">$lookup name (R3)</text>`;

  /* 5 reports in center */
  reps.forEach(([t, sub, m], i) => {
    const y = 8 + i * 71;
    const ay = (i === 1 || i === 2) ? y + 20 : y + 30;
    s += `<rect x="302" y="${y}" width="498" height="60" rx="10" fill="${m}14" stroke="${m}" stroke-width="2.5"/>`;
    s += `<text x="320" y="${y + 26}" font-size="19" font-weight="800" fill="${m}">${t}</text>`;
    s += `<text x="320" y="${y + 50}" font-size="16" fill="#444" font-family="Menlo,monospace">${sub}</text>`;
    s += `<path d="M250,86 C276,86 274,${ay} 298,${ay}" fill="none" stroke="#336791" stroke-width="2.2" marker-end="url(#ab)"/>`;
    if (i < 4) {
      s += `<line x1="802" y1="${y + 30}" x2="862" y2="${y + 30}" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ad)"/>`;
    } else {
      s += `<line x1="802" y1="${y + 30}" x2="862" y2="328" stroke="#7b3fa0" stroke-width="2.5" marker-end="url(#ap2)"/>`;
    }
  });
  /* Lookup dashed arrows */
  s += `<path d="M250,220 C278,220 278,125 298,125" fill="none" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#ag2)"/>`;
  s += `<path d="M250,316 C278,316 278,196 298,196" fill="none" stroke="#e08a1e" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#ao2)"/>`;

  /* Targets on right */
  s += `<rect x="868" y="8" width="236" height="258" rx="14" fill="#fffaf5" stroke="#e08a1e" stroke-width="3"/>`;
  s += `<text x="986" y="74" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">CT Shop</text>`;
  s += `<text x="986" y="104" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Dashboard</text>`;
  s += `<text x="986" y="150" text-anchor="middle" font-size="17" fill="#555">R1–R4: live queries</text>`;
  s += `<text x="986" y="178" text-anchor="middle" font-size="17" fill="#555">fast via IXSCAN</text>`;
  s += `<text x="986" y="244" text-anchor="middle" font-size="17" font-weight="700" fill="#7b3fa0">reads R5 summary</text>`;
  s += `<line x1="986" y1="294" x2="986" y2="270" stroke="#7b3fa0" stroke-width="2.5" stroke-dasharray="5 3" marker-end="url(#ap2)"/>`;

  s += `<rect x="868" y="296" width="236" height="64" rx="12" fill="#f5eef8" stroke="#7b3fa0" stroke-width="2.5"/>`;
  s += `<text x="986" y="324" text-anchor="middle" font-size="19" font-weight="800" fill="#7b3fa0" font-family="Menlo,monospace">doanhThuNgay</text>`;
  s += `<text x="986" y="349" text-anchor="middle" font-size="16" fill="#555">1 doc/day · Decimal128</text>`;
  return s + '</svg>';
};

/* SVG 3: ESR index anatomy + Vietnam timezone boundary offset */
const esrTzSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <rect x="6" y="8" width="525" height="158" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="268" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">ESR Rule: { status: 1, createdAt: 1 }</text>
  <rect x="26" y="54" width="218" height="96" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="135" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">E · Equality</text>
  <text x="135" y="111" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">status: {$in: ...}</text>
  <text x="135" y="136" text-anchor="middle" font-size="16" fill="#666">narrows to 2 branches</text>
  <text x="266" y="110" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">→</text>
  <rect x="290" y="54" width="222" height="96" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="401" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">R · Range</text>
  <text x="401" y="111" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">createdAt: $gte/$lt</text>
  <text x="401" y="136" text-anchor="middle" font-size="16" fill="#666">scans only target dates</text>

  <rect x="560" y="8" width="544" height="158" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="832" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Vietnam Midnight (UTC+7) in UTC</text>
  <line x1="590" y1="104" x2="1074" y2="104" stroke="#bfbfbf" stroke-width="4"/>
  <circle cx="660" cy="104" r="10" fill="#e08a1e"/>
  <text x="660" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Dec 31 · 17:00 UTC</text>
  <text x="660" y="140" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">= Jan 1 · 00:00 VN</text>
  <line x1="674" y1="104" x2="964" y2="104" stroke="#e08a1e" stroke-width="4"/>
  <text x="820" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">− 7 hours</text>
  <circle cx="978" cy="104" r="10" fill="#336791"/>
  <text x="978" y="80" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">Jan 1 · 00:00 UTC</text>
  <text x="978" y="140" text-anchor="middle" font-size="16" fill="#666">= Jan 1 · 07:00 VN</text>
</svg>`;

/* SVG 5: R2 funnel — group & limit BEFORE lookup */
const r2FunnelSvg = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <defs><marker id="af" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="14" width="182" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="95" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">$match</text>
  <text x="95" y="70" text-anchor="middle" font-size="16" fill="#555">Q3 sold (430)</text>
  <line x1="188" y1="50" x2="218" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#af)"/>

  <rect x="222" y="14" width="186" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="315" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">$unwind</text>
  <text x="315" y="70" text-anchor="middle" font-size="16" fill="#555">1 doc / line item</text>
  <line x1="410" y1="50" x2="440" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#af)"/>

  <rect x="444" y="14" width="214" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="551" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">$group + window</text>
  <text x="551" y="70" text-anchor="middle" font-size="16" fill="#555">≤ 60 SKUs + total</text>
  <line x1="660" y1="50" x2="690" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#af)"/>

  <rect x="694" y="14" width="176" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="782" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">$sort + $limit</text>
  <text x="782" y="70" text-anchor="middle" font-size="16" fill="#555">top 5 docs only</text>
  <line x1="872" y1="50" x2="902" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#af)"/>

  <rect x="906" y="14" width="200" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="1006" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">$lookup</text>
  <text x="1006" y="70" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">only 5 joins!</text>

  <text x="555" y="114" text-anchor="middle" font-size="16" fill="#666">Period total is computed BEFORE $limit so each product’s share % divides by the full quarter revenue.</text>
</svg>`;

/* SVG 6: R4 $facet 3-branch fan-out */
const facetSvg = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs><marker id="ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="30" width="248" height="96" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="132" y="68" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">$match (Oct VN)</text>
  <text x="132" y="98" text-anchor="middle" font-size="17" fill="#555">1 read · 203 orders</text>

  <rect x="304" y="40" width="136" height="76" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="372" y="86" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">$facet</text>
  <line x1="258" y1="78" x2="298" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar4)"/>

  <path d="M442,62 L508,28" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ar4)"/>
  <path d="M442,78 L508,78" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ar4)"/>
  <path d="M442,94 L508,128" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ar4)"/>

  <rect x="514" y="6" width="588" height="42" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="528" y="33" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">kpi</text>
  <text x="678" y="33" font-size="17" fill="#444">203 orders · 28.1% not sold · 2,491.3M</text>

  <rect x="514" y="57" width="588" height="42" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="528" y="84" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">theoTrangThai</text>
  <text x="678" y="84" font-size="17" fill="#444">PAID 90 · SHIPPED 56 · PEND 32 · CANC 25</text>

  <rect x="514" y="108" width="588" height="42" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="528" y="135" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">giaTri</text>
  <text x="678" y="135" font-size="17" fill="#444">$bucket 0–1–5–20–50M + '≥ 50 triệu'</text>
</svg>`;

/* SVG 7: R5 idempotent $merge + stale-day cleanup */
const r5LifecycleSvg = () => `<svg viewBox="0 0 1110 122" width="1110" height="122" font-family="Arial">
  <defs><marker id="ar5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="8" width="234" height="78" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="123" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Record start</text>
  <text x="123" y="66" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">batDau = new Date()</text>
  <line x1="242" y1="47" x2="276" y2="47" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>

  <rect x="280" y="8" width="248" height="78" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="404" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Aggregate by day</text>
  <text x="404" y="66" text-anchor="middle" font-size="16" fill="#444">VN date + stamp $$NOW</text>
  <line x1="530" y1="47" x2="564" y2="47" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>

  <rect x="568" y="8" width="248" height="78" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="692" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. $merge replace</text>
  <text x="692" y="66" text-anchor="middle" font-size="16" fill="#444">writes active days only</text>
  <line x1="818" y1="47" x2="852" y2="47" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>

  <rect x="856" y="8" width="248" height="78" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="980" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">4. deleteMany sweep</text>
  <text x="980" y="66" text-anchor="middle" font-size="16" fill="#444">capNhatLuc &lt; batDau</text>

  <text x="555" y="114" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">Idempotent: run R5 once or ten times → exact same 287 documents in doanhThuNgay.</text>
</svg>`;

/* SVG 8: 23:30 VN edge case + stale row trap */
const edge2330Svg = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <rect x="6" y="6" width="530" height="144" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="271" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Order 9002: 2026-10-31 23:30 VN</text>
  <rect x="26" y="52" width="224" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="138" y="80" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">2026-10-31T16:30Z</text>
  <text x="271" y="80" text-anchor="middle" font-size="20" font-weight="800" fill="#2f7d4f">→</text>
  <rect x="292" y="52" width="224" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="404" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Oct 31 (147 in Oct)</text>
  <text x="271" y="130" text-anchor="middle" font-size="17" fill="#555">Nov 1 stays <tspan font-family="Menlo,monospace" font-weight="700">null</tspan> — Vietnam time keeps it in October</text>

  <rect x="564" y="6" width="540" height="144" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="834" y="36" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Then delete order 9002 &amp; refresh</text>
  <rect x="584" y="52" width="242" height="78" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="705" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">✗ Plain $merge</text>
  <text x="705" y="108" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">2026-10-31: soDon 1</text>
  <rect x="844" y="52" width="242" height="78" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="965" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ Final R5</text>
  <text x="965" y="108" text-anchor="middle" font-size="16" fill="#444" font-family="Menlo,monospace">2026-10-31: null (287)</text>
</svg>`;

/* Crisp 24x24 line icons */
const icDoc = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/>', '#336791');
const icCheck = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f');
const icBolt = iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#e08a1e');
const icRepeat = iconSvg('<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', '#b85a2b');
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>', '#7b3fa0');

export const slides = lamDeck({ chuong: 'Chapter 5 — The aggregation pipeline', bai: '5.6' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Lab: the CT Shop<br>sales dashboard',
    sub: 'Five aggregation reports — plus written definitions,<br>reconciliation, and index proofs.',
  },

  /* 2. Learning goals + Setup */
  {
    t: 'What this lab is really testing',
    body: `
<p style="margin:0">Building the five pipelines is the <b>easy half</b>. What separates a junior from a trusted developer is <b>proving every number</b>:</p>
${icards([
  [icDoc, 'Written definition', 'One clear sentence in <code style="white-space:nowrap">BAO-CAO.md</code> before coding: which statuses, which date field, which time zone.'],
  [icCheck, 'Reconciliation', 'Check report outputs against an independent <code>countDocuments</code>, a summary sum, and a 23:30 edge case.'],
  [icBolt, 'Explain proof', 'One compound index serving all reports via <code>IXSCAN</code> — proven with <code>ke()</code> so it scales to 1M orders.'],
], 3)}
${box('Lab setup (MongoDB 8.0 · ctshop)', `Seed fresh: ${c('docker exec mgo-lab mongosh --quiet /demo/ctshop-seed.js')}<br>Work in ${c('_demo/lab5.js')} (mounted at ${c('/demo')}); run via ${c('mongosh --quiet ctshop --eval "load(\'/demo/lab5.js\'); R1()"')}. Explain helper: ${c('/demo/ke-pipeline.js')}.`, 'lam')}`,
  },

  /* 3. Everyday analogy FIRST */
  {
    t: 'Everyday example first: why reports need proofs',
    body: `
${auditSvg()}
<p style="margin:0;font-size:22px">Ask two clerks “how many orders did we sell in October?” without written rules and you get <b>two different answers</b>.</p>
${two(
  box('Manager’s business rules', `<b>“Sold”</b> = status ${c('PAID')} or ${c('SHIPPED')}. Money is in đồng, displayed in <b>millions (1 decimal)</b>.`, 'xanh'),
  box('Time zone rule', `Every day, month, and filter boundary uses <b>Vietnam time</b> (${c('Asia/Ho_Chi_Minh')}, UTC+7).`, 'lam')
)}`,
  },

  /* 4. Five reports overview (SVG #2) */
  {
    t: 'The five reports of the CT Shop dashboard',
    body: `
${dashArchSvg()}
${box('One shared contract', `All five reports live in one file (${c('_demo/lab5-giai.js')}), sharing ${c('TZ')}, ${c('DA_BAN')}, ${c('vnNgay()')}, and a single index ${c('status_1_createdAt_1')}.`, 'lam')}`,
  },

  /* 5. Shared foundation + ESR & TZ SVG #3 */
  {
    t: 'Shared foundation: Vietnam time & one index',
    body: `
${runMongo(`const TZ = 'Asia/Ho_Chi_Minh';
const DA_BAN = ['PAID', 'SHIPPED'];
const vnNgay = (y, m, d) =>
  new Date(Date.UTC(y, m - 1, d) - 7 * 3600 * 1000);

function taoIndex() {
  return db.orders.createIndex({ status: 1, createdAt: 1 });
}`, `ctshop> load('/demo/lab5-giai.js'); taoIndex()
status_1_createdAt_1`, { hl: [4, 7] })}
${esrTzSvg()}`,
  },

  /* 6. R1 pipeline + Flow SVG #4 */
  {
    t: 'R1 — Monthly revenue, running total & MoM growth',
    body: `
${flow([
  { t: '$match', s: 'sold · 2026 VN', mau: '#336791' },
  { t: '$group', s: '%Y-%m · timezone', mau: '#e08a1e' },
  { t: '$setWindowFields', s: 'running + $shift', mau: '#2f7d4f' },
  { t: '$project', s: 'millions + MoM %', mau: '#b85a2b' },
], { h: 118, fs: 21 })}
${js(`function R1(nam = 2026) {
  return db.orders.aggregate([
    { $match: { status: { $in: DA_BAN },
      createdAt: { $gte: vnNgay(nam, 1, 1), $lt: vnNgay(nam + 1, 1, 1) } } },
    { $group: { _id: { $dateToString: { date: '$createdAt', format: '%Y-%m', timezone: TZ } },
      soDon: { $sum: 1 }, dt: { $sum: { $toDouble: '$total' } } } },
    { $setWindowFields: { sortBy: { _id: 1 }, output: {
      luyKe: { $sum: '$dt', window: { documents: ['unbounded', 'current'] } },
      truoc: { $shift: { output: '$dt', by: -1 } } } } },
    { $project: { soDon: 1, trieu: { $round: [{ $divide: ['$dt', 1e6] }, 1] },
      luyKeTrieu: { $round: [{ $divide: ['$luyKe', 1e6] }, 1] },
      tangTruongPct: { $cond: [{ $eq: ['$truoc', null] }, null, { $round: [
        { $multiply: [{ $subtract: [{ $divide: ['$dt', '$truoc'] }, 1] }, 100] }, 1] }] } } },
  ]).toArray(); }`, { sm: true, hl: [5, 8, 9, 12] })}`,
  },

  /* 7. R1 real output */
  {
    t: 'R1 real output & what to check',
    body: `
<p style="margin:0;font-size:21px">Real run on MongoDB 8.0 (${c('R1()')}) returns 10 months (Jan–Oct 2026):</p>
${two(
  term(`ctshop> load('/demo/lab5-giai.js'); R1()
[
  { _id: '2026-01', soDon: 133,
    trieu: 2300.8, luyKeTrieu: 2300.8,
    tangTruongPct: null },
  { _id: '2026-02', soDon: 139,
    trieu: 3097.2, luyKeTrieu: 5398,
    tangTruongPct: 34.6 },
  // … 2026-03 through 2026-08 …
  { _id: '2026-09', soDon: 153,
    trieu: 3358.9, luyKeTrieu: 24227,
    tangTruongPct: 20.8 },
  { _id: '2026-10', soDon: 146,
    trieu: 2491.3, luyKeTrieu: 26718.2,
    tangTruongPct: -25.8 }
]`, { sm: true, hl: [5, 14] }),
  cot(
    tbl(['Month', 'Orders', 'M VND', 'MoM %'], [
      ['2026-01', '133', '2,300.8', null],
      ['2026-04', '156', '2,942.2', '+63.7%'],
      ['2026-09', '153', '3,358.9', '+20.8%'],
      ['2026-10', '146', '2,491.3', '−25.8%'],
    ], { cap: 'Highlights across all 10 months', hl: [0, 3] }),
    box('Null for January', `${c('$shift')} returns ${c('null')} when no prior month exists — ${c('$cond')} prevents division by zero.`, 'xanh'),
    box('Display-only $toDouble', `Used here only for millions & %. Reusable totals stay ${c('Decimal128')} (R5).`, 'lam')
  )
)}`,
  },

  /* 8. R2 pipeline + Funnel SVG #5 */
  {
    t: 'R2 — Top 5 products & share of period total',
    body: `
${r2FunnelSvg()}
${js(`function R2(tu = vnNgay(2026, 7, 1), toi = vnNgay(2026, 10, 1), n = 5) {
  return db.orders.aggregate([
    { $match: { status: { $in: DA_BAN }, createdAt: { $gte: tu, $lt: toi } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.productId', ten: { $first: '$items.name' }, sl: { $sum: '$items.qty' },
      dt: { $sum: { $toDouble: { $multiply: ['$items.price', '$items.qty'] } } } } },
    { $setWindowFields: { output: { tong: { $sum: '$dt' } } } },
    { $sort: { dt: -1, _id: 1 } }, { $limit: n },
    { $lookup: { from: 'products', localField: '_id', foreignField: '_id', as: 'p',
      pipeline: [{ $project: { category: 1 } }] } },
    { $project: { ten: 1, danhMuc: { $first: '$p.category' }, sl: 1,
      trieu: { $round: [{ $divide: ['$dt', 1e6] }, 1] },
      tiTrongPct: { $round: [{ $multiply: [{ $divide: ['$dt', '$tong'] }, 100] }, 1] } } },
  ]).toArray(); }`, { sm: true, hl: [6, 7, 8, 9] })}`,
  },

  /* 9. R2 real output & rules */
  {
    t: 'R2 real output & avoiding double counting',
    body: `
<p style="margin:0;font-size:21px">Default quarter (1 July – 30 September 2026) — real output of ${c('R2()')}:</p>
${two(
  term(`ctshop> load('/demo/lab5-giai.js'); R2()
[
  { _id: 'SP003', ten: 'Laptop Đồ Hoạ 16',
    sl: 42, danhMuc: 'laptop',
    trieu: 1596.7, tiTrongPct: 19.3 },
  { _id: 'SP008', ten: 'Laptop Doanh Nhân 14',
    sl: 56, danhMuc: 'laptop',
    trieu: 1322.5, tiTrongPct: 16 },
  { _id: 'SP005', ten: 'Laptop Gaming 17',
    sl: 27, danhMuc: 'laptop',
    trieu: 1026.4, tiTrongPct: 12.4 },
  // #4 SP004 Laptop Mỏng Nhẹ 13: 874.4M (10.6%)
  // #5 SP007 Laptop Sinh Viên 15: 801.8M (9.7%)
]`, { sm: true, hl: [5, 8] }),
  cot(
    box('Never sum $total after $unwind', `Unwinding repeats an order’s ${c('total')} on every item line. Always compute ${c('items.price * items.qty')}.`, 'do2'),
    box('Total BEFORE $limit', `${c('$setWindowFields')} sums all products first so ${c('tiTrongPct')} divides by the full quarter, not just the top 5.`, 'xanh'),
    box('Join AFTER $limit', `Grouping first leaves ≤ 60 products; ${c('$limit: 5')} means ${c('$lookup')} touches only <b>5 product docs</b> with a projected pipeline.`, 'lam')
  )
)}`,
  },

  /* 10. R3 pipeline + real output */
  {
    t: 'R3 — Best customers per city ($rank)',
    body: `
${js(`function R3(k = 2) { return db.orders.aggregate([ { $match: { status: { $in: DA_BAN } } },
  { $group: { _id: { city: '$shipTo.city', kh: '$customerId' },
    dt: { $sum: { $toDouble: '$total' } }, soDon: { $sum: 1 } } },
  { $setWindowFields: { partitionBy: '$_id.city', sortBy: { dt: -1 }, output: { hang: { $rank: {} } } } },
  { $match: { hang: { $lte: k } } },
  { $lookup: { from: 'customers', localField: '_id.kh', foreignField: '_id', as: 'c',
    pipeline: [{ $project: { name: 1 } }] } },
  { $project: { _id: 0, thanhPho: '$_id.city', hang: 1, kh: '$_id.kh',
    ten: { $first: '$c.name' }, soDon: 1, trieu: { $round: [{ $divide: ['$dt', 1e6] }, 1] } } },
  { $sort: { thanhPho: 1, hang: 1 } } ]).toArray(); }`, { sm: true, hl: [4, 5, 6] })}
${two(
  bang(['City', '#1 (M VND · orders)', '#2 (M VND · orders)'], [
    ['Cần Thơ', 'Trần Thị An (384.7 · 16)', 'Trần Thị Nam (319.7 · 10)'],
    ['Huế', 'Đặng Thị Vy (333.3 · 9)', 'Bùi Hải Khoa (219.4 · 13)'],
    ['Hà Nội', 'Đỗ Gia Phương (255.3 · 5)', 'Lê Gia Phương (248.7 · 8)'],
    ['Hải Phòng', 'Bùi Gia Nam (404.3 · 11)', 'Hoàng Quốc Chi (377.7 · 13)'],
    ['TP.HCM', 'Đặng Văn Dũng (291.7 · 10)', 'Nguyễn Thu Phương (254.3 · 10)'],
    ['Đà Nẵng', 'Ngô Thu Hà (440.5 · 12)', 'Vũ Văn Linh (398.4 · 10)'],
  ], { crit: true, co: 16, hl: [5] }),
  box('$rank & ties', `A tie gives <b>1, 2, 2, 4</b> — two rank-2 customers and no rank 3 is <b>not a bug</b>.<br><br>The rubric accepts ${c('$denseRank')} if your README says why.`, 'lam'),
  'r73'
)}`,
  },

  /* 11. R4 pipeline + $facet SVG #6 */
  {
    t: 'R4 — One-month overview in one pass ($facet)',
    body: `
${facetSvg()}
${js(`function R4(nam = 2026, thang = 10) { return db.orders.aggregate([
  { $match: { createdAt: { $gte: vnNgay(nam, thang, 1), $lt: vnNgay(nam, thang + 1, 1) } } },
  { $facet: {
    kpi: [{ $group: { _id: null, soDon: { $sum: 1 },
      daBan: { $sum: { $cond: [{ $in: ['$status', DA_BAN] }, 1, 0] } },
      dt: { $sum: { $cond: [{ $in: ['$status', DA_BAN] }, { $toDouble: '$total' }, 0] } } } },
      { $project: { _id: 0, soDon: 1, trieu: { $round: [{ $divide: ['$dt', 1e6] }, 1] },
        tiLeHuyPct: { $round: [{ $multiply: [
          { $subtract: [1, { $divide: ['$daBan', '$soDon'] }] }, 100] }, 1] } } }],
    theoTrangThai: [{ $sortByCount: '$status' }],
    giaTri: [{ $bucket: { groupBy: '$total', boundaries: [0, 1e6, 5e6, 2e7, 5e7],
      default: '≥ 50 triệu', output: { n: { $sum: 1 } } } }],
  } },
]).toArray()[0]; }`, { sm: true, hl: [3, 10, 12] })}`,
  },

  /* 12. R4 real output */
  {
    t: 'R4 real output & the $bucket safety net',
    body: `
<p style="margin:0;font-size:21px">One pipeline returns KPI, status breakdown, and value buckets for October 2026:</p>
${two(
  term(`ctshop> load('/demo/lab5-giai.js'); R4()
{ kpi: [ { soDon: 203, tiLeHuyPct: 28.1, trieu: 2491.3 } ],
  theoTrangThai: [
    { _id: 'PAID', count: 90 },
    { _id: 'SHIPPED', count: 56 },
    { _id: 'PENDING', count: 32 },
    { _id: 'CANCELLED', count: 25 } ],
  giaTri: [
    { _id: 0, n: 20 },
    { _id: 1000000, n: 97 },
    { _id: 5000000, n: 34 },
    { _id: 20000000, n: 28 },
    { _id: '≥ 50 triệu', n: 24 } ] }`, { sm: true, hl: [2, 13] }),
  cot(
    box('Instant cross-check', `<b>90</b> PAID + <b>56</b> SHIPPED = <b>146 sold</b> (matches R1 Oct!).<br><b>32</b> PENDING + <b>25</b> CANCELLED = 57 → 57 / 203 = <b>28.1%</b>.`, 'xanh'),
    box('Always set default', `Without ${c("default: '≥ 50 triệu'")}, those <b>24 large orders</b> crash ${c('$bucket')} with an out-of-bounds error.`, 'do2'),
    box('Write down “not sold”', `Here cancel rate counts PENDING + CANCELLED. Accounting may count only CANCELLED — state it in ${c('BAO-CAO.md')}.`, 'lam')
  ),
  'r64'
)}`,
  },

  /* 13. R5 pipeline + Lifecycle SVG #7 */
  {
    t: 'R5 — Idempotent daily summary ($merge)',
    body: `
${r5LifecycleSvg()}
${js(`function R5(tu = vnNgay(2026, 1, 1)) {
  const batDau = new Date();
  const ngayTu = new Date(tu.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
  db.orders.aggregate([
    { $match: { status: { $in: DA_BAN }, createdAt: { $gte: tu } } },
    { $group: { _id: { $dateToString: { date: '$createdAt', format: '%Y-%m-%d', timezone: TZ } },
      soDon: { $sum: 1 }, doanhThu: { $sum: '$total' } } },
    { $set: { capNhatLuc: '$$NOW' } },
    { $merge: { into: 'doanhThuNgay', on: '_id', whenMatched: 'replace', whenNotMatched: 'insert' } },
  ]);
  db.doanhThuNgay.deleteMany({ _id: { $gte: ngayTu }, capNhatLuc: { $lt: batDau } });
  return db.doanhThuNgay.countDocuments(); }`, { sm: true, hl: [2, 7, 8, 9, 11] })}
${box('Stored sums stay Decimal128', `R5 sums ${c("'$total'")} directly (no ${c('$toDouble')}) so ${c('doanhThuNgay')} stays exact for downstream reports.`, 'lam')}`,
  },

  /* 14. 23:30 Edge Case + Stale Row Trap (SVG #8 + real output) */
  {
    t: 'The 23:30 VN edge case & the stale-row trap',
    body: `
${edge2330Svg()}
${term(`ctshop> // Insert order 9002 at 2026-10-31T16:30:00Z (23:30 VN), run R5, then delete it:
// Compare plain $merge (Lesson 5.5) vs final R5:
{
  thang10_R1: 147,                                   // 146 + 1 (counted in Oct)
  ngay31_10: 1,                                      // counted on 2026-10-31
  ngay01_11: null,                                   // NOT leaked into Nov 1
  sauKhiXoa_mergeNgayTho: { _id: '2026-10-31', soDon: 1 },  // STALE GHOST ROW!
  sauKhiXoa_R5: null,                                // cleaned by deleteMany
  soDongBang: 287                                    // back to exact count
}`, { sm: true, hl: [4, 7, 8] })}
${box('Why plain $merge gets stuck', `${c('$merge')} only writes days that <b>have</b> orders in this run. If a day’s last order is cancelled or deleted, its old row stays forever unless R5 sweeps ${c('capNhatLuc < batDau')}.`, 'do2')}`,
  },

  /* 15. Reconciliation & Index Proof */
  {
    t: 'Proving the numbers: reconciliation & explain',
    body: `
${two(
  cot(
    term(`// (a) R1 October vs direct countDocuments
{ R1_thang10: 146, demTrucTiep: 146 }`, { sm: true, hl: [2], title: 'reconciliation (a) — month vs count' }),
    term(`// (b) summary sum vs sold count & (c) R5 twice
{
  lan1: 287,
  lan2: 287,
  tongSoDonTrongBang: 1425,
  soDonDaBan2026: 1425
}`, { sm: true, hl: [3, 4, 5, 6], title: 'reconciliation (b) & (c) — R5 idempotency' })
  ),
  cot(
    term(`// Index proof via ke() on R2 (widest quarter filter)
{
  R2: {
    keHoach: 'PROJECTION_SIMPLE ← FETCH ← IXSCAN',
    index: 'status_1_createdAt_1',
    keys: 433,
    docs: 430
  }
}`, { sm: true, hl: [4, 5, 6, 7], title: 'explain proof — /demo/ke-pipeline.js' }),
    box('433 keys → 430 docs', `Almost 1:1 selectivity on the quarter filter — one compound index keeps every report off ${c('COLLSCAN')} at 1M orders.`, 'xanh')
  )
)}
${box('What separates junior from trusted', `Every report ships with <b>three proofs</b>: a 1-sentence business definition, an independent reconciliation, and an ${c('IXSCAN')} explain plan.`, 'lam')}`,
  },

  /* 16. Common traps & deductions (vsd) */
  {
    t: 'Common traps & rubric deductions',
    body: `
${vsd(
  `<ul style="font-size:19px;gap:6px">
<li>${c('$dateToString')} without ${c('timezone')} <b>(−2)</b> — UTC shifts 00:00–06:59 VN to yesterday</li>
<li>Summing ${c('$total')} after ${c('$unwind')} <b>(−2)</b> — inflates revenue by item count</li>
<li>${c('$lookup')} before ${c('$group')} <b>(−1)</b> — joins every order line instead of ≤ 60 products</li>
<li>${c('$bucket')} without ${c('default')} <b>(−1)</b> — works today, crashes on first 50M+ order</li>
<li>R5 duplicating rows <b>(−2)</b> or keeping a cancelled day’s stale row <b>(−1)</b></li>
</ul>`,
  `<ul style="font-size:19px;gap:6px">
<li>Use ${c('vnNgay()')} in ${c('$match')} <b>and</b> ${c("timezone: 'Asia/Ho_Chi_Minh'")} in every group</li>
<li>Sum ${c('$multiply: ["$items.price", "$items.qty"]')} on unwound lines</li>
<li>Group, sort &amp; ${c('$limit')} first — then projected ${c('$lookup')}</li>
<li>Always set ${c("default: '≥ 50 triệu'")} in ${c('$bucket')}</li>
<li>${c('$merge')} on ${c('_id')} with ${c('replace')}, stamp ${c('$$NOW')}, then ${c('deleteMany')} stale rows</li>
</ul>`,
  '✗ Common deductions',
  '✓ Production-safe pattern'
)}
${box('Money precision rule (−0.5 if unexplained)', `Converting to ${c('$toDouble')} is fine <b>only for display</b> (millions, percentages in R1–R4). State it explicitly and keep ${c('Decimal128')} in stored summaries (R5).`, 'lam')}`,
  },

  /* 17. Lab tasks, rubric (10 pts) & advanced */
  {
    t: 'Lab tasks, rubric (10 points) & advanced track',
    body: `
${two(
  cot(
    bang(['Rubric criterion', 'Pts'], [
      ['5 reports correct, outputs pasted, definitions written first', '3'],
      ['Vietnam TZ in $match & grouping + 23:30 edge case shown', '2'],
      ['No double count after $unwind (R2) & join after group (R2, R3)', '1'],
      ['3 reconciliations (R1 vs count, R5 sum vs count, R5 twice)', '2'],
      ['Explain proof for every report; one index serves all five', '2'],
    ], { crit: true, co: 17, cap: 'Grading rubric (10 points)' }),
    box('Advanced challenges', `Make R5 <b>incremental</b> (last 2 days) · Add “top 3 products” facet to R4 · Run R1 on ${c('ch4.don')} (1M orders: ${c('trangThai')}/${c('ngay')}/${c('tong')}) and check disk spill.`, 'lam')
  ),
  cot(
    `<div class="tcap" style="font-size:19px">Five required tasks</div>`,
    `<div style="zoom:0.9">${steps([
      `<b>Define first:</b> 1 sentence per report in ${c('BAO-CAO.md')} before coding.`,
      `<b>Build stage by stage:</b> paste doc counts after each stage for R1 &amp; R2.`,
      `<b>Index:</b> fewest indexes so every report starts with ${c('IXSCAN')}; prove with ${c('ke()')}.`,
      `<b>Reconcile:</b> (a) Oct R1 vs ${c('countDocuments')}; (b) sum of ${c('soDon')} vs sold count; (c) R5 twice.`,
      `<b>Edge case:</b> insert 23:30 VN on 31 Oct, verify month &amp; day, then delete it.`,
    ])}</div>`
  )
)}`,
  },

  /* 18. Defend your design (5 reviewer questions) */
  {
    t: 'Defend your design: 5 reviewer questions',
    body: `
<p style="margin:0;font-size:20px">A senior reviewer or interviewer will challenge your choices — know how to defend each one:</p>
${bang(['Question a reviewer will ask', 'How to answer clearly'], [
  ['“Accounting counts by payment date, not order date. What changes?”', `Switch ${c('$match')} &amp; ${c('$dateToString')} from ${c('createdAt')} to ${c('paidAt')}, and index ${c('{ status: 1, paidAt: 1 }')}.`],
  ['“Why replace whole days in R5 instead of incrementing on each order?”', `Incremental counters drift on retries, refunds &amp; edits; recomputing whole days is <b>idempotent &amp; self-healing</b>.`],
  ['“R3 shows two rank-2 customers and no rank 3. Is that a bug?”', `No — standard ${c('$rank')} skips the next number after a tie. Switch to ${c('$denseRank')} if consecutive ranks are wanted (document it).`],
  ['“At 5M orders, which report moves to $merge first &amp; how often?”', `All-year/all-time scans (<b>R1, R3</b>) first — read from daily/monthly summaries refreshed nightly (or hourly for today).`],
  ['“Marketing wants to send their own pipelines. Can they?”', `<b>Never</b> run arbitrary user pipelines — risk of COLLSCAN, OOM, or ${c('$out')}/${c('$merge')} overwrites. Expose parameterized endpoints.`],
], { crit: true, co: 17 })}`,
  },

  /* 19. Check yourself + Project Milestone 5 */
  {
    t: 'Check yourself & Milestone 5',
    body: `
<ol style="font-size:22px;gap:8px">
<li>Why must <b>both</b> ${c('$match')} date boundaries and ${c('$dateToString')} specify Vietnam time (${c('Asia/Ho_Chi_Minh')})?</li>
<li>In R2, why does ${c('$setWindowFields')} run <b>before</b> ${c('$limit: 5')}, while ${c('$lookup')} runs <b>after</b> ${c('$limit: 5')}?</li>
<li>Why can a plain ${c('$merge')} leave phantom revenue in ${c('doanhThuNgay')}, and how does R5 fix it?</li>
</ol>
${box('Answers', `<b>1)</b> ${c('$match')} decides which UTC documents enter the pipeline; ${c('$dateToString')} decides which local day/month bucket each document falls into — missing either shifts 00:00–06:59 VN.<br><b>2)</b> ${c('$setWindowFields')} needs all products to sum the true period total for share %; ${c('$lookup')} only needs the 5 winning products.<br><b>3)</b> ${c('$merge')} only writes days that have orders in this run; R5 stamps ${c('$$NOW')} and deletes rows in the range with ${c('capNhatLuc < batDau')}.`, 'xanh')}
${box('Connect to your project — Milestone 5 (mgo-moc-5)', `Build <b>3 manager reports</b> on your own topic: ≥ 1 with ${c('$lookup')}, ≥ 1 grouped by day/month in ${c('Asia/Ho_Chi_Minh')}, each starting with an indexed ${c('$match')} (explain in README), and hand-calculated expected results on a small sample first. Compare SQL equivalents in <b>PostgreSQL 16.4 Capstone</b>.`, 'lam')}`,
  },

  /* 20. Summary & Key terms */
  {
    t: 'Key terms & chapter wrap-up',
    body: `
${icards([
  [icDoc, 'Business definition', 'One sentence saying exactly which documents a number counts and in which time zone — written <b>before</b> the pipeline.'],
  [icCheck, 'Reconciliation', 'Checking a report value against the same quantity computed another way (direct count or another report).'],
  [icRepeat, 'Idempotent job', 'A scheduled job that produces the exact same result however many times it runs.'],
  [icDb, 'Summary collection', 'A small collection maintained by <code>$merge</code> so a dashboard reads instead of re-aggregating raw orders.'],
], 2, { fs: 19 })}
${box('Five rules to carry into production', `One ESR index (${c('status_1_createdAt_1')}) · Vietnam time at both ends · Group &amp; limit before ${c('$lookup')} · Always set ${c('$bucket')} default · Stamp ${c('$$NOW')} &amp; sweep stale days after ${c('$merge')}.`, 'xanh')}
${box('What’s next', `Complete <b>Milestone 5 (${c('mgo-moc-5')})</b> on your own project, then continue to <b>Chapter 6</b> on <b>cuongthai.com/courses/mongodb</b>.`, 'lam')}`,
  },
]);
