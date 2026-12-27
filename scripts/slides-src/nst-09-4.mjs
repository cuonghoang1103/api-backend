/**
 * nst-09-4 — NestJS · Chapter 9 · Lesson 9.4 "Lab: Booking approval and reminder emails through a queue".
 * Source: ngu-canh/bai-web.html. Real code & Vitest outputs from the lesson.
 */
import { lamDeck, ts, sql, sh, term, bang, two, cot, box, steps, icards, iconSvg, layers, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-09-4',
  code: 'NEST 9.4',
  title: 'Lab: Booking approval & reminder emails',
  sub: 'Approval + delayed reminders · surviving kill -9',
};

/* SVG #1 — Everyday analogy: the crash window between sending and logging. */
const crashAnalogy = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs><marker id="mC1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="10" width="308" height="228" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="130" y="28" width="64" height="44" rx="6" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <polyline points="130,30 162,54 194,30" fill="none" stroke="#336791" stroke-width="2.5"/>
  <text x="162" y="104" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">1. Letter dropped</text>
  <text x="162" y="138" text-anchor="middle" font-size="18" fill="#404040">Envelope enters the mail chute</text>
  <text x="162" y="166" text-anchor="middle" font-size="18" fill="#404040">Provider starts delivering it —</text>
  <text x="162" y="194" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">cannot be pulled back</text>

  <line x1="316" y1="124" x2="334" y2="124" stroke="#b85a2b" stroke-width="3"/>
  <line x1="394" y1="12" x2="394" y2="238" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <rect x="334" y="84" width="120" height="78" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="394" y="116" text-anchor="middle" font-size="20" font-weight="800" fill="#c0392b">kill -9</text>
  <text x="394" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">crash gap</text>
  <line x1="454" y1="124" x2="470" y2="124" stroke="#b85a2b" stroke-width="3" marker-end="url(#mC1)"/>

  <rect x="474" y="10" width="286" height="228" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="592" y="26" width="50" height="50" rx="6" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="602" y="40" width="12" height="12" fill="none" stroke="#c0392b" stroke-width="2"/>
  <line x1="620" y1="46" x2="634" y2="46" stroke="#c0392b" stroke-width="2"/>
  <rect x="602" y="58" width="12" height="12" fill="none" stroke="#c0392b" stroke-width="2"/>
  <line x1="620" y1="64" x2="634" y2="64" stroke="#c0392b" stroke-width="2"/>
  <text x="617" y="104" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">2. Logbook blank</text>
  <text x="617" y="138" text-anchor="middle" font-size="18" fill="#404040">Worker died before writing</text>
  <text x="617" y="166" text-anchor="middle" font-size="18" fill="#404040">the row in lab_email_log</text>
  <text x="617" y="194" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">DB thinks nothing left!</text>

  <line x1="760" y1="124" x2="790" y2="124" stroke="#b85a2b" stroke-width="3" marker-end="url(#mC1)"/>

  <rect x="794" y="10" width="308" height="228" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <circle cx="948" cy="50" r="24" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <polyline points="937,50 945,58 960,42" fill="none" stroke="#2f7d4f" stroke-width="3"/>
  <text x="948" y="104" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">3. Next clerk retries</text>
  <text x="948" y="138" text-anchor="middle" font-size="18" fill="#404040">Sees blank log and re-sends</text>
  <text x="948" y="166" text-anchor="middle" font-size="18" fill="#404040">No key → user gets 2 copies</text>
  <text x="948" y="194" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Same key → provider skips!</text>
</svg>`;

/* SVG #2 — Lab architecture: two processes, two data stores. */
const archSvg = () => `<svg viewBox="0 0 1110 315" width="1110" height="315" font-family="Arial">
  <defs>
    <marker id="mA1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mA2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="96" width="166" height="122" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="91" y="130" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">HTTP Client</text>
  <text x="91" y="162" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">PATCH /approve</text>
  <text x="91" y="190" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#404040">DELETE /:id</text>

  <line x1="174" y1="157" x2="230" y2="157" stroke="#b85a2b" stroke-width="3" marker-end="url(#mA1)"/>
  <text x="202" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">HTTP</text>

  <rect x="234" y="34" width="226" height="246" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="347" y="68" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">API Process</text>
  <text x="347" y="94" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">VAI=api · :41941</text>
  <rect x="249" y="112" width="196" height="50" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="347" y="143" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">BookingsController</text>
  <rect x="249" y="176" width="196" height="84" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="347" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1. Commit PG first</text>
  <text x="347" y="232" text-anchor="middle" font-size="16" fill="#404040">2. q.add() / remove()</text>
  <text x="347" y="252" text-anchor="middle" font-size="16" fill="#555">returns &lt; 200 ms</text>

  <line x1="460" y1="100" x2="539" y2="78" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mA2)"/>
  <text x="498" y="74" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">SQL</text>
  <line x1="460" y1="214" x2="539" y2="236" stroke="#b85a2b" stroke-width="3" marker-end="url(#mA1)"/>
  <text x="498" y="250" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">jobs</text>

  <rect x="543" y="14" width="216" height="128" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="651" y="44" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">PostgreSQL</text>
  <text x="651" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">lab_bookings</text>
  <text x="651" y="96" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">lab_email_log</text>
  <text x="651" y="124" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">source of truth</text>

  <rect x="543" y="172" width="216" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="651" y="202" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Redis · BullMQ</text>
  <text x="651" y="230" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">queue: thong-bao</text>
  <text x="651" y="254" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">duyet-id (wait)</text>
  <text x="651" y="278" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">nhac-id (delayed)</text>

  <line x1="848" y1="100" x2="763" y2="78" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mA2)"/>
  <text x="805" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">read/log</text>
  <line x1="759" y1="236" x2="844" y2="214" stroke="#b85a2b" stroke-width="3" marker-end="url(#mA1)"/>
  <text x="802" y="250" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">pop</text>

  <rect x="848" y="34" width="254" height="246" rx="14" fill="#eef4fa" stroke="#245077" stroke-width="3"/>
  <text x="975" y="68" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Worker Process</text>
  <text x="975" y="94" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">VAI=worker · no HTTP</text>
  <rect x="864" y="112" width="222" height="50" rx="8" fill="#fff" stroke="#245077" stroke-width="2"/>
  <text x="975" y="143" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">ThongBaoProcessor</text>
  <rect x="864" y="176" width="222" height="84" rx="8" fill="#fff" stroke="#245077" stroke-width="2"/>
  <text x="975" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">HopThu (idempotent)</text>
  <text x="975" y="232" text-anchor="middle" font-size="16" fill="#404040">4-step guarded send</text>
  <text x="975" y="252" text-anchor="middle" font-size="16" fill="#555">survives kill -9</text>
</svg>`;

/* SVG #3 — NestJS shutdown lifecycle phases (right column). */
const shutdownSvg = () => `<svg viewBox="0 0 536 390" width="536" height="390" font-family="Arial">
  <defs><marker id="mS1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="118" y="4" width="300" height="42" rx="21" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="268" y="31" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">SIGTERM / SIGINT received</text>
  <line x1="268" y1="46" x2="268" y2="70" stroke="#b85a2b" stroke-width="3" marker-end="url(#mS1)"/>

  <rect x="10" y="74" width="516" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="28" y="104" font-size="19" font-weight="800" fill="#245077">1. onModuleDestroy()</text>
  <text x="28" y="130" font-size="16" fill="#404040">BullMQ worker stops pulling new jobs &amp; waits for</text>
  <text x="28" y="152" font-size="16" font-weight="700" fill="#c0392b">active jobs to finish — still querying PostgreSQL!</text>
  <line x1="268" y1="164" x2="268" y2="190" stroke="#b85a2b" stroke-width="3" marker-end="url(#mS1)"/>

  <rect x="10" y="194" width="516" height="66" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="28" y="224" font-size="19" font-weight="800" fill="#b85a2b">2. beforeApplicationShutdown()</text>
  <text x="28" y="248" font-size="16" fill="#555">Open HTTP listeners &amp; hooks finish draining</text>
  <line x1="268" y1="260" x2="268" y2="286" stroke="#b85a2b" stroke-width="3" marker-end="url(#mS1)"/>

  <rect x="10" y="290" width="516" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="28" y="320" font-size="19" font-weight="800" fill="#1f6b40">3. onApplicationShutdown()</text>
  <text x="28" y="346" font-size="16" fill="#404040">DbModule calls pool.end() in this final phase</text>
  <text x="28" y="368" font-size="16" font-weight="700" fill="#1f6b40">Safe: zero active jobs left to fail on closed pool</text>
</svg>`;

/* SVG #4 — Approve timeline: commit first, immediate job + delayed reminder. */
const approveTimelineSvg = () => `<svg viewBox="0 0 1110 175" width="1110" height="175" font-family="Arial">
  <defs><marker id="mT1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <line x1="40" y1="92" x2="1068" y2="92" stroke="#bfbfbf" stroke-width="4"/>

  <rect x="10" y="10" width="236" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="128" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. DB UPDATE commits</text>
  <text x="128" y="57" text-anchor="middle" font-size="16" fill="#555">status = APPROVED</text>
  <circle cx="128" cy="92" r="9" fill="#2f7d4f"/>
  <text x="128" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">t = now (committed)</text>

  <line x1="246" y1="39" x2="294" y2="39" stroke="#b85a2b" stroke-width="3" marker-end="url(#mT1)"/>

  <rect x="298" y="10" width="236" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="416" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. q.add('duyet')</text>
  <text x="416" y="57" text-anchor="middle" font-size="16" fill="#555">runs immediately</text>
  <circle cx="416" cy="92" r="9" fill="#336791"/>
  <text x="416" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#245077">jobId: duyet-id</text>

  <line x1="534" y1="39" x2="672" y2="39" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#mT1)"/>
  <text x="603" y="30" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">delay &gt; 0</text>
  <text x="603" y="122" text-anchor="middle" font-size="16" fill="#666">start_at − 30m − now</text>

  <rect x="676" y="10" width="236" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="794" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. q.add('nhac')</text>
  <text x="794" y="57" text-anchor="middle" font-size="16" fill="#555">delayed reminder</text>
  <circle cx="794" cy="92" r="9" fill="#e08a1e"/>
  <text x="794" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">jobId: nhac-id</text>

  <rect x="954" y="18" width="146" height="44" rx="10" fill="#f3f0ea" stroke="#8a8a8a" stroke-width="2"/>
  <text x="1027" y="46" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Lab starts</text>
  <circle cx="1027" cy="92" r="9" fill="#666"/>
  <text x="1027" y="122" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">start_at</text>

  <text x="555" y="164" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Commit DB BEFORE enqueueing — otherwise a fast worker can read PENDING and skip the email!</text>
</svg>`;

/* SVG #5 — Cancel booking: q.remove() returns 1 vs 0 branch. */
const cancelBranchSvg = () => `<svg viewBox="0 0 1110 250" width="1110" height="250" font-family="Arial">
  <defs>
    <marker id="mB1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="mB2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="8" y="72" width="236" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. UPDATE DB</text>
  <text x="126" y="134" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">status = 'CANCELLED'</text>
  <text x="126" y="160" text-anchor="middle" font-size="16" fill="#555">committed immediately</text>

  <line x1="244" y1="124" x2="298" y2="124" stroke="#b85a2b" stroke-width="3" marker-end="url(#mB2)"/>

  <rect x="302" y="72" width="222" height="104" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="413" y="106" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. q.remove()</text>
  <text x="413" y="134" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">nhac-${'${id}'}</text>
  <text x="413" y="160" text-anchor="middle" font-size="16" fill="#555">checks Redis queue</text>

  <path d="M524,102 L632,56" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mB1)"/>
  <text x="568" y="60" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">returns 1</text>

  <path d="M524,146 L632,192" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#mB2)"/>
  <text x="568" y="200" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">returns 0</text>

  <rect x="638" y="10" width="464" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="658" y="42" font-size="20" font-weight="800" fill="#1f6b40">Removed while waiting / delayed</text>
  <text x="658" y="70" font-size="16" fill="#404040">Job deleted from Redis before due time.</text>
  <text x="658" y="94" font-size="16" fill="#555">Worker never runs it; response has goNhac: 1.</text>

  <rect x="638" y="140" width="464" height="98" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="658" y="172" font-size="20" font-weight="800" fill="#a52a1d">Already active or finished</text>
  <text x="658" y="200" font-size="16" fill="#404040">BullMQ cannot remove an active job (goNhac: 0).</text>
  <text x="658" y="224" font-size="16" font-weight="700" fill="#1f6b40">Safety net: Step 1 sees CANCELLED → skips!</text>
</svg>`;

/* SVG #6 — Test 3 crash window & stalled-job recovery timeline. */
const test3TimelineSvg = () => `<svg viewBox="0 0 1110 350" width="1110" height="350" font-family="Arial">
  <defs>
    <marker id="mK1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="mK2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mK3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Band 1: Worker #1 -->
  <rect x="6" y="8" width="1098" height="98" rx="10" fill="#eef4fa" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="20" y="48" font-size="19" font-weight="800" fill="#245077">Worker #1</text>
  <text x="20" y="74" font-size="16" font-family="Menlo,monospace" fill="#555">SAU_GUI_MS=5s</text>

  <rect x="174" y="20" width="176" height="74" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="262" y="48" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Run #1 (ats=1)</text>
  <text x="262" y="76" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">1 email sent ✓</text>

  <line x1="350" y1="57" x2="366" y2="57" stroke="#b85a2b" stroke-width="2.5"/>

  <rect x="368" y="20" width="142" height="74" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="439" y="48" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">5s crash gap</text>
  <text x="439" y="76" text-anchor="middle" font-size="16" fill="#555">no DB log yet</text>

  <line x1="510" y1="57" x2="526" y2="57" stroke="#c0392b" stroke-width="2.5"/>

  <rect x="528" y="20" width="118" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="587" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#c0392b">SIGKILL</text>
  <text x="587" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">t = 600 ms</text>

  <!-- Band 2: Redis lock & stalled check -->
  <rect x="6" y="118" width="1098" height="90" rx="10" fill="#fff7ef" stroke="#f0d5b5" stroke-width="1.5"/>
  <text x="20" y="156" font-size="19" font-weight="800" fill="#b85a2b">Redis Lock</text>
  <text x="20" y="182" font-size="16" fill="#555">stalled check</text>

  <line x1="587" y1="94" x2="587" y2="128" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#mK2)"/>

  <rect x="546" y="132" width="234" height="64" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="663" y="159" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">lock 3 s + stalled 1 s</text>
  <text x="663" y="184" text-anchor="middle" font-size="16" fill="#555">re-queues duyet-3 (~4 s)</text>

  <!-- Band 3: Worker #2 -->
  <rect x="6" y="220" width="1098" height="106" rx="10" fill="#f1f9f4" stroke="#b9dfc7" stroke-width="1.5"/>
  <text x="20" y="264" font-size="19" font-weight="800" fill="#1f6b40">Worker #2</text>
  <text x="20" y="290" font-size="16" fill="#555">fresh process</text>

  <line x1="744" y1="196" x2="744" y2="230" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#mK1)"/>

  <rect x="676" y="232" width="204" height="82" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="778" y="258" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Run #2 (ats=2)</text>
  <text x="778" y="282" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">key: duyet:3</text>
  <text x="778" y="304" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">provider blocks dup!</text>

  <line x1="880" y1="273" x2="922" y2="273" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mK3)"/>

  <rect x="926" y="232" width="166" height="82" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1009" y="258" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">INSERT log</text>
  <text x="1009" y="282" text-anchor="middle" font-size="16" fill="#404040">1 email total</text>
  <text x="1009" y="304" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">1 DB row ✓</text>

  <text x="555" y="346" text-anchor="middle" font-size="16" fill="#666">time →   (shortened lockDuration 3 s + stalledInterval 1 s recovers in ~4.5 s instead of BullMQ default 30 s)</text>
</svg>`;

/* Reusable crisp stroke icons for icards. */
const icoCpu = iconSvg('<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 9h6v6H9z"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>', '#336791');
const icoClock = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>', '#e08a1e');
const icoTrash = iconSvg('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6M9 6V4h6v2"/>', '#c0392b');
const icoKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/>', '#2f7d4f');
const icoBolt = iconSvg('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', '#c0392b');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', '#2f7d4f');
const icoCheck = iconSvg('<circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/>', '#336791');
const icoWrench = iconSvg('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 9 — Work outside the request', bai: '9.4' }, [
  {
    cover: true,
    t: 'Lab: Booking approval<br>&amp; reminder emails',
    sub: 'Queues, 30-minute delayed reminders, and surviving kill -9<br>with real Redis, PostgreSQL, and child processes.',
  },

  {
    t: 'Lab goal and 6 pass criteria',
    body: `
${bang(['Criterion', 'Scenario', 'Required outcome'], [
  ['1 · Fast approve', `Approve a booking (${c('MAIL_MS=500')})`, 'API answers before email sends (&lt; 200 ms); <b>1 email</b>'],
  ['2 · Triple click', 'Approve 2× concurrently + 1× after done', 'Still exactly <b>1 email</b>'],
  ['3 · Crash window', `Worker ${c('kill -9')} after send, before log`, `Job reruns, still <b>1 email</b> &amp; 1 row in ${c('lab_email_log')}`],
  ['4 · SMTP outage', `Provider fails twice (${c('FAIL=2')})`, 'Retried with backoff, sent on attempt 3, <b>1 email</b>'],
  ['5 · Reminder', 'Delayed 30 min; cancel before due', 'Arrives on time; cancelled booking gets <b>no reminder</b>'],
  ['6 · No worker', 'API runs with worker stopped', 'Job waits safely in Redis; starting worker sends it'],
], { crit: true, co: 19 })}
${box('Why this lab is hard', 'Tests spawn the API and worker as <b>real Node child processes</b> against real Redis + PostgreSQL, and send a real <code>SIGKILL</code> to prove criterion 3.', 'lam')}`,
  },

  {
    t: 'Everyday analogy first: the crash window',
    body: `
${crashAnalogy()}
<p style="font-size:22px;margin:0">Sending an email is an <b>external side effect</b>: once it leaves your process, you cannot roll it back like a SQL transaction. If your worker dies before recording the send, the next worker sees an empty log and sends again.</p>
${two(
  box('Crash window', 'The time gap between causing a side effect (calling the email provider) and recording it in PostgreSQL.', 'do2'),
  box('Idempotency key', 'A stable key like <code>duyet:3</code> sent to the provider: <b>same key ⇒ perform the effect once</b>, even on retries.', 'xanh'),
)}`,
  },

  {
    t: 'Lab architecture: two processes, two stores',
    body: `
${archSvg()}
${two(
  box('Why split API and Worker?', 'HTTP requests return in milliseconds while slow SMTP work runs in the background. Workers can crash, scale, or restart without dropping API traffic.', 'lam'),
  box('Queue is not the database', 'Redis stores waiting/delayed jobs and retry metadata. <b>PostgreSQL</b> remains the single source of truth for booking status.', 'xanh'),
)}`,
  },

  {
    t: 'Setup: Redis, PostgreSQL & two tables',
    body: two(
      cot(
        sh(`docker run -d --rm --name nst-redis \\
  -p 127.0.0.1:41901:6379 redis:7-alpine

docker run -d --rm --name nst-pg \\
  -e POSTGRES_USER=nst -e POSTGRES_PASSWORD=nst \\
  -e POSTGRES_DB=lab -p 127.0.0.1:41601:5432 \\
  --tmpfs /var/lib/postgresql/data postgres:16

npm i @nestjs/bullmq bullmq pg ioredis`, { sm: true, title: 'setup · docker & npm' }),
        box('Reused provider: HopThu (9.1)', 'Fake email provider backed by Redis list <code>nst:hopthu</code> that honours an idempotency key and supports <code>MAIL_MS</code> / <code>FAIL</code>.', 'lam'),
      ),
      cot(
        sql(`CREATE TABLE lab_bookings (
  id       int PRIMARY KEY,
  email    text NOT NULL,
  start_at timestamptz NOT NULL,
  status   varchar(10) NOT NULL DEFAULT 'PENDING'
);

CREATE TABLE lab_email_log (
  booking_id int NOT NULL,
  kind       varchar(10) NOT NULL,
  sent_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (booking_id, kind)
);`, { sm: true, hl: [12] }),
        box('Composite PRIMARY KEY', '<code>PRIMARY KEY (booking_id, kind)</code> guarantees at most one <code>duyet</code> row and one <code>nhac</code> row per booking.', 'xanh'),
      ),
    ),
  },

  {
    t: 'Database module & graceful shutdown order',
    body: two(
      cot(
        ts(`export const PG = Symbol('PG');

@Global()
@Module({
  providers: [{ provide: PG, useFactory: () =>
    new pg.Pool({ connectionString:
      process.env.DATABASE_URL, max: 5 }) }],
  exports: [PG],
})
export class DbModule
  implements OnApplicationShutdown {
  constructor(@Inject(PG) private pool: pg.Pool) {}
  onApplicationShutdown() { return this.pool.end(); }
}`, { sm: true, hl: [11, 13] }),
        box('Why not onModuleDestroy?', 'BullMQ waits for in-flight jobs during <code>onModuleDestroy</code>. Closing the pool in the same phase crashes active queries (Lesson 9.1).', 'do2'),
      ),
      shutdownSvg(),
    ),
  },

  {
    t: 'Approving a booking: commit, then enqueue',
    body: `
${ts(`const NHAC_TRUOC_MS = Number(process.env.NHAC_TRUOC_MS ?? 30 * 60_000); // 30 min before start

@Patch(':id/approve')
async approve(@Param('id', ParseIntPipe) id: number) {
  const { rows: [b] } = await this.db.query(
    \`UPDATE lab_bookings SET status = 'APPROVED'
     WHERE id = $1 AND status IN ('PENDING', 'APPROVED') RETURNING start_at\`, [id]);
  if (!b) throw new NotFoundException();
  await this.q.add('duyet', { bookingId: id }, { jobId: \`duyet-\${id}\` });
  const delay = new Date(b.start_at).getTime() - NHAC_TRUOC_MS - Date.now();
  if (delay > 0) await this.q.add('nhac', { bookingId: id }, { jobId: \`nhac-\${id}\`, delay });
  return { id, status: 'APPROVED', nhacSauMs: Math.max(delay, 0) };
}`, { sm: true, hl: [6, 9, 11] })}
${approveTimelineSvg()}`,
  },

  {
    t: 'Cancelling a booking: queue.remove() + fallback',
    body: `
${two(
  ts(`@Delete(':id') @HttpCode(200)
async cancel(@Param('id', ParseIntPipe) id: number) {
  await this.db.query(
    \`UPDATE lab_bookings SET status = 'CANCELLED'
     WHERE id = $1\`, [id]);
  const daGo = await this.q.remove(\`nhac-\${id}\`);
  return { id, status: 'CANCELLED', goNhac: daGo };
}`, { sm: true, hl: [4, 6] }),
  box('Two-step cancellation', '1) Persist <code>CANCELLED</code> in PostgreSQL first.<br>2) Call <code>q.remove(\'nhac-\' + id)</code> to drop the waiting delayed job if it has not started yet.<br><br>If <code>remove()</code> returns <b>0</b>, the job is already running or done — the processor handles it.', 'lam'),
)}
${cancelBranchSvg()}`,
  },

  {
    t: 'One codebase, two process roles (VAI)',
    body: `
${two(
  ts(`const VAI = process.env.VAI ?? 'all';
@Module({
  imports: [DbModule, BullModule.forRoot({
    connection: { url: process.env.REDIS_URL } }),
    BullModule.registerQueue({ name: 'thong-bao',
      defaultJobOptions: { attempts: 5,
        backoff: { type: 'exponential', delay: 300 },
        removeOnComplete: { age: 7 * 24 * 3600 },
        removeOnFail: { age: 30 * 24 * 3600 },
      } })],
  controllers:
    VAI === 'worker' ? [] : [BookingsController],
  providers: VAI === 'api' ? []
    : [ThongBaoProcessor, HopThu] })`, { sm: true, hl: [6, 7, 8, 12, 14] }),
  ts(`// main.ts — shared entrypoint for API & worker
const worker = process.env.VAI === 'worker';
const opts = { logger: ['log', 'warn', 'error'] };
const app = worker
  ? await NestFactory
      .createApplicationContext(Lab94Module, opts)
  : await NestFactory.create(Lab94Module, opts);

app.enableShutdownHooks();

if (!worker) {
  const port = Number(process.env.PORT ?? 41941);
  await (app as any).listen(port, '127.0.0.1');
}`, { sm: true, hl: [6, 9, 13] }),
)}
${box('Why keep completed jobs for 7 days?', '<code>removeOnComplete: { age: 7 * 24 * 3600 }</code> keeps finished <code>jobId</code>s in Redis for a week so clicking Approve again does not enqueue a duplicate job.', 'xanh')}`,
  },

  {
    t: 'Step 1 — Read the E2E test harness first',
    body: `
${ts(`function bat(vai: 'api' | 'worker', env: Record<string, string> = {}) {
  const p = spawn('node', ['dist/lab94/main.js'], {
    env: { ...process.env, VAI: vai, NHAC_TRUOC_MS: '1000', ...env },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  tienTrinh.push(p);
  return new Promise<ChildProcess>((ok) =>
    p.stdout!.on('data', (d) => String(d).includes('sẵn sàng') && ok(p)));
}
const hopThu = () => r.lrange('nst:hopthu', 0, -1);
// beforeEach: r.flushall(), TRUNCATE & seed 9 PENDING bookings, await bat('api')
// afterEach:  kill every spawned child process with SIGKILL`, { sm: true, hl: [2, 3, 10] })}
${icards([
  [icoCpu, 'Real child processes', `Tests spawn compiled ${c('dist/lab94/main.js')} separately for ${c('api')} and ${c('worker')}.`],
  [icoClock, '1-second reminder clock', `${c('NHAC_TRUOC_MS=1000')} shrinks the 30-min reminder window so tests finish in ~20 s.`],
  [icoTrash, 'Isolated every test', `Each test flushes Redis, truncates both tables, and kills all child processes with ${c('SIGKILL')}.`],
], 3, { fs: 18 })}`,
  },

  {
    t: 'Test 3: surviving kill -9 inside the crash window',
    body: `
${test3TimelineSvg()}
${box('What Test 3 asserts', '<code>ats === 2</code> (the job genuinely ran twice) · <code>finishedOn !== null</code> (completed) · <code>hopThu().length === 1</code> (user got one email) · <code>lab_email_log</code> has <b>exactly 1 row</b>.', 'xanh')}`,
  },

  {
    t: 'Crash, retry & offline-worker tests in code',
    body: `
${two(
  ts(`// Test 3: SIGKILL after send, before DB log
const w = await bat('worker', { SAU_GUI_MS: '5000' });
await goi('PATCH', '/bookings/3/approve');
await ngu(600);
expect(await hopThu()).toHaveLength(1); // sent
w.kill('SIGKILL');                      // dead in gap
await bat('worker');
await ngu(4500); // lock 3s + stalled check 1s
const job = await r.hmget(
  'bull:thong-bao:duyet-3', 'ats', 'finishedOn');
expect(Number(job[0])).toBe(2);         // ran twice
expect(job[1]).not.toBeNull();
expect(await hopThu()).toHaveLength(1); // 1 email`, { sm: true, hl: [2, 6, 11, 13] }),
  ts(`// Test 4: SMTP fails twice → sent on attempt 3
await bat('worker', { FAIL: '2' });
await goi('PATCH', '/bookings/4/approve');
await ngu(1800); // 300 + 600 ms exp backoff
expect(await hopThu()).toHaveLength(1);
expect(await r.hget('bull:thong-bao:duyet-4', 'atm'))
  .toBe('3');

// Test 6: API alone → job waits, not lost
await goi('PATCH', '/bookings/7/approve');
await ngu(500);
expect(await r.llen('bull:thong-bao:wait')).toBe(1);
await bat('worker'); // starts later → sends 1 email`, { sm: true, hl: [2, 6, 12] }),
)}
${box('BullMQ Redis counters', '<code>ats</code> = <b>attemptsStarted</b> (increments even when a worker dies via <code>SIGKILL</code>) · <code>atm</code> = <b>attemptsMade</b> (increments when a job throws an error).', 'lam')}`,
  },

  {
    t: 'Step 2 — Four layers of defense in the processor',
    body: `
${layers([
  { t: '1 · Live DB status', s: 'SELECT status, email', mau: '#336791', ben: 'Catches bookings cancelled after enqueue' },
  { t: '2 · Email log check', s: 'SELECT 1 FROM lab_email_log', mau: '#e08a1e', ben: 'Skips re-run after a finished job' },
  { t: '3 · Idempotency key', s: 'hopThu.gui(..., key)', mau: '#c0392b', ben: 'Blocks duplicates after crash before log' },
  { t: '4 · Unique PK insert', s: 'ON CONFLICT DO NOTHING', mau: '#2f7d4f', ben: 'Handles two workers logging at once' },
], { bh: 68, gap: 28, fs: 21, mui: ['if APPROVED', 'if not logged', 'then record'] })}
${box('No single layer covers all four cases', 'Each guard closes a failure mode the other three cannot see. Only the <b>provider</b> knows about a crash between step 3 and step 4.', 'xanh')}`,
  },

  {
    t: 'The solution: ThongBaoProcessor',
    body: `
${ts(`@Processor('thong-bao', { concurrency: 5, lockDuration: 3000, stalledInterval: 1000 })
async process(job: Job<ThongBaoJob>) {
  const { bookingId } = job.data;
  const { rows: [b] } = await this.db.query(
    'SELECT status, email FROM lab_bookings WHERE id = $1', [bookingId]);
  if (!b || b.status !== 'APPROVED') return \`bỏ qua: lịch đang \${b?.status ?? 'không tồn tại'}\`;
  const { rowCount } = await this.db.query(
    'SELECT 1 FROM lab_email_log WHERE booking_id = $1 AND kind = $2', [bookingId, job.name]);
  if (rowCount) return 'bỏ qua: đã gửi trước đó';
  const kq = await this.hopThu.gui(b.email, tieuDe, \`\${job.name}:\${bookingId}\`);
  await new Promise((ok) => setTimeout(ok, Number(process.env.SAU_GUI_MS ?? 0)));
  await this.db.query(\`INSERT INTO lab_email_log(booking_id, kind)
    VALUES ($1, $2) ON CONFLICT DO NOTHING\`, [bookingId, job.name]);
  return kq; }`, { sm: true, hl: [1, 6, 9, 10, 13] })}
${box('Failure logging hook', 'Add <code>@OnWorkerEvent(\'failed\')</code> to warn with <code>job.attemptsMade / job.opts.attempts</code> and <code>err.message</code> whenever SMTP errors trigger a retry.', 'lam')}`,
  },

  {
    t: 'Step 3 — First run failed: right code, wrong test',
    body: `
${term(` RUN  v4.1.12 /home/sv/app
 ✓ src/lab94/lab94.e2e.spec.ts > 1. duyệt ⇒ đúng 1 email… 2280ms
 ✓ src/lab94/lab94.e2e.spec.ts > 2. bấm duyệt 3 lần… 2259ms
 ✓ src/lab94/lab94.e2e.spec.ts > 3. worker bị kill -9… 6853ms
 ✓ src/lab94/lab94.e2e.spec.ts > 4. SMTP lỗi 2 lần… 3104ms
 × src/lab94/lab94.e2e.spec.ts > 5. email nhắc đến đúng hẹn… 2934ms
   → expected [ …(2) ] to deeply equal [ …(3) ]
 ✓ src/lab94/lab94.e2e.spec.ts > 6. API chạy một mình… 2267ms
 Tests  1 failed | 5 passed (6)   Duration 20.01s
# After updating Test 5 expectation:
 Tests  6 passed (6)              Duration 19.69s`, { sm: true, hl: [6, 7, 11], title: 'vitest · real Redis + PostgreSQL' })}
${two(
  box('What actually happened', 'Booking #6 was cancelled milliseconds after approval, <b>before</b> the worker picked up its <code>duyet</code> job. Step 1 saw <code>CANCELLED</code> and skipped the approval email too (2 emails instead of 3).', 'lam'),
  box('Fix the test & isolate slow suites', 'Do not email "approved" for an already-cancelled booking — update the assertion and comment why. Keep ~20 s real-process tests in the <code>db</code> project (Lesson 8.6), out of the fast unit loop.', 'xanh'),
)}`,
  },

  {
    t: 'Break it on purpose: mutation testing',
    body: `
${bang(['Deliberate break', 'Test result', 'What it proves'], [
  ['Remove idempotency key (Step 3)', `<span class="do">Test 3 fails</span> (2 emails)`, 'Test 3 truly verifies crash-window deduplication'],
  ['Remove status check (Step 1)', `<span class="do">Test 5 fails</span> (cancelled sent)`, 'Test 5 catches stale jobs after cancellation'],
  [`Remove ${c('jobId')} in controller`, `<span class="xanh">Test 2 passes</span>; 3 &amp; 4 fail`, `Defence in depth: ${c('jobId')} = optimisation, handler = guarantee`],
], { crit: true, co: 19 })}
${term(` × src/lab94/lab94.e2e.spec.ts > 3. worker bị kill -9… 6809ms
   → expected [ …(2) ] to have a length of 1 but got 2
 - 1
 + 2
 Tests  1 failed | 5 passed (6)   Duration 19.82s`, { sm: true, hl: [2, 4], title: 'vitest · mutation 1 (no idempotency key)' })}
${box('Why mutate your own code?', 'A test passing for the wrong reason is worse than no test. Without <code>jobId</code>, Test 2 created 3 jobs yet key + log still blocked duplicates (Tests 3 &amp; 4 failed only on Redis key lookup).', 'xanh')}`,
  },

  {
    t: 'Two real traps hit while building this lab',
    body: `
<p style="margin:0;font-size:21px;font-weight:800;color:#245077">Trap 1 — Hand-editing ${c('dist/')} with TypeScript incremental builds</p>
${vsd(
  `<p style="margin:0;font-size:20px">Edit compiled ${c('dist/')} for a mutation, then run ${c('tsc')} to "restore". With ${c('"incremental": true')}, ${c('tsc')} sees unchanged ${c('.ts')} files and skips emitting — broken edits pile up!</p>`,
  `<p style="margin:0;font-size:20px">Delete ${c('dist/')} and ${c('*.tsbuildinfo')} between mutations before running ${c('tsc')}, so every test run starts from a genuinely clean build.</p>`,
  '✗ Trap: silent stale dist/',
  '✓ Fix: clean dist & tsbuildinfo',
)}
<p style="margin:4px 0 0;font-size:21px;font-weight:800;color:#245077">Trap 2 — Flaky Test 5 from worker startup latency (~1 s)</p>
${vsd(
  `<p style="margin:0;font-size:20px">Set ${c("start_at = now() + interval '2 seconds'")} <b>before</b> booting the worker. Booting NestJS takes ~1 s, so the reminder delay sometimes drops below 500 ms.</p>`,
  `<p style="margin:0;font-size:20px">Start ${c("await bat('worker')")} <b>first</b>, then update ${c('start_at')}. Now the full 2-second clock runs while the worker is already online.</p>`,
  '✗ Trap: clock ticks during boot',
  '✓ Fix: boot worker first',
)}`,
  },

  {
    t: 'Key terms & what interviewers will ask',
    body: `
${icards([
  [icoClock, 'Delayed job', `${c('add(…, { delay })')} — runs no earlier than ${c('now + delay')}.`],
  [icoTrash, 'queue.remove(id)', 'Removes a waiting/delayed job; returns <b>0</b> if already active or gone.'],
  [icoKey, 'Idempotency key', 'Same key ⇒ external provider executes the side effect only once.'],
  [icoBolt, 'Crash window', 'Time gap between causing a side effect and recording it in the database.'],
], 2, { fs: 19 })}
${box('5 Classic interview questions from this lab', '<b>1.</b> Test crash idempotency: separate worker + crash gap + <code>SIGKILL</code> + restart, assert 1 effect.<br><b>2.</b> Why read status in worker? Job may run minutes/days later; DB at run time is truth.<br><b>3.</b> <code>remove()</code> returns 0 when active/done → processor re-checks status.<br><b>4.</b> Log table misses crashes before write → need provider idempotency key.<br><b>5.</b> Close <code>pg.Pool</code> in <code>onApplicationShutdown</code> so workers drain active jobs first.', 'lam')}`,
  },

  {
    t: 'Check yourself',
    giua: true,
    body: `
<p style="margin:0;color:#555;font-size:21px">Pause and answer each question in your own words before checking the answers below.</p>
${steps([
  `Why is ${c('lab_email_log')} alone <b>not enough</b> to prevent a duplicate email when the worker dies with ${c('kill -9')}?`,
  `When a booking is cancelled, ${c("queue.remove('nhac-' + id)")} returns <b>0</b>. Why does the student still not receive a reminder?`,
  `When we removed ${c('jobId')} from ${c('BookingsController')}, why did Test 2 (triple Approve click) still stay green?`,
])}
${box('Answers', '<p style="margin:0 0 6px"><b>1)</b> The worker can be killed <i>after</i> sending and <i>before</i> inserting into <code>lab_email_log</code>; only the email provider’s idempotency key knows the email already left.</p><p style="margin:0 0 6px"><b>2)</b> Returning 0 means the job is already active or done; Step 1 re-reads PostgreSQL, sees <code>CANCELLED</code>, and skips sending.</p><p style="margin:0"><b>3)</b> Defence in depth: three jobs were created, but the idempotency key and log table blocked duplicates — <code>jobId</code> is an optimisation, handler idempotency is the guarantee.</p>', 'xanh')}`,
  },

  {
    t: 'Summary & further reading',
    body: `
${icards([
  [icoShield, 'Four layers, four failures', 'Live DB status · email log table · provider idempotency key · composite UNIQUE PK.'],
  [icoBolt, 'Real crash testing', `Spawn real processes, send real ${c('SIGKILL')}, shorten ${c('lockDuration')} (3 s) for tests.`],
  [icoCheck, 'Question a red run', 'A first-run failure can be a wrong test — decide from requirements and comment why.'],
  [icoWrench, 'Break it on purpose', `Mutate each guard to prove tests catch real bugs — clean ${c('dist')} &amp; ${c('*.tsbuildinfo')} between breaks.`],
], 2, { fs: 19 })}
${box('Related lessons & official docs', '<b>Related:</b> NestJS 9.1 (Queues with <code>@nestjs/bullmq</code>) · NestJS 8.3 (E2E tests with real DB) · Node.js 13.5 (When a worker dies).<br><b>Docs:</b> BullMQ <i>Stalled Jobs</i> (<code>lockDuration</code>, <code>stalledInterval</code>, <code>maxStalledCount</code>) · Stripe <i>Idempotent Requests</i>.', 'lam')}`,
  },
]);
