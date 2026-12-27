/**
 * nst-12-4 — NestJS · Chapter 12 · Lesson 12.4 "Finish the async part of the brief, and test every layer".
 * Source: ngu-canh/bai-web.html (NestJS capstone: US-08 1-day reminder, US-05 RoomHoursChanged,
 * BullMQ deterministic jobId, 4-step idempotent processor, Socket.IO room-hours, fault injection).
 */
import { lamDeck, ts, term, bang, two, box, steps, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-12-4',
  code: 'NEST 12.4',
  title: 'Finish the async brief & test every layer',
  sub: '1-day reminder · RoomHoursChanged · BullMQ · Socket.IO · defence in depth',
};

/* SVG 1 — Everyday analogy: Notice board (Socket.IO) vs Text message (BullMQ). */
const noticeVsText = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="arG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="8" y="6" width="534" height="252" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="275" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Notice Board on the Wall</text>
  <text x="275" y="62" text-anchor="middle" font-size="16" fill="#555">= Socket.IO room-hours event</text>
  <rect x="34" y="82" width="166" height="106" rx="10" fill="#fff7ef" stroke="#b85a2b" stroke-width="3"/>
  <rect x="64" y="98" width="106" height="74" rx="4" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <circle cx="117" cy="100" r="6" fill="#c0392b"/>
  <line x1="80" y1="122" x2="154" y2="122" stroke="#888" stroke-width="3" stroke-linecap="round"/>
  <line x1="80" y1="138" x2="146" y2="138" stroke="#aaa" stroke-width="3" stroke-linecap="round"/>
  <line x1="80" y1="154" x2="134" y2="154" stroke="#aaa" stroke-width="3" stroke-linecap="round"/>
  <line x1="204" y1="135" x2="314" y2="96" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arB)"/>
  <line x1="204" y1="135" x2="314" y2="135" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arB)"/>
  <line x1="204" y1="135" x2="314" y2="174" stroke="#336791" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arB)"/>
  <rect x="320" y="80" width="198" height="32" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="419" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Viewer 1 (watching)</text>
  <rect x="320" y="119" width="198" height="32" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="419" y="141" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Viewer 2 (watching)</text>
  <rect x="320" y="158" width="198" height="32" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="419" y="180" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">Viewer 3 (watching)</text>
  <text x="275" y="234" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">Pinning twice is harmless — board shows latest</text>

  <rect x="568" y="6" width="534" height="252" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="835" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Personal Text Message</text>
  <text x="835" y="62" text-anchor="middle" font-size="16" fill="#555">= BullMQ queued email</text>
  <rect x="594" y="100" width="154" height="72" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="671" y="131" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">BullMQ Queue</text>
  <text x="671" y="156" text-anchor="middle" font-size="16" fill="#555">1 job / booking</text>
  <line x1="752" y1="126" x2="854" y2="106" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <line x1="752" y1="146" x2="854" y2="166" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arG)"/>
  <rect x="860" y="84" width="218" height="44" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="969" y="112" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Student A → 1 email</text>
  <rect x="860" y="144" width="218" height="44" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="969" y="172" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Student B → 1 email</text>
  <text x="835" y="234" text-anchor="middle" font-size="18" font-weight="700" fill="#c0392b">Texting twice for the same change is spam!</text>
</svg>`;

/* SVG 2 — Reminder timeline: <24h vs >=24h with injected clock. */
const nhacTimeline = () => `<svg viewBox="0 0 1110 236" width="1110" height="236" font-family="Arial">
  <defs><marker id="tmA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <line x1="36" y1="146" x2="1072" y2="146" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>
  <path d="M1066,136 L1086,146 L1066,156 z" fill="#bfbfbf"/>
  <line x1="685" y1="146" x2="975" y2="146" stroke="#e08a1e" stroke-width="7"/>
  <text x="830" y="132" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">← 1,440 min (1 day) →</text>

  <circle cx="115" cy="146" r="11" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="115" y="114" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Now (clock)</text>
  <text x="115" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">01/12 07:00 VN</text>
  <text x="115" y="206" text-anchor="middle" font-size="16" fill="#666">00:00:00Z</text>

  <rect x="244" y="10" width="252" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="370" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Booking A (&lt; 24h left)</text>
  <text x="370" y="64" text-anchor="middle" font-size="16" fill="#555">no reminder (undefined)</text>
  <line x1="370" y1="82" x2="370" y2="134" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4"/>
  <circle cx="370" cy="146" r="11" fill="#c0392b" stroke="#fff" stroke-width="3"/>
  <text x="370" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">01/12 15:00 VN</text>
  <text x="370" y="206" text-anchor="middle" font-size="16" fill="#666">just got approval email</text>

  <rect x="550" y="10" width="270" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="685" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Reminder nhac-{id}</text>
  <text x="685" y="64" text-anchor="middle" font-size="16" fill="#555">due 02/12 02:00:00.000Z</text>
  <line x1="685" y1="82" x2="685" y2="134" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="5 4"/>
  <circle cx="685" cy="146" r="11" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="685" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">02/12 09:00 VN</text>
  <text x="685" y="206" text-anchor="middle" font-size="16" fill="#666">job.opts.delay checked</text>

  <rect x="854" y="10" width="244" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="976" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Booking B approved</text>
  <text x="976" y="64" text-anchor="middle" font-size="16" fill="#555">03/12 09:00–10:00 VN</text>
  <line x1="976" y1="82" x2="976" y2="134" stroke="#e08a1e" stroke-width="2.5" stroke-dasharray="5 4"/>
  <circle cx="976" cy="146" r="11" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <text x="976" y="182" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">03/12 09:00 VN</text>
  <text x="976" y="206" text-anchor="middle" font-size="16" fill="#666">booking starts</text>
</svg>`;

/* SVG 3 — RoomHoursChanged event fan-out: 1 event, 2 decoupled listeners. */
const eventFanOut = () => `<svg viewBox="0 0 1110 254" width="1110" height="254" font-family="Arial">
  <defs>
    <marker id="efO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="efG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="efB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="8" y="68" width="236" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="104" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">RoomsService</text>
  <text x="126" y="134" text-anchor="middle" font-size="17" font-family="Menlo,monospace" fill="#333">setHours()</text>
  <text x="126" y="164" text-anchor="middle" font-size="16" fill="#555">no email / socket import</text>

  <line x1="244" y1="127" x2="300" y2="127" stroke="#b85a2b" stroke-width="3" marker-end="url(#efO)"/>
  <text x="272" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">emit</text>

  <rect x="304" y="72" width="240" height="110" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="424" y="106" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">RoomHoursChanged</text>
  <text x="424" y="134" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">'room.hours-changed'</text>
  <text x="424" y="162" text-anchor="middle" font-size="16" fill="#666">roomId, open, close, ids</text>

  <path d="M544,108 L602,62" stroke="#2f7d4f" stroke-width="3" marker-end="url(#efG)"/>
  <path d="M544,146 L602,192" stroke="#336791" stroke-width="3" marker-end="url(#efB)"/>

  <rect x="606" y="10" width="232" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="722" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">ThongBaoListener</text>
  <text x="722" y="70" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">doiGio() → addBulk</text>
  <text x="722" y="96" text-anchor="middle" font-size="16" fill="#555">if bookingIds.length &gt; 0</text>
  <line x1="838" y1="62" x2="876" y2="62" stroke="#2f7d4f" stroke-width="3" marker-end="url(#efG)"/>
  <rect x="880" y="10" width="222" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="991" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">BullMQ Queue</text>
  <text x="991" y="70" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">'thong-bao'</text>
  <text x="991" y="96" text-anchor="middle" font-size="16" fill="#555">email_log + Mailer</text>

  <rect x="606" y="140" width="232" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="722" y="172" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Gateway Listener</text>
  <text x="722" y="200" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">gw.phatGio(...)</text>
  <text x="722" y="226" text-anchor="middle" font-size="16" fill="#555">instant push, no queue</text>
  <line x1="838" y1="192" x2="876" y2="192" stroke="#336791" stroke-width="3" marker-end="url(#efB)"/>
  <rect x="880" y="140" width="222" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="991" y="172" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Socket.IO Room</text>
  <text x="991" y="200" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">'room-hours'</text>
  <text x="991" y="226" text-anchor="middle" font-size="16" fill="#555">live board redraws</text>
</svg>`;

/* SVG 4 — 4-step idempotent processor pipeline with early-skip gates. */
const procSteps = () => `<svg viewBox="0 0 1110 212" width="1110" height="212" font-family="Arial">
  <defs>
    <marker id="psA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="psR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="5" y="10" width="242" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1 · Live Status</text>
  <text x="126" y="70" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">CON_HIEU_LUC[name]</text>
  <text x="126" y="100" text-anchor="middle" font-size="16" fill="#555">read DB at run time</text>
  <line x1="126" y1="124" x2="126" y2="162" stroke="#c0392b" stroke-width="2.5" marker-end="url(#psR)"/>
  <rect x="14" y="166" width="224" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="126" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">mismatch → skip</text>

  <line x1="247" y1="67" x2="287" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#psA)"/>

  <rect x="291" y="10" width="242" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="412" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2 · Check Log</text>
  <text x="412" y="70" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">emailLog.findUnique</text>
  <text x="412" y="100" text-anchor="middle" font-size="16" fill="#555">key: (bookingId, kind)</text>
  <line x1="412" y1="124" x2="412" y2="162" stroke="#c0392b" stroke-width="2.5" marker-end="url(#psR)"/>
  <rect x="300" y="166" width="224" height="36" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="412" y="190" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">already sent → skip</text>

  <line x1="533" y1="67" x2="573" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#psA)"/>

  <rect x="577" y="10" width="242" height="114" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="698" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3 · Send Mail</text>
  <text x="698" y="70" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">mailer.gui(...)</text>
  <text x="698" y="100" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">\${kind}:\${id}</text>
  <text x="698" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">provider idempotency key</text>

  <line x1="819" y1="67" x2="859" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#psA)"/>

  <rect x="863" y="10" width="242" height="114" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="984" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">4 · Record Log</text>
  <text x="984" y="70" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">emailLog.createMany</text>
  <text x="984" y="100" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#555">skipDuplicates: true</text>
  <text x="984" y="186" text-anchor="middle" font-size="16" font-weight="700" fill="#555">safe on worker retry</text>
</svg>`;

/* SVG 5 — 3-layer defence in depth + the test guarding each layer. */
const defenceLayers = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs><marker id="dlA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="54" width="166" height="116" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="89" y="92" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Double click</text>
  <text x="89" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">or SIGKILL</text>
  <text x="89" y="144" text-anchor="middle" font-size="16" fill="#555">retry trigger</text>

  <line x1="172" y1="112" x2="206" y2="112" stroke="#b85a2b" stroke-width="3" marker-end="url(#dlA)"/>

  <rect x="210" y="10" width="276" height="212" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="348" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Layer 1 · BullMQ jobId</text>
  <text x="348" y="70" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">doigio-{id}-{ma}</text>
  <text x="348" y="98" text-anchor="middle" font-size="16" fill="#555">Blocks extra queue job</text>
  <line x1="228" y1="120" x2="468" y2="120" stroke="#c9dbec" stroke-width="2"/>
  <rect x="226" y="136" width="244" height="68" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="348" y="162" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Guarded by test:</text>
  <text x="348" y="188" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">q.getJobs() → length 1</text>

  <line x1="486" y1="112" x2="520" y2="112" stroke="#b85a2b" stroke-width="3" marker-end="url(#dlA)"/>

  <rect x="524" y="10" width="276" height="212" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="662" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Layer 2 · email_log DB</text>
  <text x="662" y="70" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">UNIQUE (bookingId,kind)</text>
  <text x="662" y="98" text-anchor="middle" font-size="16" fill="#555">Blocks duplicate send</text>
  <line x1="542" y1="120" x2="782" y2="120" stroke="#e3c9ae" stroke-width="2"/>
  <rect x="540" y="136" width="244" height="68" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="662" y="162" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Guarded by test:</text>
  <text x="662" y="188" text-anchor="middle" font-size="16" fill="#1f6b40">1 mailbox entry + log row</text>

  <line x1="800" y1="112" x2="834" y2="112" stroke="#b85a2b" stroke-width="3" marker-end="url(#dlA)"/>

  <rect x="838" y="10" width="266" height="212" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="971" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Layer 3 · Mailer Key</text>
  <text x="971" y="70" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">\${kind}:\${bookingId}</text>
  <text x="971" y="98" text-anchor="middle" font-size="16" fill="#555">Blocks provider resend</text>
  <line x1="856" y1="120" x2="1086" y2="120" stroke="#9fd0b2" stroke-width="2"/>
  <rect x="854" y="136" width="234" height="68" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="971" y="162" text-anchor="middle" font-size="16" font-weight="800" fill="#245077">Verified in Lesson 9.4:</text>
  <text x="971" y="188" text-anchor="middle" font-size="16" fill="#245077">SIGKILL worker mid-job</text>
</svg>`;

/* Reusable thin-stroke icons for icards. */
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#336791');
const icoRadio = iconSvg('<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9.5 9.5 0 0 0 0 13M18.5 5.5a9.5 9.5 0 0 1 0 13"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');
const icoLayers = iconSvg('<path d="M12 3l9 4.5-9 4.5-9-4.5L12 3z"/><path d="M3 12l9 4.5 9-4.5"/><path d="M3 16.5L12 21l9-4.5"/>', '#b85a2b');
const icoRepeat = iconSvg('<path d="M17 2l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', '#336791');
const icoKey = iconSvg('<circle cx="8" cy="15" r="4"/><path d="M11.5 11.5L20 3M17 6l2 2M15 8l2 2"/>', '#e08a1e');
const icoSplit = iconSvg('<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 12 — Capstone', bai: '12.4' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Finish the async brief<br>&amp; test every layer',
    sub: 'Queue &amp; real time: 1-day reminders, RoomHoursChanged,<br>BullMQ idempotency, Socket.IO live board &amp; fault testing.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    body: icards([
      [icoClock, '1-day reminder (US-08)', `Change ${c('NHAC_TRUOC_PHUT')} from <b>30 → 1440</b>, separate mechanism from requirement tests, and skip reminders when &lt; 24h remain.`],
      [icoRadio, 'One event, two listeners (US-05)', `Emit ${c('RoomHoursChanged')} from ${c('RoomsService.setHours()')} so BullMQ notifies owners and Socket.IO updates the live board.`],
      [icoShield, '4-step idempotent processor', `Include ${c('PENDING')} bookings for hour changes, put the new hours in ${c('email_log.kind')}, and avoid BullMQ’s ${c(':')} job ID trap.`],
      [icoLayers, 'Test every defence layer', `Break each anti-duplicate shield on purpose and catch the silent gap where removing ${c('jobId')} stayed green.`],
    ], 2, { fs: 19 }) +
    box('Capstone rubric — async line (10 points)',
      'Asks for a retryable job + live updates, and the panel kills the worker (<b>SIGKILL</b>) to check for duplicate emails. That core machinery already exists from <b>Chapters 9–10 (Lesson 9.4)</b> — do not rebuild it; close the two remaining brief gaps.', 'lam'),
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday analogy: notice board vs text message',
    body: `${noticeVsText()}
<p style="font-size:22px;margin:0">When the faculty office changes lab opening hours, it pins a notice on the <b>board</b> (everyone watching sees it at once) and sends a <b>personal text</b> to each student whose booking is affected (one message per person, never two for the same change).</p>
${two(
  box('Socket.IO · room-hours', 'Broadcast to everyone looking at that room. Sending the same hours twice simply redraws the same window.', 'lam'),
  box('BullMQ · queued email', 'Targeted delivery per affected booking. Retries are at-least-once, so duplicates must be blocked by design.', 'xanh'),
)}`,
  },

  /* 4. Brief gap audit */
  {
    t: 'Two gaps left in the capstone brief',
    body: bang(
      ['Area', 'Already built (Ch 9–10)', 'Missing in Lesson 12.4'],
      [
        ['Worker resilience (10 pts)', 'Retryable BullMQ job, 4-step idempotent processor, SIGKILL test (9.4)', '<b>Done</b> — do not rebuild it'],
        ['US-08 · Reminder timing', 'Schedules reminder &amp; removes job on cancel (moc9.e2e.spec.ts)', `Default ${c('NHAC_TRUOC_PHUT')} is <b>30 min</b>, not <b>1 day (1440)</b>`],
        ['US-05 · Opening hours', `${c('RoomsService.setHours()')} returns affected IDs (12.3)`, 'No email sent to owners; no live room board update'],
        ['Duplicate protection', `Deterministic ${c('jobId')} + ${c('email_log')} + mailer key`, `No test proves Layer 1 (${c('jobId')}) on its own`],
      ],
      { crit: true, co: 19, hl: [1, 2] },
    ) +
    two(
      box('Scope discipline', 'Audit the brief line by line instead of rewriting working code from Chapters 9 and 10.', 'do2'),
      box('Definition of done', 'Both US-08 and US-05 implemented, every defence layer fault-tested, <b>14 test files · 68/68 green</b>.', 'xanh'),
    ),
  },

  /* 5. US-08: Changing default 30 -> 1440 breaks 2 tests */
  {
    t: 'US-08: changing 30 → 1440 broke two tests',
    body: term(` FAIL  |unit| src/config/env.schema.spec.ts > EnvSchema của lab-booking (mốc 5 → 10) > dev: mặc định đủ
AssertionError: expected { NODE_ENV: 'development', …(16) } to deeply equal { NODE_ENV: 'development', …(16) }
-   "NHAC_TRUOC_PHUT": 30,
+   "NHAC_TRUOC_PHUT": 1440,
      Tests  1 failed | 67 passed (68)`, { sm: true, hl: [3, 4], title: 'vitest · unit test (config defaults)' }) +
    term(`⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
 FAIL  |db| src/notifications/moc9.e2e.spec.ts > email nhắc: hẹn đúng 30 phút trước giờ bắt đầu; …
TypeError: Cannot read properties of undefined (reading 'name')
      Tests  1 failed | 3 passed (4)`, { sm: true, hl: [3], title: 'vitest · db test (milestone 9 reminder)' }) +
    two(
      box('1. Config test — expected red', 'Pinning every default in a unit test turns a silent default edit into an explicit, reviewed decision.', 'lam'),
      box('2. Milestone-9 test — right reason, poor error', `Its booking starts in <b>4 hours</b> (&lt; 1 day), so ${c('getJob()')} returned ${c('undefined')} and crashed on ${c('.name')}.`, 'do2'),
    ),
  },

  /* 6. Mechanism test vs Requirement test (+ timeline SVG) */
  {
    t: 'Mechanism test vs requirement test (+ timeline)',
    body: `${nhacTimeline()}
${two(
  box('Mechanism test · moc9.e2e.spec.ts', `Verifies <b>how</b> reminders work (delay math, removing the job on cancel). Pin ${c('NHAC_TRUOC_PHUT=30')} explicitly at the top of the file so spec defaults do not break it.`, 'lam'),
  box('Requirement tests · moc12.e2e.spec.ts', `<b>1)</b> Approve 03/12 09:00 ⇒ reminder due exactly 02/12 09:00 VN.<br><b>2)</b> Approve with &lt; 24h left ⇒ <b>no reminder</b> (owner just got the approval email — worth an ADR line).`, 'xanh'),
)}`,
  },

  /* 7. US-05: One event, two listeners (Architecture SVG + Event class) */
  {
    t: 'US-05: opening hours changed ⇒ 1 event, 2 listeners',
    body: `${eventFanOut()}
${ts(`/** mốc 12: admin đổi giờ mở cửa; bookingIds = lịch sắp tới nằm ngoài giờ mới */
export class RoomHoursChanged {
  static readonly TEN = 'room.hours-changed';
  constructor(
    readonly roomId: number, readonly open: string,
    readonly close: string,  readonly bookingIds: number[],
  ) {}
}`, { sm: true, hl: [3, 6] })}
<p style="font-size:20px;margin:0"><b>Decoupled by design:</b> ${c('RoomsService.setHours()')} already knows the affected ${c('bookingIds')}. It emits one event and never imports BullMQ, Mailer, or Socket.IO.</p>`,
  },

  /* 8. BullMQ deterministic jobId & the colon trap */
  {
    t: 'Deterministic job IDs & the BullMQ ":" trap',
    body: ts(`async doiGio(e: RoomHoursChanged) {
  const ma = \`\${e.open}\${e.close}\`.replaceAll(':', '');   // BullMQ rejects ':' in custom jobId
  await this.q.addBulk(e.bookingIds.map((bookingId) => ({
    name: 'doigio',
    data: { bookingId, open: e.open, close: e.close },
    opts: { jobId: \`doigio-\${bookingId}-\${ma}\` },
  })));
}
@OnEvent(RoomHoursChanged.TEN, { suppressErrors: false })
khiDoiGio(e: RoomHoursChanged) {
  return e.bookingIds.length ? this.thongBao.doiGio(e) : undefined;
}`, { sm: true, hl: [2, 6, 9] }) +
    vsd(
      `<p style="font-size:19px;margin:0">${c('jobId: `doigio-5-08:00-21:00`')}</p><p style="font-size:18px;margin:6px 0 0">BullMQ throws <b>Custom Id cannot contain :</b>. And omitting hours (${c('doigio-5')}) blocks a 2nd real change!</p>`,
      `<p style="font-size:19px;margin:0">${c('jobId: `doigio-5-08002100`')}</p><p style="font-size:18px;margin:6px 0 0">Pressing "Save" twice with same hours adds nothing; changing later to ${c('09:00–20:00')} enqueues a new notice.</p>`,
      '✗ Wrong jobId', '✓ Deterministic & colon-free',
    ),
  },

  /* 9. 4-step idempotent processor flow SVG + table */
  {
    t: 'Idempotent processor: 4 steps & per-job rules',
    body: `${procSteps()}
${bang(
  ['Job name', 'Valid status at run time (CON_HIEU_LUC)', 'email_log.kind (≤ 10 chars)', 'Why'],
  [
    [c('duyet'), c("['APPROVED']"), c("'duyet'"), 'Skip if cancelled before worker ran'],
    [c('nhac'), c("['APPROVED']"), c("'nhac'"), 'Skip if booking is no longer approved'],
    [c('doigio'), c("['PENDING', 'APPROVED']"), `${c("'g08002000'")} (9 chars)`, 'Pending requests outside new hours must be warned too; each distinct change gets its own log row'],
  ],
  { crit: true, co: 18, hl: [2] },
)}`,
  },

  /* 10. Processor rule maps + Socket.IO listener */
  {
    t: 'Processor rules & the real-time socket listener',
    body: ts(`const TIEU_DE: Record<string, (id: number, phong: string, j: ThongBaoJob) => string> = {
  duyet: (id, p) => \`Lịch #\${id} (phòng \${p}) đã được duyệt\`,
  nhac: (id, p) => \`Nhắc: lịch #\${id} ở phòng \${p} sắp bắt đầu\`,
  doigio: (id, p, j) => \`Phòng \${p} đổi giờ mở cửa \${j.open}–\${j.close}: lịch #\${id} …\`,
};
const CON_HIEU_LUC: Record<string, string[]> = {
  duyet: ['APPROVED'], nhac: ['APPROVED'], doigio: ['PENDING', 'APPROVED'],
};
const loai = (name: string, j: ThongBaoJob) =>
  (name === 'doigio' ? \`g\${j.open}\${j.close}\`.replaceAll(':', '') : name);`, { sm: true, hl: [7, 10] }) +
    ts(`@OnEvent(RoomHoursChanged.TEN)                         // live room board redraws immediately
khiDoiGio(e: RoomHoursChanged) { this.gw.phatGio({ roomId: e.roomId, open: e.open, close: e.close }); }`, { sm: true, hl: [2] }) +
    two(
      box('Compact email_log.kind', `${c('email_log.kind')} is ≤ 10 chars. Prefix ${c('g')} + 8 digits (${c('g08002000')}) fits in 9 chars so each schedule change sends once.`, 'lam'),
      box('Real-time path', 'Just one listener and one emit into the room’s Socket.IO channel — backed by the Redis adapter from Lesson 10.2.', 'xanh'),
    ),
  },

  /* 11. 4-step process(job) code */
  {
    t: 'Inside process(job): the 4-step idempotent recipe',
    body: ts(`async process(job: Job<ThongBaoJob>) {
  const { bookingId } = job.data, kind = loai(job.name, job.data), tieuDe = TIEU_DE[job.name];
  const b = await this.db.booking.findUnique({
    where: { id: bookingId }, include: { user: true, room: true },
  });
  if (!b || !CON_HIEU_LUC[job.name].includes(b.status) || !b.user)
    return \`bỏ qua: \${b?.status ?? 'không có lịch'}\`;                          // 1. live status
  if (await this.db.emailLog.findUnique({ where: { bookingId_kind: { bookingId, kind } } }))
    return 'bỏ qua: đã gửi';                                                   // 2. email_log
  const kq = await this.mailer.gui(
    b.user.email, tieuDe(bookingId, b.room.code, job.data), \`\${kind}:\${bookingId}\`); // 3. send
  await this.db.emailLog.createMany({ data: [{ bookingId, kind }], skipDuplicates: true }); // 4. log
  return kq;
}`, { sm: true, hl: [6, 8, 11, 12] }) +
    two(
      box('Why check status at RUN time?', 'A booking may be cancelled while the job waits in Redis. Always re-read the DB right before sending.', 'lam'),
      box('Why skipDuplicates: true?', 'If the worker dies after Step 3 and retries, Step 3 is deduped by the provider key and Step 4 never throws on a duplicate insert.', 'xanh'),
    ),
  },

  /* 12. E2E test 1/2: clock injection & 1-day reminders */
  {
    t: 'E2E test (1/2): testing 1-day reminders in milliseconds',
    body: ts(`const bayGio = new Date('2026-12-01T00:00:00Z');           // 07:00 VN
// beforeAll: r.flushdb(); app = await taoApp({ now: () => bayGio });
it('03/12 09:00 approved → reminder due 02/12 09:00 VN', async () => {
  const id = await dat('an', '03', '09:00', '10:00');
  await http().patch(\`/bookings/\${id}/approve\`).set(bearer(app, 'gv')).expect(200);
  const job = (await q.getJob(\`nhac-\${id}\`))!;
  expect(new Date(bayGio.getTime() + job.opts.delay!).toISOString())
    .toBe('2026-12-02T02:00:00.000Z');                     // 09:00 VN
});
it('< 24h left → no reminder job', async () => {
  const id = await dat('an', '01', '15:00', '16:00');
  await http().patch(\`/bookings/\${id}/approve\`).set(bearer(app, 'gv')).expect(200);
  expect(await q.getJob(\`nhac-\${id}\`)).toBeUndefined();
});`, { sm: true, hl: [1, 7, 8, 13] }) +
    two(
      box('Clock injection', `Pass ${c('{ now: () => bayGio }')} to ${c('taoApp()')} and assert ${c('job.opts.delay')} — zero sleeps, deterministic timezone math.`, 'xanh'),
      box('Single-process worker', `Set ${c("process.env.APP_ROLE = 'all'")} at line 1 so the BullMQ worker runs inside the same E2E test process.`, 'lam'),
    ),
  },

  /* 13. E2E test 2/2: room hours, dedupe, job count & socket */
  {
    t: 'E2E test (2/2): room hours, job count & live socket',
    body: ts(`const a = await dat('binh', '05', '07:00', '08:00');       // PENDING — outside new hours
const b = await dat('binh', '05', '10:00', '11:00');       // inside new hours — skip
const gio: unknown[] = []; s.on('room-hours', (g) => gio.push(g));
expect((await s.emitWithAck('watch-room', 1)).ok).toBe(true);
const kq = await http().put('/rooms/1/hours').set(bearer(app, 'admin'))
  .send({ open: '08:00', close: '21:00' }).expect(200);
expect(kq.body.ngoaiGioMoi).toContain(a);
expect(kq.body.ngoaiGioMoi).not.toContain(b);
// … wait for #a email, PUT same hours a 2nd time, assert 1 email for #a & 0 for #b
expect(await db.emailLog.findMany({ where: { bookingId: a }, select: { kind: true } }))
  .toEqual([{ kind: 'g08002100' }]);
const jobs = await q.getJobs(['completed', 'waiting', 'active', 'delayed']);
expect(jobs.filter((j) => j.name === 'doigio' && j.data.bookingId === a)).toHaveLength(1);
expect(gio[0]).toEqual({ roomId: 1, open: '08:00', close: '21:00' });`, { sm: true, hl: [12, 13, 14] }) +
    box('Clean up in finally { ... }', `Always close the socket (${c('s.close()')}) and restore room 1 hours back to ${c('07:00–21:00')} so later tests start from a clean state.`, 'lam'),
  },

  /* 14. Fault injection: the break that stayed green */
  {
    t: 'Fault injection: the break that stayed green',
    body: term(`# THỬ PHÁ 1: CON_HIEU_LUC.doigio chỉ còn ['APPROVED']
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
Error: Test timed out in 5000ms.
      Tests  1 failed | 2 passed (3)
# THỬ PHÁ 2: bỏ jobId của job doigio — test cũ VẪN XANH
      Tests  3 passed (3)
# thêm phép đếm job, thử phá lại
⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯
AssertionError: expected [ Job{ …(23) }, Job{ …(23) } ] to have a length of 1 but got 2
      Tests  1 failed | 2 passed (3)`, { sm: true, hl: [5, 6, 9], title: 'vitest · fault injection (moc12.e2e.spec.ts)' }) +
    term(` Test Files  14 passed (14)
      Tests  68 passed (68)`, { sm: true, hl: [2], title: 'vitest · full suite after fixing & restoring' }) +
    two(
      box('Why Break 2 stayed green', `Removing ${c('jobId')} let the 2nd click enqueue a 2nd job, but Step 2 (${c('email_log')}) silently skipped sending!`, 'do2'),
      box('Why that matters', 'An untested layer will be deleted one day by someone “simplifying”. Counting jobs makes Break 2 go red.', 'xanh'),
    ),
  },

  /* 15. Defence in depth diagram + vsd */
  {
    t: 'Defence in depth: every layer needs its own test',
    body: `${defenceLayers()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Assert only the final mailbox count</b></p><p style="font-size:18px;margin:6px 0 0">Layer 2 hides a broken Layer 1. Extra jobs pile up in Redis and waste worker capacity while CI stays green.</p>`,
  `<p style="font-size:19px;margin:0"><b>Assert mailbox, email_log AND job count</b></p><p style="font-size:18px;margin:6px 0 0">Every shield has an explicit test. Deleting ${c('jobId')} or ${c('PENDING')} fails CI immediately.</p>`,
  '✗ Masked layer', '✓ Every shield verified',
)}`,
  },

  /* 16. On the job + Interview questions */
  {
    t: 'On the job & what interviewers will ask',
    body: box('On the job — grep config defaults against the spec',
      'Requirements like “remind one day before” often keep whatever default the first developer picked, and nobody notices until a user complains. When taking over a module, <b>grep for config defaults and compare them with the spec</b> — one of the cheapest ways to catch bugs that every test still passes.', 'lam') +
    icards([
      [icoShield, 'Avoid duplicate emails?', `Three independent layers: deterministic ${c('jobId')}, unique ${c('email_log')} row checked before sending, and provider idempotency key — plus a test for each layer.`],
      [icoClock, 'Test tomorrow’s reminder?', `Inject the clock (${c('now')}) and assert ${c('job.opts.delay')} / due timestamp; test email delivery separately by running the processor directly.`],
      [icoSplit, 'Why events over direct calls?', 'The rule module stays ignorant of email and sockets; adding a new listener never touches tested booking or room code (12.2).'],
    ], 3, { fs: 18 }) +
    box('Interview takeaway — pair every answer with its test',
      `Don’t stop at naming the pattern: cite the check that fails if a layer is removed — job count for ${c('jobId')}, injected ${c('now')} clock for 1-day delay, and the ${c('12.2')} rule that nothing imports ${c('BookingsModule')}.`, 'xanh'),
  },

  /* 17. Key terms */
  {
    t: 'Key terms to lock in',
    body: icards([
      [icoRepeat, 'At-least-once delivery', 'A queued job may execute more than once (retries, crashes); the processor must be <b>idempotent</b>.'],
      [icoKey, 'Deterministic job id', 'Derived from business data (e.g. booking + new hours), so enqueuing the same work twice yields <b>one job</b>.'],
      [icoLayers, 'Defence in depth', 'Multiple independent layers guarding against one failure — and <b>each layer needs its own test</b>.'],
    ], 3, { fs: 18 }) +
    bang(
      ['Term', 'How LabBooking implements it', 'How tests prove it'],
      [
        ['At-least-once delivery', `BullMQ retry + 4-step ${c('process(job)')} with ${c('skipDuplicates: true')}`, 'SIGKILL mid-job test (9.4) + processor assertions'],
        ['Deterministic job id', `${c('doigio-${bookingId}-${ma}')} (colon stripped)`, `2nd ${c('PUT /hours')} → ${c('q.getJobs()')} length === 1`],
        ['Defence in depth', `${c('jobId')} + ${c('email_log (bookingId, kind)')} + ${c('${kind}:${id}')}`, 'Fault injection breaks each layer and expects red'],
      ],
      { crit: true, co: 18 },
    ),
  },

  /* 18. Exercise (40 min): US-04b */
  {
    t: 'Exercise (40 min): US-04b lecturer notification',
    body: flow([
      { t: 'BookingsService', s: 'create() booking', mau: '#336791' },
      { t: 'BookingCreated', s: 'bookingId, roomId', mau: '#e08a1e' },
      { t: 'Job: moi-{id}', s: 'PENDING only', mau: '#2f7d4f' },
      { t: 'email_log + Mail', s: "kind = 'moi'", mau: '#b85a2b' },
    ], { h: 120, fs: 21 }) +
    steps([
      `<b>Requirement (US-04b):</b> a lecturer receives <b>one email</b> when a new ${c('PENDING')} request arrives in a room they manage.`,
      `Emit ${c('BookingCreated(bookingId, roomId)')} from ${c('BookingsService.create()')}; enqueue a deterministic job and skip if the room has no manager.`,
      `Write an E2E test asserting <b>both the mailbox and the job count</b>, then run fault injection once per layer.`,
    ]) +
    box('Hints & 3 breaks to try',
      `Job id ${c('moi-<bookingId>')}, ${c("email_log.kind = 'moi'")}; Step 1 allows only ${c('PENDING')} (if cancelled before the job runs, skip). <b>Three breaks:</b> (1) remove ${c('jobId')}, (2) remove the ${c('email_log')} check, (3) use the wrong status list.`, 'xanh'),
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why did ${c('moc9.e2e.spec.ts')} fail when ${c('NHAC_TRUOC_PHUT')} changed to 1440 — and how was it fixed?</li>
<li>Why does ${c('doigio')} encode the new hours into both ${c('jobId')} (without ${c(':')}) and ${c('email_log.kind')}?</li>
<li>Removing ${c('jobId')} left tests green. Why — and what assertion catches it?</li>
</ol>
${box('Answers', `<b>1)</b> Its booking started in 4h (&lt; 24h), so no reminder existed; pin ${c('NHAC_TRUOC_PHUT=30')} in the mechanism test and add 1-day tests in ${c('moc12')}. <b>2)</b> BullMQ rejects ${c(':')}; encoding hours dedupes double-clicks while allowing future hour changes. <b>3)</b> ${c('email_log')} masked the extra job; asserting ${c('q.getJobs()')} length === 1 catches it.`, 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary & related lessons',
    to: true,
    giua: true,
    body: `<ul>
<li><b>US-08:</b> reminder default ${c('30 → 1440')} min; mechanism test pins its own value; requirement tests verify 1-day due time &amp; &lt; 24h skip</li>
<li><b>US-05:</b> ${c('RoomHoursChanged')} fans out to BullMQ (1 deterministic job/booking) and Socket.IO (${c('room-hours')})</li>
<li><b>Idempotent processor:</b> ${c('doigio')} allows ${c('PENDING')} + ${c('APPROVED')}; ${c('kind = g08002100')}</li>
<li><b>Defence in depth:</b> removing ${c('jobId')} stayed green until we asserted job count — <b>68/68 green</b></li>
</ul>
${box('Cross-references & Docs', '<b>NestJS 9.3</b> In-process events · <b>NestJS 9.4</b> SIGKILL worker lab · <b>NestJS 10.2</b> Socket auth &amp; Redis adapter · <b>BullMQ Docs</b> Job Ids (no ":" in custom IDs).', 'lam')}`,
  },
]);
