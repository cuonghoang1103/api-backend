/**
 * rds-12-2 — Redis · Chapter 12 · Lesson 12.2 "Seven failure shapes, and how to tell them apart"
 * Nguồn: ngu-canh/bai-web.html (chỉ dùng lệnh & output thật từ bài web).
 */
import { lamDeck, runRedis, bang, tbl, two, box, steps, icards, iconSvg, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-12-2',
  code: 'RDS 12.2',
  title: 'Seven failure shapes, and how to tell them apart',
  sub: 'Numeric signatures in 10 seconds · right now vs never again · causal chains',
};

/* SVG 1 — Everyday analogy: ER triage vital-signs monitor. */
const triageSvg = () => `<svg viewBox="0 0 1110 245" width="1110" height="245" font-family="Arial">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="24" width="214" height="196" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="113" y="64" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">User report</text>
  <text x="113" y="112" text-anchor="middle" font-size="21" font-weight="700" fill="#333">“App is slow!”</text>
  <text x="113" y="144" text-anchor="middle" font-size="18" fill="#666">“Redis is down?”</text>
  <text x="113" y="190" text-anchor="middle" font-size="16" fill="#777">Same complaint for</text>
  <text x="113" y="210" text-anchor="middle" font-size="16" fill="#777">all 7 failure shapes</text>

  <line x1="224" y1="122" x2="290" y2="122" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar1)"/>
  <text x="257" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">10 sec</text>

  <rect x="296" y="10" width="460" height="224" rx="14" fill="#13202c" stroke="#336791" stroke-width="3"/>
  <text x="526" y="40" text-anchor="middle" font-size="17" font-weight="800" fill="#9cdcfe">VITAL SIGNS · NUMERIC SIGNATURE</text>
  <line x1="316" y1="52" x2="736" y2="52" stroke="#2c4154" stroke-width="1.5"/>

  <text x="318" y="84" font-size="17" fill="#e6edf3">Latency ↑↑  +  Ops/s ↓↓</text>
  <rect x="598" y="62" width="138" height="30" rx="6" fill="#c0392b"/><text x="667" y="83" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Blocking</text>

  <text x="318" y="126" font-size="17" fill="#e6edf3">Mem 3.99G  +  OOM writes</text>
  <rect x="598" y="104" width="138" height="30" rx="6" fill="#e08a1e"/><text x="667" y="125" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Memory wall</text>

  <text x="318" y="168" font-size="17" fill="#e6edf3">Clients 9987  +  Never drops</text>
  <rect x="598" y="146" width="138" height="30" rx="6" fill="#336791"/><text x="667" y="167" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">Conn leak</text>

  <text x="318" y="210" font-size="17" fill="#7ee787">All green ✓  +  DB on fire</text>
  <rect x="598" y="188" width="138" height="30" rx="6" fill="#2f7d4f"/><text x="667" y="209" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">App design</text>

  <line x1="760" y1="74" x2="824" y2="74" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar1)"/>
  <line x1="760" y1="170" x2="824" y2="170" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar1)"/>

  <rect x="830" y="24" width="274" height="90" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="967" y="58" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">1 · Fix for right now</text>
  <text x="967" y="88" text-anchor="middle" font-size="17" fill="#555">Stop the bleeding fast</text>

  <rect x="830" y="130" width="274" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="967" y="164" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">2 · Fix for never again</text>
  <text x="967" y="194" text-anchor="middle" font-size="17" fill="#555">Remove the root cause</text>
</svg>`;

/* SVG 2 — Shape 1: Real load (both rise) vs Blocking command (opposite directions). */
const blockingSvg = () => `<svg viewBox="0 0 1110 235" width="1110" height="235" font-family="Arial">
  <rect x="6" y="4" width="538" height="226" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="275" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Real high load: BOTH rise together</text>
  <line x1="62" y1="176" x2="516" y2="176" stroke="#555" stroke-width="2"/>
  <line x1="62" y1="54" x2="62" y2="176" stroke="#555" stroke-width="2"/>
  <path d="M74,158 L190,136 L330,104 L498,72" fill="none" stroke="#336791" stroke-width="4"/>
  <path d="M74,166 L190,158 L330,144 L498,124" fill="none" stroke="#e08a1e" stroke-width="4" stroke-dasharray="8 5"/>
  <text x="498" y="64" text-anchor="end" font-size="17" font-weight="700" fill="#336791">ops/s ↑</text>
  <text x="498" y="150" text-anchor="end" font-size="17" font-weight="700" fill="#b85a2b">latency ↑</text>
  <text x="275" y="212" text-anchor="middle" font-size="16" fill="#444">Redis is busy serving traffic — not stalled on one call</text>

  <rect x="566" y="4" width="538" height="226" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="835" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">Blocking O(N) command: OPPOSITE moves</text>
  <line x1="622" y1="176" x2="1076" y2="176" stroke="#555" stroke-width="2"/>
  <line x1="622" y1="54" x2="622" y2="176" stroke="#555" stroke-width="2"/>
  <rect x="780" y="54" width="124" height="121" fill="#c0392b" opacity=".12"/>
  <text x="842" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">KEYS user:*</text>
  <path d="M634,94 L778,94 L842,168 L906,94 L1060,94" fill="none" stroke="#336791" stroke-width="4"/>
  <path d="M634,160 L778,160 L842,88 L906,160 L1060,160" fill="none" stroke="#c0392b" stroke-width="4"/>
  <text x="636" y="84" font-size="16" font-weight="700" fill="#336791">ops/s ↓↓ (412)</text>
  <text x="916" y="126" font-size="16" font-weight="700" fill="#c0392b">latency ↑↑ (1204 ms)</text>
  <text x="835" y="212" text-anchor="middle" font-size="16" fill="#444">One O(N) call freezes the single thread for everyone else</text>
</svg>`;

/* SVG 3 — Shape 2: Memory wall tank & two maxmemory policies. */
const memorySvg = () => `<svg viewBox="0 0 1110 235" width="1110" height="235" font-family="Arial">
  <defs>
    <marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar2r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ar2o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <text x="160" y="24" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">3 common causes</text>
  <rect x="6" y="38" width="310" height="52" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="161" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Keys with no TTL (Lesson 2.2)</text>
  <rect x="6" y="102" width="310" height="52" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="161" y="134" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Unbounded collection (4.2, 8.2)</text>
  <rect x="6" y="166" width="310" height="52" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="161" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Growing cardinality (Lesson 5.5)</text>

  <line x1="320" y1="128" x2="366" y2="128" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar2)"/>

  <text x="477" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">maxmemory: 4.00G</text>
  <rect x="372" y="32" width="210" height="190" rx="12" fill="#fff" stroke="#404040" stroke-width="3"/>
  <rect x="375" y="36" width="204" height="183" rx="9" fill="#fde2e0"/>
  <line x1="375" y1="80" x2="579" y2="80" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="477" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">75% alert line</text>
  <text x="477" y="142" text-anchor="middle" font-size="30" font-weight="800" fill="#a52a1d">3.99G</text>
  <text x="477" y="172" text-anchor="middle" font-size="17" fill="#555">memory wall hit</text>

  <line x1="586" y1="86" x2="644" y2="62" stroke="#c0392b" stroke-width="3" marker-end="url(#ar2r)"/>
  <line x1="586" y1="168" x2="644" y2="178" stroke="#e08a1e" stroke-width="3" marker-end="url(#ar2o)"/>

  <rect x="650" y="12" width="454" height="100" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="670" y="42" font-size="19" font-weight="800" fill="#a52a1d">noeviction (loud — writes fail)</text>
  <text x="670" y="70" font-size="16" fill="#333" font-family="Menlo,monospace">Writes → (error) OOM   |  Reads → OK</text>
  <text x="670" y="96" font-size="16" fill="#555">Visible right away; existing keys stay intact</text>

  <rect x="650" y="124" width="454" height="100" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="670" y="154" font-size="19" font-weight="800" fill="#b85a2b">allkeys-* (silent — often worse)</text>
  <text x="670" y="182" font-size="16" fill="#333" font-family="Menlo,monospace">No errors · evicted_keys climbing ↑↑</text>
  <text x="670" y="208" font-size="16" fill="#555">Data vanishes quietly (eviction can wipe queues)</text>
</svg>`;

/* SVG 4 — Shape 3: Connection leak curve + real host breakdown. */
const connLeakSvg = () => `<svg viewBox="0 0 1110 235" width="1110" height="235" font-family="Arial">
  <rect x="6" y="4" width="538" height="226" rx="12" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <text x="275" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">connected_clients over day &amp; night</text>
  <line x1="56" y1="176" x2="520" y2="176" stroke="#555" stroke-width="2"/>
  <line x1="56" y1="48" x2="56" y2="176" stroke="#555" stroke-width="2"/>
  <line x1="56" y1="64" x2="520" y2="64" stroke="#c0392b" stroke-width="2" stroke-dasharray="7 5"/>
  <text x="518" y="56" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">maxclients: 10,000</text>
  <path d="M64,160 C96,160 104,132 136,132 C168,132 176,162 208,162 C240,162 248,128 282,128 C316,128 324,162 356,162 C388,162 398,130 434,130 C468,130 478,160 510,160" fill="none" stroke="#2f7d4f" stroke-width="3.5"/>
  <path d="M64,152 L140,136 L220,118 L305,96 L390,74 L438,66 L510,66" fill="none" stroke="#c0392b" stroke-width="4"/>
  <circle cx="438" cy="66" r="6" fill="#c0392b"/>
  <text x="275" y="212" text-anchor="middle" font-size="16" fill="#333"><tspan fill="#1f6b40" font-weight="700">Green:</tspan> falls overnight · <tspan fill="#c0392b" font-weight="700">Red:</tspan> only rises → 9,987</text>

  <rect x="566" y="4" width="538" height="226" rx="12" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="835" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">CLIENT LIST grouped by host</text>

  <text x="582" y="74" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">10.1.4.22 (unnamed)</text>
  <rect x="794" y="52" width="292" height="30" rx="5" fill="#c0392b"/>
  <text x="1076" y="73" text-anchor="end" font-size="16" font-weight="800" fill="#fff">8,214 (82%)</text>

  <text x="582" y="116" font-size="16" fill="#333" font-family="Menlo,monospace">10.1.4.23 api-worker</text>
  <rect x="794" y="94" width="44" height="30" rx="5" fill="#336791"/>
  <text x="848" y="115" font-size="16" font-weight="700" fill="#245077">1,204</text>

  <text x="582" y="158" font-size="16" fill="#333" font-family="Menlo,monospace">10.1.4.24 api-worker</text>
  <rect x="794" y="136" width="16" height="30" rx="5" fill="#336791"/>
  <text x="820" y="157" font-size="16" fill="#555">412</text>

  <text x="582" y="200" font-size="16" fill="#333" font-family="Menlo,monospace">10.1.4.25 reporting</text>
  <rect x="794" y="178" width="8" height="30" rx="5" fill="#336791"/>
  <text x="812" y="199" font-size="16" fill="#555">157</text>
</svg>`;

/* SVG 5 — Shape 4: Fork stall CoW 4 KB pages vs 2 MB Transparent Huge Pages. */
const forkSvg = () => `<svg viewBox="0 0 1110 225" width="1110" height="225" font-family="Arial">
  <defs>
    <marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
    <marker id="ar3r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="4" width="538" height="216" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="275" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">THP = never · 4 KB pages</text>
  <g stroke="#2f7d4f" stroke-width="2">
    <rect x="44" y="56" width="44" height="44" rx="5" fill="#fff"/><rect x="96" y="56" width="44" height="44" rx="5" fill="#e08a1e"/>
    <rect x="148" y="56" width="44" height="44" rx="5" fill="#fff"/><rect x="200" y="56" width="44" height="44" rx="5" fill="#fff"/>
  </g>
  <text x="144" y="122" text-anchor="middle" font-size="16" fill="#555">1 key written in 1 page</text>
  <line x1="258" y1="78" x2="342" y2="78" stroke="#404040" stroke-width="3" marker-end="url(#ar3)"/>
  <text x="300" y="68" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">CoW</text>
  <rect x="352" y="56" width="90" height="44" rx="6" fill="#2f7d4f"/>
  <text x="397" y="84" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">4 KB</text>
  <text x="275" y="166" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Normal fork: ~1 ms per GB</text>
  <text x="275" y="196" text-anchor="middle" font-size="16" fill="#555">Low copy-on-write overhead during RDB / AOF saves</text>

  <rect x="566" y="4" width="538" height="216" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="835" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">THP = always · 2 MB huge pages</text>
  <rect x="602" y="52" width="166" height="62" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="616" y="72" width="22" height="22" rx="3" fill="#e08a1e"/>
  <text x="702" y="89" text-anchor="middle" font-size="16" font-weight="700" fill="#333">1 tiny write</text>
  <line x1="776" y1="83" x2="862" y2="83" stroke="#c0392b" stroke-width="3.5" marker-end="url(#ar3r)"/>
  <text x="819" y="72" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">512×</text>
  <rect x="872" y="52" width="194" height="62" rx="8" fill="#c0392b"/>
  <text x="969" y="80" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">2 MB copied!</text>
  <text x="969" y="102" text-anchor="middle" font-size="16" fill="#fde2e0">whole huge page</text>
  <text x="835" y="166" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">1.84 s stall · 2.84 GB CoW</text>
  <text x="835" y="196" text-anchor="middle" font-size="16" fill="#555">SLOWLOG stays empty — whole process froze in fork()</text>
</svg>`;

/* SVG 6 — Shapes 5, 6 & 7: Three failures where every Redis metric is green. */
const greenThreeSvg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs><marker id="ar4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="6" y="4" width="1098" height="44" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="33" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Redis metrics: LOW latency · LOW ops/s · ZERO errors — ALL GREEN ✓</text>

  <rect x="6" y="60" width="354" height="250" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="183" y="92" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">5 · The stampede</text>
  <rect x="24" y="110" width="128" height="48" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="88" y="131" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Hot key</text>
  <text x="88" y="150" text-anchor="middle" font-size="16" fill="#c0392b">TTL = 0</text>
  <line x1="154" y1="120" x2="216" y2="115" stroke="#c0392b" stroke-width="2.1" marker-end="url(#ar4)"/>
  <line x1="154" y1="134" x2="216" y2="134" stroke="#c0392b" stroke-width="2.1" marker-end="url(#ar4)"/>
  <line x1="154" y1="148" x2="216" y2="153" stroke="#c0392b" stroke-width="2.1" marker-end="url(#ar4)"/>
  <rect x="222" y="110" width="120" height="48" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="282" y="140" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">DB on fire</text>
  <text x="183" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Redis sits idle</text>
  <text x="183" y="230" text-anchor="middle" font-size="16" fill="#444">DB spikes in a repeating</text>
  <text x="183" y="254" text-anchor="middle" font-size="16" fill="#444">cycle matching your TTL</text>
  <text x="183" y="290" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Lesson 6.3</text>

  <rect x="378" y="60" width="354" height="250" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="555" y="92" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">6 · Silently stale cache</text>
  <rect x="396" y="110" width="132" height="48" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="462" y="140" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">DB: v2 (new)</text>
  <text x="555" y="142" text-anchor="middle" font-size="24" font-weight="800" fill="#c0392b">≠</text>
  <rect x="582" y="110" width="132" height="48" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="648" y="140" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Cache: v1</text>
  <text x="555" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Race or lagging replica</text>
  <text x="555" y="230" text-anchor="middle" font-size="16" fill="#444">Users report old data;</text>
  <text x="555" y="254" text-anchor="middle" font-size="16" fill="#444">zero errors anywhere</text>
  <text x="555" y="290" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Lessons 6.4 &amp; 11.2</text>

  <rect x="750" y="60" width="354" height="250" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="927" y="92" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">7 · Stopped queue</text>
  <rect x="762" y="110" width="154" height="48" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="839" y="131" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">lag ↑ pending ↑</text>
  <text x="839" y="150" text-anchor="middle" font-size="16" fill="#555">XINFO GROUPS</text>
  <text x="934" y="142" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">✗</text>
  <rect x="952" y="110" width="136" height="48" rx="8" fill="#fff" stroke="#888" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="1020" y="131" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Workers</text>
  <text x="1020" y="150" text-anchor="middle" font-size="16" fill="#a52a1d">idle (mins)</text>
  <text x="927" y="192" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">List queue: blocked_clients:0</text>
  <text x="927" y="230" text-anchor="middle" font-size="16" fill="#444">Workers dead or wedged;</text>
  <text x="927" y="254" text-anchor="middle" font-size="16" fill="#444">no sweeper reclaims entries</text>
  <text x="927" y="290" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Lessons 4.1 &amp; 8.4</text>
</svg>`;

/* SVG 7 — Pitfall: 5-link Causal Chain. */
const causalChainSvg = () => `<svg viewBox="0 0 1110 205" width="1110" height="205" font-family="Arial">
  <defs>
    <marker id="ar5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar5r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <text x="97" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">ROOT (40m earlier)</text>
  <text x="1013" y="24" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">PAGES ON-CALL!</text>

  <rect x="2" y="38" width="190" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3.5"/>
  <text x="97" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1 · Memory</text>
  <text x="97" y="102" text-anchor="middle" font-size="16" fill="#333">Unbounded key</text>
  <text x="97" y="128" text-anchor="middle" font-size="16" fill="#555">fills the instance</text>

  <line x1="194" y1="97" x2="225" y2="97" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>

  <rect x="231" y="38" width="190" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="326" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2 · Eviction</text>
  <text x="326" y="102" text-anchor="middle" font-size="16" fill="#333">Pressure evicts</text>
  <text x="326" y="128" text-anchor="middle" font-size="16" fill="#555">hot cache entries</text>

  <line x1="423" y1="97" x2="454" y2="97" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>

  <rect x="460" y="38" width="190" height="118" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3 · Miss spike</text>
  <text x="555" y="102" text-anchor="middle" font-size="16" fill="#333">Cache miss rate</text>
  <text x="555" y="128" text-anchor="middle" font-size="16" fill="#555">jumps sharply</text>

  <line x1="652" y1="97" x2="683" y2="97" stroke="#b85a2b" stroke-width="3" marker-end="url(#ar5)"/>

  <rect x="689" y="38" width="190" height="118" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="784" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">4 · Stampede</text>
  <text x="784" y="102" text-anchor="middle" font-size="16" fill="#333">Requests flood</text>
  <text x="784" y="128" text-anchor="middle" font-size="16" fill="#555">the database</text>

  <line x1="881" y1="97" x2="912" y2="97" stroke="#c0392b" stroke-width="3" marker-end="url(#ar5r)"/>

  <rect x="918" y="38" width="190" height="118" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3.5"/>
  <text x="1013" y="72" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">5 · Pool errors</text>
  <text x="1013" y="102" text-anchor="middle" font-size="16" fill="#333">Connection pool</text>
  <text x="1013" y="128" text-anchor="middle" font-size="16" fill="#555">exhausted!</text>

  <text x="555" y="192" text-anchor="middle" font-size="17" font-weight="700" fill="#404040">The instance that filled up is the incident; connection errors were only the loudest link.</text>
</svg>`;

/* SVG 8 — 10-second Triage Decision Tree. */
const decisionTreeSvg = () => {
  const rows = [
    ['ops/s ↓↓ + SLOWLOG hit', '#1 Blocking command', '#c0392b'],
    ['SLOWLOG empty + fork', '#4 Fork stall', '#c0392b'],
    ['Writes OOM / evicted ↑', '#2 Memory wall', '#b85a2b'],
    ['clients → maxclients', '#3 Connection leak', '#b85a2b'],
    ['DB spikes on TTL cycle', '#5 Stampede', '#1f6b40'],
    ['Cache ≠ DB, zero errors', '#6 Stale cache', '#1f6b40'],
    ['lag ↑ pending ↑ idle', '#7 Stopped queue', '#1f6b40'],
  ];
  let s = `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">` +
    `<defs>` +
    `<marker id="ar6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>` +
    `<marker id="ar6r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>` +
    `<marker id="ar6o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>` +
    `<marker id="ar6g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>` +
    `</defs>`;
  s += `<rect x="4" y="108" width="192" height="96" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>` +
    `<text x="100" y="148" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Triage paste</text>` +
    `<text x="100" y="176" text-anchor="middle" font-size="16" fill="#555">Lesson 12.1</text>`;
  const mids = [
    [16, 'Latency spikes', 'hundreds of ms', '#c0392b', '#fdf0ee', 'ar6r', [26, 70]],
    [120, 'Errors / limits', 'OOM or rejected', '#e08a1e', '#fff7ef', 'ar6o', [114, 158]],
    [224, 'Redis GREEN ✓', 'low latency & ops', '#2f7d4f', '#f1f9f4', 'ar6g', [202, 246, 290]],
  ];
  mids.forEach(([y, t, sub, st, bg, mk, targets]) => {
    const cy = y + 36;
    s += `<line x1="196" y1="156" x2="246" y2="${cy}" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#ar6)"/>`;
    s += `<rect x="252" y="${y}" width="234" height="72" rx="10" fill="${bg}" stroke="${st}" stroke-width="2.5"/>`;
    s += `<text x="369" y="${y + 32}" text-anchor="middle" font-size="19" font-weight="800" fill="${st}">${t}</text>`;
    s += `<text x="369" y="${y + 56}" text-anchor="middle" font-size="16" fill="#555">${sub}</text>`;
    targets.forEach((ty) => {
      s += `<line x1="486" y1="${cy}" x2="548" y2="${ty}" stroke="${st}" stroke-width="2.2" marker-end="url(#${mk})"/>`;
    });
  });
  rows.forEach(([cond, name, m], i) => {
    const y = 8 + i * 44;
    s += `<rect x="554" y="${y}" width="552" height="36" rx="8" fill="#fff" stroke="${m}" stroke-width="2"/>`;
    s += `<text x="570" y="${y + 24}" font-size="16" fill="#333">${cond}</text>`;
    s += `<rect x="838" y="${y + 4}" width="262" height="28" rx="6" fill="${m}" opacity=".13"/>`;
    s += `<text x="969" y="${y + 24}" text-anchor="middle" font-size="17" font-weight="800" fill="${m}">${name}</text>`;
  });
  return s + '</svg>';
};

export const slides = lamDeck({ chuong: 'Chapter 12 — Diagnosing Redis', bai: '12.2' }, [
  {
    cover: true,
    t: 'Seven failure shapes,<br>and how to tell them apart',
    sub: 'Numeric signatures in ten seconds —<br>one fix for right now, another for never again.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    body: `
<ul>
<li>The <b>4 Redis-side failure shapes</b>: blocking, memory wall, leak, fork stall</li>
<li>The <b>3 green-metric shapes</b>: stampede, silently stale cache, stopped queue</li>
<li>Two fixes per incident: <b>right now</b> (stabilize) and <b>never again</b> (prevent)</li>
<li>How to trace a <b>causal chain</b> instead of patching only the loudest error</li>
<li>Core diagnostics: ${c('SLOWLOG')}, ${c('--memkeys')}, ${c('CLIENT LIST')}, ${c('LATENCY DOCTOR')}</li>
</ul>
${box('Why ten seconds?', 'Redis fails in a small number of ways, over and over, at every company. Each shape has a <b>numeric signature</b> that tells it apart from the others in about ten seconds.', 'lam')}`,
  },

  {
    t: 'Everyday example first: reading vital signs in the ER',
    body: `
${triageSvg()}
<p style="font-size:23px;margin:0">In an emergency room, ten different conditions arrive with the same sentence: “I feel awful.” Triage nurses read the <b>combination of vital signs</b> — never just the complaint — to separate them in seconds.</p>
${two(
  box('Diagnose by numbers', 'Users always report “the site is slow”. Pair latency with ops/s, memory, clients, and slowlog to name the exact shape.', 'lam'),
  box('Always two fixes', 'First <b>stabilize</b> the patient (kill the client, unlink the key, restart); then <b>cure</b> the cause (ACL, alerts, architecture).', 'xanh'),
)}`,
  },

  {
    t: 'The seven failure shapes at a glance',
    body: `
${bang(
  ['Shape', 'Where', '10-second numeric signature', 'Redis charts'],
  [
    ['1 · Blocking command', 'Redis', `Latency ↑↑ while ${c('ops/s')} <b>drops</b>`, '<span class="do">Red</span>'],
    ['2 · Memory wall', 'Redis', `Writes ${c('OOM')} (reads OK) or ${c('evicted_keys')} ↑`, '<span class="do">Red / Silent</span>'],
    ['3 · Connection leak', 'Redis', `${c('connected_clients')} only rises; ${c('rejected')} &gt; 0`, '<span class="do">Red</span>'],
    ['4 · Fork stall', 'Redis / OS', `Periodic multi-second stalls; empty ${c('SLOWLOG')}`, '<span class="do">Spiky</span>'],
    ['5 · Cache stampede', 'App design', 'DB spikes on a cycle matching TTL; Redis idle', '<span class="xanh">Green</span>'],
    ['6 · Silently stale cache', 'App design', 'Users report old data; zero errors anywhere', '<span class="xanh">Green</span>'],
    ['7 · Stopped queue', 'App design', `${c('lag')} ↑, ${c('pending')} ↑, consumers ${c('idle')} in mins`, '<span class="xanh">Green</span>'],
  ],
  { co: 19, crit: true, hl: [4, 5, 6] },
)}
${box('Notice the highlighted rows', 'Three of the seven shapes show <b>completely green Redis metrics</b> — which is why they take longest to diagnose.', 'lam')}`,
  },

  {
    t: 'Shape 1 · The blocking command: real output',
    body: `
${runRedis(
  `redis-cli --latency -i 3
redis-cli INFO stats | grep instantaneous_ops_per_sec
redis-cli SLOWLOG GET 3 | paste - - - - - -
redis-cli INFO commandstats | sort -t= -k4 -rn | head -3`,
  `min: 0, max: 1204, avg: 88.12 (411 samples)
instantaneous_ops_per_sec:412
1\t1755949214\t1204882\tKEYS user:*\t10.1.4.22:53114
cmdstat_keys:calls=41,usec=48291204,usec_per_call=1177834.24
cmdstat_hgetall:calls=1204,usec=1444800,usec_per_call=1200.00
cmdstat_get:calls=8804111,usec=17608222,usec_per_call=2.00`,
  { hlOut: [1, 2, 3, 4] },
)}
${two(
  box('Signature', `Max latency hit <b>1,204 ms</b> while ${c('instantaneous_ops_per_sec')} fell to <b>412</b>. Latency rising while throughput drops is the fingerprint.`, 'do2'),
  box('Culprit named in SLOWLOG', `${c('KEYS user:*')} took <b>1.20 s</b> from ${c('10.1.4.22:53114')}. Meanwhile ${c('GET')} averages <b>2 µs</b> — half a million times faster.`, 'lam'),
)}`,
  },

  {
    t: 'Shape 1 · Real load vs blocking — and the two fixes',
    body: `
${blockingSvg()}
<p style="font-size:21px;margin:0"><b>Common O(N) culprits</b> on collections that grew: ${c('KEYS')}, ${c('SMEMBERS')}, ${c('HGETALL')}, ${c('LRANGE 0 -1')}, exact ${c('XTRIM')}, or a looping Lua script (Lessons 2.3, 5.1, 7.3).</p>
${two(
  box('Right now', `The slowlog gives both the command <b>and</b> the client address. Kill it with ${c('CLIENT KILL ADDR')}, or stop the job running it.`, 'do2'),
  box('Never again', `Set ${c('-@dangerous')} and ${c('-@slow')} on the ACL user (10.3); use ${c('SCAN')} for ${c('KEYS')}, ${c('HMGET')} for ${c('HGETALL')}; alert on ${c('--latency')} above a few ms.`, 'xanh'),
)}`,
  },

  {
    t: 'Shape 2 · The memory wall: real output',
    body: `
${runRedis(
  `redis-cli INFO memory | grep -E "used_memory_human|maxmemory_human|maxmemory_policy"
redis-cli INFO stats  | grep -E "evicted_keys|expired_keys"
redis-cli SET probe 1
redis-cli --memkeys 2>/dev/null | tail -3`,
  `used_memory_human:3.99G
maxmemory_human:4.00G
maxmemory_policy:noeviction
evicted_keys:0
expired_keys:1204471
(error) OOM command not allowed when used memory > 'maxmemory'.
Biggest string found 'cache:report:2026-08' has 8912304 bytes
Biggest   hash found 'sess:archive' has 412880 bytes
Biggest   list found 'queue:dead' has 1204118 bytes`,
  { hlOut: [1, 2, 6, 7] },
)}
${box('What the numbers tell you', `Memory is at <b>3.99G / 4.00G</b> under ${c('noeviction')}: writes fail with <b>OOM</b> while reads still work perfectly. ${c('--memkeys')} immediately names the heaviest keys (${c('cache:report:2026-08')} at ~8.9 MB, ${c('queue:dead')} at ~1.2 MB).`, 'do2')}`,
  },

  {
    t: 'Shape 2 · Loud OOM vs silent eviction — two fixes',
    body: `
${memorySvg()}
${two(
  box('Right now', `Run ${c('--memkeys')} to find the culprit, then ${c('UNLINK')} it (non-blocking) or add a TTL. Raising ${c('maxmemory')} buys time only if the host has RAM and fork headroom (Lesson 9.1).`, 'do2'),
  box('Never again', `Alert on ${c('used_memory')} at <b>75%</b> of ${c('maxmemory')}, not 100%. Separate the <b>cache</b> instance from the <b>data</b> instance so eviction can never delete a queue (Lesson 9.2).`, 'xanh'),
)}`,
  },

  {
    t: 'Shape 3 · The connection leak: real output',
    body: `
${runRedis(
  `redis-cli INFO clients | grep -E "connected_clients|maxclients"
redis-cli INFO stats   | grep rejected_connections
redis-cli CLIENT LIST | awk '{print $2, $4}' | sed 's/addr=//;s/name=//' \\
  | awk '{split($1,a,":"); print a[1], $2}' | sort | uniq -c | sort -rn | head -4`,
  `connected_clients:9987
maxclients:10000
rejected_connections:41882
   8214 10.1.4.22 
   1204 10.1.4.23 api-worker
    412 10.1.4.24 api-worker
    157 10.1.4.25 reporting`,
  { hlOut: [1, 3, 4] },
)}
${two(
  box('Signature', `${c('connected_clients')} (<b>9,987</b>) hugs ${c('maxclients')} (<b>10,000</b>), ${c('rejected_connections')} is <b>41,882</b>, and the count never drops overnight when traffic drops.`, 'do2'),
  box('One pipeline names the host', `${c('uniq -c')} catches ${c('10.1.4.22')} holding <b>8,214 unnamed</b> connections — while every healthy service reports its name.`, 'lam'),
)}`,
  },

  {
    t: 'Shape 3 · Normal load vs leak — and the two fixes',
    body: `
${connLeakSvg()}
${two(
  box('Cause & right now', `Client per request, ${c('duplicate()')} in a handler, or subscriber reconnecting unclosed (1.5, 8.1). Clear with ${c('CLIENT KILL ADDR')} / ${c('MAXAGE')} (7.4), then <b>restart the service</b>.`, 'do2'),
  box('Never again', `Set a unique connection ${c('name')} per service so the next leak is a <b>one-minute diagnosis</b> via ${c('CLIENT LIST')}, and alert at <b>50% of maxclients</b> (Lesson 10.5).`, 'xanh'),
)}`,
  },

  {
    t: 'Shape 4 · The fork stall: real output',
    body: `
${runRedis(
  `redis-cli INFO stats | grep latest_fork_usec
redis-cli INFO persistence \\
  | grep -E "rdb_last_bgsave_time_sec|rdb_last_cow_size|aof_rewrite_in_progress"
redis-cli LATENCY LATEST
cat /sys/kernel/mm/transparent_hugepage/enabled`,
  `latest_fork_usec:1841204
rdb_last_bgsave_time_sec:14
rdb_last_cow_size:2841193472
aof_rewrite_in_progress:0
1) 1) "fork"
   2) (integer) 1755949214
   3) (integer) 1841
   4) (integer) 1841
[always] madvise never`,
  { hlOut: [1, 3, 5, 7, 9] },
)}
${box('Signature: periodic stalls with an EMPTY slowlog', `Periodic <b>1.84 s</b> spikes yet ${c('SLOWLOG')} is empty — the whole process froze in ${c('fork()')}. ${c('LATENCY LATEST')} confirms ${c('"fork" = 1841 ms')}; ${c('rdb_last_cow_size')} (~2.8 GB) shows heavy writes during saves.`, 'do2')}`,
  },

  {
    t: 'Shape 4 · Why THP turns fork() into a 1.8 s stall',
    body: `
${forkSvg()}
${steps([
  `<b>Fix the host persistently:</b> set THP to ${c('never')} and ${c('vm.overcommit_memory=1')} (Lesson 9.3).`,
  `<b>Offload snapshots:</b> move RDB/AOF backups to a <b>replica</b> so the primary never forks for them (Lesson 11.1).`,
  `<b>Tune snapshot frequency:</b> widen ${c('save')} points if snapshots run more often than your RPO requires.`,
])}
${box('Right now vs never again', `<b>Right now:</b> pause saves or shift backups off the primary to halt the stalls. <b>Never again:</b> disable THP persistently, set ${c('vm.overcommit_memory=1')}, and verify ${c('latest_fork_usec')} returns to ~1 ms/GB.`, 'xanh')}`,
  },

  {
    t: 'Shapes 5, 6 & 7 · The three that are NOT about Redis',
    body: `
${greenThreeSvg()}
${box('What all three have in common', '<b>Redis is fine; the design around it is not.</b> Because every Redis metric is green, teams look elsewhere in the stack first — making these the slowest incidents to diagnose (prevented in Chapters 6 &amp; 8).', 'lam')}`,
  },

  {
    t: 'Shapes 5–7 fixes: app design, not Redis config',
    body: `
<p style="font-size:22px;margin:0">Tuning ${c('redis.conf')} cannot solve any of these three — each requires changing <b>how the application reads, invalidates, or consumes</b>.</p>
${icards([
  [
    iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#e08a1e'),
    '5 · Stampede',
    `Add <b>TTL jitter</b>, <b>single-flight</b> coalescing, or <b>stale-while-revalidate</b> (Lesson 6.3). None of these is a Redis setting.`,
  ],
  [
    iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791'),
    '6 · Stale cache',
    `Reproduce by comparing the cached value to the DB (6.4, 11.2). Fix the race or lagging-replica fill — and keep a <b>bounded TTL</b>.`,
  ],
  [
    iconSvg('<rect x="3" y="4" width="18" height="4" rx="1"/><rect x="3" y="10" width="18" height="4" rx="1"/><rect x="3" y="16" width="18" height="4" rx="1"/>', '#c0392b'),
    '7 · Stopped queue',
    `Check ${c('XINFO GROUPS')} (${c('lag')}, ${c('pending')}, ${c('idle')}) or ${c('blocked_clients:0')} (4.1). Run a <b>sweeper</b> to reclaim wedged entries (8.4).`,
  ],
], 3, { fs: 19 })}
${two(
  box('What to monitor instead', 'Alert on <b>DB CPU &amp; cache miss rate</b>, <b>stream lag &amp; pending count</b>, and worker heartbeats — not just Redis CPU.', 'xanh'),
  box('Connected lesson · Node.js 12.2', 'See <b>Cache-aside: the pattern and its four betrayals</b> for stampedes and stale caches from the application side.', 'lam'),
)}`,
  },

  {
    t: 'Pitfall: stopping at the first plausible cause',
    body: `
${causalChainSvg()}
${vsd(
  `<p style="font-size:20px;margin:0"><b>Start at the loudest symptom</b></p><p style="font-size:19px;margin:6px 0 0">You get paged for connection pool errors, tune the pool, and close the ticket. Forty minutes later, the same unbounded key fills memory and triggers the cascade again.</p>`,
  `<p style="font-size:20px;margin:0"><b>Start at all the numbers</b></p><p style="font-size:19px;margin:6px 0 0">List <b>every anomaly</b> in the Lesson 12.1 triage paste before acting, ask which caused which, and document the <b>whole chain</b> — not just the last link.</p>`,
)}`,
  },

  {
    t: 'Your 10-second triage map & built-in doctor',
    body: `
${decisionTreeSvg()}
${two(
  box('LATENCY DOCTOR', `Redis reads its own latency history and explains the stall in plain English — requires <span style="white-space:nowrap">${c('latency-monitor-threshold')}</span> set.`, 'lam'),
  box('Official Redis catalogue', '<b>Latency troubleshooting</b> (redis.io) documents slow commands, forks, swap, THP, network, and expires — the reference behind most of this lesson.', 'xanh'),
)}`,
  },

  {
    t: 'Cheat sheet: right now vs never again',
    body: `
${bang(
  ['Shape', 'Fix for right now', 'Fix for never again'],
  [
    ['1 · Blocking', `${c('CLIENT KILL ADDR')} / stop offending job`, `ACL ${c('-@dangerous -@slow')}, ${c('SCAN')}, ${c('HMGET')}, ${c('--latency')} alert`],
    ['2 · Memory wall', `${c('--memkeys')} → ${c('UNLINK')} or set TTL`, `Alert at <b>75%</b> ${c('maxmemory')}; separate cache &amp; data instances`],
    ['3 · Conn leak', `${c('CLIENT KILL ADDR')} / ${c('MAXAGE')} + restart service`, `Set per-service client ${c('name')}; alert at <b>50%</b> ${c('maxclients')}`],
    ['4 · Fork stall', 'Move backups off primary / pause saves', `THP ${c('never')}, ${c('vm.overcommit_memory=1')}, widen ${c('save')}`],
    ['5 · Stampede', 'Protect / shed load on the database', 'TTL jitter, single-flight, stale-while-revalidate'],
    ['6 · Stale cache', 'Compare cache vs DB &amp; invalidate bad keys', 'Fix invalidation race / replica lag; bound with TTL'],
    ['7 · Stopped queue', 'Restart dead or wedged workers', `Add sweeper (8.4); alert on ${c('lag')}, ${c('pending')}, ${c('blocked_clients')}`],
  ],
  { co: 18, crit: true },
)}
${box('Two fixes, two tickets', 'First stabilize production so users recover; then ship the permanent prevention before closing the incident.', 'xanh')}`,
  },

  {
    t: 'Mini exercise: name the shape & trace the chain',
    body: `
<p style="font-size:22px;margin:0">Diagnose three real-world metric pastes from one on-call shift before revealing the solution.</p>
${two(
  box('Incident triage pastes', `<ul style="font-size:20px;margin:4px 0 0">
<li><b>A:</b> Latency 1,200 ms, ${c('ops/s')} dropped to 412</li>
<li><b>B:</b> Periodic 1.8 s freezes, ${c('SLOWLOG')} empty</li>
<li><b>C:</b> ${c('used_memory')} at 99% (${c('allkeys-lru')}), ${c('evicted_keys')} climbing, DB CPU spiking, app logs <i>connection pool exhausted</i></li>
</ul>`, 'lam'),
  steps([
    'Name the failure shape in <b>A</b> and in <b>B</b>.',
    'In <b>C</b>, write the <b>causal chain</b> from root cause to page.',
    'What is the <b>first command</b> you run to fix <b>C</b>?',
  ]),
)}
${box('Solution', `<b>A)</b> <b>#1 Blocking command</b> (ops/s drops while latency spikes). <b>B)</b> <b>#4 Fork stall</b> (confirm with ${c('LATENCY LATEST')} &amp; THP). <b>C)</b> Chain: <b>memory wall → eviction → cache misses → DB stampede → connection pool exhausted</b>. Run ${c('redis-cli --memkeys')} to find the unbounded key before touching the pool!`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>How do you tell a <b>blocking command</b> apart from <b>real high traffic</b> in ten seconds?</li>
<li>Why can hitting ${c('maxmemory')} under an ${c('allkeys-*')} policy be <b>worse</b> than getting ${c('OOM')} under ${c('noeviction')}?</li>
<li>Which <b>three</b> failure shapes show completely green Redis metrics — and why do they take longest to resolve?</li>
</ol>
${box('Answers', `1) Real load raises latency and ${c('instantaneous_ops_per_sec')} <b>together</b>; a blocking command raises latency while ${c('ops/s')} <b>drops</b>. 2) With ${c('allkeys-*')}, zero errors appear while ${c('evicted_keys')} climbs and keys silently vanish (even deleting queues). 3) <b>Stampede</b>, <b>silently stale cache</b>, and <b>stopped queue</b> — green Redis charts send teams looking elsewhere before checking app design.`, 'xanh')}`,
  },

  {
    t: 'Summary & key terms',
    body: `
${two(
  `<ul style="font-size:21px">
<li><b>Numbers beat reports:</b> latency ↑ + ops/s ↓ = blocking; spikes + empty slowlog = fork; rising clients = leak; ${c('OOM')} + reads OK = memory wall</li>
<li><b>3 green-metric shapes:</b> stampede, stale cache, stopped queue — the bug is in app design</li>
<li><b>Two fixes every time:</b> one for <i>right now</i>, one for <i>never again</i></li>
<li><b>Trace the whole chain:</b> the loud error at the end is rarely the root cause</li>
</ul>`,
  tbl(
    ['Term', 'Signature'],
    [
      ['<b>Blocking command</b>', 'Latency ↑ while ops/s ↓ (O(N))'],
      ['<b>Memory wall</b>', 'Writes OOM or silent evictions'],
      ['<b>Connection leak</b>', 'Clients only rise; rejected &gt; 0'],
      ['<b>Fork stall</b>', 'Periodic stalls; empty slowlog'],
      ['<b>Stampede</b>', 'Redis idle; DB spikes on TTL'],
      ['<b>Causal chain</b>', 'Findings link; fix the first one'],
    ],
  ),
  'r46',
)}
${box('Practice: name the shape', 'Seven metric pastes (one per shape) + one 3-finding causal chain on Code Lab — <b>cuongthai.com/code-lab/redis</b>', 'lam')}`,
  },
]);
