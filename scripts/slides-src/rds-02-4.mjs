/**
 * rds-02-4 — Redis · Chapter 2 · Lesson 2.4 "Keyspace notifications" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Chapter 2 · Lesson 2.4 — Keyspace notifications).
 * Mọi lệnh và output lấy nguyên từ bài web gốc (chạy thật).
 */
import {
  lamDeck, ts, runRedis, bang, two, box, cards, icards, iconSvg,
  steps, hub, kw, vsd, c,
} from './_rds-chung.mjs';

const zm = (h, z = 1.0) => `<div style="zoom:${z}">${h}</div>`;

export const deck = {
  key: 'rds-02-4',
  code: 'RDS 2.4',
  title: 'Keyspace notifications',
  sub: 'notify-keyspace-events · __keyspace vs __keyevent · late expiry · Pub/Sub limits',
};

/* SVG 1 — Everyday analogy: live PA broadcast (fire-and-forget). */
const paBroadcast = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="arrO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="arrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Left: PA Speaker -->
  <rect x="10" y="28" width="248" height="202" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <g transform="translate(86,52)">
    <rect x="6" y="24" width="26" height="32" rx="5" fill="#e08a1e"/>
    <polygon points="32,24 72,6 72,74 32,56" fill="#fff" stroke="#b85a2b" stroke-width="3.5" stroke-linejoin="round"/>
    <rect x="16" y="56" width="12" height="22" rx="3" fill="#b85a2b"/>
    <path d="M84,22 Q98,40 84,58" fill="none" stroke="#e08a1e" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M96,12 Q116,40 96,68" fill="none" stroke="#e08a1e" stroke-width="3" stroke-linecap="round" opacity=".7"/>
  </g>
  <text x="134" y="176" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">PA loudspeaker</text>
  <text x="134" y="204" text-anchor="middle" font-size="18" fill="#555">= Redis Pub/Sub</text>

  <!-- Arrows from speaker -->
  <path d="M262,102 L364,74" fill="none" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#arrO)"/>
  <path d="M262,154 L364,186" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 6" marker-end="url(#arrR)"/>

  <!-- Top-right: Online listeners -->
  <rect x="372" y="16" width="728" height="106" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="396" y="47" font-size="19" font-weight="800" fill="#1f6b40">In the room right now (connected subscribers)</text>
  <rect x="396" y="62" width="212" height="44" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="502" y="90" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">API instance A</text>
  <rect x="628" y="62" width="212" height="44" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="734" y="90" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">API instance B</text>
  <text x="970" y="90" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">✓ hear it live</text>

  <!-- Bottom-right: Offline listener -->
  <rect x="372" y="138" width="728" height="106" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="396" y="169" font-size="19" font-weight="800" fill="#a52a1d">Stepped outside during deploy / disconnect</text>
  <rect x="396" y="184" width="142" height="44" rx="9" fill="#f9d6d2" stroke="#c0392b" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="467" y="212" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">closed door</text>
  <rect x="558" y="184" width="268" height="44" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="692" y="212" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Worker C (restarting)</text>
  <text x="962" y="212" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">✗ missed forever</text>

  <text x="555" y="270" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">A live announcement has no replay button: step out for three seconds and it is gone silently.</text>
</svg>`;

/* SVG 2 — Architecture flow of a keyspace notification. */
const howItWorks = () => `<svg viewBox="0 0 1110 238" width="1110" height="238" font-family="Arial">
  <defs>
    <marker id="arrB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="arrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="arrD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Stage 1 -->
  <rect x="8" y="26" width="234" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="125" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">1. Write / Expire</text>
  <text x="125" y="102" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#262626">SET user:1042 v</text>
  <text x="125" y="128" text-anchor="middle" font-size="18" font-family="Menlo,monospace" font-weight="700" fill="#262626">EX 2</text>
  <text x="125" y="158" text-anchor="middle" font-size="16" fill="#555">or DEL / active expiry</text>

  <line x1="244" y1="100" x2="294" y2="100" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrB)"/>

  <!-- Stage 2 -->
  <rect x="298" y="26" width="236" height="148" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="416" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">2. Redis checks</text>
  <text x="416" y="96" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#262626">notify-keyspace</text>
  <text x="416" y="120" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#262626">-events</text>
  <text x="416" y="156" text-anchor="middle" font-size="16" fill="#555">matches configured flags?</text>

  <line x1="536" y1="100" x2="586" y2="100" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrB)"/>

  <!-- Stage 3 -->
  <rect x="590" y="26" width="234" height="148" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="707" y="60" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">3. Pub/Sub emit</text>
  <text x="707" y="98" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">channel + name</text>
  <text x="707" y="126" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">never the value!</text>
  <text x="707" y="156" text-anchor="middle" font-size="16" fill="#555">fire-and-forget publish</text>

  <!-- Split to subscribers -->
  <path d="M826,82 L884,56" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrG)"/>
  <path d="M826,118 L884,144" fill="none" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5" marker-end="url(#arrD)"/>

  <rect x="888" y="18" width="214" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="995" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Online sub</text>
  <text x="995" y="74" text-anchor="middle" font-size="16" fill="#555">✓ receives message</text>

  <rect x="888" y="108" width="214" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="995" y="138" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Offline sub</text>
  <text x="995" y="164" text-anchor="middle" font-size="16" fill="#555">✗ dropped silently</text>

  <text x="555" y="218" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">Built on Pub/Sub → inherits at-most-once delivery (no queue, no history, no ACK).</text>
</svg>`;

/* SVG 3 — Channel anatomy: __keyspace vs __keyevent. */
const channelAnatomy = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="arrCh" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <!-- Row 1: keyspace -->
  <rect x="8" y="8" width="152" height="72" rx="10" fill="#336791"/>
  <text x="84" y="40" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Keyspace</text>
  <text x="84" y="64" text-anchor="middle" font-size="16" fill="#dbe7f3">flag K</text>

  <rect x="174" y="8" width="466" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="407" y="40" text-anchor="middle" font-size="20" font-family="Menlo,monospace" font-weight="700" fill="#245077">__keyspace@0__:user:1042</text>
  <text x="407" y="66" text-anchor="middle" font-size="16" fill="#555">channel names the KEY · @0 = database 0</text>

  <line x1="644" y1="44" x2="718" y2="44" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrCh)"/>
  <text x="681" y="32" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">msg</text>

  <rect x="724" y="8" width="378" height="72" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="913" y="40" text-anchor="middle" font-size="20" font-family="Menlo,monospace" font-weight="700" fill="#1f6b40">set   /   expired</text>
  <text x="913" y="66" text-anchor="middle" font-size="16" fill="#555">payload is the EVENT</text>

  <!-- Row 2: keyevent -->
  <rect x="8" y="96" width="152" height="72" rx="10" fill="#b85a2b"/>
  <text x="84" y="128" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Keyevent</text>
  <text x="84" y="152" text-anchor="middle" font-size="16" fill="#fbe9dc">flag E</text>

  <rect x="174" y="96" width="466" height="72" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="407" y="128" text-anchor="middle" font-size="20" font-family="Menlo,monospace" font-weight="700" fill="#b85a2b">__keyevent@0__:expired</text>
  <text x="407" y="154" text-anchor="middle" font-size="16" fill="#555">channel names the EVENT · @0 = database 0</text>

  <line x1="644" y1="132" x2="718" y2="132" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrCh)"/>
  <text x="681" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">msg</text>

  <rect x="724" y="96" width="378" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="913" y="128" text-anchor="middle" font-size="20" font-family="Menlo,monospace" font-weight="700" fill="#245077">user:1042</text>
  <text x="913" y="154" text-anchor="middle" font-size="16" fill="#555">payload is the KEY</text>
</svg>`;

/* SVG 4 — Timeline: TTL elapse vs actual deletion. */
const lateTimeline = () => `<svg viewBox="0 0 1110 280" width="1110" height="280" font-family="Arial">
  <!-- Shaded gap between TTL elapse and deletion -->
  <rect x="395" y="110" width="485" height="70" rx="8" fill="#fff3c4" stroke="#e08a1e" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="637" y="139" text-anchor="middle" font-size="18" font-weight="800" fill="#9a4a12">untouched key sits expired</text>
  <text x="637" y="165" text-anchor="middle" font-size="16" fill="#666">waiting for lazy read or active sampling cycle</text>

  <!-- Main time axis -->
  <line x1="40" y1="196" x2="1052" y2="196" stroke="#404040" stroke-width="4" stroke-linecap="round"/>
  <path d="M1048,185 L1072,196 L1048,207 z" fill="#404040"/>
  <text x="1080" y="202" font-size="17" font-weight="700" fill="#555">t</text>

  <!-- Point 1: SET -->
  <line x1="125" y1="86" x2="125" y2="196" stroke="#336791" stroke-width="2.5" stroke-dasharray="4 4"/>
  <circle cx="125" cy="196" r="12" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="125" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#336791">t = 0.0 s</text>
  <text x="125" y="70" text-anchor="middle" font-size="17" font-family="Menlo,monospace" font-weight="700" fill="#262626">SET late:1 v EX 1</text>
  <text x="125" y="236" text-anchor="middle" font-size="17" fill="#555">key stored</text>
  <text x="125" y="259" text-anchor="middle" font-size="17" fill="#555">TTL = 1 second</text>

  <!-- Point 2: TTL elapses -->
  <line x1="395" y1="86" x2="395" y2="196" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="4 4"/>
  <circle cx="395" cy="196" r="12" fill="#c0392b" stroke="#fff" stroke-width="3"/>
  <text x="395" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#c0392b">t = 1.0 s</text>
  <text x="395" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">TTL elapses</text>
  <text x="395" y="236" text-anchor="middle" font-size="18" font-weight="800" fill="#c0392b">NO event fires yet!</text>
  <text x="395" y="259" text-anchor="middle" font-size="16" fill="#666">nobody read the key</text>

  <!-- Point 3: Actual deletion -->
  <line x1="880" y1="86" x2="880" y2="196" stroke="#2f7d4f" stroke-width="2.5" stroke-dasharray="4 4"/>
  <circle cx="880" cy="196" r="12" fill="#2f7d4f" stroke="#fff" stroke-width="3"/>
  <text x="880" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">t = 1.0 s + delay</text>
  <text x="880" y="70" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Active cycle deletes key</text>
  <text x="880" y="236" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">✓ expired event fires NOW</text>
  <text x="880" y="259" text-anchor="middle" font-size="16" fill="#666">0 to several seconds late (or more)</text>
</svg>`;

/* SVG 5 — Production pitfall vs surviving Hint + Periodic Sweep pattern. */
const prodPattern = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs>
    <marker id="arrRed" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="arrGrn" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
    <marker id="arrBlu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#336791"/>
    </marker>
  </defs>

  <!-- Lane 1: Pitfall -->
  <rect x="6" y="6" width="1098" height="136" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="26" y="34" font-size="19" font-weight="800" fill="#a52a1d">✗ Pitfall: release resources ONLY on expired events</text>

  <rect x="26" y="48" width="218" height="62" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="135" y="75" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Deploy restarts sub</text>
  <text x="135" y="98" text-anchor="middle" font-size="16" fill="#666">brief offline window</text>
  <line x1="246" y1="79" x2="294" y2="79" stroke="#c0392b" stroke-width="3" marker-end="url(#arrRed)"/>

  <rect x="298" y="48" width="234" height="62" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="415" y="75" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">expired fires (late)</text>
  <text x="415" y="98" text-anchor="middle" font-size="16" fill="#a52a1d">no listener connected</text>
  <line x1="534" y1="79" x2="582" y2="79" stroke="#c0392b" stroke-width="3" marker-end="url(#arrRed)"/>

  <rect x="586" y="48" width="216" height="62" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="694" y="75" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Event lost forever</text>
  <text x="694" y="98" text-anchor="middle" font-size="16" fill="#666">at-most-once Pub/Sub</text>
  <line x1="804" y1="79" x2="852" y2="79" stroke="#c0392b" stroke-width="3" marker-end="url(#arrRed)"/>

  <rect x="856" y="48" width="228" height="62" rx="9" fill="#c0392b"/>
  <text x="970" y="75" text-anchor="middle" font-size="17" font-weight="800" fill="#fff">Orphaned resource</text>
  <text x="970" y="98" text-anchor="middle" font-size="16" fill="#fde2e0">held forever · 0 logs</text>

  <text x="26" y="132" font-size="16" fill="#7a2018">Works in tests (1 subscriber, never restarts) — breaks in production with late deletion + deploy restarts.</text>

  <!-- Lane 2: Surviving pattern -->
  <rect x="6" y="158" width="1098" height="154" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="26" y="186" font-size="19" font-weight="800" fill="#1f6b40">✓ Surviving pattern: Notification as a HINT + Periodic Sweep</text>

  <rect x="26" y="216" width="198" height="68" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="125" y="246" text-anchor="middle" font-size="18" font-weight="800" fill="#262626">Resource expires</text>
  <text x="125" y="270" text-anchor="middle" font-size="16" fill="#555">socket / hold / room</text>

  <!-- Fast path -->
  <path d="M226,236 L288,218" fill="none" stroke="#336791" stroke-width="3" marker-end="url(#arrBlu)"/>
  <rect x="294" y="196" width="250" height="48" rx="9" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="419" y="226" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">expired event (hint)</text>
  <line x1="546" y1="220" x2="600" y2="220" stroke="#336791" stroke-width="3" marker-end="url(#arrBlu)"/>
  <rect x="606" y="196" width="260" height="48" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="736" y="226" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Clean up right away</text>
  <rect x="886" y="196" width="198" height="48" rx="9" fill="#336791"/>
  <text x="985" y="226" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Makes it FAST</text>

  <!-- Correctness path -->
  <path d="M226,264 L288,280" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrGrn)"/>
  <rect x="294" y="254" width="250" height="48" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="419" y="284" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Periodic sweep job</text>
  <line x1="546" y1="278" x2="600" y2="278" stroke="#2f7d4f" stroke-width="3" marker-end="url(#arrGrn)"/>
  <rect x="606" y="254" width="260" height="48" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="736" y="284" text-anchor="middle" font-size="17" font-weight="700" fill="#262626">Catch any missed item</text>
  <rect x="886" y="254" width="198" height="48" rx="9" fill="#2f7d4f"/>
  <text x="985" y="284" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Makes it CORRECT</text>
</svg>`;

/* SVG 6 — Decision tree: Notifications vs Sorted Set vs Streams. */
const decisionTree = () => `<svg viewBox="0 0 1110 302" width="1110" height="302" font-family="Arial">
  <defs>
    <marker id="arrDT" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="102" width="234" height="94" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="3"/>
  <text x="125" y="142" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">What does your</text>
  <text x="125" y="170" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">feature need?</text>

  <path d="M244,126 L316,48" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrDT)"/>
  <path d="M244,149 L316,149" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrDT)"/>
  <path d="M244,172 L316,252" stroke="#b85a2b" stroke-width="3" marker-end="url(#arrDT)"/>

  <rect x="322" y="10" width="336" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="490" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#245077">Keyspace Notifications</text>
  <text x="490" y="69" text-anchor="middle" font-size="16" fill="#555">Ex · Kg$ · local KEA (+ sweep)</text>

  <rect x="322" y="112" width="336" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="490" y="144" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">Sorted Set + Poll (Ch 4)</text>
  <text x="490" y="171" text-anchor="middle" font-size="16" fill="#555">score = expiry timestamp</text>

  <rect x="322" y="214" width="336" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="490" y="246" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Redis Streams (Ch 8)</text>
  <text x="490" y="273" text-anchor="middle" font-size="16" fill="#555">persistent, replayable, ACKs</text>

  <g font-size="19" fill="#333">
    <text x="684" y="40" font-weight="800" fill="#245077">Best-effort hint / cache / dev</text>
    <text x="684" y="67" font-size="17" fill="#555">loss OK, or backed by a periodic sweep</text>
    <text x="684" y="142" font-weight="800" fill="#b85a2b">Tight deadline timing</text>
    <text x="684" y="169" font-size="17" fill="#555">you control the polling delay directly</text>
    <text x="684" y="244" font-weight="800" fill="#1f6b40">Must never miss an event</text>
    <text x="684" y="271" font-size="17" fill="#555">billing, audit, "exactly once" workflows</text>
  </g>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 2 — Keys, TTL and expiration', bai: '2.4' }, [
  {
    cover: true,
    t: 'Keyspace<br>notifications',
    sub: 'Watching writes, deletes and expirations over Pub/Sub —<br>and what Redis does not promise.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<p style="margin:0;color:#555;font-size:23px">By the end of Lesson 2.4 you will be able to:</p>
${steps([
  `Turn notifications on safely with ${c('notify-keyspace-events')} (avoid ${c('KEA')})`,
  `Tell ${c('__keyspace@db__')} and ${c('__keyevent@db__')} apart — and read every flag`,
  `Understand why ${c('expired')} events arrive <b>seconds late by design</b>`,
  'Know the three good uses — and the hard limits of Pub/Sub',
  'Pair notifications with a <b>periodic sweep</b>, or switch to a <b>Stream</b> (Ch 8)',
])}
${two(
  box('Core mental model', 'Keyspace notifications ride on <b>Redis Pub/Sub</b> — fire-and-forget, at-most-once delivery.', 'lam'),
  box('Why it matters', 'Knowing what Redis does <i>not</i> promise separates a clean optimisation from a silent data-loss bug.', ''),
)}`,
  },

  {
    t: 'Everyday example first: a live PA announcement',
    body: `
${paBroadcast()}
<p style="font-size:22px;margin:0">Keyspace notifications work like a loudspeaker in a terminal: Redis announces key changes <b>live</b> to whoever is listening right now.</p>
${two(
  box('Who hears it', 'Every connected subscriber tuned to the right channel hears the announcement immediately — live, with zero queue.', 'xanh'),
  box('Who misses it', 'Any subscriber restarting during a deploy misses every event in that window — <b>permanently and silently</b>.', 'do2'),
)}`,
  },

  {
    t: 'What a keyspace notification actually is',
    body: `
<p style="margin:0">${kw('Keyspace notification', 'a Pub/Sub event Redis publishes when a key is written, deleted or expires')}</p>
${howItWorks()}
${two(
  box('What Redis sends', 'Only the <b>channel</b> and the <b>key name or event name</b> — lightweight, real-time push.', 'xanh'),
  box('What Redis does NOT send', '<b>Never the value</b>, no acknowledgement, no replay, and no exact-millisecond expiry guarantee.', 'do2'),
)}`,
  },

  {
    t: 'Turning it on: off by default, on purpose',
    body: `
${zm(runRedis(`redis-cli CONFIG GET notify-keyspace-events
redis-cli CONFIG SET notify-keyspace-events 'KEA'    # everything — for exploring
redis-cli CONFIG SET notify-keyspace-events 'Ex'     # keyevent + expired only
redis-cli CONFIG GET notify-keyspace-events`, `1) "notify-keyspace-events"
2) ""
OK
OK
1) "notify-keyspace-events"
2) "Ex"`, { hl: [2, 3], hlOut: [2, 6] }), 1.06)}
${two(
  box('Why it starts empty ("")', 'Every matching event is a Pub/Sub publish — <b>even if nobody is listening</b>. A write-heavy server with <code class="i">KEA</code> burns real CPU.', 'do2'),
  box('Production rule', 'Enable <b>only</b> the classes you consume: <code class="i">Ex</code> for expiry, <code class="i">Kg$</code> for generic + string keyspace events. <b>Never <code class="i">KEA</code></b> on production.', 'xanh'),
)}`,
  },

  {
    t: 'The two channels in action',
    body: `
<div>${runRedis(`# Terminal 1
redis-cli PSUBSCRIBE '__key*@0__:*'

# Terminal 2
redis-cli SET user:1042 v EX 2`, `pmessage  __key*@0__:*  __keyspace@0__:user:1042  set
pmessage  __key*@0__:*  __keyevent@0__:set         user:1042
pmessage  __key*@0__:*  __keyspace@0__:user:1042  expired
pmessage  __key*@0__:*  __keyevent@0__:expired     user:1042`, { hlOut: [1, 2, 3, 4] })}</div>
${channelAnatomy()}
<p style="font-size:20px;margin:0">One ${c('SET ... EX 2')} produced <b>four</b> messages because both ${c('K')} and ${c('E')} were enabled (${c('KEA')}).</p>`,
  },

  {
    t: '__keyspace vs __keyevent: choosing one channel',
    body: `
${bang(
  ['Criterion', `${c('__keyspace@<db>__:<key>')}`, `${c('__keyevent@<db>__:<event>')}`],
  [
    ['Channel names', 'the <b>key</b>', 'the <b>event</b>'],
    ['Payload carries', `the <b>event</b> (${c('set')}, ${c('expired')})`, `the <b>key</b> (${c('user:1042')})`],
    ['Config flag', c('K'), c('E')],
    ['Best when', 'you care about one key or prefix', 'you care about one event everywhere'],
    ['Example sub', c("PSUBSCRIBE '__keyspace@0__:session:*'"), c("SUBSCRIBE '__keyevent@0__:expired'")],
  ],
  { co: 19, crit: true },
)}
${two(
  box('The @&lt;db&gt; number is in the channel', `${c('@0')} is database 0. If your app uses ${c('SELECT 3')}, subscribe to ${c('__keyevent@3__:…')} — or you will hear nothing and wonder why for an hour.`, 'lam'),
  box('Pick one — do not enable both', 'Both channels fire for the same operation, <b>doubling</b> messages. Enabling both is usually a mistake, not extra safety.', 'do2'),
)}`,
  },

  {
    t: 'The notify-keyspace-events flags, in full',
    body: `
${bang(
  ['Flag', 'What it enables', 'Key detail'],
  [
    [`${c('K')} / ${c('E')}`, 'Keyspace / Keyevent channels', '<b>At least one is required</b>'],
    [c('g'), `Generic commands: ${c('DEL')}, ${c('EXPIRE')}, ${c('RENAME')}, ${c('PERSIST')}, ${c('RESTORE')}`, 'Type-agnostic operations'],
    [`${c('$')} ${c('l')} ${c('s')} ${c('h')} ${c('z')} ${c('t')} ${c('d')}`, 'String, list, set, hash, sorted set, stream, module', 'Enable only the types you watch'],
    [`${c('x')} / ${c('e')}`, `${c('x')} = <b>expired</b> (TTL) · ${c('e')} = <b>evicted</b> (memory)`, 'Different events — never confuse (Ch 9)'],
    [`${c('n')} / ${c('t')}`, `${c('n')} = new-key creation (6.2+) · ${c('t')} = stream events`, `${c('n')} tracks new keys without polling`],
    [c('A'), `Shorthand for ${c('g$lshzxet')} (all except ${c('m')} miss &amp; ${c('n')})`, 'Exploration only — never production'],
  ],
  { co: 18, crit: true, hl: [0] },
)}
${two(
  box('Most common mistake', `A flag string with only ${c('x')} (missing ${c('K')} or ${c('E')}) silently produces <b>nothing at all</b> — no error and no warning.`, 'do2'),
  box('Expired vs evicted — never confuse them', `${c('x')} means TTL fired; ${c('e')} means Redis dropped the key under memory pressure — confusing them hides a real problem.`, ''),
)}`,
  },

  {
    t: 'Watching expiry from application code',
    body: `
${ts(`// Watch only expiry, from the application
await sub.pSubscribe('__keyevent@0__:expired', (key) => {
  if (key.startsWith('session:')) onSessionExpired(key.slice(8));
});`, { sm: true, hl: [2] })}
<div>${runRedis(`# And confirm the server is actually configured to send them
redis-cli CONFIG GET notify-keyspace-events`, `1) "notify-keyspace-events"
2) "Ex"`, { hlOut: [2] })}</div>
${vsd(
  `<p style="font-size:19px;margin:0">${c("CONFIG SET notify-keyspace-events 'x'")}</p>
   <p style="font-size:18px;margin:6px 0 0">Missing <b>E</b> → silent zero events. Or ${c("'KEA'")} → doubles traffic and wastes CPU on every write.</p>`,
  `<p style="font-size:19px;margin:0">${c("CONFIG SET notify-keyspace-events 'Ex'")}</p>
   <p style="font-size:18px;margin:6px 0 0">Matches ${c('__keyevent@0__:expired')} with minimal overhead. Always verify with ${c('CONFIG GET')}.</p>`,
)}`,
  },

  {
    t: 'Why the expired event is late, by design',
    body: `
${lateTimeline()}
${two(
  box('Deletion time ≠ TTL elapse (Lesson 2.2)', 'Expiration is <b>lazy + sampled</b>. An untouched key sits expired until the active cycle samples and deletes it — and only <b>then</b> does the event fire.', 'do2'),
  box('When timing matters', 'Use a <b>Sorted Set</b> scored by expiry timestamp and poll it (Chapter 4). That puts the delay under <b>your</b> control.', 'xanh'),
)}`,
  },

  {
    t: 'Seeing the delay on a real Redis server',
    body: `
<div>${runRedis(`redis-cli CONFIG SET notify-keyspace-events Ex
(redis-cli PSUBSCRIBE '__keyevent@0__:expired' & ) > /tmp/ev.log
redis-cli SET late:1 v EX 1
sleep 1; date +%s.%N
sleep 4; grep -c late /tmp/ev.log`, `OK
1787001841.204812
1`, { hl: [3, 4, 5], hlOut: [2, 3] })}</div>
${steps([
  `Enable ${c('Ex')} and log ${c('__keyevent@0__:expired')} in the background.`,
  `Set ${c('late:1')} with ${c('EX 1')}; after ${c('sleep 1')} its TTL has elapsed, untouched.`,
  `During ${c('sleep 4')}, active expiry deletes ${c('late:1')} — ${c('grep -c')} reports <b>1</b> event.`,
])}
${box('Reality check', '"Do X right when the session ends" becomes "do X <b>0 to several seconds later</b> — and longer on a busy server."', '')}`,
  },

  {
    t: 'Three things it is genuinely good for',
    body: `
${icards([
  [
    iconSvg('<path d="M21 12a9 9 0 0 1-15.5 6.4"/><path d="M3 12a9 9 0 0 1 15.5-6.4"/><polyline points="3 4 3 10 9 10"/><polyline points="21 20 21 14 15 14"/>', '#336791'),
    'Cache invalidation across processes',
    'One writer updates a key; other API instances hear the event and drop their local copy. <i>RESP3 client-side caching (Lesson 1.3) is an even stronger version.</i>',
  ],
  [
    iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>', '#2f7d4f'),
    'Cleanup triggered by expiry',
    'E.g. session expired → close websocket. Great when cleanup is <b>idempotent</b> and timing is <b>loose</b> — not when a miss orphans a resource forever.',
  ],
  [
    iconSvg('<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>', '#e08a1e'),
    'Development visibility',
    `${c("PSUBSCRIBE '__key*@0__:*'")} with ${c('KEA')} locally is the fastest way to see what your app does to Redis. Turn on, watch a minute, turn off.`,
  ],
  [
    iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b'),
    'NOT for: must-not-miss work',
    '<b>Billing, audit, "exactly once"</b>. A disconnected subscriber misses everything permanently and silently — use a <b>Stream</b> (Chapter 8).',
  ],
], 2, { fs: 19 })}
${box('Quick test', 'Ask: <i>"If our service restarts for 5 seconds and misses these events, does data break?"</i> If yes, notifications alone are the wrong tool.', 'lam')}`,
  },

  {
    t: 'Three reasons not to build critical logic on them',
    body: `
${zm(runRedis(`# 1 · Delivery is at-most-once. Disconnect, and the messages are gone.
redis-cli CLIENT KILL TYPE pubsub
redis-cli SET gone:1 v EX 1
sleep 3
# the subscriber reconnects — and never learns gone:1 expired

# 2 · A slow subscriber is dropped silently (Lesson 1.2)
redis-cli CONFIG GET client-output-buffer-limit | tail -1

# 3 · Replicas historically did not emit expired events at all
redis-cli -p 6380 CONFIG GET notify-keyspace-events`, `(integer) 1
normal 0 0 0 slave 268435456 67108864 60 pubsub 33554432 8388608 60
1) "notify-keyspace-events"
2) "Ex"`, { hl: [2, 8, 11], hlOut: [1, 2] }), 0.88)}
${cards([
  ['1 · Disconnect = lost', `Killing the Pub/Sub client drops it; reconnecting never learns ${c('gone:1')} expired.`],
  ['2 · Slow sub kicked', `${c('pubsub 33554432 8388608 60')} silently disconnects slow consumers (Lesson 1.2).`],
  ['3 · Replica caveat', 'Replicas historically did not emit expired events — check topology before relying on them.'],
], 3)}`,
  },

  {
    t: 'Four hard limits — and the Stream alternative',
    body: `
${hub(['Pub/Sub', 'Limits'], [
  { t: 'No delivery guarantee', s: 'no ACK, no replay, no history', mau: '#c0392b' },
  { t: 'No cross-key order', s: 'ordered per single key only', mau: '#b85a2b' },
  { t: 'Name only, no value', s: 'key may already be gone', mau: '#e08a1e' },
  { t: 'Cost scales w/ writes', s: 'publishes even with 0 subs', mau: '#336791' },
  { t: 'Use Streams (Ch 8)', s: 'persistent, replayable, ACKs', mau: '#2f7d4f' },
], { w: 1110, h: 442, bw: 312, bh: 82, fs: 20 })}
<p style="font-size:20px;margin:0;text-align:center">Whenever missing an event is a <b>bug</b> rather than an inconvenience, write explicitly to a <b>Redis Stream</b>.</p>`,
  },

  {
    t: 'Production pitfall: works in tests, leaks in prod',
    body: `
${prodPattern()}
${box('The pattern that survives production', '<b>The notification makes it fast; the sweep makes it correct.</b> Treat notifications as a <i>hint</i>, and run a periodic job that scans expired resources (websockets, held inventory, room users) and cleans them up regardless.', 'xanh')}`,
  },

  {
    t: 'Choosing the right tool',
    body: `
${decisionTree()}
${two(
  box('Local cache invalidation', 'For multi-instance local caches, <b>RESP3 client-side caching</b> (Lesson 1.3) gives you a more robust built-in version of the same idea.', 'lam'),
  box('Connected lesson', '<b>Node.js 12.5 — Pub/Sub and Streams: the message that vanished</b> shows why Pub/Sub drops events and what Streams change.', ''),
)}`,
  },

  {
    t: 'Exercise: flags and architecture choices',
    body: `
${bang(
  ['Task', 'Question'],
  [
    ['1 · Pick minimal flags', `(a) Every expiry in DB 0 · (b) Generic + string writes on ${c('user:*')} · (c) Local full trace for 1 minute`],
    ['2 · Debug silent config', `You ran ${c("CONFIG SET notify-keyspace-events 'x'")} and subscribed to ${c('__keyevent@0__:expired')}. Why does nothing arrive?`],
    ['3 · Notifications or Stream?', `(1) Drop local API cache on write · (2) Charge user when trial ends · (3) Close idle websocket · (4) Financial audit log`],
  ],
  { co: 20, crit: true },
)}
${box('Answers', `<b>1)</b> (a) ${c('Ex')} · (b) ${c('Kg$')} · (c) ${c('KEA')} (local only — turn off after).<br><b>2)</b> At least one of ${c('K')} or ${c('E')} is mandatory; ${c('x')} alone silently emits nothing.<br><b>3)</b> (1) Notifications (or RESP3 client caching) · (2) Stream / Sorted Set · (3) Notifications + periodic sweep · (4) Stream (Ch 8).`, 'xanh')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
${cards([
  ['1 · Flags & channels', `Why does ${c('x')} alone emit nothing — and how do ${c('__keyspace')} and ${c('__keyevent')} differ?`],
  ['2 · Delayed expiry', `An ${c('EX 1')} key emits ${c('expired')} 3 seconds after its TTL elapsed. Is Redis broken?`],
  ['3 · Production leaks', 'Why can expiry-driven cleanup pass tests yet leak resources forever in prod?'],
], 3)}
${box('Answers', `<b>1)</b> ${c('K')} or ${c('E')} is mandatory; ${c('__keyspace')} names the key (event in payload), ${c('__keyevent')} names the event (key in payload).<br><b>2)</b> No — ${c('expired')} fires on actual deletion (lazy + sampled), not when TTL elapses, so seconds of delay are normal.<br><b>3)</b> Pub/Sub is at-most-once: deploy restarts drop events silently — pair with a periodic sweep, or use a Stream (Ch 8).`, 'xanh')}`,
  },

  {
    t: 'Summary',
    to: true,
    giua: true,
    body: `
<ul>
<li><b>Off by default</b>: set ${c('K')} or ${c('E')} + class (${c('x')} alone emits nothing; never ${c('KEA')})</li>
<li><b>Two channels</b>: ${c('__keyspace')} = key, ${c('__keyevent')} = event (both carry ${c('@<db>')})</li>
<li><b>Late by design</b>: ${c('expired')} fires on deletion, not TTL elapse</li>
<li><b>At-most-once Pub/Sub</b>: use a <b>Stream</b> (Ch 8) or add a <b>periodic sweep</b></li>
<li><b>Next</b>: Lesson 2.5 — Logical databases &amp; key commands</li>
</ul>
${box('Practice', 'Configure flags, debug silent configs, and choose Notifications vs Streams on Code Lab — <b>cuongthai.com/code-lab</b>', 'lam')}`,
  },
]);
