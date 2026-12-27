/**
 * sb-08-4 — Spring Boot · Chapter 8 · Lesson 8.4 "Flyway in CI and zero-downtime changes"
 * Source: ngu-canh/bai-web.html (PostgreSQL 16.15 · Flyway Maven plugin 12.4.0 · Spring Boot v1/v2).
 */
import { lamDeck, sql, yml, xml, term, two, cot, box, steps, icards, iconSvg, bang, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-08-4',
  code: 'SB 8.4',
  title: 'Flyway in CI and zero-downtime changes',
  sub: 'CI checks · lock_timeout · concurrent indexes · expand / contract',
};

/* SVG 1: Everyday analogy — Room 301 → Lab AI (expand/contract) & repainting a busy corridor (lock_timeout). */
const everydaySvg = () => `<svg viewBox="0 0 1110 300" width="1110" height="300" font-family="Arial">
  <defs><marker id="m-ev" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="6" width="540" height="288" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="276" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Expand / Contract = Room Signs</text>
  <rect x="24" y="58" width="166" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="107" y="88" text-anchor="middle" font-size="18" fill="#888" text-decoration="line-through">Room 301</text>
  <text x="107" y="122" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">Lab AI</text>
  <line x1="194" y1="100" x2="232" y2="100" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-ev)"/>
  <rect x="238" y="58" width="290" height="84" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="383" y="88" text-anchor="middle" font-size="17" fill="#444">Yesterday's printed timetable</text>
  <text x="383" y="120" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">✗ 30 students lost!</text>
  <rect x="24" y="162" width="102" height="108" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="75" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="#336791">Room</text>
  <text x="75" y="232" text-anchor="middle" font-size="19" font-weight="800" fill="#336791">301</text>
  <rect x="134" y="162" width="102" height="108" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="185" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Lab</text>
  <text x="185" y="232" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">AI</text>
  <line x1="240" y1="216" x2="274" y2="216" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-ev)"/>
  <rect x="280" y="162" width="248" height="108" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="296" y="192" font-size="17" font-weight="700" fill="#1f6b40">1. Hang both signs</text>
  <text x="296" y="222" font-size="17" font-weight="700" fill="#1f6b40">2. Update timetables</text>
  <text x="296" y="252" font-size="17" font-weight="700" fill="#1f6b40">3. Remove old sign ✓</text>

  <rect x="564" y="6" width="540" height="288" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="834" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">lock_timeout = Painting a Corridor</text>
  <rect x="582" y="58" width="222" height="84" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="693" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Crowded hallway</text>
  <text x="693" y="120" text-anchor="middle" font-size="16" fill="#555">long report in progress</text>
  <line x1="808" y1="100" x2="846" y2="100" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-ev)"/>
  <rect x="852" y="58" width="234" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="969" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">✗ Wait forever?</text>
  <text x="969" y="120" text-anchor="middle" font-size="16" fill="#555">every passerby queues</text>
  <rect x="582" y="162" width="222" height="108" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="693" y="198" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">Wait max 2 s</text>
  <text x="693" y="226" text-anchor="middle" font-size="16" fill="#555">busy? step back and</text>
  <text x="693" y="250" text-anchor="middle" font-size="16" fill="#555">come back later</text>
  <line x1="808" y1="216" x2="846" y2="216" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-ev)"/>
  <rect x="852" y="162" width="234" height="108" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="969" y="204" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ Corridor stays open</text>
  <text x="969" y="236" text-anchor="middle" font-size="16" fill="#555">retry at a quieter moment</text>
</svg>`;

/* SVG 2: CI pipeline stages using flow(). */
const ciFlow = () => flow([
  { t: '1. Fresh Postgres 16', s: 'flyway:migrate from V1', mau: '#336791' },
  { t: '2. App + Tests', s: 'mvnw verify · ddl-auto=validate', mau: '#2f7d4f' },
  { t: '3. Prod Validate', s: 'flyway:validate · *:pending', mau: '#b85a2b' },
], { w: 1110, h: 116, fs: 21 });

/* SVG 3: Lock queue timeline — 15s report A, ALTER B, plain SELECT C frozen 13s. */
const lockQueueSvg = () => `<svg viewBox="0 0 1110 225" width="1110" height="225" font-family="Arial">
  <line x1="160" y1="28" x2="1080" y2="28" stroke="#bfbfbf" stroke-width="2"/>
  <line x1="370" y1="22" x2="370" y2="196" stroke="#b85a2b" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="370" y="17" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">3.5 s snapshot</text>
  <line x1="1020" y1="22" x2="1020" y2="196" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="1016" y="17" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">15.1 s COMMIT</text>
  <text x="160" y="17" font-size="16" fill="#666">0 s</text>

  <text x="8" y="54" font-size="17" font-weight="800" fill="#245077">A · PID 1062</text>
  <text x="8" y="74" font-size="16" fill="#666">15 s report</text>
  <rect x="160" y="36" width="860" height="42" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="590" y="63" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">BEGIN; SELECT count(*) FROM labs; pg_sleep(15) — holds ACCESS SHARE</text>

  <text x="8" y="112" font-size="17" font-weight="800" fill="#b85a2b">B · PID 1070</text>
  <text x="8" y="132" font-size="16" fill="#666">migration</text>
  <rect x="220" y="94" width="800" height="42" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="620" y="121" text-anchor="middle" font-size="17" font-weight="700" fill="#9a4a12">ALTER TABLE labs ADD COLUMN note text — WAITING for ACCESS EXCLUSIVE</text>
  <rect x="1023" y="94" width="22" height="42" rx="5" fill="#2f7d4f"/>

  <text x="8" y="170" font-size="17" font-weight="800" fill="#c0392b">C · PID 1077</text>
  <text x="8" y="190" font-size="16" fill="#666">normal read</text>
  <rect x="280" y="152" width="765" height="42" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="662" y="179" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">SELECT count(*) FROM labs — FROZEN 13 s in FIFO lock queue behind B!</text>
  <rect x="1048" y="152" width="22" height="42" rx="5" fill="#2f7d4f"/>

  <text x="555" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">C does not conflict with A — yet PostgreSQL queues every later lock request behind B.</text>
</svg>`;

/* SVG 4: Self-hang between Flyway's lock tx (PID 798) and CREATE INDEX CONCURRENTLY (PID 799). */
const hangSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs>
    <marker id="m-hb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-hr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="14" y="26" width="404" height="156" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="216" y="60" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Connection 1 · PID 798</text>
  <text x="216" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">state: idle in transaction</text>
  <text x="216" y="124" text-anchor="middle" font-size="17" fill="#444">Flyway's migration lock tx</text>
  <text x="216" y="156" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">open tx: 00:03:02.739</text>

  <rect x="692" y="26" width="404" height="156" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="894" y="60" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Connection 2 · PID 799</text>
  <text x="894" y="92" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">active · Lock: virtualxid</text>
  <text x="894" y="124" text-anchor="middle" font-size="17" fill="#444">CREATE INDEX CONCURRENTLY</text>
  <text x="894" y="156" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#555">waiting: 00:03:02.713</text>

  <line x1="422" y1="62" x2="684" y2="62" stroke="#336791" stroke-width="3" marker-end="url(#m-hb)"/>
  <text x="555" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">holds lock until V6 finishes</text>
  <line x1="688" y1="152" x2="426" y2="152" stroke="#c0392b" stroke-width="3" marker-end="url(#m-hr)"/>
  <text x="555" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">waits for all older tx to end!</text>

  <rect x="448" y="84" width="214" height="44" rx="22" fill="#fff3c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="113" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">WAITS ON ITSELF</text>
</svg>`;

/* SVG 5: Non-transactional partial failure — history clean, schema half-changed. */
const halfFailSvg = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs>
    <marker id="m-hf" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-hf-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-hf-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="6" y="20" width="296" height="116" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="154" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. CREATE TABLE audit_log</text>
  <text x="154" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#2f7d4f">COMMITTED ✓</text>
  <text x="154" y="116" text-anchor="middle" font-size="16" fill="#555">auto-commit (no tx)</text>

  <line x1="306" y1="78" x2="344" y2="78" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-hf)"/>

  <rect x="350" y="20" width="296" height="116" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="498" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">2. CREATE INDEX (typo)</text>
  <text x="498" y="86" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">FAILED ✗ (line 2)</text>
  <text x="498" y="116" text-anchor="middle" font-size="16" fill="#555">student_cod not found</text>

  <line x1="650" y1="62" x2="700" y2="42" stroke="#336791" stroke-width="3" marker-end="url(#m-hf-b)"/>
  <line x1="650" y1="94" x2="700" y2="116" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-hf-o)"/>

  <rect x="706" y="8" width="398" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="905" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">flyway_schema_history: 0 rows</text>
  <text x="905" y="59" text-anchor="middle" font-size="16" fill="#555">History looks clean — no Failed row recorded</text>

  <rect x="706" y="84" width="398" height="64" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="905" y="111" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">public schema: audit_log EXISTS</text>
  <text x="905" y="135" text-anchor="middle" font-size="16" fill="#555">Fixed script fails on rerun: "already exists"</text>
</svg>`;

/* SVG 6: Expand / Contract 3-phase rolling deploy diagram. */
const expandContractSvg = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs><marker id="m-ec" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="4" y="8" width="336" height="274" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="4" y="8" width="336" height="44" rx="12" fill="#336791"/>
  <text x="172" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">1 · EXPAND (V4)</text>
  <rect x="24" y="68" width="296" height="94" rx="10" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="172" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#555">table labs</text>
  <text x="172" y="124" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#245077">capacity ⇄ seats</text>
  <text x="172" y="150" text-anchor="middle" font-size="16" fill="#2f7d4f">backfill + sync trigger</text>
  <rect x="24" y="182" width="296" height="80" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="172" y="214" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">App v1 (live)</text>
  <text x="172" y="244" text-anchor="middle" font-size="16" fill="#555">reads &amp; writes capacity ✓</text>

  <line x1="344" y1="145" x2="378" y2="145" stroke="#b85a2b" stroke-width="4" marker-end="url(#m-ec)"/>

  <rect x="386" y="8" width="338" height="274" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="386" y="8" width="338" height="44" rx="12" fill="#e08a1e"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">2 · ROLLING DEPLOY</text>
  <rect x="406" y="68" width="298" height="94" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#555">table labs</text>
  <text x="555" y="124" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#b85a2b">capacity ⇄ seats</text>
  <text x="555" y="150" text-anchor="middle" font-size="16" fill="#2f7d4f">both versions see all writes</text>
  <rect x="406" y="182" width="142" height="80" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="477" y="214" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">App v1</text>
  <text x="477" y="244" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">capacity</text>
  <rect x="562" y="182" width="142" height="80" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="633" y="214" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">App v2</text>
  <text x="633" y="244" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">seats</text>

  <line x1="728" y1="145" x2="762" y2="145" stroke="#b85a2b" stroke-width="4" marker-end="url(#m-ec)"/>

  <rect x="770" y="8" width="336" height="274" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="770" y="8" width="336" height="44" rx="12" fill="#2f7d4f"/>
  <text x="938" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">3 · CONTRACT (V5)</text>
  <rect x="790" y="68" width="296" height="94" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="938" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#555">table labs</text>
  <text x="938" y="124" text-anchor="middle" font-size="19" font-weight="800" font-family="Menlo,monospace" fill="#1f6b40">seats NOT NULL</text>
  <text x="938" y="150" text-anchor="middle" font-size="16" fill="#555">drop trigger &amp; capacity</text>
  <rect x="790" y="182" width="296" height="80" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="938" y="214" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">App v2 only</text>
  <text x="938" y="244" text-anchor="middle" font-size="16" fill="#555">0 v1 instances left ✓</text>
</svg>`;

/* SVG 7: Knight Capital 1 August 2012 — 8 servers, 1 missed, reused flag, $460M in 45 min. */
const knightSvg = () => {
  const srv = [1, 2, 3, 4, 5, 6, 7, 8].map((n, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = 10 + col * 124, y = 18 + row * 78, bad = n === 8;
    const bg = bad ? '#fdf0ee' : '#f1f9f4', st = bad ? '#c0392b' : '#2f7d4f', tc = bad ? '#a52a1d' : '#1f6b40';
    return `<rect x="${x}" y="${y}" width="112" height="66" rx="10" fill="${bg}" stroke="${st}" stroke-width="${bad ? 3.5 : 2}"/>` +
      `<text x="${x + 56}" y="${y + 28}" text-anchor="middle" font-size="17" font-weight="800" fill="${tc}">Srv ${n}${bad ? ' ✗' : ''}</text>` +
      `<text x="${x + 56}" y="${y + 52}" text-anchor="middle" font-size="16" font-weight="${bad ? 800 : 400}" fill="${bad ? '#c0392b' : '#555'}">${bad ? 'OLD code' : 'new code'}</text>`;
  }).join('');
  return `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
    <defs><marker id="m-kc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
    ${srv}
    <text x="252" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#555">1 August 2012 · 8 trading servers (1 missed the deploy)</text>
    <line x1="498" y1="129" x2="544" y2="104" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-kc)"/>
    <rect x="550" y="20" width="256" height="156" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="678" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Reused config flag</text>
    <text x="678" y="88" text-anchor="middle" font-size="16" fill="#444">New code: new feature</text>
    <text x="678" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Old code: woke up a</text>
    <text x="678" y="144" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">retired function!</text>
    <line x1="810" y1="98" x2="846" y2="98" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-kc)"/>
    <rect x="852" y="20" width="252" height="156" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
    <text x="978" y="68" text-anchor="middle" font-size="36" font-weight="800" fill="#c0392b">~$460M</text>
    <text x="978" y="102" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">lost in ~45 minutes</text>
    <text x="978" y="132" text-anchor="middle" font-size="16" fill="#555">millions of unintended orders</text>
    <text x="978" y="158" text-anchor="middle" font-size="16" fill="#555">SEC order, Oct 2013</text>
  </svg>`;
};

/* SVG 8: Table rewrite bar chart — default now() vs default clock_timestamp() on 2M rows (115 MB). */
const rewriteBarsSvg = () => `<svg viewBox="0 0 1110 136" width="1110" height="136" font-family="Arial">
  <text x="0" y="42" font-size="18" font-weight="800" fill="#1f6b40">default now()</text>
  <rect x="284" y="18" width="8" height="34" rx="3" fill="#2f7d4f"/>
  <text x="304" y="42" font-size="18" font-weight="800" fill="#1f6b40">1.67 – 1.84 ms</text>
  <text x="452" y="42" font-size="17" fill="#555">catalog metadata only (PG 11+) — safe in peak hours ✓</text>

  <text x="0" y="106" font-size="18" font-weight="800" fill="#c0392b">default clock_timestamp()</text>
  <rect x="284" y="82" width="540" height="34" rx="6" fill="#c0392b"/>
  <text x="554" y="105" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">1,243 – 1,514 ms (~800× slower)</text>
  <text x="838" y="105" font-size="17" font-weight="700" fill="#a52a1d">rewrites 115 MB (locked!)</text>
</svg>`;

/* Thin-stroke icons (24×24) for icards. */
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#c0392b', 40);
const icoSplit = iconSvg('<path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>', '#e08a1e', 40);
const icoWarn = iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>', '#b85a2b', 40);
const icoShield = iconSvg('<path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 36);
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791', 36);
const icoLayers = iconSvg('<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>', '#b85a2b', 36);
const icoCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 36);
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#336791', 36);

export const slides = lamDeck({ chuong: 'Chapter 8 — Migrations with Flyway', bai: '8.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Flyway in CI and<br>zero-downtime changes',
    sub: 'CI checks · lock_timeout · concurrent indexes ·<br>expand / contract on PostgreSQL 16.15',
  },

  /* 2. Objectives & why laptop-tested migrations still break prod */
  {
    t: 'Why laptop-tested migrations still break prod',
    body: `
${icards([
  [icoLock, 'Lock queue', 'A 1 ms <b>ALTER TABLE</b> waits behind a 15 s report — freezing plain reads for 13 s.'],
  [icoSplit, 'Rolling deploy', 'A one-step column rename sends old app instances straight to <b>HTTP 500</b>.'],
  [icoWarn, 'Halfway failure', 'A non-transactional script fails on line 2 and leaves half a schema behind.'],
], 3, { fs: 19 })}
<ul style="font-size:22px">
  <li><b>CI gates</b>: check migrations with ${c('flyway:info')}, ${c('flyway:validate')}, and a fresh DB from V1</li>
  <li><b>Lock safety</b>: ${c("lock_timeout = '2s'")} and ${c('CREATE INDEX CONCURRENTLY')} without self-hanging</li>
  <li><b>Zero-downtime renames</b>: 3-phase <b>expand / contract</b> verified with two live app versions</li>
  <li><b>Hidden rewrites</b>: why ${c('default now()')} takes ~2 ms while ${c('clock_timestamp()')} rewrites 115 MB</li>
</ul>
${box('Measured on real software', 'Every output in this lesson ran on <b>PostgreSQL 16.15</b>, <b>Flyway Maven plugin 12.4.0</b>, and two live Spring Boot versions (v1 and v2).', 'lam')}`,
  },

  /* 3. Everyday analogy first */
  {
    t: 'Everyday example first: signs and corridors',
    body: `
${everydaySvg()}
${two(
  box('Expand / contract', 'Keep the old name working <b>alongside</b> the new one until every app instance has moved over, then remove the old name.', 'xanh'),
  box('lock_timeout', 'Hold a lock for as short a time as possible — if the corridor is busy, <b>give up and retry later</b> instead of stopping traffic.', 'lam'),
)}`,
  },

  /* 4. Flyway Maven plugin & flyway:info */
  {
    t: 'Pre-deploy inspection: Maven plugin & flyway:info',
    body: `
${xml(`<plugin>
  <groupId>org.flywaydb</groupId><artifactId>flyway-maven-plugin</artifactId>
  <configuration>
    <url>jdbc:postgresql://localhost:5432/labflow</url>
    <user>postgres</user><password>sb</password>
    <locations><location>filesystem:mig/a</location></locations>
  </configuration> <!-- deps: flyway-database-postgresql + postgresql -->
</plugin>`, { sm: true })}
${term(`$ mvn flyway:info -Dflyway.locations=filesystem:mig/seedv5
[INFO] Database: jdbc:postgresql://localhost:5432/labflow (PostgreSQL 16.15) · Schema version: 5
| Category   | Version | Description     | Type | Installed On        | State   |
+------------+---------+-----------------+------+---------------------+---------+
| Versioned  | 1       | create labs     | SQL  | 2026-11-20 01:32:20 | Success |
| Versioned  | 2..4    | bookings/types  | SQL  | 2026-11-20 01:32:20 | Success |
| Versioned  | 5       | seed labs       | SQL  | 2026-11-20 01:32:20 | Success |
| Repeatable |         | lab summary     | SQL  | 2026-11-20 01:32:20 | Success |
| Versioned  | 6       | add room floor  | SQL  |                     | Pending |`, { sm: true, hl: [9], title: 'Maven · flyway-maven-plugin 12.4.0' })}
<p style="font-size:20px;margin:0">The plugin talks straight to PostgreSQL <b>without booting Spring</b> — run ${c('flyway:info')} first whenever a deploy behaves strangely.</p>`,
  },

  /* 5. flyway:validate & ignoring pending */
  {
    t: 'Validating production before deploy: *:pending',
    body: `
${term(`$ mvn flyway:validate -Dflyway.locations=filesystem:mig/seedv5
[INFO] Database: jdbc:postgresql://localhost:5432/labflow (PostgreSQL 16.15)
[ERROR] Failed to execute goal ... flyway-maven-plugin:12.4.0:validate: Validate failed
[ERROR] Detected resolved migration not applied to database: 6.
[ERROR] To fix this error, either run migrate, or set -ignoreMigrationPatterns='*:pending'.

$ mvn flyway:validate -Dflyway.locations=filesystem:mig/seedv5 -Dflyway.ignoreMigrationPatterns=*:pending
[INFO] Successfully validated 7 migrations (execution time 00:00.046s)`, { sm: true, hl: [4, 8], title: 'Maven · pre-deploy validation' })}
${bang(['Migration state', 'What it means', 'Before deploy (with *:pending)'], [
  [c('Success'), 'Applied cleanly; checksum still matches file', 'Passes validation'],
  [c('Pending'), 'New file in repo, not applied to prod yet', '<b>Expected</b> — ignored by ' + c('*:pending')],
  [c('Missing / Edited'), 'Old file deleted or modified after applying', '<span class="do">Fails CI</span> — never edit applied files'],
  [c('Failed / Ignored'), 'Previous run failed or was skipped out of order', '<span class="do">Investigate</span> before deploying'],
], { co: 19, crit: true })}`,
  },

  /* 6. The CI pipeline on every PR */
  {
    t: 'The CI pipeline: prove migrations on every PR',
    body: `
${ciFlow()}
${yml(`# .github/workflows/db.yml (template; same Maven steps run locally)
services:
  postgres: { image: postgres:16, env: { POSTGRES_PASSWORD: sb, POSTGRES_DB: labflow } }
steps:
  - name: Migrate a fresh database from V1
    run: ./mvnw -B flyway:migrate -Dflyway.locations=filesystem:src/main/resources/db/migration
  - name: Entities match the migrated schema (ddl-auto=validate) + tests
    run: ./mvnw -B verify
  - name: Production is only behind, never different
    run: ./mvnw -B flyway:validate -Dflyway.url=\${{ secrets.PROD_RO_URL }} \\
         "-Dflyway.ignoreMigrationPatterns=*:pending"`, { sm: true, hl: [7, 8] })}
${box('Why step 2 is the real proof', 'Building a fresh DB from V1 and booting with ' + c('ddl-auto=validate') + ' proves SQL migrations and JPA entities actually agree — something ' + c('validate') + ' alone cannot prove on a hand-edited DB.', 'xanh')}`,
  },

  /* 7. Locks: a fast ALTER still stops the site */
  {
    t: 'Locks: a 1 ms ALTER can still stop the site',
    body: `
${lockQueueSvg()}
${term(`[  3.5 s] pg_stat_activity:
    1062 | Timeout | PgSleep  | begin; select count(*) from labs; select pg_sleep(15);
    1070 | Lock    | relation | alter table labs add column note text;
    1077 | Lock    | relation | select count(*) from labs;
[ 15.1 s] A: long report done, COMMIT  →  B: ALTER TABLE OK  →  C: SELECT count(*) done`, { sm: true, hl: [3, 4], title: 'PostgreSQL 16.15 · khoa.sh' })}
${box('Connection pool exhaustion = outage', 'Most ' + c('ALTER TABLE') + ' forms need <b>ACCESS EXCLUSIVE</b>. With a 10-connection pool, every request touching ' + c('labs') + ' freezes behind B until A finishes.', 'do2')}`,
  },

  /* 8. The 1-line fix: lock_timeout */
  {
    t: "The one-line fix: SET lock_timeout = '2s'",
    body: `
${sql(`SET lock_timeout = '2s';
ALTER TABLE labs ADD COLUMN note text;`, { sm: true, hl: [1] })}
${term(`[  3.1 s] B: ALTER TABLE — ERROR:  canceling statement due to lock timeout
[  3.1 s] C: SELECT count(*) done
[  3.5 s] pg_stat_activity:
    1100 | Timeout | PgSleep | begin; select count(*) from labs; select pg_sleep(15);
[ 15.1 s] A: long report done, COMMIT`, { sm: true, hl: [1, 2], title: 'PostgreSQL 16.15 · khoa.sh with lock_timeout' })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Without lock_timeout</b></p><p style="font-size:19px;margin:6px 0 0">B waits 14 s behind A → plain reads freeze 13 s → pool fills → <b>production outage</b>.</p>`,
  `<p style="font-size:20px;margin:0"><b>With lock_timeout = '2s'</b></p><p style="font-size:19px;margin:6px 0 0">B cancels at 3.1 s (clean rollback on PG) → C runs at once → <b>site stays up</b>; retry deploy later.</p>`,
)}
${box('Better failure mode', 'A failed migration that retries cleanly is <b>far better</b> than a frozen site.', 'xanh')}`,
  },

  /* 9. CREATE INDEX CONCURRENTLY and the unexpected 3-minute hang */
  {
    t: 'CREATE INDEX CONCURRENTLY: an unexpected hang',
    body: `
${two(
  cot(
    sql(`-- V6: new index, no write lock
create index concurrently
  idx_bookings_status on bookings (status);`, { sm: true }),
    box('Must be alone in its file', 'Mixing with a transactional statement fails immediately: <i>"Detected both transactional and non-transactional statements..."</i>', 'do2'),
  ),
  term(`pid | state               | wait_event | tx
----+---------------------+------------+--------------
798 | idle in transaction | ClientRead | 00:03:02.739
799 | active              | virtualxid | 00:03:02.713
-- 798: SELECT COUNT(*) FROM pg_namespace WHERE nspname=$1
-- 799: create index concurrently idx_bookings_status ...`, { sm: true, hl: [3, 4], title: 'pg_stat_activity · hung 3 minutes' }),
  'r46',
)}
${hangSvg()}`,
  },

  /* 10. Fixing the hang: transactional-lock=false */
  {
    t: 'Fix the hang: transactional-lock=false',
    body: `
${yml(`spring:
  flyway:
    postgresql.transactional-lock: false   # session-level lock instead of open tx`, { sm: true, hl: [3] })}
${term(`INFO  DbMigrate : Migrating schema "public" to version "6 - idx status" [non-transactional]
INFO  DbMigrate : Successfully applied 1 migration to schema "public", now at version v6 (00:00.018s)
  [6, V6__idx_status.sql, true]`, { sm: true, hl: [2], title: 'Spring Boot · Flyway + PostgreSQL 16.15' })}
${two(
  box('Why this fixes it', 'Flyway switches from a <b>transaction-level</b> lock to a <b>session-level</b> lock, so PID 798 is no longer <i>idle in transaction</i> and PID 799 completes in 18 ms.', 'xanh'),
  box('Warning after killing a hung run', 'When we killed the 3-minute run, the index was <b>already created</b> with <b>no V6 history row</b>. Next start fails with <i>"relation already exists"</i> (or leaves an <b>INVALID</b> index).', 'do2'),
)}
${box('Safe habit', 'After any killed migration, always inspect the <b>actual schema</b> (and check for ' + c('INVALID') + ' indexes), never only ' + c('flyway_schema_history') + '.', 'lam')}`,
  },

  /* 11. Non-transactional migration failing halfway */
  {
    t: 'Non-transactional migration failing halfway',
    body: `
${two(
  sql(`-- V6__audit.sql
create table audit_log (
  id bigint generated always as identity primary key,
  at timestamp not null default now(), msg text not null);
create index idx_bookings_code on bookings (student_cod);`, { sm: true, hl: [5] }),
  cot(
    sql(`# V6__audit.sql.conf
executeInTransaction=false`, { sm: true, lang: 'properties' }),
    box('Rule', 'Use non-tx only when required; <b>1 statement per file</b> or use <span style="white-space:nowrap">' + c('IF NOT EXISTS') + '</span>.', 'do2'),
  ),
  'r64',
)}
${halfFailSvg()}
${term(`ERROR DbMigrate : Migration of schema "public" to version "6 - audit" [non-transactional] failed!
Message    : ERROR: column "student_cod" does not exist   (Line: 2)
$ # fix typo in V6 and restart → ERROR: relation "audit_log" already exists
$ psql -c "drop table audit_log"   # undo partial work by hand, then restart
INFO  DbMigrate : Successfully applied 1 migration to schema "public", now at version v6 (00:00.035s)`, { sm: true, hl: [2, 3, 5], title: 'Manual cleanup & rerun' })}`,
  },

  /* 12. Rolling deploy trap: one-step rename */
  {
    t: 'Rolling deploy trap: one-step column rename',
    body: `
<p style="font-size:22px;margin:0">During a <b>rolling deploy</b>, v1 (reads ${c('capacity')}) and v2 (reads ${c('seats')}) run together for minutes. Never rename in one step:</p>
${sql(`-- V4 one-step rename (WRONG while v1 is still serving traffic)
alter table labs rename column capacity to seats;`, { sm: true, hl: [2] })}
${term(`# v1 running on :41900, reads capacity
$ curl -s localhost:41900/labs
[{"capacity":30,"code":"IOT-01"},{"capacity":24,"code":"NET-02"},{"capacity":16,"code":"AI-03"}]
# V4 rename runs in 6 ms
INFO  DbMigrate : Successfully applied 1 migration to schema "public", now at version v4 (00:00.006s)
$ curl -s localhost:41900/labs
{"timestamp":"2026-11-20T01:40:03.860Z","status":500,"error":"Internal Server Error","path":"/labs"}
ERROR: column l1_0.capacity does not exist`, { sm: true, hl: [7, 8], title: 'Live v1 instance · localhost:41900' })}
${box('Instant outage on live instances', 'A 6 ms migration broke <b>every request</b> on v1 from that second on — until every v1 instance was stopped.', 'do2')}`,
  },

  /* 13. Expand / Contract overview */
  {
    t: 'Zero-downtime rename: Expand / Contract',
    body: `
${expandContractSvg()}
${steps([
  '<b>Expand (V4)</b>: add ' + c('seats') + ', backfill from ' + c('capacity') + ', sync both with a trigger — deployed <i>before or with</i> v2.',
  '<b>Migrate code</b>: roll out v2 beside v1; writes from either version stay visible to the other.',
  '<b>Contract (V5)</b>: a <i>separate later deploy</i> once 0 v1 remain — drop trigger, drop ' + c('capacity') + ', set <span style="white-space:nowrap">' + c('NOT NULL') + '</span>.',
])}`,
  },

  /* 14. Expand & Contract SQL */
  {
    t: 'Expand (V4) and Contract (V5): the SQL',
    body: `
${two(
  cot(
    `<div class="tcap" style="font-size:18px">V4 — EXPAND (add column, backfill, sync trigger)</div>`,
    sql(`alter table labs add column seats int;
update labs set seats = capacity;
create function labs_sync_seats() returns trigger
  language plpgsql as $$ begin
  if tg_op = 'INSERT' then
    new.seats    := coalesce(new.seats, new.capacity);
    new.capacity := coalesce(new.capacity, new.seats);
  elsif new.seats is distinct from old.seats then
    new.capacity := new.seats;
  elsif new.capacity is distinct from old.capacity then
    new.seats := new.capacity;
  end if; return new; end $$;
create trigger trg_labs_sync_seats before insert or update
  on labs for each row execute function labs_sync_seats();`, { sm: true, hl: [1, 2, 13] }),
  ),
  cot(
    `<div class="tcap" style="font-size:18px">V5 — CONTRACT (after 0 v1 left)</div>`,
    sql(`drop trigger trg_labs_sync_seats on labs;
drop function labs_sync_seats();
alter table labs
  alter column seats set not null;
alter table labs drop column capacity;`, { sm: true, hl: [4, 5] }),
    box('Why sync both ways?', 'While v1 and v2 overlap, v1 inserts ' + c('capacity') + ' and v2 inserts ' + c('seats') + '. The trigger keeps every row identical for both.', 'lam'),
  ),
  'r64',
)}
${box('Separate deploys', 'Never bundle V4 and V5 in the same release — V5 runs only after monitoring confirms <b>no v1 instance is still running</b>.', 'xanh')}`,
  },

  /* 15. Expand / Contract live proof & the dropped CHECK trap */
  {
    t: 'Live proof — and the constraint that vanished',
    body: `
${term(`# V4 expand applied (00:00.028s) → v2 starts on :41901 beside v1 on :41900 (Started App in 3.818s)
$ curl -s -X POST localhost:41900/labs?code=SEC-04&cap=40    # v1 writes capacity=40
{"id":4,"capacity":40,"code":"SEC-04"}
$ curl -s localhost:41901/labs                               # v2 reads seats=40!
[{"seats":30,"code":"IOT-01"}, …, {"seats":40,"code":"SEC-04"}]
$ curl -s -X POST localhost:41901/labs?code=CLD-05&cap=12    # v2 writes seats=12
$ curl -s localhost:41900/labs                               # v1 reads capacity=12!
[{"code":"IOT-01","capacity":30}, …, {"code":"CLD-05","capacity":12}]
# Stop all v1 → V5 contract applied (00:00.015s) → v2 serves all 5 labs`, { sm: true, hl: [4, 7, 9], title: 'v1 (:41900) & v2 (:41901) side by side' })}
${two(
  term(`              Table "public.labs"
 Column | Type         | Nullable | Default
--------+--------------+----------+-----------------------
 id     | bigint       | not null | generated by default…
 code   | varchar(20)  | not null |
 name   | varchar(100) | not null |
 seats  | integer      | not null |`, { sm: true, title: '\\d labs after V5' }),
  box('Hidden trap in Contract', 'Look at ' + c('\\d labs') + ': <span style="white-space:nowrap">' + c('CHECK (capacity > 0)') + '</span> from V1 is <b>gone</b>! Dropping a column drops its constraints. Add <span style="white-space:nowrap">' + c('CHECK (seats > 0)') + '</span> in Expand and audit constraints in Contract.', 'do2'),
  'r64',
)}`,
  },

  /* 16. Hacker corner: Knight Capital 2012 */
  {
    t: 'Real incident: Knight Capital (1 August 2012)',
    body: `
${knightSvg()}
${icards([
  [icoShield, 'Never reuse meanings', 'Never assign a new meaning to an existing column, flag, or status — always add a new one.'],
  [icoLayers, 'Compatible schema', 'Every schema change must remain compatible with the <b>previous</b> running app version.'],
  [icoClock, 'Separate contract step', 'Deploy contract migrations later, only after confirming zero old instances remain.'],
  [icoCheck, 'Verify the deploy', 'Automate version checks across every server (Knight had none across its 8 servers).'],
], 2, { fs: 18 })}`,
  },

  /* 17. Compared with Node.js (Prisma) & production habits */
  {
    t: 'Compared with Node.js (Prisma) & daily habits',
    body: `
${bang(['Aspect', 'Flyway (Spring Boot)', 'Prisma (Node.js)'], [
  ['CI deploy command', c('flyway:migrate') + ' / ' + c('flyway:validate'), c('prisma migrate deploy')],
  ['Column rename SQL', 'You write Expand / Contract SQL', 'Generates <b>drop-and-add</b> — must hand-edit!'],
  ['Failed migration', 'History row + ' + c('flyway repair'), c('_prisma_migrations') + ' blocks deploys (' + c('P3009') + ') → ' + c('resolve')],
  ['Safe recovery', 'Inspect actual schema first', 'Same — never run ' + c('resolve') + ' blindly'],
], { co: 19, crit: true })}
${icards([
  [icoCheck, 'PR gate question', '"Can <i>current</i> prod code run on this new schema?" No → split into expand + contract.'],
  [icoClock, 'Long tx = team issue', 'A forgotten ' + c('BEGIN') + ' or slow report blocks deploys. ' + c('lock_timeout') + ' + retry prevents outages.'],
  [icoDb, 'Rehearse on real size', 'Test on a prod-volume copy: two ' + c('ADD COLUMN') + ' forms can differ by ~1,000×.'],
], 3, { fs: 18 })}
${box('Same database physics in every stack', 'Whether you use Flyway or Prisma, always <b>inspect the actual schema</b> before running ' + c('flyway repair') + ' or ' + c('prisma migrate resolve') + ' — and never ship a breaking rename in one deploy.', 'lam')}`,
  },

  /* 18. Practice + real measurement: default now() vs clock_timestamp() */
  {
    t: 'Practice (20 min): now() vs clock_timestamp()',
    body: `
${term(`-- 2,000,000 rows (115 MB), PostgreSQL 16.15 — run 1 / run 2  (\\timing)
add column created_at timestamptz not null default now()             =>    1.667 ms /    1.840 ms
add column audited_at timestamptz not null default clock_timestamp() => 1242.849 ms / 1513.772 ms`, { sm: true, hl: [2, 3], title: 'Lab measurement · 2M-row table' })}
${rewriteBarsSvg()}
${two(
  box('🧪 Try it & explain', 'Create a <b>2,000,000-row</b> table (' + c('generate_series') + '), run both ' + c('ADD COLUMN') + ' commands twice with ' + c('\\timing') + '. ' + c('now()') + ' is non-volatile (evaluated once → catalog only since PG 11). ' + c('clock_timestamp()') + ' is volatile → rewrites all 115 MB under <b>ACCESS EXCLUSIVE</b>.', 'lam'),
  box('Which is safe in peak hours?', 'Only ' + c('default now()') + ' is safe during opening hours. For a volatile value: 1) add <b>nullable</b> column, 2) backfill in <b>batches</b>, 3) add ' + c('NOT NULL') + ' afterward.<br><b>Done when:</b> two timings measured twice differ by ~800× and your explanation covers table rewrite + lock.', 'xanh'),
)}`,
  },

  /* 19. Interview questions */
  {
    t: 'What the interviewer will ask',
    body: `
${icards([
  [icoSplit, '1. Zero-downtime rename?', '<b>Expand</b> (new column, backfill, sync trigger or dual writes) → roll out v2 → <b>Contract</b> later. Never rename in one step while v1 runs.'],
  [icoLock, '2. Why does a 1 ms ALTER break prod?', 'Needs <b>ACCESS EXCLUSIVE</b>; while waiting behind a long tx, every later query queues behind it. Fix: <span style="white-space:nowrap">' + c('SET lock_timeout') + '</span>.'],
  [icoDb, '3. Index on a big prod table?', c('CREATE INDEX CONCURRENTLY') + ', alone in a non-tx file + ' + c('transactional-lock=false') + ' on Flyway/PG; check for ' + c('INVALID') + ' index on failure.'],
  [icoCheck, '4. What does CI check?', 'Migrate fresh DB from V1 + boot with <span style="white-space:nowrap">' + c('ddl-auto=validate') + '</span> + tests + ' + c('flyway:validate') + ' on prod ignoring ' + c('*:pending') + '.'],
], 2, { fs: 19 })}
${box('One mental model behind all four', 'Every production migration has two live audiences: <b>running transactions</b> (locks) and <b>running old code</b> (schema compatibility).', 'lam')}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why does pre-deploy ${c('flyway:validate')} against production need ${c('ignoreMigrationPatterns=*:pending')}?</li>
  <li>Why did ${c('CREATE INDEX CONCURRENTLY')} hang for 3 minutes under Flyway — and what setting fixes it?</li>
  <li>After V5 dropped ${c('capacity')}, what silently disappeared from ${c('labs')} in ${c('\\d labs')}?</li>
</ol>
${box('Answers', '1) Production has not run the PR\'s new files yet, so Pending is expected — validate still catches edited or missing migrations. 2) Flyway\'s default lock stays open as an <i>idle in transaction</i> session; concurrent index waits for all older transactions. Fix: ' + c('spring.flyway.postgresql.transactional-lock=false') + '. 3) ' + c('CHECK (capacity > 0)') + ' vanished — dropping a column drops its constraints, so add ' + c('CHECK (seats > 0)') + ' in Expand.', 'xanh')}`,
  },

  /* 21. Summary & key terms */
  {
    t: 'Summary & key terms',
    body: `
${bang(['Term', 'What to remember in production'], [
  ['ACCESS EXCLUSIVE & lock queue', 'Strongest lock; waiting ALTER blocks later reads → add ' + c("lock_timeout = '2s'")],
  [c('CREATE INDEX CONCURRENTLY'), 'No write lock, outside tx; set ' + c('transactional-lock=false') + '; watch for ' + c('INVALID')],
  [c('executeInTransaction=false'), 'Each statement commits alone — partial failure leaves no history row; clean by hand'],
  ['Rolling deploy & Expand/Contract', 'Old & new apps overlap → add + sync (V4), roll out v2, drop old + check constraints (V5)'],
  ['CI migration gate', 'Fresh Postgres from V1 + ' + c('ddl-auto=validate') + ' + prod ' + c('flyway:validate') + ' ignoring ' + c('*:pending')],
  ['Volatile defaults', c('default now()') + ' ≈ 2 ms (catalog only); ' + c('clock_timestamp()') + ' ≈ 1.2–1.5 s rewrite on 2M rows'],
], { co: 18, crit: true })}
${two(
  box('Golden question before merge', 'Can the <b>current</b> production code run against this new schema, and will any lock block live traffic?', 'xanh'),
  box('Chapter 8 complete!', 'You can now version, validate in CI, and evolve PostgreSQL schemas safely with Flyway — with zero downtime.', 'lam'),
)}`,
  },
]);
