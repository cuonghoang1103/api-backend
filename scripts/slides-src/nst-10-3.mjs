/**
 * nst-10-3 — NestJS · Chapter 10 · Lesson 10.3 "Microservices in Nest: transports, @MessagePattern vs @EventPattern, hybrid apps"
 * Nguồn: ngu-canh/bai-web.html (output chạy thật trên Node 22 · Nest 12 · TCP & Redis).
 */
import { lamDeck, ts, term, runTs, bang, two, box, steps, icards, iconSvg, hub, vsd, kw, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-10-3',
  code: 'NEST 10.3',
  title: 'Microservices in Nest: transports, patterns & hybrid apps',
  sub: 'TCP · Redis · @MessagePattern vs @EventPattern · RpcException · hybrid apps',
};

/* SVG 1: Phone call (send) vs Notice board (emit). */
const phoneVsBoard = () => `<svg viewBox="0 0 1110 290" width="1110" height="290" font-family="Arial">
  <defs>
    <marker id="m-call-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-call-l" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-emit" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- Left card: Phone call = send() -->
  <rect x="8" y="8" width="530" height="274" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="273" y="44" text-anchor="middle" font-size="23" font-weight="800" fill="#245077">Phone call = send()</text>
  <rect x="24" y="76" width="142" height="96" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="95" y="118" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Caller</text>
  <text x="95" y="146" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">ClientProxy</text>
  <rect x="366" y="76" width="152" height="96" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="442" y="116" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Receiver</text>
  <text x="442" y="144" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">@Message…</text>
  <line x1="170" y1="106" x2="358" y2="106" stroke="#336791" stroke-width="3" marker-end="url(#m-call-r)"/>
  <text x="266" y="96" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">ask &amp; wait</text>
  <line x1="362" y1="146" x2="174" y2="146" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-call-l)"/>
  <text x="266" y="170" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">answer / timeout</text>
  <text x="273" y="218" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">You hold the line until they answer</text>
  <text x="273" y="246" text-anchor="middle" font-size="16" fill="#555">If nobody picks up, YOU decide how long to wait</text>
  <!-- Right card: Notice board = emit() -->
  <rect x="572" y="8" width="530" height="274" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="837" y="44" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">Notice board = emit()</text>
  <rect x="594" y="76" width="150" height="96" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="669" y="118" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Sender</text>
  <text x="669" y="146" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">ClientProxy</text>
  <rect x="916" y="76" width="164" height="96" rx="10" fill="#fff" stroke="#b85a2b" stroke-width="2.5" stroke-dasharray="6 4"/>
  <text x="998" y="116" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Board (?)</text>
  <text x="998" y="144" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">@Event…</text>
  <line x1="748" y1="124" x2="908" y2="124" stroke="#e08a1e" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#m-emit)"/>
  <text x="830" y="112" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">pin &amp; leave</text>
  <text x="830" y="150" text-anchor="middle" font-size="16" fill="#777">no return path</text>
  <text x="837" y="218" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">You walk away immediately</text>
  <text x="837" y="246" text-anchor="middle" font-size="16" fill="#555">Never learn if anyone read it — or if the board exists</text>
</svg>`;

/* SVG 2: Two Nest processes talking across a transport. */
const twoProcessArch = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <defs>
    <marker id="m-arch-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-arch-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-arch-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="6" y="34" width="144" height="104" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="78" y="80" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b">curl</text>
  <text x="78" y="108" text-anchor="middle" font-size="16" fill="#555">HTTP client</text>

  <line x1="154" y1="86" x2="254" y2="86" stroke="#b85a2b" stroke-width="3" marker-end="url(#m-arch-o)"/>
  <text x="206" y="72" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">HTTP</text>
  <text x="206" y="110" text-anchor="middle" font-size="16" fill="#666">:41981</text>

  <rect x="262" y="20" width="286" height="132" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="405" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Process 1 · HTTP API</text>
  <text x="405" y="86" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">ApiController</text>
  <text x="405" y="114" text-anchor="middle" font-size="16" fill="#555">ClientProxy ('PHONG')</text>
  <text x="405" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">VAI = api</text>

  <line x1="552" y1="68" x2="778" y2="68" stroke="#336791" stroke-width="3" marker-end="url(#m-arch-b)"/>
  <text x="668" y="54" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">send() / emit()</text>
  <line x1="782" y1="104" x2="556" y2="104" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-arch-g)"/>
  <text x="668" y="130" text-anchor="middle" font-size="16" font-weight="700" fill="#555">TCP :41982 · Redis :41901</text>

  <rect x="786" y="20" width="318" height="132" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="945" y="54" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Process 2 · Room Service</text>
  <text x="945" y="86" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">PhongHandlers</text>
  <text x="945" y="114" text-anchor="middle" font-size="16" fill="#555">no HTTP port · listens on T</text>
  <text x="945" y="140" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">VAI = svc</text>
</svg>`;

/* SVG 3: Timeout comparison timeline. */
const timeoutTimeline = () => `<svg viewBox="0 0 1110 162" width="1110" height="162" font-family="Arial">
  <text x="10" y="38" font-size="17" font-weight="800" fill="#c0392b" font-family="Menlo,monospace">/cham</text>
  <text x="10" y="58" font-size="16" fill="#666">no timeout</text>
  <rect x="170" y="16" width="760" height="44" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="170" y="16" width="760" height="44" rx="8" fill="#c0392b" opacity=".12"/>
  <text x="550" y="45" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">blocked for 5.023 s (or forever if handler hangs!)</text>
  <text x="946" y="45" font-size="18" font-weight="800" fill="#555">200 OK</text>

  <text x="10" y="108" font-size="17" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">/cham-co-han</text>
  <text x="10" y="128" font-size="16" fill="#666">timeout(1000)</text>
  <rect x="170" y="86" width="152" height="44" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="246" y="115" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1.004 s</text>
  <line x1="322" y1="68" x2="322" y2="136" stroke="#e08a1e" stroke-width="3" stroke-dasharray="6 4"/>
  <rect x="338" y="86" width="410" height="44" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="543" y="115" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">504 Gateway Timeout — caller freed</text>

  <text x="170" y="156" font-size="16" fill="#777">0 s</text>
  <text x="322" y="156" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">1 s</text>
  <text x="930" y="156" text-anchor="end" font-size="16" fill="#777">5 s</text>
</svg>`;

/* SVG 4: Lifecycle when downstream service goes down. */
const downLifecycle = () => `<svg viewBox="0 0 1110 168" width="1110" height="168" font-family="Arial">
  <defs>
    <marker id="m-down" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#404040"/></marker>
  </defs>
  <rect x="8" y="10" width="290" height="148" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="153" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">1 · Service UP</text>
  <text x="153" y="78" text-anchor="middle" font-size="17" fill="#333" font-family="Menlo,monospace">GET /phong/L1</text>
  <text x="153" y="108" text-anchor="middle" font-size="18" font-weight="700" fill="#1f6b40">HTTP 200 (0.023 s)</text>
  <text x="153" y="138" text-anchor="middle" font-size="16" fill="#555">normal request–response</text>

  <line x1="302" y1="84" x2="348" y2="84" stroke="#404040" stroke-width="3" marker-end="url(#m-down)"/>

  <rect x="356" y="10" width="400" height="148" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="556" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">2 · kill Room Service</text>
  <text x="556" y="78" text-anchor="middle" font-size="17" fill="#333"><tspan font-weight="700">send()</tspan> → ECONNREFUSED (HTTP 500)</text>
  <text x="556" y="110" text-anchor="middle" font-size="17" fill="#333"><tspan font-weight="700">emit(8)</tspan> → HTTP 201 {"daPhat":true}</text>
  <text x="556" y="140" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">Booking 8 event is GONE forever</text>

  <line x1="760" y1="84" x2="806" y2="84" stroke="#404040" stroke-width="3" marker-end="url(#m-down)"/>

  <rect x="814" y="10" width="288" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="958" y="42" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">3 · Restarted</text>
  <text x="958" y="78" text-anchor="middle" font-size="17" fill="#1f6b40" font-weight="700">send() auto-reconnects</text>
  <text x="958" y="108" text-anchor="middle" font-size="17" fill="#333">HTTP 200 (0.006 s)</text>
  <text x="958" y="138" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Booking 8 never logged</text>
</svg>`;

/* SVG 5: Two-replica topology comparison: TCP vs Redis vs Work Queue. */
const replicaTopologies = () => `<svg viewBox="0 0 1110 238" width="1110" height="238" font-family="Arial">
  <defs>
    <marker id="m-rep-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-rep-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="m-rep-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Panel 1: TCP -->
  <rect x="6" y="6" width="350" height="226" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="181" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#a52a1d">TCP (2 replicas)</text>
  <rect x="116" y="54" width="130" height="38" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="181" y="79" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">Port :41982</text>
  <line x1="150" y1="94" x2="96" y2="128" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-rep-g)"/>
  <line x1="212" y1="94" x2="266" y2="128" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#m-rep-r)"/>
  <rect x="20" y="132" width="150" height="50" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="95" y="163" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Svc #2 (ok)</text>
  <rect x="190" y="132" width="150" height="50" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="265" y="163" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">✗ EADDRINUSE</text>
  <text x="181" y="214" text-anchor="middle" font-size="16" fill="#555">Needs a load balancer in front</text>

  <!-- Panel 2: Redis pub/sub -->
  <rect x="380" y="6" width="350" height="226" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Redis Pub/Sub (2 replicas)</text>
  <rect x="470" y="54" width="170" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="555" y="79" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">Redis channel</text>
  <line x1="522" y1="94" x2="470" y2="128" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#m-rep-o)"/>
  <line x1="588" y1="94" x2="640" y2="128" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#m-rep-o)"/>
  <rect x="400" y="132" width="142" height="50" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="471" y="163" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Svc #868 runs</text>
  <rect x="568" y="132" width="142" height="50" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="639" y="163" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">Svc #869 runs</text>
  <text x="555" y="214" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">Every message runs 2× (2 emails!)</text>

  <!-- Panel 3: Work Queue / Consumer Group -->
  <rect x="754" y="6" width="350" height="226" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="929" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#1f6b40">Queue / Group (2 replicas)</text>
  <rect x="839" y="54" width="180" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="929" y="79" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Queue / Group</text>
  <line x1="896" y1="94" x2="844" y2="128" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-rep-g)"/>
  <line x1="962" y1="94" x2="1014" y2="128" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="5 5"/>
  <rect x="774" y="132" width="142" height="50" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="845" y="163" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">✓ Svc #1 runs</text>
  <rect x="942" y="132" width="142" height="50" rx="8" fill="#fff" stroke="#bfbfbf" stroke-width="2"/>
  <text x="1013" y="163" text-anchor="middle" font-size="16" fill="#777">Svc #2 idle</text>
  <text x="929" y="214" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">NATS queue · RabbitMQ · Kafka</text>
</svg>`;

/* SVG 6: Hybrid app — one Nest process, two entry doors, inheritAppConfig. */
const hybridDiagram = () => `<svg viewBox="0 0 1110 176" width="1110" height="176" font-family="Arial">
  <defs>
    <marker id="m-hyb-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="m-hyb-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
  </defs>
  <!-- Left inputs -->
  <text x="14" y="64" font-size="18" font-weight="800" fill="#245077">HTTP :41981</text>
  <line x1="148" y1="58" x2="240" y2="58" stroke="#336791" stroke-width="3" marker-end="url(#m-hyb-b)"/>
  <text x="14" y="134" font-size="18" font-weight="800" fill="#b85a2b">TCP / Redis</text>
  <line x1="148" y1="128" x2="240" y2="128" stroke="#e08a1e" stroke-width="3" marker-end="url(#m-hyb-o)"/>

  <!-- Hybrid process box -->
  <rect x="248" y="8" width="540" height="160" rx="14" fill="#fafafa" stroke="#404040" stroke-width="2.5" stroke-dasharray="8 5"/>
  <text x="518" y="30" text-anchor="middle" font-size="16" font-weight="800" fill="#555">ONE NEST PROCESS — HYBRID APP</text>

  <!-- HTTP lane -->
  <rect x="266" y="40" width="230" height="44" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="381" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">useGlobalPipes ✓</text>
  <line x1="498" y1="62" x2="546" y2="62" stroke="#336791" stroke-width="2.5" marker-end="url(#m-hyb-b)"/>
  <rect x="554" y="40" width="216" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="662" y="68" text-anchor="middle" font-size="17" font-weight="700" fill="#333">HTTP Controllers</text>

  <!-- Microservice lane -->
  <rect x="266" y="104" width="230" height="52" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="381" y="126" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">inheritAppConfig?</text>
  <text x="381" y="147" text-anchor="middle" font-size="16" fill="#c0392b">false → pipe SKIPPED</text>
  <line x1="498" y1="130" x2="546" y2="130" stroke="#e08a1e" stroke-width="2.5" marker-end="url(#m-hyb-o)"/>
  <rect x="554" y="104" width="216" height="52" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="662" y="136" text-anchor="middle" font-size="17" font-weight="700" fill="#333">Message Handlers</text>

  <!-- Right warning callout -->
  <rect x="810" y="14" width="294" height="148" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="957" y="42" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Watch out when true!</text>
  <text x="957" y="72" text-anchor="middle" font-size="16" fill="#333">Global pipe runs first.</text>
  <text x="957" y="96" text-anchor="middle" font-size="16" fill="#333">Without an RPC factory,</text>
  <text x="957" y="120" text-anchor="middle" font-size="16" fill="#333">every error becomes</text>
  <text x="957" y="146" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">"Internal server error"</text>
</svg>`;

/* Clean single-color SVG icons for icards. */
const icoSnow = iconSvg('<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/>', '#336791');
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e');
const icoShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z"/><path d="M12 8v4M12 16h.01"/>', '#c0392b');
const icoDrop = iconSvg('<path d="M3 7h18M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12"/><path d="M10 11v6M14 11v6"/>', '#c0392b');
const icoCopy = iconSvg('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>', '#b85a2b');
const icoMerge = iconSvg('<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M8.5 7.5L15.5 11M8.5 16.5L15.5 13"/>', '#2f7d4f');

export const slides = lamDeck({ chuong: 'Chapter 10 — Real time and…', bai: '10.3' }, [
  /* 1. Cover */
  {
    cover: true,
    t: 'Microservices in Nest:<br>transports &amp; patterns',
    sub: '@MessagePattern vs @EventPattern, hybrid apps —<br>six ways a network call is not a function call.',
  },

  /* 2. Learning goals */
  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
${steps([
  `<b>@MessagePattern</b> vs <b>@EventPattern</b> — and why ${c('send()')} is a cold Observable`,
  `Why every cross-process call needs an explicit <b>timeout</b> and ${c('RpcException')}`,
  `What happens when a service stops: ${c('ECONNREFUSED')} vs <b>silently lost events</b>`,
  `Scaling to 2 replicas: why <b>TCP crashes</b> and <b>Redis runs every handler twice</b>`,
  `<b>Hybrid apps</b>, ${c('ValidationPipe')}, and the ${c('inheritAppConfig')} trap`,
  `<b>Exercise:</b> translate RPC error codes &amp; timeouts to clean HTTP status codes`,
])}
${two(
  box('Measured, not guessed', 'Every trap was run live on two <b>Nest 12</b> processes over <b>TCP</b> and <b>Redis</b> (Node 22).', 'lam'),
  box('Core mental model', 'Decorators look like local methods, but a real network sits in the middle — design for the wire.', 'xanh'),
)}`,
  },

  /* 3. Everyday analogy */
  {
    t: 'Everyday analogy: phone call vs notice board',
    body: `
${phoneVsBoard()}
<p style="font-size:23px;margin:0">Decorators make ${c('@nestjs/microservices')} look like a local method call. Under the hood, <b>send</b> holds an open line and <b>emit</b> pins a note with zero receipt.</p>
${two(
  box('send() → @MessagePattern', 'Request–response: return value travels back — only if you subscribe and set a wait limit.', 'lam'),
  box('emit() → @EventPattern', 'Fire-and-forget: returns immediately — never tells you whether anyone read it.', ''),
)}`,
  },

  /* 4. Transports hub */
  {
    t: 'One decorator model, seven transports',
    body: `
${hub(['@Message', '&amp; @Event'], [
  { t: 'TCP', s: 'direct socket (default)', mau: '#336791' },
  { t: 'Redis', s: 'pub/sub channels', mau: '#c0392b' },
  { t: 'NATS', s: 'fast + queue groups', mau: '#2f7d4f' },
  { t: 'RabbitMQ', s: 'competing queues', mau: '#2f7d4f' },
  { t: 'Kafka', s: 'durable log + groups', mau: '#2f7d4f' },
  { t: 'gRPC', s: 'binary protobuf RPC', mau: '#b85a2b' },
  { t: 'MQTT', s: 'lightweight IoT broker', mau: '#336791' },
], { w: 1110, h: 400, bw: 245, bh: 70, fs: 20 })}
${box('Same decorators, different wire semantics', `Your ${c('@MessagePattern')} and ${c('@EventPattern')} code stays the same — but <b>durability</b> and <b>multi-replica delivery</b> depend completely on the transport.`, 'lam')}`,
  },

  /* 5. Lab setup: 2 processes */
  {
    t: 'The setup: a room service and an HTTP API',
    body: `
${twoProcessArch()}
${two(
  ts(`// Room service: no HTTP port
@Module({ controllers: [PhongHandlers] })
class SvcModule {}
const app = await NestFactory
  .createMicroservice<MicroserviceOptions>(
    SvcModule, { ...T, ...log },
  );
await app.listen();`, { sm: true, hl: [5] }),
  ts(`// HTTP API: calls room service via 'PHONG'
@Module({
  imports: [ClientsModule.register([
    { name: 'PHONG', ...T },
  ])],
  controllers: [ApiController],
})
class ApiModule {}
const app = await NestFactory.create(ApiModule);
await app.listen(41981, '127.0.0.1');`, { sm: true, hl: [3, 4] }),
)}
${box('One config switches transports', `Only ${c('T')} changes: ${c('Transport.TCP')} (port 41982) or ${c('Transport.REDIS')} (port 41901). Handlers and client stay untouched.`, 'xanh')}`,
  },

  /* 6. @MessagePattern vs @EventPattern */
  {
    t: 'Handlers: @MessagePattern vs @EventPattern',
    body: `
${ts(`@Controller()
export class PhongHandlers {
  private readonly log = new Logger(\`Phong#\${process.pid % 1000}\`);

  @MessagePattern('phong.lay')               // request-response
  lay(@Payload() id: string) {
    ++dem; this.log.log(\`phong.lay \${id} (lần xử lý thứ \${dem} ở bản này)\`);
    return { id, ten: \`Phòng \${id}\`, sucChua: 30 };
  }
  @EventPattern('lich.da-duyet')             // event: no reply
  async daDuyet(@Payload() d: { id: number }) {
    this.log.log(\`lich.da-duyet \${d.id} ⇒ gửi email\`);
  }
}`, { sm: true, hl: [5, 10] })}
${bang(['', '@MessagePattern', '@EventPattern'], [
  ['Client call', c('client.send(pattern, payload)'), c('client.emit(pattern, payload)')],
  ['Return value', 'Sent back across the transport to the caller', 'Ignored — no reply channel'],
  ['Typical use', 'Lookups &amp; commands that need an answer', 'Notifications, emails, audit events'],
], { crit: true, co: 19 })}`,
  },

  /* 7. Pitfall #1: Cold Observable */
  {
    t: 'Trap 1: send() is a cold Observable',
    body: `
${runTs(`@Get('phong/:id')
lay(@Param('id') id: string) { return firstValueFrom(this.phong.send('phong.lay', id)); }
@Get('phong-quen/:id')
quen(@Param('id') id: string) { this.phong.send('phong.lay', id); return { daGoi: true }; }
@Post('duyet/:id')
duyet(@Param('id') id: string) {
  this.phong.emit('lich.da-duyet', { id: Number(id) }); return { daPhat: true };
}`, `$ curl -s localhost:41981/phong/L1
{"id":"L1","ten":"Phòng L1","sucChua":30}  (HTTP 200, 0.017510s)
$ curl -s localhost:41981/phong-quen/L2
{"daGoi":true}  (HTTP 200, 0.001749s)
$ curl -s -X POST localhost:41981/duyet/7
{"daPhat":true}  (HTTP 201, 0.002175s)
—— log svc1.log
[Nest] LOG [Phong#199] phong.lay L1 (lần xử lý thứ 1 ở bản này)
[Nest] LOG [Phong#199] lich.da-duyet 7 ⇒ gửi email`, { hl: [4], hlOut: [4, 8, 9] })}
${box('Silent no-op vs hot emit', `${c('/phong-quen/L2')} returned 200, yet ${c('svc1.log')} has <b>no L2</b>: ${c('send()')} is a <b>cold Observable</b> — nothing goes on the wire until subscribed (${c('firstValueFrom')}). ${c('emit()')} is hot and fires immediately.`, 'do2')}`,
  },

  /* 8. Pitfall #2: No timeout */
  {
    t: 'Trap 2: no timeout unless you add one',
    body: `
${timeoutTimeline()}
${runTs(`@Get('cham-co-han')
async chamCoHan() {
  try { return await firstValueFrom(this.phong.send('phong.cham', {}).pipe(timeout(1000))); }
  catch (e) {
    if ((e as Error).name === 'TimeoutError')
      throw new GatewayTimeoutException('Dịch vụ phòng không trả lời trong 1 s');
    throw e; }
}`, `$ curl -s localhost:41981/cham
xong sau 5 s  (HTTP 200, 5.022718s)
$ curl -s localhost:41981/cham-co-han
{"message":"Dịch vụ phòng không trả lời trong 1 s","error":"Gateway Timeout","statusCode":504}
  (HTTP 504, 1.003980s)`, { hl: [3, 5, 6], hlOut: [2, 4, 5] })}`,
  },

  /* 9. Pitfall #3: Which errors survive */
  {
    t: 'Trap 3: which errors survive the trip?',
    body: `
${vsd(
  ts(`// HTTP exception inside a microservice
throw new NotFoundException(
  'Không có phòng L9',
);`, { sm: true }) + `<p style="font-size:19px;margin:8px 0 0">Transport ignores HTTP exceptions ⇒ caller receives generic <b>Internal server error</b>.</p>`,
  ts(`// RpcException serializes over the wire
throw new RpcException({
  code: 'PHONG_KHONG_CO',
  message: 'Không có phòng L9',
});`, { sm: true }) + `<p style="font-size:19px;margin:8px 0 0">Structured payload arrives intact ⇒ HTTP gateway maps ${c('code')} to <b>404</b>.</p>`,
  '✗ Wrong — HTTP exception',
  '✓ Right — RpcException',
)}
${term(`$ curl -s localhost:41981/loi/rpc
{"clientNhan":{"code":"PHONG_KHONG_CO","message":"Không có phòng L9"}}  (HTTP 200, 0.016926s)
$ curl -s localhost:41981/loi/http
{"clientNhan":{"status":"error","message":"Internal server error"}}  (HTTP 200, 0.003056s)`, { sm: true, hl: [2, 4] })}
${box('Boundary rule', `Services throw ${c('RpcException')} with domain error codes; the HTTP edge translates those codes into HTTP status codes (see Exercise).`, 'lam')}`,
  },

  /* 10. Pitfall #4: Service down */
  {
    t: 'Trap 4: when the downstream service is down',
    body: `
${downLifecycle()}
${term(`$ kill <dịch vụ phòng>
$ curl -s localhost:41981/phong/L1
{"statusCode":500,"message":"Internal server error"}  (HTTP 500, 0.003089s)
$ curl -s -X POST localhost:41981/duyet/8
{"daPhat":true}  (HTTP 201, 0.002089s)
# restart room service → GET /phong/L1 works (0.005967s), but booking 8 is never logged
—— log api.log
[Nest] ERROR [ExceptionsHandler] Error: connect ECONNREFUSED 127.0.0.1:41982`, { sm: true, hl: [3, 5, 8] })}
${box('Neither TCP nor Redis pub/sub stores events', `${c('send()')} fails fast with ${c('ECONNREFUSED')} and auto-reconnects after restart. ${c('emit()')} returned 201 while silently dropping booking 8. For work that cannot be lost, use a durable queue: <b>BullMQ (9.1)</b>, <b>RabbitMQ</b>, or <b>Kafka</b>.`, 'do2')}`,
  },

  /* 11. Pitfall #5a: Two replicas on TCP */
  {
    t: 'Trap 5a: two replicas on TCP → EADDRINUSE',
    body: `
${term(`$ # SVC=2, TCP
$ curl -s localhost:41981/phong/L1
{"id":"L1","ten":"Phòng L1","sucChua":30}  (HTTP 200, 0.022257s)
—— log svc1.log
[Nest] ERROR [Server] Error: listen EADDRINUSE: address already in use 127.0.0.1:41982
    … { code: 'EADDRINUSE', errno: -98, syscall: 'listen', port: 41982 }
… (process exits)
—— log svc2.log
[Nest] LOG [Phong#829] phong.lay L1 (lần xử lý thứ 1 ở bản này)
[Nest] LOG [Phong#829] phong.lay L2 (lần xử lý thứ 2 ở bản này)
[Nest] LOG [Phong#829] lich.da-duyet 7 ⇒ gửi email`, { sm: true, hl: [5, 6] })}
${two(
  box('Why replica #1 crashed', `Two processes cannot listen on the same ${c('127.0.0.1:41982')} socket. Replica #1 exited immediately; replica #2 (${c('Phong#829')}) took all traffic alone.`, 'do2'),
  box('How to scale a TCP service', `Place a <b>TCP load balancer</b> (or Kubernetes Service) in front of replicas on separate hosts/ports, and point ${c('ClientsModule')} at the load balancer.`, 'xanh'),
)}`,
  },

  /* 12. Pitfall #5b: Two replicas on Redis */
  {
    t: 'Trap 5b: two replicas on Redis → runs twice!',
    body: `
${term(`$ # SVC=2, TRANSPORT=redis
—— log svc1.log
[Nest] LOG [Server] Connected to Redis. Subscribing to channels...
[Nest] LOG [Phong#868] phong.lay L1 (lần xử lý thứ 1 ở bản này)
[Nest] LOG [Phong#868] phong.lay L2 (lần xử lý thứ 2 ở bản này)
[Nest] LOG [Phong#868] lich.da-duyet 7 ⇒ gửi email
—— log svc2.log
[Nest] LOG [Server] Connected to Redis. Subscribing to channels...
[Nest] LOG [Phong#869] phong.lay L1 (lần xử lý thứ 1 ở bản này)
[Nest] LOG [Phong#869] phong.lay L2 (lần xử lý thứ 2 ở bản này)
[Nest] LOG [Phong#869] lich.da-duyet 7 ⇒ gửi email`, { sm: true, hl: [4, 6, 9, 11] })}
${two(
  box('Double execution on BOTH patterns', `${c('Phong#868')} and ${c('Phong#869')} both handled ${c('L1')}, ${c('L2')}, and ${c('lich.da-duyet 7')}! For ${c('send()')}, the client kept the first reply and ignored the second. For ${c('emit()')}, <b>two emails went out</b>.`, 'do2'),
  box('Redis transport = Pub/Sub, not a queue', `Every subscribed replica gets a copy of every message. Use a transport with <b>queue / consumer-group semantics</b> when only 1 of N replicas should handle each message.`, 'lam'),
)}`,
  },

  /* 13. Comparing scaling topologies */
  {
    t: 'TCP vs Redis vs work-queue transports',
    body: `
${replicaTopologies()}
${bang(['Transport', 'With 2 replicas', 'Survives downtime?', 'Best fit'], [
  ['TCP', 'Port conflict — needs a load balancer', 'No', 'Simple point-to-point internal RPC'],
  ['Redis pub/sub', '<span class="do">Every replica handles every message (N×)</span>', 'No', 'Broadcasts (e.g. cache invalidation)'],
  ['NATS queue · RabbitMQ · Kafka', '<span class="xanh">Exactly 1 of N replicas handles it</span>', 'RabbitMQ / Kafka: Yes', 'Competing workers + idempotent handlers (9.1)'],
], { crit: true, co: 18 })}`,
  },

  /* 14. Pitfall #6a: Validation & RpcException factory */
  {
    t: 'Trap 6a: validation &amp; RPC exceptionFactory',
    body: `
${runTs(`class GiuChoDto { @IsInt() @Min(1) soCho: number; }

@MessagePattern('phong.giu-cho')              // no pipe → soCho arrives as "string"
giuCho(@Payload() dto: GiuChoDto) { return { daGiu: dto.soCho, kieu: typeof dto.soCho }; }

@UsePipes(new ValidationPipe({ exceptionFactory: (e) => new RpcException({
  code: 'DU_LIEU_SAI', loi: e.flatMap((x) => Object.values(x.constraints ?? {})) }) }))
@MessagePattern('phong.giu-cho-rpc')          // RPC-aware factory → clean error
giuChoRpc(@Payload() dto: GiuChoDto) { return { daGiu: dto.soCho }; }`, `$ curl -s -X POST localhost:41981/giu-cho/phong.giu-cho        # body {"soCho":"3"}
{"daGiu":"3","kieu":"string"}  (HTTP 201, 0.027059s)
$ curl -s -X POST localhost:41981/giu-cho/phong.giu-cho-pipe   # default ValidationPipe
{"clientNhan":{"status":"error","message":"Internal server error"}}  (HTTP 201, 0.008507s)
$ curl -s -X POST localhost:41981/giu-cho/phong.giu-cho-rpc    # RPC-aware factory
{"clientNhan":{"code":"DU_LIEU_SAI","loi":["soCho must not be less than 1",…]}}`, { hl: [6, 7], hlOut: [2, 4, 6] })}
${box('Payloads arrive as plain JSON', `Without a pipe, ${c('soCho: "3"')} slips through as a string. A default ${c('ValidationPipe')} throws HTTP ${c('BadRequestException')} ⇒ <b>Internal server error</b>. Supply an ${c('exceptionFactory')} that throws ${c('RpcException')}.`, 'xanh')}`,
  },

  /* 15. Pitfall #6b: Hybrid app & inheritAppConfig */
  {
    t: 'Trap 6b: hybrid apps &amp; inheritAppConfig',
    body: `
${hybridDiagram()}
${two(
  ts(`const app = await NestFactory.create(LaiModule, log);
app.useGlobalPipes(new ValidationPipe({ transform: true }));
app.connectMicroservice<MicroserviceOptions>(T, {
  inheritAppConfig: process.env.KE_THUA === '1',
});
await app.startAllMicroservices();
await app.listen(41981, '127.0.0.1');`, { sm: true, hl: [2, 4] }),
  term(`# inheritAppConfig: false (default)
giu-cho     → {"daGiu":"3","kieu":"string"}
giu-cho-rpc → {"code":"DU_LIEU_SAI",…}

# inheritAppConfig: true (runs first!)
giu-cho     → "Internal server error"
giu-cho-rpc → "Internal server error"`, { sm: true, hl: [2, 6, 7] }),
  'r64',
)}
${box('Hybrid app checklist', `Call ${c('connectMicroservice(T, { inheritAppConfig: true })')} before ${c('startAllMicroservices()')} — and make sure the global ${c('ValidationPipe')} also has an RPC-aware ${c('exceptionFactory')}.`, 'xanh')}`,
  },

  /* 16. Summary of all 6 traps */
  {
    t: 'Six ways RPC is not a local function call',
    body: `
${icards([
  [icoSnow, '1 · Cold send()', `Returns a cold Observable. Forget ${c('firstValueFrom()')} and nothing is sent — a silent no-op.`],
  [icoClock, '2 · No default timeout', `Slow or hung handlers block HTTP indefinitely unless you pipe ${c('timeout(ms)')} → 504.`],
  [icoShield, '3 · HTTP errors vanish', `${c('NotFoundException')} turns into <i>Internal server error</i>. Throw ${c('RpcException')} with codes.`],
  [icoDrop, '4 · Events drop on downtime', `${c('emit()')} returns 201 even when the receiver is dead. Use BullMQ / RabbitMQ / Kafka for durability.`],
  [icoCopy, '5 · Redis runs N×', `Two Redis replicas both run <b>every</b> message (two emails!). Pick queue semantics for 1-of-N work.`],
  [icoMerge, '6 · Hybrid config gap', `Global pipes skip message handlers unless ${c('inheritAppConfig: true')} — and still need RPC factories.`],
], 3, { fs: 18 })}
${box('Mental model', 'The decorators look like local TypeScript methods, but a real network sits in the middle. Design for the wire, not the syntax.', 'lam')}`,
  },

  /* 17. On the job */
  {
    t: 'On the job: three questions before picking a transport',
    body: `
<p style="margin:0;font-size:22px">Clients often ask for <b>“microservice architecture”</b> in the proposal. Before picking a transport, ask:</p>
${steps([
  'Which messages are <b>allowed to be lost</b> during a deploy or crash?',
  'Which messages are <b>allowed to be processed twice</b>?',
  'How many <b>replicas</b> will each service run in production?',
])}
${bang(['Honest answers', 'Wrong choice', 'Right choice'], [
  ['No loss · No duplicates · &gt; 1 replica', '<span class="do">Redis pub/sub</span> (easy setup, wrong semantics)', '<span class="xanh">RabbitMQ · Kafka · BullMQ (9.1)</span> + idempotent handlers'],
  ['Internal RPC · &gt; 1 replica', '<span class="do">Direct TCP to one host:port</span>', '<span class="xanh">TCP behind LB · gRPC · NATS queue group</span>'],
  ['Broadcast cache invalidation', 'Point-to-point TCP', '<span class="xanh">Redis pub/sub</span> (fan-out is the feature)'],
], { crit: true, co: 18 })}
${box('Before you split anything (Lesson 10.4)', 'The even bigger question: <b>do you need the network hop at all?</b> Lesson 10.4 weighs modular monoliths against microservices.', 'lam')}`,
  },

  /* 18. Exercise */
  {
    t: 'Exercise (15 min): map RPC errors to HTTP codes',
    body: `
<p style="margin:0;font-size:23px">Write an RxJS operator ${c('rpcSangHttp(ms = 1000)')} for the API gateway and apply it to ${c('phong.loi')} and ${c('phong.cham')}:</p>
${bang(['Upstream failure', 'HTTP status', 'Expected behaviour'], [
  [`${c('TimeoutError')} (after ${c('ms')})`, '<b>504</b> Gateway Timeout', 'Stop waiting; report room service timeout'],
  [`${c('RpcException')} code ${c('PHONG_KHONG_CO')}`, '<b>404</b> Not Found', 'Forward the domain message'],
  [`${c('RpcException')} code ${c('DU_LIEU_SAI')}`, '<b>400</b> Bad Request', 'Forward the validation error'],
  ['Any other error', '<b>502</b> Bad Gateway', 'Generic message — <b>do not leak</b> upstream details'],
], { crit: true, co: 20 })}
${two(
  box('Hint — RxJS pipeline', `Pipe ${c('timeout(ms)')} into ${c('catchError((e) => throwError(() => ...))')} using a lookup map from ${c('e?.code')} to Nest HTTP exceptions.`, 'lam'),
  box('Why 502 for unknown errors?', 'The problem is <b>upstream</b>, not in the caller’s request — and raw internal messages stay in the upstream log.', ''),
)}`,
  },

  /* 19. Solution */
  {
    t: 'Solution: rpcSangHttp() operator',
    body: `
${runTs(`const BANG: Record<string, (m: string) => HttpException> = {
  PHONG_KHONG_CO: (m) => new NotFoundException(m),
  DU_LIEU_SAI: (m) => new BadRequestException(m),
};
export const rpcSangHttp = <T>(ms = 1000) => (nguon: Observable<T>) => nguon.pipe(
  timeout(ms), catchError((e) => {
    if (e?.name === 'TimeoutError') return throwError(() => new GatewayTimeoutException('Dịch vụ phòng…'));
    const tao = BANG[e?.code];
    return throwError(() => tao ? tao(e.message ?? e.code) : new BadGatewayException('Dịch vụ phòng lỗi'));
  }));`, `$ curl -s localhost:41981/loi-map/rpc
{"message":"Không có phòng L9","error":"Not Found","statusCode":404}  (HTTP 404, 0.024438s)
$ curl -s localhost:41981/loi-map/http
{"message":"Dịch vụ phòng lỗi","error":"Bad Gateway","statusCode":502}  (HTTP 502, 0.004184s)
$ curl -s localhost:41981/cham-map
{"message":"Dịch vụ phòng không trả lời","error":"Gateway Timeout","statusCode":504}  (HTTP 504, 1.002948s)`, { hl: [6, 7, 9], hlOut: [2, 4, 6] })}
${box('Clean edge boundary', 'Known codes → 404/400, slow calls → 504, unknown faults → <b>502</b> without leaking internals.', 'xanh')}`,
  },

  /* 20. Check yourself */
  {
    t: 'Check yourself',
    giua: true,
    body: `
<ol>
<li>How do ${c('send()')} and ${c('emit()')} differ on a Nest ${c('ClientProxy')} — and what happens if you forget to subscribe to ${c('send()')}?</li>
<li>You run <b>two replicas</b> of a Redis-transport microservice. What changes for ${c('@MessagePattern')} and ${c('@EventPattern')}?</li>
<li>Why does a ${c('NotFoundException')} arrive as <i>“Internal server error”</i> — and what is the global-pipe catch in a <b>hybrid app</b>?</li>
</ol>
${box('Answers', `<b>1)</b> ${c('send()')} is request–response, <b>cold Observable</b> (no subscribe = silent no-op); ${c('emit()')} is hot, no reply/guarantee.<br><b>2)</b> Redis is pub/sub, so <b>both replicas handle every message</b> (2 emails!). Use NATS queue, RabbitMQ, or Kafka.<br><b>3)</b> HTTP exceptions do not serialize — throw ${c('RpcException')}. Hybrid apps need ${c('inheritAppConfig: true')} + RPC factory.`, 'xanh')}`,
  },

  /* 21. Summary */
  {
    t: 'Summary',
    giua: true,
    body: `
<ul>
<li>${c('send()')} needs a subscriber (${c('firstValueFrom')}) and a <b>timeout</b>; ${c('emit()')} has no reply or guarantee</li>
<li>Throw ${c('RpcException')} with codes; map codes to HTTP status at the API edge</li>
<li>Stopped services <b>drop events</b> on TCP/Redis — use <b>BullMQ (9.1)</b>, RabbitMQ, or Kafka for durability</li>
<li><b>Redis + 2 replicas</b> = every message runs twice; use queue groups for 1-of-N delivery</li>
<li><b>Hybrid apps</b>: pass ${c('inheritAppConfig: true')} and an RPC-aware ${c('exceptionFactory')} on global pipes</li>
</ul>
<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-size:20px">
${kw('@MessagePattern', 'request–response')}
${kw('@EventPattern', 'fire-and-forget')}
${kw('Cold Observable', 'runs on subscribe')}
${kw('RpcException', 'wire-safe error')}
${kw('Hybrid app', 'HTTP + transport')}
</div>
${two(
  box('Go deeper', '<b>9.1 BullMQ</b> (durable jobs &amp; idempotency) · <b>Dist 1.2</b> (unreliable networks) · <b>Kafka 2.3</b> (acks &amp; consumer groups).', ''),
  box('Next — Lesson 10.4', '<b>Modular monolith vs microservices</b> — before paying the network tax, ask if you need the hop at all.', 'lam'),
)}`,
  },
]);
