/**
 * rds-09-4 — Redis · Chapter 9 · Lesson 9.4 "AOF: the log of every write" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 9 · Lesson 9.4). Mọi lệnh và output đều lấy nguyên từ bài web nguồn.
 */
import {
  lamDeck, redisCli, term, runRedis, bang, two, cot, box, steps, icards, iconSvg, vsd, c,
} from './_rds-chung.mjs';

export const deck = {
  key: 'rds-09-4',
  code: 'RDS 9.4',
  title: 'AOF: the log of every write',
  sub: 'RESP command log · appendfsync · BGREWRITEAOF · startup replay',
};

/* SVG #0: Everyday metaphor — RDB periodic photograph vs AOF continuous ledger */
const photoVsLedgerSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="arAn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="10" y="10" width="530" height="244" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="275" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">RDB — periodic photograph</text>
  <line x1="44" y1="126" x2="504" y2="126" stroke="#336791" stroke-width="3"/>

  <rect x="74" y="88" width="60" height="44" rx="7" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <circle cx="104" cy="110" r="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="104" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">10:00</text>
  <text x="104" y="180" text-anchor="middle" font-size="16" fill="#555">photo #1</text>

  <rect x="234" y="88" width="60" height="44" rx="7" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <circle cx="264" cy="110" r="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="264" y="158" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">10:05</text>
  <text x="264" y="180" text-anchor="middle" font-size="16" fill="#555">photo #2</text>

  <rect x="302" y="110" width="144" height="32" rx="6" fill="#c0392b" fill-opacity=".15" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 3"/>
  <text x="374" y="96" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">writes lost!</text>

  <circle cx="472" cy="126" r="17" fill="#c0392b"/>
  <text x="472" y="133" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">✕</text>
  <text x="472" y="164" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">10:08</text>
  <text x="472" y="184" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">crash</text>

  <text x="275" y="228" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Fast to load — loses everything after 10:05</text>

  <rect x="570" y="10" width="530" height="244" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="835" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">AOF — continuous ledger</text>

  <rect x="598" y="64" width="336" height="128" rx="8" fill="#fff" stroke="#b85a2b" stroke-width="2"/>
  <text x="616" y="92" font-size="16" fill="#333" font-family="Menlo,monospace">10:05:01  SET user:1 alice</text>
  <text x="616" y="118" font-size="16" fill="#333" font-family="Menlo,monospace">10:06:14  INCR counter</text>
  <text x="616" y="144" font-size="16" fill="#333" font-family="Menlo,monospace">10:07:59  SET user:2 bob</text>
  <text x="616" y="172" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">10:08:00  fsync ✓</text>

  <line x1="938" y1="126" x2="994" y2="126" stroke="#b85a2b" stroke-width="3" marker-end="url(#arAn)"/>
  <text x="966" y="112" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">≤ 1 s</text>

  <circle cx="1028" cy="126" r="17" fill="#c0392b"/>
  <text x="1028" y="133" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">✕</text>
  <text x="1028" y="164" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">10:08:01</text>
  <text x="1028" y="184" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">crash</text>

  <text x="835" y="228" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Replay every line → exact state (≤ 1 s at risk)</text>
</svg>`;

/* SVG #1: Redis 7.0 multi-part appendonlydir/ layout */
const aofDirSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs><marker id="arDir" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="10" y="10" width="1090" height="186" rx="14" fill="#fafafa" stroke="#bfbfbf" stroke-width="2"/>
  <rect x="34" y="22" width="320" height="32" rx="7" fill="#336791"/>
  <text x="194" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">appendonlydir/  (Redis 7.0+)</text>

  <rect x="34" y="66" width="322" height="114" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="195" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#245077" font-family="Menlo,monospace">appendonly.aof.1.base.rdb</text>
  <text x="195" y="126" text-anchor="middle" font-size="17" fill="#555">1,264,902 bytes · seq 1 · type b</text>
  <text x="195" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Compact RDB snapshot baseline</text>

  <text x="375" y="131" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">+</text>

  <rect x="394" y="66" width="322" height="114" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">appendonly.aof.1.incr.aof</text>
  <text x="555" y="126" text-anchor="middle" font-size="17" fill="#555">198 bytes · seq 1 · type i</text>
  <text x="555" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">RESP write log since that base</text>

  <line x1="749" y1="123" x2="722" y2="123" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arDir)"/>

  <rect x="754" y="66" width="322" height="114" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="915" y="96" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">appendonly.aof.manifest</text>
  <text x="915" y="126" text-anchor="middle" font-size="17" fill="#555">88 bytes · sequence index</text>
  <text x="915" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Lists base + incr files in order</text>

  <rect x="10" y="206" width="1090" height="38" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="231" text-anchor="middle" font-size="17" fill="#404040">Before 7.0: one file with an RDB preamble glued on front — the split makes rewrites simpler &amp; safer.</text>
</svg>`;

/* SVG #2: Deterministic command rewrite (EXPIRE -> PEXPIREAT) */
const deterministicSvg = () => `<svg viewBox="0 0 1110 220" width="1110" height="220" font-family="Arial">
  <defs><marker id="arDet" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="10" y="14" width="308" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="164" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Client sends (relative)</text>
  <text x="164" y="86" text-anchor="middle" font-size="19" font-weight="700" fill="#262626" font-family="Menlo,monospace">EXPIRE user:1 60</text>
  <text x="164" y="120" text-anchor="middle" font-size="16" fill="#555">"expire 60s from right now"</text>

  <line x1="320" y1="80" x2="382" y2="80" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arDet)"/>
  <text x="351" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">convert</text>

  <rect x="388" y="14" width="346" height="132" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="561" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Written to AOF (absolute)</text>
  <text x="561" y="86" text-anchor="middle" font-size="16" font-weight="700" fill="#262626" font-family="Menlo,monospace">PEXPIREAT user:1 1755949281000</text>
  <text x="561" y="120" text-anchor="middle" font-size="16" fill="#555">concrete Unix timestamp (ms)</text>

  <line x1="736" y1="80" x2="798" y2="80" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arDet)"/>
  <text x="767" y="64" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">replay</text>

  <rect x="804" y="14" width="296" height="132" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="952" y="46" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. Replay a day later</text>
  <text x="952" y="86" text-anchor="middle" font-size="19" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">user:1 → expired</text>
  <text x="952" y="120" text-anchor="middle" font-size="16" fill="#555">exact same dataset rebuilt</text>

  <rect x="10" y="164" width="1090" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="192" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">If relative EXPIRE 60 were logged verbatim, replaying tomorrow would keep user:1 alive 60s longer.</text>
</svg>`;

/* SVG #3: Write path from client to disk & appendfsync modes */
const fsyncPathSvg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs>
    <marker id="arFsOr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arFsBl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arFsRd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>

  <rect x="10" y="14" width="200" height="90" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="110" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Client write</text>
  <text x="110" y="80" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">SET user:1 alice</text>

  <line x1="214" y1="59" x2="254" y2="59" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arFsOr)"/>

  <rect x="260" y="14" width="210" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="365" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Redis AOF buffer</text>
  <text x="365" y="80" text-anchor="middle" font-size="16" fill="#555">in process RAM</text>

  <line x1="474" y1="59" x2="574" y2="59" stroke="#336791" stroke-width="3.5" marker-end="url(#arFsBl)"/>
  <text x="524" y="44" text-anchor="middle" font-size="16" font-weight="700" fill="#336791" font-family="Menlo,monospace">write()</text>
  <text x="524" y="83" text-anchor="middle" font-size="16" fill="#555">every cmd</text>

  <rect x="580" y="14" width="200" height="90" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="680" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">OS page cache</text>
  <text x="680" y="80" text-anchor="middle" font-size="16" fill="#555">kernel memory</text>

  <line x1="784" y1="59" x2="890" y2="59" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arFsRd)"/>
  <text x="838" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">fsync()</text>

  <rect x="896" y="14" width="204" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="998" y="50" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Physical disk</text>
  <text x="998" y="80" text-anchor="middle" font-size="16" fill="#555">durable on media</text>

  <line x1="838" y1="68" x2="838" y2="128" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arFsRd)"/>

  <rect x="10" y="134" width="1090" height="48" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <rect x="22" y="142" width="136" height="32" rx="6" fill="#2f7d4f"/>
  <text x="90" y="164" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Menlo,monospace">everysec</text>
  <text x="176" y="164" font-size="18" fill="#262626">Background thread calls fsync() once per second — lose ≤ 1s, near-zero cost (default)</text>

  <rect x="10" y="194" width="1090" height="48" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <rect x="22" y="202" width="136" height="32" rx="6" fill="#c0392b"/>
  <text x="90" y="224" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Menlo,monospace">always</text>
  <text x="176" y="224" font-size="18" fill="#262626">Calls fsync() on every single write — per-command durability, ~16× slower in our test</text>

  <rect x="10" y="254" width="1090" height="48" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <rect x="22" y="262" width="136" height="32" rx="6" fill="#e08a1e"/>
  <text x="90" y="284" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Menlo,monospace">no</text>
  <text x="176" y="284" font-size="18" fill="#262626">Redis never calls fsync() — kernel flushes on its schedule (~30s), same speed as everysec</text>
</svg>`;

/* SVG #4: Proportional benchmark bar chart (exact values from lesson) */
const benchBarsSvg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <text x="10" y="24" font-size="19" font-weight="800" fill="#404040">Throughput to scale (100,000 SET commands via redis-benchmark -q)</text>

  <text x="148" y="70" text-anchor="end" font-size="20" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">no</text>
  <rect x="164" y="45" width="540" height="34" rx="6" fill="#e08a1e"/>
  <text x="718" y="69" font-size="18" fill="#404040">102,249 req/s · p50 = 0.255 ms</text>

  <text x="148" y="122" text-anchor="end" font-size="20" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">everysec</text>
  <rect x="164" y="97" width="521" height="34" rx="6" fill="#2f7d4f"/>
  <text x="699" y="121" font-size="18" font-weight="700" fill="#1f6b40">98,717 req/s · p50 = 0.263 ms (default)</text>

  <text x="148" y="174" text-anchor="end" font-size="20" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">always</text>
  <rect x="164" y="149" width="33" height="34" rx="6" fill="#c0392b"/>
  <text x="212" y="173" font-size="19" font-weight="800" fill="#c0392b">6,204 req/s · p50 = 4.119 ms  ← 16× slower!</text>
</svg>`;

/* SVG #5: Durability chain */
const durabilityChainSvg = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <defs><marker id="arCh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#777"/></marker></defs>

  <rect x="10" y="14" width="242" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="131" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. Redis (everysec)</text>
  <text x="131" y="76" text-anchor="middle" font-size="16" fill="#555">flushes &amp; fsyncs 1×/s</text>
  <text x="131" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ process crash</text>

  <line x1="254" y1="71" x2="290" y2="71" stroke="#777" stroke-width="3.5" marker-end="url(#arCh)"/>

  <rect x="294" y="14" width="242" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="415" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. OS Kernel</text>
  <text x="415" y="76" text-anchor="middle" font-size="16" fill="#555">honors fsync() call</text>
  <text x="415" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">✓ kernel panic</text>

  <line x1="538" y1="71" x2="574" y2="71" stroke="#777" stroke-width="3.5" marker-end="url(#arCh)"/>

  <rect x="578" y="14" width="242" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="699" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Disk / Cloud Vol</text>
  <text x="699" y="76" text-anchor="middle" font-size="16" fill="#555">can lie, stall, or detach</text>
  <text x="699" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">⚠ noisy neighbour</text>

  <line x1="822" y1="71" x2="858" y2="71" stroke="#777" stroke-width="3.5" marker-end="url(#arCh)"/>

  <rect x="862" y="14" width="238" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="981" y="46" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">4. Power &amp; Cache</text>
  <text x="981" y="76" text-anchor="middle" font-size="16" fill="#555">needs battery backup</text>
  <text x="981" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">✗ sudden power loss</text>

  <text x="555" y="166" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">Durability is a chain: Redis protects link 1, not a lying disk, a detached volume, or unbacked power loss.</text>
</svg>`;

/* SVG #6: Command log vs compacted state */
const rewriteConceptSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs><marker id="arRw" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="10" y="10" width="430" height="212" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="225" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Command log (records history)</text>
  <rect x="32" y="56" width="386" height="118" rx="8" fill="#1e1e1e"/>
  <text x="52" y="84" font-size="17" fill="#d4d4d4" font-family="Menlo,monospace">INCR views:1</text>
  <text x="52" y="108" font-size="17" fill="#d4d4d4" font-family="Menlo,monospace">INCR views:1</text>
  <text x="52" y="132" font-size="17" fill="#d4d4d4" font-family="Menlo,monospace">INCR views:1</text>
  <text x="52" y="160" font-size="17" fill="#f2cc60" font-family="Menlo,monospace">… 999,997 more lines</text>
  <text x="225" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">1,000,000 entries for one integer</text>

  <line x1="450" y1="116" x2="656" y2="116" stroke="#b85a2b" stroke-width="4" marker-end="url(#arRw)"/>
  <text x="553" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">BGREWRITEAOF</text>
  <text x="553" y="144" text-anchor="middle" font-size="16" fill="#555">compacts log to state</text>

  <rect x="670" y="10" width="430" height="212" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="885" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Rewritten base (records state)</text>
  <rect x="702" y="74" width="366" height="82" rx="8" fill="#1e1e1e"/>
  <text x="885" y="110" text-anchor="middle" font-size="21" font-weight="700" fill="#7ee787" font-family="Menlo,monospace">views:1 → 1000000</text>
  <text x="885" y="138" text-anchor="middle" font-size="16" fill="#a9b7c6">(stored in compact base.rdb)</text>
  <text x="885" y="204" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">1 compact value — fast to load</text>
</svg>`;

/* SVG #7: BGREWRITEAOF fork + aof_pending_rewrite guardrail */
const rewriteForkSvg = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs><marker id="arFk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="10" y="14" width="212" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="116" y="54" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Parent Redis</text>
  <text x="116" y="84" text-anchor="middle" font-size="16" fill="#555">serves live clients</text>

  <line x1="226" y1="63" x2="324" y2="63" stroke="#b85a2b" stroke-width="3" marker-end="url(#arFk)"/>
  <text x="276" y="49" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">new writes</text>

  <rect x="330" y="14" width="240" height="98" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="450" y="54" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">new incr.aof (2)</text>
  <text x="450" y="84" text-anchor="middle" font-size="16" fill="#555">appends live commands</text>

  <line x1="116" y1="114" x2="116" y2="176" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arFk)"/>
  <text x="132" y="152" font-size="17" font-weight="800" fill="#b85a2b">fork() · CoW</text>

  <rect x="10" y="182" width="212" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="116" y="222" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Child process</text>
  <text x="116" y="252" text-anchor="middle" font-size="16" fill="#555">frozen RAM snapshot</text>

  <line x1="226" y1="231" x2="324" y2="231" stroke="#b85a2b" stroke-width="3" marker-end="url(#arFk)"/>
  <text x="276" y="217" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">serializes</text>

  <rect x="330" y="182" width="240" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="450" y="222" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">fresh base.rdb (2)</text>
  <text x="450" y="252" text-anchor="middle" font-size="16" fill="#555">compact binary base</text>

  <line x1="572" y1="84" x2="626" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#arFk)"/>
  <line x1="572" y1="208" x2="626" y2="208" stroke="#b85a2b" stroke-width="3" marker-end="url(#arFk)"/>

  <rect x="632" y="54" width="144" height="184" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="704" y="122" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Manifest</text>
  <text x="704" y="152" text-anchor="middle" font-size="17" fill="#555">swaps to</text>
  <text x="704" y="182" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">seq 2</text>

  <rect x="802" y="14" width="298" height="266" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="951" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Never two forks at once</text>
  <rect x="830" y="64" width="242" height="34" rx="6" fill="#fff" stroke="#c0392b" stroke-width="1.5"/>
  <text x="951" y="87" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">aof_pending_rewrite</text>
  <text x="951" y="132" text-anchor="middle" font-size="17" fill="#404040">If an RDB save is running</text>
  <text x="951" y="158" text-anchor="middle" font-size="17" fill="#404040">when a rewrite is due,</text>
  <text x="951" y="184" text-anchor="middle" font-size="17" fill="#404040">Redis defers the rewrite.</text>
  <text x="951" y="224" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">2 CoW children at once</text>
  <text x="951" y="250" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">= memory spike → OOM kill</text>
</svg>`;

/* SVG #8: Proportional startup time breakdown (1.204s base vs 8.011s incr) */
const startupBarSvg = () => `<svg viewBox="0 0 1110 96" width="1110" height="96" font-family="Arial">
  <rect x="10" y="10" width="142" height="44" rx="6" fill="#336791"/>
  <text x="81" y="38" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">1.204 s</text>

  <rect x="156" y="10" width="944" height="44" rx="6" fill="#c0392b"/>
  <text x="628" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">incr.aof replay: 8.011 s (87% of startup — re-executing every command)</text>

  <text x="10" y="82" font-size="16" font-weight="700" fill="#336791">base.rdb (binary)</text>
  <text x="628" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Total: 9.215 s (9.284 s wall) — Redis answers -LOADING to every client</text>
</svg>`;

/* Thin-stroke icons for icards */
const icOff = iconSvg('<circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/>', '#c0392b');
const icScissor = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="15" x2="15" y2="15"/>', '#e08a1e');
const icRestore = iconSvg('<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>', '#336791');

const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>', '#2f7d4f');
const icFile = iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#336791');
const icFork = iconSvg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="12" cy="18" r="3"/><path d="M6 9v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V9"/><line x1="12" y1="14" x2="12" y2="15"/>', '#e08a1e');
const icPlay = iconSvg('<circle cx="12" cy="12" r="9"/><polygon points="10 8 16 12 10 16 10 8"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 9 — Memory', bai: '9.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'AOF: the log of<br>every write',
    sub: 'Append-Only File — RESP command log, appendfsync,<br>rewrites, startup replay, and recovery traps.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
  <li>How <b>AOF</b> logs every write in <b>RESP</b> — and what Redis 7.0 stores inside ${c('appendonlydir/')}</li>
  <li>Why commands like ${c('EXPIRE')} are rewritten to <b>deterministic</b> absolute form</li>
  <li>Real benchmark numbers for ${c('appendfsync')}: ${c('everysec')} vs ${c('always')} vs ${c('no')}</li>
  <li><b>AOF rewriting</b> (${c('BGREWRITEAOF')}): why logs grow forever, auto triggers, and the second-fork cost</li>
  <li><b>Startup replay downtime</b> and three traps that make an existing AOF useless during an incident</li>
</ul>
${box('The core question', 'AOF is obviously more durable than periodic RDB snapshots — the interesting question is <b>how much you pay for each additional nine</b>.', 'lam')}`,
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday example first: a photo vs a ledger',
    body: `
${photoVsLedgerSvg()}
<p style="margin:0;font-size:23px">Where <b>RDB</b> takes a photograph every few minutes, <b>AOF</b> writes down every command that modified the dataset, in order, as it happens — replaying the log rebuilds the data exactly.</p>
${two(
  box('Why teams enable it', 'Shrinks crash loss from <b>minutes</b> of writes down to <b>at most one second</b>.', 'xanh'),
  box('The trade-off', 'Every write touches the log, the ledger grows forever unless compacted, and replay takes longer than loading one photo.', ''),
)}`,
  },

  /* 4. Turning AOF on & checking defaults */
  {
    t: 'Turning AOF on & checking the defaults',
    body: `
${runRedis(
`redis-cli CONFIG SET appendonly yes
redis-cli CONFIG GET appendfsync appenddirname \\
  auto-aof-rewrite-percentage auto-aof-rewrite-min-size`,
`OK
1) "appendfsync"
2) "everysec"
3) "appenddirname"
4) "appendonlydir"
5) "auto-aof-rewrite-percentage"
6) "100"
7) "auto-aof-rewrite-min-size"
8) "67108864"`,
  { sm: true, hlOut: [3, 5, 7, 9] },
)}
${two(
  box('Durability & folder', `${c('appendfsync everysec')} syncs once per second; ${c('appenddirname')} places multi-part files inside ${c('appendonlydir/')}.`, 'lam'),
  box('Auto-rewrite defaults', `Rewrite when the AOF doubles (<b>100%</b> growth), floored at <b>64 MB</b> (${c('67108864')} bytes).`, 'xanh'),
)}`,
  },

  /* 5. Redis 7.0 multi-part format */
  {
    t: 'Inside appendonlydir/: Redis 7.0 multi-part AOF',
    body: `
${aofDirSvg()}
${term(
`$ ls -la /var/lib/redis/appendonlydir/
total 1244
-rw-r--r-- 1 redis redis 1264902 appendonly.aof.1.base.rdb
-rw-r--r-- 1 redis redis     198 appendonly.aof.1.incr.aof
-rw-r--r-- 1 redis redis      88 appendonly.aof.manifest
$ cat /var/lib/redis/appendonlydir/appendonly.aof.manifest
file appendonly.aof.1.base.rdb seq 1 type b
file appendonly.aof.1.incr.aof seq 1 type i`,
  { sm: true, hl: [3, 4, 7, 8] },
)}`,
  },

  /* 6. Reading the raw log: RESP */
  {
    t: 'Reading the raw log: RESP on disk',
    body: two(
      cot(
        redisCli(
`redis-cli SET user:1 alice >/dev/null
redis-cli INCR counter >/dev/null
redis-cli EXPIRE user:1 60 >/dev/null
tail -c 200 /var/lib/redis/appendonlydir/*.incr.aof \\
  | tr '\\r' ' '`,
          { sm: true, hl: [1, 2, 3] },
        ),
        box(
          'Same protocol as the wire (Lesson 1.3)',
          `Every entry is plain <b>RESP</b> — identical to what a client sends over TCP. You can inspect it with ${c('cat')} and even fix it by hand in an emergency.`,
          'lam',
        ),
        box(
          'Most debuggable format',
          'Unlike opaque binary WALs, anyone on call can read an AOF file and see the exact command sequence that mutated the dataset.',
          'xanh',
        ),
      ),
      term(
`*3
 $3
 SET
 $6
 user:1
 $5
 alice
 *2
 $4
 INCR
 $7
 counter
 …`,
        { sm: true, title: 'appendonly.aof.1.incr.aof (first two writes)', hl: [3, 10] },
      ),
      'r64',
    ),
  },

  /* 7. Deterministic rewriting */
  {
    t: 'Commands are rewritten to be deterministic',
    body: `
${deterministicSvg()}
${two(
  term(
`*3
 $9
 PEXPIREAT
 $6
 user:1
 $13
 1755949281000`,
    { sm: true, title: 'appendonly.aof.1.incr.aof (third write)', hl: [3, 7] },
  ),
  cot(
    box(
      'Why Redis rewrites commands on log',
      `We ran ${c('EXPIRE user:1 60')}, yet the file recorded ${c('PEXPIREAT user:1 1755949281000')}.`,
      'lam',
    ),
    box(
      'Applies to all non-deterministic ops',
      `Relative TTLs, ${c('SPOP')}, ${c('INCRBYFLOAT')}, and anything random are converted to their <b>absolute, concrete effect</b> before hitting disk.`,
      'xanh',
    ),
  ),
  'r46',
)}`,
  },

  /* 8. appendfsync write path */
  {
    t: 'appendfsync: the path from RAM to disk',
    body: `
${fsyncPathSvg()}
${box(
  'The only setting that matters',
  `On every write, Redis flushes the AOF buffer into the OS page cache. ${c('appendfsync')} decides <b>how often the kernel must commit those bytes to physical storage</b>.`,
  'lam',
)}`,
  },

  /* 9. Benchmark real numbers */
  {
    t: 'Benchmark: everysec vs always vs no',
    body: `
${two(
  redisCli(
`# appendfsync everysec (default)
redis-benchmark -t set -n 100000 -q
redis-cli CONFIG SET appendfsync always >/dev/null
redis-benchmark -t set -n 100000 -q
redis-cli CONFIG SET appendfsync no >/dev/null
redis-benchmark -t set -n 100000 -q
redis-cli CONFIG SET appendfsync everysec >/dev/null`,
    { sm: true },
  ),
  cot(
    term(
`SET: 98716.68 requests per second, p50=0.263 msec
SET: 6204.13 requests per second, p50=4.119 msec
SET: 102249.49 requests per second, p50=0.255 msec`,
      { sm: true, hl: [2] },
    ),
    box(
      '16× throughput cliff on always',
      `<b>98,717 → 6,204 req/s</b>, and median latency jumped from <b>0.263 ms</b> to <b>4.119 ms</b>.`,
      'do2',
    ),
  ),
)}
${benchBarsSvg()}`,
  },

  /* 10. Choosing an appendfsync mode */
  {
    t: 'Choosing an appendfsync mode',
    giua: true,
    body: `
${bang(
  ['Mode', 'When fsync() runs', 'Data at risk on crash', 'Measured speed', 'Verdict'],
  [
    [c('everysec'), 'Background thread, 1×/sec', 'At most 1 second', '98,717 req/s<br>p50 = 0.263 ms', '<span class="xanh">Default — right for almost everyone</span>'],
    [c('always'), 'Every write command', '0 commands', '<span class="do">6,204 req/s<br>p50 = 4.119 ms</span>', '<span class="do">16× slower here</span>; dominant cost'],
    [c('no'), 'Never (OS flushes ~30s)', '~30 seconds', '102,249 req/s<br>p50 = 0.255 ms', 'Same speed as everysec, 30× more loss'],
  ],
  { crit: true, co: 20, hl: [0] },
)}
${two(
  box(
    'NVMe helps, but does not erase the tax',
    `${c('always')} is less brutal on NVMe than on spinning disks, yet calling ${c('fsync')} on every write is still the dominant cost.`,
    'lam',
  ),
  box(
    'Why no almost never wins',
    `In practice ${c('no')} matches ${c('everysec')} in speed while exposing half a minute of writes. Stick with ${c('everysec')}.`,
    'xanh',
  ),
)}`,
  },

  /* 11. Durability is a chain + disk stalls */
  {
    t: 'Durability is a chain: disk stalls & hardware',
    body: `
${durabilityChainSvg()}
${two(
  box(
    '"One second" assumes the disk keeps up',
    `If an ${c('fsync')} takes <b>&gt; 1s</b> (busy disk, network volume, noisy neighbour), the next write <b>blocks</b> waiting for it.<br>Watch ${c('aof_delayed_fsync')} in ${c('INFO persistence')} — a rising number means <b>your disk, not Redis</b>, is the problem.`,
    'do2',
  ),
  box(
    'A crash is not the only failure',
    `${c('everysec')} protects against a <b>process crash</b> and a <b>kernel panic</b>.<br>It does <b>not</b> stop a disk that lies about ${c('fsync')}, a cloud volume detaching, or power loss without battery-backed cache.`,
    '',
  ),
)}`,
  },

  /* 12. Why AOF must be rewritten */
  {
    t: 'Rewriting: keeping the log from growing forever',
    body: `
${rewriteConceptSvg()}
${two(
  box(
    'Triggers automatically',
    `${c('auto-aof-rewrite-percentage 100')} rewrites when the AOF has <b>doubled</b> since the last rewrite, floored at ${c('auto-aof-rewrite-min-size')} (<b>64 MB</b>) so tiny instances do not churn.`,
    'xanh',
  ),
  box(
    'A second fork (Lesson 9.3)',
    `Rewriting forks a child with the <b>exact same copy-on-write, THP, and overcommit bill</b> as an RDB snapshot — plan memory headroom for it.`,
    'do2',
  ),
)}`,
  },

  /* 13. Watching BGREWRITEAOF shrink the log */
  {
    t: 'Watching BGREWRITEAOF shrink the log',
    giua: true,
    body: `
${two(
  cot(
    term(
`# Before rewrite (INFO persistence)
aof_enabled:1
aof_rewrite_in_progress:0
aof_last_rewrite_time_sec:2
aof_current_size:184203912
aof_base_size:91204118
aof_last_bgrewrite_status:ok
aof_pending_rewrite:0`,
      { sm: true, title: 'before BGREWRITEAOF', hl: [5, 6] },
    ),
    redisCli(
`redis-cli BGREWRITEAOF
sleep 3
ls /var/lib/redis/appendonlydir/`,
      { sm: true },
    ),
  ),
  cot(
    term(
`Background append only file rewriting started
# After rewrite (INFO persistence)
aof_current_size:92118004
aof_base_size:92117992
aof_last_bgrewrite_status:ok
# ls /var/lib/redis/appendonlydir/
appendonly.aof.2.base.rdb
appendonly.aof.2.incr.aof
appendonly.aof.manifest`,
      { sm: true, title: '3 seconds later', hl: [3, 4, 7, 8] },
    ),
  ),
)}
${box(
  '184 MB → 92 MB in 2 seconds',
  `The log had doubled past its 91 MB base. ${c('BGREWRITEAOF')} compacted it back to 92 MB and rolled the multi-part files from <b>seq 1</b> to <b>seq 2</b>.`,
  'xanh',
)}`,
  },

  /* 14. How rewrite forks safely */
  {
    t: 'How rewrite forks safely — never two forks at once',
    body: `
${rewriteForkSvg()}
${box(
  'Why deferral prevents OOM kills',
  `While the child serializes a fresh ${c('base.rdb')} from its frozen snapshot, the parent writes new commands to a fresh ${c('incr.aof')}. Deferring during an RDB save avoids two children copying memory pages at once (see also <b>Node.js 12.6</b>).`,
  'lam',
)}`,
  },

  /* 15. Startup replay downtime */
  {
    t: 'Startup: the cost you only notice in an incident',
    body: `
${runRedis(
`sudo systemctl restart redis-server
time redis-cli --no-raw PING
grep -iE "DB loaded|Reading RDB|DB saved" \\
  /var/log/redis/redis-server.log | tail -3`,
`PONG
real	0m9.284s
* DB loaded from base file appendonly.aof.2.base.rdb: 1.204 seconds
* DB loaded from incr file appendonly.aof.2.incr.aof: 8.011 seconds
* DB loaded from append only file: 9.215 seconds`,
  { sm: true, hlOut: [2, 3, 4, 5] },
)}
${startupBarSvg()}
${box(
  'Replay = downtime',
  `Loading ${c('base.rdb')} deserializes compact binary (<b>1.2s</b>); loading ${c('incr.aof')} re-executes every command (<b>8.0s</b>). Measure on real data, keep ${c('incr')} small, and budget this into failover (<b>Ch 11</b>).`,
  'do2',
)}`,
  },

  /* 16. Pitfalls: 3 ways an AOF is useless */
  {
    t: 'Pitfall: assuming an AOF on disk actually works',
    body: `
${icards(
  [
    [icOff, '1. Never enabled', `${c('appendonly no')} is the default on most distros. A folder on disk may be stale — check ${c('aof_enabled:1')}, not ${c('ls')}.`],
    [icScissor, '2. Truncated vs corrupted', `${c('aof-load-truncated yes')} skips a partial tail. Corruption needs <span style="white-space:nowrap">${c('redis-check-aof --fix')}</span> — <b>discards</b> everything after the fault.`],
    [icRestore, '3. Never restored', `An AOF never loaded on a second host is hope, not a backup. Schedule real restore drills and record the time.`],
  ],
  3,
  { fs: 18 },
)}
${vsd(
  `<ul style="font-size:19px;margin:0">
    <li>Trust ${c('appendonlydir/')} existing on disk</li>
    <li>Run ${c('redis-check-aof --fix')} directly on the live folder</li>
    <li>Assume recovery will be fast without ever testing</li>
  </ul>`,
  `<ul style="font-size:19px;margin:0">
    <li>Verify ${c('aof_enabled:1')} in ${c('INFO persistence')}</li>
    <li><b>Copy the entire directory first</b> before running ${c('--fix')}</li>
    <li>Schedule restore drills on host #2 and record the time</li>
  </ul>`,
  '✗ Fragile habits',
  '✓ Production habits',
)}
${box(
  'The only test that counts',
  `Copy ${c('appendonlydir/')} (or ${c('dump.rdb')}) to host #2, start Redis pointing at it, compare ${c('DBSIZE')} &amp; known keys, and time it — that gives you a recovery time you can actually promise.`,
  'lam',
)}`,
  },

  /* 17. Exercise */
  {
    t: 'Exercise: diagnose a slow restart & stalled disk',
    body: `
<p style="margin:0;font-size:22px">Your Redis server runs with default AOF settings. A restart took <b>9.2 s</b> (1.2 s base + 8.0 s incr) while clients saw <span style="white-space:nowrap">${c('-LOADING')}</span>, and ${c('aof_delayed_fsync')} is climbing at peak traffic.</p>
${steps([
  `Why did ${c('incr.aof')} take <b>8.0 s</b> while ${c('base.rdb')} took <b>1.2 s</b> — and how do you shrink future restart time?`,
  `What does a rising ${c('aof_delayed_fsync')} mean, and should you switch ${c('appendfsync')} to ${c('always')}?`,
  `If a future crash corrupts the AOF, what is the mandatory step <b>before</b> running ${c('redis-check-aof --fix')}?`,
])}
${box(
  'Answers',
  `<b>1)</b> ${c('base.rdb')} is binary deserialisation whereas ${c('incr.aof')} re-executes every command; run ${c('BGREWRITEAOF')} / keep ${c('auto-aof-rewrite-percentage')} at default so ${c('incr')} stays small.<br>` +
  `<b>2)</b> Disk ${c('fsync')} is taking &gt; 1 s and blocking writes — fix storage (not Redis); <b>do not</b> switch to ${c('always')} (~16× slower here).<br>` +
  `<b>3)</b> <b>Copy the entire ${c('appendonlydir/')} directory first</b>, because ${c('--fix')} discards everything after the corruption.`,
  'xanh',
)}`,
  },

  /* 18. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>Why does Redis log ${c('EXPIRE user:1 60')} as ${c('PEXPIREAT user:1 1755949281000')} in the AOF?</li>
  <li>Why is ${c('appendfsync everysec')} almost always chosen over both ${c('always')} and ${c('no')}?</li>
  <li>Why does Redis defer an AOF rewrite (${c('aof_pending_rewrite')}) if an RDB save is already running?</li>
</ol>
${box(
  'Answers',
  `<b>1)</b> To make replay deterministic — replaying a relative TTL a day later would expire the key at the wrong time.<br>` +
  `<b>2)</b> ${c('everysec')} bounds loss to ≤ 1 s at near-zero throughput cost, whereas ${c('always')} was ~16× slower here and ${c('no')} risks ~30 s for the same speed.<br>` +
  `<b>3)</b> Two concurrent ${c('fork()')} children copying pages at once can spike RAM and trigger an OOM kill.`,
  'xanh',
)}`,
  },

  /* 19. Summary & next */
  {
    t: 'Summary & practice',
    body: `
${icards(
  [
    [icClock, 'appendfsync everysec', `At most 1 s lost at near-zero cost (98.7k req/s). ${c('always')} was ~16× slower; ${c('no')} risks ~30 s.`],
    [icFile, 'RESP + multi-part files', `Human-readable wire format rewritten to be deterministic, split into ${c('base')}, ${c('incr')}, and ${c('manifest')} (Redis 7.0+).`],
    [icFork, 'Rewriting = 2nd fork', `Command logs grow without bound. Auto-rewrite at +100% (min 64 MB) shares the CoW memory bill and never overlaps RDB.`],
    [icPlay, 'Load = replay = downtime', `8.0 s incr vs 1.2 s base here. Keep ${c('incr')} small, verify ${c('aof_enabled:1')}, and rehearse real restores.`],
  ],
  2,
  { fs: 19 },
)}
${box(
  'Practice & connected lessons',
  `<b>Code Lab</b>: benchmark all three ${c('appendfsync')} modes, inspect raw RESP, force a rewrite, and time restarts at <b>cuongthai.com/code-lab/redis</b> · ` +
  `<b>Related</b>: <b>Node.js 12.6</b> (fork &amp; startup reload) · <b>Chapter 11</b> (failover planning).`,
  'lam',
)}`,
  },
]);
