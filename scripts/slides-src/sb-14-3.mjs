/**
 * sb-14-3 — Spring Boot · Chapter 14 · Lesson 14.3 "Application events and @TransactionalEventListener".
 * Source: ngu-canh/bai-web.html (LabFlow: Spring Boot 4.1.2, Hibernate 7, Spring Modulith 2.1.3, PostgreSQL 16).
 */
import { lamDeck, java, term, bang, two, cot, box, steps, icards, iconSvg, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-14-3',
  code: 'SB 14.3',
  title: 'Application events and @TransactionalEventListener',
  sub: '@EventListener · @Async · AFTER_COMMIT · REQUIRES_NEW · Spring Modulith',
};

/* Slide 3: Everyday metaphor — 3 failure modes when ordering a laptop online. */
const laptopOrder = () => {
  const col = (x, mau, bg, title, b1, b2, b3, foot, m1, m2, m3) => `
    <rect x="${x}" y="6" width="346" height="282" rx="14" fill="${bg}" stroke="${mau}" stroke-width="2.5"/>
    <text x="${x + 173}" y="38" text-anchor="middle" font-size="21" font-weight="800" fill="${mau}">${title}</text>
    <rect x="${x + 24}" y="54" width="298" height="44" rx="9" fill="#fff" stroke="${m1}" stroke-width="2"/>
    <text x="${x + 173}" y="82" text-anchor="middle" font-size="17" font-weight="700" fill="${m1}">${b1}</text>
    <line x1="${x + 173}" y1="98" x2="${x + 173}" y2="120" stroke="${mau}" stroke-width="2.5" marker-end="url(#m-s3)"/>
    <rect x="${x + 24}" y="122" width="298" height="44" rx="9" fill="#fff" stroke="${m2}" stroke-width="2"/>
    <text x="${x + 173}" y="150" text-anchor="middle" font-size="17" font-weight="700" fill="${m2}">${b2}</text>
    <line x1="${x + 173}" y1="166" x2="${x + 173}" y2="188" stroke="${mau}" stroke-width="2.5" marker-end="url(#m-s3)"/>
    <rect x="${x + 24}" y="190" width="298" height="44" rx="9" fill="#fff" stroke="${m3}" stroke-width="2"/>
    <text x="${x + 173}" y="218" text-anchor="middle" font-size="17" font-weight="700" fill="${m3}">${b3}</text>
    <text x="${x + 173}" y="268" text-anchor="middle" font-size="18" font-weight="800" fill="${mau}">${foot}</text>`;
  return `<svg viewBox="0 0 1110 294" width="1110" height="294" font-family="Arial">
    <defs><marker id="m-s3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#666"/></marker></defs>
    ${col(0, '#c0392b', '#fdf0ee', '1. Send too early', 'Customer clicks Buy', 'Send "Confirmed" email', 'Bank declines card ✗', 'Ghost confirmation!', '#336791', '#e08a1e', '#c0392b')}
    ${col(382, '#b85a2b', '#fff7ef', '2. Wait for email', 'Customer clicks Buy', 'Mail server slow (2 s…)', 'Card charge waits / fails', 'Checkout hangs or breaks', '#336791', '#e08a1e', '#c0392b')}
    ${col(764, '#336791', '#eef4fa', '3. Crash after payment', 'Bank approves card ✓', 'Server restarts mid-work', 'Email never gets sent', 'Paid, but silent!', '#2f7d4f', '#c0392b', '#c0392b')}
  </svg>`;
};

/* Slide 4: Decoupling LabFlow modules through ApplicationEventPublisher. */
const eventBus = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="m-s4" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="34" width="300" height="196" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="156" y="72" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">booking module</text>
  <text x="156" y="108" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">publishEvent(</text>
  <text x="156" y="132" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#336791">BookingCreated)</text>
  <text x="156" y="174" text-anchor="middle" font-size="16" fill="#555">also: BookingDecided</text>
  <text x="156" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">no import of notification</text>
  <line x1="308" y1="132" x2="404" y2="132" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-s4)"/>
  <text x="356" y="118" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">event</text>
  <rect x="408" y="48" width="284" height="168" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="550" y="92" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">ApplicationEvent</text>
  <text x="550" y="118" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Publisher</text>
  <text x="550" y="156" text-anchor="middle" font-size="17" fill="#555">Spring event bus</text>
  <text x="550" y="186" text-anchor="middle" font-size="16" fill="#666">dispatches by param type</text>
  <path d="M694,108 L798,74" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s4)"/>
  <path d="M694,156 L798,192" stroke="#b85a2b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#m-s4)"/>
  <rect x="802" y="16" width="302" height="108" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="953" y="52" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">notification module</text>
  <text x="953" y="80" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">@EventListener / variant</text>
  <text x="953" y="106" text-anchor="middle" font-size="16" fill="#555">sends email or alert</text>
  <rect x="802" y="142" width="302" height="106" rx="12" fill="#fafafa" stroke="#8a8a8a" stroke-width="2.5" stroke-dasharray="7 5"/>
  <text x="953" y="178" text-anchor="middle" font-size="20" font-weight="800" fill="#555">future listeners</text>
  <text x="953" y="206" text-anchor="middle" font-size="16" fill="#666">audit log · analytics</text>
  <text x="953" y="232" text-anchor="middle" font-size="16" fill="#666">add without editing booking</text>
</svg>`;

/* Slide 7: Synchronous @EventListener runs inline inside the publisher's TX and thread. */
const syncTimeline = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs><marker id="m-s7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="4" y="6" width="1102" height="136" rx="12" fill="#f8fafc" stroke="#336791" stroke-width="2" stroke-dasharray="8 5"/>
  <text x="20" y="32" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">thread: http-nio-8080-exec-1   ·   ONE @Transactional boundary (BEGIN → COMMIT / ROLLBACK)</text>
  <rect x="20" y="48" width="166" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="103" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">INSERT d14_dat</text>
  <text x="103" y="106" text-anchor="middle" font-size="16" fill="#555">booking #1</text>
  <line x1="186" y1="86" x2="212" y2="86" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s7)"/>
  <rect x="216" y="48" width="162" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="297" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">publishEvent</text>
  <text x="297" y="106" text-anchor="middle" font-size="16" fill="#555">blocks inline</text>
  <line x1="378" y1="86" x2="404" y2="86" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s7)"/>
  <rect x="408" y="44" width="302" height="84" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="559" y="78" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">DongBo.nghe() — 2 s email</text>
  <text x="559" y="106" text-anchor="middle" font-size="16" fill="#555">+ INSERT d14_thu (same TX!)</text>
  <line x1="710" y1="86" x2="736" y2="86" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s7)"/>
  <rect x="740" y="48" width="148" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="814" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">ngu(300 ms)</text>
  <text x="814" y="106" text-anchor="middle" font-size="16" fill="#555">rest of dat()</text>
  <line x1="888" y1="86" x2="914" y2="86" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s7)"/>
  <rect x="918" y="48" width="174" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1005" y="80" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">COMMIT</text>
  <text x="1005" y="106" text-anchor="middle" font-size="16" fill="#c0392b">or ROLLBACK</text>
  <text x="555" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">The 2-second email finishes BEFORE publishEvent() returns — while the TX is still uncommitted!</text>
</svg>`;

/* Slide 9: @Async @EventListener races ahead of COMMIT on another thread. */
const asyncRace = () => `<svg viewBox="0 0 1110 200" width="1110" height="200" font-family="Arial">
  <defs><marker id="m-s9" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  <marker id="m-s9r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <text x="6" y="48" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#245077">nio-8080-exec-1</text>
  <text x="6" y="72" font-size="16" fill="#666">(publisher TX)</text>
  <rect x="206" y="14" width="164" height="70" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="288" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">INSERT #1</text>
  <text x="288" y="68" text-anchor="middle" font-size="16" fill="#555">uncommitted</text>
  <line x1="370" y1="49" x2="396" y2="49" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s9)"/>
  <rect x="400" y="14" width="212" height="70" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="506" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">publishEvent</text>
  <text x="506" y="68" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">13:29:27.715</text>
  <line x1="612" y1="49" x2="638" y2="49" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s9)"/>
  <rect x="642" y="14" width="194" height="70" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="739" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">ngu(300 ms)</text>
  <text x="739" y="68" text-anchor="middle" font-size="16" fill="#555">TX still open</text>
  <line x1="836" y1="49" x2="862" y2="49" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s9)"/>
  <rect x="866" y="14" width="236" height="70" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="984" y="44" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">COMMIT ✓</text>
  <text x="984" y="68" text-anchor="middle" font-size="16" fill="#555">HTTP 200 · 455 ms</text>

  <text x="6" y="152" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">task-1 (@Async)</text>
  <text x="6" y="176" font-size="16" fill="#666">(new connection)</text>
  <path d="M506,84 L554,116" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m-s9r)"/>
  <text x="456" y="112" font-size="16" font-weight="800" fill="#c0392b">+3 ms!</text>
  <rect x="526" y="120" width="330" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="691" y="150" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">SELECT count(*) → false!</text>
  <text x="691" y="176" text-anchor="middle" font-size="16" fill="#555">27.718 — row NOT committed yet</text>
  <line x1="856" y1="156" x2="884" y2="156" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s9)"/>
  <rect x="888" y="120" width="214" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="995" y="150" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Sends 2 s email</text>
  <text x="995" y="176" text-anchor="middle" font-size="16" fill="#a52a1d">even on rollback!</text>
</svg>`;

/* Slide 10: The 4 TransactionPhase hooks of @TransactionalEventListener. */
const txPhases = () => `<svg viewBox="0 0 1110 164" width="1110" height="164" font-family="Arial">
  <defs><marker id="m-s10" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="50" width="170" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="91" y="78" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">publishEvent</text>
  <text x="91" y="101" text-anchor="middle" font-size="16" fill="#555">queued for TX</text>
  <line x1="176" y1="82" x2="206" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s10)"/>
  <rect x="210" y="50" width="194" height="64" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="307" y="77" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">BEFORE_COMMIT</text>
  <text x="307" y="101" text-anchor="middle" font-size="16" fill="#555">still in TX</text>
  <path d="M404,68 L458,38" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s10)"/>
  <path d="M404,96 L458,126" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s10)"/>
  <rect x="462" y="8" width="144" height="56" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="534" y="43" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">COMMIT ✓</text>
  <line x1="606" y1="36" x2="638" y2="36" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s10)"/>
  <rect x="642" y="5" width="218" height="62" rx="10" fill="#e6f5ec" stroke="#2f7d4f" stroke-width="3.5"/>
  <text x="751" y="31" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="800" fill="#1f6b40">AFTER_COMMIT</text>
  <text x="751" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">default phase</text>
  <rect x="462" y="100" width="144" height="56" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="534" y="135" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">ROLLBACK ✗</text>
  <line x1="606" y1="128" x2="638" y2="128" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s10)"/>
  <rect x="642" y="97" width="218" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="751" y="123" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#a52a1d">AFTER_ROLLBACK</text>
  <text x="751" y="146" text-anchor="middle" font-size="16" fill="#555">cleanup / alerts</text>
  <path d="M860,42 L900,72" stroke="#336791" stroke-width="2.5" marker-end="url(#m-s10)"/>
  <path d="M860,122 L900,92" stroke="#336791" stroke-width="2.5" marker-end="url(#m-s10)"/>
  <rect x="904" y="46" width="200" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1004" y="76" text-anchor="middle" font-size="16" font-family="Menlo,monospace" font-weight="700" fill="#245077">AFTER_COMPLETION</text>
  <text x="1004" y="101" text-anchor="middle" font-size="16" fill="#555">either outcome</text>
</svg>`;

/* Slide 13: The in-memory crash gap between COMMIT and listener finish. */
const crashGap = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <defs><marker id="m-s13" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="28" width="204" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="108" y="74" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. INSERT row</text>
  <text x="108" y="106" text-anchor="middle" font-size="16" fill="#555">booking in DB</text>
  <line x1="210" y1="85" x2="244" y2="85" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s13)"/>
  <rect x="248" y="28" width="194" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="345" y="74" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">2. COMMIT ✓</text>
  <text x="345" y="106" text-anchor="middle" font-size="16" fill="#555">durable on disk</text>
  <line x1="442" y1="85" x2="476" y2="85" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-s13)"/>
  <rect x="480" y="14" width="332" height="142" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="9 6"/>
  <text x="646" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">CRASH GAP (JVM RAM only)</text>
  <text x="646" y="90" text-anchor="middle" font-size="17" fill="#333">Event exists only in memory</text>
  <text x="646" y="124" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">JVM crash / restart / OOM!</text>
  <line x1="812" y1="85" x2="846" y2="85" stroke="#c0392b" stroke-width="3" stroke-dasharray="6 4" marker-end="url(#m-s13)"/>
  <rect x="850" y="28" width="254" height="114" rx="12" fill="#fafafa" stroke="#8a8a8a" stroke-width="2.5"/>
  <text x="977" y="74" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3. Email LOST</text>
  <text x="977" y="106" text-anchor="middle" font-size="16" fill="#555">booking kept · no alert</text>
  <text x="555" y="184" text-anchor="middle" font-size="17" fill="#555">Plain AFTER_COMMIT fixes ghost emails — but leaves events vulnerable to any crash after commit.</text>
</svg>`;

/* Slide 14: Spring Modulith atomic event_publication + @ApplicationModuleListener. */
const modulithFlow = () => `<svg viewBox="0 0 1110 192" width="1110" height="192" font-family="Arial">
  <defs><marker id="m-s14" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker></defs>
  <rect x="4" y="8" width="490" height="176" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="249" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Publisher TX — 1 atomic COMMIT</text>
  <rect x="22" y="54" width="194" height="108" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="119" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">d14_dat</text>
  <text x="119" y="126" text-anchor="middle" font-size="16" fill="#555">INSERT booking</text>
  <text x="234" y="116" text-anchor="middle" font-size="26" font-weight="800" fill="#b85a2b">+</text>
  <rect x="252" y="54" width="224" height="108" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="364" y="92" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">event_publication</text>
  <text x="364" y="122" text-anchor="middle" font-size="16" fill="#555">completion_date = NULL</text>
  <text x="364" y="146" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">durable on disk!</text>
  <line x1="494" y1="108" x2="576" y2="108" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-s14)"/>
  <text x="535" y="94" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">after</text>
  <text x="535" y="130" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">commit</text>
  <rect x="580" y="8" width="526" height="176" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="843" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">@ApplicationModuleListener (task-1 · REQUIRES_NEW)</text>
  <rect x="598" y="54" width="218" height="108" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="707" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Run listener</text>
  <text x="707" y="126" text-anchor="middle" font-size="16" fill="#555">sees row · sends email</text>
  <line x1="816" y1="108" x2="854" y2="108" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-s14)"/>
  <rect x="858" y="54" width="230" height="108" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="973" y="94" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Mark complete</text>
  <text x="973" y="124" text-anchor="middle" font-size="16" fill="#555">completion_date =</text>
  <text x="973" y="146" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">NOW()</text>
</svg>`;

/* Slide 17: Hacker corner — forcing a rollback after emitting a confirmation. */
const hackerFlow = () => `<svg viewBox="0 0 1110 186" width="1110" height="186" font-family="Arial">
  <defs><marker id="m-s17" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="6" y="16" width="242" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="127" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Submit booking</text>
  <text x="127" y="90" text-anchor="middle" font-size="16" fill="#555">starts TX, inserts row</text>
  <line x1="248" y1="73" x2="288" y2="73" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s17)"/>
  <rect x="292" y="16" width="242" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="413" y="58" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Emit too early</text>
  <text x="413" y="90" text-anchor="middle" font-size="16" fill="#555">sends email / QR code</text>
  <line x1="534" y1="73" x2="574" y2="73" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s17)"/>
  <rect x="578" y="16" width="242" height="114" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="699" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3. Force rollback</text>
  <text x="699" y="84" text-anchor="middle" font-size="16" fill="#555">conflict, bad field,</text>
  <text x="699" y="108" text-anchor="middle" font-size="16" fill="#555">or request timeout</text>
  <line x1="820" y1="73" x2="860" y2="73" stroke="#c0392b" stroke-width="3" marker-end="url(#m-s17)"/>
  <rect x="864" y="16" width="240" height="114" rx="12" fill="#fde2e0" stroke="#c0392b" stroke-width="3"/>
  <text x="984" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">4. Fake proof kept!</text>
  <text x="984" y="84" text-anchor="middle" font-size="16" fill="#a52a1d">no DB row — still</text>
  <text x="984" y="108" text-anchor="middle" font-size="16" fill="#a52a1d">shows QR at lab door</text>
  <text x="555" y="168" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Same attack in payment systems: "goods shipped, payment rolled back"</text>
</svg>`;

const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#2f7d4f', 40);
const icBolt = iconSvg('<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>', '#e08a1e', 40);
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#336791', 40);
const icShield = iconSvg('<path d="M12 2l8 4v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f', 40);
const icCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>', '#336791', 40);
const icScan = iconSvg('<path d="M4 7V4h3M17 4h3v3M4 17v3h3M17 20h3v-3"/><line x1="5" y1="12" x2="19" y2="12"/>', '#b85a2b', 40);

export const slides = lamDeck({ chuong: 'Chapter 14 — Background work', bai: '14.3' }, [
  { cover: true, t: 'Application events &amp;<br>@TransactionalEventListener',
    sub: 'Decoupling modules in Spring Boot —<br>and running listeners on the right side of commit.' },

  { t: 'What you will get from this lesson', to: true, body: `
${steps([
  `Publish &amp; listen with ${c('ApplicationEventPublisher')} and ${c('@EventListener')}`,
  `Why sync listeners cause <b>slow checkouts</b>, <b>cancelled bookings</b>, and <b>ghost emails</b>`,
  `Why ${c('@Async @EventListener')} races <b>ahead of commit</b> and misses the new row`,
  `${c('@TransactionalEventListener')} (${c('AFTER_COMMIT')}), ${c('REQUIRES_NEW')}, and the <b>silent JPA trap</b>`,
  `${c('@ApplicationModuleListener')} + ${c('event_publication')} registry for crash-safe, <b>at-least-once</b> delivery`,
])}
${box('Measured on real LabFlow', 'Spring Boot 4.1.2 · Hibernate 7 · Spring Modulith 2.1.3 · PostgreSQL 16. Every timing, HTTP status, and log line in this deck comes from real runs.', 'lam')}` },

  { t: 'Everyday picture first: ordering a laptop online', body: `
${laptopOrder()}
<p style="font-size:22px;margin:0">When should the shop send <b>“your order is confirmed”</b>? Spring application events have these exact three failure modes — timing against payment (commit), blocking the user, and surviving a crash.</p>
${box('The two-part fix', '1) Decide <b>when</b> the listener runs relative to the database commit. 2) Keep a <b>durable record</b> of what still has to be delivered until it succeeds.', 'xanh')}` },

  { t: 'Decoupling modules with Spring events', body: `
${eventBus()}
${two(
  box('How Spring wires it', `Any bean publishes any object through ${c('ApplicationEventPublisher')}. Listeners are methods with ${c('@EventListener')} (or a variant) whose parameter type matches.`, 'lam'),
  box('The production question', `Decoupling is easy — until production asks: <b>when</b> does the listener run, on which side of ${c('COMMIT')}, on which thread, and what if the JVM crashes?`, ''))}` },

  { t: 'The experiment: publishing inside @Transactional', body: `
${java(`@Service @Profile("c14") public class Dat14Service {
  private final JdbcClient db; private final ApplicationEventPublisher events;
  @Transactional
  public long dat(String ten, boolean hong) {
    long id = db.sql("insert into d14_dat (ten) values (?) returning id")
        .param(ten).query(Long.class).single();
    events.publishEvent(new DatXong(id, ten));
    log.info("đã phát DatXong({}) — giao dịch CHƯA commit", id);
    LichDemo.ngu(300);                               // remaining work in transaction
    if (hong) throw new IllegalStateException("lỗi sau khi phát sự kiện ⇒ rollback lượt " + id);
    return id;
  }
}`, { sm: true, hl: [7, 8, 10] })}
${box('Reading the LabFlow demo names', `${c('d14_dat')} = bookings table · ${c('d14_thu')} = sent-emails table · ${c('DatXong')} = booking-created event · ${c('hong=true')} throws <i>after</i> publishing to force a rollback.`, 'lam')}` },

  { t: 'Shared listener work &amp; the 5 variants we measure', body: `
${java(`void lam(DatXong e, String kieu) {   // shared base Goc.lam()
  boolean thay = db.sql("select count(*) from d14_dat where id = ?")
      .param(e.id()).query(Integer.class).single() == 1;
  log.info("[{}] nhận DatXong({}) — thấy dòng trong CSDL: {}", kieu, e.id(), thay);
  if (e.ten().startsWith("hong-email"))
    throw new IllegalStateException("SMTP từ chối: 552 hộp thư đầy");
  email.gui("…", "Đã giữ chỗ #" + e.id());           // simulates 2-second SMTP call
  db.sql("insert into d14_thu (dat_id, kieu, luong) values (?, ?, ?)")
      .params(e.id(), kieu, Thread.currentThread().getName()).update();
}`, { sm: true, hl: [2, 6, 7] })}
${bang(['Variant', 'Listener annotation', 'What we test'], [
  ['1. DongBo', c('@EventListener'), 'Runs inline in same TX &amp; thread'],
  ['2. AsyncSom', `${c('@Async')} ${c('@EventListener')}`, 'Runs on another thread — too early?'],
  ['3. SauCommit', c('@TransactionalEventListener'), 'Waits for AFTER_COMMIT (default)'],
  ['4. SauCommitMoi', `${c('@Transactional(REQUIRES_NEW)')} + above`, 'Own TX for listener writes; JPA trap'],
  ['5. Modulith', c('@ApplicationModuleListener'), 'Async + REQUIRES_NEW + durable registry'],
], { co: 17, crit: true })}` },

  { t: '@EventListener: inside your thread &amp; transaction', body: `
${syncTimeline()}
${term(`$ do1 -X POST "$D14/e/dat?ten=nhom3"
HTTP 200 · 2482 ms · đã đặt #1
$ dem
{"d14_dat":1,"d14_thu":1,"sổ sự kiện chưa xong":0}
13:29:08.999 [nio-8080-exec-1] [dong-bo] nhận DatXong(1) — thấy dòng trong CSDL: true
13:29:11.000 [nio-8080-exec-1] [email giả] tới …: Đã giữ chỗ #1 (luồng http-nio-8080-exec-1)
13:29:11.002 [nio-8080-exec-1] đã phát DatXong(1) — giao dịch CHƯA commit`, { sm: true, hl: [2, 6, 7] })}
${box('Measured', `Request took <b>2,482 ms</b> on ${c('http-nio-8080-exec-1')}: the 2-second email became part of the booking transaction.`, '')}` },

  { t: 'Two disasters of synchronous @EventListener', body: `
${two(
  term(`$ do1 -X POST "$D14/e/dat?ten=hong-email-nhom4"
HTTP 500 · 65 ms · {"status":500, …}
$ dem
{"d14_dat":1,"d14_thu":1,"sổ sự kiện chưa xong":0}
13:29:11.380 [nio-8080-exec-4] [dong-bo]
  nhận DatXong(2) — thấy dòng trong CSDL: true`, { sm: true, hl: [2, 4], title: '1) Email failure cancels the booking' }),
  term(`$ do1 -X POST "$D14/e/dat?ten=nhom5&hong=true"
HTTP 500 · 2320 ms · {"status":500, …}
$ dem
{"d14_dat":1,"d14_thu":1,"sổ sự kiện chưa xong":0}
13:29:13.476 [nio-8080-exec-7] [email giả] tới …:
  Đã giữ chỗ #3 (luồng http-nio-8080-exec-7)
13:29:13.479 [nio-8080-exec-7] đã phát DatXong(3)…`, { sm: true, hl: [2, 5, 6], title: '2) Rollback after publish → ghost email' }))}
${two(
  box('Email failure cancels booking', `Listener threw SMTP 552 → exception went up through ${c('dat()')} → TX rolled back (${c('d14_dat')} stayed 1). A mail outage now blocks bookings.`, 'do2'),
  box('Ghost email', `With ${c('hong=true')}, booking #3 rolled back <i>after</i> email #3 was sent. The student holds a confirmation for a booking that does not exist.`, 'do2'))}
${box('When sync @EventListener IS right', `Only for work that <b>must</b> share the same transaction on the <b>same database</b> — e.g. writing an outbox row (Lesson 14.4). <b>Never for network calls.</b>`, 'xanh')}` },

  { t: '@Async @EventListener: another thread, too early', body: `
${asyncRace()}
${term(`$ do1 -X POST "$D14/e/dat?ten=nhom3"
HTTP 200 · 455 ms · đã đặt #1
$ docker logs labflow | grep -E "nhận DatXong|email giả|đã phát" | gon
13:29:27.715 [nio-8080-exec-1] đã phát DatXong(1) — giao dịch CHƯA commit
13:29:27.718 [task-1] [async-som] nhận DatXong(1) — thấy dòng trong CSDL: false
13:29:29.718 [task-1] [email giả] tới …: Đã giữ chỗ #1 (luồng task-1)`, { sm: true, hl: [2, 5] })}
${box('Fast (455 ms), but broken by timing', `The listener started <b>3 ms</b> after publish — <b>before commit</b> — so its own connection could not see the new row (${c('false')}). In production: intermittent “booking not found” errors, and it still sends on rollback.`, 'do2')}` },

  { t: '@TransactionalEventListener (AFTER_COMMIT)', body: `
${txPhases()}
${term(`$ do1 -X POST "$D14/e/dat?ten=nhom3"
HTTP 200 · 2484 ms · đã đặt #1
$ do1 -X POST "$D14/e/dat?ten=nhom5&hong=true"
HTTP 500 · 375 ms · {"status":500, …}
{"d14_dat":1,"d14_thu":1,"sổ sự kiện chưa xong":0}
13:29:44.931 [nio-8080-exec-1] đã phát DatXong(1) — giao dịch CHƯA commit
13:29:45.247 [nio-8080-exec-1] [sau-commit] nhận DatXong(1) — thấy dòng trong CSDL: true
13:29:47.307 [nio-8080-exec-2] đã phát DatXong(2) — giao dịch CHƯA commit`, { sm: true, hl: [2, 4, 7] })}
${box('Ghost emails fixed — but still synchronous', `On ${c('hong=true')}, booking #2 rolled back and the listener was <b>never called</b>. On commit it saw the row (${c('true')}), but still blocked the request thread (<b>2,484 ms</b>).`, 'xanh')}` },

  { t: 'AFTER_COMMIT: @Transactional vs REQUIRES_NEW', body: `
${vsd(
  `${java(`@Transactional
@TransactionalEventListener
public void nghe(DatXong e) {
  lam(e, "sau-commit-sai");
}`, { sm: true })}
<p style="font-size:17px;margin:6px 0 0"><b>Spring 6.1+ refuses at startup:</b> outer TX is already committed, so joining it is meaningless.</p>`,
  `${java(`@Transactional(
  propagation = Propagation.REQUIRES_NEW)
@TransactionalEventListener
public void nghe(DatXong e) { lam(e, …); }`, { sm: true })}
<p style="font-size:17px;margin:6px 0 0"><b>Opens a fresh transaction</b> for the listener’s own DB writes; email errors no longer cancel booking.</p>`,
  '✗ Plain @Transactional — boot error', '✓ REQUIRES_NEW — own transaction')}
${term(`$ bash $R app --labflow.d14.nghe=sau-commit-sai | grep -o "IllegalStateException: .*" | head -1
IllegalStateException: @TransactionalEventListener method must not be annotated with @Transactional
  unless when declared as REQUIRES_NEW or NOT_SUPPORTED: …NgheDemo$SauCommitSai.nghe(…)
$ do1 -X POST "$D14/e/dat?ten=hong-email-nhom4"
HTTP 200 · 339 ms · đã đặt #2
$ dem
{"d14_dat":2,"d14_thu":1,"sổ sự kiện chưa xong":1}
13:30:16.566 [nio-8080-exec-4] Invocation of listener … failed with message SMTP từ chối: 552 hộp thư đầy`, { sm: true, hl: [2, 5, 7], title: 'Boot error (plain) & SMTP failure after commit (REQUIRES_NEW)' })}` },

  { t: 'The silent JPA write trap in AFTER_COMMIT', body: `
${two(
  java(`@Component @Profile("c14")
static class SauCommitJpa {
  @TransactionalEventListener  // NO REQUIRES_NEW
  void nghe(DatXong e) {
    thu.save(new D14Thu(e.id(), "sau-commit-jpa",
        Thread.currentThread().getName()));
    dat.findById(e.id()).ifPresent(
        d -> d.doiTen(e.ten() + "-da-bao"));
    log.info("[sau-commit-jpa] đã save() …", e.id());
  }
}`, { sm: true, hl: [3, 5, 8] }),
  term(`$ do1 -X POST "$D14/e/dat?ten=nhom3"
HTTP 200 · 500 ms · đã đặt #1

$ psql -c "select … as so_dong_thu,
  (select ten from d14_dat where id=1) as ten_dat"
 so_dong_thu | ten_dat
-------------+---------
           0 | nhom3
(1 row)
13:32:12.213 [sau-commit-jpa] đã save() d14_thu…`, { sm: true, hl: [8], title: 'Real output — both JPA writes vanished' }))}
${two(
  box('JPA silently drops both writes', `${c('save()')} of a new entity and dirty-checking on a loaded entity — <b>both gone, zero error, zero warning</b>. There is no active transaction to flush them.`, 'do2'),
  box('Why JdbcClient seemed to work', `After commit Hibernate put the connection back into auto-commit, so single SQL statements committed by accident (no atomicity). <b>Rule:</b> any ${c('AFTER_COMMIT')} writer gets ${c('REQUIRES_NEW')}.`, 'lam'))}` },

  { t: 'Where plain events live: only in memory', body: `
${crashGap()}
${icards([
  [icClock, '1. After commit', `Runs only once ${c('COMMIT')} succeeds — no ghost emails, and the row is always visible.`],
  [icBolt, '2. Another thread (@Async)', `HTTP request returns fast instead of waiting 2 seconds for an external SMTP server.`],
  [icDb, '3. New transaction (REQUIRES_NEW)', `Listener’s own database writes flush and commit atomically instead of vanishing.`],
  [icShield, '4. Durable record in DB', `Event is persisted with the booking so a JVM crash never drops the follow-up work.`],
], 2, { fs: 18 })}` },

  { t: '@ApplicationModuleListener &amp; the event registry', body: `
${modulithFlow()}
${java(`// @ApplicationModuleListener = @Async + @Transactional(REQUIRES_NEW) + @TransactionalEventListener
@Component class ThongBao {
  private final JdbcClient db;
  @ApplicationModuleListener
  void khiDat(BookingCreated e) {
    String msg = e.status().equals("PENDING")
        ? "Lượt đặt #" + e.bookingId() + " phòng " + e.labCode() + " đang chờ duyệt"
        : "Đã giữ phòng " + e.labCode() + " " + e.startAt() + " → " + e.endAt().toLocalTime();
    ghi(e.ownerId(), e.bookingId(), "CREATED_" + e.status(), msg);
  }
  // khiQuyetDinh(BookingDecided e) … & ghi(): insert … on conflict do nothing (idempotent)
}`, { sm: true, hl: [1, 4, 11] })}` },

  { t: 'Measured: fast request &amp; surviving docker kill', body: `
<p style="font-size:21px;margin:0">Normal run: <b>HTTP 200 · 485 ms</b> · ${c('task-1')} saw row (${c('true')}) · ${c('event_publication')}: ${c('da_ghi=t')}, ${c('xong=t')}. Now kill the JVM mid-email (8 s) &amp; restart:</p>
${term(`$ do1 -X POST "$D14/e/dat?ten=nhom4"
HTTP 200 · 467 ms · đã đặt #2
$ docker kill labflow >/dev/null; psql -c "select id, event_type, completion_date from event_publication …"
 270c8ad3-7bb9-42c1-8ca1-71deab9ced19 | vn.labflow.demo14.DatXong |
13:30:59.940 [task-1] [modulith] nhận DatXong(2) — thấy dòng trong CSDL: true
13:31:01.942 [task-1] [email giả] tới …: Đã giữ chỗ #2 (luồng task-1)
{"d14_dat":2,"d14_thu":2,"sổ sự kiện chưa xong":0}`, { sm: true, hl: [4, 5, 7], title: 'Crash during 8 s email → redelivered on restart' })}
${two(
  box('Consequence 1: at-least-once delivery', `<span style="font-size:19px">If the app dies <i>after</i> sending email but <i>before</i> marking complete, restart delivers it again. Listener <b>must be idempotent</b> (${c('ThongBao')} uses ${c('on conflict do nothing')} on ${c('(booking_id, kind)')}).</span>`, ''),
  box('Consequence 2: multi-instance restarts', `<span style="font-size:19px">${c('republish-outstanding-events-on-restart=true')} is blunt when many replicas boot together. Prefer ${c('IncompleteEventPublications')} → ${c('resubmitIncompletePublicationsOlderThan(…)')} in a scheduled job (14.2) with <b>ShedLock</b>.</span>`, 'lam'))}` },

  { t: 'Choosing the right listener', body: `
${bang(['Mechanism', 'Thread &amp; TX', 'Crash after commit?', 'Use it for'], [
  [`${c('@EventListener')}<br>(sync)`, 'Caller thread<br>same TX', 'Rolled back together', 'Same-DB work in same TX (outbox row, audit). <b>No I/O.</b>'],
  [`${c('@TransactionalEventListener')}<br>+ ${c('REQUIRES_NEW')}`, 'Caller thread<br>new TX', '<span class="do">Lost (RAM only)</span>', 'Quick follow-up that is acceptable to lose on crash'],
  [`${c('@ApplicationModuleListener')}<br>+ ${c('event_publication')}`, 'Async thread<br>new TX', '<span class="xanh">Redelivered (≥ 1×)</span>', 'Cross-module reactions that must happen (LabFlow alerts)'],
  ['<b>Outbox + message broker</b><br>(Lessons 14.4–14.5)', 'Separate service', '<span class="xanh">Durable across apps</span>', 'Another system (email service, another team’s app)'],
], { co: 19, crit: true, hl: [2] })}
${box('Avoid plain @Async @EventListener on DB writes', `It fires <b>before commit</b> (other thread misses uncommitted rows) and still runs on rollback. Bind to ${c('AFTER_COMMIT')} — or use ${c('@ApplicationModuleListener')}.`, 'do2')}` },

  { t: 'Hacker corner: “confirmed” before it is true', body: `
${hackerFlow()}
${icards([
  [icClock, '1. Emit after commit only', `Never generate emails, webhooks, or ticket QR codes before the database ${c('COMMIT')} succeeds.`],
  [icCheck, '2. Validate before publishing', `Run every business and conflict check <b>before</b> calling ${c('publishEvent(…)')}.`],
  [icScan, '3. Verify real state', `Let the receiver check the source of truth: the lab door scanner looks up the booking by ${c('id')}, never trusts an email.`],
], 3, { fs: 18 })}
${box('Defense-in-depth rule', `Treat emails, webhooks, and QR tickets as <b>hints, not authority</b> — emit external proof only after ${c('COMMIT')} succeeds, and always verify live booking state in PostgreSQL at the point of use.`, 'xanh')}` },

  { t: 'Compared with Node.js &amp; best practices at work', body: `
${two(
  cot(
    bang(['Feature', 'Spring Boot', 'Node.js / NestJS'], [
      ['Default emit', `${c('@EventListener')} (sync)`, `${c('EventEmitter.emit()')} (sync)`],
      ['TX phase hook', `${c('AFTER_COMMIT')} built in`, `Manual after ${c('$transaction()')}`],
      ['Crash-safe', `Modulith ${c('event_publication')}`, 'Outbox table or BullMQ'],
    ], { co: 17, crit: true }),
    box('Interview line', `<i>“Spring can bind listeners to transaction phases; in Node you order it yourself.”</i><br><span style="font-size:17px;color:#555">${c('@nestjs/event-emitter')} adds decorators, still no after-commit phase or durable registry.</span>`, 'lam')),
  box('At work — event hygiene', `<ul style="font-size:20px;margin:4px 0 0">
<li><b>Decouple cheaply</b>: ${c('booking')} never imports ${c('notification')} (verified by Modulith tests)</li>
<li><b>Small &amp; immutable</b>: Java ${c('record')} of IDs and values — <b>never JPA entities</b></li>
<li><b>Past-tense &amp; public</b>: ${c('BookingCreated')}, ${c('BookingDecided')} in publisher’s public package</li>
<li><b>Watch the registry</b>: rising incomplete publications is the first alert a listener is failing (Chapter 15 metric)</li>
</ul>`, 'xanh'))}` },

  { t: 'Practice: predict &amp; fix', body: `
${steps([
  `A listener uses ${c('@TransactionalEventListener(phase = TransactionPhase.AFTER_ROLLBACK)')}. In which measured requests does it run?`,
  `You publish an event from a method <i>without</i> ${c('@Transactional')}. Does a default ${c('@TransactionalEventListener')} run?`,
  `A notification listener sends a push message <b>and then</b> inserts a row. Make it safe to deliver twice.`,
])}
${box('Answers', `<ul style="font-size:19px;margin:4px 0 0">
<li><b>1)</b> Only in ${c('hong=true')} (rollback) requests — useful for “booking failed” alerts or cleaning up an external reservation.</li>
<li><b>2)</b> <b>No</b>: with no transaction there is no commit to wait for, so the event is dropped silently. Set ${c('fallbackExecution = true')} if it must still run.</li>
<li><b>3)</b> <b>Reverse the order</b> and make the insert the guard: ${c('insert … on conflict (booking_id, kind) do nothing')}. If 0 rows inserted, return without pushing; redelivery finds the row and skips the push.</li>
</ul>`, 'xanh')}` },

  { t: 'Check yourself (interview prep)', to: true, giua: true, body: `
<ol style="font-size:24px">
<li>What is the difference between ${c('@EventListener')} and ${c('@TransactionalEventListener')}?</li>
<li>Why did ${c('save()')} in an ${c('AFTER_COMMIT')} listener silently do nothing?</li>
<li>Is ${c('@Async @EventListener')} enough to send emails after a booking?</li>
<li>What happens to an event if the app crashes right after commit?</li>
</ol>
${box('Answers', `<b>1)</b> ${c('@EventListener')} runs immediately in the publisher’s call &amp; TX; ${c('@TransactionalEventListener')} waits for a TX phase (default ${c('AFTER_COMMIT')}) and never runs on rollback. <b>2)</b> Outer TX already committed; JPA has nothing to flush into — add ${c('REQUIRES_NEW')}. <b>3)</b> No: runs before commit (row invisible) and still runs on rollback. <b>4)</b> Plain Spring loses it (RAM only); Modulith’s registry stores it with the booking TX and redelivers at least once.`, 'xanh')}` },

  { t: 'Summary &amp; next lesson', to: true, giua: true, body: `
<ul style="font-size:23px">
<li><b>Sync ${c('@EventListener')}</b>: email inside booking (<b>2,482 ms</b>), SMTP error cancels booking, rollback leaves a <b>ghost email</b></li>
<li><b>${c('@Async @EventListener')}</b>: ran 3 ms after publish <b>before commit</b> → ${c('thấy dòng trong CSDL: false')}</li>
<li><b>${c('@TransactionalEventListener')}</b>: skipped on rollback; plain ${c('@Transactional')} fails at boot; JPA writes without ${c('REQUIRES_NEW')} <b>vanish silently</b></li>
<li><b>${c('@ApplicationModuleListener')} + registry</b>: <b>485 ms</b> request, async after commit, survives ${c('docker kill')} (at-least-once → <b>idempotent</b> listener)</li>
<li><b>Next: 14.4 — Transactional outbox</b> (reliable events across separate services &amp; brokers)</li>
</ul>
${box('Go deeper', 'Spring Framework — <b>Transaction-bound Events</b> · Spring Modulith — <b>Working with Application Events</b> · <b>cuongthai.com/courses/spring-boot</b>', 'lam')}` },
]);
