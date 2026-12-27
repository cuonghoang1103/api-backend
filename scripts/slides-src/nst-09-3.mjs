/**
 * nst-09-3 — NestJS · Chapter 9 · Lesson 9.3 "Events with @nestjs/event-emitter: decoupling modules inside one app"
 * Source: ngu-canh/bai-web.html (Chapter 9 · Lesson 9.3). All timings, logs, SQL/Redis outputs and Node 22 crash traces
 * come from real runs in the source lesson (student email domain elided as `@…`).
 */
import { lamDeck, ts, term, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-09-3',
  code: 'NEST 9.3',
  title: 'In-process events with @nestjs/event-emitter',
  sub: 'Decoupling modules inside one app — and what “in memory” costs',
};

/* SVG #1: School loudspeaker (in-memory event) vs Noticeboard (durable queue). */
const svgLoudspeaker = () => `<svg viewBox="0 0 1110 292" width="1110" height="292" font-family="Arial">
  <defs>
    <marker id="m3g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Loudspeaker -->
  <rect x="8" y="8" width="532" height="276" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="274" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">School loudspeaker  =  Event (in memory)</text>
  <!-- Speaker cone -->
  <rect x="38" y="114" width="26" height="44" rx="5" fill="#336791"/>
  <polygon points="64,114 122,86 122,186 64,158" fill="#e08a1e" stroke="#b85a2b" stroke-width="2.5"/>
  <rect x="122" y="82" width="10" height="108" rx="4" fill="#b85a2b"/>
  <!-- Sound waves -->
  <path d="M148,112 Q168,136 148,160" fill="none" stroke="#e08a1e" stroke-width="4" stroke-linecap="round"/>
  <path d="M168,94 Q198,136 168,178" fill="none" stroke="#e08a1e" stroke-width="3.5" stroke-linecap="round" opacity=".8"/>
  <path d="M190,78 Q226,136 190,194" fill="none" stroke="#e08a1e" stroke-width="3" stroke-dasharray="6 5" opacity=".6"/>
  <!-- Listeners in room -->
  <rect x="230" y="72" width="144" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="302" y="96" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Teacher A</text>
  <text x="302" y="116" text-anchor="middle" font-size="16" fill="#2f7d4f">✓ hears &amp; acts</text>
  <rect x="230" y="144" width="144" height="54" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="302" y="168" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Teacher B</text>
  <text x="302" y="188" text-anchor="middle" font-size="16" fill="#2f7d4f">✓ hears &amp; acts</text>
  <!-- Doorway + missed person -->
  <line x1="388" y1="68" x2="388" y2="210" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="7 5"/>
  <rect x="400" y="96" width="126" height="80" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="463" y="122" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Out of room</text>
  <text x="463" y="146" text-anchor="middle" font-size="16" fill="#c0392b">✗ misses it</text>
  <text x="463" y="166" text-anchor="middle" font-size="16" fill="#666">no replay</text>
  <text x="274" y="246" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Office never phones each teacher —</text>
  <text x="274" y="269" text-anchor="middle" font-size="17" fill="#a52a1d">but power cut mid-sentence loses the rest</text>

  <!-- Right: Noticeboard -->
  <rect x="570" y="8" width="532" height="276" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="836" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">School noticeboard  =  Queue (BullMQ)</text>
  <!-- Corkboard -->
  <rect x="602" y="70" width="234" height="142" rx="10" fill="#f7e5c8" stroke="#b85a2b" stroke-width="4"/>
  <!-- Pinned notes -->
  <rect x="618" y="86" width="60" height="54" rx="4" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <circle cx="648" cy="94" r="4" fill="#c0392b"/>
  <line x1="628" y1="108" x2="668" y2="108" stroke="#336791" stroke-width="2.5"/>
  <line x1="628" y1="120" x2="660" y2="120" stroke="#336791" stroke-width="2.5"/>
  <rect x="692" y="86" width="60" height="54" rx="4" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <circle cx="722" cy="94" r="4" fill="#c0392b"/>
  <line x1="702" y1="108" x2="742" y2="108" stroke="#e08a1e" stroke-width="2.5"/>
  <line x1="702" y1="120" x2="734" y2="120" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="764" y="86" width="58" height="54" rx="4" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <circle cx="793" cy="94" r="4" fill="#c0392b"/>
  <line x1="774" y1="108" x2="812" y2="108" stroke="#2f7d4f" stroke-width="2.5"/>
  <line x1="774" y1="120" x2="804" y2="120" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="719" y="182" text-anchor="middle" font-size="16" font-weight="700" fill="#7a3d12">Pinned notes wait</text>
  <text x="719" y="201" text-anchor="middle" font-size="16" fill="#7a3d12">survive restarts</text>
  <!-- Arrow to worker -->
  <line x1="844" y1="140" x2="914" y2="140" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m3g)"/>
  <text x="879" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">later</text>
  <rect x="922" y="96" width="156" height="88" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1000" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Worker returns</text>
  <text x="1000" y="148" text-anchor="middle" font-size="16" fill="#2f7d4f">✓ takes note</text>
  <text x="1000" y="170" text-anchor="middle" font-size="16" fill="#555">retries on fail</text>
  <text x="836" y="246" text-anchor="middle" font-size="17" font-weight="700" fill="#555">Message stays until someone takes it —</text>
  <text x="836" y="269" text-anchor="middle" font-size="17" fill="#1f6b40">durable, retryable, crosses processes</text>
</svg>`;

/* SVG #2: Direct calls (tight coupling) vs In-process events (dependency inversion). */
const svgDecouple = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs>
    <marker id="m4r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m4b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m4g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Left: Direct calls -->
  <rect x="8" y="6" width="526" height="304" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="271" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">BEFORE: direct calls (tight coupling)</text>
  <rect x="26" y="120" width="176" height="76" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="114" y="153" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">BookingsService</text>
  <text x="114" y="178" text-anchor="middle" font-size="16" fill="#555">imports all 3</text>
  <line x1="202" y1="138" x2="292" y2="86" stroke="#c0392b" stroke-width="2.8" marker-end="url(#m4r)"/>
  <line x1="202" y1="158" x2="292" y2="158" stroke="#c0392b" stroke-width="2.8" marker-end="url(#m4r)"/>
  <line x1="202" y1="178" x2="292" y2="230" stroke="#c0392b" stroke-width="2.8" marker-end="url(#m4r)"/>
  <rect x="298" y="56" width="218" height="58" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="407" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#333">NotificationsModule</text>
  <text x="407" y="104" text-anchor="middle" font-size="16" fill="#666">send email</text>
  <rect x="298" y="129" width="218" height="58" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="407" y="155" text-anchor="middle" font-size="17" font-weight="700" fill="#333">StatsModule</text>
  <text x="407" y="177" text-anchor="middle" font-size="16" fill="#666">+1 approval counter</text>
  <rect x="298" y="202" width="218" height="58" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="407" y="228" text-anchor="middle" font-size="17" font-weight="700" fill="#333">RealtimeModule</text>
  <text x="407" y="250" text-anchor="middle" font-size="16" fill="#666">live update (Ch 10)</text>
  <text x="271" y="294" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Every new side effect edits BookingsService</text>

  <!-- Right: Event bus -->
  <rect x="556" y="6" width="546" height="304" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="829" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">AFTER: in-process event (decoupled)</text>
  <rect x="572" y="120" width="164" height="76" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="654" y="153" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Bookings</text>
  <text x="654" y="178" text-anchor="middle" font-size="16" fill="#555">knows no one</text>
  <line x1="736" y1="158" x2="782" y2="158" stroke="#336791" stroke-width="3" marker-end="url(#m4b)"/>
  <text x="759" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">emit</text>
  <rect x="786" y="114" width="134" height="88" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="853" y="148" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Event</text>
  <text x="853" y="170" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Emitter2</text>
  <text x="853" y="192" text-anchor="middle" font-size="16" fill="#666">in memory</text>
  <line x1="920" y1="136" x2="956" y2="86" stroke="#2f7d4f" stroke-width="2.8" stroke-dasharray="6 4" marker-end="url(#m4g)"/>
  <line x1="920" y1="158" x2="956" y2="158" stroke="#2f7d4f" stroke-width="2.8" stroke-dasharray="6 4" marker-end="url(#m4g)"/>
  <line x1="920" y1="180" x2="956" y2="230" stroke="#2f7d4f" stroke-width="2.8" stroke-dasharray="6 4" marker-end="url(#m4g)"/>
  <rect x="960" y="56" width="128" height="58" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1024" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">ThongBao</text>
  <text x="1024" y="104" text-anchor="middle" font-size="16" fill="#666">email</text>
  <rect x="960" y="129" width="128" height="58" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1024" y="155" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">ThongKe</text>
  <text x="1024" y="177" text-anchor="middle" font-size="16" fill="#666">booking.*</text>
  <rect x="960" y="202" width="128" height="58" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1024" y="228" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Realtime</text>
  <text x="1024" y="250" text-anchor="middle" font-size="16" fill="#666">Ch 10</text>
  <text x="829" y="294" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Both sides import only BookingApproved class</text>
</svg>`;

/* SVG #3: Execution timeline of first real run (0 ms → 17 ms → ~317 ms). */
const svgFirstRun = () => `<svg viewBox="0 0 1110 164" width="1110" height="164" font-family="Arial">
  <defs>
    <marker id="m7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <line x1="40" y1="84" x2="1076" y2="84" stroke="#b85a2b" stroke-width="4" marker-end="url(#m7)"/>
  <!-- Node 1: 0 ms -->
  <circle cx="115" cy="84" r="11" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="115" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">0 ms · BEGIN</text>
  <text x="115" y="58" text-anchor="middle" font-size="16" fill="#555">UPDATE + emit()</text>
  <text x="115" y="122" text-anchor="middle" font-size="16" fill="#555">BookingsService</text>
  <!-- Node 2: ~5 ms -->
  <circle cx="375" cy="84" r="11" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <text x="375" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Sync listener</text>
  <text x="375" y="58" text-anchor="middle" font-size="16" fill="#555">ThongKeListener (+1)</text>
  <text x="375" y="122" text-anchor="middle" font-size="16" fill="#555">runs immediately</text>
  <!-- Node 3: 17 ms -->
  <circle cx="645" cy="84" r="12" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="645" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">17 ms · COMMIT</text>
  <text x="645" y="58" text-anchor="middle" font-size="16" fill="#1f6b40">HTTP 200 returned</text>
  <text x="645" y="122" text-anchor="middle" font-size="16" fill="#555">row now APPROVED</text>
  <!-- Node 4: ~317 ms -->
  <circle cx="940" cy="84" r="11" fill="#b85a2b" stroke="#fff" stroke-width="3"/>
  <text x="940" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">~317 ms · SMTP done</text>
  <text x="940" y="58" text-anchor="middle" font-size="16" fill="#555">ThongBaoListener</text>
  <text x="940" y="122" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">own pool reads APPROVED</text>
  <text x="940" y="146" text-anchor="middle" font-size="16" fill="#666">pushes to Redis nst:hopthu</text>
</svg>`;

/* SVG #4: Two DB connections when emitAsync awaits inside an open transaction. */
const svgMvcc = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs>
    <marker id="m9b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m9r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Conn 1 -->
  <rect x="10" y="10" width="348" height="222" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="184" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Conn 1 · BookingsService</text>
  <text x="28" y="76" font-size="17" fill="#333">1. BEGIN</text>
  <text x="28" y="106" font-size="17" fill="#333">2. UPDATE status = 'APPROVED'</text>
  <rect x="24" y="122" width="320" height="44" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2"/>
  <text x="184" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">3. await emitAsync() — 300ms</text>
  <text x="28" y="198" font-size="17" font-weight="700" fill="#a52a1d">4. COMMIT (not reached yet!)</text>
  <!-- Arrows to PG -->
  <line x1="358" y1="100" x2="410" y2="100" stroke="#336791" stroke-width="3" marker-end="url(#m9b)"/>
  <!-- PostgreSQL -->
  <rect x="416" y="34" width="268" height="174" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="550" y="68" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">PostgreSQL (MVCC)</text>
  <rect x="434" y="84" width="232" height="46" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="550" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Conn 1 sees: APPROVED</text>
  <rect x="434" y="142" width="232" height="46" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="1.8"/>
  <text x="550" y="170" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Everyone else: PENDING</text>
  <!-- Arrow from PG to Conn 2 -->
  <line x1="684" y1="165" x2="736" y2="165" stroke="#c0392b" stroke-width="3" marker-end="url(#m9r)"/>
  <!-- Conn 2 -->
  <rect x="742" y="10" width="358" height="222" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="921" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Conn 2 · ThongBaoListener</text>
  <text x="760" y="78" font-size="17" fill="#333">1. Waits 300 ms (SMTP)</text>
  <text x="760" y="110" font-size="17" fill="#333">2. SELECT status WHERE id = 7</text>
  <text x="760" y="144" font-size="17" font-weight="800" fill="#c0392b">3. Reads: PENDING (uncommitted!)</text>
  <text x="760" y="180" font-size="17" fill="#333">4. Emails “approved” before anyone</text>
  <text x="782" y="206" font-size="17" fill="#333">else can see the approval</text>
</svg>`;

/* SVG #5: Emitting before COMMIT — rollback leaves a ghost email. */
const svgRollback = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs>
    <marker id="m12" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m12r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="10" y="14" width="166" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="93" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. BEGIN</text>
  <text x="93" y="70" text-anchor="middle" font-size="16" fill="#555">tx starts</text>
  <line x1="176" y1="50" x2="216" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#m12)"/>

  <rect x="220" y="14" width="194" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="317" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. UPDATE #13</text>
  <text x="317" y="70" text-anchor="middle" font-size="16" fill="#555">status = APPROVED</text>
  <line x1="414" y1="50" x2="454" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#m12)"/>

  <rect x="458" y="14" width="194" height="72" rx="10" fill="#fff3c4" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. emit() EARLY</text>
  <text x="555" y="70" text-anchor="middle" font-size="16" fill="#7a3d12">schedules email</text>
  <line x1="652" y1="50" x2="692" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#m12)"/>

  <!-- Ghost email branch -->
  <line x1="555" y1="86" x2="555" y2="114" stroke="#c0392b" stroke-width="3" marker-end="url(#m12r)"/>
  <rect x="378" y="118" width="354" height="34" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="555" y="141" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">Email SENT — cannot be rolled back!</text>

  <rect x="696" y="14" width="194" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="793" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">4. INSERT audit</text>
  <text x="793" y="70" text-anchor="middle" font-size="16" fill="#c0392b">CHECK fails!</text>
  <line x1="890" y1="50" x2="928" y2="50" stroke="#c0392b" stroke-width="3" marker-end="url(#m12r)"/>

  <rect x="932" y="14" width="170" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="1017" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">5. ROLLBACK</text>
  <text x="1017" y="70" text-anchor="middle" font-size="16" fill="#a52a1d">DB = PENDING</text>
</svg>`;

/* SVG #6: NestJS startup lifecycle — why onModuleInit emits into thin air. */
const svgBootstrap = () => `<svg viewBox="0 0 1110 156" width="1110" height="156" font-family="Arial">
  <defs>
    <marker id="m13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="10" y="12" width="328" height="132" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="174" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">1. onModuleInit()</text>
  <text x="174" y="74" text-anchor="middle" font-size="17" fill="#333">0 listeners attached yet</text>
  <text x="174" y="102" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">emit() returns false</text>
  <text x="174" y="128" text-anchor="middle" font-size="16" fill="#666">silently dropped — no error</text>

  <line x1="338" y1="78" x2="386" y2="78" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m13)"/>

  <rect x="392" y="12" width="326" height="132" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="555" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">2. EventEmitterModule</text>
  <text x="555" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">onApplicationBootstrap()</text>
  <text x="555" y="102" text-anchor="middle" font-size="17" fill="#333">discovers &amp; attaches @OnEvent</text>
  <text x="555" y="128" text-anchor="middle" font-size="16" fill="#666">runs before modules that import it</text>

  <line x1="718" y1="78" x2="766" y2="78" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m13)"/>

  <rect x="772" y="12" width="328" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="936" y="44" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">3. YourService</text>
  <text x="936" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">onApplicationBootstrap()</text>
  <text x="936" y="102" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">emit() returns true</text>
  <text x="936" y="128" text-anchor="middle" font-size="16" fill="#555">or waitUntilReady()</text>
</svg>`;

/* SVG #7: kill -9 wipes in-memory listeners while DB keeps APPROVED. */
const svgCrash = () => `<svg viewBox="0 0 430 330" width="430" height="330" font-family="Arial">
  <defs>
    <marker id="m14" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="8" y="8" width="414" height="134" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="215" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Process 1 RAM (pid 403794)</text>
  <rect x="26" y="54" width="378" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="215" y="82" text-anchor="middle" font-size="17" fill="#333">ThongBaoListener waiting 300ms SMTP…</text>
  <text x="215" y="126" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">⚡ kill -9 → RAM WIPED INSTANTLY</text>

  <line x1="215" y1="142" x2="215" y2="178" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m14)"/>
  <text x="228" y="166" font-size="16" font-weight="700" fill="#c0392b">restart</text>

  <rect x="8" y="186" width="198" height="136" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="107" y="218" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">PostgreSQL Disk</text>
  <text x="107" y="252" text-anchor="middle" font-size="18" font-weight="700" fill="#333">id = 7</text>
  <text x="107" y="278" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">APPROVED</text>
  <text x="107" y="306" text-anchor="middle" font-size="16" fill="#2f7d4f">✓ survived crash</text>

  <rect x="224" y="186" width="198" height="136" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="323" y="218" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Process 2 RAM</text>
  <text x="323" y="252" text-anchor="middle" font-size="17" fill="#555">pid 403839</text>
  <text x="323" y="278" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">nst:hopthu = 0</text>
  <text x="323" y="306" text-anchor="middle" font-size="16" fill="#a52a1d">✗ no retry, no trace</text>
</svg>`;

/* SVG #8: Transactional Outbox pattern (recognition level). */
const svgOutbox = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="m16b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m16o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Service -->
  <rect x="8" y="64" width="184" height="128" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="100" y="114" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Bookings</text>
  <text x="100" y="140" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Service</text>
  <text x="100" y="168" text-anchor="middle" font-size="16" fill="#555">approve(id)</text>

  <line x1="192" y1="128" x2="238" y2="128" stroke="#336791" stroke-width="3.5" marker-end="url(#m16b)"/>

  <!-- Single DB Transaction -->
  <rect x="244" y="10" width="338" height="244" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="413" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">ONE DB Transaction (atomic)</text>
  <rect x="266" y="56" width="294" height="68" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="413" y="85" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">1. UPDATE bookings</text>
  <text x="413" y="110" text-anchor="middle" font-size="16" fill="#555">SET status = 'APPROVED'</text>
  <rect x="266" y="138" width="294" height="68" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="413" y="167" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">2. INSERT INTO outbox</text>
  <text x="413" y="192" text-anchor="middle" font-size="16" fill="#7a3d12">'booking.approved', sent=false</text>
  <text x="413" y="236" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Commit ⇒ both · Rollback ⇒ neither</text>

  <!-- Relay arrow -->
  <line x1="582" y1="172" x2="646" y2="82" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m16o)"/>
  <text x="602" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">poll</text>

  <!-- Relay worker -->
  <rect x="650" y="22" width="194" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="747" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Relay worker</text>
  <text x="747" y="86" text-anchor="middle" font-size="16" fill="#555">reads unsent rows</text>
  <text x="747" y="110" text-anchor="middle" font-size="16" fill="#555">separate process</text>

  <line x1="844" y1="75" x2="896" y2="75" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m16o)"/>

  <!-- Queue / Broker -->
  <rect x="902" y="22" width="200" height="106" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1002" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Queue / Broker</text>
  <text x="1002" y="86" text-anchor="middle" font-size="16" fill="#555">BullMQ · Kafka</text>
  <text x="1002" y="110" text-anchor="middle" font-size="16" fill="#555">durable delivery</text>

  <!-- Mark sent -->
  <line x1="747" y1="128" x2="747" y2="164" stroke="#b85a2b" stroke-width="3" marker-end="url(#m16o)"/>
  <rect x="650" y="170" width="452" height="76" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="876" y="202" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Mark outbox row sent = true</text>
  <text x="876" y="228" text-anchor="middle" font-size="16" fill="#555">At-least-once publishing — zero lost messages</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 9 — Work outside the request', bai: '9.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'In-process events with<br>@nestjs/event-emitter',
    sub: 'Decoupling modules inside one app —<br>and measuring what “in memory” costs.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: icards([
      [
        iconSvg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>', '#336791'),
        'Decouple modules cheaply',
        `Invert dependencies: ${c('BookingsService')} announces “booking approved” without importing notifications, stats, or realtime.`,
      ],
      [
        iconSvg('<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>', '#2f7d4f'),
        'Wire @nestjs/event-emitter',
        `Typed event class, ${c('EventEmitter2')}, ${c('@OnEvent')} listeners, and ${c('booking.*')} wildcards with full Nest DI.`,
      ],
      [
        iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e'),
        'emit vs emitAsync &amp; { async: true }',
        'Two measured surprises: why one option silently cancels waiting, and why waiting inside a transaction reads <b>PENDING</b>.',
      ],
      [
        iconSvg('<path d="M12 3l9 16H3L12 3z"/><path d="M12 10v4"/><circle cx="12" cy="17" r=".8" fill="#c0392b"/>', '#c0392b'),
        'Four measured sharp edges',
        `Unhandled pod crashes on Node 22, ghost emails on rollback, early startup emits, ${c('kill -9')} loss — plus Event vs Queue vs Outbox.`,
      ],
    ], 2, { fs: 20 }) +
    box('Measured, not guessed', 'Every timing, status, stack trace, and crash in this lesson was measured live on <b>Node 22.22.2 · Nest 12 · PostgreSQL · Redis</b>.', 'lam'),
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday analogy: the school loudspeaker',
    body: svgLoudspeaker() +
      `<p style="font-size:21px;margin:0">The office announces <i>“class 10A1 moves to room 201”</i> — whoever cares acts; the office never calls each teacher.</p>` +
      two(
        box('Why it is cheap', 'One broadcast decouples the office from every room — zero per-teacher wiring.', 'xanh'),
        box('Why it has sharp edges', 'A loudspeaker has <b>no memory</b>. Need memory? Use a <b>noticeboard</b> (a queue).', 'do2'),
      ),
  },

  /* 4. Why events? Dependency inversion */
  {
    t: 'Why events? Inverting module dependencies',
    body: svgDecouple() +
      two(
        box('Dependency inversion', `Only the shared <b>event class</b> crosses module boundaries. Adding a 4th side effect requires <b>zero edits</b> to ${c('BookingsService')}.`, 'xanh'),
        box('Scope: inside one process', `${c('@nestjs/event-emitter')} runs <b>in memory</b> inside one Node process. Cheap to wire — now let us measure what “in memory” costs.`, 'lam'),
      ),
  },

  /* 5. Wiring (1/2) */
  {
    t: 'Wiring (1/2): event class & module setup',
    body: two(
      cot(
        `<div class="tcap" style="font-size:19px">1. Shared event class — su-kien.ts</div>`,
        ts(`export class BookingApproved {
  static readonly TEN = 'booking.approved';
  constructor(
    readonly bookingId: number,
    readonly to: string,
  ) {}
}`),
        box('Why a class, not a raw string?', `Both emitter and listeners import ${c('BookingApproved')}. A typo in the name or payload becomes a <b>compile error</b>.`, 'xanh'),
      ),
      cot(
        `<div class="tcap" style="font-size:19px">2. Module registration — app.module.ts</div>`,
        ts(`@Module({
  imports: [
    EventEmitterModule.forRoot({ wildcard: true }),
  ],
  controllers: [BookingsController],
  providers: [
    BookingsService,
    ThongBaoListener,
    ThongKeListener,
  ],
})
export class AppModule93 {}`, { sm: true, hl: [3, 8, 9] }),
        box('Wildcards & DI', `Use ${c('forRoot({ wildcard: true })')} for ${c('booking.*')} (delimiter ${c('.')}). Listeners are ordinary providers discovered at startup with full DI.`, 'lam'),
      ),
    ),
  },

  /* 6. Wiring (2/2) */
  {
    t: 'Wiring (2/2): emitter & listeners',
    body: two(
      cot(
        `<div class="tcap" style="font-size:19px">3. Emitter — BookingsService.approve()</div>`,
        ts(`await c.query('BEGIN');
await c.query(\`UPDATE bookings SET status='APPROVED'
  WHERE id = $1\`, [id]);
const ev = new BookingApproved(id, \`sv\${id}@…\`);
if (process.env.CHO)
  await this.events.emitAsync(BookingApproved.TEN, ev);
else
  this.events.emit(BookingApproved.TEN, ev);
// id 13 violates check constraint after emit
await c.query(\`INSERT INTO audit(booking_id, action)
  VALUES ($1, 'approve')\`, [id]);
await c.query('COMMIT');`, { sm: true, hl: [6, 8] }),
      ),
      cot(
        `<div class="tcap" style="font-size:19px">4. Listeners — ThongBao &amp; ThongKe</div>`,
        ts(`@OnEvent(BookingApproved.TEN,
  { async: !KHONG_ASYNC, suppressErrors: SUPPRESS })
async guiEmail(e: BookingApproved) {
  await delay(Number(process.env.MAIL_MS ?? 300));
  const { rows } = await this.pool.query( // own pool
    'SELECT status FROM bookings WHERE id = $1',
    [e.bookingId]);
  await this.r.rpush('nst:hopthu', msg); // DB status
}
@OnEvent('booking.*', { suppressErrors: SUPPRESS })
dem(e: BookingApproved) {
  if (DEM_LOI) throw new Error('bộ đếm hỏng');
  this.log.log(\`+1 lượt duyệt (lịch #\${e.bookingId})\`);
}`, { sm: true, hl: [1, 5, 10] }),
      ),
    ) +
    box('Watch the email listener’s own DB pool', `${c('ThongBaoListener')} queries PostgreSQL with its <b>own connection pool</b> and writes ${c('DB lúc gửi')} (DB status at send time) to Redis — watch that column in the next slides.`, 'lam'),
  },

  /* 7. First real run */
  {
    t: 'First real run: 17 ms HTTP, async email',
    body: term(`$ curl -s -w ' (%{http_code}, %{time_total}s)' -X PATCH localhost:41931/bookings/7/approve
{"id":7,"status":"APPROVED"} (200, 0.023983s)
$ redis-cli LRANGE nst:hopthu 0 -1
sv7@… | Lịch #7 đã được duyệt (DB lúc gửi: APPROVED)
—— log tiến trình 1 (pid 335734 sẵn sàng)
[Nest] LOG [ThongKeListener] +1 lượt duyệt (lịch #7)
[Nest] LOG [BookingsService] approve(7) trả về sau 17 ms
[Nest] LOG [ThongBaoListener] đã gửi email cho lịch #7`, { sm: true, hl: [2, 4, 7] }) +
    svgFirstRun() +
    box('Why HTTP took 17 ms instead of 317 ms', `${c('emit()')} returned immediately. ${c('ThongBaoListener')} finished its 300 ms SMTP call <b>after COMMIT</b>, so its separate DB pool read <b>APPROVED</b>.`, 'xanh'),
  },

  /* 8. emit, emitAsync, and { async: true } */
  {
    t: 'emit, emitAsync & the option that cancels waiting',
    body: bang(
      ['Call', 'Listener option', 'Request time', 'Status seen by listener'],
      [
        [c('emit'), c('{ async: true }'), '17 ms', '<span class="xanh">APPROVED</span>'],
        [c('emitAsync'), c('{ async: true }'), '<b>19 ms — did NOT wait</b>', '<span class="xanh">APPROVED</span>'],
        [c('emitAsync'), 'no ' + c('async'), '<b>325 ms — waited</b>', '<span class="do">PENDING</span>'],
        [c('emit'), 'no ' + c('async'), '17 ms', '<span class="xanh">APPROVED</span>'],
      ],
      { crit: true, co: 21, hl: [1, 2] },
    ) +
    two(
      box('Surprise 1 · { async: true } cancels waiting', `EventEmitter2 runs ${c('{ async: true }')} listeners on a later tick, so ${c('emitAsync')} has <b>nothing to await</b>.<br>Pick one pattern: wait (${c('emitAsync')}, no ${c('async')}) or fire-and-forget.`, 'do2'),
      box('Surprise 2 · Waiting inside a transaction', `When ${c('approve()')} awaits the listener, it runs <b>inside the open TX</b> on a second DB connection — reading <span class="do">PENDING</span> before anyone else sees it.<br>The email says “approved” before <b>COMMIT</b>.`, ''),
    ),
  },

  /* 9. Proof: emitAsync with vs without async */
  {
    t: 'Measured proof: emitAsync with vs without async',
    body: two(
      term(`$ PATCH /bookings/7/approve
{"id":7,"status":"APPROVED"} (200, 0.026205s)
$ redis-cli LRANGE nst:hopthu 0 -1
sv7@… | Lịch #7 đã được duyệt (DB lúc gửi: APPROVED)
[ThongKeListener] +1 lượt duyệt (lịch #7)
[BookingsService] approve(7) trả về sau 19 ms
[ThongBaoListener] đã gửi email cho lịch #7`, { sm: true, hl: [2, 4, 6], title: 'emitAsync + { async: true } → 19 ms' }),
      term(`$ PATCH /bookings/7/approve
{"id":7,"status":"APPROVED"} (200, 0.333243s)
$ redis-cli LRANGE nst:hopthu 0 -1
sv7@… | Lịch #7 đã được duyệt (DB lúc gửi: PENDING)
[ThongKeListener] +1 lượt duyệt (lịch #7)
[ThongBaoListener] đã gửi email cho lịch #7
[BookingsService] approve(7) trả về sau 325 ms`, { sm: true, hl: [2, 4, 7], title: 'emitAsync + no async → 325 ms (waited)' }),
    ) + svgMvcc(),
  },

  /* 10. Listener errors: swallowed or fatal */
  {
    t: 'Listener errors: swallowed by default, fatal with emit()',
    body: `<p style="font-size:21px;margin:0">${c('@nestjs/event-emitter')} wraps every listener in an async ${c('try/catch')} (${c('wrapFunctionInTryCatchBlocks')}). Watch what happens when ${c('ThongKeListener')} throws ${c('bộ đếm hỏng')} (counter broken):</p>` +
    two(
      term(`$ PATCH /bookings/7/approve
{"id":7,"status":"APPROVED"} (200, 0.021728s)
$ redis-cli LRANGE nst:hopthu 0 -1
sv7@… | Lịch #7 đã được duyệt (DB lúc gửi: APPROVED)
[Nest] ERROR [Event] bộ đếm hỏng
Error: bộ đếm hỏng
    at ThongKeListener.dem (listeners.js:43:19)
[BookingsService] approve(7) trả về sau 15 ms
[ThongBaoListener] đã gửi email cho lịch #7`, { sm: true, hl: [2, 5], title: 'suppressErrors: true (default) + emit()' }),
      term(`$ PATCH /bookings/7/approve
 (000, 0.029697s)
$ redis-cli LRANGE nst:hopthu 0 -1

file:///.../dist/b93/listeners.js:43
            throw new Error('bộ đếm hỏng');
                  ^
Error: bộ đếm hỏng
Node.js v22.22.2`, { sm: true, hl: [2, 6, 9], title: 'suppressErrors: false + emit() → CRASH' }),
    ) +
    box('Why curl got HTTP 000 and the whole pod died', `The wrapper is <b>async</b>, so rethrowing creates an <b>unhandled promise rejection</b> that ${c('emit()')} never awaits — terminating <b>Node.js v22</b> and killing every in-flight request on that pod.`, 'do2'),
  },

  /* 11. suppressErrors: false + emitAsync() */
  {
    t: 'suppressErrors: false + emitAsync() still has a trap',
    body: term(`$ curl -s -w ' (%{http_code}, %{time_total}s)' -X PATCH localhost:41931/bookings/7/approve
{"statusCode":500,"message":"Internal server error"} (500, 0.020674s)
$ redis-cli LRANGE nst:hopthu 0 -1
sv7@… | Lịch #7 đã được duyệt (DB lúc gửi: PENDING)
—— log tiến trình 1 (pid 477097 sẵn sàng)
[Nest] LOG [BookingsService] approve(7) trả về sau 13 ms
[Nest] ERROR [ExceptionsHandler] Error: bộ đếm hỏng
[Nest] LOG [ThongBaoListener] đã gửi email cho lịch #7`, { sm: true, hl: [2, 4, 7, 8], title: 'suppressErrors: false + emitAsync()' }) +
    vsd(
      `<ul style="font-size:19px;margin:0">
        <li>Process stayed alive and caller got <b>HTTP 500</b></li>
        <li>The DB transaction <b>rolled back</b></li>
        <li>Yet ${c('ThongBaoListener')} <b>still sent “approved”</b> (reading <b class="do">PENDING</b>)!</li>
        <li><b>Listeners are never part of your DB transaction.</b></li>
      </ul>`,
      `<ul style="font-size:19px;margin:0">
        <li><b>Never</b> pair ${c('suppressErrors: false')} with ${c('emit()')}</li>
        <li>Using ${c('emit()')}? Keep default ${c('suppressErrors: true')} and alert from inside the listener</li>
        <li>Need caller to catch errors? Use ${c('emitAsync()')} <b>after COMMIT</b> with ${c('try/catch')}</li>
      </ul>`,
      '✗ What still went wrong',
      '✓ Safe error-handling rules',
    ),
  },

  /* 12. Emitting before COMMIT */
  {
    t: 'Sharp edge: emitting before COMMIT',
    body: svgRollback() +
      term(`$ curl -s -w ' (%{http_code}, %{time_total}s)' -X PATCH localhost:41931/bookings/13/approve
{"statusCode":500,"message":"Internal server error"} (500, 0.021795s)
$ psql -c "SELECT id, status FROM bookings WHERE id = 13"
 id | status
----+---------
 13 | PENDING
$ redis-cli LRANGE nst:hopthu 0 -1
sv13@… | Lịch #13 đã được duyệt (DB lúc gửi: PENDING)
[Nest] ERROR ... violates check constraint "audit_booking_id_check"`, { sm: true, hl: [2, 6, 8] }) +
      box('Rule: emit only after data is durable', `Booking 13 is still <b>PENDING</b>, yet the student received an approval email. Inside a Prisma interactive TX or CLS ${c('@Transactional')} (6.2), collect events and emit <b>after COMMIT</b>.`, 'xanh'),
  },

  /* 13. Emitting too early at startup */
  {
    t: 'Sharp edge: emitting too early at startup',
    body: svgBootstrap() +
      two(
        term(`$ redis-cli LRANGE nst:hopthu 0 -1

—— log tiến trình 1
[BookingsService] emit trong onModuleInit trả về false
pid 462370 sẵn sàng`, { sm: true, hl: [4], title: 'SOM=1 · onModuleInit() → silent loss' }),
        term(`$ redis-cli LRANGE nst:hopthu 0 -1
som@… | Lịch #2 đã được duyệt (DB lúc gửi: PENDING)
—— log tiến trình 1
[ThongKeListener] +1 lượt duyệt (lịch #2)
WARN emit trong onApplicationBootstrap trả về true
[ThongBaoListener] đã gửi email cho lịch #2`, { sm: true, hl: [2, 5], title: 'SOM=2 · onApplicationBootstrap() → works' }),
      ) +
      box('Safe startup rule', `Listeners are attached in ${c('EventEmitterModule')}'s ${c('onApplicationBootstrap')}, which runs before yours because you import it. Emit from ${c('onApplicationBootstrap')} or later — or await ${c('EventEmitterReadinessWatcher.waitUntilReady()')}.`, 'lam'),
  },

  /* 14. Crash loses everything in flight */
  {
    t: 'Sharp edge: a crash loses everything in flight',
    body: two(
      term(`$ PATCH localhost:41931/bookings/7/approve
{"id":7,"status":"APPROVED"} (200, 0.019219s)
$ kill -9 <pid>
$ psql -c "SELECT id, status FROM bookings WHERE id=7"
 id |  status
----+----------
  7 | APPROVED
$ redis-cli LLEN nst:hopthu
0
—— log tiến trình 1 (pid 403794)
[ThongKeListener] +1 lượt duyệt (lịch #7)
[BookingsService] approve(7) trả về sau 13 ms
—— log tiến trình 2 (pid 403839 sẵn sàng)`, { sm: true, hl: [3, 7, 9], title: 'kill -9 mid-SMTP · real run' }),
      svgCrash(),
      'r64',
    ) +
    box('The real cost of “in memory”', 'The approval committed; the email listener died mid-SMTP. After restart there is <b>no trace an email was owed</b> — nothing to retry, nothing to inspect.', 'do2'),
  },

  /* 15. Event, Queue, or Outbox? */
  {
    t: 'Event, Queue (BullMQ), or Outbox?',
    body: bang(
      ['Property', 'Event (in memory)', 'Queue (BullMQ)', 'Transactional Outbox'],
      [
        ['Survives a crash', '<span class="do">No</span>', 'After ' + c('add()') + ' returns', '<span class="xanh">Yes — same TX as data</span>'],
        ['Retries &amp; history', '<span class="do">No</span>', '<span class="xanh">Yes</span>', '<span class="xanh">Via relay + queue</span>'],
        ['Crosses processes', '<span class="do">No</span>', '<span class="xanh">Yes</span>', '<span class="xanh">Yes</span>'],
        ['Use for', 'Cheap side effects you can lose: counters, cache invalidation, logs; decoupling modules', 'Emails, payments, calls to other systems', 'When “data saved but message lost” is unacceptable'],
      ],
      { crit: true, co: 20 },
    ) +
    box('Common hybrid pattern: Event → queue.add()', `Use an <b>in-process event</b> to keep modules decoupled, and have the listener only call ${c('queue.add()')} — fast decoupling plus durable, retryable jobs in BullMQ.`, 'xanh'),
  },

  /* 16. Transactional Outbox */
  {
    t: 'Transactional Outbox (recognition level)',
    body: svgOutbox() +
      two(
        box('Why it closes the final gap', `Even a crash right after ${c('COMMIT')} leaves the row in ${c('outbox')}. <b>Commit ⇒ message exists; Rollback ⇒ it never existed.</b>`, 'xanh'),
        box('Lightweight version in Lesson 9.5', 'The database is the source of truth: a scheduled sweep re-enqueues approved bookings that still have no email recorded.', 'lam'),
      ),
  },

  /* 17. On the job: code review */
  {
    t: 'On the job: code review with a measurement',
    body: box('Review scenario', `A teammate opens a PR with ${c("@OnEvent('order.paid', { suppressErrors: false })")} paired with ${c('this.events.emit(...)')} so listener errors will not be hidden.`, 'lam') +
      vsd(
        `<p style="font-size:21px;margin:0">“I think ${c('suppressErrors: false')} looks risky here — maybe remove it?”</p>
        <p style="font-size:19px;margin:12px 0 0;color:#666">Sounds like personal preference. Easy to push back on under a deadline.</p>`,
        `<p style="font-size:21px;margin:0">“With ${c('emit()')}, one thrown error becomes an unhandled rejection that <b>kills the Node 22 pod</b> (HTTP 000 for all in-flight requests).”</p>
        <p style="font-size:19px;margin:12px 0 0"><b>Fix:</b> use ${c('emitAsync()')} with call-site handling, or keep the default and alert from the listener.</p>`,
        '✗ Opinion-only review',
        '✓ Measurement-backed review',
      ) +
      box('Senior engineering habit', 'Reviews that cite a <b>reproducible measurement</b> get accepted far faster than “I think this is risky”.', 'xanh'),
  },

  /* 18. Exercise + Solution */
  {
    t: 'Exercise (15 min): emit only after COMMIT',
    body: `<p style="font-size:20px;margin:0"><b>Task:</b> Rewrite ${c('approve()')} (${c('BookingsServiceSua')}) so booking <b>13</b> (rollback) sends <b>0 emails</b>, and booking <b>7</b> sends <b>1 email</b> reading ${c('APPROVED')}.</p>` +
      two(
        ts(`const sauCommit: BookingApproved[] = []; // collect
try {
  await c.query('BEGIN');
  await c.query(\`UPDATE bookings SET status='APPROVED'
    WHERE id = $1\`, [id]);
  sauCommit.push(new BookingApproved(id, \`sv\${id}@…\`));
  await c.query(\`INSERT INTO audit(booking_id, action)
    VALUES ($1, 'approve')\`, [id]);
  await c.query('COMMIT');
} catch (e) { await c.query('ROLLBACK'); throw e; }
finally { c.release(); }
for (const ev of sauCommit)
  this.events.emit(BookingApproved.TEN, ev);`, { sm: true, hl: [1, 6, 12, 13] }),
        term(`$ PATCH /bookings/13/approve
{"statusCode":500,...} (500, 0.030923s)
 id | status  →  13 | PENDING   (hopthu: empty)
[ExceptionsHandler] ... audit_booking_id_check

$ PATCH /bookings/7/approve
{"id":7,"status":"APPROVED"} (200, 0.039137s)
sv7@… | Lịch #7 đã được duyệt (DB lúc gửi: APPROVED)
[ThongKeListener] +1 lượt duyệt (lịch #7)
[BookingsServiceSua] approve(7) xong, đã phát 1 sự kiện
[ThongBaoListener] đã gửi email cho lịch #7`, { sm: true, hl: [2, 3, 7, 8], title: 'Verified: #13 rollback · #7 commit' }),
      ) +
      box('Remaining gap', `A crash between ${c('COMMIT')} and ${c('emit()')} still loses the event — a <b>transactional outbox</b> closes that final gap.`, 'lam'),
  },

  /* 19. Check yourself (interview questions) */
  {
    t: 'Check yourself — interviewers will ask',
    giua: true,
    body: `<p style="font-size:19px;color:#666;margin:0">Pause and answer each question in your own words before checking the answers below:</p>` +
      steps([
        `When do you use <b>EventEmitter</b> and when a <b>queue (BullMQ)</b>?`,
        `How do ${c('emit')} and ${c('emitAsync')} differ — and what does ${c('{ async: true }')} do?`,
        `Why can an event listener send an email for data that was <b>rolled back</b>?`,
        `What is the <b>transactional outbox</b> pattern?`,
      ]) +
      box('Answers', `<div style="display:flex;flex-direction:column;gap:5px;font-size:20px;line-height:1.36">
        <div><b>1)</b> Events decouple cheap, droppable side effects; queues survive crashes, retry, and cross processes.</div>
        <div><b>2)</b> ${c('emit')} returns immediately; ${c('emitAsync')} awaits listeners (unless registered with ${c('async: true')}) and forwards errors.</div>
        <div><b>3)</b> Emitted inside the transaction; external side effects do not roll back — emit after ${c('COMMIT')} or use an outbox.</div>
        <div><b>4)</b> Write the message row into an ${c('outbox')} table in the same TX as data; a relay publishes it later (at-least-once, zero lost messages).</div>
      </div>`, 'xanh'),
  },

  /* 20. Summary & Key terms */
  {
    t: 'Summary & key terms',
    body: two(
      cot(
        `<div class="tcap" style="font-size:20px">Five takeaways</div>`,
        `<ul style="font-size:20px;gap:7px">
          <li>Events decouple modules; use an <b>event class</b> for name + typed payload.</li>
          <li>${c('{ async: true }')} listeners are <b>never awaited</b>, even by ${c('emitAsync')}.</li>
          <li>Default swallows errors; ${c('suppressErrors: false')} + ${c('emit()')} <b>crashes Node 22</b>.</li>
          <li>Emit <b>after COMMIT</b> and <b>after bootstrap</b>; in-memory events die with the process.</li>
          <li>Must not be lost ⇒ <b>BullMQ queue</b> (+ outbox or sweep when loss is unacceptable).</li>
        </ul>`,
      ),
      bang(
        ['Term', 'Meaning'],
        [
          [c('EventEmitter2'), 'In-process, in-memory emitter behind @nestjs/event-emitter'],
          [c('@OnEvent'), 'Marks provider method as listener (async, suppressErrors, prependListener)'],
          [c('emitAsync'), 'Emit and await listeners’ promises'],
          [c('suppressErrors'), 'Default true: errors are logged &amp; swallowed'],
          ['Outbox', 'Message row written in data TX, published by a relay'],
        ],
        { crit: true, co: 17, cap: 'Key terms' },
      ),
    ) +
    box('Related lessons & docs', `<b>6.2</b> Transactions across services · <b>9.1</b> Queues with ${c('@nestjs/bullmq')} · <b>9.5</b> Scheduled sweep · <b>Ch 10</b> Realtime · <b>docs.nestjs.com/techniques/events</b>`, 'lam'),
  },
]);
