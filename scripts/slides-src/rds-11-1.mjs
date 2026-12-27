/**
 * rds-11-1 — Redis · Chapter 11 · Lesson 11.1 "Replication: how a replica catches up and stays up" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 11 · Lesson 11.1). Mọi lệnh và output đều lấy nguyên từ bài web (chạy thật).
 */
import { lamDeck, term, runRedis, bang, two, box, steps, icards, iconSvg, vsd, c } from './_rds-chung.mjs';

export const deck = {
  key: 'rds-11-1',
  code: 'RDS 11.1',
  title: 'Replication: how a replica catches up and stays up',
  sub: 'REPLICAOF · PSYNC · backlog · diskless · chained',
};

const zm = (h, z = 0.94) => `<div style="zoom:${z};display:flex;flex-direction:column;gap:10px">${h}</div>`;

/* SVG 1 — Everyday analogy: two clerks, one ledger. */
const svgLedger = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs>
    <marker id="ar-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="ar-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="ar-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <rect x="12" y="20" width="286" height="205" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="155" y="70" text-anchor="middle" font-size="40">📒</text>
  <text x="155" y="108" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Main clerk (Primary)</text>
  <text x="155" y="136" text-anchor="middle" font-size="17" fill="#555">writes every new order</text>
  <rect x="28" y="156" width="254" height="50" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="155" y="178" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">Sticky pad (backlog)</text>
  <text x="155" y="198" text-anchor="middle" font-size="16" fill="#666">keeps the latest lines</text>

  <rect x="812" y="20" width="286" height="205" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="955" y="70" text-anchor="middle" font-size="40">📗</text>
  <text x="955" y="108" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Copy clerk (Replica)</text>
  <text x="955" y="136" text-anchor="middle" font-size="17" fill="#555">holds a live copy</text>
  <rect x="828" y="156" width="254" height="50" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="955" y="178" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Read-only by default</text>
  <text x="955" y="198" text-anchor="middle" font-size="16" fill="#666">writes blocked by default</text>

  <line x1="302" y1="52" x2="806" y2="52" stroke="#c0392b" stroke-width="3.5" marker-end="url(#ar-r)"/>
  <rect x="342" y="24" width="426" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="47" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">1. Join: photocopy the whole book</text>
  <text x="555" y="69" text-anchor="middle" font-size="16" fill="#555">= Full sync (heavy, pauses copyist)</text>

  <line x1="302" y1="124" x2="806" y2="124" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#ar-g)"/>
  <rect x="342" y="96" width="426" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="555" y="119" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">2. Stay up: stream every new line</text>
  <text x="555" y="141" text-anchor="middle" font-size="16" fill="#555">= Live write stream (fast &amp; cheap)</text>

  <line x1="302" y1="196" x2="806" y2="196" stroke="#e08a1e" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#ar-o)"/>
  <rect x="332" y="168" width="446" height="54" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="191" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">3. Brief break: copy from sticky pad</text>
  <text x="555" y="213" text-anchor="middle" font-size="16" fill="#555">Back soon → Partial · Gone too long → Full</text>

  <text x="555" y="268" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">Every Redis replica goes through the same three jobs: catch up, stay up, and recover after a blip.</text>
</svg>`;

/* SVG 2 — Redis replication architecture + offset lag ruler. */
const svgArch = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="ar-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ar-g2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="34" width="150" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="83" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Writers</text>
  <text x="83" y="102" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">SET k hello</text>

  <line x1="160" y1="82" x2="218" y2="82" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#ar-b)"/>

  <rect x="224" y="16" width="278" height="132" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="363" y="52" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Primary (:6379)</text>
  <text x="363" y="84" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">role:master</text>
  <text x="363" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">master_repl_offset:1204</text>

  <line x1="504" y1="82" x2="646" y2="82" stroke="#b85a2b" stroke-width="4" marker-end="url(#ar-b)"/>
  <text x="575" y="66" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">write stream</text>
  <text x="575" y="108" text-anchor="middle" font-size="16" fill="#666">(async)</text>

  <rect x="652" y="16" width="278" height="132" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="791" y="52" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Replica (:6380)</text>
  <text x="791" y="84" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">role:slave · read-only</text>
  <text x="791" y="114" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">slave_repl_offset:1204</text>

  <line x1="990" y1="82" x2="936" y2="82" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#ar-g2)"/>

  <rect x="992" y="34" width="110" height="96" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1047" y="72" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Reads</text>
  <text x="1047" y="102" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">GET k</text>

  <rect x="95" y="176" width="920" height="84" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="210" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Lag in bytes  =  master_repl_offset  −  slave_repl_offset</text>
  <text x="555" y="242" text-anchor="middle" font-size="18" fill="#555">1204 − 1204 = 0 bytes behind  ·  the most direct measure of how far behind a replica is</text>
</svg>`;

/* SVG 3 — 4-step full sync sequence diagram. */
const svgFullSync = () => `<svg viewBox="0 0 1110 342" width="1110" height="342" font-family="Arial">
  <defs>
    <marker id="fs-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="fs-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="fs-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="65" y="6" width="230" height="46" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="180" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Replica (:6380)</text>
  <rect x="815" y="6" width="230" height="46" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="930" y="36" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Primary (:6379)</text>

  <line x1="180" y1="54" x2="180" y2="334" stroke="#bfbfbf" stroke-width="3" stroke-dasharray="6 5"/>
  <line x1="930" y1="54" x2="930" y2="334" stroke="#bfbfbf" stroke-width="3" stroke-dasharray="6 5"/>

  <!-- Step 1 -->
  <circle cx="212" cy="86" r="15" fill="#336791"/><text x="212" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">1</text>
  <line x1="234" y1="86" x2="922" y2="86" stroke="#336791" stroke-width="3.5" marker-end="url(#fs-b)"/>
  <text x="575" y="76" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">PSYNC &lt;replid&gt; &lt;offset&gt;   →   Primary replies +FULLRESYNC</text>
  <text x="575" y="109" text-anchor="middle" font-size="16" fill="#666">Unknown ID or missed bytes no longer in backlog → cannot do partial resync</text>

  <!-- Step 2 -->
  <rect x="500" y="124" width="590" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <circle cx="528" cy="153" r="15" fill="#c0392b"/><text x="528" y="159" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">2</text>
  <text x="554" y="148" font-size="18" font-weight="800" fill="#a52a1d">Primary forks &amp; produces an RDB snapshot</text>
  <text x="554" y="171" font-size="16" fill="#555">Same fork + CoW memory spike as BGSAVE (Lesson 9.3)</text>

  <!-- Step 3 -->
  <circle cx="898" cy="218" r="15" fill="#e08a1e"/><text x="898" y="224" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">3</text>
  <line x1="876" y1="218" x2="188" y2="218" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#fs-o)"/>
  <text x="535" y="207" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Streams RDB  +  queues live writes in replica output buffer</text>
  <text x="535" y="241" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">client-output-buffer-limit replica 256mb 64mb 60</text>

  <!-- Step 4 -->
  <rect x="20" y="264" width="560" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <circle cx="48" cy="295" r="15" fill="#2f7d4f"/><text x="48" y="301" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">4</text>
  <text x="76" y="289" font-size="18" font-weight="800" fill="#1f6b40">Replica flushes old data &amp; loads RDB (-LOADING)</text>
  <text x="76" y="313" font-size="16" fill="#555">Unavailable while loading · then streams live writes</text>
  <line x1="924" y1="295" x2="588" y2="295" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#fs-g)"/>
  <text x="756" y="285" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">buffered writes → live stream</text>
</svg>`;

/* SVG 4 — Output buffer death spiral + loading trade-off. */
const svgLoop = () => `<svg viewBox="0 0 1110 268" width="1110" height="268" font-family="Arial">
  <defs>
    <marker id="lp-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="lp-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Left panel: death spiral -->
  <rect x="6" y="6" width="620" height="256" rx="14" fill="#fffaf5" stroke="#e3c9ae" stroke-width="2"/>
  <text x="316" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">The output-buffer sync loop (write-heavy + slow link)</text>

  <rect x="24" y="48" width="256" height="74" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="152" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. FULLRESYNC</text>
  <text x="152" y="104" text-anchor="middle" font-size="16" fill="#555">Primary forks &amp; sends RDB</text>

  <line x1="282" y1="85" x2="342" y2="85" stroke="#b85a2b" stroke-width="3" marker-end="url(#lp-o)"/>

  <rect x="348" y="48" width="260" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="478" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">2. Writes pile up</text>
  <text x="478" y="104" text-anchor="middle" font-size="16" fill="#555">Queued in replica buffer</text>

  <line x1="478" y1="124" x2="478" y2="164" stroke="#c0392b" stroke-width="3" marker-end="url(#lp-r)"/>

  <rect x="348" y="170" width="260" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="478" y="200" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">3. Limit exceeded</text>
  <text x="478" y="226" text-anchor="middle" font-size="16" fill="#555">&gt;256 MB or &gt;64 MB / 60s</text>

  <line x1="346" y1="207" x2="286" y2="207" stroke="#c0392b" stroke-width="3" marker-end="url(#lp-r)"/>

  <rect x="24" y="170" width="256" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="152" y="200" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">4. Replica dropped</text>
  <text x="152" y="226" text-anchor="middle" font-size="16" fill="#555">Restarts from Step 1!</text>

  <line x1="152" y1="168" x2="152" y2="128" stroke="#c0392b" stroke-width="3" stroke-dasharray="5 4" marker-end="url(#lp-r)"/>
  <text x="170" y="153" font-size="16" font-weight="800" fill="#c0392b">forks again!</text>

  <!-- Right panel: loading choices -->
  <rect x="650" y="6" width="454" height="118" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="672" y="38" font-size="18" font-weight="800" fill="#b85a2b">Default: repl-diskless-load disabled</text>
  <text x="672" y="68" font-size="16" fill="#404040">• Flushes old data, answers -LOADING</text>
  <text x="672" y="96" font-size="16" fill="#a52a1d">• Failed sync leaves an empty replica</text>

  <rect x="650" y="144" width="454" height="118" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="672" y="176" font-size="18" font-weight="800" fill="#1f6b40">Fallback: repl-diskless-load swapdb</text>
  <text x="672" y="206" font-size="16" fill="#404040">• Keeps old dataset in RAM as fallback</text>
  <text x="672" y="234" font-size="16" fill="#b85a2b">• Price: holds TWO datasets at once</text>
</svg>`;

/* SVG 5 — Backlog ring buffer & partial vs full resync decision. */
const svgBacklog = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="bk-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="bk-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="bk-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Ring buffer -->
  <text x="195" y="22" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">newest writes overwrite oldest ↻</text>
  <circle cx="195" cy="154" r="96" fill="#fffaf5" stroke="#e08a1e" stroke-width="28"/>
  <circle cx="195" cy="154" r="96" fill="none" stroke="#b85a2b" stroke-width="28" stroke-dasharray="150 460" stroke-dashoffset="40"/>
  <circle cx="195" cy="154" r="82" fill="#fff"/>
  <text x="195" y="138" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Backlog</text>
  <text x="195" y="166" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">1 MB default</text>
  <text x="195" y="190" text-anchor="middle" font-size="16" fill="#666">ring buffer</text>
  <text x="195" y="294" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">At 1 MB/s writes → covers ~1 second!</text>

  <line x1="312" y1="154" x2="394" y2="154" stroke="#336791" stroke-width="3.5" marker-end="url(#bk-b)"/>

  <!-- Decision box -->
  <rect x="400" y="102" width="232" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="516" y="136" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Replica reconnects</text>
  <text x="516" y="164" text-anchor="middle" font-size="17" fill="#404040">Are missed bytes</text>
  <text x="516" y="188" text-anchor="middle" font-size="17" fill="#404040">still in the ring?</text>

  <!-- YES branch -->
  <path d="M632,132 L708,82" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#bk-g)"/>
  <text x="662" y="92" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">YES</text>
  <rect x="714" y="22" width="384" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="906" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Partial resync (cheap)</text>
  <text x="906" y="84" text-anchor="middle" font-size="17" fill="#404040">Sends only the gap (hundreds of KB)</text>
  <text x="906" y="114" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#2f7d4f">no fork · sync_partial_ok++</text>

  <!-- NO branch -->
  <path d="M632,176 L708,226" stroke="#c0392b" stroke-width="3.5" marker-end="url(#bk-r)"/>
  <text x="662" y="228" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">NO</text>
  <rect x="714" y="172" width="384" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="906" y="204" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Full resync (expensive)</text>
  <text x="906" y="234" text-anchor="middle" font-size="17" fill="#404040">e.g. gone 20s at 1 MB/s write rate</text>
  <text x="906" y="264" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#c0392b">fork + RDB + -LOADING · sync_full++</text>
</svg>`;

/* SVG 6 — Disk-based vs Diskless sync + 5s fleet batching. */
const svgDiskless = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="dl-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="dl-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Top: disk-based -->
  <rect x="8" y="6" width="1094" height="114" rx="12" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="28" y="34" font-size="18" font-weight="800" fill="#a52a1d">Disk-based (old default): touches primary disk twice</text>
  <rect x="28" y="48" width="200" height="56" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="128" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Primary fork()</text>
  <line x1="230" y1="76" x2="280" y2="76" stroke="#c0392b" stroke-width="3" marker-end="url(#dl-r)"/>
  <rect x="286" y="48" width="225" height="56" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="398" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Write RDB to disk</text>
  <line x1="513" y1="76" x2="563" y2="76" stroke="#c0392b" stroke-width="3" marker-end="url(#dl-r)"/>
  <rect x="569" y="48" width="245" height="56" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="691" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Needs extra disk space</text>
  <line x1="816" y1="76" x2="866" y2="76" stroke="#c0392b" stroke-width="3" marker-end="url(#dl-r)"/>
  <rect x="872" y="48" width="210" height="56" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="977" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Read → Replica</text>

  <!-- Bottom: diskless -->
  <rect x="8" y="136" width="1094" height="164" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="28" y="166" font-size="19" font-weight="800" fill="#1f6b40">Diskless sync (default since Redis 7.0): streams straight to sockets</text>

  <rect x="28" y="186" width="210" height="92" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="133" y="224" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Primary fork()</text>
  <text x="133" y="254" text-anchor="middle" font-size="16" fill="#555">1 forked child</text>

  <line x1="240" y1="232" x2="294" y2="232" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#dl-g)"/>

  <rect x="300" y="186" width="296" height="92" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="448" y="220" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Batch delay: wait 5 s</text>
  <text x="448" y="248" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">repl-diskless-sync-delay 5</text>
  <text x="448" y="270" text-anchor="middle" font-size="16" fill="#666">fleet shares 1 fork + 1 stream</text>

  <line x1="598" y1="232" x2="736" y2="232" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="668" y="218" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">direct socket</text>
  <text x="668" y="256" text-anchor="middle" font-size="16" fill="#555">zero disk file</text>

  <line x1="736" y1="232" x2="808" y2="188" stroke="#2f7d4f" stroke-width="3" marker-end="url(#dl-g)"/>
  <line x1="736" y1="232" x2="808" y2="232" stroke="#2f7d4f" stroke-width="3" marker-end="url(#dl-g)"/>
  <line x1="736" y1="232" x2="808" y2="276" stroke="#2f7d4f" stroke-width="3" marker-end="url(#dl-g)"/>

  <rect x="814" y="170" width="268" height="34" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="948" y="193" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Replica 1</text>
  <rect x="814" y="215" width="268" height="34" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="948" y="238" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Replica 2</text>
  <rect x="814" y="260" width="268" height="34" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="948" y="283" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Replica 3 … (1 fork)</text>
</svg>`;

/* SVG 7 — Chained replication topology + cascade warning. */
const svgChain = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="ch-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="ch-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="16" y="64" width="246" height="114" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="139" y="102" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Primary (:6379)</text>
  <text x="139" y="132" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">forks ONCE only</text>
  <text x="139" y="158" text-anchor="middle" font-size="16" fill="#555">for the whole chain</text>

  <line x1="264" y1="121" x2="394" y2="121" stroke="#b85a2b" stroke-width="4" marker-end="url(#ch-b)"/>
  <text x="329" y="108" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">1 stream</text>

  <rect x="400" y="64" width="256" height="114" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="528" y="100" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Replica A (:6380)</text>
  <text x="528" y="130" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#404040">role:slave</text>
  <text x="528" y="156" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">connected_slaves:1+</text>

  <line x1="658" y1="100" x2="778" y2="62" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#ch-g)"/>
  <line x1="658" y1="142" x2="778" y2="180" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#ch-g)"/>

  <rect x="784" y="14" width="310" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="939" y="48" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Sub-replica B (:6381)</text>
  <text x="939" y="78" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">REPLICAOF 127.0.0.1 6380</text>

  <rect x="784" y="134" width="310" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="939" y="168" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Sub-replica C (:6382)</text>
  <text x="939" y="198" text-anchor="middle" font-size="16" fill="#555">Extra reads · cross-region hop</text>

  <text x="555" y="252" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">⚠ Trade-off: latency stacks down the chain — and a full sync at :6380 cascades to every node below it.</text>
</svg>`;

/* SVG 8 — Memory headroom bar chart: 85% peak OOM vs 60-70% safe rule. */
const svgRam = () => `<svg viewBox="0 0 1110 216" width="1110" height="216" font-family="Arial">
  <!-- 100% ceiling line drawn behind bars so it never strikes through labels -->
  <line x1="820" y1="4" x2="820" y2="176" stroke="#404040" stroke-width="3" stroke-dasharray="7 5"/>

  <!-- Danger bar -->
  <text x="10" y="55" font-size="19" font-weight="800" fill="#a52a1d">85% RAM (peak)</text>
  <rect x="220" y="24" width="510" height="50" rx="6" fill="#336791"/>
  <text x="475" y="56" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">Dataset (~85% RAM)</text>
  <rect x="732" y="24" width="122" height="50" rx="6" fill="#e08a1e"/>
  <text x="793" y="56" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">fork CoW</text>
  <rect x="856" y="24" width="154" height="50" rx="6" fill="#c0392b"/>
  <text x="933" y="56" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">output buffer</text>
  <text x="1024" y="56" font-size="21" font-weight="800" fill="#c0392b">OOM!</text>

  <!-- Safe bar -->
  <text x="10" y="140" font-size="19" font-weight="800" fill="#1f6b40">60% RAM (quiet)</text>
  <rect x="220" y="109" width="360" height="50" rx="6" fill="#336791"/>
  <text x="400" y="141" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">Dataset (60% RAM)</text>
  <rect x="582" y="109" width="70" height="50" rx="6" fill="#e08a1e"/>
  <text x="617" y="141" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">CoW</text>
  <rect x="654" y="109" width="56" height="50" rx="6" fill="#2f7d4f"/>
  <text x="682" y="141" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">buf</text>
  <rect x="712" y="109" width="108" height="50" rx="6" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="766" y="141" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">headroom</text>

  <!-- Bottom axis labels -->
  <text x="820" y="201" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">100% RAM / maxmemory</text>
  <text x="220" y="201" font-size="16" fill="#a52a1d" font-weight="700">20 GB dataset + slow link → multi-GB output buffer</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 11 — Scaling', bai: '11.1' }, [
  {
    cover: true,
    t: 'Replication: how a replica<br>catches up and stays up',
    sub: 'REPLICAOF · PSYNC · backlog · diskless · chained —<br>what happens in the seconds after one command.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    body: `${steps([
      '<b>One-command setup</b> — ' + c('REPLICAOF') + ', ' + c('INFO replication') + ', read-only mode, and offset lag',
      '<b>The cost of full sync</b> — ' + c('PSYNC') + ', fork CoW spike, output buffers, and ' + c('-LOADING'),
      '<b>Partial vs full resync</b> — why the 1 MB default ' + c('repl_backlog_size') + ' breaks under load',
      '<b>Diskless &amp; chained replicas</b> — socket streaming, 5s batching, and replica-of-a-replica',
      '<b>Production habits</b> — the 60–70% RAM rule, backups on a replica, and ' + c('@dangerous') + ' security',
    ])}
${box('Why this lesson matters', 'Setting up a replica takes a single command. Understanding what happens in the seconds after — and when the link breaks — separates a replica that helps from one that causes an outage.', 'lam')}`,
  },

  {
    t: 'Everyday example first: two clerks, one ledger',
    body: `${svgLedger()}
${two(
  box('When a replica helps', 'Offloads read traffic, runs <b>BGSAVE</b> backups off the primary, and keeps a warm copy ready.', 'xanh'),
  box('When a replica hurts', 'Photocopying a giant book during peak hour (a full sync) can overload the primary itself.', 'do2')
)}`,
  },

  {
    t: 'What Redis replication is',
    body: `${svgArch()}
<p style="font-size:22px;margin:0">A Redis replica is a second server holding a copy of the primary’s data and applying every write the primary applies.</p>
${two(
  box('Asynchronous stream', 'The primary answers the writer immediately and streams writes to replicas in the background.', 'lam'),
  box('Why it matters in real apps', 'When multiple API instances share one Redis for rate limits and idempotency (<b>API Design 12.4</b>), losing it breaks shared truth.', '')
)}`,
  },

  {
    t: 'Making a replica — one command',
    body: `${runRedis(`# On the replica
redis-cli -p 6380 REPLICAOF 127.0.0.1 6379
redis-cli -p 6380 INFO replication`, `OK
# Replication
role:slave
master_host:127.0.0.1
master_port:6379
master_link_status:up
master_last_io_seconds_ago:1
master_sync_in_progress:0
slave_read_repl_offset:1204
slave_repl_offset:1204
slave_priority:100
slave_read_only:1`, { hl: [2], hlOut: [6, 7, 10, 12] })}
${box('Instant runtime switch', `${c('REPLICAOF')} takes effect immediately — no restart, no coordination. ${c('REPLICAOF NO ONE')} promotes a replica back to a primary while keeping all its current data.`, 'xanh')}`,
  },

  {
    t: 'Checking the primary — and read-only enforcement',
    body: `${zm(runRedis(`# On the primary
redis-cli -p 6379 INFO replication | head -8
redis-cli -p 6379 SET k hello
redis-cli -p 6380 GET k
redis-cli -p 6380 SET k other`, `# Replication
role:master
connected_slaves:1
slave0:ip=127.0.0.1,port=6380,state=online,offset=1204,lag=0
master_failover_state:no-failover
master_replid:8f2a1c04b9e7d3f6a5c8b2e1d9b0a4c7b3e6d1f2
master_repl_offset:1204
second_repl_offset:-1
OK
"hello"
(error) READONLY You can't write against a read only replica.`, { hl: [3, 4, 5], hlOut: [4, 7, 10, 11] }), 0.94)}
${box('Keep replica-read-only yes', 'You can turn read-only off, and almost never should: writes to a replica are local only, invisible to the primary, and <b>silently destroyed</b> by the next resync.', 'do2')}`,
  },

  {
    t: 'Five rules from INFO replication',
    body: `${bang(
      ['Field / Command', 'What it means', 'Operational rule'],
      [
        [c('REPLICAOF') + ' / ' + c('NO ONE'), 'Runtime role switch; ' + c('NO ONE') + ' promotes keeping data', 'Remove ' + c('@dangerous') + ' from app users (Lesson 10.3)'],
        [c('slave_read_only:1'), c('replica-read-only yes') + ' blocks writes on replica', 'Never disable — local writes vanish on resync'],
        [c('master_link_status'), c('up') + ' healthy · ' + c('down') + ' syncing or disconnected', 'Alert with ' + c('master_last_io_seconds_ago') + ' (30s = stale)'],
        [c('*_repl_offset'), 'Byte position in the write stream (' + c('1204') + ')', 'Primary offset − replica offset = lag in <b>bytes</b>'],
        [c('masterauth') + ' / ' + c('masteruser'), 'Primary auth &amp; ACL credentials set on replica', 'Missing auth → silent infinite retry, ' + c('link_status:down')],
      ],
      { co: 19, crit: true }
    )}
${box('Silent auth failure trap', `If the primary requires auth or ACLs and the replica lacks credentials, it retries forever with ${c('master_link_status:down')} and a log line nobody reads.`, 'do2')}`,
  },

  {
    t: 'Full sync: what those first seconds cost',
    body: `${svgFullSync()}
${box('A capacity event, not a config change', '“Just add a replica” is never free: the primary forks with a copy-on-write memory spike and buffers writes while serving live traffic.', 'do2')}`,
  },

  {
    t: 'Output buffer limits & loading trade-offs',
    body: `${svgLoop()}
${box('Reading the replica buffer limit', `${c('client-output-buffer-limit replica 256mb 64mb 60')} disconnects the replica immediately at <b>256 MB</b> (hard limit), or if it stays over <b>64 MB</b> for <b>60 seconds</b> (soft limit) — forcing Step 1 to start over.`, 'lam')}`,
  },

  {
    t: 'Inspecting sync config and counters',
    body: `${zm(runRedis(`redis-cli CONFIG GET repl-diskless-sync repl-diskless-sync-delay repl-diskless-load
redis-cli CONFIG GET client-output-buffer-limit | tail -1
redis-cli INFO stats | grep -E "sync_full|sync_partial_ok|sync_partial_err"
redis-cli INFO replication | grep -E "master_repl_offset|repl_backlog_size|repl_backlog_histlen"`, `1) "repl-diskless-sync"
2) "yes"
3) "repl-diskless-sync-delay"
4) "5"
5) "repl-diskless-load"
6) "disabled"
normal 0 0 0 slave 268435456 67108864 60 pubsub 33554432 8388608 60
sync_full:3
sync_partial_ok:41
sync_partial_err:0
master_repl_offset:184203912
repl_backlog_size:1048576
repl_backlog_histlen:1048576`, { hl: [3, 4], hlOut: [7, 8, 9, 12] }), 0.9)}
${box('Spot the bottleneck in this real output', `${c('repl_backlog_size:1048576')} is only <b>1 MB</b> (already full: ${c('histlen:1048576')}). Watch ${c('sync_full')} against ${c('sync_partial_ok')} to see if reconnects stay cheap.`, '')}`,
  },

  {
    t: 'The replication backlog ring buffer',
    body: `${svgBacklog()}
${box('Raise the default before an incident', `On a write-heavy instance, <b>1 MB</b> covers about <b>1 second</b> of disconnection. Raise ${c('repl-backlog-size')} to cover your worst realistic reconnect (<b>64 MB</b> is a common choice), and treat a rising ${c('sync_full')} as an alert.`, 'xanh')}`,
  },

  {
    t: 'Diskless sync & batching a fleet restart',
    body: `${svgDiskless()}
${two(
  box('When diskless saves you', 'Essential when the primary’s disk is slow or nearly full — a full sync no longer needs space for a whole extra copy of the dataset on disk.', 'xanh'),
  box('Why wait 5 seconds?', `${c('repl-diskless-sync-delay 5')} batches replicas connecting together — during a fleet restart, that is the difference between <b>1 fork</b> and <b>6 forks</b>.`, 'lam')
)}`,
  },

  {
    t: 'Chained replication & backups on a replica',
    body: `${svgChain()}
${two(
  box('When chaining makes sense', 'Moves fork load off the primary for many read replicas or a cross-region hop — at the cost of stacked lag and cascading resyncs.', 'lam'),
  box('Backups belong on a replica', `Point ${c('BGSAVE')} at a replica so the primary <b>never forks for backups</b> (Lesson 9.5) — the single best reason to run a replica even without failover.`, 'xanh')
)}`,
  },

  {
    t: 'Tuning in action: diskless, chain & backlog',
    body: `${zm(runRedis(`redis-cli CONFIG SET repl-diskless-sync yes
redis-cli CONFIG SET repl-diskless-sync-delay 5
redis-cli -p 6381 REPLICAOF 127.0.0.1 6380
redis-cli -p 6380 INFO replication | grep -E "role|connected_slaves|slave0"
redis-cli CONFIG SET repl-backlog-size 64mb
redis-cli CONFIG GET repl-backlog-ttl repl-ping-replica-period`, `OK
OK
OK
role:slave
connected_slaves:1
slave0:ip=127.0.0.1,port=6381,state=online,offset=1204,lag=0
OK
1) "repl-backlog-ttl"
2) "3600"
3) "repl-ping-replica-period"
4) "10"`, { hl: [3, 5], hlOut: [4, 5, 6, 9, 11] }), 0.91)}
${box('Two extra knobs to remember', `${c('repl-backlog-ttl 3600')} keeps the backlog alive for 1 hour with no replicas attached;<br><span style="white-space:nowrap">${c('repl-ping-replica-period 10')}</span> sends heartbeats every 10 seconds.`, 'lam')}`,
  },

  {
    t: 'Production pitfall: attaching a replica at 85% RAM',
    body: `${svgRam()}
${steps([
  '<b>Attach replicas during a quiet period</b> — keeps the write output buffer small and fork copy-on-write low.',
  '<b>Check headroom first</b> — size primaries to <b>60–70% of machine RAM</b> so fork + buffer fit inside ' + c('maxmemory') + ' (Lesson 9.1).',
  '<b>Watch ' + c('sync_full') + ' after it settles</b> — more than one full resync means the backlog or output buffer limit is too tight.',
])}`,
  },

  {
    t: 'Common traps & security',
    body: `${vsd(
      `<ul style="font-size:19px;margin:0;padding-left:22px;gap:6px">
        <li>Leave ${c('repl-backlog-size')} at <b>1 MB</b> on a busy primary → a 20s blip triggers full resyncs</li>
        <li>Turn off ${c('replica-read-only')} to write locally → writes vanish silently on the next resync</li>
        <li>Keep ${c('@dangerous')} on app ACL users → anyone can run ${c('REPLICAOF')} or ${c('NO ONE')}</li>
        <li>Forget ${c('masterauth')} / ${c('masteruser')} → silent infinite ${c('link_status:down')} loop</li>
      </ul>`,
      `<ul style="font-size:19px;margin:0;padding-left:22px;gap:6px">
        <li>Raise ${c('repl-backlog-size')} (e.g. <b>64 MB</b>) and alert whenever ${c('sync_full')} climbs</li>
        <li>Keep ${c('replica-read-only yes')} — route every write strictly to the primary</li>
        <li>Strip ${c('@dangerous')} from app users (Lesson 10.3); restrict ${c('REPLICAOF')} to admins</li>
        <li>Set ${c('masterauth')} + ${c('masteruser')}, and alert on ${c('master_link_status')} + ${c('last_io')}</li>
      </ul>`
    )}
${box('Security angle: why REPLICAOF is @dangerous', `Both ${c('REPLICAOF')} and ${c('REPLICAOF NO ONE')} take effect immediately at runtime. A compromised app user with ${c('@dangerous')} can point your Redis at an attacker’s host — flushing your data and loading theirs.`, 'do2')}`,
  },

  {
    t: 'Exercise: measure lag & size the backlog',
    giua: true,
    body: `${two(
      `<div style="display:flex;flex-direction:column;gap:12px">
        ${term(`sync_full:3
sync_partial_ok:41
master_repl_offset:184203912
repl_backlog_size:1048576
repl_backlog_histlen:1048576`, { title: 'INFO stats + replication (primary)', hl: [3, 4] })}
        ${box('Given', `<div style="font-size:19px">Writes: <b>2 MB/s</b> · blips up to <b>20 s</b><br>Replica: ${c('slave_repl_offset:184203912')}</div>`, 'lam')}
      </div>`,
      `<ol style="font-size:23px;gap:14px">
        <li>What is the replica’s current lag in bytes?</li>
        <li>If the link drops for 20 seconds right now, will Redis do a <b>partial</b> or <b>full</b> resync? Why?</li>
        <li>What ${c('repl-backlog-size')} covers a 20-second blip with room to spare?</li>
      </ol>`,
      'r46'
    )}
${box('Answer', `<div style="display:flex;flex-direction:column;gap:5px">
  <div><b>1)</b> <b>0 bytes</b> (${c('184203912 − 184203912')}) — replica is caught up right now.</div>
  <div><b>2)</b> <b>Full resync</b> — 20 s × 2 MB/s = <b>40 MB</b> overwrites the 1 MB (${c('1048576')} B) ring 40×.</div>
  <div><b>3)</b> At least <b>40 MB</b>; set <b>64–128 MB</b> (<span style="white-space:nowrap">${c('CONFIG SET repl-backlog-size 64mb')}</span> or ${c('128mb')}).</div>
</div>`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
  <li>Why is attaching a new replica to a busy primary a <b>capacity event</b>, not just a configuration change?</li>
  <li>${c('sync_full')} keeps climbing while ${c('sync_partial_ok')} stays flat. Which two limits should you inspect?</li>
  <li>Why is running a replica valuable even when you do <b>not</b> need automatic failover?</li>
</ol>
${box('Answers', `1) Full sync forks the primary (CoW memory spike like ${c('BGSAVE')}) and buffers every write during transfer inside ${c('maxmemory')}. 2) ${c('repl-backlog-size')} (too small for reconnects) or <span style="white-space:nowrap">${c('client-output-buffer-limit replica')}</span> (dropping replicas mid-sync). 3) You can run ${c('BGSAVE')} backups on the replica so the primary never forks for backups.`, 'xanh')}`,
  },

  {
    t: 'Six key terms to keep straight',
    body: `${icards([
      [iconSvg('<path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/>', '#336791'), 'REPLICAOF', 'Runtime command making a server a replica; <b>NO ONE</b> promotes it back to primary.'],
      [iconSvg('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', '#2f7d4f'), 'PSYNC', 'Sync handshake: replica offers its replication ID + offset for a partial resync when possible.'],
      [iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18"/><path d="M9 10v10"/>', '#c0392b'), 'Full resync', 'Primary forks, builds an RDB, and streams it — the same fork cost as a <b>BGSAVE</b>.'],
      [iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>', '#e08a1e'), 'Replication backlog', 'Ring buffer of recent writes (<b>1 MB</b> default) deciding whether a reconnect is partial or full.'],
      [iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#2f7d4f'), 'Diskless sync', 'Forked child streams the RDB straight to sockets instead of disk; default since <b>7.0</b>.'],
      [iconSvg('<path d="M3 12h18"/><path d="M7 8v8"/><path d="M12 6v12"/><path d="M17 8v8"/>', '#336791'), 'Replication offset', 'Byte position in the write stream; primary offset minus replica offset is the exact lag.'],
    ], 3, { fs: 18 })}
${box('Connected lesson', '<b>API Design · 12.4 — Two instances, one truth</b>: two API servers sharing one Redis for rate limits, idempotency, ETags and tickets — the exact reason that Redis must not lose data.', 'lam')}`,
  },

  {
    t: 'Summary',
    giua: true,
    body: `<ul>
  <li>${c('REPLICAOF')} is one command, but first sync <b>forks the primary</b> like ${c('BGSAVE')} and buffers every write during transfer</li>
  <li>The backlog is <b>1 MB</b> by default (~1s of writes on a busy instance) — raise it so reconnects stay <b>partial</b></li>
  <li>Watch ${c('sync_full')} vs ${c('sync_partial_ok')}: a rising ${c('sync_full')} means the backlog or output buffer is too small</li>
  <li>Attach replicas in a <b>quiet period</b> and size primaries to <b>60–70% RAM</b> so the fork has headroom</li>
  <li>A replica is worth running even without failover, because <b>backups can fork there</b> instead of on the primary</li>
</ul>
${box('Practice', 'Build a replica, measure offset lag, force a full resync and size the backlog in the Redis track on Code Lab — <b>cuongthai.com/code-lab</b>', 'lam')}`,
  },
]);
