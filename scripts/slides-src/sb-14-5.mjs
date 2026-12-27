/**
 * sb-14-5 — Spring Boot · Chapter 14 · Lesson 14.5 "Message queues with RabbitMQ" (slide EN, kiểu chuẩn CuongThai.com).
 * Nguồn: ngu-canh/bai-web.html (LabFlow · Spring Boot 4.1.2 · Spring AMQP 4.1.2 · RabbitMQ 4 · PostgreSQL 16).
 */
import { lamDeck, java, sql, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-14-5',
  code: 'SB 14.5',
  title: 'Message queues with RabbitMQ',
  sub: 'Exchanges, retries, dead-letter queues, prefetch, acks & CVE-2023-34050',
};

/* SVG 1 — Everyday analogy: post office sorting room. */
const postOffice = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="poA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="poR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="poG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="10" y="24" width="195" height="146" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="107" y="72" text-anchor="middle" font-size="38">📮</text>
  <text x="107" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Counter</text>
  <text x="107" y="142" text-anchor="middle" font-size="18" fill="#555">= Exchange</text>

  <line x1="208" y1="97" x2="326" y2="97" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#poA)"/>
  <text x="260" y="58" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">binding +</text>
  <text x="260" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">routing key</text>

  <rect x="332" y="16" width="236" height="162" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="450" y="50" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Pigeonholes</text>
  <text x="450" y="74" text-anchor="middle" font-size="17" fill="#555">= Queues</text>
  <rect x="352" y="88" width="196" height="34" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="450" y="111" text-anchor="middle" font-size="16" fill="#555">✉️  ✉️  ✉️  (bookings)</text>
  <rect x="352" y="130" width="196" height="34" rx="6" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="450" y="153" text-anchor="middle" font-size="16" fill="#555">✉️  ✉️  (slow jobs)</text>

  <line x1="572" y1="97" x2="682" y2="97" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#poA)"/>
  <text x="622" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">prefetch</text>
  <text x="622" y="124" text-anchor="middle" font-size="16" fill="#555">batch limit</text>

  <rect x="688" y="24" width="205" height="146" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="790" y="72" text-anchor="middle" font-size="38">📬</text>
  <text x="790" y="112" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Postmen</text>
  <text x="790" y="142" text-anchor="middle" font-size="18" fill="#555">= Consumers</text>

  <line x1="896" y1="97" x2="938" y2="97" stroke="#2f7d4f" stroke-width="3" marker-end="url(#poG)"/>
  <rect x="944" y="64" width="156" height="66" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1022" y="94" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Sign = Ack</text>
  <text x="1022" y="118" text-anchor="middle" font-size="16" fill="#555">letter done</text>

  <path d="M790,172 L790,234 L758,234" fill="none" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#poR)"/>
  <text x="806" y="216" font-size="16" font-weight="700" fill="#c0392b">unreadable address</text>
  <text x="806" y="238" font-size="16" fill="#555">(after 3 tries)</text>

  <rect x="260" y="204" width="492" height="58" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="506" y="239" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Problem-letters shelf = Dead-Letter Queue (DLQ)</text>
</svg>`;

/* SVG 2 — Three RabbitMQ exchange types: direct, topic, fanout. */
const exchanges = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs>
    <marker id="exB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="exO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="exG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>

  <rect x="0" y="4" width="352" height="256" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="176" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">direct</text>
  <text x="176" y="62" text-anchor="middle" font-size="16" fill="#555">routing key must match exactly</text>
  <rect x="18" y="122" width="84" height="44" rx="8" fill="#336791"/>
  <text x="60" y="150" text-anchor="middle" font-size="17" font-weight="700" fill="#fff" font-family="Menlo,monospace">"dat"</text>
  <line x1="104" y1="136" x2="188" y2="108" stroke="#336791" stroke-width="3" marker-end="url(#exB)"/>
  <text x="142" y="108" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">dat</text>
  <rect x="194" y="86" width="142" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="265" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#245077" font-family="Menlo,monospace">d14.dat.dlq</text>
  <line x1="104" y1="154" x2="188" y2="186" stroke="#aaa" stroke-width="2" stroke-dasharray="5 5"/>
  <rect x="194" y="166" width="142" height="44" rx="8" fill="#fff" stroke="#bbb" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="265" y="194" text-anchor="middle" font-size="16" fill="#888" font-family="Menlo,monospace">other (skip)</text>

  <rect x="379" y="4" width="352" height="256" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">topic</text>
  <text x="555" y="62" text-anchor="middle" font-size="16" fill="#555">* = one word · # = zero or more</text>
  <rect x="394" y="122" width="106" height="44" rx="8" fill="#e08a1e"/>
  <text x="447" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Menlo,monospace">dat.new</text>
  <line x1="502" y1="134" x2="574" y2="108" stroke="#e08a1e" stroke-width="3" marker-end="url(#exO)"/>
  <text x="532" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">dat.*</text>
  <rect x="580" y="86" width="136" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="648" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">d14.dat</text>
  <line x1="502" y1="156" x2="574" y2="188" stroke="#e08a1e" stroke-width="3" marker-end="url(#exO)"/>
  <text x="532" y="198" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">dat.#</text>
  <rect x="580" y="166" width="136" height="44" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="648" y="194" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">d14.audit</text>

  <rect x="758" y="4" width="352" height="256" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="934" y="38" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">fanout</text>
  <text x="934" y="62" text-anchor="middle" font-size="16" fill="#555">every bound queue gets a copy</text>
  <rect x="776" y="122" width="90" height="44" rx="8" fill="#2f7d4f"/>
  <text x="821" y="150" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">event</text>
  <line x1="868" y1="132" x2="948" y2="100" stroke="#2f7d4f" stroke-width="3" marker-end="url(#exG)"/>
  <line x1="868" y1="144" x2="948" y2="150" stroke="#2f7d4f" stroke-width="3" marker-end="url(#exG)"/>
  <line x1="868" y1="156" x2="948" y2="202" stroke="#2f7d4f" stroke-width="3" marker-end="url(#exG)"/>
  <rect x="954" y="80" width="140" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1024" y="105" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Queue A</text>
  <rect x="954" y="131" width="140" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1024" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Queue B</text>
  <rect x="954" y="182" width="140" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1024" y="207" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Queue C</text>
</svg>`;

/* SVG 3 — LabFlow RabbitMQ topology (Chapter 14). */
const topology = () => `<svg viewBox="0 0 1110 308" width="1110" height="308" font-family="Arial">
  <defs>
    <marker id="tpA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="tpR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>

  <rect x="10" y="16" width="175" height="86" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="97" y="52" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Producer</text>
  <text x="97" y="80" text-anchor="middle" font-size="16" fill="#555">Outbox14 (JSON)</text>

  <line x1="188" y1="59" x2="240" y2="59" stroke="#b85a2b" stroke-width="3" marker-end="url(#tpA)"/>

  <rect x="246" y="16" width="204" height="86" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="348" y="50" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">TopicExchange</text>
  <text x="348" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#333" font-family="Menlo,monospace">"d14"</text>

  <line x1="452" y1="59" x2="534" y2="59" stroke="#b85a2b" stroke-width="3" marker-end="url(#tpA)"/>
  <text x="493" y="45" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">"dat.*"</text>

  <rect x="540" y="16" width="228" height="86" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="654" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">d14.dat</text>
  <text x="654" y="80" text-anchor="middle" font-size="16" fill="#555">durable · DLX → d14.dlx</text>

  <line x1="770" y1="59" x2="858" y2="59" stroke="#b85a2b" stroke-width="3" marker-end="url(#tpA)"/>
  <text x="814" y="45" text-anchor="middle" font-size="16" font-weight="700" fill="#555">deliver</text>

  <rect x="864" y="16" width="236" height="86" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="982" y="50" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">@RabbitListener</text>
  <text x="982" y="80" text-anchor="middle" font-size="16" fill="#555">Nhan (throws on doc*)</text>

  <line x1="348" y1="104" x2="348" y2="208" stroke="#b85a2b" stroke-width="3" marker-end="url(#tpA)"/>
  <text x="362" y="162" font-size="16" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">"cham"</text>

  <line x1="654" y1="104" x2="654" y2="208" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#tpR)"/>
  <text x="668" y="152" font-size="16" font-weight="700" fill="#c0392b">rejected</text>
  <text x="668" y="174" font-size="16" fill="#a52a1d">(no requeue)</text>

  <rect x="10" y="214" width="212" height="80" rx="12" fill="#f8f8f8" stroke="#888" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="116" y="248" text-anchor="middle" font-size="17" font-weight="700" fill="#555" font-family="Menlo,monospace">d14.java</text>
  <text x="116" y="276" text-anchor="middle" font-size="16" fill="#666">CVE-2023-34050 demo</text>

  <rect x="246" y="214" width="204" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="348" y="248" text-anchor="middle" font-size="18" font-weight="800" fill="#245077" font-family="Menlo,monospace">d14.cham</text>
  <text x="348" y="276" text-anchor="middle" font-size="16" fill="#555">durable · 100 ms work</text>

  <rect x="540" y="214" width="228" height="80" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="654" y="246" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">DirectExchange</text>
  <text x="654" y="276" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">"d14.dlx"</text>

  <line x1="770" y1="254" x2="858" y2="254" stroke="#c0392b" stroke-width="3" marker-end="url(#tpR)"/>
  <text x="814" y="240" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b" font-family="Menlo,monospace">"dat"</text>

  <rect x="864" y="214" width="236" height="80" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="982" y="248" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">d14.dat.dlq</text>
  <text x="982" y="276" text-anchor="middle" font-size="16" fill="#555">durable · inspect/replay</text>
</svg>`;

/* SVG 4 — Poison message infinite loop under default settings. */
const poisonLoop = () => `<svg viewBox="0 0 1110 152" width="1110" height="152" font-family="Arial">
  <defs>
    <marker id="plR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="10" width="220" height="72" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="116" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077" font-family="Menlo,monospace">d14.dat</text>
  <text x="116" y="68" text-anchor="middle" font-size="16" fill="#555">good msgs wait behind</text>

  <line x1="229" y1="46" x2="282" y2="46" stroke="#c0392b" stroke-width="3" marker-end="url(#plR)"/>

  <rect x="288" y="10" width="232" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="404" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">@RabbitListener</text>
  <text x="404" y="68" text-anchor="middle" font-size="16" fill="#555">throws on "doc-1"</text>

  <line x1="523" y1="46" x2="576" y2="46" stroke="#c0392b" stroke-width="3" marker-end="url(#plR)"/>

  <rect x="582" y="10" width="238" height="72" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="701" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Spring AMQP</text>
  <text x="701" y="68" text-anchor="middle" font-size="16" fill="#555">reject (requeue = true)</text>

  <path d="M701,84 L701,134 L116,134 L116,88" fill="none" stroke="#c0392b" stroke-width="3.5" marker-end="url(#plR)"/>
  <text x="408" y="122" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">redelivered immediately — 4,471 times in ~5 s</text>

  <rect x="862" y="10" width="242" height="72" rx="10" fill="#f7f7f7" stroke="#999" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="983" y="42" text-anchor="middle" font-size="18" font-weight="700" fill="#777" font-family="Menlo,monospace">d14.dat.dlq</text>
  <text x="983" y="68" text-anchor="middle" font-size="16" fill="#888">0 messages (never used)</text>
</svg>`;

/* SVG 5 — Stateless retry timeline blocking nhom3 for 3.5 s. */
const retryTimeline = () => `<svg viewBox="0 0 1110 232" width="1110" height="232" font-family="Arial">
  <defs>
    <marker id="rtG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <text x="12" y="24" font-size="19" font-weight="800" fill="#b85a2b">Measured stateless retry on one consumer thread (doc-2 followed by good message nhom3)</text>

  <rect x="65" y="88" width="107" height="32" rx="4" fill="#ffe0b2" stroke="#e08a1e" stroke-width="2"/>
  <text x="118" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">0.5 s</text>

  <rect x="172" y="88" width="214" height="32" rx="4" fill="#ffe0b2" stroke="#e08a1e" stroke-width="2"/>
  <text x="279" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">sleep 1.0 s</text>

  <rect x="386" y="88" width="428" height="32" rx="4" fill="#ffe0b2" stroke="#e08a1e" stroke-width="2"/>
  <text x="600" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#9a4a12">sleep 2.0 s (consumer thread blocked)</text>

  <circle cx="65" cy="104" r="9" fill="#c0392b"/>
  <text x="65" y="54" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Try 1</text>
  <text x="65" y="75" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">15.636</text>

  <circle cx="172" cy="104" r="9" fill="#c0392b"/>
  <text x="172" y="54" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Try 2</text>
  <text x="172" y="75" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">16.142</text>

  <circle cx="386" cy="104" r="9" fill="#c0392b"/>
  <text x="386" y="54" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Try 3</text>
  <text x="386" y="75" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">17.144</text>

  <circle cx="814" cy="104" r="9" fill="#c0392b"/>
  <text x="814" y="54" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Try 4 → DLQ</text>
  <text x="814" y="75" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">19.147</text>

  <line x1="825" y1="104" x2="866" y2="104" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rtG)"/>
  <rect x="872" y="64" width="232" height="80" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="988" y="96" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">nhom3 runs</text>
  <text x="988" y="124" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">19.175 (+3.5 s)</text>

  <path d="M65,138 L65,156 L814,156 L814,138" fill="none" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="65" y="168" width="749" height="50" rx="8" fill="#fdf0ee" stroke="#e3a59c" stroke-width="2"/>
  <text x="439" y="199" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Good message nhom3 waited 3.5 s while doc-2 slept on the thread</text>
</svg>`;

/* SVG 6 — Throughput measurements + prefetch hoarding visual. */
const prefetchChart = () => `<svg viewBox="0 0 1110 342" width="1110" height="342" font-family="Arial">
  <text x="0" y="22" font-size="18" font-weight="800" fill="#245077">100 messages × 100 ms each (measured total time)</text>

  <text x="342" y="62" text-anchor="end" font-size="17" font-weight="700" fill="#333">1 consumer</text>
  <rect x="354" y="40" width="470" height="30" rx="6" fill="#336791"/>
  <text x="836" y="62" font-size="17" font-weight="700" fill="#245077">10,134 ms (10.1 s)</text>

  <text x="342" y="102" text-anchor="end" font-size="17" font-weight="700" fill="#333">5 consumers · arriving live</text>
  <rect x="354" y="80" width="94" height="30" rx="6" fill="#2f7d4f"/>
  <text x="460" y="102" font-size="17" font-weight="700" fill="#1f6b40">2,026 ms (5× faster)</text>

  <text x="342" y="142" text-anchor="end" font-size="17" font-weight="700" fill="#a52a1d">5 consumers · backlog · prefetch=250</text>
  <rect x="354" y="120" width="470" height="30" rx="6" fill="#c0392b"/>
  <text x="836" y="142" font-size="17" font-weight="800" fill="#c0392b">10,136 ms (as slow as 1!)</text>

  <text x="342" y="182" text-anchor="end" font-size="17" font-weight="700" fill="#1f6b40">5 consumers · backlog · prefetch=1</text>
  <rect x="354" y="160" width="95" height="30" rx="6" fill="#2f7d4f"/>
  <text x="461" y="182" font-size="17" font-weight="800" fill="#1f6b40">2,058 ms (2.1 s — fixed)</text>

  <rect x="0" y="212" width="540" height="126" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="270" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">prefetch = 250 (default) on 100-msg backlog</text>
  <rect x="18" y="258" width="92" height="62" rx="8" fill="#c0392b"/>
  <text x="64" y="284" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">C1</text>
  <text x="64" y="308" text-anchor="middle" font-size="16" fill="#ffe5e2">100 msgs</text>
  ${[1, 2, 3, 4].map((i) => `<rect x="${18 + i * 103}" y="258" width="92" height="62" rx="8" fill="#fff" stroke="#ccc" stroke-width="2" stroke-dasharray="5 4"/><text x="${64 + i * 103}" y="284" text-anchor="middle" font-size="16" font-weight="700" fill="#888">C${i + 1}</text><text x="${64 + i * 103}" y="308" text-anchor="middle" font-size="16" fill="#999">0 idle</text>`).join('')}

  <rect x="570" y="212" width="540" height="126" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="840" y="242" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">prefetch = 1 on 100-msg backlog</text>
  ${[0, 1, 2, 3, 4].map((i) => `<rect x="${588 + i * 103}" y="258" width="92" height="62" rx="8" fill="#2f7d4f"/><text x="${634 + i * 103}" y="284" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">C${i + 1}</text><text x="${634 + i * 103}" y="308" text-anchor="middle" font-size="16" fill="#e6f5ec">~20 msgs</text>`).join('')}
</svg>`;

/* SVG 7 — Unacked message surviving a consumer crash. */
const crashAck = () => `<svg viewBox="0 0 1110 150" width="1110" height="150" font-family="Arial">
  <defs>
    <marker id="caA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="0" y="6" width="340" height="138" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="170" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Processing (5 s job)</text>
  <text x="170" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">ready: 0 · unacked: 1</text>
  <text x="170" y="100" text-anchor="middle" font-size="16" fill="#555">AUTO ack waits until</text>
  <text x="170" y="124" text-anchor="middle" font-size="16" fill="#555">the listener returns</text>

  <line x1="344" y1="75" x2="379" y2="75" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#caA)"/>

  <rect x="385" y="6" width="340" height="138" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2. docker kill labflow</text>
  <text x="555" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">ready: 1 · unacked: 0</text>
  <text x="555" y="100" text-anchor="middle" font-size="16" fill="#555">TCP connection closes →</text>
  <text x="555" y="124" text-anchor="middle" font-size="16" fill="#555">RabbitMQ requeues it</text>

  <line x1="729" y1="75" x2="764" y2="75" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#caA)"/>

  <rect x="770" y="6" width="340" height="138" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="940" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">3. App restarts</text>
  <text x="940" y="70" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">redelivered = true</text>
  <text x="940" y="100" text-anchor="middle" font-size="16" fill="#555">Zero messages lost —</text>
  <text x="940" y="124" text-anchor="middle" font-size="16" fill="#555">consumer must be idempotent</text>
</svg>`;

/* SVG 8 — Non-blocking TTL retry queue + circuit breaker (Practice Q3). */
const ttlRetry = () => `<svg viewBox="0 0 1110 124" width="1110" height="124" font-family="Arial">
  <defs>
    <marker id="trO" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="trR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="8" width="158" height="62" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="85" y="45" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Main Queue</text>

  <line x1="166" y1="39" x2="206" y2="39" stroke="#b85a2b" stroke-width="3" marker-end="url(#trO)"/>

  <rect x="212" y="8" width="184" height="62" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="304" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Consumer</text>
  <text x="304" y="58" text-anchor="middle" font-size="16" fill="#555">+ circuit breaker</text>

  <line x1="398" y1="39" x2="512" y2="39" stroke="#b85a2b" stroke-width="3" marker-end="url(#trO)"/>
  <text x="452" y="23" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">transient err</text>

  <rect x="518" y="8" width="232" height="62" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="634" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Retry Queue</text>
  <text x="634" y="58" text-anchor="middle" font-size="16" fill="#555">TTL 60 s (broker waits)</text>

  <line x1="752" y1="39" x2="884" y2="39" stroke="#c0392b" stroke-width="3" marker-end="url(#trR)"/>
  <text x="814" y="23" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">x-death ≥ N</text>

  <rect x="890" y="8" width="214" height="62" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="997" y="34" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">DLQ</text>
  <text x="997" y="58" text-anchor="middle" font-size="16" fill="#555">permanent / exhausted</text>

  <path d="M634,72 L634,112 L85,112 L85,76" fill="none" stroke="#b85a2b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#trO)"/>
  <text x="360" y="102" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">TTL expires → DLX routes back to Main Queue</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 14 — Background work', bai: '14.5' }, [
  {
    cover: true,
    t: 'Message queues<br>with RabbitMQ',
    sub: 'Exchanges, retries, dead-letter queues,<br>prefetch, acks — and CVE-2023-34050',
  },

  {
    t: 'What you will get from this lesson',
    body: `
${steps([
  '<b>Routing model</b>: how RabbitMQ routes via exchanges, bindings and queues — and what survives a restart',
  '<b>Poison messages &amp; DLQ</b>: one bad message redelivered <b>4,471 times in 5 s</b>, fixed with retry + dead-letter queue',
  '<b>Spring Boot 4 trap</b>: why Boot 3’s <code class="i">retry.max-attempts</code> is silently ignored (<code class="i">max-retries</code> replaces it)',
  '<b>Throughput &amp; crash safety</b>: why default <code class="i">prefetch=250</code> made 5 consumers as slow as 1, plus <code class="i">AUTO</code> ack',
  '<b>Security &amp; trade-offs</b>: <b>CVE-2023-34050</b> Java deserialization blocked in Spring AMQP 4, plus BullMQ &amp; Kafka',
])}
${box('Built on Lesson 14.4', 'The outbox hands messages to a broker. Here we inspect the <b>broker and consumer side</b> — every output below was measured on <b>Spring Boot 4.1.2 · Spring AMQP 4.1.2 · RabbitMQ 4</b>.', 'lam')}`,
  },

  {
    t: 'Everyday picture first: a post office sorting room',
    body: `
${postOffice()}
<p style="font-size:22px;margin:0">Letters arrive at a counter (<b>exchange</b>), a sorting rule (<b>binding + routing key</b>) places each in a pigeonhole (<b>queue</b>), and postmen (<b>consumers</b>) sign for each delivery (<b>ack</b>).</p>
${two(
  box('Bad address? Move it aside', 'If a postman drops an unreadable letter back in the same slot forever, everything stalls. Try 3 times, then move it to the <b>problem shelf (DLQ)</b>.', 'xanh'),
  box('Greedy postman? Others sit idle', 'If one postman grabs every letter in the pigeonhole before leaving, four others stand with nothing to do — that is <b>prefetch</b>.', 'do2'),
)}`,
  },

  {
    t: 'Exchange, binding & queue',
    body: `
<p style="font-size:22px;margin:0">A producer <b>never</b> writes to a queue directly — it publishes to an <b>exchange</b> with a <b>routing key</b>.</p>
${exchanges()}
${two(
  box('Surviving a broker restart', 'You need <b>both</b>: a <b>durable</b> queue (metadata on disk) <b>and</b> a <b>persistent</b> message (delivery mode 2, Spring’s default).', 'lam'),
  box('RabbitMQ 4 queue types', 'Use <b>quorum queues</b> (replicated across nodes) for important data. Classic queues are fine on a single-node dev setup like ours.', 'xanh'),
)}`,
  },

  {
    t: 'LabFlow RabbitMQ topology (Chapter 14)',
    body: `
${topology()}
${two(
  box('JSON payloads only', 'Configured with <code class="i">JacksonJsonMessageConverter</code> (Jackson 3 in Spring AMQP 4) — never Java serialization.', 'xanh'),
  box('Auto-declared on first connect', 'Declaring exchanges, queues and bindings as a Spring <code class="i">Declarables</code> bean lets Spring AMQP create them on startup.', 'lam'),
)}`,
  },

  {
    t: 'Declaring the topology in Java',
    body: `
${java(`@Configuration @Profile("c14")
@ConditionalOnProperty(name = "labflow.d14.rabbit", havingValue = "true")
class RabbitCauHinh {
    @Bean Declarables d14() {
        TopicExchange ex = new TopicExchange("d14");
        DirectExchange dlx = new DirectExchange("d14.dlx");
        Queue q = QueueBuilder.durable("d14.dat").deadLetterExchange("d14.dlx")
            .deadLetterRoutingKey("dat").build();
        Queue dlq = QueueBuilder.durable("d14.dat.dlq").build();
        return new Declarables(ex, dlx, q, dlq, // + d14.cham, d14.java
            BindingBuilder.bind(q).to(ex).with("dat.*"),
            BindingBuilder.bind(dlq).to(dlx).with("dat")); }
    @Bean MessageConverter jsonConverter() { return new JacksonJsonMessageConverter(); }
}`, { sm: true, hl: [7, 8, 13] })}
${two(
  box('Consumer (from Lesson 14.4)', '<code class="i">@RabbitListener(queues = "d14.dat")</code> in class <code class="i">Nhan</code>; messages whose name starts with <code class="i">doc</code> (“poison”) throw an exception.', 'lam'),
  box('Separate legacy test factory', 'A second <code class="i">javaFactory</code> bean uses <code class="i">SimpleMessageConverter</code> with <code class="i">defaultRequeueRejected=false</code> — only to test CVE-2023-34050.', ''),
)}`,
  },

  {
    t: 'Trap 1: Poison message loop under default settings',
    body: `
${poisonLoop()}
${term(`$ curl -s -X POST "$D14/o/gui?ten=doc-1"
đã gửi 1
$ demo | jq -c '{giao: ."số lần giao", "d14.dat", "d14.dat.dlq"}'
{"giao":2802,"d14.dat":0,"d14.dat.dlq":0}
$ docker logs labflow | grep -E "hỏng, ném lỗi" | gon | tail -2
13:44:55.377 [ntContainer#1-1] lần giao 3397: tin doc-1 hỏng, ném lỗi (giao lại: true)
13:44:55.380 [ntContainer#1-1] lần giao 3398: tin doc-1 hỏng, ném lỗi (giao lại: true)`, { sm: true, hl: [4, 6, 7] })}
${box('Measured impact', '<b>4,471 deliveries in ~5 seconds</b> (3 ms apart): one CPU core busy, thousands of stack traces flood logs, DLQ stays <b>0</b>, and good messages behind <code class="i">doc-1</code> wait.', 'do2')}`,
  },

  {
    t: 'Stopping the loop: retry, backoff & DLQ',
    body: `
${sql(`spring.rabbitmq.listener.simple.retry.enabled=true
spring.rabbitmq.listener.simple.retry.max-retries=3          # Boot 4 (Boot 3: max-attempts=4)
spring.rabbitmq.listener.simple.retry.initial-interval=500ms
spring.rabbitmq.listener.simple.retry.multiplier=2
# after the last retry Spring rejects WITHOUT requeue => DLX => d14.dat.dlq`, { lang: 'properties', sm: true, hl: [2] })}
${term(`$ demo | jq -c '{giao: ."số lần giao", "d14.dat", "d14.dat.dlq"}'   # max-retries=2 (doc-3)
{"giao":3,"d14.dat":0,"d14.dat.dlq":1}
13:45:38.966 [ntContainer#1-1] lần giao 1: tin doc-3 hỏng, ném lỗi (giao lại: false)
13:45:39.476 [ntContainer#1-1] lần giao 2: tin doc-3 hỏng, ném lỗi (giao lại: false)
13:45:40.480 [ntContainer#1-1] lần giao 3: tin doc-3 hỏng, ném lỗi (giao lại: false)
# DLQ message header (doc-2):
{ "payload": "{\\"msgId\\":\\"ba21a020-ca48-43ae-a8ed-92858f2b81e3\\",\\"datId\\":0,\\"ten\\":\\"doc-2\\"}",
  "reason": "rejected", "queue": "d14.dat", "loi": null }`, { sm: true, hl: [2, 8] })}
${two(
  box('DLQ = to-do list, not a bin', 'Body &amp; <code class="i">x-death</code> headers stay intact — inspect in UI, fix, and replay.', 'xanh'),
  box('Skip retries on fatal errors', 'Bad JSON never succeeds: <code class="i">MessageConversionException</code> goes straight to DLQ.', 'lam'),
)}`,
  },

  {
    t: 'Trap 2: Boot 3 property name & blocked threads',
    body: `
${vsd(
  `<p style="font-size:19px;margin:0">${c('retry.max-attempts=3')} (Boot 3 tutorial)</p><p style="font-size:18px;margin:6px 0 0"><b>Silently ignored</b> in Boot 4.1.2 with no warning! Falls back to default <code class="i">max-retries=3</code> ⇒ <b>4 attempts</b> (0.5 s, 1 s, 2 s).</p>`,
  `<p style="font-size:19px;margin:0">${c('retry.max-retries=2')} (Spring Boot 4)</p><p style="font-size:18px;margin:6px 0 0">1 initial + 2 retries = <b>exact 3 attempts</b>, then rejected to <code class="i">d14.dat.dlq</code>. Verify names in <code class="i">spring-boot-amqp-*.jar</code> metadata.</p>`,
  '✗ Wrong — Boot 3 property',
  '✓ Right — Boot 4 property',
)}
${retryTimeline()}
<p style="font-size:19px;margin:0;color:#555">Notice <code class="i">giao lại: false</code> during retries: Spring retries in-memory on the listener thread before rejecting once to RabbitMQ.</p>`,
  },

  {
    t: 'Throughput: concurrency & the prefetch trap',
    body: `
${prefetchChart()}
${box('Why 5 consumers ran as slow as 1', 'When 100 messages were already waiting at startup, the <b>first consumer to connect</b> received up to <code class="i">prefetch</code> (default <b>250</b>) unacked messages — all 100 — leaving the other 4 consumers with nothing. Setting <code class="i">prefetch=1</code> restored 2.1 s.', 'do2')}`,
  },

  {
    t: 'Throughput measurements & choosing prefetch',
    body: `
${term(`## 1) 100 messages x 100 ms — 1 consumer
$ curl -s -X POST "$D14/o/gui?ten=c&key=cham&n=100"    # đã gửi 100
$ curl -s $D14/q/cham
{"ms":10134,"daXuLy":100}
## 2) concurrency=5, messages arriving while consumers run
{"ms":2026,"daXuLy":100}
## 3) concurrency=5, 100 messages already waiting at startup (prefetch=250 default)
{"daXuLy":100,"ms":10136}
## 4) same backlog, prefetch=1
{"ms":2058,"daXuLy":100}`, { sm: true, hl: [4, 6, 8, 10] })}
${bang(
  ['Criterion', 'Small prefetch (1–10)', 'Large prefetch (e.g. 250 default)'],
  [
    ['Distribution', 'Fair across consumers — prevents hoarding', 'First consumer can grab the whole backlog'],
    ['Network overhead', 'Slightly more broker round trips', 'Fewer round trips, higher batch throughput'],
    ['Best workload', '<b>Slow messages</b> (100 ms+, emails, APIs)', '<b>Tiny, fast messages</b> (sub-millisecond)'],
  ],
  { crit: true, co: 19 },
)}`,
  },

  {
    t: 'Acknowledgement: what survives a crash',
    body: `
${crashAck()}
${term(`$ curl -s -X POST "$D14/o/gui?ten=cham-nhom4"        # đã gửi 1
$ rabbitmqctl list_queues name messages_ready messages_unacknowledged | grep -P "^d14.dat\\t"
d14.dat	0	1
$ docker kill labflow >/dev/null; sleep 1; rabbitmqctl list_queues ... | grep -P "^d14.dat\\t"
d14.dat	1	0
$ docker logs labflow | grep -E "xử lý tin" | gon
14:11:43.459 [ntContainer#1-1] xử lý tin 1cbed5d5 lượt #0 — CSDL có lượt này: false (giao lại: true)`, { sm: true, hl: [3, 5, 7] })}
${box('At-least-once delivery ⇒ idempotent consumers', 'Nothing is lost when the app crashes — but anything the first attempt did before dying (like sending an email) happens <b>twice</b> unless deduplicated by message id (Lesson 14.4).', '')}`,
  },

  {
    t: 'Hacker corner: CVE-2023-34050 (Java deserialization)',
    body: `
${flow([
  { t: 'Attacker publishes', s: 'leaked creds / service', mau: '#c0392b' },
  { t: 'Java serialized', s: 'untrusted byte stream', mau: '#b85a2b' },
  { t: 'SimpleConverter', s: 'no allow-list (pre-fix)', mau: '#e08a1e' },
  { t: 'readObject() RCE', s: 'runs arbitrary class', mau: '#c0392b' },
], { h: 118, fs: 21 })}
${term(`$ curl -s -X POST "$D14/o/java"
đã gửi application/x-java-serialized-object
14:11:46.004 [ntContainer#0-1] Execution of Rabbit message listener failed.
Caused by: java.lang.SecurityException: Attempt to deserialize unauthorized class
  vn.labflow.demo14.Outbox14$GoiJava; add allowed class name patterns to the message
  converter or, if you trust the message ...`, { sm: true, hl: [4] })}
${two(
  box('What went wrong (Oct 2023)', '<code class="i">SimpleMessageConverter</code> added an allow-list in 2016, but <b>CVE-2023-34050</b> showed an unconfigured list still allowed <b>every class</b> — same RCE risk as Redis (Lesson 13.2).', 'do2'),
  box('The fix (2.4.17 & 3.0.10+)', 'No allow-list now means <b>nothing is allowed</b> — as measured above on <b>Spring AMQP 4.1.2</b>, which refuses the object with <code class="i">SecurityException</code>.', 'xanh'),
)}`,
  },

  {
    t: 'Securing RabbitMQ & Spring AMQP',
    body: `
${icards([
  [iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#2f7d4f'), 'Send JSON only', 'Use <code class="i">JacksonJsonMessageConverter</code>. Never Java serialization; if forced, allow-list exact class names.'],
  [iconSvg('<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>', '#336791'), 'One broker user per app', 'Grant permissions strictly to that app’s own queues — limit blast radius if one service is compromised.'],
  [iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', '#e08a1e'), 'No guest/guest account', 'Create dedicated users via env vars. Even when <code class="i">guest</code> exists, RabbitMQ restricts it to <code class="i">localhost</code>.'],
  [iconSvg('<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>', '#c0392b'), 'Hide management UI (15672)', 'Never expose port <code class="i">15672</code> to the internet — keep it behind a VPN or private network.'],
], 2, { fs: 18 })}
${term(`$ rabbitmqctl list_users
user	tags
labflow	[administrator]
$ curl -s -o /dev/null -w "guest: HTTP %{http_code}\\n" -u "guest:$MAT_KHAU_GUEST" $MQ/overview
guest: HTTP 401`, { sm: true, hl: [3, 5] })}`,
  },

  {
    t: 'Compared with Node.js (BullMQ) & Kafka',
    body: `
${bang(
  ['Criterion', 'RabbitMQ + Spring AMQP', 'Node: BullMQ (Redis)', 'Apache Kafka'],
  [
    ['Core model', 'Message broker (exchange → queue)', 'Job queue on Redis (<code class="i">amqplib</code> = raw AMQP)', 'Durable replicated event log'],
    ['Routing &amp; retry', 'Direct/topic/fanout, DLX, Spring retry', 'Built-in <code class="i">attempts: 3</code>, exp. backoff, failed set, delayed/repeatable jobs', 'Partitions; many consumers re-read the log'],
    ['Delivery', 'Per-message ack/nack, <code class="i">prefetch</code>, at-least-once', 'Worker concurrency, at-least-once', 'Offset commits, very high throughput'],
    ['Best fit', 'Task queues, cross-language routing (<b>LabFlow</b>)', 'Simpler when Redis is already in stack', 'High-volume event streaming &amp; replay'],
  ],
  { crit: true, co: 18 },
)}
${two(
  box('Node amqplib equivalent', 'Same RabbitMQ primitives (<code class="i">channel.ack(msg)</code>, <code class="i">channel.prefetch(n)</code>), handled manually without Spring’s retry wrapper.', 'lam'),
  box('Interview line', '“Spring AMQP + RabbitMQ: exchange routing, ack, prefetch, DLX. BullMQ: Redis-backed jobs with retries. Both: <b>at-least-once, idempotent consumers</b>.”', 'xanh'),
)}`,
  },

  {
    t: 'At work & key terms',
    body: two(
      cot(
        `<div style="font-weight:800;color:#b85a2b;font-size:21px">Production checklist</div>`,
        `<div class="steps" style="gap:8px">` +
          [
            'Every important queue has a <b>DLQ</b> and a queue-size alert (Chapter 15).',
            'Set <code class="i">max-retries</code> &amp; backoff explicitly; verify names in <code class="i">spring-boot-amqp-*.jar</code> metadata.',
            'Use small <b>prefetch</b> for slow work; benchmark with a <b>full backlog</b>.',
            '<b>Idempotent</b> consumers by message id + <b>JSON only</b>.',
            'One broker user per app; management UI behind a <b>VPN</b>.',
          ].map((t, i) => `<div style="font-size:19px"><span class="n" style="flex:0 0 28px;height:28px;font-size:16px">${i + 1}</span><span>${t}</span></div>`).join('') +
        `</div>`,
        box('RabbitMQ vs Kafka', '<span style="font-size:18px;line-height:1.35">Task queues, routing, per-message ack (<b>LabFlow</b>). Pick <b>Kafka</b> for high-volume event logs.</span>', 'lam'),
      ),
      cot(
        `<div style="font-weight:800;color:#245077;font-size:21px">Key terms</div>`,
        bang(
          ['Term', 'Meaning'],
          [
            ['Exchange / binding / key', 'Publish target / rule linking to queue / label matched'],
            ['Ack / nack / requeue', 'Done / failed / return to queue'],
            ['DLX / DLQ', 'Exchange &amp; queue holding rejected or expired messages'],
            ['Prefetch (QoS)', 'Max unacknowledged messages per consumer'],
            ['Publisher confirm', 'Broker’s ack back to the producer (Lesson 14.4)'],
            ['Quorum queue', 'Replicated queue recommended in RabbitMQ 4'],
          ],
          { crit: true, co: 17 },
        ),
      ),
    ),
  },

  {
    t: 'Practice: 3 real-world scenarios',
    body: `
<ol style="font-size:19px;gap:4px">
  <li>Bind a second queue <code class="i">d14.audit</code> to topic exchange <code class="i">d14</code> for every routing key starting with <code class="i">dat.</code>. Which pattern, and does <code class="i">d14.dat</code> still receive them?</li>
  <li>With <code class="i">max-retries=3</code>, <code class="i">initial-interval=500ms</code>, <code class="i">multiplier=2</code>, how long is the consumer thread blocked by one poison message?</li>
  <li>The email provider is down for 10 minutes. Retries with backoff alone either block the thread or fill the DLQ. Propose a better design.</li>
</ol>
${ttlRetry()}
${box('Answers', '<span style="font-size:18px;line-height:1.38"><b>1)</b> <code class="i">BindingBuilder.bind(audit).to(ex).with("dat.#")</code> (or <code class="i">dat.*</code> for 1 word). <b>Yes</b> — a topic exchange delivers a copy to every matching bound queue.<br><b>2)</b> <code class="i">0.5 + 1 + 2 = 3.5 s</code> (as measured when <code class="i">nhom3</code> waited 3.5 s), plus the 4 processing attempts.<br><b>3)</b> Separate transient vs permanent errors: reject transient ones to a <b>TTL retry queue</b> whose DLX routes back to the main queue (waits in RabbitMQ, not on a thread); after N rounds (<code class="i">x-death</code>) send to DLQ + add a <b>circuit breaker</b>.</span>', 'xanh')}`,
  },

  {
    t: 'Check yourself (interview questions)',
    giua: true,
    body: `
<ol style="font-size:22px;gap:8px">
  <li>Name RabbitMQ’s <b>exchange types</b>, and explain what happens by default when a Spring <code class="i">@RabbitListener</code> throws an exception.</li>
  <li>What does <b>prefetch</b> do — and why did 5 consumers take 10.1 s on a pre-existing backlog?</li>
  <li>Can a message be <b>lost or duplicated</b>, and why should you never use <b>Java serialization</b> for queue payloads?</li>
</ol>
${box('Answers', '<span style="font-size:19px;line-height:1.4"><b>1)</b> <code class="i">direct</code>, <code class="i">topic</code>, <code class="i">fanout</code> (and <code class="i">headers</code>). By default Spring requeues and redelivers immediately — a poison message loops forever; fix with retry + backoff + DLX.<br><b>2)</b> Caps unacked messages per consumer. Default 250 let 1 consumer hoard all 100 waiting messages (5 consumers as slow as 1); <code class="i">prefetch=1</code> fixes it.<br><b>3)</b> Lost if not durable/persistent or acked too early; duplicated on redelivery after a crash — use durable queues, persistent msgs, publisher confirms, ack after work, and <b>idempotent consumers</b>. Java deserialization can run arbitrary code (<b>CVE-2023-34050</b>) — use JSON with explicit types.</span>', 'xanh')}`,
  },

  {
    t: 'Summary',
    giua: true,
    body: `
<ul style="font-size:23px;gap:9px">
  <li>Default error handling redelivered one poison message <b>4,471 times in ~5 s</b></li>
  <li>Boot 4 renamed <code class="i">retry.max-attempts</code> → <code class="i">retry.max-retries</code> (old name silently ignored); retries + DLX send poison messages to the <b>DLQ</b></li>
  <li><code class="i">concurrency=5</code> cut 10 s → 2 s — except on a waiting backlog with default <code class="i">prefetch=250</code>; <code class="i">prefetch=1</code> fixed it</li>
  <li>An unacked message survived <code class="i">docker kill</code> and returned with <code class="i">redelivered=true</code> → keep consumers <b>idempotent</b></li>
  <li>Spring AMQP 4 blocks unauthorized Java deserialization (<b>CVE-2023-34050</b>) → always send <b>JSON</b></li>
</ul>
${box('Next', 'Verify fatal <code class="i">MessageConversionException</code> → DLQ and retry config in <b>Lab 14</b>, then move to <b>Chapter 15</b> for observability and DLQ size alerts.', 'lam')}`,
  },
]);
