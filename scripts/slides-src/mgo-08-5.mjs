/**
 * mgo-08-5 — MongoDB · Chapter 8 · Lesson 8.5 "Lab: one API, two stacks (Express + Spring Boot)"
 * Source: ngu-canh/bai-web.html (Express 5 + Mongoose 9 & Spring Boot 4.1 + Spring Data MongoDB 5.1).
 * All code snippets and terminal outputs are taken from real runs in the lesson (shortened with … where needed).
 */
import { lamDeck, js, java, term, bang, two, cot, box, steps, cards, icards, iconSvg, flow, vsd, c } from './_mgo-chung.mjs';

export const deck = {
  key: 'mgo-08-5',
  code: 'MGO 8.5',
  title: 'Lab: one API, two stacks (Express + Spring Boot)',
  sub: 'Express 5 + Mongoose 9 & Spring Boot 4 + Spring Data MongoDB 5 · 14/14 checker',
};

/* SVG 1: One black-box checker testing two stacks against the same MongoDB database. */
const blackBoxSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arBl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="355" y="6" width="400" height="74" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">lab8-thu.mjs (14 checks)</text>
  <text x="555" y="64" text-anchor="middle" font-size="17" fill="#555">one black-box HTTP + DB checker</text>

  <path d="M430,80 L250,128" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#arB)"/>
  <path d="M680,80 L860,128" stroke="#b85a2b" stroke-width="3" fill="none" marker-end="url(#arB)"/>
  <text x="275" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">same HTTP calls</text>
  <text x="835" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">same HTTP calls</text>

  <line x1="555" y1="80" x2="555" y2="232" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#arBl)"/>
  <rect x="448" y="148" width="214" height="36" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="555" y="172" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">resets &amp; inspects DB</text>

  <rect x="35" y="132" width="380" height="74" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="225" y="164" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Express 5 + Mongoose 9</text>
  <text x="225" y="191" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">127.0.0.1:47081</text>

  <rect x="695" y="132" width="380" height="74" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="885" y="164" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Spring Boot 4 + Data MongoDB 5</text>
  <text x="885" y="191" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">127.0.0.1:47082</text>

  <path d="M250,206 L420,236" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#arG)"/>
  <path d="M860,206 L690,236" stroke="#2f7d4f" stroke-width="3" fill="none" marker-end="url(#arG)"/>

  <rect x="335" y="238" width="440" height="62" rx="12" fill="#2f7d4f" fill-opacity=".12" stroke="#2f7d4f" stroke-width="3"/>
  <text x="555" y="268" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">MongoDB 8.0 · database: lab8</text>
  <text x="555" y="290" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#444">sp · khach · don  (127.0.0.1:47017)</text>
</svg>`;

/* SVG 2: Three collections seeded in database lab8. */
const schemaSvg = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <rect x="0" y="6" width="350" height="164" rx="11" fill="#fff"/>
  <rect x="0" y="6" width="350" height="42" rx="11" fill="#336791"/>
  <rect x="0" y="36" width="350" height="12" fill="#336791"/>
  <rect x="0" y="6" width="350" height="164" rx="11" fill="none" stroke="#336791" stroke-width="2.5"/>
  <text x="175" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">sp (products)</text>
  <text x="16" y="76" font-size="16" font-family="Menlo,monospace" fill="#222">_id, ten, gia: Decimal128, ton</text>
  <text x="16" y="108" font-size="16" font-family="Menlo,monospace" fill="#555">SP001 · "33333.33" · ton 10</text>
  <text x="16" y="140" font-size="16" font-family="Menlo,monospace" fill="#555">SP002 "0.10" · SP003 "0.20"</text>

  <rect x="380" y="6" width="350" height="164" rx="11" fill="#fff"/>
  <rect x="380" y="6" width="350" height="42" rx="11" fill="#e08a1e"/>
  <rect x="380" y="36" width="350" height="12" fill="#e08a1e"/>
  <rect x="380" y="6" width="350" height="164" rx="11" fill="none" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">khach (customers)</text>
  <text x="396" y="76" font-size="16" font-family="Menlo,monospace" fill="#222">_id, ten, sdt, v</text>
  <text x="396" y="108" font-size="16" font-family="Menlo,monospace" fill="#555">KH1 · "An" · sdt "0901"</text>
  <text x="396" y="140" font-size="16" font-family="Menlo,monospace" fill="#b85a2b" font-weight="700">v: 0 (optimistic version)</text>

  <rect x="760" y="6" width="350" height="164" rx="11" fill="#fff"/>
  <rect x="760" y="6" width="350" height="42" rx="11" fill="#2f7d4f"/>
  <rect x="760" y="36" width="350" height="12" fill="#2f7d4f"/>
  <rect x="760" y="6" width="350" height="164" rx="11" fill="none" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="935" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#fff" font-family="Menlo,monospace">don (orders)</text>
  <text x="776" y="76" font-size="16" font-family="Menlo,monospace" fill="#222">_id: ObjectId, khach</text>
  <text x="776" y="108" font-size="16" font-family="Menlo,monospace" fill="#555">items: [{ sp, sl, gia }]</text>
  <text x="776" y="140" font-size="16" font-family="Menlo,monospace" fill="#1f6b40" font-weight="700">tong: Decimal128, taoLuc</text>
</svg>`;

/* SVG 3: Edge validation shield stopping coercion ("2") and operator injection ({"$gt":0}). */
const gateSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <defs>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arOk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="10" width="330" height="78" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="175" y="42" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#a52a1d">{ "sl": "2" }</text>
  <text x="175" y="72" text-anchor="middle" font-size="16" fill="#555">JS &amp; Jackson silently coerce to 2</text>

  <rect x="10" y="112" width="330" height="78" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="175" y="144" text-anchor="middle" font-size="20" font-weight="800" font-family="Menlo,monospace" fill="#a52a1d">{ "sl": { "$gt": 0 } }</text>
  <text x="175" y="174" text-anchor="middle" font-size="16" fill="#555">operator object → 500 or injection</text>

  <line x1="340" y1="49" x2="412" y2="83" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>
  <line x1="340" y1="151" x2="412" y2="118" stroke="#c0392b" stroke-width="3" marker-end="url(#arR)"/>

  <rect x="418" y="10" width="314" height="180" rx="13" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="575" y="43" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Edge Type Gate</text>
  <text x="575" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#222">JS: Number.isInteger(x)</text>
  <text x="575" y="106" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#222">Java: x instanceof Integer</text>
  <text x="575" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1 &lt;= sl &lt;= 1000 · 1..20 items</text>
  <text x="575" y="168" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">strictQuery: 'throw'</text>

  <line x1="732" y1="100" x2="796" y2="100" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arOk)"/>

  <rect x="802" y="32" width="298" height="136" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="951" y="70" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">400 Bad Request</text>
  <text x="951" y="106" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">{ "loi": "du-lieu-sai" }</text>
  <text x="951" y="142" text-anchor="middle" font-size="16" fill="#555">blocked before any DB query</text>
</svg>`;

/* SVG 4: Exact money round-trip vs JavaScript Number / Java double trap. */
const moneySvg = () => `<svg viewBox="0 0 1110 166" width="1110" height="166" font-family="Arial">
  <defs><marker id="arM" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="6" y="6" width="236" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="124" y="35" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">MongoDB sp</text>
  <text x="124" y="62" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Decimal128("0.10")</text>

  <line x1="242" y1="42" x2="286" y2="42" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arM)"/>
  <rect x="292" y="6" width="256" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="420" y="35" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Exact math</text>
  <text x="420" y="62" text-anchor="middle" font-size="16" fill="#333">BigInt cents / BigDecimal</text>

  <line x1="548" y1="42" x2="592" y2="42" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arM)"/>
  <rect x="598" y="6" width="236" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="716" y="35" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">MongoDB don</text>
  <text x="716" y="62" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Decimal128("0.30")</text>

  <line x1="834" y1="42" x2="878" y2="42" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arM)"/>
  <rect x="884" y="6" width="220" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="994" y="35" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">JSON string</text>
  <text x="994" y="62" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">"tong": "0.30"</text>

  <rect x="6" y="98" width="1098" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="134" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ JS Number / Java double detour: 0.10 + 0.20 = 0.30000000000000004 → fails 3 checks</text>
</svg>`;

/* SVG 5: Race condition vs atomic conditional update under 40 concurrent orders. */
const raceSvg = () => `<svg viewBox="0 0 1110 296" width="1110" height="296" font-family="Arial">
  <rect x="6" y="6" width="536" height="284" rx="13" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">✗ Naive: read-then-write race</text>
  <rect x="26" y="54" width="240" height="42" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="146" y="81" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Req A: read ton = 10</text>
  <rect x="282" y="54" width="240" height="42" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="402" y="81" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">Req B: read ton = 10</text>
  <rect x="26" y="108" width="240" height="42" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="146" y="135" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">A: 10 &gt;= 1 → save(9)</text>
  <rect x="282" y="108" width="240" height="42" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="402" y="135" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">B: 10 &gt;= 1 → save(9)</text>
  <rect x="26" y="166" width="496" height="106" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="274" y="198" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2 orders created, stock dropped by only 1!</text>
  <text x="274" y="228" text-anchor="middle" font-size="17" fill="#444">40 concurrent orders on stock 10 → measured:</text>
  <text x="274" y="256" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">23 orders (26 &amp; 38 in other runs) — oversold</text>

  <rect x="568" y="6" width="536" height="284" rx="13" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">✓ Fix: atomic conditional update</text>
  <rect x="588" y="54" width="496" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="836" y="87" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">filter: { _id: sp, ton: { $gte: sl } }</text>
  <text x="836" y="118" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#245077">update: { $inc: { ton: -sl } }</text>
  <rect x="588" y="152" width="496" height="120" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="836" y="184" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Check &amp; decrement = one atomic step</text>
  <text x="836" y="214" text-anchor="middle" font-size="17" fill="#333">10 requests match → 201 Created</text>
  <text x="836" y="240" text-anchor="middle" font-size="17" fill="#333">30 requests get null → 409 Conflict</text>
  <text x="836" y="264" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Final DB: ton = 0 · exactly 10 orders</text>
</svg>`;

/* SVG 6: Multi-line order rollback — SP002 (sl: 5) + SP001 (sl: 11, only 10 in stock). */
const txSvg = () => `<svg viewBox="0 0 1110 286" width="1110" height="286" font-family="Arial">
  <defs>
    <marker id="arTxR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arTxG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="4" y="4" width="1102" height="130" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="24" y="34" font-size="19" font-weight="800" fill="#a52a1d">✗ No transaction: partial deduction leaks into DB</text>
  <rect x="24" y="48" width="290" height="72" rx="9" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="169" y="77" text-anchor="middle" font-size="18" font-weight="700" fill="#333">1. SP002: deduct 5</text>
  <text x="169" y="104" text-anchor="middle" font-size="16" fill="#a52a1d">committed immediately</text>
  <line x1="314" y1="84" x2="364" y2="84" stroke="#c0392b" stroke-width="3" marker-end="url(#arTxR)"/>
  <rect x="370" y="48" width="305" height="72" rx="9" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="522" y="77" text-anchor="middle" font-size="18" font-weight="700" fill="#333">2. SP001: need 11 (has 10)</text>
  <text x="522" y="104" text-anchor="middle" font-size="16" fill="#a52a1d">returns 409 het-hang</text>
  <line x1="675" y1="84" x2="725" y2="84" stroke="#c0392b" stroke-width="3" marker-end="url(#arTxR)"/>
  <rect x="731" y="48" width="355" height="72" rx="9" fill="#fde2e0" stroke="#c0392b" stroke-width="2.5"/>
  <text x="908" y="77" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">DB left corrupt!</text>
  <text x="908" y="104" text-anchor="middle" font-size="16" fill="#555">SP002 still deducted (ton = 992)</text>

  <rect x="4" y="150" width="1102" height="130" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="180" font-size="19" font-weight="800" fill="#1f6b40">✓ Inside one transaction: all lines or zero lines</text>
  <rect x="24" y="194" width="290" height="72" rx="9" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="169" y="223" text-anchor="middle" font-size="18" font-weight="700" fill="#333">1. SP002: deduct 5</text>
  <text x="169" y="250" text-anchor="middle" font-size="16" fill="#1f6b40">uncommitted inside tx</text>
  <line x1="314" y1="230" x2="364" y2="230" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arTxG)"/>
  <rect x="370" y="194" width="305" height="72" rx="9" fill="#fff" stroke="#9fd0b2" stroke-width="2"/>
  <text x="522" y="223" text-anchor="middle" font-size="18" font-weight="700" fill="#333">2. SP001: matched null</text>
  <text x="522" y="250" text-anchor="middle" font-size="16" fill="#b85a2b">throw LoiHttp(409)</text>
  <line x1="675" y1="230" x2="725" y2="230" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arTxG)"/>
  <rect x="731" y="194" width="355" height="72" rx="9" fill="#dff2e6" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="908" y="223" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Tx ABORTS → rolls back</text>
  <text x="908" y="250" text-anchor="middle" font-size="16" fill="#333">SP002 stays 999 · 0 orders saved</text>
</svg>`;

/* Crisp single-accent icons for Slide 2. */
const icStack = iconSvg('<rect x="3" y="4" width="18" height="6" rx="2"/><rect x="3" y="14" width="18" height="6" rx="2"/>', '#336791');
const icBug = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><path d="M12 16h.01"/>', '#c0392b');
const icRetry = iconSvg('<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>', '#e08a1e');
const icScale = iconSvg('<path d="M12 3v18"/><path d="M4 7h16"/><path d="M6 7l-2 6h4z"/><path d="M18 7l-2 6h4z"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 8 — From applications', bai: '8.5' }, [
  {
    cover: true,
    t: 'Lab: one API, two stacks<br>(Express + Spring Boot)',
    sub: 'Same HTTP contract, same 14/14 black-box checker —<br>Express 5 + Mongoose 9 vs Spring Boot 4 + Spring Data MongoDB 5.',
  },

  {
    t: 'What you will build in this lab',
    giua: true,
    body: `${icards([
      [icStack, 'Implement one API twice', 'Build the same 4-endpoint shop API in <strong>Express 5 + Mongoose 9</strong> (:47081) and <strong>Spring Boot 4 + Spring Data MongoDB 5</strong> (:47082).'],
      [icBug, 'Diagnose all 11 naive bugs', 'Run the checker against <code class="i">lab8-ngay-tho.mjs</code> (scores <strong>3/14</strong>) and map every failure in <code class="i">LAB8.md</code> to its line and lesson.'],
      [icRetry, 'Measure transaction retries', 'Disable Spring’s <code class="i">TransientTransactionError</code> retry, count the 500s, then re-enable and measure retries across 40 concurrent orders.'],
      [icScale, 'Compare both stacks honestly', 'Summarize in 10 lines where Node or Java made validation, money, transactions, and error mapping easier or harder.'],
    ], 2, { fs: 20 })}
    ${box('Target', 'Pass the unmodified HTTP checker <code class="i">lab8-thu.mjs</code> with <strong>ĐIỂM: 14/14</strong> three runs in a row on both stacks.', 'xanh')}`,
  },

  {
    t: 'Everyday idea first: one contract, two implementations',
    body: `${blackBoxSvg()}
    ${two(
      box('Why this happens at work', 'Teams rewrite a Node service in Java (or the reverse), or split services across squads — while mobile and web clients expect <b>zero contract changes</b>.', 'lam'),
      box('Why black-box tests keep them honest', 'Neither stack gets special treatment. <code class="i">lab8-thu.mjs</code> sends the exact same HTTP requests and inspects MongoDB directly afterwards.', 'xanh')
    )}`,
  },

  {
    t: 'Lab setup & the lab8 database',
    body: `${schemaSvg()}
    ${bang(['File / Script', 'Stack', 'Role in this lab'], [
      [c('_demo/node/lab8-thu.mjs'), 'Checker', 'Do not edit — drops &amp; reloads <b>lab8</b> before each run, runs 14 checks'],
      [c('_demo/node/lab8-ngay-tho.mjs'), 'Express', 'Starter naive app (scores <b>3/14</b>) — diagnose all 11 failures'],
      [c('_demo/node/lab8-cua-ban.mjs'), 'Express', 'Your implementation on <code class="i">127.0.0.1:47081</code> (solution: <code class="i">lab8-express.mjs</code>)'],
      [c('_demo/spring/chay-lab8.sh'), 'Spring', 'Starts <code class="i">com.cuongthai.lab8.Lab8App</code> on <code class="i">127.0.0.1:47082</code>'],
    ], { crit: true, co: 18 })}`,
  },

  {
    t: 'The HTTP contract: four endpoints',
    body: `${bang(['Endpoint', 'Success', 'Errors & strict rules'], [
      [`<span style="white-space:nowrap">${c('GET /sp/:ma')}</span>`, '<b>200</b> <code class="i">{ ma, ten, gia: "33333.33", ton }</code><br><span class="nho">price MUST be a JSON string</span>', '<b>404</b> if product does not exist'],
      [`<span style="white-space:nowrap">${c('POST /don')}</span>`, '<b>201</b> <code class="i">{ id, tong: "…" }</code><br><span class="nho">body: { khach, items: [{ sp, sl }] }</span>', '<b>400</b> bad <code class="i">khach</code>, empty/&gt;20 items, <code class="i">sl</code> not int 1–1000 (<code class="i">"2"</code> or object ⇒ 400)<br><b>409</b> <code class="i">{ loi: "het-hang", sp }</code> — deduct <b>zero</b> lines'],
      [`<span style="white-space:nowrap">${c('GET /don/:id')}</span>`, '<b>200</b> order with <code class="i">items</code> array', '<b>400</b> invalid ObjectId (never 500)<br><b>404</b> valid ObjectId not found'],
      [`<span style="white-space:nowrap">${c('PATCH /khach/:id')}</span>`, '<b>200</b> <code class="i">{ v: v + 1 }</code><br><span class="nho">body: { sdt, v }</span>', '<b>400</b> bad types · <b>409</b> if <code class="i">v</code> ≠ current version'],
    ], { crit: true, co: 18 })}
    ${box('Beyond HTTP status codes', 'The checker also opens MongoDB directly to confirm: <code class="i">SP002</code> was not deducted on rollback, <code class="i">SP001</code> ends at <code class="i" style="white-space:nowrap">ton = 0</code> with 10 orders, and <code class="i">don.tong</code> is BSON <b>Decimal128</b>.', 'lam')}`,
  },

  {
    t: 'Starting point: the naive Express app',
    body: `${js(`const SP  = mongoose.model('SP',  new mongoose.Schema({ _id: String, gia: Number, ton: Number }), 'sp');
const Don = mongoose.model('Don', new mongoose.Schema({ khach: String, items: Array, tong: Number }), 'don');
app.post('/don', async (req, res) => {
  let tong = 0;
  for (const i of req.body.items) {
    const s = await SP.findById(i.sp);
    if (s.ton < i.sl) return res.status(409).json({ loi: 'het-hang' }); // read then write ⇒ race
    s.ton -= i.sl; await s.save();
    tong += s.gia * i.sl;
  }
  const d = await Don.create({ khach: req.body.khach, items: req.body.items, tong });
  res.status(201).json({ id: d._id, tong: String(tong) });
});
// GET /don/:id → Don.findById(req.params.id)   |   PATCH /khach/:id → updateOne without v`, { sm: true, hl: [1, 7, 8, 14] })}
    ${cards([
      ['💸 Float money', 'Schema uses <code class="i">Number</code> → 0.10 + 0.20 drifts and DB saves a double, not Decimal128.'],
      ['🏁 Race &amp; no transaction', 'Reads <code class="i">ton</code>, then saves later. Line 2 failure leaves line 1 deducted; 40 requests oversell.'],
      ['🚪 Zero guards', 'No type checks on <code class="i">items/sl</code>, no ObjectId check on <code class="i">:id</code>, and <code class="i">PATCH</code> ignores version <code class="i">v</code>.'],
    ], 3)}`,
  },

  {
    t: 'Real run: the naive version scores 3/14',
    body: `${term(`$ node node/lab8-thu.mjs http://127.0.0.1:47081
✘ GET /sp/SP001 ⇒ 200, giá là CHUỖI "33333.33"  ← {…,"gia":33333.33,"ton":10}
✘ POST /don 0.10 + 0.20 ⇒ 201, tong đúng "0.30"  ← {…,"tong":"0.30000000000000004"}
✘ GET /don/abc ⇒ 400 (id không hợp lệ, không phải 500)  ← 500
✘ POST /don items rỗng ⇒ 400  ← 201 {"id":"…","tong":"0"}
✘ POST /don sl = 0 ⇒ 400  ← 201 {"id":"…","tong":"0"}
✘ POST /don sl là chuỗi "2" ⇒ 400  ← 201 {"id":"…","tong":"0.2"}
✘ POST /don sl là toán tử {"$gt":0} ⇒ 400  ← 500 null
✘ POST /don thiếu hàng SP001 ⇒ 409 và KHÔNG trừ SP002  ← 409 ton SP002 = 992
✘ PATCH /khach/KH1 hai lần cùng v=0 ⇒ 200 rồi 409  ← 200 200
✘ 40 đơn đồng thời trên tồn 10 ⇒ 10×201, 30×409, tồn 0, 10 đơn (đo: 23/17/0/23)
✘ tong lưu trong MongoDB là Decimal128  ← number undefined
ĐIỂM: 3/14`, { sm: true, title: 'terminal · lab8-ngay-tho.mjs (3 passing ✔ lines omitted)', hl: [3, 9, 11, 13] })}
    ${two(
      box('Silent corruption', 'Empty orders, <code class="i">sl=0</code>, and <code class="i">"2"</code> all returned <b>201</b>; <code class="i" style="white-space:nowrap">0.10 + 0.20</code> billed <code class="i">0.30000000000000004</code>; <code class="i">SP002</code> dropped to 992.', 'do2'),
      box('Concurrency disaster', '40 simultaneous orders on stock 10 created <b>23 orders</b> (26 and 38 in other runs) — the number shifts, overselling never stops.', '')
    )}`,
  },

  {
    t: 'Mapping all 11 failures to five Chapter 8 patterns',
    body: `${bang(['Pattern', 'Checks fixed', 'How both stacks apply it', 'Lessons'], [
      ['1 · Edge type validation', '4 checks (empty, 0, "2", $gt)', 'Reject non-integers &amp; objects at HTTP boundary → <b>400</b>', '8.2, 9.3'],
      ['2 · Exact money', '3 checks (GET /sp, 0.30, BSON)', '<b>Decimal128</b> in DB, <b>string</b> in JSON, cents / BigDecimal math', '1.2, 8.1, 8.4'],
      ['3 · Conditional update + tx', '2 checks (rollback, 40 orders)', 'Atomic <code class="i">ton &gt;= sl</code> + <code class="i">$inc: -sl</code> inside one transaction', '6.1, 8.3, 8.4'],
      ['4 · ObjectId guard', '1 check (/don/abc ⇒ 400)', 'Validate 24-hex ObjectId before calling <code class="i">findById</code>', '8.1'],
      ['5 · Optimistic lock (v)', '1 check (PATCH v=0 twice)', 'Filter <code class="i">{ _id, v }</code> + <code class="i">$inc: { v: 1 }</code>; 0 matched ⇒ <b>409</b>', '6.1'],
    ], { crit: true, co: 18 })}
    ${box('One key difference between the two stacks', 'All five patterns are identical across Express and Spring — except <b>retrying <code class="i">TransientTransactionError</code></b> under high contention.', 'lam')}`,
  },

  {
    t: 'Pillar 1 & security trap: "2" and {"$gt": 0}',
    body: `${gateSvg()}
    ${vsd(
      cot(
        js(`// JS: "2" * 0.10 = 0.2 (coerced!)
// {"$gt": 0} crashes or injects operator
if (s.ton < i.sl) …`, { sm: true }),
        java(`// Java DTO with int/Integer:
// Jackson coerces "2" → 2!
record DongVao(String sp, int sl) {}`, { sm: true })
      ),
      cot(
        js(`mongoose.set('strictQuery', 'throw');
const nguyenDuong = (x) =>
  Number.isInteger(x) && x > 0 && x <= 1000;`, { sm: true }),
        java(`record DongVao(Object sp, Object sl) {}
static boolean nguyenDuong(Object x) {
  return x instanceof Integer i
      && i > 0 && i <= 1000;
}`, { sm: true })
      ),
      '✗ Implicit coercion & operator leak',
      '✓ Strict type check at the edge'
    )}`,
  },

  {
    t: 'Pillar 2: money never passes through float or double',
    body: `${moneySvg()}
    ${two(
      cot(
        `<div class="tcap">Express + Mongoose — BigInt integer cents</div>`,
        js(`const xu = (d) => {
  const [a, b = ''] = d.toString().split('.');
  return BigInt(a + (b + '00').slice(0, 2));
};
const raTien = (n) => {
  const s = n.toString().padStart(3, '0');
  return \`\${s.slice(0, -2)}.\${s.slice(-2)}\`;
};`, { sm: true, hl: [3, 7] })
      ),
      cot(
        `<div class="tcap">Spring Boot — BigDecimal ↔ Decimal128</div>`,
        java(`@Document("sp")
public record SP(@Id String id, String ten,
                 BigDecimal gia, int ton) {}

// Inside DonService.datHang:
tong = tong.add(
  s.gia().multiply(BigDecimal.valueOf(d.sl()))
); // JSON: d.tong().toPlainString()`, { sm: true, hl: [3, 6, 7] })
      )
    )}
    ${box('Rubric check (1 pt)', 'Trace every line from <code class="i">sp.gia</code> to <code class="i">don.tong</code> and the JSON reply: money must <b>never</b> touch JS <code class="i">Number</code> or Java <code class="i">double</code>.', 'xanh')}`,
  },

  {
    t: 'Pillar 3a: why read-then-write oversells under load',
    body: `${raceSvg()}
    ${box('Why atomic conditional update is only half the story', 'One <code class="i">findOneAndUpdate</code> protects a <b>single</b> product document. When an order has two items and the second item lacks stock, the first item is already deducted — unless both run inside a <b>transaction</b>.', 'lam')}`,
  },

  {
    t: 'Pillar 3b: multi-line orders require one transaction',
    body: `${txSvg()}
    ${two(
      box('Express 5 + Mongoose 9', 'Enable <code class="i">transactionAsyncLocalStorage</code> so every query inside <code class="i">connection.transaction()</code> inherits the session automatically. Throwing <code class="i">LoiHttp(409)</code> aborts and rolls back.', 'lam'),
      box('Spring Boot 4 + Spring Data MongoDB 5', 'Register <code class="i">@Bean MongoTransactionManager</code> and mark <code class="i">DonService.datHang()</code> with <code class="i">@Transactional</code>. Without that bean, the app still starts — and silently skips transactions!', 'do2')
    )}`,
  },

  {
    t: 'Pillars 4 & 5: ObjectId guard and optimistic locking (v)',
    body: `${two(
      cot(
        `<div class="tcap">Pillar 4 · Validate ObjectId before querying (400 vs 500)</div>`,
        js(`// Express: GET /don/:id
if (!mongoose.isObjectIdOrHexString(id))
  throw new LoiHttp(400, { loi: 'id-sai' });
const d = await Don.findById(id).lean();
if (!d) throw new LoiHttp(404, …);`, { sm: true, hl: [2] }),
        java(`// Spring: GET /don/{id}
if (!ObjectId.isValid(id))
  throw new LoiHttp(HttpStatus.BAD_REQUEST, …);
var d = mongo.findById(
    new ObjectId(id), Don.class);`, { sm: true, hl: [2] })
      ),
      cot(
        `<div class="tcap">Pillar 5 · Version filter prevents lost updates (200 → 409)</div>`,
        js(`// Express: PATCH /khach/:id
const r = await Khach.updateOne(
  { _id: String(req.params.id), v },
  { $set: { sdt }, $inc: { v: 1 } }
);
if (r.matchedCount === 0) throw new LoiHttp(409, …);`, { sm: true, hl: [3, 4, 6] }),
        java(`// Spring: PATCH /khach/{id}
var q = Query.query(Criteria.where("_id").is(id)
    .and("v").is(ver));
var u = new Update().set("sdt", sdt).inc("v", 1);
var r = mongo.updateFirst(q, u, "khach");
// matchedCount == 0 → throw LoiHttp(CONFLICT)`, { sm: true, hl: [2, 3, 5] })
      )
    )}
    ${box('Why both matter', 'Malformed IDs fail fast at the edge (<b>400</b> instead of Mongoose <code class="i">CastError</code> 500). Filtering by <code class="i">v</code> guarantees the second concurrent edit sees <b>409</b> instead of silently overwriting the first.', 'xanh')}`,
  },

  {
    t: 'Express 5 + Mongoose 9 solution: key pieces',
    body: `${js(`mongoose.set('transactionAsyncLocalStorage', true);   // auto-attaches session inside transaction()
mongoose.set('strictQuery', 'throw');
// Inside POST /don (after edge checks: khach string, items 1..20, nguyenDuong(i.sl) → 400):
const don = await mongoose.connection.transaction(async () => {
  const dong = []; let tong = 0n;
  for (const { sp, sl } of items) {
    const s = await SP.findOneAndUpdate({ _id: sp, ton: { $gte: sl } }, { $inc: { ton: -sl } },
      { returnDocument: 'after', projection: { gia: 1 } }).lean();
    if (!s) throw new LoiHttp(409, { loi: 'het-hang', sp });
    dong.push({ sp, sl, gia: s.gia }); tong += xu(s.gia) * BigInt(sl);
  }
  const [d] = await Don.create([{ khach, items: dong, tong: Decimal128.fromString(raTien(tong)) }]);
  return d;
});`, { sm: true, hl: [1, 4, 7, 9, 12] })}
    ${two(
      box('Express 5 async error middleware', 'Thrown <code class="i">LoiHttp</code> flows automatically to <code class="i">app.use((err, req, res, next) =&gt; …)</code>; invalid JSON (<code class="i">entity.parse.failed</code>) returns 400.', 'lam'),
      box('One client, explicit pool, clean exit', '<code class="i">mongoose.connect(uri, { maxPoolSize: 20 })</code> once at startup; <code class="i">SIGTERM</code> closes HTTP server then disconnects Mongoose.', 'xanh')
    )}`,
  },

  {
    t: 'Spring Boot 4 solution (1/2): @Bean & @Transactional',
    body: `${java(`@Bean MongoTransactionManager transactionManager(MongoDatabaseFactory f) {
  return new MongoTransactionManager(f);        // required: without it, @Transactional skips MongoDB
}
@Transactional public Don datHang(String khach, List<Dong> vao) {
  var dong = new ArrayList<Dong>(); var tong = BigDecimal.ZERO;
  for (var d : vao) {
    var s = mongo.findAndModify(Query.query(Criteria.where("_id").is(d.sp()).and("ton").gte(d.sl())),
        new Update().inc("ton", -d.sl()), FindAndModifyOptions.options().returnNew(true), SP.class);
    if (s == null) throw new LoiHttp(HttpStatus.CONFLICT, Map.of("loi", "het-hang", "sp", d.sp()));
    dong.add(new Dong(d.sp(), d.sl(), s.gia()));
    tong = tong.add(s.gia().multiply(BigDecimal.valueOf(d.sl())));
  }
  return mongo.insert(new Don(null, khach, dong, tong, Instant.now()));
}`, { sm: true, hl: [1, 2, 4, 7, 9] })}
    ${two(
      box('Why MongoTransactionManager matters', 'Spring Boot starts fine without this bean, but <code class="i">@Transactional</code> silently runs <b>outside</b> a MongoDB transaction — breaking rollback!', 'do2'),
      box('Clean HTTP error mapping', '<code class="i">@ExceptionHandler(LoiHttp.class)</code> turns thrown <code class="i">LoiHttp</code> exceptions into the exact status code and JSON body.', 'lam')
    )}`,
  },

  {
    t: 'Spring Boot 4 solution (2/2): WriteConflict retry',
    body: `${java(`// In @RestController Api.datHang — @Transactional does NOT retry WriteConflict
for (int lan = 1; ; lan++) {
  try {
    var d = don.datHang(k, dong);
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(Map.of("id", d.id().toHexString(), "tong", d.tong().toPlainString()));
  } catch (DataAccessException e) {
    if (!KHONG_THU_LAI && lan < 20 && e.getMostSpecificCause() instanceof MongoException m
        && m.hasErrorLabel(MongoException.TRANSIENT_TRANSACTION_ERROR_LABEL)) {
      THU_LAI.incrementAndGet(); continue;
    }
    throw e;
  }
}`, { sm: true, hl: [2, 8, 9, 10] })}
    ${two(
      box('Measure it yourself (Task 4)', 'Start with <code class="i">-Dlab8.khongThuLai=true</code> to disable retries, paste the checker output, and count the <b>500</b> errors in the log.', 'do2'),
      box('Why Express needs zero retry code', 'Mongoose’s <code class="i">connection.transaction()</code> uses the Node driver’s <code class="i">withTransaction()</code>, which retries <code class="i">TransientTransactionError</code> automatically.', 'xanh')
    )}`,
  },

  {
    t: 'Real run: 14/14 and 187 retries on Spring',
    body: `${term(`$ node node/lab8-thu.mjs http://127.0.0.1:47082; curl -s 127.0.0.1:47082/thu-lai
✔ GET /sp/SP001 ⇒ 200, giá là CHUỖI "33333.33"
✔ POST /don 0.10 + 0.20 ⇒ 201, tong đúng "0.30" (không phải 0.30000000000000004)
… (GET /don/:id, /don/abc ⇒ 400, 4 input-validation checks ⇒ 400 ✔) …
✔ POST /don thiếu hàng SP001 ⇒ 409 và KHÔNG trừ SP002 (transaction hủy cả đơn)
✔ PATCH /khach/KH1 hai lần cùng v=0 ⇒ 200 rồi 409
✔ 40 đơn đồng thời trên tồn 10 ⇒ đúng 10×201, 30×409, tồn 0, 10 đơn (đo: 10/30/0/10)
✔ tong lưu trong MongoDB là Decimal128 (không phải chuỗi/double)
ĐIỂM: 14/14
{"thuLai":187}`, { sm: true, title: 'terminal · Lab8App (Spring Boot 4.1 · port 47082)', hl: [7, 9, 10] })}
    ${flow([
      { t: '40 concurrent', s: 'POST /don SP001', mau: '#336791' },
      { t: 'WriteConflict', s: 'TransientTxError', mau: '#c0392b' },
      { t: 'Retry loop', s: '187 retries (Spring)', mau: '#e08a1e' },
      { t: '14/14 pass', s: '10×201 · 30×409', mau: '#2f7d4f' },
    ], { h: 116, fs: 21 })}
    ${box('What 187 retries tells you', '40 transactions competing on one <code class="i">SP001</code> document collide heavily. Without retrying <code class="i">TransientTransactionError</code>, legitimate buyers get 500 errors even while stock remains.', 'lam')}`,
  },

  {
    t: 'Express 5 vs Spring Boot 4: honest comparison',
    body: `${bang(['Concern', 'Express 5 + Mongoose 9', 'Spring Boot 4 + Data MongoDB 5'], [
      ['Type validation', '<code class="i">Number.isInteger(x)</code> + <code class="i">strictQuery: \'throw\'</code>', '<code class="i">Object</code> DTO fields + <code class="i">instanceof Integer</code> (blocks Jackson coercing <code class="i">"2"</code>)'],
      ['Exact money', 'Manual <code class="i">BigInt</code> cents (<code class="i">xu</code>/<code class="i">raTien</code>) + <code class="i">Decimal128</code>', 'Built-in <code class="i">BigDecimal</code> maps directly to <code class="i">Decimal128</code> (<code class="i">toPlainString()</code>)'],
      ['Transactions', '<code class="i">transactionAsyncLocalStorage</code> + <code class="i">connection.transaction()</code>', 'Must register <code class="i">@Bean MongoTransactionManager</code> + <code class="i">@Transactional</code>'],
      ['WriteConflict retry', '<b>Automatic</b> inside <code class="i">connection.transaction()</code>', '<b>Manual loop</b> in controller checking <code class="i">TRANSIENT_TRANSACTION_ERROR_LABEL</code>'],
      ['ObjectId guard', '<code class="i">mongoose.isObjectIdOrHexString(id)</code>', '<code class="i">ObjectId.isValid(id)</code>'],
      ['Error mapping', 'Express 5 forwards async throws to error middleware', '<code class="i">@ExceptionHandler(LoiHttp.class)</code> on controller'],
    ], { crit: true, co: 17 })}
    ${box('Takeaway', 'Java makes <b>money</b> easier (<code class="i">BigDecimal</code>); Mongoose makes <b>transaction retries</b> easier. Both still fail silently if you skip edge checks or forget the transaction boundary.', 'xanh')}`,
  },

  {
    t: 'Your lab tasks, advanced stretch & rubric',
    body: `${two(
      cot(
        steps([
          '<b>Diagnose</b>: map all 11 failures in <code class="i">LAB8.md</code>.',
          '<b>Express</b>: <code class="i">lab8-cua-ban.mjs</code> → <b>14/14</b> (3×).',
          '<b>Spring</b>: app on <code class="i">:47082</code> → <b>14/14</b> (3×).',
          '<b>Measure retry</b>: disable retry (count 500s), re-enable &amp; explain Express.',
          '<b>Compare</b>: 10 lines on validation, money, tx &amp; errors.',
        ]),
        box('Advanced (optional)', 'Add <code class="i">GET /khach/:id/don?sau=&lt;id&gt;</code> keyset paging (Lesson 2.6) and <code class="i">Idempotency-Key</code> on <code class="i">POST /don</code> with a unique index (Lesson 6.5).', 'lam')
      ),
      bang(['Rubric criterion (10 pts total)', 'Pts'], [
        ['Express passes 14/14 three runs in a row', '2'],
        ['Spring passes 14/14 three runs in a row', '2'],
        ['LAB8.md maps all 11 naive failures', '2'],
        ['Money never touches Number / double', '1'],
        ['Spring retry measured &amp; explained', '1'],
        ['1 client/process, pool size, graceful shutdown', '1'],
        ['Defence: answer 2 questions without notes', '1'],
      ], { co: 17 }),
      'r64'
    )}`,
  },

  {
    t: 'Check yourself: three defence questions',
    giua: true,
    body: `<ol style="font-size:21px;gap:10px">
      <li>Your Spring app passes 14/14. A teammate removes the <code class="i">MongoTransactionManager</code> bean “because the app still starts”. Which check fails first, and what stays in the DB?</li>
      <li>Why does the checker send <code class="i">"sl": "2"</code>? Without the type check, what happens in Express and in Spring, and where does that value end up?</li>
      <li>Under 40 concurrent orders, would <code class="i">findById</code> + compare + <code class="i">save()</code> <i>inside the same transaction</i> still sell exactly 10? Explain using <code class="i">WriteConflict</code>.</li>
    </ol>
    ${box('Answers', '<span style="font-size:19px"><b>1)</b> Multi-line stock check fails first: <code class="i">@Transactional</code> silently skips MongoDB tx, so <code class="i">SP002</code> stays deducted (<b>994</b> instead of <b>999</b>).<br><b>2)</b> JS coerces <code class="i">"2"</code> in math (201, bills <code class="i">0.2</code>, stores <code class="i">"2"</code> in <code class="i">don.items</code>); Jackson coerces <code class="i">"2"</code> to <code class="i">int 2</code> if the DTO uses <code class="i">int/Integer</code> instead of <code class="i">Object</code>.<br><b>3)</b> Yes (with retries): snapshot isolation triggers <code class="i">WriteConflict</code> when two tx write <code class="i">SP001</code>; losers abort and re-read fresh <code class="i">ton</code> on retry.</span>', 'xanh')}`,
  },

  {
    t: 'Summary',
    giua: true,
    body: `<ul>
      <li><b>One black-box checker</b> (<code class="i">lab8-thu.mjs</code>) verifies two stacks against the exact same contract &amp; DB state</li>
      <li>The naive app scores <b>3/14</b>: float drift, coercion, operator crash, partial deduction, lost updates, 23/10 oversell</li>
      <li>Both stacks apply <b>five shared fixes</b>: edge type check, <code class="i">Decimal128</code> + string JSON, conditional update + tx, ObjectId guard, version <code class="i">v</code></li>
      <li><b>Crucial stack gap</b>: Mongoose auto-retries <code class="i">TransientTransactionError</code>; Spring’s <code class="i">@Transactional</code> needs an explicit retry loop (<b>187 retries</b> measured)</li>
      <li>Production hygiene in both: <b>one client per process</b>, explicit pool size, graceful shutdown</li>
    </ul>
    ${box('Before submitting', 'Run <code class="i">lab8-thu.mjs</code> 3× on <code class="i">:47081</code> and <code class="i">:47082</code>, complete <code class="i">LAB8.md</code>, and practise answering the 3 defence questions without notes.', 'lam')}`,
  },
]);
