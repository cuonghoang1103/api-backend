/**
 * sb-12-5 — Spring Boot · Chapter 12 · Lesson 12.5 "Chapter 12 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Mọi output grader (starter 3/10, reference 10/10, trap 9/10) lấy nguyên từ lab12/cham.sh chạy thật.
 */
import { lamDeck, sql, term, bang, two, cot, box, steps, icards, iconSvg, hub, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-12-5',
  code: 'SB 12.5',
  title: 'Chapter 12 lab + interview questions',
  sub: '10 grader checks · browser verification · Optus 2022 · 5 interview questions',
};

/* SVG 1: Backend green tests vs frontend morning messages. */
const handoffSvg = () => `<svg viewBox="0 0 1110 270" width="1110" height="270" font-family="Arial">
  <rect x="10" y="14" width="295" height="242" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <circle cx="157" cy="60" r="24" fill="#2f7d4f"/>
  <path d="M146,60 L154,69 L170,51" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
  <text x="157" y="114" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40">Backend (Ch 18)</text>
  <text x="157" y="148" text-anchor="middle" font-size="17" fill="#333">mvn compile &amp; test → OK</text>
  <text x="157" y="178" text-anchor="middle" font-size="17" fill="#333">Spring Boot API runs</text>
  <text x="157" y="208" text-anchor="middle" font-size="17" fill="#333">Swagger UI loads</text>
  <text x="157" y="238" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">“Looks ready to ship!”</text>

  <line x1="312" y1="135" x2="404" y2="135" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="6 5"/>
  <circle cx="358" cy="135" r="21" fill="#c0392b"/>
  <path d="M350,127 L366,143 M366,127 L350,143" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  <text x="358" y="98" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">handoff</text>
  <text x="358" y="178" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">breaks</text>

  <rect x="410" y="10" width="690" height="250" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="755" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d">Morning messages — 6 symptoms to fix</text>

  <rect x="428" y="58" width="320" height="54" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="588" y="91" text-anchor="middle" font-size="16" font-weight="700" fill="#333">1. Every route says “200 OK”</text>

  <rect x="762" y="58" width="320" height="54" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="922" y="91" text-anchor="middle" font-size="16" font-weight="700" fill="#333">2. Client fn named cuaToi_1</text>

  <rect x="428" y="124" width="320" height="54" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="588" y="157" text-anchor="middle" font-size="16" font-weight="700" fill="#333">3. Every field is optional (?.)</text>

  <rect x="762" y="124" width="320" height="54" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="922" y="157" text-anchor="middle" font-size="16" font-weight="700" fill="#333">4. “Already booked” never shows</text>

  <rect x="428" y="190" width="320" height="54" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="588" y="223" text-anchor="middle" font-size="16" font-weight="700" fill="#333">5. Expired JWT crashes handler</text>

  <rect x="762" y="190" width="320" height="54" rx="10" fill="#fff" stroke="#e3a59c" stroke-width="2"/>
  <text x="922" y="223" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">6. API docs open on prod server</text>
</svg>`;

/* SVG 2: How lab12/cham.sh grades the API in an isolated namespace. */
const graderSvg = () => `<svg viewBox="0 0 1110 275" width="1110" height="275" font-family="Arial">
  <defs><marker id="mg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="6" width="1098" height="263" rx="14" fill="#fafafa" stroke="#bfbfbf" stroke-width="2" stroke-dasharray="8 6"/>
  <text x="26" y="34" font-size="16" font-weight="700" fill="#666">Isolated network namespace · clean PostgreSQL · fresh passwords per run</text>

  <rect x="22" y="104" width="154" height="90" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="99" y="142" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Copy repo</text>
  <text x="99" y="170" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">mvn compile</text>

  <path d="M176,134 L218,96" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg)"/>
  <path d="M176,164 L218,200" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg)"/>

  <rect x="224" y="54" width="224" height="80" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="336" y="88" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Run 1 · no profile</text>
  <text x="336" y="116" text-anchor="middle" font-size="16" fill="#555">clean PostgreSQL</text>
  <line x1="448" y1="94" x2="494" y2="94" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg)"/>
  <rect x="500" y="54" width="400" height="80" rx="12" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="700" y="88" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">curl /v3/api-docs &gt; oa.json</text>
  <text x="700" y="116" text-anchor="middle" font-size="16" fill="#555">+ real HTTP &amp; OPTIONS preflight (#1–9)</text>

  <rect x="224" y="164" width="224" height="80" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="336" y="198" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Run 2 · prod profile</text>
  <text x="336" y="226" text-anchor="middle" font-size="16" fill="#555">empty DB startup</text>
  <line x1="448" y1="204" x2="494" y2="204" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg)"/>
  <rect x="500" y="164" width="400" height="80" rx="12" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="700" y="198" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">GET /v3/api-docs &amp; /swagger-ui</text>
  <text x="700" y="226" text-anchor="middle" font-size="16" fill="#555">must both return 404 (Item #10)</text>

  <path d="M900,96 L944,134" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg)"/>
  <path d="M900,202 L944,164" stroke="#b85a2b" stroke-width="3" marker-end="url(#mg)"/>

  <rect x="950" y="96" width="136" height="106" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="1018" y="130" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Score</text>
  <text x="1018" y="164" text-anchor="middle" font-size="26" font-weight="800" fill="#2f7d4f">0 .. 10</text>
  <text x="1018" y="189" text-anchor="middle" font-size="16" fill="#555">~35 sec</text>
</svg>`;

/* SVG 3: The 9 files changed in the reference solution. */
const nineFilesSvg = () => `<svg viewBox="0 0 1110 355" width="1110" height="355" font-family="Arial">
  <!-- Card 1 -->
  <rect x="6" y="4" width="540" height="164" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="6" y="4" width="540" height="42" rx="12" fill="#336791"/>
  <text x="24" y="32" font-size="19" font-weight="800" fill="#fff">1 · Shared contract (2 files)</text>
  <text x="528" y="31" text-anchor="end" font-size="16" font-weight="700" fill="#dbe7f3">#2, #9</text>
  <text x="24" y="74" font-size="16" font-weight="700" fill="#245077">• shared/Problem.java</text>
  <text x="40" y="98" font-size="16" fill="#404040">RFC 9457 error schema with string code field</text>
  <text x="24" y="128" font-size="16" font-weight="700" fill="#245077">• shared/ApiDocs.java</text>
  <text x="40" y="152" font-size="16" fill="#404040">OpenAPI customizer adding 400 / 401 / 500 globally</text>

  <!-- Card 2 -->
  <rect x="564" y="4" width="540" height="164" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="564" y="4" width="540" height="42" rx="12" fill="#2f7d4f"/>
  <text x="582" y="32" font-size="19" font-weight="800" fill="#fff">2 · Booking contract (2 files)</text>
  <text x="1086" y="31" text-anchor="end" font-size="16" font-weight="700" fill="#d9f2e3">#2, #3, #4</text>
  <text x="582" y="74" font-size="16" font-weight="700" fill="#1f6b40">• BookingController.java</text>
  <text x="598" y="98" font-size="16" fill="#404040">@Operation + @ApiResponse (201/409/422 problem)</text>
  <text x="582" y="128" font-size="16" font-weight="700" fill="#1f6b40">• BookingView.java</text>
  <text x="598" y="152" font-size="16" fill="#404040">requiredProperties: id, labCode, startAt, endAt…</text>

  <!-- Card 3 -->
  <rect x="6" y="185" width="540" height="164" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <rect x="6" y="185" width="540" height="42" rx="12" fill="#e08a1e"/>
  <text x="24" y="213" font-size="19" font-weight="800" fill="#fff">3 · Other controllers (3 files)</text>
  <text x="528" y="212" text-anchor="end" font-size="16" font-weight="700" fill="#fff3e0">#3, #5</text>
  <text x="24" y="253" font-size="16" fill="#333"><tspan font-weight="700" fill="#b85a2b">• AuthController:</tspan> register, login</text>
  <text x="24" y="281" font-size="16" fill="#333"><tspan font-weight="700" fill="#b85a2b">• LabController:</tspan> listLabs, createLab, changeLabStatus</text>
  <text x="24" y="309" font-size="16" fill="#333"><tspan font-weight="700" fill="#b85a2b">• ThongBaoController:</tspan> listMyNotifications</text>
  <text x="24" y="337" font-size="16" font-weight="700" fill="#555">+ @SecurityRequirements() on every public endpoint</text>

  <!-- Card 4 -->
  <rect x="564" y="185" width="540" height="164" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="564" y="185" width="540" height="42" rx="12" fill="#c0392b"/>
  <text x="582" y="213" font-size="19" font-weight="800" fill="#fff">4 · Security &amp; prod (2 files)</text>
  <text x="1086" y="212" text-anchor="end" font-size="16" font-weight="700" fill="#fde2e0">#8, #9, #10</text>
  <text x="582" y="253" font-size="16" font-weight="700" fill="#a52a1d">• BaoMat.java</text>
  <text x="594" y="279" font-size="16" fill="#404040">setExposedHeaders("Location", "Idempotent-Replayed")</text>
  <text x="594" y="305" font-size="16" fill="#404040">loi401() in exceptionHandling &amp; oauth2ResourceServer</text>
  <text x="582" y="335" font-size="16" fill="#333"><tspan font-weight="700" fill="#a52a1d">• application-prod.properties:</tspan> springdoc=false (×2)</text>
</svg>`;

/* SVG 4: Optus 2022 incident pattern & 4-layer defense. */
const optusSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs><marker id="mo" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="10" y="8" width="290" height="106" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="155" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">Unlisted API endpoint</text>
  <text x="155" y="70" text-anchor="middle" font-size="16" fill="#555">internet-facing</text>
  <text x="155" y="96" text-anchor="middle" font-size="16" fill="#555">no authentication required</text>

  <line x1="304" y1="61" x2="368" y2="61" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mo)"/>
  <text x="336" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">scrape</text>

  <rect x="374" y="8" width="290" height="106" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="519" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Incrementing ID</text>
  <text x="519" y="72" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">id = 1, 2, 3 …</text>
  <text x="519" y="98" text-anchor="middle" font-size="16" fill="#555">records fetched in bulk</text>

  <line x1="668" y1="61" x2="732" y2="61" stroke="#c0392b" stroke-width="3.5" marker-end="url(#mo)"/>
  <text x="700" y="48" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">leaked</text>

  <rect x="738" y="8" width="362" height="106" rx="12" fill="#c0392b"/>
  <text x="919" y="42" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">~9.8M Optus customers</text>
  <text x="919" y="70" text-anchor="middle" font-size="16" fill="#fde2e0">names · DOB · phone numbers</text>
  <text x="919" y="96" text-anchor="middle" font-size="16" fill="#fde2e0">passport / driver’s licence (millions)</text>

  <text x="555" y="146" text-anchor="middle" font-size="17" font-weight="800" fill="#404040">Four layers of defense — visibility + review + lock</text>

  <rect x="10" y="162" width="256" height="102" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="138" y="194" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. OpenAPI contract</text>
  <text x="138" y="222" text-anchor="middle" font-size="16" fill="#555">makes every endpoint</text>
  <text x="138" y="246" text-anchor="middle" font-size="16" fill="#555">visible to the team</text>

  <rect x="288" y="162" width="256" height="102" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="416" y="194" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">2. CI oasdiff gate</text>
  <text x="416" y="222" text-anchor="middle" font-size="16" fill="#555">every new route is a</text>
  <text x="416" y="246" text-anchor="middle" font-size="16" fill="#555">conscious PR decision</text>

  <rect x="566" y="162" width="256" height="102" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="694" y="194" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Docs off in prod</text>
  <text x="694" y="222" text-anchor="middle" font-size="16" fill="#555">keeps the API map off</text>
  <text x="694" y="246" text-anchor="middle" font-size="16" fill="#555">the public internet</text>

  <rect x="844" y="162" width="256" height="102" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="972" y="194" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">4. Auth everywhere</text>
  <text x="972" y="222" text-anchor="middle" font-size="16" fill="#555">Ch 9–10 — the actual</text>
  <text x="972" y="246" text-anchor="middle" font-size="16" fill="#555">lock on every endpoint</text>
</svg>`;

/* SVG 5: Interview Q3 latency comparison & Q4 JWT storage comparison. */
const q3q4Svg = () => `<svg viewBox="0 0 1110 225" width="1110" height="225" font-family="Arial">
  <!-- Left: Q3 1+N vs shaped -->
  <rect x="8" y="6" width="538" height="213" rx="12" fill="#f8fafc" stroke="#336791" stroke-width="2.5"/>
  <text x="277" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Q3 · Screen-shaped response (80 ms RTT)</text>
  <text x="26" y="84" font-size="17" font-weight="700" fill="#a52a1d">1 + N calls</text>
  <rect x="136" y="62" width="286" height="30" rx="6" fill="#c0392b"/>
  <text x="434" y="84" font-size="18" font-weight="800" fill="#c0392b">2,020 ms</text>
  <text x="26" y="130" font-size="17" font-weight="700" fill="#1f6b40">1 shaped</text>
  <rect x="136" y="108" width="22" height="30" rx="6" fill="#2f7d4f"/>
  <text x="170" y="130" font-size="18" font-weight="800" fill="#1f6b40">91 ms (22× faster)</text>
  <rect x="24" y="154" width="506" height="48" rx="8" fill="#eef4fa"/>
  <text x="277" y="184" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">1 envelope · 1 paging rule · safe numbers · uniform 401</text>

  <!-- Right: Q4 JWT storage -->
  <rect x="564" y="6" width="538" height="213" rx="12" fill="#fffaf5" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="833" y="36" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Q4 · Where to keep JWT in React?</text>
  <rect x="582" y="52" width="502" height="66" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="600" y="78" font-size="17" font-weight="800" fill="#a52a1d">✗ localStorage — readable by any script</text>
  <text x="600" y="104" font-size="16" fill="#555">Measured: one dangerouslySetInnerHTML → token gone</text>
  <rect x="582" y="130" width="502" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="600" y="158" font-size="17" font-weight="800" fill="#1f6b40">✓ Access JWT in memory + HttpOnly cookie</text>
  <text x="600" y="186" font-size="16" fill="#555">Prevent XSS first — storage choice is defense in depth</text>
</svg>`;

/* SVG 6: Interview Q5 lost-response retry with Idempotency-Key. */
const retrySvg = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="mb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
    <marker id="mo2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker>
    <marker id="mg2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Actors -->
  <rect x="16" y="6" width="268" height="46" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="150" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">React UI (button locked)</text>
  <rect x="616" y="6" width="236" height="46" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="734" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Spring Boot API</text>
  <rect x="914" y="6" width="180" height="46" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1004" y="35" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">PostgreSQL</text>

  <!-- Lifelines -->
  <line x1="150" y1="52" x2="150" y2="270" stroke="#bfbfbf" stroke-width="2.5" stroke-dasharray="6 5"/>
  <line x1="734" y1="52" x2="734" y2="270" stroke="#bfbfbf" stroke-width="2.5" stroke-dasharray="6 5"/>
  <line x1="1004" y1="52" x2="1004" y2="270" stroke="#bfbfbf" stroke-width="2.5" stroke-dasharray="6 5"/>

  <!-- Attempt 1 -->
  <line x1="154" y1="96" x2="726" y2="96" stroke="#336791" stroke-width="3.5" marker-end="url(#mb)"/>
  <text x="440" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">1) POST /bookings  [Idempotency-Key: K1]</text>
  <line x1="740" y1="96" x2="994" y2="96" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mg2)"/>
  <text x="867" y="84" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">INSERT (1 row)</text>

  <line x1="726" y1="138" x2="472" y2="138" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>
  <circle cx="456" cy="138" r="15" fill="#c0392b"/>
  <path d="M450,132 L462,144 M462,132 L450,144" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
  <text x="304" y="144" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">Response lost on network!</text>

  <!-- Attempt 2 -->
  <line x1="154" y1="196" x2="726" y2="196" stroke="#e08a1e" stroke-width="3.5" marker-end="url(#mo2)"/>
  <text x="440" y="184" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">2) Retry POST  [same Idempotency-Key: K1]</text>
  <rect x="920" y="176" width="168" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1004" y="202" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Still 1 row!</text>

  <line x1="726" y1="242" x2="158" y2="242" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#mg2)"/>
  <text x="442" y="266" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">200 OK · Idempotent-Replayed: true → “already booked”</text>
</svg>`;

/* Thin-stroke 24x24 SVG icons for icards. */
const icDoc = (m = '#336791') => iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', m);
const icShield = (m = '#e08a1e') => iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>', m);
const icCheck = (m = '#336791') => iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 10l2 2 4-4"/><line x1="8" y1="16" x2="16" y2="16"/>', m);
const icWarn = (m = '#c0392b') => iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>', m);
const icGear = (m = '#e08a1e') => iconSvg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3h.1a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8v.1a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>', m);

export const slides = lamDeck({ chuong: 'Chapter 12 — An API frontends love', bai: '12.5' }, [
  {
    cover: true,
    t: 'Chapter 12 lab +<br>interview questions',
    sub: 'Make LabFlow pleasant and safe for a real frontend —<br>graded on 10 checks, tested in a browser, defended in interviews.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul>
  <li>Turn Chapter 18’s LabFlow starter (<b>3/10</b>) into a frontend-ready API (<b>10/10</b>)</li>
  <li>Read how ${c('lab12/cham.sh')} grades contract, CORS, uniform 401 and ${c('prod')}</li>
  <li>Verify the React frontend in a <b>real browser</b>: types, retry replay, expired JWT</li>
  <li>Catch the <b>origin-reflection</b> trap (<b>9/10</b>) and dissect the <b>Optus 2022</b> breach</li>
  <li>Answer the <b>5 chapter interview questions</b> with measured numbers</li>
</ul>
${box('Lab structure', `<b>Part A (10 pts):</b> automated API grader · <b>Part B (pass/fail):</b> browser demo + committed ${c('openapi.json')} + CI ${c('oasdiff')}.`, 'lam')}`,
  },

  {
    t: 'Everyday story first: five morning messages',
    body: `
${handoffSvg()}
<p style="font-size:23px;margin:0">Your team’s LabFlow API compiles and passes tests — yet the frontend teammate sends <b>five messages before lunch</b>.</p>
${two(
  box('Why backend tests missed it', 'Every bug only surfaces when a <b>browser</b>, a <b>TypeScript generator</b>, or a <b>security reviewer</b> hits the live API.', 'bad'),
  box('Your task in this lab', 'Fix all six symptoms and pass <b>10 automated checks</b> plus <b>3 real-browser checks</b>.', 'ok'),
)}`,
  },

  {
    t: 'Starting point & what the grader assumes',
    body: `
${bang(['Grader assumption', 'Contract your project must keep'], [
  ['Build &amp; entrypoint', `Builds with ${c('mvn compile')}; main class is ${c('vn.labflow.LabflowApplication')}`],
  ['Database config', `Configured through ${c('LABFLOW_DB_*')} environment variables (same as Ch 18)`],
  ['Frontend origin', `${c('http://localhost:5173')} (the default of ${c('labflow.cors.origins')})`],
  ['Profiles &amp; contract', `Contract at ${c('/v3/api-docs')} with no profile; ${c('prod')} profile boots on an <b>empty DB</b>`],
  ['Everything else', 'Free to modify — controllers, DTOs, security filter chain, springdoc &amp; prod config'],
], { co: 20, crit: true })}
${two(
  box('Already in starter (Ch 18 unchanged)', `Has springdoc with a <b>bearer</b> security scheme and CORS allowing ${c('http://localhost:5173')}. Everything else in Ch 12 is missing.`, 'ok'),
  box('Missing (your job)', 'Error schemas, clean operation IDs, required fields, public markers, exposed headers, 401 ProblemDetail, closed prod docs.', 'bad'),
)}
${box('Starter baseline', `Running ${c('bash cham.sh ~/lab12/starter')} on Ch 18 scores <b>3/10</b> (~35 s) — only #1, #6, #7 pass.`, 'lam')}`,
  },

  {
    t: 'How the grader tests your API (lab12/cham.sh)',
    body: `
${graderSvg()}
${two(
  box('Grader (automated reviewer)', 'Starts your app <b>twice</b> on clean PostgreSQL and sends real HTTP requests — including browser-style CORS preflights with an ' + c('Origin') + ' header.', 'lam'),
  box('Contract test (reads oa.json)', 'Checks the published ' + c('/v3/api-docs') + ' JSON instead of reading Java source — testing the exact contract clients consume.', ''),
)}`,
  },

  {
    t: 'Starter graded for real: 3/10',
    body: `
${term(`$ bash lam.sh starter && bash cham.sh ~/lab12/starter
Mục 1: ĐẠT   — /v3/api-docs: title "LabFlow API", security scheme bearer: 1
Mục 2: TRƯỢT — responses: 200; 409/422 dạng problem+json: 0/2; schema lỗi có code: không
Mục 3: TRƯỢT — 13 operationId; còn tên chưa đặt: danhSach tao dat … xem lich cuaToi_1
Mục 4: TRƯỢT — BookingView.required: []; thiếu: id labCode startAt endAt status version
Mục 5: TRƯỢT — GET /api/v1/labs security = null (cần [])
Mục 6: ĐẠT   — preflight http://localhost:5173: HTTP 200, allow-headers … idempotency-key
Mục 7: ĐẠT   — Origin https://ke-xau.example ⇒ HTTP 403, allow-origin không có
Mục 8: TRƯỢT — expose-headers: không có
Mục 9: TRƯỢT — không token ⇒ 401, content-type không có, code không có
Mục 10: TRƯỢT — prod: /v3/api-docs 200 · /swagger-ui/index.html 200 (cần 404 · 404)
Điểm: 3/10`, { sm: true, hl: [12], title: 'lab12/cham.sh · starter (~35s)' })}
${two(
  box('3 passed out of the box', '<b>#1</b> Title &amp; Bearer scheme · <b>#6</b> frontend preflight · <b>#7</b> unknown origin refused.', 'ok'),
  box('7 failures = frontend’s messages', '<b>#2–5</b> contract gaps · <b>#8</b> missing exposed headers · <b>#9</b> bare 401 · <b>#10</b> open prod docs.', 'bad'),
)}`,
  },

  {
    t: 'Part A roadmap: 10 graded checks',
    body: `
${hub(['LabFlow', '10 / 10'], [
  { t: '#1–2 · Title & Errors', s: 'Bearer + 201/409/422 problem+json', mau: '#336791' },
  { t: '#3 · Operation IDs', s: 'clean English names, zero _1', mau: '#336791' },
  { t: '#4–5 · Required & Public', s: 'BookingView fields · security: []', mau: '#2f7d4f' },
  { t: '#6–7 · CORS Origins', s: 'allow 5173 · block unknown', mau: '#e08a1e' },
  { t: '#8 · Exposed Headers', s: 'Location · Idempotent-Replayed', mau: '#b85a2b' },
  { t: '#9–10 · 401 & Prod', s: 'ProblemDetail 401 · prod 404/404', mau: '#c0392b' },
], { h: 430, bw: 330, bh: 82, fs: 20 })}
<p style="font-size:21px;margin:0;text-align:center">Every item maps directly to <b>Lessons 12.1–12.3</b>: Contract (5 pts) · CORS (3 pts) · Uniform 401 (1 pt) · Prod docs (1 pt).</p>`,
  },

  {
    t: 'Part A (1/2): OpenAPI contract checks (items 1–5)',
    body: `
${sql(`# Mục 2: POST /api/v1/bookings declares 201, 409, 422 + problem+json schema with code
r=$(q '.paths["/api/v1/bookings"].post.responses | keys | join(",")')
# Mục 3: no _1 suffix, no Vietnamese Java method names (cuaToi, dat, danhSach…)
ids=$(q '[.paths[][].operationId] | join(" ")')
# Mục 4 & 5: BookingView.required has core fields; GET /api/v1/labs security == []
rq=$(q '.components.schemas.BookingView.required // [] | join(",")')`, { lang: 'bash', sm: true })}
${bang(['Item', 'What cham.sh verifies in oa.json', 'Lesson'], [
  ['#1', `${c('.info.title')} non-empty and at least one ${c('bearer')} security scheme`, 'Starter ✓'],
  ['#2', `${c('POST /api/v1/bookings')} has <b>201, 409, 422</b>; 409/422 are ${c('application/problem+json')} with string ${c('code')}`, '12.1'],
  ['#3', `Intentional ${c('operationId')} on every endpoint — no ${c('_1')}, no Vietnamese Java method names`, '12.1'],
  ['#4', `${c('BookingView.required')} includes ${c('id, labCode, startAt, endAt, status, version')}`, '12.1'],
  ['#5', `${c('GET /api/v1/labs')} declares ${c('security: []')} (explicitly public on the contract)`, '12.1'],
], { co: 18, crit: true })}`,
  },

  {
    t: 'Part A (2/2): CORS, 401 & prod docs (items 6–10)',
    body: `
${sql(`# Mục 6: browser preflight with Idempotency-Key
curl -s -D - -o /dev/null -X OPTIONS -H "Origin: $FE" \\
  -H 'Access-Control-Request-Method: POST' \\
  -H 'Access-Control-Request-Headers: authorization,content-type,idempotency-key' $API/api/v1/bookings
# Mục 9 & 10: unauthenticated 401 = problem+json + code; prod docs = 404 · 404
b=$(curl -s -D "$W/h9" $API/api/v1/bookings/mine)`, { lang: 'bash', sm: true })}
${bang(['Item', 'What cham.sh verifies on live HTTP', 'Lesson'], [
  ['#6', `Preflight ${c('OPTIONS')} from ${c('http://localhost:5173')} → <b>200</b>, allows ${c('Idempotency-Key')}`, '12.3'],
  ['#7', `Unknown origin ${c('https://ke-xau.example')} → no ${c('Access-Control-Allow-Origin')} header`, '12.3'],
  ['#8', `${c('Access-Control-Expose-Headers')} includes ${c('Location')} and ${c('Idempotent-Replayed')}`, '12.3'],
  ['#9', `${c('GET /api/v1/bookings/mine')} without token → <b>401</b>, ${c('application/problem+json')}, ${c('code')}`, '12.2'],
  ['#10', `Profile ${c('prod')} → ${c('/v3/api-docs')} is <b>404</b> and ${c('/swagger-ui/index.html')} is <b>404</b>`, '12.1'],
], { co: 18, crit: true })}`,
  },

  {
    t: 'Part B (browser self-check) & grading rubric',
    body: two(
      cot(
        `<p style="margin:0;font-size:21px"><b>Part B — verify in a real browser (${c('localhost:5173')})</b></p>`,
        `<div style="font-size:19px">${steps([
          `<span style="font-size:19px">Export ${c('openapi.json')}, run ${c('npm run gen:api')} &amp; <code class="i" style="white-space:nowrap">npx tsc -b</code>: compiles with generated ${c('Problem')}, <b>zero</b> <code class="i" style="white-space:nowrap">as unknown as</code>.</span>`,
          `<span style="font-size:19px">Book a slot → simulate lost response (DevTools “Block request URL” or stop API) → retry → <b>“already booked”</b> with same ID.</span>`,
          `<span style="font-size:19px">Log in → wait for JWT expiry (${c('access-ttl=PT20S')} + 60s skew) → press “Reload” → login form with a reason.</span>`,
        ])}</div>`,
        box('Why a real browser?', `CORS enforcement and in-memory JWT storage only exist in browsers — ${c('curl')} cannot verify them.`, 'lam'),
      ),
      cot(
        bang(['Part', 'Items', 'Pts'], [
          ['Complete contract', '1–5', '5'],
          ['CORS (allow, block, expose)', '6–8', '3'],
          ['One error shape incl. 401', '9', '1'],
          ['Docs closed in prod', '10', '1'],
          ['Teammate review', '—', 'P/F'],
        ], { co: 19, cap: 'Rubric (10 pts + review)', crit: true }),
        box('Teammate review (pass/fail)', `Part B shown in a browser · ${c('openapi.json')} committed · CI step <code class="i" style="white-space:nowrap">oasdiff breaking --fail-on ERR</code> against ${c('main')}.`, 'ok'),
      ),
    ),
  },

  {
    t: 'Reference solution: the 9 files that reach 10/10',
    body: `
${nineFilesSvg()}
${box('Key Spring Security detail', `Register ${c('loi401()')} in <b>both</b> ${c('exceptionHandling')} (missing token) and ${c('oauth2ResourceServer')} (expired/invalid JWT) — otherwise expired tokens still skip ProblemDetail.`, 'lam')}`,
  },

  {
    t: 'Reference solution graded for real: 10/10',
    body: `
${term(`$ bash cham.sh ~/lab12/giai
Mục 1: ĐẠT   — /v3/api-docs: title "LabFlow API", security scheme bearer: 1
Mục 2: ĐẠT   — responses: 200,201,400,401,409,422,500; 409/422 problem+json: 2/2; code: string
Mục 3: ĐẠT   — 13 operationId; còn tên chưa đặt: không
Mục 4: ĐẠT   — BookingView.required: [endAt,id,labCode,purpose,startAt,status,version]; thiếu: không
Mục 5: ĐẠT   — GET /api/v1/labs security = [] (cần [])
Mục 6: ĐẠT   — preflight http://localhost:5173: HTTP 200, allow-headers … idempotency-key
Mục 7: ĐẠT   — Origin https://ke-xau.example ⇒ HTTP 403, allow-origin không có
Mục 8: ĐẠT   — expose-headers: location, idempotent-replayed
Mục 9: ĐẠT   — không token ⇒ 401, content-type application/problem+json;charset=UTF-8, code UNAUTHORIZED
Mục 10: ĐẠT   — prod: /v3/api-docs 404 · /swagger-ui/index.html 404 (cần 404 · 404)
Điểm: 10/10`, { sm: true, hl: [3, 9, 10, 11, 12], title: 'lab12/cham.sh · reference solution (9 files)' })}
${two(
  box('Contract complete', `13 clean ${c('operationId')} values, 7 required fields on ${c('BookingView')}, and ${c('400/401/500')} injected globally by ${c('ApiDocs')}.`, 'ok'),
  box('Runtime safe', `JS reads ${c('Location')} &amp; ${c('Idempotent-Replayed')}, unauthenticated calls return ${c('UNAUTHORIZED')}, ${c('prod')} returns <b>404 · 404</b>.`, 'lam'),
)}`,
  },

  {
    t: 'Common trap: CORS origin reflection (9/10)',
    body: `
${term(`$ bash cham.sh ~/lab12/bay   # allowedOriginPatterns("*") + allowCredentials(true)
… Mục 1–5: ĐẠT
Mục 6: ĐẠT   — preflight http://localhost:5173: HTTP 200, allow-origin http://localhost:5173, …
Mục 7: TRƯỢT — Origin https://ke-xau.example ⇒ HTTP 200, allow-origin https://ke-xau.example
… Mục 8–10: ĐẠT
Điểm: 9/10`, { sm: true, hl: [4, 6], title: 'lab12/cham.sh · trap variant' })}
${vsd(
  `<p style="font-size:19px;margin:0">${c('allowedOriginPatterns("*")')} + ${c('allowCredentials(true)')}</p>
   <p style="font-size:18px;margin:6px 0 0">Echoes <b>any</b> incoming ${c('Origin')} — ${c('https://ke-xau.example')} gets HTTP 200 + Allow-Origin.</p>
   <p style="font-size:18px;margin:6px 0 0">Item 6 still passes, so a browser-only check <b>never notices</b>.</p>`,
  `<p style="font-size:19px;margin:0">Exact allowlist via ${c('labflow.cors.origins')}</p>
   <p style="font-size:18px;margin:6px 0 0">Only ${c('http://localhost:5173')} is echoed; unknown origins get <b>HTTP 403</b> with no Allow-Origin.</p>
   <p style="font-size:18px;margin:6px 0 0">Negative test (Item 7) proves untrusted sites are blocked.</p>`,
  '✗ Wrong — origin reflection (9/10)',
  '✓ Right — exact allowlist (10/10)',
)}
${box('Never silence CORS by allowing everyone', 'If an untrusted site can make credentialed requests and read responses, “it works in my browser” is a security bug.', 'bad')}`,
  },

  {
    t: 'Hacker corner: Optus data breach (September 2022)',
    body: `
${optusSvg()}
<p style="font-size:21px;margin:0">In <b>September 2022</b>, Australian telecom <b>Optus</b> lost personal data of ~9.8 million customers. Government statements and press reports described an internet-facing API endpoint without authentication, scraped by incrementing an identifier.</p>
${box('The pattern this chapter fights', '<b>An endpoint nobody listed is an endpoint nobody reviewed.</b> Generated OpenAPI + CI diff make every route visible, closing prod docs hides the map — and <b>none of it replaces authentication</b> (Ch 9–10).', 'bad')}`,
  },

  {
    t: 'Interview Q1 & Q2: API contracts and CORS',
    body: `
${icards([
  [icDoc('#336791'), 'Q1 · “How do FE & BE agree on an API?”',
    `Generate OpenAPI from code with <b>springdoc</b> (errors + headers documented), commit it, and diff in CI with ${c('oasdiff')}. Generate TypeScript types so changes become compile errors.<br><br><b>Measured:</b> 1 rename ⇒ <b>400</b> for old clients, ${c('tsc')} error for new ones, <b>CI exit 1</b>.`],
  [icShield('#e08a1e'), 'Q2 · “Explain CORS and a preflight.”',
    `Browser-side relaxation of the <b>same-origin policy</b>. Non-simple requests send ${c('OPTIONS')} first — must run <b>before auth</b> (${c('http.cors()')}). Expose headers JS reads; never reflect origins with credentials.<br><br><b>Remember:</b> CORS is <b>not</b> access control — ${c('curl')} ignores it.`],
], 2, { fs: 20 })}
${box('How to stand out in the interview', 'Pair the mechanism with <b>one concrete failure mode</b> you observed — e.g., “one renamed field breaks <code class="i">tsc</code> and exits CI with 1” or “<code class="i">curl</code> ignores CORS completely”.', 'ok')}`,
  },

  {
    t: 'Interview Q3 & Q4: Frontend UX & JWT storage',
    body: `
${q3q4Svg()}
${two(
  box('Q3 · “What makes an API pleasant for a frontend?”', `One list envelope, one paging/sorting rule, screen-shaped responses (<b>2,020 ms vs 91 ms</b> at 80 ms RTT), safe numbers, explicit times, and one error shape with stable codes — <b>including 401</b>.`, 'lam'),
  box('Q4 · “Where do you keep the JWT in React?”', `Access JWT <b>in memory</b>, refresh token in an <b>HttpOnly cookie</b>. ${c('localStorage')} is readable by any injected script (one ${c('dangerouslySetInnerHTML')} steals it). Prevent <b>XSS</b> first.`, 'ok'),
)}`,
  },

  {
    t: 'Interview Q5: Making POST safe to retry from the UI',
    body: `
${retrySvg()}
${box('Q5 · “How do you make a POST safe to retry from the UI?”', `<b>1)</b> Disable the button while sending. <b>2)</b> Generate one ${c('Idempotency-Key')} per user intention and reuse it on retry. <b>3)</b> Server returns the first result — measured: response lost after save, retry ⇒ <b>200 replay</b>, <b>one row</b> in DB.`, 'ok')}
<p style="font-size:20px;margin:0;color:#555">Notice how the pieces connect: <b>Idempotency</b> + <b>CORS exposed header</b> (${c('Idempotent-Replayed')}, Item #8) + <b>Part B browser retry test</b>.</p>`,
  },

  {
    t: 'Key terms from Lesson 12.5',
    body: `
${icards([
  [icCheck('#336791'), 'Grader', `Script (${c('lab12/cham.sh')}) that verifies a project against reviewer expectations on a <b>clean copy</b>.<br><b>In LabFlow:</b> boots twice on clean PostgreSQL (no profile + ${c('prod')}).`],
  [icDoc('#2f7d4f'), 'Contract test', `A test that reads the published contract (<code class="i" style="white-space:nowrap">/v3/api-docs</code>) rather than Java source.<br><b>In LabFlow:</b> Items #1–5 query ${c('oa.json')} with ${c('jq')} — the exact JSON clients consume.`],
  [icWarn('#c0392b'), 'Origin reflection', `The CORS mistake of trusting and echoing whatever ${c('Origin')} header arrives.<br><b>In LabFlow:</b> wildcard origin + credentials passes Item #6, but drops to <b>9/10</b> on Item #7.`],
  [icGear('#e08a1e'), 'Profile-specific config', `${c('application-prod.properties')} overriding defaults when the ${c('prod')} profile is active.<br><b>In LabFlow:</b> disables both springdoc flags so Item #10 gets <b>404 · 404</b> in ${c('prod')}.`],
], 2, { fs: 20 })}
${box('One-sentence synthesis', 'Automate <b>contract tests</b> in CI, test negatively against <b>origin reflection</b>, and lock down docs with <b>profile-specific config</b>.', 'lam')}`,
  },

  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>With ${c('allowedOriginPatterns("*")')} + ${c('allowCredentials(true)')}, why does the React app work while ${c('cham.sh')} scores <b>9/10</b>?</li>
  <li>Why must ${c('loi401()')} be wired into <b>both</b> ${c('exceptionHandling')} and ${c('oauth2ResourceServer')}?</li>
  <li>Why would closing ${c('/v3/api-docs')} in ${c('prod')} <b>not</b> have prevented the Optus 2022 breach by itself?</li>
</ol>
${box('Answers', `1) It reflects every origin — Item 6 passes for ${c('localhost:5173')}, but Item 7 fails when ${c('https://ke-xau.example')} also gets 200 + Allow-Origin. 2) Missing tokens hit ${c('exceptionHandling')}; expired/invalid JWTs hit ${c('oauth2ResourceServer')}. 3) Hiding docs removes the map, not the lock — unauthenticated routes can still be scraped.`, 'ok')}`,
  },

  {
    t: 'Summary',
    body: `
${flow([
  { t: 'Starter · 3/10', s: '5 morning messages', mau: '#c0392b' },
  { t: '9 Files Fixed', s: 'docs · CORS · 401 · prod', mau: '#336791' },
  { t: 'Grader · 10/10', s: 'trap caught at 9/10', mau: '#2f7d4f' },
  { t: 'Browser & CI', s: 'tsc · retry · oasdiff', mau: '#e08a1e' },
], { h: 120, fs: 21 })}
<ul style="font-size:22px">
  <li><b>Starter 3/10:</b> only title/Bearer, frontend preflight, and unknown-origin refusal were present.</li>
  <li><b>Reference 10/10</b> changes <b>9 files</b>; the “allow everything” CORS variant drops to <b>9/10</b> on Item 7.</li>
  <li><b>Part B</b> runs in a real browser, because CORS enforcement and token storage only exist there.</li>
  <li><b>Defense &amp; interviews:</b> OpenAPI + ${c('oasdiff')} + ${c('prod')} lock-down + auth everywhere + measured answers.</li>
</ul>
${box('Action before finishing Chapter 12', `Reach <b>10/10</b> on ${c('lab12/cham.sh')}, demo Part B in a browser, commit ${c('openapi.json')}, and wire <code class="i" style="white-space:nowrap">oasdiff breaking --fail-on ERR</code> in CI.`, 'lam')}`,
  },
]);
