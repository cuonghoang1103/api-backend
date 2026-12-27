/**
 * mgo-06-2 — MongoDB · Chapter 6 · Lesson 6.2 "Multi-document transactions: sessions, retries and limits"
 * Source: ngu-canh/bai-web.html (MongoDB 8.0, replica set rs0).
 */
import { lamDeck, mongosh, js, term, runMongo, bang, two, cot, box, icards, iconSvg, vsd, c, cap } from './_mgo-chung.mjs';

const zm = (h, z = 0.94) => `<div style="zoom:${z}">${h}</div>`;

export const deck = {
  key: 'mgo-06-2',
  code: 'MGO 6.2',
  title: 'Multi-document transactions: sessions, retries and limits',
  sub: 'Sessions · WriteConflict · withTransaction · 60 s limit · cost & schema first',
};

/* SVG 1 — Everyday analogy: buying a flat at the notary office (1110×265). */
const notarySvg = () => `<svg viewBox="0 0 1110 265" width="1110" height="265" font-family="Arial">
  <defs>
    <marker id="m62a-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m62a-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m62a-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Left: stack of 3 signed papers -->
  <rect x="10" y="16" width="320" height="175" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Sign papers at the desk</text>
  <rect x="34" y="62" width="272" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="170" y="84" text-anchor="middle" font-size="17" fill="#333">Sale contract</text>
  <rect x="34" y="102" width="272" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="170" y="124" text-anchor="middle" font-size="17" fill="#333">Payment receipt</text>
  <rect x="34" y="142" width="272" height="32" rx="6" fill="#fff" stroke="#336791" stroke-width="1.5"/>
  <text x="170" y="164" text-anchor="middle" font-size="17" fill="#333">Land certificate transfer</text>
  <!-- Arrow to Notary -->
  <line x1="334" y1="104" x2="396" y2="104" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m62a-o)"/>
  <!-- Center: Notary check -->
  <rect x="404" y="42" width="212" height="124" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="510" y="84" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Notary desk</text>
  <text x="510" y="114" text-anchor="middle" font-size="17" fill="#555">All papers valid?</text>
  <text x="510" y="140" text-anchor="middle" font-size="16" fill="#777">(uncommitted writes)</text>
  <!-- Top right: Commit -->
  <path d="M620,82 L704,56" stroke="#2f7d4f" stroke-width="3.5" fill="none" marker-end="url(#m62a-g)"/>
  <text x="650" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">yes</text>
  <rect x="712" y="14" width="388" height="82" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="906" y="47" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Stamp file = commitTransaction</text>
  <text x="906" y="75" text-anchor="middle" font-size="17" fill="#444">All 3 papers take effect at once</text>
  <!-- Bottom right: Abort -->
  <path d="M620,126 L704,152" stroke="#c0392b" stroke-width="3.5" fill="none" marker-end="url(#m62a-r)"/>
  <text x="648" y="168" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">missing</text>
  <rect x="712" y="112" width="388" height="82" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="906" y="145" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Cancel file = abortTransaction</text>
  <text x="906" y="173" text-anchor="middle" font-size="17" fill="#444">All papers discarded — nothing changes</text>
  <!-- Bottom banner: isolation -->
  <rect x="10" y="210" width="1090" height="46" rx="10" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="555" y="240" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Meanwhile, anyone checking the public land register still sees the OLD owner — invisible until the stamp.</text>
</svg>`;

/* SVG 2 — Transaction lifecycle branching (1110×210). */
const lifecycleSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="m62b-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m62b-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m62b-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="54" width="224" height="100" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="122" y="96" text-anchor="middle" font-size="21" font-weight="800" fill="#245077" font-family="Menlo,monospace">startSession</text>
  <text x="122" y="128" text-anchor="middle" font-size="17" fill="#555">ties ops together</text>
  <line x1="238" y1="104" x2="288" y2="104" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m62b-o)"/>
  <rect x="296" y="42" width="346" height="124" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="469" y="84" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">startTransaction</text>
  <text x="469" y="116" text-anchor="middle" font-size="17" fill="#555">reads see one snapshot</text>
  <text x="469" y="142" text-anchor="middle" font-size="17" fill="#555">writes stay private (pass session)</text>
  <!-- Branch commit -->
  <path d="M646,84 L700,52" stroke="#2f7d4f" stroke-width="3.5" fill="none" marker-end="url(#m62b-g)"/>
  <rect x="708" y="10" width="394" height="84" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="905" y="45" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">commitTransaction</text>
  <text x="905" y="74" text-anchor="middle" font-size="16" fill="#444">visible at once (default w: "majority")</text>
  <!-- Branch abort -->
  <path d="M646,124 L700,156" stroke="#c0392b" stroke-width="3.5" fill="none" marker-end="url(#m62b-r)"/>
  <rect x="708" y="114" width="394" height="84" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="905" y="149" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">abortTransaction</text>
  <text x="905" y="178" text-anchor="middle" font-size="16" fill="#444">discarded (error, conflict, or 60 s cap)</text>
</svg>`;

/* SVG 3 — First writer wins: 4 observers on doc A (1110×325). */
const isolationSvg = () => `<svg viewBox="0 0 1110 325" width="1110" height="325" font-family="Arial">
  <defs>
    <marker id="m62c-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m62c-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m62c-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m62c-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- Center doc A -->
  <rect x="14" y="76" width="236" height="170" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="132" y="114" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Doc _id: "A"</text>
  <text x="132" y="148" text-anchor="middle" font-size="18" fill="#555" font-family="Menlo,monospace">committed: 700000</text>
  <rect x="28" y="166" width="208" height="36" rx="8" fill="#ffe8cc" stroke="#e08a1e" stroke-width="1.5"/>
  <text x="132" y="190" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12" font-family="Menlo,monospace">s1 write: 699999</text>
  <text x="132" y="228" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">s1 open (uncommitted)</text>
  <!-- Row 1: Inside s1 -->
  <path d="M254,110 L340,42" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#m62c-g)"/>
  <rect x="348" y="10" width="748" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="370" y="47" font-size="19" font-weight="800" fill="#1f6b40">1. Inside s1</text>
  <text x="530" y="47" font-size="18" fill="#333">Reads <tspan font-weight="800" font-family="Menlo,monospace">699999</tspan> — sees its own uncommitted write</text>
  <!-- Row 2: Outside reader -->
  <path d="M254,142 L340,120" stroke="#336791" stroke-width="3" fill="none" marker-end="url(#m62c-b)"/>
  <rect x="348" y="88" width="748" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="370" y="125" font-size="19" font-weight="800" fill="#245077">2. Outside read</text>
  <text x="530" y="125" font-size="18" fill="#333">Reads <tspan font-weight="800" font-family="Menlo,monospace">700000</tspan> — last committed value (no dirty reads)</text>
  <!-- Row 3: Second tx s2 -->
  <path d="M254,174 L340,198" stroke="#c0392b" stroke-width="3" fill="none" marker-end="url(#m62c-r)"/>
  <rect x="348" y="166" width="748" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="370" y="203" font-size="19" font-weight="800" fill="#a52a1d">3. Tx s2 writes</text>
  <text x="530" y="203" font-size="17" fill="#333">Fails <tspan font-weight="800" fill="#c0392b">at once</tspan>: <tspan font-family="Menlo,monospace" font-size="16">WriteConflict</tspan> (<tspan font-family="Menlo,monospace" font-size="16">TransientTransactionError</tspan>)</text>
  <!-- Row 4: Plain write -->
  <path d="M254,208 L340,276" stroke="#e08a1e" stroke-width="3" fill="none" marker-end="url(#m62c-o)"/>
  <rect x="348" y="244" width="748" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="370" y="281" font-size="19" font-weight="800" fill="#9a4a12">4. Plain write</text>
  <text x="530" y="281" font-size="17" fill="#333"><tspan font-weight="800">Waits</tspan> for s1 — timed out (<tspan font-family="Menlo,monospace" font-size="16">MaxTimeMSExpired</tspan>, 1500 ms)</text>
</svg>`;

/* SVG 4 — withTransaction retry loop (1110×240). */
const retrySvg = () => `<svg viewBox="0 0 1110 240" width="1110" height="240" font-family="Arial">
  <defs>
    <marker id="m62d-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m62d-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m62d-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m62d-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Main flow -->
  <rect x="20" y="78" width="180" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="110" y="110" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Start tx</text>
  <text x="110" y="134" text-anchor="middle" font-size="16" fill="#555">new snapshot</text>
  <line x1="204" y1="114" x2="262" y2="114" stroke="#b85a2b" stroke-width="3" marker-end="url(#m62d-o)"/>
  <rect x="270" y="78" width="230" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="385" y="110" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Run callback fn()</text>
  <text x="385" y="134" text-anchor="middle" font-size="16" fill="#555">DB reads &amp; writes</text>
  <line x1="504" y1="114" x2="562" y2="114" stroke="#b85a2b" stroke-width="3" marker-end="url(#m62d-o)"/>
  <rect x="570" y="78" width="220" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="680" y="110" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">commitTransaction</text>
  <text x="680" y="134" text-anchor="middle" font-size="16" fill="#555">wait for majority</text>
  <line x1="794" y1="114" x2="862" y2="114" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m62d-g)"/>
  <rect x="870" y="78" width="220" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="980" y="110" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Committed ✓</text>
  <text x="980" y="134" text-anchor="middle" font-size="16" fill="#555">return to caller</text>
  <!-- Top loop: TransientTransactionError -->
  <path d="M385,76 L385,36 L110,36 L110,70" stroke="#b85a2b" stroke-width="3" fill="none" stroke-dasharray="6 4" marker-end="url(#m62d-o)"/>
  <text x="255" y="23" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">TransientTransactionError → retry whole tx (≤ 120 s)</text>
  <!-- Top-right loop: UnknownTransactionCommitResult -->
  <path d="M735,76 L735,36 L625,36 L625,70" stroke="#336791" stroke-width="3" fill="none" stroke-dasharray="6 4" marker-end="url(#m62d-b)"/>
  <text x="855" y="23" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">UnknownTransactionCommitResult → retry commit only</text>
  <!-- Bottom branch: Business error -->
  <path d="M385,152 L385,208 L488,208" stroke="#c0392b" stroke-width="3" fill="none" marker-end="url(#m62d-r)"/>
  <rect x="496" y="182" width="594" height="50" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="793" y="213" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">App throws (e.g. HET_HANG) → abort at once, NO retry</text>
</svg>`;

/* SVG 5 — Transactional Outbox pattern (1110×155). */
const outboxSvg = () => `<svg viewBox="0 0 1110 155" width="1110" height="155" font-family="Arial">
  <defs><marker id="m62e" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="10" y="14" width="440" height="126" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="230" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Inside withTransaction (DB ops only)</text>
  <text x="230" y="76" text-anchor="middle" font-size="17" fill="#333">1. Deduct stock · 2. Insert order</text>
  <text x="230" y="106" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">3. Insert { type: "SEND_EMAIL" } in outbox</text>
  <line x1="454" y1="77" x2="544" y2="77" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m62e)"/>
  <text x="490" y="57" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">commit</text>
  <rect x="552" y="28" width="236" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="670" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Outbox worker</text>
  <text x="670" y="98" text-anchor="middle" font-size="17" fill="#555">separate process</text>
  <line x1="792" y1="77" x2="850" y2="77" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m62e)"/>
  <rect x="858" y="28" width="240" height="98" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="978" y="68" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">External side effect</text>
  <text x="978" y="98" text-anchor="middle" font-size="17" fill="#555">email / queue / webhook</text>
</svg>`;

/* SVG 6 — Cost benchmark horizontal bar chart (1110×255). */
const costChartSvg = () => {
  const maxMs = 8000, barX = 355, maxW = 580;
  const rows = [
    ['2 separate updates, w:"majority"', 7687, '#336791', 'default · waits twice'],
    ['1 transaction, w:"majority"', 7832, '#e08a1e', '≈ same · waits ONCE at commit'],
    ['2 separate updates, w:1', 835, '#2f7d4f', 'no majority wait'],
    ['1 transaction, w:1', 1776, '#c0392b', '2.1× slower (tx overhead)'],
  ];
  let s = `<svg viewBox="0 0 1110 258" width="1110" height="258" font-family="Arial">`;
  s += `<text x="10" y="24" font-size="18" font-weight="800" fill="#404040">1,000 transfers — real run on MongoDB 8.0 replica set (lower is faster)</text>`;
  s += `<line x1="${barX}" y1="38" x2="${barX}" y2="232" stroke="#bfbfbf" stroke-width="2"/>`;
  rows.forEach(([label, ms, color, note], i) => {
    const y = 48 + i * 47;
    const w = Math.round((ms / maxMs) * maxW);
    s += `<text x="${barX - 14}" y="${y + 24}" text-anchor="end" font-size="18" font-weight="700" fill="#333">${label}</text>`;
    s += `<rect x="${barX}" y="${y + 2}" width="${w}" height="32" rx="6" fill="${color}"/>`;
    s += `<text x="${barX + w + 10}" y="${y + 24}" font-size="18" font-weight="800" fill="${color}">${ms.toLocaleString()} ms</text>`;
    if (w < 250) {
      s += `<text x="${barX + w + 105}" y="${y + 24}" font-size="16" fill="#666">${note}</text>`;
    } else {
      s += `<text x="${barX + 14}" y="${y + 24}" font-size="16" font-weight="700" fill="#fff">${note}</text>`;
    }
  });
  s += `<text x="10" y="250" font-size="16" fill="#666">Earlier quiet run with w:"majority": 4.7 s separate vs 3.2 s transaction — grouping the durability wait dominates.</text>`;
  return s + '</svg>';
};

/* SVG 7 — Decision tree: when NOT to use a transaction (1110×325). */
const decisionSvg = () => `<svg viewBox="0 0 1110 325" width="1110" height="325" font-family="Arial">
  <defs><marker id="m62g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="112" width="236" height="96" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="126" y="152" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Before writing</text>
  <text x="126" y="182" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">withTransaction</text>
  <path d="M244,136 L316,42" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#m62g)"/>
  <path d="M244,152 L316,120" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#m62g)"/>
  <path d="M244,168 L316,198" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#m62g)"/>
  <path d="M244,184 L316,276" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#m62g)"/>
  <!-- Branch 1 -->
  <rect x="322" y="10" width="352" height="64" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="498" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Can data live in ONE doc?</text>
  <text x="498" y="61" text-anchor="middle" font-size="16" fill="#555">order + items, shirt + variants</text>
  <text x="698" y="38" font-size="19" font-weight="800" fill="#1f6b40">→ Embed + single atomic update</text>
  <text x="698" y="61" font-size="16" fill="#555">no transaction needed (Ch 3, 6.1)</text>
  <!-- Branch 2 -->
  <rect x="322" y="88" width="352" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="498" y="116" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Counter or stock level?</text>
  <text x="498" y="139" text-anchor="middle" font-size="16" fill="#555">single numeric field check</text>
  <text x="698" y="116" font-size="19" font-weight="800" fill="#245077">→ Conditional $inc</text>
  <text x="698" y="139" font-size="16" fill="#555">atomic guard in one statement</text>
  <!-- Branch 3 -->
  <rect x="322" y="166" width="352" height="64" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="498" y="194" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Large batch migration?</text>
  <text x="498" y="217" text-anchor="middle" font-size="16" fill="#555">thousands or millions of docs</text>
  <text x="698" y="194" font-size="19" font-weight="800" fill="#b85a2b">→ Idempotent chunks + marker</text>
  <text x="698" y="217" font-size="16" fill="#555">survives crashes, avoids cache spike</text>
  <!-- Branch 4 -->
  <rect x="322" y="244" width="352" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="498" y="272" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Almost every feature needs tx?</text>
  <text x="498" y="295" text-anchor="middle" font-size="16" fill="#555">heavy cross-collection writes</text>
  <text x="698" y="272" font-size="19" font-weight="800" fill="#a52a1d">→ Your data is relational</text>
  <text x="698" y="295" font-size="16" fill="#555">PostgreSQL fits better (Lesson 0.1)</text>
</svg>`;

/* Reusable crisp stroke icons for icards. */
const icoLink   = iconSvg('<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', '#336791', 38);
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#2f7d4f', 38);
const icoRetry  = iconSvg('<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>', '#e08a1e', 38);
const icoBug    = iconSvg('<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>', '#c0392b', 38);
const icoClock  = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#b85a2b', 38);
const icoScale  = iconSvg('<path d="M3 3v18h18"/><path d="M7 14l4-4 4 4 5-6"/>', '#336791', 38);
const icoRam    = iconSvg('<rect x="3" y="5" width="18" height="14" rx="2"/><line x1="7" y1="9" x2="7" y2="15"/><line x1="12" y1="9" x2="12" y2="15"/><line x1="17" y1="9" x2="17" y2="15"/>', '#c0392b', 40);
const icoWave   = iconSvg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>', '#e08a1e', 40);
const icoRedo   = iconSvg('<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>', '#336791', 40);

export const slides = lamDeck({ chuong: 'Chapter 6 — Transactions and…', bai: '6.2' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Multi-document transactions:<br>sessions, retries &amp; limits',
    sub: 'Commit across documents as one — conflicts, traps,<br>real latency numbers &amp; when NOT to use one.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: icards([
      [icoLink, 'Sessions & lifecycle', 'How <b>startSession</b>, <b>startTransaction</b>, <b>commit</b> and <b>abort</b> bind operations on a replica set.'],
      [icoShield, 'Isolation & WriteConflict', 'Snapshot reads, why <b>first writer wins</b>, and how plain writes behave against open transactions.'],
      [icoRetry, 'Retries with withTransaction', 'Two error labels, automatic retries up to 120 s, and why <b>side effects</b> break inside callbacks.'],
      [icoBug, 'The missing { session } trap', 'How forgetting one argument causes silent ledger corruption — or a self-deadlock.'],
      [icoClock, 'Limits & real costs', 'The <b>60-second</b> cap, 1M-doc pitfalls, and real timings for <code class="i">w:"majority"</code> vs <code class="i">w:1</code>.'],
      [icoScale, 'Production & schema first', 'Standalone error 20, the <b>Jepsen 4.2.6 (2020)</b> report, and when to avoid transactions.'],
    ], 2, { fs: 18 }) +
      box('History', 'Single-document writes were always atomic (Lesson 6.1). Multi-document ACID transactions arrived in MongoDB <b>4.0</b> (replica sets, 2018) and <b>4.2</b> (sharded clusters).', 'lam'),
  },

  /* 3 — Everyday analogy */
  {
    t: 'Everyday analogy: buying a flat at the notary office',
    body: `${notarySvg()}
<p style="font-size:21px;margin:0">You sign the sale contract, payment receipt and land-certificate transfer one by one — yet <b>nothing is valid until the notary stamps the file</b>. Missing one paper cancels the whole stack.</p>
${two(
  box('All or nothing (atomicity)', 'The seller never ends up with the money while keeping the flat. <b>Commit</b> applies every write; <b>abort</b> discards all of them.', 'xanh'),
  box('Private until commit (isolation)', 'While you sit signing, outsiders checking the register still see the old owner — no half-finished state leaks out.', 'lam'),
)}`,
  },

  /* 4 — Transaction lifecycle */
  {
    t: 'The four-step transaction lifecycle',
    body: `${lifecycleSvg()}
${bang(['Call', 'What it does', 'Key rule'], [
  [c('startSession'), 'Creates a client context tying operations together', 'Requires a <b>replica set</b> (lab <code class="i">rs0</code>) or sharded cluster'],
  [c('startTransaction'), 'Opens a snapshot for reads; buffers private writes', '<b>Every</b> operation must carry the session — or it runs outside'],
  [c('commitTransaction'), 'Makes all writes visible at the exact same instant', 'Waits for write concern (<code class="i">w: "majority"</code> by default — Lesson 6.3)'],
  [c('abortTransaction'), 'Discards every write made in the transaction', 'Explicit call, or automatic on error, conflict, or <b>60 s</b> timeout'],
], { co: 18, crit: true })}`,
  },

  /* 5 — Bank transfer done properly */
  {
    t: 'The transfer, done properly',
    body: `${zm(runMongo(`const s = db.getMongo().startSession(); const T = s.getDatabase('ch6');
function chuyen(tu, den, tien) {
  s.withTransaction(() => {
    const r = T.tk.updateOne({ _id: tu, du: { $gte: tien } }, { $inc: { du: -tien } });
    if (r.modifiedCount !== 1) throw new Error('không đủ tiền ở ' + tu); // throw ⇒ abort
    T.tk.updateOne({ _id: den }, { $inc: { du: tien } });
    T.nk.insertOne({ tu, den, tien, luc: new Date() });
  });
}
chuyen('A', 'B', 300000); print('chuyển 300.000: xong');
try { chuyen('A', 'B', 900000) } catch (e) { print('chuyển 900.000 bị huỷ:', e.message) }`, `chuyển 300.000: xong
chuyển 900.000 bị huỷ: không đủ tiền ở A
[{"_id":"A","du":700000},{"_id":"B","du":1300000}] | nhật ký: 1 dòng`, { hl: [1, 4, 5], hlOut: [2, 3] }), 0.93)}
${two(
  box('Automatic abort on throw', '300,000 đ moved + 1 journal doc written together. 900,000 đ threw → aborted automatically with <b>zero manual undo</b>.', 'xanh'),
  box('Still check conditions', 'Every collection comes from <code class="i">s.getDatabase(...)</code>. The <code class="i">du: { $gte: tien }</code> guard (Lesson 6.1) is still needed.', 'lam'),
)}`,
  },

  /* 6 — Isolation and conflicts: live run */
  {
    t: 'Isolation & conflicts: watching an open transaction',
    body: `${zm(runMongo(`const s1 = db.getMongo().startSession(); const T1 = s1.getDatabase('ch6');
s1.startTransaction();
T1.tk.updateOne({ _id: 'A' }, { $inc: { du: -1 } });
print('trong transaction:', T1.tk.findOne({ _id: 'A' }).du,
      '| ngoài transaction:', db.tk.findOne({ _id: 'A' }).du);
const s2 = db.getMongo().startSession(); const T2 = s2.getDatabase('ch6'); s2.startTransaction();
try { T2.tk.updateOne({ _id: 'A' }, { $inc: { du: -5 } }) }
catch (e) { print('transaction thứ hai:', e.codeName, JSON.stringify(e.errorLabels)) }
s2.abortTransaction(); const t0 = Date.now();
try { db.tk.updateOne({ _id: 'A' }, { $inc: { du: -7 } }, { maxTimeMS: 1500 }) }
catch (e) { print('lệnh thường ngoài transaction:', e.codeName, 'sau', Date.now() - t0, 'ms') }
s1.commitTransaction(); print('sau commit:', db.tk.findOne({ _id: 'A' }).du);`, `trong transaction: 699999 | ngoài transaction: 700000
transaction thứ hai: WriteConflict ["TransientTransactionError"]
lệnh thường ngoài transaction: MaxTimeMSExpired sau 1500 ms
sau commit: 699999`, { hl: [3, 7, 10, 12], hlOut: [1, 2, 3] }), 0.91)}
${box('Four facts in one run', 'Session 1 touches doc A and pauses before commit. Look at the 4 outputs above: inside sees <b>699,999</b>, outside sees <b>700,000</b>, a second transaction fails immediately, and a plain write blocks until timeout.', 'lam')}`,
  },

  /* 7 — Isolation visual: first writer wins */
  {
    t: 'First writer wins: four observers on doc A',
    body: `${isolationSvg()}
${box('Compare with PostgreSQL (Lesson 11.2 — MVCC)', 'Both use MVCC snapshots so readers never block writers. On a write–write conflict, <b>PostgreSQL queues on a row lock</b>; <b>MongoDB fails the second transaction immediately</b> with <code class="i">WriteConflict</code> so it must restart from the beginning. Meanwhile, a long transaction blocks plain writes on touched documents.', 'lam')}`,
  },

  /* 8 — Retries & error labels */
  {
    t: 'Retries: two error labels & withTransaction',
    body: `${retrySvg()}
${bang(['Signal', 'When it happens', 'What withTransaction does'], [
  [c('TransientTransactionError'), 'WriteConflict, primary step-down, network blip', 'Aborts &amp; retries the <b>entire</b> transaction (up to 120&nbsp;s)'],
  [c('UnknownTransactionCommitResult'), 'Commit sent, but reply was lost on the network', 'Retries <b>only commitTransaction</b> (safe &amp; idempotent)'],
  ['<b>App error thrown</b>', 'Your code throws (e.g. insufficient stock/balance)', 'Aborts immediately &amp; propagates error — <b>no&nbsp;retry</b>'],
], { co: 18, crit: true })}`,
  },

  /* 9 — 40 concurrent orders benchmark */
  {
    t: '40 concurrent orders: 261 runs for 30 commits',
    body: `${zm(runMongo(`// _demo/node/tx-dat-hang.mjs — deduct K1 & K2 (30 units each) + insert order
const session = client.startSession();
try {
  await session.withTransaction(async () => {
    lanChay++;                                        // count callback runs
    for (const sp of ['K1', 'K2']) {
      const r = await db.collection('kho').updateOne(
        { _id: sp, ton: { $gte: 1 } }, { $inc: { ton: -1 } }, { session });
      if (r.modifiedCount !== 1) throw new Error('HET_HANG ' + sp);
    }
    await db.collection('donTx').insertOne({ khach, sp: ['K1', 'K2'] }, { session });
  });
} finally { await session.endSession(); }`, `$ node node/tx-dat-hang.mjs
kết quả 40 đơn: {"ok":30,"het":10}
callback đã chạy: 261 lần cho 30 đơn commit
kho: [{"_id":"K1","ton":0},{"_id":"K2","ton":0}] | đơn trong DB: 30`, { hl: [5, 8, 9, 11], hlOut: [3], title: 'terminal · Node.js · MongoDB 8.0' }), 0.91)}
${box('Correct under heavy contention — notice the retry count', 'All 40 buyers raced on the same two docs: <b>30 committed</b>, <b>10 refused</b>, stock hit <b>0</b> with zero overselling — but <code class="i">withTransaction</code> ran the callback <b>261 times</b> as colliding orders aborted and retried.', '')}`,
  },

  /* 10 — Trap #1: side effects inside callback */
  {
    t: 'Trap #1: side effects inside the callback',
    body: `${vsd(
      `<ul style="font-size:19px;gap:5px">
        <li>Send confirmation email inside callback</li>
        <li>Call payment gateway / charge card</li>
        <li>Publish message to Kafka / RabbitMQ</li>
        <li>Increment an in-memory counter</li>
      </ul>
      <p style="font-size:18px;margin:8px 0 0;color:#a52a1d"><b>Result:</b> runs on every retry — customer gets <b>9 emails</b> or is <b>charged twice</b>.</p>`,
      `<ul style="font-size:19px;gap:5px">
        <li>Keep callback to <b>database operations only</b></li>
        <li>Run external calls <b>after</b> <code class="i">withTransaction</code> returns</li>
        <li>Or write an <b>outbox</b> document in the same transaction</li>
        <li>Let a separate worker send it reliably</li>
      </ul>
      <p style="font-size:18px;margin:8px 0 0;color:#1f6b40"><b>Result:</b> retries stay 100% safe and side-effect free.</p>`,
      '✗ Wrong — inside withTransaction(fn)',
      '✓ Right — after commit or Outbox',
    )}
${outboxSvg()}
${cap('Cross-reference: Spring Boot 14.4 — The transactional outbox pattern.')}`,
  },

  /* 11 — Trap #2: forgetting { session } */
  {
    t: 'Trap #2: forgetting { session }',
    body: `${zm(runMongo(`// _demo/node/tx-quen-session.mjs
await session.withTransaction(async () => {
  await db.collection('vi').updateOne({ _id: 'AN' }, { $inc: { du: -50000 } }, { session });
  await db.collection('nhatKy').insertOne(
    { vi: 'AN', tien: -50000, ghiChu: 'trừ tiền đơn D1' });  // ← FORGOT { session }!
  throw new Error('cổng thanh toán từ chối');                // business error ⇒ abort
});`, `$ node node/tx-quen-session.mjs
transaction huỷ: cổng thanh toán từ chối
ví AN: 100000
nhật ký còn lại: [{"vi":"AN","tien":-50000,"ghiChu":"trừ tiền đơn D1"}]
lệnh quên session: MaxTimeMSExpired sau 2102 ms`, { hl: [4, 5], hlOut: [3, 4, 5], title: 'terminal · Node.js · MongoDB 8.0' }), 0.94)}
${two(
  box('1. Silent ledger corruption', 'The tx aborted, so wallet AN stayed at <b>100,000</b> — yet the journal committed <b>−50,000</b> outside the tx. Books disagree with <b>no error</b>.', 'do2'),
  box('2. Self-deadlock on the same doc', 'A missing-session op on a doc the tx already wrote is an <i>outsider</i> waiting for its own tx → hangs until <code class="i">maxTimeMS</code> (2102 ms) or 60 s kill.', 'do2'),
)}`,
  },

  /* 12 — Limits: 60-second lifetime */
  {
    t: 'Limits: the 60-second transaction lifetime',
    body: `${zm(runMongo(`db.adminCommand({ setParameter: 1, transactionLifetimeLimitSeconds: 3 });
const s3 = db.getMongo().startSession(); s3.startTransaction();
s3.getDatabase('ch6').tk.updateOne({ _id: 'B' }, { $inc: { du: 1 } });
sleep(8000);   // app "forgets" to commit: waiting on external API or user click…
try { s3.commitTransaction() }
catch (e) { print('commit sau 8 giây:', e.codeName, JSON.stringify(e.errorLabels)) }
db.adminCommand({ setParameter: 1, transactionLifetimeLimitSeconds: 60 });`, `commit sau 8 giây: NoSuchTransaction ["TransientTransactionError"]
B: 1300000`, { hl: [1, 4], hlOut: [1] }), 0.96)}
${two(
  box('Why the server kills old transactions', 'An open transaction pins an old snapshot and uncommitted writes in the <b>WiredTiger cache</b>. Past <code class="i">transactionLifetimeLimitSeconds</code> (default <b>60 s</b>), a background task aborts it.', 'lam'),
  box('Rule: open late, commit fast', 'Never call an external HTTP API, wait for a user confirmation, or loop over a slow file inside a transaction. Do prep first, then run <b>DB work only</b>.', 'xanh'),
)}`,
  },

  /* 13 — Limits: huge transactions */
  {
    t: 'Limits: 1,000,000 docs in one tx — works, still hurts',
    body: `${zm(runMongo(`const sl = db.getMongo().startSession(); const L = sl.getDatabase('ch6'); const tl = Date.now();
sl.withTransaction(() => {
  for (let k = 0; k < 20; k++)
    L.lon.insertMany(Array.from({ length: 50000 }, (_, i) => ({ k, i, pad: 'x'.repeat(200) })));
});
print('1.000.000 tài liệu trong MỘT transaction:', db.lon.countDocuments(), 'sau', Date.now()-tl, 'ms');`, `1.000.000 tài liệu trong MỘT transaction: 1000000 sau 10628 ms
true`, { hl: [4], hlOut: [1] }), 0.92)}
${icards([
  [icoRam, 'Cache pressure', 'Since 4.2 multiple oplog entries lift the 16 MB cap (~230 MB committed here), but <b>WiredTiger cache</b> pins all of it for 10.6 s.'],
  [icoWave, 'Oplog burst & lag', 'At commit, a giant burst hits the oplog at once — <b>secondaries lag</b> behind the primary.'],
  [icoRedo, 'Full redo on conflict', 'One <code class="i">WriteConflict</code> anywhere throws away all 1,000,000 inserts and starts over.'],
], 3, { fs: 17 })}
${box('For large batch jobs', 'Split into small <b>idempotent chunks</b> with a marker field (Lesson 6.1) instead of one massive transaction.', 'xanh')}`,
  },

  /* 14 — Cost benchmark & correctness */
  {
    t: 'What a transaction costs — and what it buys',
    body: `${costChartSvg()}
${two(
  term(`$ docker exec mgo-lab mongosh --quiet ch6 \\
  --eval "const VAI='ghi'" --file /demo/chuyen-tx.js &
$ docker exec mgo-lab mongosh --quiet ch6 \\
  --eval "const VAI='doc'" --file /demo/chuyen-tx.js & wait
đọc: 3000 lần, 0 lần tổng ≠ 2.000.000
ghi: xong 3000 lần chuyển (transaction) trong 9275 ms`, { sm: true, hl: [5], title: 'correctness check · 3,000 concurrent reads vs tx transfers' }),
  box('Read the numbers in pairs', 'With <code class="i">w:1</code>, tx bookkeeping is real (<b>1776 vs 835 ms</b>). With default <code class="i">w:"majority"</code>, waiting for durability dominates — two separate updates wait twice while a tx waits <b>once</b>. And all <b>3,000 reads</b> saw zero broken totals.', 'xanh'),
  'r64',
)}`,
  },

  /* 15 — Standalone server failure */
  {
    t: 'Where transactions fail: a standalone server',
    body: `${zm(runMongo(`// Standalone mongod (no --replSet): driver rewrites the server error
const s = db.getMongo().startSession(); s.startTransaction();
try { s.getDatabase('shop').don.insertOne({ _id: 1 }) } catch (e) { print(e.name, '|', e.message) }`, `MongoServerError | This MongoDB deployment does not support retryable writes.
Please add retryWrites=false to your connection string.`, { hlOut: [1] }), 0.93)}
${zm(runMongo(`// Raw command the driver actually sends — reveals the real server error
db.runCommand({ insert: 'don', documents: [{ _id: 1 }], lsid: { id: UUID() },
                txnNumber: NumberLong('1'), startTransaction: true, autocommit: false })`, `IllegalOperation 20 | Transaction numbers are only allowed on a replica set member or mongos`, { hlOut: [1] }), 0.93)}
${box('Error code 20 — one of the most searched MongoDB errors', 'Both wordings mean the same thing: <b>transactions require a replica set or sharded cluster</b>. Fix local Docker, Testcontainers and CI to run a <b>one-member replica set</b> (<code class="i">--replSet rs0</code>, Lesson 0.2) — never disable transactions in tests.', 'xanh')}`,
  },

  /* 16 — Real report: Jepsen & MongoDB 4.2.6 (2020) */
  {
    t: 'Real report: Jepsen & MongoDB 4.2.6 (2020)',
    body: `${box('May 2020 — Independent audit by Kyle Kingsbury (Jepsen)', 'Testing MongoDB <b>4.2.6</b> transactions found that even at the strongest read &amp; write concerns, a transaction-retry bug failed to preserve <b>snapshot isolation</b> — observing <b>read skew</b>, <b>cyclic information flow</b> and <b>duplicate writes</b>. MongoDB traced the retry bug and scheduled the fix in <b>4.2.8</b>.', 'do2')}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Relying on defaults (in 4.2.6)</b></p>
  <ul style="font-size:18px;margin-top:6px;gap:5px">
    <li>Weak defaults could lose writes and allow dirty reads</li>
    <li><code class="i">readConcern: "snapshot"</code> alone did <b>not</b> guarantee a snapshot without <code class="i">writeConcern: "majority"</code></li>
  </ul>`,
  js(`// State concerns explicitly for critical txs
s.startTransaction({
  readConcern:  { level: 'snapshot' },
  writeConcern: { w: 'majority' }
});`, { sm: true, hl: [3, 4] }),
  '✗ Weak / implicit defaults',
  '✓ Explicit snapshot + majority (Lesson 6.5)',
)}
${box('Two lessons that outlive the bug', '<b>1)</b> Databases have bugs and independent audits find them — read release notes and stay on a supported version. <b>2)</b> Never rely on implicit defaults for transactions that matter.', 'lam')}`,
  },

  /* 17 — When NOT to use a transaction */
  {
    t: 'When NOT to use a transaction',
    body: `${decisionSvg()}
${box('Good uses of multi-document transactions', '<b>1)</b> Money transferring between two accounts · <b>2)</b> An order reserving several separate inventory docs + inserting the order · <b>3)</b> A status change paired with an audit / outbox doc that must never disagree.', 'xanh')}
${cap('MongoDB Manual: “Transactions should not be a replacement for effective schema design.”')}`,
  },

  /* 18 — At work & in interviews */
  {
    t: 'At work & in technical interviews',
    body: two(
      cot(
        box('Day 1 at work: code 20 & silent @Transactional', '<ul style="font-size:18px;gap:4px"><li>Works on shared dev, fails on your laptop with <b>code 20</b> → fix <code class="i">docker-compose</code> to a 1-member replica set, never comment out <code class="i">@Transactional</code>.</li><li>In <b>Spring Data MongoDB</b>, <code class="i">@Transactional</code> does <b>nothing</b> until a <code class="i">MongoTransactionManager</code> bean exists (Lesson 8.4).</li></ul>', 'do2'),
        box('Code-review checklist (3 bugs)', '<ul style="font-size:18px;gap:4px"><li><b>1.</b> <code class="i">{ session }</code> passed to every DB call &amp; helper</li><li><b>2.</b> Zero side effects inside <code class="i">withTransaction</code></li><li><b>3.</b> No HTTP calls, user waits, or slow loops inside tx</li></ul>', 'xanh'),
      ),
      bang(['Interview question', 'Crisp answer'], [
        ['ACID transactions?', 'Yes: multi-doc since 4.0 (RS) &amp; 4.2 (sharded); needs RS + session'],
        ['2 txs write same doc?', '2nd gets <code class="i">WriteConflict</code> immediately; plain writes wait'],
        ['Two error labels?', '<code class="i">Transient…</code> = retry whole tx; <code class="i">UnknownCommit…</code> = retry commit only'],
        ['Why no side effects?', 'Callback retries on conflict (261 runs for 30 commits)'],
        ['When to avoid?', '1-doc schema, counters, big batches, truly relational data'],
      ], { co: 17, crit: true, cap: 'What an interviewer will ask' }),
      'r46',
    ),
  },

  /* 19 — Mini exercise + solution */
  {
    t: 'Practice: contention, side effects & core API',
    body: `<ol style="font-size:20px;gap:4px">
<li>Scale <code class="i">tx-dat-hang.mjs</code> to <b>400 customers / 300 units</b> on K1 &amp; K2. Does the runs-to-commits ratio go up or down?</li>
<li>Move <code class="i">lanChay++</code> to <i>after</i> <code class="i">withTransaction</code> returns. What does it count now? Where does “send email” belong?</li>
<li>Write a <b>core-API</b> retry loop (max 5 tries) for <code class="i">TransientTransactionError</code>:</li>
</ol>
${mongosh(`for (let lan = 1; lan <= 5; lan++) {
  s.startTransaction({ readConcern: { level: 'snapshot' }, writeConcern: { w: 'majority' } });
  try { /* updates with T */ ; s.commitTransaction(); break; }
  catch (e) {
    try { s.abortTransaction() } catch {}
    if (!(e.errorLabels || []).includes('TransientTransactionError') || lan === 5) throw e;
  }
}`, { sm: true, hl: [2, 6] })}
${box('Answers', '<b>1)</b> Ratio goes <b>up</b> — more overlaps on 2 hot docs (a queue). <b>2)</b> Counts exact commits (<b>30</b>) — right place for email, or write an outbox doc inside tx. <b>3)</b> Complete code must also retry <code class="i">commitTransaction</code> on <code class="i">UnknownTransactionCommitResult</code> — why <code class="i">withTransaction</code> exists.', 'xanh')}`,
  },

  /* 20 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Session 1 updates doc <code class="i">A</code> in an open transaction. What happens to a <b>second transaction</b> updating <code class="i">A</code>, vs a <b>plain update</b> outside?</li>
<li>You omit <code class="i">{ session }</code> on one line in <code class="i">withTransaction</code>, then throw. What happens to that write — and if it touches a doc already edited?</li>
<li>Why did 1,000 transfers with <code class="i">w: "majority"</code> take ≈ the same time in a transaction (7,832 ms) vs two separate updates (7,687 ms)?</li>
</ol>
${box('Answers', '<b>1)</b> The second transaction fails immediately with <code class="i">WriteConflict</code> (<code class="i">TransientTransactionError</code>); the plain update waits until commit or <code class="i">MaxTimeMSExpired</code>. <b>2)</b> It commits outside the tx and survives the abort; if it touches a doc the tx already wrote, it self-deadlocks until timeout. <b>3)</b> Durability wait dominates: separate updates wait twice, while the transaction waits <b>once</b> at commit.', 'xanh')}`,
  },

  /* 21 — Summary */
  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `<ul>
<li>Transactions need a <b>replica set</b> and a <b>session</b> — pass <code class="i">{ session }</code> on every operation</li>
<li>Outside sees nothing until <b>commit</b>; <b>abort</b> discards everything (including on thrown errors)</li>
<li><b>First writer wins</b>: competing tx gets <code class="i">WriteConflict</code> at once; plain writes wait</li>
<li><code class="i">withTransaction</code> retries callbacks — keep <b>side effects</b> after commit or in an <b>outbox</b></li>
<li><b>60-second limit</b>: no external API calls inside tx; avoid giant batch transactions</li>
<li>Transactions group durability waits, yet <b>never replace effective schema design</b></li>
</ul>
${box('Next — Lesson 6.3', 'Write concern, read concern &amp; durability: what <code class="i">w: "majority"</code> and <code class="i">snapshot</code> really guarantee.', 'lam')}`,
  },
]);
