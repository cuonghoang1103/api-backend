/**
 * rds-07-4 — Redis · Chapter 7 · Lesson 7.4 "Redis Functions: scripts that live on the server" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Redis 7.0+ Functions — library structure, FCALL/FCALL_RO, flags, operations, ownership, pitfalls).
 * Mọi mã nguồn và output lấy trực tiếp từ bài web nguồn.
 */
import {
  lamDeck, redisCli, lua, js, term, runRedis,
  bang, two, cot, box, steps, icards, iconSvg, layers, vsd, c,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-07-4',
  code: 'RDS 7.4',
  title: 'Redis Functions: scripts that live on the server',
  sub: 'Named Lua libraries · persistence · FCALL · flags · operations',
};

/* SVG 1 — Everyday analogy: sticky note on the counter vs. printed house binder. */
const analogySvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="mAnR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mAnG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="8" width="516" height="279" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="266" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Sticky note on the counter (= EVAL)</text>
  <rect x="34" y="64" width="202" height="114" rx="10" fill="#fff9c4" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="135" y="102" text-anchor="middle" font-size="19" font-weight="700" fill="#7a3d12">Script in RAM</text>
  <text x="135" y="130" text-anchor="middle" font-size="17" fill="#555">ephemeral cache</text>
  <text x="135" y="156" text-anchor="middle" font-size="16" fill="#777">identified by SHA1</text>
  <line x1="240" y1="121" x2="300" y2="121" stroke="#c0392b" stroke-width="3" marker-end="url(#mAnR)"/>
  <rect x="308" y="68" width="192" height="106" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="404" y="98" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Restart</text>
  <text x="404" y="124" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Failover</text>
  <text x="404" y="152" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">SCRIPT FLUSH</text>
  <text x="266" y="220" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Cache emptied → NOSCRIPT error</text>
  <text x="266" y="252" text-anchor="middle" font-size="17" fill="#555">Every client must keep &amp; re-send the body</text>

  <circle cx="555" cy="148" r="22" fill="#e08a1e"/>
  <text x="555" y="154" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">vs</text>

  <rect x="586" y="8" width="516" height="279" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="844" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Printed house binder (= Function)</text>
  <rect x="612" y="64" width="206" height="114" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="715" y="98" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">inventory</text>
  <text x="715" y="128" text-anchor="middle" font-size="17" fill="#444">Stored in RDB</text>
  <text x="715" y="154" text-anchor="middle" font-size="17" fill="#444">Replicated to peers</text>
  <line x1="822" y1="121" x2="882" y2="121" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mAnG)"/>
  <rect x="890" y="68" width="188" height="106" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="984" y="106" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Call by name</text>
  <text x="984" y="140" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">FCALL reserve</text>
  <text x="844" y="220" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Survives restart, failover &amp; restore</text>
  <text x="844" y="252" text-anchor="middle" font-size="17" fill="#555">Named, versioned library inside the dataset</text>
</svg>`;

/* SVG 2 — EVALSHA ephemeral lifecycle vs. Functions persistent lifecycle. */
const lifecycleSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="mLcO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mLcG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <text x="10" y="26" font-size="19" font-weight="800" fill="#a52a1d">EVAL / EVALSHA — ephemeral script cache (RAM only)</text>
  <rect x="10" y="42" width="210" height="90" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="115" y="78" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. EVALSHA</text>
  <text x="115" y="108" text-anchor="middle" font-size="16" fill="#555">sends 40-char SHA</text>
  <line x1="222" y1="87" x2="262" y2="87" stroke="#b85a2b" stroke-width="3" marker-end="url(#mLcO)"/>

  <rect x="270" y="42" width="225" height="90" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="382" y="78" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2. Failover / Restart</text>
  <text x="382" y="108" text-anchor="middle" font-size="16" fill="#555">script cache wiped</text>
  <line x1="497" y1="87" x2="537" y2="87" stroke="#b85a2b" stroke-width="3" marker-end="url(#mLcO)"/>

  <rect x="545" y="42" width="215" height="90" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="652" y="78" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3. NOSCRIPT</text>
  <text x="652" y="108" text-anchor="middle" font-size="16" fill="#555">server forgot script</text>
  <line x1="762" y1="87" x2="802" y2="87" stroke="#b85a2b" stroke-width="3" marker-end="url(#mLcO)"/>

  <rect x="810" y="42" width="290" height="90" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="955" y="78" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">4. Fallback &amp; resend</text>
  <text x="955" y="108" text-anchor="middle" font-size="16" fill="#555">every client must recover</text>

  <line x1="10" y1="158" x2="1100" y2="158" stroke="#d8d8d8" stroke-width="2" stroke-dasharray="7 6"/>

  <text x="10" y="188" font-size="19" font-weight="800" fill="#1f6b40">Redis Functions (7.0+) — named libraries inside the dataset</text>
  <rect x="10" y="204" width="250" height="90" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="135" y="240" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1. FUNCTION LOAD</text>
  <text x="135" y="270" text-anchor="middle" font-size="16" fill="#555">deployed once to server</text>
  <line x1="262" y1="249" x2="310" y2="249" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mLcG)"/>

  <rect x="318" y="204" width="295" height="90" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="465" y="240" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">2. Persisted &amp; Replicated</text>
  <text x="465" y="270" text-anchor="middle" font-size="16" fill="#555">in RDB + travels to replicas</text>
  <line x1="615" y1="249" x2="663" y2="249" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mLcG)"/>

  <rect x="671" y="204" width="429" height="90" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="885" y="240" text-anchor="middle" font-size="19" font-weight="800" fill="#245077" font-family="Menlo,monospace">3. FCALL reserve ...</text>
  <text x="885" y="270" text-anchor="middle" font-size="16" fill="#555">works after failover — no SHA, no NOSCRIPT</text>
</svg>`;

/* SVG 4 — Persistence, replication, and FCALL_RO routing contract. */
const routingSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs>
    <marker id="mRtO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mRtG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mRtB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>

  <rect x="10" y="34" width="225" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="122" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#9a4a12">Deploy pipeline</text>
  <text x="122" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#555" font-family="Menlo,monospace">FUNCTION LOAD</text>

  <line x1="238" y1="82" x2="306" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#mRtO)"/>

  <rect x="314" y="10" width="336" height="144" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="482" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Primary (Redis 7.0+)</text>
  <rect x="334" y="56" width="296" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="482" y="82" text-anchor="middle" font-size="17" fill="#333">Dataset + <tspan font-family="Menlo,monospace" font-weight="700">inventory</tspan> library</text>
  <rect x="334" y="104" width="296" height="38" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="482" y="129" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">Saved in RDB → survives restart</text>

  <line x1="653" y1="82" x2="752" y2="82" stroke="#336791" stroke-width="3" marker-end="url(#mRtB)"/>
  <text x="702" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">replicates</text>

  <rect x="760" y="10" width="340" height="144" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="930" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Read Replica</text>
  <rect x="780" y="56" width="300" height="40" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="930" y="82" text-anchor="middle" font-size="17" fill="#333">Gets <tspan font-family="Menlo,monospace" font-weight="700">inventory</tspan> automatically</text>
  <rect x="780" y="104" width="300" height="38" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="930" y="129" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Runs no-writes &amp; safe on OOM</text>

  <rect x="10" y="218" width="276" height="110" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="148" y="250" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">✗ FCALL_RO reserve</text>
  <text x="148" y="280" text-anchor="middle" font-size="16" fill="#555">no 'no-writes' flag</text>
  <text x="148" y="308" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">→ ERR refused by Redis</text>

  <line x1="482" y1="216" x2="482" y2="162" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mRtG)"/>
  <text x="496" y="194" font-size="16" font-weight="700" fill="#1f6b40">writes allowed</text>
  <rect x="314" y="218" width="336" height="110" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="482" y="250" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">✓ FCALL reserve</text>
  <text x="482" y="280" text-anchor="middle" font-size="16" fill="#555">DECRBY + HINCRBY atomically</text>
  <text x="482" y="308" text-anchor="middle" font-size="16" fill="#555">runs on primary only</text>

  <line x1="930" y1="216" x2="930" y2="162" stroke="#336791" stroke-width="3" marker-end="url(#mRtB)"/>
  <text x="944" y="194" font-size="16" font-weight="700" fill="#245077">no-writes</text>
  <rect x="760" y="218" width="340" height="110" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="930" y="250" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">✓ FCALL_RO peek</text>
  <text x="930" y="280" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">flags = {'no-writes'}</text>
  <text x="930" y="308" text-anchor="middle" font-size="16" fill="#555">runs on read replica &amp; during OOM</text>
</svg>`;

/* SVG 5 — Decision tree: EVAL vs Redis Functions (ownership, not size). */
const ownershipSvg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <defs>
    <marker id="mOw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="38" width="268" height="118" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="142" y="76" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Who owns the logic?</text>
  <text x="142" y="106" text-anchor="middle" font-size="17" fill="#555">Decide by ownership,</text>
  <text x="142" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">not script size</text>

  <path d="M278,78 L340,50" stroke="#b85a2b" stroke-width="3" marker-end="url(#mOw)"/>
  <path d="M278,116 L340,144" stroke="#b85a2b" stroke-width="3" marker-end="url(#mOw)"/>

  <rect x="348" y="8" width="754" height="82" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="366" y="27" width="136" height="44" rx="8" fill="#336791"/>
  <text x="434" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">EVAL</text>
  <text x="524" y="42" font-size="20" font-weight="800" fill="#245077">Belongs to one application</text>
  <text x="524" y="70" font-size="17" fill="#444">e.g. 5-line lock release — client handles SHA automatically</text>

  <rect x="348" y="104" width="754" height="82" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="366" y="123" width="136" height="44" rx="8" fill="#2f7d4f"/>
  <text x="434" y="152" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Functions</text>
  <text x="524" y="138" font-size="20" font-weight="800" fill="#1f6b40">Shared data-layer logic (2+ services)</text>
  <text x="524" y="166" font-size="17" fill="#444">e.g. inventory reserve — one version, survives failover</text>
</svg>`;

/* SVG 6 — Pitfall #2: Restoring an older RDB backup wipes newer functions. */
const oldRdbSvg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="mDb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="22" width="236" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Old RDB backup</text>
  <text x="126" y="90" text-anchor="middle" font-size="17" fill="#444">Snapshot taken</text>
  <text x="126" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">BEFORE inventory</text>
  <text x="126" y="140" text-anchor="middle" font-size="16" fill="#666">library existed</text>
  <line x1="246" y1="88" x2="288" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#mDb)"/>

  <rect x="296" y="22" width="236" height="132" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="414" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">2. Library deployed</text>
  <text x="414" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">FUNCTION LOAD</text>
  <text x="414" y="118" text-anchor="middle" font-size="17" fill="#444">inventory runs fine</text>
  <text x="414" y="140" text-anchor="middle" font-size="16" fill="#666">in live Redis</text>
  <line x1="534" y1="88" x2="576" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#mDb)"/>

  <rect x="584" y="22" width="236" height="132" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="702" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#9a4a12">3. Restore old RDB</text>
  <text x="702" y="90" text-anchor="middle" font-size="17" fill="#444">Instance boots up</text>
  <text x="702" y="116" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">WITHOUT inventory</text>
  <text x="702" y="140" text-anchor="middle" font-size="16" fill="#666">not in that snapshot</text>
  <line x1="822" y1="88" x2="864" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#mDb)"/>

  <rect x="872" y="22" width="230" height="132" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="987" y="56" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">4. First FCALL</text>
  <text x="987" y="90" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">FCALL reserve</text>
  <text x="987" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">FAILS at runtime!</text>
  <text x="987" y="140" text-anchor="middle" font-size="16" fill="#666">function missing</text>

  <text x="555" y="196" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Functions live inside the RDB — restoring an older snapshot silently drops newer libraries.</text>
</svg>`;

/* Thin-line 24x24 icons for icards on Slide 10. */
const icoPersist = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>', '#2f7d4f');
const icoTag     = iconSvg('<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>', '#336791');
const icoDeploy  = iconSvg('<path d="M12 2v14"/><path d="M5 9l7-7 7 7"/><rect x="3" y="18" width="18" height="4" rx="1"/>', '#e08a1e');
const icoShield  = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 7 — Atomicity', bai: '7.4' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Redis Functions:<br>scripts that live<br>on the server',
    sub: 'Named Lua libraries that persist in RDB, replicate,<br>and survive restarts &amp; failovers.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<p style="font-size:23px;margin:0;color:#555">In Lesson 7.3 you wrote atomic Lua with ${c('EVAL')}. Redis 7.0+ Functions turn those scripts into <b>named, durable libraries</b> inside the dataset.</p>
${steps([
  'Why <b>Lua scripts</b> are ephemeral — and how <b>Redis Functions (7.0+)</b> fix that',
  `How to write, register, load, and invoke a library with ${c('FCALL')} / ${c('FCALL_RO')}`,
  `Why flags like ${c('no-writes')} are a <b>routing contract</b>, not just docs`,
  `Production operations: ${c('LOAD REPLACE')}, ${c('DUMP')}/${c('RESTORE')}, ${c('STATS')}/${c('KILL')}`,
  `When to choose ${c('EVAL')} vs. <b>Functions</b> — plus two real production traps`,
])}
${two(
  box('Coming from Lesson 7.3?', `Every single-threaded Lua rule still applies — what changes here is the <b>lifecycle</b>.`, 'lam'),
  box('Real output only', `Every ${c('redis-cli')} command and output in this deck comes from a live Redis run.`, 'xanh'),
)}`,
  },

  /* 3 — Everyday analogy first */
  {
    t: 'Everyday example: sticky note vs. house binder',
    body: `
${analogySvg()}
<p style="font-size:22px;margin:0">An ${c('EVAL')} script is a <b>sticky note taped to the counter</b> — wipe the counter and it is gone. A <b>Redis Function</b> is printed in the <b>house recipe binder</b>, stored with the data and copied to every branch.</p>
${two(
  box('What disappears', `No SHA hashing, no client-side script cache, and no ${c('NOSCRIPT')} recovery path.`, 'xanh'),
  box('What arrives', `Named libraries managed as a unit — deployed deliberately like database code.`, 'lam'),
)}`,
  },

  /* 4 — Why EVAL has a structural weakness */
  {
    t: 'The structural weakness of EVAL scripts',
    body: `
${lifecycleSvg()}
${two(
  box('Why the script cache empties', `The Lua script cache lives <b>only in memory</b>. A restart, primary failover, or ${c('SCRIPT FLUSH')} wipes it clean, forcing every client to resend the body.`, 'do2'),
  box('Redis 7.0: Functions in the dataset', `Functions are <b>named, versioned libraries</b> stored as part of the dataset itself. They survive restarts, failovers, and restores without client fallback code.`, 'xanh'),
)}`,
  },

  /* 5 — Anatomy part 1: shebang & reserve callback */
  {
    t: 'A library, not a script: header & callback',
    body: `
${lua(`#!lua name=inventory

local function reserve(keys, args)
  local stock = tonumber(redis.call('GET', keys[1]) or 0)
  local want  = tonumber(args[1])
  if stock < want then
    return {err = 'INSUFFICIENT_STOCK'}
  end
  redis.call('DECRBY', keys[1], want)
  redis.call('HINCRBY', keys[2], args[2], want)
  return stock - want
end`, { sm: true, hl: [1, 3, 7] })}
${two(
  box('Line 1: the shebang', `${c('#!lua name=inventory')} is mandatory on line one. The library name — not individual functions — is the unit you load, replace, and delete.`, 'lam'),
  box('Atomic check-and-reserve', `Reads stock first. If short, returns <span style="white-space:nowrap">${c("{err = 'INSUFFICIENT_STOCK'}")}</span>; otherwise runs ${c('DECRBY')} + ${c('HINCRBY')} in one atomic step.`, 'xanh'),
)}`,
  },

  /* 6 — Anatomy part 2: peek & register_function */
  {
    t: 'Exposing functions, private helpers & flags',
    body: `
${lua(`local function peek(keys, args)
  return redis.call('GET', keys[1])
end

redis.register_function('reserve', reserve)
redis.register_function{
  function_name = 'peek',
  callback      = peek,
  flags         = {'no-writes'},
  description   = 'Read stock without modifying it'
}`, { sm: true, hl: [5, 6, 9] })}
${two(
  box('Unregistered = private helper', `A Lua function defined in the file but <b>not</b> passed to ${c('register_function')} stays invisible outside — ideal for shared helper routines.`, 'lam'),
  box('Plain form vs. table form', `Plain form registers by name only. Table form attaches ${c('flags')} (like ${c('no-writes')}) and a ${c('description')} visible in ${c('FUNCTION LIST')}.`, 'xanh'),
)}`,
  },

  /* 7 — Four rules of library structure (layers SVG) */
  {
    t: 'Four building blocks of a Function library',
    body: `
${layers([
  { t: '1. Shebang',      s: '#!lua name=inventory',    mau: '#b85a2b', ben: 'Mandatory line 1; unit of load/delete' },
  { t: '2. Callbacks',    s: 'function(keys, args)',    mau: '#336791', ben: 'Params replace KEYS / ARGV globals' },
  { t: '3. Registration', s: 'redis.register_function', mau: '#2f7d4f', ben: 'Exposes API; others stay private' },
  { t: '4. Invocation',   s: 'FCALL name numkeys …',    mau: '#e08a1e', ben: 'Same arg shape as EVAL; name beats SHA' },
], { bh: 76, gap: 24, fs: 21 })}
${box('Manage libraries, not single functions', `You never upload or delete one function in isolation — you load, replace, or delete the entire ${c('inventory')} library as a single unit.`, 'lam')}`,
  },

  /* 8 — Porting EVAL to a Function: the syntax gotcha */
  {
    t: 'Porting EVAL to a Function: the syntax gotcha',
    body: `
${vsd(
  `${lua(`-- Anonymous EVAL script
local stock = tonumber(
  redis.call('GET', KEYS[1]) or 0)
local want = tonumber(ARGV[1])
-- ... DECRBY / HINCRBY ...
return stock - want`, { sm: true, hl: [3, 4] })}
<p style="font-size:19px;margin:8px 0 0">Relies on magic globals ${c('KEYS')} and ${c('ARGV')}. No shebang, no registration call.</p>`,
  `${lua(`#!lua name=inventory
local function reserve(keys, args)
  local stock = tonumber(
    redis.call('GET', keys[1]) or 0)
  local want = tonumber(args[1])
end
redis.register_function('reserve', reserve)`, { sm: true, hl: [1, 2, 4, 5, 7] })}
<p style="font-size:19px;margin:8px 0 0">Lowercase parameters ${c('(keys, args)')} + shebang + ${c('register_function')}.</p>`,
  '✗ EVAL style (magic globals)',
  '✓ Function style (parameters)',
)}
${two(
  box('3 syntax changes when porting', `Add ${c('#!lua name=…')} on line 1, swap ${c('KEYS')}/${c('ARGV')} for ${c('(keys, args)')}, and call ${c('redis.register_function')}.`, 'xanh'),
  box('What stays identical', `<b>1-based indexing</b> (${c('keys[1]')}, ${c('args[1]')}), <b>string-only values</b>, single-threaded Lua, and the <b>Cluster rule</b> declaring every key.`, 'lam'),
)}`,
  },

  /* 9 — Live load & call run */
  {
    t: 'Loading and calling the library (live run)',
    body: `
${runRedis(`redis-cli -x FUNCTION LOAD REPLACE < /tmp/mylib.lua
redis-cli SET stock:4201 10 >/dev/null
redis-cli FCALL reserve 2 stock:4201 reserved:4201 3 order:88
redis-cli FCALL_RO peek 1 stock:4201
redis-cli HGETALL reserved:4201`, `inventory
(integer) 7
"7"
1) "order:88"
2) "3"`, { hl: [1, 3, 4], hlOut: [1, 2, 3] })}
${two(
  box('What -x and numkeys do', `${c('-x')} reads the last argument (the Lua file) from stdin. ${c('2')} tells Redis the next two tokens are keys (${c('stock:4201')}, ${c('reserved:4201')}); the rest are args.`, 'lam'),
  box('Result in one atomic step', `Stock dropped from <b>10 → 7</b>, ${c('FCALL_RO peek')} read ${c('"7"')}, and ${c('reserved:4201')} recorded ${c('order:88 → 3')}.`, 'xanh'),
)}`,
  },

  /* 10 — Why this is not just nicer syntax (icards) */
  {
    t: 'Why Functions are not just nicer syntax',
    body: `
${icards([
  [icoPersist, 'Persisted & replicated', `Stored in the <b>RDB file</b> and replicated to replicas. Restart, failover, or restore — functions stay intact, removing the ${c('NOSCRIPT')} fallback.`],
  [icoTag,     'Names instead of hashes', `Your app calls ${c('FCALL reserve …')}. No SHA computation, no cache drift — eliminates “worked until primary failed over” bugs.`],
  [icoDeploy,  'Deliberate deploy step', `Someone runs ${c('FUNCTION LOAD')} on change. Server-side logic gets a version and a deploy, not whichever app booted first.`],
  [icoShield,  'Flags let Redis reason', `${c('no-writes')} enables ${c('FCALL_RO')} — runnable on read replicas and during OOM. It is a scheduling contract, not a comment.`],
], 2, { fs: 20 })}
${box('Key takeaway', `Functions are Lua with a <b>production lifecycle</b>: durability, replication, explicit deployment, and enforceable execution flags.`, 'xanh')}`,
  },

  /* 11 — Persistence, replication & FCALL_RO architecture SVG */
  {
    t: 'Persistence, replication & the FCALL_RO contract',
    body: `
${routingSvg()}
${box('Flags are a contract, not documentation', `Declaring ${c("flags = {'no-writes'}")} lets Redis route ${c('FCALL_RO peek')} to a read replica and allow it under OOM. Calling ${c('FCALL_RO')} on a write function is refused immediately.`, 'lam')}`,
  },

  /* 12 — Inspecting libraries, stats & refusing writes */
  {
    t: 'Inspecting libraries, stats & flag enforcement',
    body: `
${two(
  cot(
    redisCli(`redis-cli FUNCTION LIST LIBRARYNAME inventory`, { sm: true }),
    term(`1) 1) "library_name"
   2) "inventory"
   3) "engine"
   4) "LUA"
   5) "functions"
   6) 1) 1) "name"
         2) "reserve"
         …
         6) (empty array)
      2) 1) "name"
         2) "peek"
         …
         6) 1) "no-writes"`, { sm: true, hl: [2, 9, 13] }),
  ),
  cot(
    redisCli(`redis-cli FUNCTION STATS`, { sm: true }),
    term(`1) "running_script"
2) (nil)
3) "engines"
4) 1) "LUA"
   2) 1) "libraries_count"
      2) (integer) 1
      3) "functions_count"
      4) (integer) 2`, { sm: true, hl: [6, 8] }),
    box('Metadata & runtime state', `${c('LIST')} shows descriptions and flags; ${c('STATS')} shows active scripts and counts.`, 'lam'),
  ),
)}
${runRedis(
  `redis-cli FCALL_RO reserve 1 stock:4201 1   # reserve writes → refused`,
  `(error) ERR Can not execute a script with write flag using *_ro command.`,
  { hlOut: [1] },
)}`,
  },

  /* 13 — Operating them: full command family */
  {
    t: 'Operating functions: update, dump, restore, flush',
    body: `
${runRedis(`redis-cli FUNCTION LOAD REPLACE "$(cat /tmp/mylib.lua)"    # update in place
redis-cli FUNCTION DUMP > /tmp/functions.bin                # back up all libraries
redis-cli FUNCTION DELETE inventory                         # remove one library
redis-cli -x FUNCTION RESTORE < /tmp/functions.bin          # put them back
redis-cli FUNCTION LIST | head -4
redis-cli FUNCTION FLUSH                                    # remove ALL — careful`, `inventory
OK
OK
1) 1) "library_name"
   2) "inventory"
   3) "engine"
   4) "LUA"
OK`, { hl: [1, 2, 4, 6], hlOut: [1, 5] })}
${two(
  box('Migration via DUMP / RESTORE', `Moving instances or seeding tests uses dump + restore. ${c('RESTORE')} policy: ${c('APPEND')} (default), ${c('FLUSH')}, or ${c('REPLACE')}.`, 'lam'),
  box('Watch out for FUNCTION FLUSH', `${c('FUNCTION FLUSH')} deletes <b>every</b> library on the server — use ${c('FUNCTION DELETE <name>')} for just one.`, 'do2'),
)}`,
  },

  /* 14 — Five operational rules for production (bang table) */
  {
    t: 'Five operational rules for production',
    body: `
<p style="font-size:21px;margin:0;color:#555">Functions are production code stored inside Redis — manage their rollout, backup policy, and runtime safety deliberately.</p>
${bang(['Operational rule', 'How Redis behaves & what your team should do'], [
  [`${c('LOAD')} vs ${c('LOAD REPLACE')}`, `Omitting ${c('REPLACE')} fails if the library exists. Use ${c('REPLACE')} in deploys; omit on first install to catch collisions.`],
  ['Atomic per library', `If any function fails to register, the whole load is rejected and the previous version stays intact.`],
  [`${c('DUMP')} / ${c('RESTORE')} policies`, `Choose ${c('APPEND')} (default), ${c('FLUSH')}, or ${c('REPLACE')} deliberately when migrating or seeding tests.`],
  ['Live in Git + CI/CD', `Production source code — review, test, and deploy via pipeline, never pasted into ${c('redis-cli')} on call.`],
  ['Still blocks everything', `Functions are <b>not</b> more concurrent than scripts. Keep short; monitor with ${c('FUNCTION STATS')} / ${c('KILL')}.`],
], { crit: true, co: 18 })}
${two(
  box('Deploy & migration discipline', `Commit library files to Git, run automated tests in CI, and pick ${c('APPEND')} / ${c('FLUSH')} / ${c('REPLACE')} explicitly on restore.`, 'lam'),
  box('Same concurrency warning as Lesson 7.3', `Never loop over a large collection inside a Function. ${c('FUNCTION STATS')} + ${c('FUNCTION KILL')} match ${c('SCRIPT KILL')}.`, 'do2'),
)}`,
  },

  /* 15 — EVAL vs Redis Functions comparison table */
  {
    t: 'EVAL scripts vs. Redis Functions',
    body: `
${bang(['Dimension', 'Lua scripts (EVAL / EVALSHA)', 'Redis Functions (7.0+)'], [
  ['Persistence', 'RAM script cache only (ephemeral)', 'Stored in RDB — part of dataset'],
  ['Failover & replicas', `Lost on restart/failover → needs ${c('NOSCRIPT')} fallback`, 'Replicated automatically; survives failover'],
  ['Invocation', `${c('EVAL')} body or ${c('EVALSHA')} 40-char hash`, `${c('FCALL')} / ${c('FCALL_RO')} by chosen name`],
  ['Callback inputs', `Magic globals ${c('KEYS')} and ${c('ARGV')}`, `Function parameters ${c('(keys, args)')}`],
  ['Deployment', 'App sends script dynamically at runtime', `Explicit ${c('FUNCTION LOAD')} deploy step`],
  ['Read-only routing', 'No declared flag contract', `${c('no-writes')} enables ${c('FCALL_RO')} on replicas & OOM`],
], { crit: true, co: 19 })}
${box('Same engine underneath', `Both run single-threaded Lua inside Redis — the difference is <b>durability, naming, flags, and ownership</b>.`, 'lam')}`,
  },

  /* 16 — Choosing by ownership, not size (JS code + SVG) */
  {
    t: 'Which to use: decide by ownership, not size',
    body: `
${js(`// EVAL — the client library handles SHA caching and NOSCRIPT for you
const RESERVE = \`local stock = tonumber(redis.call('GET', KEYS[1]) or 0) …\`;
await redis.eval(RESERVE, { keys: ['stock:4201'], arguments: ['3'] });

// FCALL — logic deployed separately; the app just calls it by name
await redis.fCall('reserve', { keys: ['stock:4201', 'reserved:4201'],
                               arguments: ['3', 'order:88'] });`, { sm: true, hl: [3, 6] })}
${ownershipSvg()}
${box('Ownership rule', `If <b>more than one codebase</b> depends on the logic behaving identically, it belongs in a Function with its own name, version, and deploy.`, 'xanh')}`,
  },

  /* 17 — Pitfall #1: version floor 7.0 & managed hosts */
  {
    t: 'Pitfall #1: assuming your Redis supports Functions',
    body: `
${redisCli(`redis-cli INFO server | grep redis_version
redis-cli COMMAND INFO fcall`, { sm: false })}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Design first, discover in production</b></p>
<ul style="font-size:19px;margin-top:8px">
<li>Functions arrived in <b>Redis 7.0</b> — managed hosts often lag a year+ behind upstream</li>
<li>Multi-tenant hosts that restrict ${c('EVAL')} also disable ${c('FUNCTION')}</li>
<li>Fails at runtime: <span class="do">${c("ERR unknown command 'FCALL'")}</span></li>
</ul>`,
  `<p style="font-size:20px;margin:0"><b>Pre-flight check every environment</b></p>
<ul style="font-size:19px;margin-top:8px">
<li>Run ${c('INFO server')} and ${c('COMMAND INFO fcall')} on dev, staging, <b>and</b> prod</li>
<li>Verify support <b>before</b> building your atomicity layer around Functions</li>
<li>Keep an explicit compatibility check in your startup or CI pipeline</li>
</ul>`,
  '✗ Assume Functions exist',
  '✓ Verify every environment first',
)}
${box('Why this hurts', `The failure happens at runtime right inside the critical path you built your atomicity on — not at compile time.`, 'do2')}`,
  },

  /* 18 — Pitfall #2: restoring an older RDB backup (SVG + vsd) */
  {
    t: 'Pitfall #2: restoring an older RDB backup',
    body: `
${oldRdbSvg()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Fall back to non-atomic commands</b></p>
<p style="font-size:19px;margin:8px 0 0">Catching a missing-function error and falling back to plain ${c('GET')} + ${c('DECRBY')} hides the outage while <b>silently corrupting inventory</b> under concurrent load.</p>`,
  `<p style="font-size:20px;margin:0"><b>Deploy + restore runbook + fail loudly</b></p>
<p style="font-size:19px;margin:8px 0 0">Make ${c('FUNCTION LOAD REPLACE')} a mandatory step in <b>both</b> your deploy pipeline and your restore runbook — and fail loudly with a clear error if missing.</p>`,
  '✗ Silent non-atomic fallback',
  '✓ Runbook step + fail loudly',
)}`,
  },

  /* 19 — Mini exercise + solution */
  {
    t: 'Exercise: port & ship a read-only Function',
    body: `
<p style="font-size:22px;margin:0">Port the one-line ${c('EVAL')} script ${c("return redis.call('GET', KEYS[1])")} into a library named ${c('inventory')}.</p>
${steps([
  `Add the shebang, change ${c('KEYS[1]')} to ${c('keys[1]')}, and register ${c('peek')} with the ${c('no-writes')} flag.`,
  `Load it with ${c('FUNCTION LOAD REPLACE')} and call it with ${c('FCALL_RO')}.`,
  `Name the two pre-flight commands to verify Functions exist on a target Redis host.`,
])}
${two(
  lua(`#!lua name=inventory
local function peek(keys, args)
  return redis.call('GET', keys[1])
end
redis.register_function{
  function_name = 'peek', callback = peek,
  flags = {'no-writes'}
}`, { sm: true, hl: [1, 3, 7] }),
  cot(
    redisCli(`redis-cli -x FUNCTION LOAD REPLACE < mylib.lua
redis-cli FCALL_RO peek 1 stock:4201
redis-cli INFO server | grep redis_version
redis-cli COMMAND INFO fcall`, { sm: true }),
    box('Fail loudly', `If ${c('COMMAND INFO fcall')} returns nil/empty, stop deployment — never fall back to non-atomic writes.`, 'xanh'),
  ),
)}`,
  },

  /* 20 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why do Redis Functions remove the ${c('NOSCRIPT')} fallback needed by ${c('EVALSHA')}?</li>
<li>Which <b>three syntax changes</b> apply when porting an ${c('EVAL')} script to a Function?</li>
<li>What decides ${c('EVAL')} vs. Functions — and what must you verify on every host first?</li>
</ol>
${box('Answers', `<div style="display:flex;flex-direction:column;gap:8px;margin-top:4px">
<div><b>1)</b> Functions persist in RDB and replicate, surviving restarts &amp; failovers without RAM cache loss.</div>
<div><b>2)</b> Line-1 shebang <span style="white-space:nowrap">${c('#!lua name=…')}</span>, parameters ${c('(keys, args)')} instead of ${c('KEYS')}/${c('ARGV')}, and ${c('register_function')}.</div>
<div><b>3)</b> <b>Ownership, not size</b> (one service → ${c('EVAL')}; shared logic → Functions) — after checking Redis ≥ <b>7.0</b> &amp; ${c('COMMAND INFO fcall')}.</div>
</div>`, 'xanh')}`,
  },

  /* 21 — Summary */
  {
    t: 'Summary & what comes next',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Lua with a lifecycle</b>: named libraries persisted in RDB &amp; replicated</li>
<li><b>No SHA or NOSCRIPT</b>: ${c('FCALL')} invokes functions directly by name</li>
<li><b>Library syntax</b>: ${c('#!lua name=…')}, ${c('(keys, args)')}, ${c('register_function')} + flags</li>
<li><b>Choose by ownership</b>: ${c('EVAL')} for one service, Functions for shared logic</li>
<li><b>Production checks</b>: verify <b>7.0+</b> &amp; run ${c('LOAD REPLACE')} on deploy + restore</li>
</ul>
${two(
  box('Practice on Code Lab', `Port an ${c('EVAL')} script, test ${c('FCALL_RO')}, and dump/restore at <b>cuongthai.com/code-lab</b>`, 'lam'),
  box('Connected lesson', `<b>Node.js 12.4</b> — Atomicity: rate limiting and locks done right.`, 'xanh'),
)}`,
  },
]);
