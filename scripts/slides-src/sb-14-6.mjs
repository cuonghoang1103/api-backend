/**
 * sb-14-6 — Spring Boot · Chapter 14 · Lesson 14.6 "Chapter 14 lab + interview questions" (slide EN, 20 slides).
 * Source: ngu-canh/bai-web.html. Real code & grader outputs verbatim (trimmed with … where needed for width).
 */
import { lamDeck, java, sql, yml, json, term, bang, two, cot, box, card, icards, iconSvg, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-14-6',
  code: 'SB 14.6',
  title: 'Chapter 14 lab + interview questions',
  sub: 'Outbox · RabbitMQ · two instances · DLQ · 5 interview questions',
};

/* ── SVG 1 (Slide 3): Everyday analogy — outbox tray, flaky courier, receipt ledger ── */
const courierSvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="m-c1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="16" width="286" height="206" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="151" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">1. Desk Outbox Tray</text>
  <rect x="78" y="72" width="146" height="54" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <path d="M78,76 L151,106 L224,76" fill="none" stroke="#e08a1e" stroke-width="2"/>
  <circle cx="151" cy="105" r="7" fill="#e08a1e"/>
  <text x="151" y="156" text-anchor="middle" font-size="18" fill="#333">Sign decision + drop copy</text>
  <text x="151" y="180" text-anchor="middle" font-size="18" fill="#333">in the same stroke</text>
  <text x="151" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">(same DB transaction)</text>

  <line x1="298" y1="118" x2="398" y2="118" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-c1)"/>
  <text x="348" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">relay</text>
  <text x="348" y="142" text-anchor="middle" font-size="16" fill="#666">retries</text>

  <rect x="404" y="16" width="302" height="206" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3" stroke-dasharray="8 5"/>
  <text x="555" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">2. Flaky Courier</text>
  <rect x="485" y="74" width="108" height="44" rx="7" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <rect x="593" y="88" width="34" height="30" rx="5" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <circle cx="512" cy="122" r="9" fill="#c0392b"/><circle cx="604" cy="122" r="9" fill="#c0392b"/>
  <text x="555" y="156" text-anchor="middle" font-size="18" fill="#333">Down for minutes at a time,</text>
  <text x="555" y="180" text-anchor="middle" font-size="18" fill="#333">sometimes delivers twice</text>
  <text x="555" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">(RabbitMQ + mail service)</text>

  <line x1="710" y1="118" x2="810" y2="118" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#m-c1)"/>
  <text x="760" y="102" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">≥ 1× copy</text>
  <text x="760" y="142" text-anchor="middle" font-size="16" fill="#666">eventId</text>

  <rect x="816" y="16" width="286" height="206" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="959" y="54" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">3. Receipt Ledger</text>
  <rect x="896" y="72" width="126" height="54" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <path d="M918,99 L930,111 L952,85" fill="none" stroke="#2f7d4f" stroke-width="3.5" stroke-linecap="round"/>
  <line x1="964" y1="92" x2="1008" y2="92" stroke="#2f7d4f" stroke-width="2.5"/>
  <line x1="964" y1="108" x2="1000" y2="108" stroke="#9fd0b2" stroke-width="2.5"/>
  <text x="959" y="156" text-anchor="middle" font-size="18" fill="#333">Check tracking ID first:</text>
  <text x="959" y="180" text-anchor="middle" font-size="18" fill="#333">already logged? skip it</text>
  <text x="959" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">(email_log primary key)</text>

  <text x="555" y="260" text-anchor="middle" font-size="20" font-weight="800" fill="#404040">Guarantee: never zero times · never twice · never for a rolled-back decision</text>
</svg>`;

/* ── SVG 2 (Slide 4): Starting point vs target two-instance architecture ── */
const archSvg = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs>
    <marker id="m-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="m-ag" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- Left: Two app instances -->
  <rect x="6" y="8" width="310" height="302" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="161" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Two LabFlow Instances</text>
  <rect x="22" y="54" width="278" height="58" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="161" y="80" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Instance A (:8080)</text>
  <text x="161" y="102" text-anchor="middle" font-size="16" fill="#555">BR-13 + RelayThu + Worker</text>
  <rect x="22" y="124" width="278" height="58" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="161" y="150" text-anchor="middle" font-size="18" font-weight="700" fill="#245077">Instance B (:8081)</text>
  <text x="161" y="172" text-anchor="middle" font-size="16" fill="#555">BR-13 + RelayThu + Worker</text>
  <rect x="22" y="198" width="278" height="96" rx="9" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="161" y="224" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Already in starter (14.2)</text>
  <text x="161" y="248" text-anchor="middle" font-size="16" fill="#444">HetHanDuyet + ShedLock</text>
  <text x="161" y="270" text-anchor="middle" font-size="16" fill="#444">BookingDecided · amqp starter</text>

  <!-- Center: Shared PostgreSQL -->
  <rect x="394" y="8" width="312" height="302" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="550" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Shared PostgreSQL</text>
  <rect x="410" y="56" width="280" height="62" rx="9" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <text x="550" y="82" text-anchor="middle" font-size="18" font-weight="700" fill="#404040">bookings + shedlock</text>
  <text x="550" y="105" text-anchor="middle" font-size="16" fill="#666">existing starter tables</text>
  <rect x="410" y="134" width="280" height="72" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="550" y="162" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">+ notification_outbox</text>
  <text x="550" y="188" text-anchor="middle" font-size="16" fill="#555">written in 1 tx · SKIP LOCKED</text>
  <rect x="410" y="222" width="280" height="72" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="550" y="250" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">+ email_log</text>
  <text x="550" y="276" text-anchor="middle" font-size="16" fill="#555">event_id PK · dedup per delivery</text>

  <!-- Right: RabbitMQ -->
  <rect x="784" y="8" width="320" height="302" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="944" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">RabbitMQ (:5672)</text>
  <rect x="800" y="56" width="288" height="58" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="944" y="81" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">labflow.booking (topic)</text>
  <text x="944" y="103" text-anchor="middle" font-size="16" fill="#555">key: booking.decided</text>
  <rect x="800" y="128" width="288" height="54" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="944" y="152" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">labflow.email (durable)</text>
  <text x="944" y="172" text-anchor="middle" font-size="16" fill="#555">x-dead-letter-exchange → dlx</text>
  <rect x="800" y="194" width="288" height="44" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="944" y="222" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">labflow.email.dlq (poison)</text>
  <rect x="800" y="250" width="288" height="44" rx="9" fill="#fff" stroke="#336791" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="944" y="278" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">cham.nghe (grader spy)</text>

  <!-- Arrows -->
  <line x1="318" y1="118" x2="390" y2="118" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-ar)"/>
  <text x="354" y="106" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1 tx</text>
  <path d="M708,148 L745,148 L745,85 L780,85" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-ag)"/>
  <text x="745" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">relay</text>
  <path d="M782,166 L745,166 L745,258 L710,258" fill="none" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-ag)"/>
  <text x="745" y="279" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">worker</text>
</svg>`;

/* ── SVG 3 (Slide 10): Trap (AFTER_COMMIT) vs Outbox during broker outage ── */
const trapVsOutboxSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="m-tr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
    <marker id="m-ok" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/>
    </marker>
  </defs>
  <!-- Top lane: Trap -->
  <rect x="6" y="8" width="1098" height="118" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="24" y="34" font-size="18" font-weight="800" fill="#a52a1d">TRAP — @TransactionalEventListener (AFTER_COMMIT) directly to RabbitMQ</text>
  <rect x="24" y="48" width="232" height="62" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="140" y="75" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Reject #2 → Commit ✓</text>
  <text x="140" y="98" text-anchor="middle" font-size="16" fill="#666">API returns HTTP 200</text>
  <line x1="258" y1="79" x2="310" y2="79" stroke="#c0392b" stroke-width="3" marker-end="url(#m-tr)"/>
  <rect x="316" y="48" width="286" height="62" rx="9" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="459" y="75" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Broker stopped! ✗</text>
  <text x="459" y="98" text-anchor="middle" font-size="16" fill="#555">convertAndSend throws error</text>
  <line x1="604" y1="79" x2="656" y2="79" stroke="#c0392b" stroke-width="3" marker-end="url(#m-tr)"/>
  <rect x="662" y="48" width="424" height="62" rx="9" fill="#c0392b"/>
  <text x="874" y="75" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Broker restarts → nothing retries</text>
  <text x="874" y="98" text-anchor="middle" font-size="16" fill="#fde2e0">email_log REJECTED = 0 · Item 4 FAIL (9/10)</text>

  <!-- Bottom lane: Outbox -->
  <rect x="6" y="144" width="1098" height="120" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="24" y="170" font-size="18" font-weight="800" fill="#1f6b40">OUTBOX — Sync @EventListener writes outbox row + RelayThu publishes later</text>
  <rect x="24" y="184" width="276" height="64" rx="9" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="162" y="211" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Reject #2 + Outbox row</text>
  <text x="162" y="235" text-anchor="middle" font-size="16" fill="#555">Committed in 1 DB tx ✓</text>
  <line x1="302" y1="216" x2="352" y2="216" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-ok)"/>
  <rect x="358" y="184" width="276" height="64" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="496" y="211" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Broker stopped</text>
  <text x="496" y="235" text-anchor="middle" font-size="16" fill="#555">sent_at stays NULL safely</text>
  <line x1="636" y1="216" x2="686" y2="216" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-ok)"/>
  <rect x="692" y="184" width="394" height="64" rx="9" fill="#2f7d4f"/>
  <text x="889" y="211" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Broker restarts → Relay confirms ✓</text>
  <text x="889" y="235" text-anchor="middle" font-size="16" fill="#dcf3e5">email_log REJECTED = 1 · Item 4 PASS (10/10)</text>
</svg>`;

/* ── SVG 4 (Slide 11): RabbitMQ topology & dead-letter routing ── */
const topoSvg = () => `<svg viewBox="0 0 1110 158" width="1110" height="158" font-family="Arial">
  <defs>
    <marker id="m-tp" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
    <marker id="m-td" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/>
    </marker>
  </defs>
  <!-- Top row: normal delivery -->
  <rect x="8" y="10" width="236" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">labflow.booking</text>
  <text x="126" y="58" text-anchor="middle" font-size="16" fill="#555">TopicExchange</text>

  <line x1="246" y1="39" x2="392" y2="39" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-tp)"/>
  <text x="319" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">booking.decided</text>

  <rect x="398" y="10" width="266" height="58" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="531" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">labflow.email</text>
  <text x="531" y="58" text-anchor="middle" font-size="16" fill="#555">durable · prefetch 10</text>

  <line x1="666" y1="39" x2="778" y2="39" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-tp)"/>
  <text x="722" y="28" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">JSON</text>

  <rect x="784" y="10" width="318" height="58" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="943" y="36" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">EmailWorker</text>
  <text x="943" y="58" text-anchor="middle" font-size="16" fill="#555">JacksonJsonMessageConverter</text>

  <!-- Bottom row: dead-letter path -->
  <path d="M531,70 L531,122 L592,122" fill="none" stroke="#c0392b" stroke-width="3" marker-end="url(#m-td)"/>
  <text x="516" y="116" text-anchor="end" font-size="16" font-weight="700" fill="#c0392b">bad JSON or 3 retries fail</text>

  <rect x="598" y="94" width="184" height="54" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="690" y="118" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">labflow.dlx</text>
  <text x="690" y="139" text-anchor="middle" font-size="16" fill="#555">DirectExchange</text>

  <line x1="784" y1="121" x2="862" y2="121" stroke="#c0392b" stroke-width="3" marker-end="url(#m-td)"/>
  <text x="823" y="110" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">email</text>

  <rect x="868" y="94" width="234" height="54" rx="10" fill="#c0392b"/>
  <text x="985" y="118" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">labflow.email.dlq</text>
  <text x="985" y="139" text-anchor="middle" font-size="16" fill="#fde2e0">durable · inspect &amp; replay</text>
</svg>`;

/* ── SVG 5 (Slide 16): Interview Q1 decision tree — registration email ── */
const q1DecisionSvg = () => `<svg viewBox="0 0 1110 242" width="1110" height="242" font-family="Arial">
  <defs>
    <marker id="m-q1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
      <path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/>
    </marker>
  </defs>
  <rect x="8" y="62" width="256" height="118" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="136" y="96" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Q1: Send email</text>
  <text x="136" y="122" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">after register?</text>
  <text x="136" y="156" text-anchor="middle" font-size="17" font-weight="700" fill="#c0392b">Never inside the DB tx!</text>

  <path d="M266,98 L338,60" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-q1)"/>
  <path d="M266,144 L338,182" fill="none" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-q1)"/>

  <!-- Upper branch: nice to have -->
  <rect x="344" y="10" width="388" height="98" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="538" y="40" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">“Nice to have” (best effort)</text>
  <text x="538" y="68" text-anchor="middle" font-size="17" fill="#333">@TransactionalEventListener + @Async</text>
  <text x="538" y="92" text-anchor="middle" font-size="17" fill="#555">or @ApplicationModuleListener</text>

  <rect x="752" y="10" width="350" height="98" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="927" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Trade-off to state clearly</text>
  <text x="927" y="69" text-anchor="middle" font-size="17" fill="#444">If the JVM crashes right after</text>
  <text x="927" y="92" text-anchor="middle" font-size="17" fill="#444">commit, that email is lost.</text>

  <!-- Lower branch: must arrive -->
  <rect x="344" y="132" width="388" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="538" y="162" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">“Must arrive” (reliable)</text>
  <text x="538" y="190" text-anchor="middle" font-size="17" fill="#333">Outbox (or Modulith event registry)</text>
  <text x="538" y="214" text-anchor="middle" font-size="17" fill="#555">+ Broker + Idempotent consumer</text>

  <rect x="752" y="132" width="350" height="98" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="927" y="164" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Why interviewers love this</text>
  <text x="927" y="191" text-anchor="middle" font-size="17" fill="#444">Survives JVM &amp; broker outages;</text>
  <text x="927" y="214" text-anchor="middle" font-size="17" fill="#444">duplicates filtered by eventId.</text>
</svg>`;

/* ── SVG 6 (Slide 17): Interview Q4 equation — at-least-once + idempotency ── */
const q4GuaranteeSvg = () => `<svg viewBox="0 0 1110 208" width="1110" height="208" font-family="Arial">
  <rect x="8" y="24" width="318" height="122" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="167" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">At-least-once</text>
  <text x="167" y="90" text-anchor="middle" font-size="18" fill="#333">Outbox + RabbitMQ retries</text>
  <text x="167" y="118" text-anchor="middle" font-size="16" fill="#555">Never zero; duplicates CAN happen</text>

  <text x="356" y="98" text-anchor="middle" font-size="44" font-weight="800" fill="#b85a2b">+</text>

  <rect x="386" y="24" width="340" height="122" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="556" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Idempotent consumer</text>
  <text x="556" y="90" text-anchor="middle" font-size="18" fill="#333">Keyed on message_id / eventId</text>
  <text x="556" y="118" text-anchor="middle" font-size="16" fill="#555">Checked in the SAME tx as the effect</text>

  <text x="756" y="98" text-anchor="middle" font-size="44" font-weight="800" fill="#2f7d4f">=</text>

  <rect x="786" y="24" width="316" height="122" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="944" y="60" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Effectively-once</text>
  <text x="944" y="90" text-anchor="middle" font-size="18" fill="#333">Zero missed notifications</text>
  <text x="944" y="118" text-anchor="middle" font-size="16" fill="#555">Zero duplicate side effects</text>

  <text x="555" y="186" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">Brokers and outboxes give at-least-once — your consumer turns it into effectively-once.</text>
</svg>`;

/* ── Thin-stroke SVG icons for icards ── */
const icBox = iconSvg('<path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v9"/>', '#e08a1e');
const icCheck = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f');
const icAlert = iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', '#c0392b');
const icMic = iconSvg('<rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="21"/><line x1="8" y1="21" x2="16" y2="21"/>', '#336791');
const icClock = iconSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/>', '#336791');
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>', '#e08a1e');
const icShield = iconSvg('<path d="M12 2l7 4v6c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-4z"/><path d="M9 12l2 2 4-4"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 14 — Background work', bai: '14.6' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Chapter 14 lab +<br>interview questions',
    sub: 'Outbox, RabbitMQ, two instances & DLQ —<br>plus the five background-work questions interviewers ask.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will build & prove in Lab 14',
    body: `
<p style="margin:0;font-size:23px">Put all of Chapter 14 together on <b>LabFlow</b> — tested by a real 10-check grader, then lock in the five interview answers:</p>
${icards([
  [icBox, 'Outbox + two-instance relay', `Persist every booking decision and outbox row in <b>one transaction</b>; relay safely across two instances with ${c('SKIP LOCKED')}.`],
  [icCheck, 'Idempotent email worker', `Record every sent email in ${c('email_log')} keyed by ${c('event_id')} so duplicate broker deliveries send at most one email.`],
  [icAlert, 'Poison messages & DLQ', `Route invalid JSON straight to ${c('labflow.email.dlq')} so one corrupt message never blocks healthy notifications.`],
  [icMic, '5 Chapter 14 interview Qs', `Registration emails, default ${c('@Async')} risks, multi-instance cron, at-least-once vs exactly-once, and infinite requeue.`],
], 2, { fs: 19 })}
${box('Real environment, real failures', 'The grader boots <b>PostgreSQL, RabbitMQ, and two app instances</b> — stops the broker mid-flight, injects duplicates and garbage, and advances the clock.', 'lam')}`,
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday example: the unreliable courier',
    body: `
${courierSvg()}
<p style="margin:0;font-size:22px">The school’s email service goes down for minutes at a time and sometimes delivers the same request twice — yet every student must be notified on <b>approve</b>, <b>reject</b>, or <b>expiry</b>.</p>
${two(
  box('Why not hand it straight to the courier?', 'If the courier is away right after you sign the decision, the letter is gone forever and nobody remembers it was owed.', 'do2'),
  box('Why the outbox + ledger works', 'The tray survives courier downtime; the recipient’s receipt ledger catches duplicates when the courier delivers twice.', 'xanh')
)}`,
  },

  /* 4. Starting point & architecture */
  {
    t: 'Starting point & target architecture',
    body: `
${archSvg()}
${two(
  box('Starting point (LabFlow after 14.2)', `BR-13 (${c('HetHanDuyet')}) with ShedLock, ${c('spring-boot-starter-amqp')} in ${c('pom.xml')}, and ${c('BookingDecided')} on approve, reject & expiry.`, 'lam'),
  box('Missing pieces you add', `There is <b>no queue, no outbox, and no worker</b> yet. Both instances (${c(':8080')}, ${c(':8081')}) share one PostgreSQL and one RabbitMQ.`, 'xanh')
)}`,
  },

  /* 5. Contract */
  {
    t: 'The lab contract (what the grader assumes)',
    body: `
${bang(['Area', 'Exact contract'], [
  ['App & clock', `${c('mvn compile')}, main ${c('vn.labflow.LabflowApplication')}, profile ${c('dev')}, ${c('LABFLOW_DB_*')}, ${c('LABFLOW_MANAGER_PASSWORD')}, ${c('LABFLOW_NOW')}`],
  ['Broker & cluster', `RabbitMQ ${c('localhost:5672')}, user ${c('labflow')}, pass ${c('LABFLOW_RABBIT_PASSWORD')}; two instances (${c(':8080')}, ${c(':8081')}) share DB + broker`],
  ['AMQP topology', `Topic ${c('labflow.booking')}, key ${c('booking.decided')}; durable ${c('labflow.email')} (+ DLX); DLQ ${c('labflow.email.dlq')}`],
  ['AMQP metadata', `JSON body + AMQP header ${c('message_id')} = ${c('eventId')} (UUID)`],
  ['Worker table', `${c('email_log(event_id uuid primary key, booking_id, kind, sent_at)')}`],
], { co: 18, crit: true })}
${two(
  json(`{ "eventId": "2169fd40-...", "bookingId": 1,
  "ownerId": 2, "labCode": "AI-03",
  "status": "CONFIRMED", "reason": null }`, { sm: true }),
  box('Why exact names matter', `The grader queries RabbitMQ’s HTTP API, binds its own spy queue to ${c('labflow.booking')}, and runs ${c('psql')} against ${c('email_log')}.`, ''),
  'r64'
)}`,
  },

  /* 6. Grader + starter output */
  {
    t: 'The 10-check grader & real starter score (0/10)',
    body: `
${flow([
  { t: '1. Compile', s: 'mvn.sh · JDK 21', mau: '#336791' },
  { t: '2. Boot cluster', s: 'PG + RabbitMQ + 2 apps', mau: '#e08a1e' },
  { t: '3. Attack & probe', s: 'stop MQ · dup · poison', mau: '#c0392b' },
  { t: '4. Score /10', s: 'API + MQ HTTP + psql', mau: '#2f7d4f' },
], { h: 122, fs: 21 })}
${term(`$ bash lam.sh starter && bash cham.sh ~/lab14/starter
Mục 1: TRƯỢT — labflow.email: durable=false, x-dead-letter-exchange=không có; … HTTP 404
Mục 2: TRƯỢT — duyệt lượt #1: HTTP 200, email_log CONFIRMED = lỗi
Mục 4: TRƯỢT — từ chối #2 khi broker dừng: HTTP 200; … email_log REJECTED =
Mục 6: TRƯỢT — gửi hai lần cùng eventId (routed: false/false) ⇒ email_log = lỗi
Mục 7: TRƯỢT — labflow.email.dlq: 0 ⇒ 0; tin hợp lệ phía sau: email_log = lỗi
Mục 8: TRƯỢT — lúc 09:05: 4:REJECTED 5:REJECTED 6:PENDING; … email REJECTED: +
Mục 10: TRƯỢT — 30 lượt duyệt qua A và B ⇒ tin trên exchange: 0, lượt khác nhau: 0
Điểm: 0/10`, { sm: true, hl: [9], title: 'real grader output · starter (trimmed with …)' })}
${box('Spy queue & fresh secrets', `Passwords are generated per run. The grader binds ${c('cham.nghe')} to ${c('labflow.booking')} (${c('booking.#')}) to count every published message.`, 'lam')}`,
  },

  /* 7. Part A tasks */
  {
    t: 'Part A: the six graded tasks (items 1–10)',
    body: `
${bang(['Task', 'Items', 'What you must achieve', 'Ref'], [
  ['1. Topology', '1', `Declare ${c('labflow.booking')}, durable ${c('labflow.email')} (+ DLX), and ${c('labflow.email.dlq')} as Spring beans`, '14.5'],
  ['2. Outbox', '2–5', `Write outbox row in decision tx; relay JSON + confirms; survive broker stop; 409 rollback emits nothing`, '<span style="white-space:nowrap">14.3–4</span>'],
  ['3. Idempotent worker', '6', `Same ${c('eventId')} delivered twice ⇒ exactly one ${c('email_log')} row`, '14.5'],
  ['4. Poison message', '7', `Non-JSON message lands in ${c('labflow.email.dlq')}; valid message right behind it still succeeds`, '14.5'],
  ['5. BR-13 via queue', '8–9', `Clock moves to ${c('09:05')} ⇒ PENDING &lt; ${c('11:05')} rejected (“Hết hạn duyệt”), 1 email each across 2 instances`, '<span style="white-space:nowrap">14.2–4</span>'],
  ['6. Two relays', '10', `30 decisions split across A &amp; B ⇒ exactly 30 messages, 30 distinct bookings`, '14.4'],
], { co: 18, crit: true })}
${box('Build order', 'Wire <b>Topology → Outbox + Relay → Idempotent Worker → Boot 4 Retry/DLQ</b>. Each step lights up the next block of grader checks.', 'xanh')}`,
  },

  /* 8. Part B + Rubric */
  {
    t: 'Part B (written docs) & grading rubric (15 pts)',
    body: `
${two(
  bang(['Part', 'Pts', 'What earns them'], [
    ['Grader', '<b>10</b>', '1 point per passing check (1–10)'],
    ['Message contract', '<b>2</b>', 'Matches code; states at-least-once &amp; dedup key'],
    ['DLQ runbook', '<b>1</b>', 'Concrete steps someone can follow at 2 a.m.'],
    ['Code review', '<b>2</b>', 'No network call in tx; no Java serialization; Boot 4 retry keys'],
  ], { co: 18, crit: true, cap: 'Rubric (15 points total)' }),
  cot(
    card('📄 README — Message contract', `List exchange, routing key, all 6 JSON fields, publisher, consumer, <b>at-least-once</b> delivery guarantee, and deduplication key (${c('eventId')}).`),
    card('🚨 3-line DLQ runbook', `Answer concretely: <i>“${c('labflow.email.dlq')} is not empty — what do I check, how do I fix it, and how do I re-send safely?”</i>`)
  )
)}
${box('Code review checklist (2 points)', `Watch three traps: (1) zero network calls inside the business transaction, (2) JSON converter instead of Java serialization, (3) Boot 4 uses ${c('max-retries')}, <b>not</b> ${c('max-attempts')}.`, 'do2')}`,
  },

  /* 9. The Big Trap (GuiSauCommit) */
  {
    t: 'The trap: AFTER_COMMIT without an outbox',
    body: `
${java(`@Component class GuiSauCommit {
  private final RabbitTemplate rabbit;
  GuiSauCommit(RabbitTemplate rabbit) { this.rabbit = rabbit; }
  @TransactionalEventListener
  void khiQuyetDinh(BookingDecided e) {
    var tin = new TinQuyetDinh(UUID.randomUUID(), e.bookingId(), e.ownerId(),
        e.labCode(), e.status(), e.reason());
    rabbit.convertAndSend("labflow.booking", "booking.decided", tin, m -> {
      m.getMessageProperties().setMessageId(tin.eventId().toString()); return m; }); } }`, { sm: true, hl: [4, 8] })}
${term(`$ bash cham.sh ~/lab14/bay   # gửi thẳng RabbitMQ sau commit, không có outbox
Mục 1–3: ĐẠT   — topology, duyệt #1, JSON + message_id …
Mục 4: TRƯỢT — từ chối #2 khi broker dừng: HTTP 200; … email_log REJECTED = 0
Mục 5–10: ĐẠT  — rollback 409, tin trùng, tin độc, BR-13, 30 lượt qua A và B …
Điểm: 9/10`, { sm: true, hl: [3], title: 'real grader output · AFTER_COMMIT trap (9/10)' })}
${box('Why only Item 4 fails', `The API returned <b>200</b>, logs printed one ${c('Invocation of listener … failed')} line, and <b>nothing remembers an email is owed</b>.`, 'do2')}`,
  },

  /* 10. Trap vs Outbox visual comparison */
  {
    t: 'Trap vs Outbox: when the broker stops mid-flight',
    body: `
${trapVsOutboxSvg()}
${vsd(
  `<p style="font-size:19px;margin:0"><b>${c('@TransactionalEventListener')} → RabbitMQ</b></p><p style="font-size:18px;margin:6px 0 0">Passes items 1–3 and 5–10 (<b>9/10</b>), but fails the dual-write check (Item 4): a broker outage or JVM crash right after commit loses the notification forever.</p>`,
  `<p style="font-size:19px;margin:0"><b>Sync ${c('@EventListener')} → Outbox → Relay</b></p><p style="font-size:18px;margin:6px 0 0">Decision and outbox row commit or roll back <b>atomically</b>. When RabbitMQ stops, rows simply wait until the broker is back (<b>10/10</b>).</p>`
)}`,
  },

  /* 11. Solution 1/4: Topology & Boot 4 config */
  {
    t: 'Solution 1/4: RabbitMQ topology & Boot 4 config',
    body: `
${topoSvg()}
${two(
  java(`@Configuration class HangDoiCauHinh {
  @Bean Declarables hangDoiEmail() {
    var ex = new TopicExchange("labflow.booking");
    var dlx = new DirectExchange("labflow.dlx");
    var q = durable("labflow.email")
      .deadLetterExchange("labflow.dlx")
      .deadLetterRoutingKey("email").build();
    var dlq = durable("labflow.email.dlq").build();
    return new Declarables(ex, dlx, q, dlq,
      bind(q).to(ex).with("booking.decided"),
      bind(dlq).to(dlx).with("email")); }
  @Bean MessageConverter jsonConverter() {
    return new JacksonJsonMessageConverter(); }
}`, { sm: true, hl: [5, 6, 7, 13] }),
  cot(
    yml(`spring.rabbitmq:
  host: \${LABFLOW_RABBIT_HOST:localhost}
  username: \${LABFLOW_RABBIT_USER:labflow}
  password: \${LABFLOW_RABBIT_PASSWORD:}
  publisher-confirm-type: simple
  listener.simple:
    prefetch: 10
    retry:
      enabled: true
      max-retries: 3        # Boot 4!
      initial-interval: 500ms
      multiplier: 2`, { sm: true, hl: [5, 10] }),
    `<div class="cap">Equivalent ${c('application.properties')} · Boot 4 uses ${c('max-retries')}, not ${c('max-attempts')}.</div>`
  )
)}`,
  },

  /* 12. Solution 2/4: Schema & HopThuDi */
  {
    t: 'Solution 2/4: Outbox schema & HopThuDi',
    body: `
${two(
  sql(`create table notification_outbox (
  id         bigint generated by default
             as identity primary key,
  event_id   uuid not null unique,
  routing    varchar(60) not null,
  payload    jsonb not null,
  created_at timestamptz default now() not null,
  sent_at    timestamptz );
create index notification_outbox_chua_gui
  on notification_outbox (id) where sent_at is null;
create table email_log (
  event_id   uuid primary key,
  booking_id bigint not null,
  kind varchar(30) not null, sent_at timestamptz );`, { sm: true, hl: [9, 10, 12] }),
  java(`@Component class HopThuDi {
  private static final JsonMapper JSON =
      JsonMapper.builder().build();
  private final JdbcClient db;
  @EventListener  // sync: SAME transaction!
  void khiQuyetDinh(BookingDecided e) {
    var tin = new TinQuyetDinh(UUID.randomUUID(),
      e.bookingId(), e.ownerId(), e.labCode(),
      e.status(), e.reason());
    db.sql("""
      insert into notification_outbox(event_id,
        routing,payload) values(?,'booking.decided',
        ?::jsonb)""").params(tin.eventId(),
      JSON.writeValueAsString(tin)).update(); } }`, { sm: true, hl: [5, 11] })
)}
${box('The ONE good use of a synchronous @EventListener (Lesson 14.3)', `No network call happens here — only one local ${c('INSERT')}. If approval fails with stale version (409), both booking update and outbox row roll back together (Item 5).`, 'xanh')}`,
  },

  /* 13. Solution 3/4: RelayThu */
  {
    t: 'Solution 3/4: Multi-instance relay (RelayThu)',
    body: `
${java(`@Scheduled(fixedDelay = 500) void day() { tx.execute(s -> {
  var ds = db.sql("""
    select id, routing, payload::text from notification_outbox
    where sent_at is null order by id limit 50 for update skip locked""")
    .query(Dong.class).list();
  for (Dong d : ds) {
    var tin = JSON.readValue(d.payload(), TinQuyetDinh.class);
    rabbit.invoke(t -> {
      t.convertAndSend("labflow.booking", d.routing(), tin, m -> {
        var p = m.getMessageProperties(); p.setMessageId(tin.eventId().toString());
        p.setDeliveryMode(MessageDeliveryMode.PERSISTENT); return m; });
      t.waitForConfirmsOrDie(5000); return null; });
    db.sql("update notification_outbox set sent_at=now() where id=?").param(d.id()).update();
  } return ds.size(); }); }`, { sm: true, hl: [4, 12, 13] })}
${two(
  box('Why SKIP LOCKED matters (Item 10)', `Without ${c('FOR UPDATE SKIP LOCKED')}, two instances grab the same rows — Lesson 14.4 measured <b>0, 197, and 150 duplicates</b> across three runs.`, 'do2'),
  box('Confirm before marking sent (Item 4)', `${c('waitForConfirmsOrDie(5000)')} waits for RabbitMQ’s ack before setting ${c('sent_at')}. Broker down ⇒ exception ⇒ row stays unsent for the next 500 ms tick.`, 'xanh')
)}`,
  },

  /* 14. Solution 4/4: EmailWorker & poison messages */
  {
    t: 'Solution 4/4: Idempotent EmailWorker & poison JSON',
    body: `
${java(`@Component class EmailWorker {
  private static final Logger log = LoggerFactory.getLogger(EmailWorker.class);
  private final JdbcClient db;
  EmailWorker(JdbcClient db) { this.db = db; }
  @RabbitListener(queues = "labflow.email")
  @Transactional
  public void nhan(TinQuyetDinh t) {
    if (t.eventId() == null || t.status() == null)
      throw new IllegalArgumentException("tin thiếu eventId/status");
    int moi = db.sql("insert into email_log (event_id, booking_id, kind) " +
      "values (?, ?, ?) on conflict do nothing")
      .params(t.eventId(), t.bookingId(), t.status()).update();
    if (moi == 0) { log.info("bỏ qua tin trùng {}", t.eventId()); return; }
    log.info("[email giả] tài khoản {}: lượt #{} phòng {} ⇒ {}", ...); } }`, { sm: true, hl: [6, 11, 13] })}
${two(
  box('Deduplication in one tx (Item 6)', `${c('email_log.event_id')} is the primary key. ${c('ON CONFLICT DO NOTHING')} returns ${c('0')} when the same ${c('eventId')} arrives twice — skip without throwing.`, 'xanh'),
  box('Poison messages (Item 7)', `Invalid JSON fails inside ${c('JacksonJsonMessageConverter')}. Spring treats conversion errors as <b>fatal</b> and dead-letters immediately — valid messages behind it still run.`, 'lam')
)}`,
  },

  /* 15. Official solution 10/10 */
  {
    t: 'Official solution: 10/10 on the real grader',
    body: `
${term(`$ bash cham.sh ~/lab14/giai
Mục 1: ĐẠT   — labflow.email: durable=true, x-dead-letter-exchange=labflow.dlx; … HTTP 200
Mục 2: ĐẠT   — duyệt lượt #1: HTTP 200, email_log CONFIRMED = 1
Mục 3: ĐẠT   — content_type=application/json, payload={"eventId":"2169fd40-…"}, message_id=2169fd40-…
Mục 4: ĐẠT   — từ chối #2 khi broker dừng: HTTP 200; sau khi broker chạy lại, email_log REJECTED = 1
Mục 5: ĐẠT   — duyệt #3 với version sai: HTTP 409; tin trên exchange: 0; email_log: 0
Mục 6: ĐẠT   — gửi hai lần cùng eventId (routed: true/true) ⇒ email_log = 1
Mục 7: ĐẠT   — labflow.email.dlq: 0 ⇒ 1; tin hợp lệ phía sau: email_log = 1
Mục 8: ĐẠT   — lúc 09:05: 4:REJECTED 5:REJECTED 6:PENDING; lý do #4: "Hết hạn duyệt"; email: 1+1
Mục 9: ĐẠT   — hai instance cùng chạy job: email_log = 2, tin trên exchange = 2 (cần 2 và 2)
Mục 10: ĐẠT  — 30 lượt duyệt qua A và B ⇒ tin trên exchange: 30, lượt khác nhau: 30
Điểm: 10/10`, { sm: true, hl: [5, 12], title: 'real grader output · official solution (10/10)' })}
${bang(['Version', 'Score', 'Key difference'], [
  ['Starter', '<b>0/10</b>', 'No queue, no outbox, no worker yet (BR-13 updates DB, sends no emails)'],
  ['Trap (AFTER_COMMIT)', '<b class="do">9/10</b>', 'Loses <b>Item 4</b>: broker stopped right after commit ⇒ email gone forever'],
  ['Official solution', '<b class="xanh">10/10</b>', 'Outbox + SKIP LOCKED relay + confirms + idempotent worker + DLQ'],
], { co: 18, crit: true })}`,
  },

  /* 16. Interview Q1 & Q2 */
  {
    t: 'Interview Q1 & Q2: Registration email & @Async pool',
    body: `
${q1DecisionSvg()}
<p style="margin:2px 0 0;font-size:21px"><b>Q2: “What is the default ${c('@Async')} executor — and what are its risks?”</b></p>
${two(
  box('The default risk', `Spring’s default executor has <b>8 threads</b> and an <b>unbounded queue</b>: under load, memory grows without bound and queued work is lost on restart.`, 'do2'),
  box('How to fix it', `Always <b>size, bound, and name</b> your thread pool (with a rejection policy) — or use <b>virtual threads</b> with an explicit concurrency limit.`, 'xanh')
)}`,
  },

  /* 17. Interview Q3 & Q4 */
  {
    t: 'Interview Q3 & Q4: Multi-instance cron & delivery',
    body: `
<p style="margin:0;font-size:22px"><b>Q3: “A ${c('@Scheduled')} job runs on three instances — what happens and how do you fix it?”</b></p>
${two(
  box('What happens by default', 'Every instance runs its own scheduler, so the job fires <b>three times</b> — creating duplicate emails, double charges, or row contention.', 'do2'),
  box('The complete answer', `Coordinate with <b>ShedLock</b> or claim work rows with ${c('FOR UPDATE SKIP LOCKED')}; keep the job <b>idempotent</b>; always give cron an <b>explicit timezone</b>.`, 'xanh')
)}
<p style="margin:4px 0 0;font-size:22px"><b>Q4: “At-least-once vs exactly-once — how do they differ?”</b></p>
${q4GuaranteeSvg()}`,
  },

  /* 18. Interview Q5 */
  {
    t: 'Interview Q5: Failing messages & infinite requeue',
    body: `
<p style="margin:0;font-size:22px"><b>Q5: “A message keeps failing in your consumer — what do you do?”</b></p>
${flow([
  { t: '1. Classify', s: 'transient vs permanent', mau: '#336791' },
  { t: '2. Retry', s: 'max-retries=3 · ×2', mau: '#e08a1e' },
  { t: '3. Dead-letter', s: 'labflow.email.dlq', mau: '#c0392b' },
  { t: '4. Alert & fix', s: 'runbook · replay', mau: '#2f7d4f' },
], { h: 128, fs: 21 })}
${vsd(
  `<p style="font-size:19px;margin:0"><b>Never requeue forever</b></p><p style="font-size:18px;margin:6px 0 0">A poison message loops nonstop — measured in Chapter 14: <b class="do">4,471 deliveries in 5 seconds</b>, pegging CPU, flooding logs, and starving healthy messages.</p>`,
  `<p style="font-size:19px;margin:0"><b>Separate transient from permanent</b></p><p style="font-size:18px;margin:6px 0 0">Retry <b>transient</b> failures (network blips, DB timeouts) a bounded number of times with backoff. Send <b>permanent</b> errors (bad JSON, missing fields) straight to the DLQ + alert.</p>`
)}
${box('Interview tip', 'Mentioning a real measured failure mode (<b>4,471 deliveries in 5 s</b>) plus an operational DLQ alert immediately separates production experience from textbook answers.', 'lam')}`,
  },

  /* 19. Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
<li>Why did ${c('GuiSauCommit')} (${c('@TransactionalEventListener')} AFTER_COMMIT) score <b>9/10</b> and fail Item 4?</li>
<li>Why does ${c('HopThuDi')} use a plain synchronous ${c('@EventListener')} instead of ${c('@Async')}?</li>
<li>Why does ${c('RelayThu')} need <b>both</b> ${c('FOR UPDATE SKIP LOCKED')} and ${c('waitForConfirmsOrDie')} before updating ${c('sent_at')}?</li>
</ol>
${box('Answers', `1) It sends straight to RabbitMQ after commit — when the broker is down, the call fails and nothing persists the owed email. 2) It runs inside the decision’s DB transaction (one local ${c('INSERT')}, no network call), so booking and outbox commit or roll back together. 3) ${c('SKIP LOCKED')} stops two relays grabbing the same rows; publisher confirms guarantee the broker accepted the message before marking ${c('sent_at')}.`, 'xanh')}`,
  },

  /* 20. Summary */
  {
    t: 'Summary: Chapter 14 in one line',
    body: `
${icards([
  [icClock, '1. WHEN relative to commit', 'Never call the network inside a DB transaction. Use a sync listener only to write an outbox row atomically with the decision.'],
  [icDb, '2. WHERE work is recorded', 'Store owed work in PostgreSQL (outbox), deliver through durable RabbitMQ queues, and isolate failures in a DLQ.'],
  [icShield, '3. HOW duplicates are caught', `Make the consumer idempotent on a stable ${c('eventId')} primary key inside the same transaction as the side effect.`],
], 3, { fs: 18 })}
<ul style="font-size:22px">
<li>Lab 14 proves every booking decision survives <b>broker outage, rollback, duplicates, poison JSON, and two instances</b></li>
<li>Three real runs: <b>Starter 0/10</b> · <b>AFTER_COMMIT trap 9/10</b> · <b>Official outbox solution 10/10</b></li>
<li>Run ${c('cham.sh')} more than once — race bugs without ${c('SKIP LOCKED')} can hide on a lucky first run</li>
</ul>
${box('Practice & next step', 'Complete Part A (10/10) + Part B (README message contract &amp; 3-line DLQ runbook), then rehearse all 5 interview questions — <b>cuongthai.com/courses/spring-boot</b>', 'lam')}`,
  },
]);
