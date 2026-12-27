/**
 * rds-09-5 — Redis · Chapter 9 · Lesson 9.5 "Choosing a durability posture, and restoring".
 * Source: ngu-canh/bai-web.html (all commands and outputs verbatim from the real Redis 8 runs).
 */
import { lamDeck, redisCli, runRedis, bang, two, cot, box, cards, icards, iconSvg, hub, steps, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-09-5',
  code: 'RDS 9.5',
  title: 'Choosing a durability posture, and restoring',
  sub: 'RPO/RTO budgets · the four postures · safe backups · 5-step restore',
};

/* SVG 1: RPO vs RTO timeline budget (Slide 3). */
const rpoRtoSvg = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <line x1="40" y1="115" x2="1065" y2="115" stroke="#404040" stroke-width="4" marker-end="url(#ar1)"/>
  <rect x="110" y="108" width="445" height="14" fill="#e08a1e" opacity=".32"/>
  <rect x="555" y="108" width="445" height="14" fill="#336791" opacity=".28"/>
  <circle cx="110" cy="115" r="13" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="110" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Last safe write</text>
  <text x="110" y="92" text-anchor="middle" font-size="16" fill="#555">(RDB / AOF fsync)</text>
  <circle cx="250" cy="115" r="7" fill="#e08a1e"/><circle cx="360" cy="115" r="7" fill="#e08a1e"/><circle cx="460" cy="115" r="7" fill="#e08a1e"/>
  <text x="355" y="92" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">new writes in RAM</text>
  <circle cx="555" cy="115" r="16" fill="#c0392b" stroke="#fff" stroke-width="3"/>
  <text x="555" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">CRASH / POWER LOSS</text>
  <text x="555" y="80" text-anchor="middle" font-size="16" fill="#a52a1d">RAM vanishes instantly</text>
  <circle cx="1000" cy="115" r="13" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="1000" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Back online</text>
  <text x="1000" y="92" text-anchor="middle" font-size="16" fill="#555">serving traffic</text>
  <path d="M110,136 L110,152 L545,152 L545,136" fill="none" stroke="#e08a1e" stroke-width="3"/>
  <path d="M565,136 L565,152 L1000,152 L1000,136" fill="none" stroke="#336791" stroke-width="3"/>
  <rect x="110" y="166" width="435" height="98" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="327" y="196" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">RPO — Recovery Point Objective</text>
  <text x="327" y="224" text-anchor="middle" font-size="18" fill="#333">Maximum data you can afford to lose</text>
  <text x="327" y="250" text-anchor="middle" font-size="16" fill="#666">e.g. everything (none) · ~60s (RDB) · ≤ 1s (AOF)</text>
  <rect x="565" y="166" width="435" height="98" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="782" y="196" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">RTO — Recovery Time Objective</text>
  <text x="782" y="224" text-anchor="middle" font-size="18" fill="#333">Maximum time to restart or restore</text>
  <text x="782" y="250" text-anchor="middle" font-size="16" fill="#666">e.g. instant (empty) · fast (RDB) · slow (AOF replay)</text>
</svg>`;

/* SVG 2: Four postures mapped on RPO vs RTO (Slide 5). */
const postureMapSvg = () => `<svg viewBox="0 0 1110 340" width="1110" height="340" font-family="Arial">
  <defs><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker></defs>
  <line x1="125" y1="292" x2="125" y2="20" stroke="#404040" stroke-width="3" marker-end="url(#ar2)"/>
  <line x1="125" y1="292" x2="1085" y2="292" stroke="#404040" stroke-width="3" marker-end="url(#ar2)"/>
  <text x="28" y="158" text-anchor="middle" font-size="18" font-weight="800" fill="#404040" transform="rotate(-90 28 158)">Durability kept (lower RPO)</text>
  <text x="112" y="72" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">≤ 1s loss</text>
  <text x="112" y="170" text-anchor="end" font-size="16" font-weight="700" fill="#b85a2b">~60s loss</text>
  <text x="112" y="254" text-anchor="end" font-size="16" font-weight="700" fill="#a52a1d">Lose all</text>
  <text x="605" y="330" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">RTO — Time to come back   (Instant   →   Fast   →   Slow)</text>
  <rect x="148" y="30" width="230" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="263" y="60" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Ideal trade-off zone</text>
  <text x="263" y="84" text-anchor="middle" font-size="16" fill="#555">low RPO + fast RTO</text>
  <rect x="148" y="200" width="265" height="78" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="280" y="232" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1 · No persistence</text>
  <text x="280" y="260" text-anchor="middle" font-size="16" fill="#555">Instant start · zero fork / I/O</text>
  <rect x="430" y="128" width="325" height="78" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="592" y="160" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2 · RDB only (Redis default)</text>
  <text x="592" y="188" text-anchor="middle" font-size="16" fill="#555">Fast load · compact backup file</text>
  <rect x="430" y="22" width="325" height="84" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="592" y="56" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">4 · AOF + RDB ★ Recommended</text>
  <text x="592" y="86" text-anchor="middle" font-size="16" fill="#333">AOF durability + RDB backups &amp; sync</text>
  <rect x="795" y="26" width="285" height="78" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="937" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">3 · AOF only</text>
  <text x="937" y="86" text-anchor="middle" font-size="16" fill="#555">9s replay · no compact RDB</text>
</svg>`;

/* SVG 3: CONFIG SET vs CONFIG REWRITE across reboot (Slide 7). */
const configRewriteSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="16" width="305" height="172" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="162" y="50" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Running Server (RAM)</text>
  <text x="162" y="88" text-anchor="middle" font-size="16" font-weight="700" font-family="Menlo,monospace" fill="#333">CONFIG SET appendonly yes</text>
  <text x="162" y="124" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Live: appendonly = yes</text>
  <text x="162" y="158" text-anchor="middle" font-size="16" fill="#555">Changes memory only</text>
  <line x1="315" y1="68" x2="400" y2="68" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 5"/>
  <text x="357" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">not saved</text>
  <line x1="315" y1="140" x2="396" y2="140" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG)"/>
  <text x="357" y="126" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">REWRITE</text>
  <rect x="405" y="16" width="305" height="172" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="557" y="50" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">redis.conf (Disk)</text>
  <text x="557" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Without REWRITE: old no</text>
  <line x1="435" y1="114" x2="680" y2="114" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="557" y="148" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">With REWRITE: saved yes</text>
  <line x1="710" y1="102" x2="792" y2="102" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#arB)"/>
  <text x="752" y="86" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">reboot</text>
  <rect x="800" y="16" width="300" height="172" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="950" y="50" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">After Reboot</text>
  <text x="950" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Redis loads redis.conf</text>
  <text x="950" y="124" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">No REWRITE → AOF off!</text>
  <text x="950" y="158" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">REWRITE → AOF stays on</text>
</svg>`;

/* SVG 4: Atomic RDB copy vs live AOF copy (Slide 9). */
const atomicCopySvg = () => `<svg viewBox="0 0 1110 215" width="1110" height="215" font-family="Arial">
  <defs>
    <marker id="ag4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ao4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="10" y="10" width="532" height="196" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="276" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Copying dump.rdb — SAFE</text>
  <rect x="28" y="64" width="148" height="66" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="102" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Child fork</text>
  <text x="102" y="116" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">temp.rdb</text>
  <line x1="176" y1="97" x2="254" y2="97" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ag4)"/>
  <text x="215" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">rename</text>
  <rect x="260" y="64" width="136" height="66" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="328" y="92" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#1f6b40">dump.rdb</text>
  <text x="328" y="116" text-anchor="middle" font-size="16" fill="#555">complete</text>
  <line x1="396" y1="97" x2="438" y2="97" stroke="#2f7d4f" stroke-width="3" marker-end="url(#ag4)"/>
  <rect x="444" y="70" width="80" height="54" rx="8" fill="#2f7d4f"/>
  <text x="484" y="104" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">cp ✓</text>
  <text x="276" y="176" text-anchor="middle" font-size="17" fill="#333">Atomic rename guarantees every copy is intact</text>

  <rect x="568" y="10" width="532" height="196" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="834" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Copying appendonlydir/ live — TRICKY</text>
  <rect x="586" y="64" width="142" height="66" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="657" y="92" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Primary</text>
  <text x="657" y="116" text-anchor="middle" font-size="16" fill="#555">appending</text>
  <line x1="728" y1="97" x2="804" y2="97" stroke="#e08a1e" stroke-width="3" marker-end="url(#ao4)"/>
  <text x="766" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">writes</text>
  <rect x="810" y="64" width="150" height="66" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="885" y="92" text-anchor="middle" font-size="17" font-weight="700" font-family="Menlo,monospace" fill="#b85a2b">incr.aof</text>
  <text x="885" y="116" text-anchor="middle" font-size="16" fill="#555">tail moving</text>
  <line x1="960" y1="97" x2="996" y2="97" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4"/>
  <rect x="1000" y="70" width="84" height="54" rx="8" fill="#c0392b"/>
  <text x="1042" y="104" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">cp ⚠</text>
  <text x="834" y="176" text-anchor="middle" font-size="17" fill="#333">Take manifest + files; tail needs aof-load-truncated</text>
</svg>`;

/* SVG 6: Startup precedence decision — AOF wins over RDB (Slide 13). */
const aofPrecedenceSvg = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="arR6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="arG6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="arB6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="10" y="76" width="165" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="92" y="112" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Redis</text>
  <text x="92" y="138" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">starts</text>
  <line x1="175" y1="116" x2="225" y2="116" stroke="#336791" stroke-width="3" marker-end="url(#arB6)"/>
  <rect x="232" y="66" width="225" height="100" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="344" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">appendonly yes</text>
  <text x="344" y="136" text-anchor="middle" font-size="18" fill="#555">&amp; AOF dir present?</text>
  <path d="M457,94 L538,52" stroke="#c0392b" stroke-width="3.5" marker-end="url(#arR6)"/>
  <text x="484" y="56" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">YES</text>
  <rect x="546" y="12" width="552" height="82" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="822" y="46" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Loads appendonlydir/ — IGNORES dump.rdb</text>
  <text x="822" y="76" text-anchor="middle" font-size="17" fill="#555">Old data returns; your restored backup appears to do nothing</text>
  <path d="M457,138 L538,180" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arG6)"/>
  <text x="480" y="195" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">NO</text>
  <text x="480" y="214" text-anchor="middle" font-size="16" fill="#1f6b40">(moved)</text>
  <rect x="546" y="136" width="265" height="82" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="678" y="170" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Loads dump.rdb</text>
  <text x="678" y="198" text-anchor="middle" font-size="17" fill="#555">1,842,033 keys verified</text>
  <line x1="811" y1="177" x2="854" y2="177" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG6)"/>
  <rect x="862" y="136" width="236" height="82" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="980" y="170" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Enable AOF live</text>
  <text x="980" y="198" text-anchor="middle" font-size="16" fill="#555">rewrites fresh AOF dir</text>
</svg>`;

/* SVG 7: RAM vs Disk cost ratio 50-100x (Slide 15). */
const ramCostSvg = () => `<svg viewBox="0 0 1110 185" width="1110" height="185" font-family="Arial">
  <text x="8" y="28" font-size="21" font-weight="800" fill="#404040">Storage cost for the same 200 GB dataset:</text>
  <text x="8" y="78" font-size="19" font-weight="700" fill="#336791">PostgreSQL (disk)</text>
  <rect x="210" y="54" width="26" height="34" rx="5" fill="#336791"/>
  <text x="250" y="78" font-size="19" fill="#404040"><tspan font-weight="800">1×</tspan> — 200 GB on disk is unremarkable</text>
  <text x="8" y="136" font-size="19" font-weight="700" fill="#b85a2b">Redis (RAM)</text>
  <rect x="210" y="112" width="890" height="34" rx="6" fill="#e08a1e"/>
  <text x="655" y="136" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">50–100× cost — an architectural decision with a monthly invoice</text>
  <text x="8" y="176" font-size="17" fill="#666">Everything in Redis must fit in RAM — plus headroom for fork copy-on-write during snapshots and rewrites.</text>
</svg>`;

/* SVG 8: Managed Redis diagram vs reality (Slide 16). */
const managedPitfallSvg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <rect x="10" y="12" width="465" height="178" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="242" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">What your diagram assumes</text>
  <text x="242" y="88" text-anchor="middle" font-size="23" font-weight="800" fill="#1f6b40">Posture 4 · AOF + RDB</text>
  <text x="242" y="124" text-anchor="middle" font-size="18" fill="#333">Expected RPO: ≤ 1 second</text>
  <text x="242" y="160" text-anchor="middle" font-size="17" fill="#555">“It’s a managed service, so it’s durable”</text>
  <circle cx="555" cy="101" r="40" fill="#fdf0ee" stroke="#c0392b" stroke-width="3.5"/>
  <text x="555" y="112" text-anchor="middle" font-size="34" font-weight="800" fill="#c0392b">≠</text>
  <rect x="635" y="12" width="465" height="178" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="867" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">What many hosted tiers run</text>
  <text x="867" y="88" text-anchor="middle" font-size="23" font-weight="800" fill="#c0392b">Posture 1 · Persistence OFF</text>
  <text x="867" y="124" text-anchor="middle" font-size="18" fill="#333">No appendonly · no BGSAVE / REWRITE</text>
  <text x="867" y="160" text-anchor="middle" font-size="17" fill="#555">“Auto-failover” ≠ “zero data loss”</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icoShield = iconSvg('<path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoSliders = iconSvg('<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>', '#336791');
const icoSave = iconSvg('<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>', '#e08a1e');
const icoRotate = iconSvg('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>', '#b85a2b');
const icoDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5"/><path d="M3 12c0 1.7 4 3 9 3s9-1.3 9-3"/>', '#336791');
const icoLock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', '#2f7d4f');
const icoCopy = iconSvg('<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>', '#2f7d4f');
const icoCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 9 — Memory', bai: '9.5' }, [
  { cover: true, t: 'Choosing a durability<br>posture, and restoring', sub: 'Persistence as an RPO/RTO budget, safe backups,<br>the 5-step restore, and managed-Redis traps.' },

  { t: 'What you will get from this lesson', body: `
<p style="font-size:23px;margin:0">By the end of Lesson 9.5, you will turn RDB and AOF into an explicit production decision — and verify recovery before you need it:</p>
${icards([
  [icoSliders, 'Four durability postures', 'Compare none, RDB, AOF, and both by real <b>RPO</b> and <b>RTO</b> numbers — plus when each fits.'],
  [icoSave, 'Surviving restarts', 'Why <b>CONFIG SET</b> alone disappears on reboot, and how <b>CONFIG REWRITE</b> locks it in.'],
  [icoRotate, 'Safe backups &amp; 5-step restore', 'Poll <b>LASTSAVE</b>, verify with <b>redis-check-rdb</b>, and dodge the <b>appendonlydir</b> restore trap.'],
  [icoDb, 'Is Redis a database?', 'The honest durability checklist, what you give up vs SQL, and the <b>managed Redis</b> pitfall.'],
], 2, { fs: 20 })}
${box('Core idea of Lesson 9.5', 'Persistence is not an on/off switch — it is a <b>budget</b>. You buy a maximum data loss (<b>RPO</b>) and recovery time (<b>RTO</b>), and pay in throughput, memory headroom, and operational work.', 'lam')}` },

  { t: 'Everyday example first: persistence is a budget', body: `
${rpoRtoSvg()}
<p style="font-size:22px;margin:0">Like saving a long document while you write: saving every second loses almost nothing on a crash, while saving once a minute costs less overhead — and reopening a clean copy is faster than replaying every keystroke.</p>
${two(
  box('What you buy', '<b>RPO</b> (how much data can vanish) and <b>RTO</b> (how long until Redis serves traffic again).', 'xanh'),
  box('What you pay', '<b>Throughput</b>, <b>RAM headroom</b> for fork copy-on-write, and <b>operational work</b> (backups + drills).', '')
)}` },

  { t: 'The four durability postures', body: `
${bang(['Posture', 'Configuration', 'RPO (loss)', 'RTO (startup)', 'When it fits'], [
  ['1 · No persistence', `${c('save ""')}<br><span style="white-space:nowrap">${c('appendonly no')}</span>`, '<span class="do">Everything</span>', '<span class="xanh">Instant</span> (empty)', 'Pure cache warmed from source of truth; zero fork / disk I/O'],
  ['2 · RDB only<br><span class="nho">(default)</span>', `${c('save "…"')}<br><span style="white-space:nowrap">${c('appendonly no')}</span>`, 'Save window<br>(often ~60s)', '<span class="xanh">Fast</span> (compact file)', 'Analytics counters, derived data, cache you dislike warming cold'],
  ['3 · AOF only', `<span style="white-space:nowrap">${c('appendonly yes')}</span><br>${c('save ""')}`, '<span class="xanh">≤ 1 second</span>', '<span class="do">Slow</span> (replays log, 9s)', 'Rare — replica sync still forks RDB; no compact backup file'],
  ['4 · Both<br><b>(AOF + RDB)</b>', `<span style="white-space:nowrap">${c('appendonly yes')}</span><br>+ save points`, '<span class="xanh">≤ 1 second</span>', '<b>Fast-ish</b>', '<b>Default for any data you cannot rebuild</b>'],
], { crit: true, co: 18, hl: [3] })}
${box('Say this sentence out loud before picking Posture 1', '<b>“An empty Redis is fine.”</b> That sentence is false more often than teams expect — verify every key can be rebuilt before disabling persistence.', 'do2')}` },

  { t: 'Mapping the four postures: RPO vs RTO', body: `
${postureMapSvg()}
${box('Why Posture 4 beats Posture 3 in practice', 'On startup Redis prefers the <b>AOF</b> for ≤ 1s durability, while <b>RDB</b> gives cheap backups and fast replica syncs. Because a replica full sync forks an RDB anyway, the extra cost of Posture 4 over Posture 3 is just one periodic fork.', 'xanh')}` },

  { t: 'Posture 4 written out (real Redis 8 run)', body: `
${runRedis(`redis-cli CONFIG SET appendonly yes
redis-cli CONFIG SET appendfsync everysec
redis-cli CONFIG SET save "900 1 300 100 60 10000"
redis-cli CONFIG SET stop-writes-on-bgsave-error yes
redis-cli CONFIG SET maxmemory-policy noeviction
redis-cli CONFIG REWRITE                   # ← persist to redis.conf
redis-cli INFO persistence | grep -E "^aof_enabled|^rdb_last_bgsave_status|^aof_last_write_status"`, `OK
OK
OK
OK
OK
OK
aof_enabled:1
rdb_last_bgsave_status:ok
aof_last_write_status:ok`, { sm: true, hl: [6], hlOut: [7, 8, 9] })}
${box('Check the three flags', `${c('aof_enabled:1')}, ${c('rdb_last_bgsave_status:ok')}, and ${c('aof_last_write_status:ok')} confirm both pipelines are active and healthy.`, 'xanh')}` },

  { t: 'Trap: CONFIG SET evaporates on reboot', body: `
${configRewriteSvg()}
${vsd(
  `<p style="font-size:19px;margin:0">Run ${c('CONFIG SET appendonly yes')} and stop there.</p>
   <p style="font-size:18px;margin:6px 0 0">The server looks “configured” for eight months — then one reboot reloads ${c('redis.conf')} and comes back with <b>appendonly no</b> and an empty ${c('appendonlydir')}.</p>`,
  `<p style="font-size:19px;margin:0">Run ${c('CONFIG REWRITE')} (or edit ${c('redis.conf')}) immediately.</p>
   <p style="font-size:18px;margin:6px 0 0">${c('CONFIG REWRITE')} writes live config back to the startup file. <b>Check:</b> if Redis started without a config file, ${c('CONFIG REWRITE')} fails.</p>`
)}` },

  { t: 'Backing up Redis: the 3-step script', body: `
${runRedis(`# 1 · Ask for a fresh snapshot and wait for it to finish
BEFORE=$(redis-cli LASTSAVE)
redis-cli BGSAVE
while [ "$(redis-cli LASTSAVE)" = "$BEFORE" ]; do sleep 1; done
redis-cli INFO persistence | grep rdb_last_bgsave_status
# 2 · Copy the file — atomic rename makes this safe
cp /var/lib/redis/dump.rdb /backup/dump-$(date +%F-%H%M).rdb
# 3 · Verify the copy is loadable BEFORE trusting it
redis-check-rdb /backup/dump-$(date +%F-%H%M).rdb | tail -3`, `Background saving started
rdb_last_bgsave_status:ok
[offset 0] Checking RDB file dump-2026-08-23-1420.rdb
[offset 1264902] Checksum OK
[offset 1264902] \\o/ RDB looks OK! \\o/`, { sm: true, hl: [4, 9], hlOut: [2, 5] })}
${box('Verify automatically', `<b>A backup you have not verified is a hope.</b> Put ${c('redis-check-rdb')} in the script so truncated or corrupt files fail at backup time, not restore time.`, 'xanh')}` },

  { t: 'Why copying dump.rdb is safe — and AOF is trickier', body: `
${atomicCopySvg()}
${vsd(
  `<p style="font-size:19px;margin:0">Run ${c('BGSAVE')} then ${c('sleep 5')} then ${c('cp')}</p>
   <p style="font-size:18px;margin:6px 0 0">${c('BGSAVE')} returns immediately. On a bigger dataset where saving takes longer than 5 seconds, a fixed sleep copies an old or half-written file.</p>`,
  `<p style="font-size:19px;margin:0">Poll ${c('LASTSAVE')} until the timestamp changes</p>
   <p style="font-size:18px;margin:6px 0 0">Only copy after ${c('LASTSAVE')} advances and ${c('rdb_last_bgsave_status')} reports ${c('ok')}.</p>`,
  '✗ Wrong: fixed sleep', '✓ Right: poll LASTSAVE'
)}` },

  { t: 'Five operational rules for Redis backups', body: `
${hub(['Safe', 'Backups'], [
  { t: 'Poll LASTSAVE', s: 'never fixed sleep after BGSAVE', mau: '#336791' },
  { t: 'Copy dump.rdb', s: 'atomic rename → complete file', mau: '#2f7d4f' },
  { t: 'Use a replica', s: 'no fork/CoW hit on primary', mau: '#e08a1e' },
  { t: 'Verify every copy', s: 'redis-check-rdb in the script', mau: '#2f7d4f' },
  { t: 'Store off-host', s: 'off-account beats host loss', mau: '#b85a2b' },
], { w: 1110, h: 470, bw: 325, bh: 82, fs: 20 })}` },

  { t: 'Restoring from RDB: steps 1–3 (prepare)', body: `
${two(
  steps([
    `<b>Stop Redis first.</b> A running server will overwrite the ${c('dump.rdb')} you place on disk.`,
    `<b>Copy &amp; fix ownership.</b> Place the verified RDB at ${c('dir')} + ${c('dbfilename')} owned by ${c('redis:redis')}.`,
    `<b>Move ${c('appendonlydir')} aside.</b> With AOF enabled, Redis loads AOF and ignores ${c('dump.rdb')}.`,
  ]),
  cot(
    redisCli(`# 1 · Stop Redis first
sudo systemctl stop redis-server
# 2 · Put file in place with right owner
sudo cp /backup/dump-2026-08-23-1420.rdb \\
  /var/lib/redis/dump.rdb
sudo chown redis:redis /var/lib/redis/dump.rdb
# 3 · Move AOF dir aside (do not delete yet)
sudo mv /var/lib/redis/appendonlydir \\
  /var/lib/redis/appendonlydir.old`, { sm: true, hl: [8, 9] }),
    box('Why mv instead of rm?', `Keep ${c('appendonlydir.old')} until you confirm the restored keys are right.`, 'lam')
  ), 'r46'
)}
${box('Step 3 is the one that catches people', `Skip moving ${c('appendonlydir')} aside and Redis boots cleanly from the <b>old AOF</b>, silently ignoring the RDB you just restored.`, 'do2')}` },

  { t: 'Restoring from RDB: steps 4–5 (verify &amp; AOF)', body: `
${runRedis(`# 4 · Start, and confirm BEFORE letting traffic in
sudo systemctl start redis-server
redis-cli DBSIZE
redis-cli --scan --count 5 | head -3
redis-cli INFO persistence | grep -E "loading:|rdb_last_load_keys_loaded"
# 5 · Re-enable AOF live from the restored data
redis-cli CONFIG SET appendonly yes
redis-cli CONFIG REWRITE`, `(integer) 1842033
sess:9f2a1c
cache:product:4201
queue:jobs
loading:0
rdb_last_load_keys_loaded:1842033`, { sm: true, hl: [7, 8], hlOut: [1, 5, 6] })}
${box('Supported way to rebuild AOF', `Running ${c('CONFIG SET appendonly yes')} triggers an <b>immediate rewrite</b> from the restored keys in memory, creating a fresh ${c('appendonlydir')} — do not edit config and restart a second time.`, 'xanh')}` },

  { t: 'The Step 3 trap: AOF wins over RDB on startup', body: `
${aofPrecedenceSvg()}
${vsd(
  `<p style="font-size:19px;margin:0">Copy ${c('dump.rdb')} and restart while ${c('appendonlydir')} stays.</p>
   <p style="font-size:18px;margin:6px 0 0">Redis prefers AOF whenever ${c('appendonly yes')} — your restore looks like it did nothing at all.</p>`,
  `<p style="font-size:19px;margin:0">Move ${c('appendonlydir')} aside → start → verify → enable AOF live.</p>
   <p style="font-size:18px;margin:6px 0 0">Check ${c('DBSIZE')} and sample keys before opening traffic; only delete ${c('appendonlydir.old')} once sure.</p>`
)}` },

  { t: 'Is Redis a database? The honest checklist', body: `
<p style="font-size:23px;margin:0"><b>Yes, it can be</b> — plenty of production systems store primary data in Redis, when all four requirements are actually in place:</p>
${icards([
  [icoShield, 'Posture 4 (AOF + RDB)', `${c('appendonly yes')} with ${c('everysec')} plus RDB save points for backups and fast syncs.`],
  [icoLock, 'maxmemory-policy noeviction', 'Refuse new writes when RAM is full instead of silently deleting your primary keys.'],
  [icoCopy, 'A replica for failover', 'A single node still dies; a replica lets you fail over and run backups off-primary (Ch 11).'],
  [icoCheck, 'Tested restores', 'A restore procedure you have actually run on a scratch instance — not a wiki page.'],
], 2, { fs: 20 })}
${box('Honest rule', 'Missing any item on this list? Then treat Redis as a <b>cache</b>, and keep the source of truth somewhere else.', 'xanh')}` },

  { t: 'What you give up when Redis is your database', body: `
${ramCostSvg()}
${cards([
  ['💾 RAM ceiling (50–100×)', 'Everything must fit in RAM. A 200 GB Postgres DB is routine; a 200 GB Redis instance is a major monthly bill.'],
  ['🔍 No ad-hoc queries', 'No joins, filters, or aggregations. Every access path must be pre-built as a key or index you maintain (Lesson 4.4).'],
  ['🔒 No cross-key ACID', `${c('MULTI')} is not a SQL transaction (Lesson 7.1): no rollback, isolation levels, or foreign keys. App code enforces every invariant.`],
], 3)}
${box('Concrete example — SQL vs Redis', '“Show me users who signed up last month and have not logged in since” is a <b>five-second SQL query</b> — and in Redis, a data model you did not build up front.', 'lam')}` },

  { t: 'Production pitfall: managed Redis surprises', body: `
${managedPitfallSvg()}
${steps([
  `Run ${c('redis-cli CONFIG GET appendonly save maxmemory-policy')} against the <b>actual production endpoint</b> — never assume.`,
  `Read the provider’s backup docs &amp; stated <b>RPO</b>; ask what happens on node failure (<b>automatic failover</b> ≠ zero data loss).`,
  `Run the decisive test: take a backup via their tool, restore to a <b>scratch instance</b>, and check ${c('DBSIZE')}. If you cannot, it is a cache.`,
])}` },

  { t: 'Exercise: pick a posture and justify the RPO', body: `
<p style="font-size:21px;margin:0">Choose Posture <b>1 (None)</b>, <b>2 (RDB)</b>, <b>3 (AOF)</b>, or <b>4 (Both)</b> for each workload — and justify the RPO:</p>
${bang(['Workload', 'Rebuildable?', 'Tolerable loss', 'Key constraint'], [
  ['A · Product catalog HTML cache', 'Yes (from Postgres)', 'All keys', 'Avoid fork latency spikes'],
  ['B · Hourly analytics counters', 'Mostly (from raw logs)', 'Up to ~60s', 'Want fast restart &amp; small backups'],
  ['C · Active shopping carts (only copy)', 'No other store', '≤ 1 second', 'Need off-host backups &amp; replica'],
  ['D · 60-second API rate-limit buckets', 'Resets in 60s', 'All keys', 'Must come back instantly'],
], { crit: true, co: 19 })}
${box('Answers', `<b>A&nbsp;→&nbsp;1 (None):</b> empty Redis is fine; removes fork &amp; disk I/O. <b>B&nbsp;→&nbsp;2 (RDB):</b> losing ≤60s is survivable; fast RTO &amp; compact snapshots. <b>C&nbsp;→&nbsp;4 (AOF + RDB):</b> RPO ≤1s via AOF, backups/replica syncs via RDB, plus ${c('noeviction')}. <b>D&nbsp;→&nbsp;1 (None):</b> buckets expire within a minute anyway.`, 'xanh')}` },

  { t: 'Check yourself', to: true, giua: true, body: `
<ol>
<li>Why is <b>Posture 4 (AOF + RDB)</b> usually better than <b>Posture 3 (AOF only)</b> for data you cannot rebuild?</li>
<li>You ran ${c('CONFIG SET appendonly yes')} months ago, yet after a reboot AOF is ${c('no')} and ${c('appendonlydir')} is empty. Why?</li>
<li>You stopped Redis, copied a verified ${c('dump.rdb')}, and restarted — yet the old data came back. Which step was missed?</li>
</ol>
${box('Answers', `1) A replica full sync forks an RDB anyway; Posture 4 adds cheap backups and fast syncs for one periodic fork. 2) ${c('CONFIG SET')} changes RAM only — you must run ${c('CONFIG REWRITE')} or edit ${c('redis.conf')}. 3) Step 3: moving ${c('appendonlydir')} aside, because AOF takes precedence over ${c('dump.rdb')} on startup.`, 'xanh')}` },

  { t: 'Summary &amp; key terms', giua: true, body: `
${two(
  `<ul style="font-size:21px;gap:10px">
    <li>Persistence is an <b>RPO/RTO budget</b>, not a switch: none, RDB, AOF ${c('everysec')}, or both</li>
    <li><b>AOF + RDB</b> is the default for data you cannot rebuild — AOF for durability, RDB for backups &amp; syncs</li>
    <li>${c('CONFIG SET')} changes RAM only — run <span style="white-space:nowrap">${c('CONFIG REWRITE')}</span> or edit ${c('redis.conf')}</li>
    <li>When restoring, <b>move ${c('appendonlydir')} aside first</b>, verify ${c('DBSIZE')}, then re-enable AOF live</li>
  </ul>`,
  bang(['Key term', 'Meaning'], [
    ['RPO', 'Max data loss you can afford on crash'],
    ['RTO', 'Max time a restart or restore may take'],
    ['No persistence', 'Lose all, instant start — pure cache only'],
    ['AOF + RDB', '≤ 1s RPO + compact backups &amp; syncs'],
    ['CONFIG REWRITE', 'Persists live CONFIG SET to redis.conf'],
    ['AOF precedence', 'AOF beats dump.rdb on startup'],
  ], { crit: true, co: 17 })
)}
${box('Practice &amp; connected lesson', 'Code Lab: <b>cuongthai.com/code-lab/redis</b> (“Lose it and get it back”) · Related: <b>Node.js 12.6 — Running Redis: the commands that freeze everything</b>.', 'lam')}` },
]);
