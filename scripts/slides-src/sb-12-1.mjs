/**
 * sb-12-1 — Spring Boot · Chapter 12 · Lesson 12.1 "OpenAPI docs with springdoc" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (LabFlow: Spring Boot 4.1.2, springdoc 3.1.1, Swagger UI 5.32.14,
 * openapi-typescript 7.13.0, TypeScript 5.9.3, oasdiff).
 */
import { lamDeck, java, ts, sql, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-12-1',
  code: 'SB 12.1',
  title: 'OpenAPI docs with springdoc',
  sub: 'OpenAPI 3.1 · springdoc · openapi-typescript · oasdiff · prod security',
};

/* Slide 3 — Ẩn dụ đời thường: thực đơn nhà hàng in thẳng từ công thức bếp. */
const menuSvg = () => `<svg viewBox="0 0 1110 282" width="1110" height="282" font-family="Arial">
  <defs><marker id="mMenu" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="15" y="14" width="280" height="156" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="155" y="64" text-anchor="middle" font-size="38">👨‍🍳 📖</text>
  <text x="155" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Kitchen recipes</text>
  <text x="155" y="136" text-anchor="middle" font-size="17" fill="#555">= running Spring Boot code</text>

  <line x1="298" y1="92" x2="408" y2="92" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mMenu)"/>
  <text x="355" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">springdoc</text>
  <text x="355" y="118" text-anchor="middle" font-size="16" fill="#666">prints it</text>

  <rect x="415" y="14" width="280" height="156" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="555" y="64" text-anchor="middle" font-size="38">📋</text>
  <text x="555" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Menu (OpenAPI)</text>
  <text x="555" y="136" text-anchor="middle" font-size="16" fill="#555">endpoints · fields · status · errors</text>

  <line x1="698" y1="92" x2="808" y2="92" stroke="#b85a2b" stroke-width="3.5" marker-end="url(#mMenu)"/>
  <text x="755" y="78" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">serves</text>
  <text x="755" y="118" text-anchor="middle" font-size="16" fill="#666">contract</text>

  <rect x="815" y="14" width="280" height="156" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="955" y="64" text-anchor="middle" font-size="38">🤵 🧑‍💻</text>
  <text x="955" y="106" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Waiters &amp; guests</text>
  <text x="955" y="136" text-anchor="middle" font-size="17" fill="#555">= frontend team &amp; React</text>

  <rect x="15" y="196" width="530" height="74" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="36" y="226" font-size="19" font-weight="800" fill="#a52a1d">✗ Hand-typed menu drifts</text>
  <text x="36" y="254" font-size="16" fill="#555">Kitchen swaps pho bo → pho ga, menu lies → angry guests</text>

  <rect x="565" y="196" width="530" height="74" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="586" y="226" font-size="19" font-weight="800" fill="#1f6b40">✓ Printed straight from real recipes</text>
  <text x="586" y="254" font-size="16" fill="#555">springdoc reads running code — menu stays honest</text>
</svg>`;

/* Slide 4 — Luồng quét lúc khởi động của springdoc 3.1.1. */
const springdocSvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs><marker id="mSd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="15" y="14" width="315" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="172" y="42" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">@RestController</text>
  <text x="172" y="66" text-anchor="middle" font-size="16" fill="#555">paths, HTTP methods, return types</text>

  <rect x="15" y="100" width="315" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="172" y="128" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Parameters &amp; Headers</text>
  <text x="172" y="152" text-anchor="middle" font-size="16" fill="#555">@RequestBody, @RequestHeader</text>

  <rect x="15" y="186" width="315" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="172" y="214" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">Bean Validation</text>
  <text x="172" y="238" text-anchor="middle" font-size="16" fill="#555">@NotBlank, @NotNull, @Size</text>

  <line x1="332" y1="48" x2="402" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#mSd)"/>
  <line x1="332" y1="134" x2="402" y2="134" stroke="#b85a2b" stroke-width="3" marker-end="url(#mSd)"/>
  <line x1="332" y1="220" x2="402" y2="160" stroke="#b85a2b" stroke-width="3" marker-end="url(#mSd)"/>

  <rect x="408" y="52" width="250" height="164" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="533" y="108" text-anchor="middle" font-size="23" font-weight="800" fill="#b85a2b">springdoc 3.1.1</text>
  <text x="533" y="142" text-anchor="middle" font-size="17" fill="#555">walks controllers</text>
  <text x="533" y="170" text-anchor="middle" font-size="16" fill="#555">at startup (Spring Boot 4)</text>

  <line x1="660" y1="104" x2="730" y2="74" stroke="#b85a2b" stroke-width="3" marker-end="url(#mSd)"/>
  <line x1="660" y1="164" x2="730" y2="196" stroke="#b85a2b" stroke-width="3" marker-end="url(#mSd)"/>

  <rect x="736" y="18" width="358" height="104" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="915" y="58" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">/v3/api-docs</text>
  <text x="915" y="92" text-anchor="middle" font-size="17" fill="#555">OpenAPI 3.1 JSON (for tools &amp; TS)</text>

  <rect x="736" y="146" width="358" height="104" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="915" y="186" text-anchor="middle" font-size="20" font-weight="800" fill="#245077" font-family="Menlo,monospace">/swagger-ui/index.html</text>
  <text x="915" y="220" text-anchor="middle" font-size="17" fill="#555">Swagger UI 5.32.14 (try requests)</text>
</svg>`;

/* Slide 7 — Ba nơi đặt annotation đúng chỗ. */
const threeZonesSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <rect x="10" y="6" width="350" height="294" rx="12" fill="#fff" stroke="#336791" stroke-width="3"/>
  <rect x="10" y="6" width="350" height="50" rx="10" fill="#336791"/>
  <text x="185" y="39" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">(a) Global · ApiDocs</text>
  <text x="28" y="88" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">@OpenAPIDefinition</text>
  <text x="28" y="118" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">@SecurityScheme (JWT)</text>
  <text x="28" y="148" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">OpenApiCustomizer</text>
  <line x1="28" y1="168" x2="342" y2="168" stroke="#d5e2ee" stroke-width="2"/>
  <text x="28" y="198" font-size="17" font-weight="700" fill="#262626">Declared ONCE for all ops:</text>
  <text x="28" y="226" font-size="16" fill="#555">• 400 VALIDATION &amp; 500 error</text>
  <text x="28" y="252" font-size="16" fill="#555">• 401 (omitted if public)</text>
  <text x="28" y="278" font-size="16" fill="#555">• Problem schema (RFC 9457)</text>

  <rect x="380" y="6" width="350" height="294" rx="12" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
  <rect x="380" y="6" width="350" height="50" rx="10" fill="#e08a1e"/>
  <text x="555" y="39" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">(b) Endpoint · Controller</text>
  <text x="398" y="88" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">@Operation(operationId)</text>
  <text x="398" y="118" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">@ApiResponse(201/409/422)</text>
  <text x="398" y="148" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">@Parameter(example=...)</text>
  <line x1="398" y1="168" x2="712" y2="168" stroke="#f0dcc6" stroke-width="2"/>
  <text x="398" y="198" font-size="17" font-weight="700" fill="#262626">Endpoint-specific facts:</text>
  <text x="398" y="226" font-size="16" fill="#555">• Business errors: 409, 422</text>
  <text x="398" y="252" font-size="16" fill="#555">• Headers: Location, Replayed</text>
  <text x="398" y="278" font-size="16" fill="#555">• Stable English operationId</text>

  <rect x="750" y="6" width="350" height="294" rx="12" fill="#fff" stroke="#2f7d4f" stroke-width="3"/>
  <rect x="750" y="6" width="350" height="50" rx="10" fill="#2f7d4f"/>
  <text x="925" y="39" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">(c) DTO · Java Record</text>
  <text x="768" y="88" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">@Schema(example=...)</text>
  <text x="768" y="118" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">@Schema(requiredProperties)</text>
  <text x="768" y="148" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">DatRequest &amp; BookingView</text>
  <line x1="768" y1="168" x2="1082" y2="168" stroke="#cbe6d5" stroke-width="2"/>
  <text x="768" y="198" font-size="17" font-weight="700" fill="#262626">Data shape guarantees:</text>
  <text x="768" y="226" font-size="16" fill="#555">• Local time (no timezone)</text>
  <text x="768" y="252" font-size="16" fill="#555">• Realistic request examples</text>
  <text x="768" y="278" font-size="16" fill="#555">• Fields guaranteed non-null</text>
</svg>`;

/* Slide 11 — Thanh so sánh dung lượng hợp đồng trước / sau (đúng tỉ lệ 8,759 vs 17,906 byte). */
const sizeBarsSvg = () => `<svg viewBox="0 0 1110 102" width="1110" height="102" font-family="Arial">
  <text x="0" y="34" font-size="20" font-weight="800" fill="#c0392b">Before</text>
  <rect x="96" y="12" width="220" height="28" rx="6" fill="#c0392b"/>
  <text x="330" y="33" font-size="17" fill="#555">8,759 bytes — 200 */* only, all optional, cuaToi_1</text>

  <text x="0" y="82" font-size="20" font-weight="800" fill="#1f6b40">After</text>
  <rect x="96" y="60" width="450" height="28" rx="6" fill="#2f7d4f"/>
  <text x="560" y="81" font-size="17" font-weight="700" fill="#1f6b40">17,906 bytes — every status, header, Problem &amp; required</text>
</svg>`;

/* Slide 14 — Ba tuyến phòng thủ khi cố ý đổi tên purpose → note. */
const breakNetSvg = () => `<svg viewBox="0 0 1110 308" width="1110" height="308" font-family="Arial">
  <defs><marker id="mBr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="15" y="6" width="1080" height="50" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="38" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Backend renames DatRequest.purpose → note  ·  Java compiles &amp; starts with ZERO warnings</text>

  <line x1="185" y1="58" x2="185" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#mBr)"/>
  <line x1="555" y1="58" x2="555" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#mBr)"/>
  <line x1="925" y1="58" x2="925" y2="82" stroke="#b85a2b" stroke-width="3" marker-end="url(#mBr)"/>

  <rect x="15" y="88" width="340" height="214" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="185" y="120" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">1 · CI Gate (Before merge)</text>
  <text x="185" y="156" text-anchor="middle" font-size="21" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">oasdiff breaking</text>
  <text x="185" y="188" text-anchor="middle" font-size="16" fill="#404040">Diffs main vs PR openapi.json</text>
  <text x="185" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">1 error (new required: note)</text>
  <text x="185" y="244" text-anchor="middle" font-size="16" fill="#b85a2b">1 warning (removed: purpose)</text>
  <text x="185" y="280" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">exit=1 → PR blocked ✓</text>

  <rect x="385" y="88" width="340" height="214" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="3"/>
  <text x="555" y="120" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2 · Frontend Build (tsc -b)</text>
  <text x="555" y="156" text-anchor="middle" font-size="21" font-weight="800" fill="#b85a2b" font-family="Menlo,monospace">openapi-typescript</text>
  <text x="555" y="188" text-anchor="middle" font-size="16" fill="#404040">Regenerates types in 117.2ms</text>
  <text x="555" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">error TS2353 in src/App.tsx</text>
  <text x="555" y="244" text-anchor="middle" font-size="16" fill="#555">'purpose' does not exist</text>
  <text x="555" y="280" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Caught at compile time ✓</text>

  <rect x="755" y="88" width="340" height="214" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="925" y="120" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">3 · Old Frontend (Runtime)</text>
  <text x="925" y="156" text-anchor="middle" font-size="21" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">HTTP 400 VALIDATION</text>
  <text x="925" y="188" text-anchor="middle" font-size="16" fill="#404040">Built yesterday, sends "purpose"</text>
  <text x="925" y="218" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">fields.note: "must not</text>
  <text x="925" y="244" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">be blank"</text>
  <text x="925" y="280" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Every booking fails ✗</text>
</svg>`;

/* Slide 17 — Góc hacker: CVE-2018-25031 (giả mạo qua ?configUrl= / ?url=) và bản vá. */
const cveSvg = () => `<svg viewBox="0 0 1110 284" width="1110" height="284" font-family="Arial">
  <defs>
    <marker id="mCveR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="mCveG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <rect x="15" y="6" width="1080" height="130" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="34" y="34" font-size="18" font-weight="800" fill="#a52a1d">✗ Vulnerable: Swagger UI &lt; 4.1.3 (CVE-2018-25031 — ?configUrl= / ?url= spoofing)</text>
  <rect x="34" y="48" width="310" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="189" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Attacker crafts link</text>
  <text x="189" y="104" text-anchor="middle" font-size="16" fill="#a52a1d" font-family="Menlo,monospace">trusted/?configUrl=evil</text>
  <line x1="346" y1="84" x2="394" y2="84" stroke="#c0392b" stroke-width="3" marker-end="url(#mCveR)"/>

  <rect x="400" y="48" width="300" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="550" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#262626">Trusted domain loads it</text>
  <text x="550" y="104" text-anchor="middle" font-size="16" fill="#555">renders attacker's fake spec</text>
  <line x1="702" y1="84" x2="750" y2="84" stroke="#c0392b" stroke-width="3" marker-end="url(#mCveR)"/>

  <rect x="756" y="48" width="320" height="72" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="916" y="78" text-anchor="middle" font-size="18" font-weight="700" fill="#a52a1d">Victim fooled (spoofing)</text>
  <text x="916" y="104" text-anchor="middle" font-size="16" fill="#555">fake "login" under real brand</text>

  <rect x="15" y="152" width="1080" height="126" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="34" y="180" font-size="18" font-weight="800" fill="#1f6b40">✓ Fixed: Swagger UI ≥ 4.1.3  ·  LabFlow runs Swagger UI 5.32.14 (springdoc 3.1.1)</text>
  <rect x="34" y="194" width="480" height="68" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="274" y="223" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">queryConfigEnabled: false</text>
  <text x="274" y="248" text-anchor="middle" font-size="16" fill="#555">reading config from query string is opt-in (off by default)</text>
  <line x1="516" y1="228" x2="580" y2="228" stroke="#2f7d4f" stroke-width="3" marker-end="url(#mCveG)"/>

  <rect x="586" y="194" width="490" height="68" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="831" y="223" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">/v3/api-docs/swagger-config</text>
  <text x="831" y="248" text-anchor="middle" font-size="16" fill="#555">UI only loads the server's own config — external URLs ignored</text>
</svg>`;

export const slides = lamDeck({ chuong: 'Chapter 12 — An API frontends love', bai: '12.1' }, [
  {
    cover: true,
    t: 'OpenAPI docs<br>with springdoc',
    sub: 'Generate an OpenAPI 3.1 contract from Spring Boot,<br>turn it into TypeScript types, and catch breaks in CI.',
  },

  {
    t: 'What you will get from this lesson',
    to: true,
    giua: true,
    body: `
<ul style="gap:8px">
<li>Generate an <b>OpenAPI 3.1</b> contract from Spring Boot controllers with <b>springdoc</b></li>
<li>Spot what the default contract <b>gets wrong</b> — measured on LabFlow, not guessed</li>
<li>Fill gaps with ${c('OpenApiCustomizer')}, ${c('@Operation')}, ${c('@ApiResponse')} &amp; ${c('@Schema')}</li>
<li>Generate <b>TypeScript types</b> (${c('openapi-typescript')}) and catch breaking changes with ${c('tsc')} &amp; ${c('oasdiff')}</li>
<li>Keep ${c('/v3/api-docs')} &amp; Swagger UI <b>off the public internet</b> (+&nbsp;CVE&#8209;2018&#8209;25031)</li>
</ul>
${box('Why it matters in SWP391', 'Backend and frontend are written by different people, in different rooms, at different hours. A <b>machine-readable contract</b> stops both sides from guessing or arguing in chat.', 'lam')}`,
  },

  {
    t: 'Everyday picture first: the menu from the kitchen',
    body: `${menuSvg()}
<p style="font-size:23px;margin:0">A restaurant menu is a <b>contract</b> between kitchen and guests — what you can order, what is in it and what it costs. <b>OpenAPI</b> is the menu of your API, and the best menus are printed from the kitchen's real recipes, not typed by hand.</p>
${box('That is springdoc’s job', 'Instead of maintaining a hand-typed YAML file that quietly rots, <b>springdoc</b> prints the contract straight from your running Spring Boot controllers.', 'lam')}`,
  },

  {
    t: 'One dependency, a contract for free',
    body: `${springdocSvg()}
${two(
  box('Zero hand-written YAML', `LabFlow already includes ${c('org.springdoc:springdoc-openapi-starter-webmvc-ui')} (<b>3.1.1</b>, the line for Spring Boot 4). At startup it inspects every controller and serves JSON + Swagger UI.`, 'lam'),
  box('Wait — is the default enough?', 'Before writing a single documentation annotation, let us measure what springdoc actually outputs for LabFlow’s main endpoint: ' + c('POST /api/v1/bookings') + '.', ''),
)}`,
  },

  {
    t: 'What springdoc outputs out of the box',
    body: `${term(`$ curl -s localhost:8080/v3/api-docs | jq '.paths["/api/v1/bookings"].post'
{
  "tags": [ "booking-controller" ],
  "operationId": "dat",
  "parameters": [ ... "Idempotency-Key", "in": "header", "maxLength": 64, "minLength": 8 ],
  "requestBody": { ... "$ref": "#/components/schemas/DatRequest", "required": true },
  "responses": {
    "200": { "description": "OK",
      "content": { "*/*": { "schema": { "$ref": "#/components/schemas/BookingView" } } } }
  }
}`, { sm: true, title: 'terminal · LabFlow (before annotations)', hl: [3, 4, 8, 9] })}
${term(`$ curl -s localhost:8080/v3/api-docs | jq -c \\
  '.components.schemas.DatRequest.properties.purpose, .components.schemas.BookingView.required'
{"type":"string","maxLength":200,"minLength":0}
null
$ curl -s localhost:8080/v3/api-docs | jq -c '[.paths[][].operationId]'
["danhSach","tao","dat","tuChoi","huy","duyet",…,"cuaToi","xem","lich","cuaToi_1"]
$ curl -s localhost:8080/v3/api-docs | jq -c '[.paths[][].tags[0]] | unique'
["auth-controller","booking-controller","lab-controller","thong-bao-controller"]`, { sm: true, title: 'terminal · jq probes (before annotations)', hl: [3, 4, 6, 8] })}`,
  },

  {
    t: 'Five gaps in the default contract',
    body: `${bang(
      ['Gap', 'Default OpenAPI says', 'LabFlow reality', 'Impact on frontend'],
      [
        ['Responses', `Only ${c('200 OK')}, type ${c('*/*')}`, `${c('201')} + ${c('Location')}, ${c('200')} replay, ${c('400/401/409/422')}`, 'Generated client has <b>no error types</b>'],
        ['@NotBlank', `${c('purpose')}: ${c('minLength: 0')}`, `Java has ${c('@NotBlank @Size(max=200)')}`, 'No exact JSON Schema for “not blank”'],
        ['required', `${c('BookingView.required')}: ${c('null')}`, `${c('id')}, ${c('labCode')}, ${c('status')}… never missing`, `TS forces ${c('booking.id?.toString()')}`],
        ['operationId', `${c('dat')}, ${c('xem')}, ${c('cuaToi')}, ${c('cuaToi_1')}`, `Two controllers share method ${c('cuaToi')}`, 'Ugly & colliding client function names'],
        ['tags', `${c('booking-controller')},<br>${c('thong-bao-controller')}`, 'Auto-derived from Java class names', 'Messy endpoint groups in Swagger UI'],
      ],
      { crit: true, co: 19 },
    )}
${box('Diagnosis', 'springdoc did its job: it described <b>exactly</b> what the code says. The Java code just does not say enough.', 'lam')}`,
  },

  {
    t: 'Saying enough: where each annotation belongs',
    body: `${threeZonesSvg()}
${box('Rule of thumb', 'Annotate what the code <b>cannot</b> say: business error codes, headers, examples, required-ness of response fields, and a human summary. Do <b>not</b> annotate what code already says (paths, types, validation) — duplicated facts drift apart.', 'xanh')}`,
  },

  {
    t: '(a) Common errors once with OpenApiCustomizer',
    body: `${java(`@OpenAPIDefinition(info = @Info(title = "LabFlow API", version = "v1"),
                   security = @SecurityRequirement(name = "bearer"))
@SecurityScheme(name = "bearer", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
@Configuration class ApiDocs {
  @Bean OpenApiCustomizer loiChung() { return api -> {
    ModelConverters.getInstance().read(Problem.class).forEach(api.getComponents()::addSchemas);
    Content c = new Content().addMediaType("application/problem+json",
        new MediaType().schema(new Schema<>().$ref("#/components/schemas/Problem")));
    api.getPaths().forEach((path, item) -> item.readOperations().forEach(op -> {
      var r = op.getResponses();
      r.putIfAbsent("400", new ApiResponse().description("... code VALIDATION ...").content(c));
      boolean congKhai = op.getSecurity() != null && op.getSecurity().isEmpty();
      if (!congKhai) r.putIfAbsent("401", new ApiResponse().description("... token ...").content(c));
      r.putIfAbsent("500", new ApiResponse().description("...").content(c)); })); }; } }`, { sm: true, hl: [3, 6, 11, 12, 13] })}
${two(
  box('Swagger UI Authorize + Bearer', `${c('@SecurityScheme')} adds the <b>Authorize</b> button in Swagger UI and tells generated TypeScript clients to send a Bearer JWT.`, 'lam'),
  box('Public endpoints skip 401', `Mark public endpoints with empty ${c('@SecurityRequirements()')}; ${c('loiChung()')} sees ${c('isEmpty()')} and omits ${c('401')}.`, 'xanh'),
)}`,
  },

  {
    t: '(a) Describing RFC 9457 errors with Problem',
    body: `${java(`@Schema(name = "Problem", description = "Lỗi RFC 9457 + code (máy đọc) + fields (...)",
        requiredProperties = {"type", "title", "status", "detail", "code"})
public record Problem(
  @Schema(example = "https://labflow.vn/errors/slot-taken") String type,
  @Schema(example = "Conflict") String title,
  @Schema(example = "409") int status,
  @Schema(example = "khung giờ này vừa có người đặt, hãy chọn giờ khác") String detail,
  @Schema(example = "/api/v1/bookings") String instance,
  @Schema(description = "Mã ổn định để frontend rẽ nhánh...", example = "SLOT_TAKEN") String code,
  @Schema(description = "Chỉ có khi code = VALIDATION...", example = "{\\"endAt\\": \\"must not be null\\"}")
  Map<String, String> fields) { }`, { sm: true, hl: [2, 9, 10] })}
${two(
  box('Contract-only record', `The server still returns Spring’s real ${c('ProblemDetail')} (Chapter 5) with these exact fields. ${c('Problem')} exists only to describe its schema.`, 'lam'),
  box('Branch on code, never detail', `${c('code')} (${c('SLOT_TAKEN')}, ${c('VALIDATION')}) is stable for frontend ${c('switch')} logic; ${c('fields')} maps form inputs to validation errors.`, 'xanh'),
)}
<p style="font-size:20px;margin:0">Notice ${c('requiredProperties')}: ${c('type')}, ${c('title')}, ${c('status')}, ${c('detail')} and ${c('code')} are required, while ${c('instance')} and ${c('fields')} stay optional.</p>`,
  },

  {
    t: '(b) Endpoint errors & (c) required response fields',
    body: `${java(`@Operation(operationId = "createBooking", summary = "Đặt một khung giờ", ...)
@ApiResponse(responseCode = "201", description = "Đã tạo lượt mới",
  headers = @Header(name = "Location", description = "/api/v1/bookings/{id}", ...))
@ApiResponse(responseCode = "200", description = "Lặp lại ... (cùng Idempotency-Key)",
  headers = @Header(name = "Idempotent-Replayed", schema = @Schema(allowableValues = "true")))
@ApiResponse(responseCode = "409", description = "SLOT_TAKEN: khung giờ vừa có người đặt",
  content = @Content(mediaType="application/problem+json", schema=@Schema(implementation=Problem.class)))
@ApiResponse(responseCode = "422", description = "NOT_30_MIN_GRID, TOO_FAR_AHEAD, QUOTA_EXCEEDED...", ...)
@PostMapping ResponseEntity<BookingView> dat(@AuthenticationPrincipal Jwt jwt, ...)`, { sm: true, hl: [1, 2, 4, 6] })}
${java(`@Schema(description = "Giờ là giờ địa phương của phòng lab (Asia/Ho_Chi_Minh), KHÔNG kèm múi giờ")
record DatRequest(@Schema(example = "IOT-01") @NotBlank String labCode,
                  @Schema(example = "2026-11-26T09:00:00") @NotNull LocalDateTime startAt, ...) { }
@Schema(requiredProperties = {"id","labCode","startAt","endAt","status","purpose","version"})
record BookingView(long id, String labCode, LocalDateTime startAt, LocalDateTime endAt,
                   String status, String purpose, String rejectReason, int version) { }`, { sm: true, hl: [4] })}
${box('Only rejectReason stays optional', `Every always-present field of ${c('BookingView')} is listed in ${c('requiredProperties')} — so TypeScript stops forcing ${c('?.')} everywhere.`, 'xanh')}`,
  },

  {
    t: 'Measured result: 8,759 → 17,906 bytes of contract',
    body: `${term(`$ curl -s localhost:8080/v3/api-docs | jq -c '.paths["/api/v1/bookings"].post | .operationId, (.responses|keys)'
"createBooking"
["200","201","400","401","409","422","500"]
$ curl -s localhost:8080/v3/api-docs | jq '.paths["/api/v1/bookings"].post.responses["201","409"]'
{ "description": "Đã tạo lượt mới", "headers": { "Location": ... },
  "content": { "application/json": { "schema": { "$ref": "#/components/schemas/BookingView" } } } }
{ "description": "SLOT_TAKEN: khung giờ vừa có người đặt",
  "content": { "application/problem+json": { "schema": { "$ref": "#/components/schemas/Problem" } } } }
$ curl -s localhost:8080/v3/api-docs | jq -c '.paths["/api/v1/labs"].get | .security, (.responses|keys)'
[]
["200","400","500"]
$ curl -s localhost:8080/v3/api-docs | wc -c
17906`, { sm: true, title: 'terminal · LabFlow (after annotations)', hl: [2, 3, 6, 8, 11, 13] })}
${sizeBarsSvg()}
<p style="font-size:19px;margin:0">Plus ${c('springdoc.default-produces-media-type=application/json')} replaces vague ${c('*/*')}. Notice public ${c('GET /api/v1/labs')} has ${c('security: []')} and no ${c('401')}.</p>`,
  },

  {
    t: 'From OpenAPI JSON to TypeScript types',
    body: `${flow([
      { t: 'Spring Boot', s: '/v3/api-docs (3.1)', mau: '#2f7d4f' },
      { t: 'openapi-typescript', s: 'v7.13.0 → api-types.ts', mau: '#e08a1e' },
      { t: 'src/api-types.ts', s: 'schemas & operations', mau: '#b85a2b' },
      { t: 'openapi-fetch', s: 'typed React calls', mau: '#336791' },
    ], { h: 120, fs: 21 })}
${vsd(
  ts(`BookingView: {
  id?: number;
  labCode?: string;
  startAt?: string;
  endAt?: string;
  status?: string;
  purpose?: string;
  rejectReason?: string;
  version?: number;
};`, { sm: true, hl: [2, 3, 6] }),
  ts(`BookingView: {
  id: number;
  labCode: string;
  startAt: string;
  endAt: string;
  status: string;
  purpose: string;
  rejectReason?: string;
  version: number;
};`, { sm: true, hl: [2, 3, 8] }),
  '✗ Unannotated contract (all optional)',
  '✓ Annotated contract (only rejectReason?)',
)}
<p style="font-size:19px;margin:0">Generated by ${c('npx openapi-typescript openapi.json -o src/api-types.ts')} — frontend never reads raw JSON by hand.</p>`,
  },

  {
    t: 'Typed operations in React with openapi-fetch',
    body: `${two(
      ts(`createBooking: {
  parameters: { header: { "Idempotency-Key": string; }; };
  requestBody: { content: {
    "application/json": components["schemas"]["DatRequest"];
  }; };
  responses: {
    200: { headers: { "Idempotent-Replayed"?: "true" };
      content: { "application/json": ...["BookingView"] }; };
    201: { headers: { Location?: string };
      content: { "application/json": ...["BookingView"] }; };
    // + 400, 401, 409, 422, 500 → Problem
  };
}`, { sm: true, hl: [2, 7, 9, 11] }),
      cot(
        ts(`const { data, error, response } =
  await api.POST(
    "/api/v1/bookings", { ... }
  );`, { sm: true, hl: [1, 2] }),
        box('Both branches typed', `${c('data')} is a ${c('BookingView')}; ${c('error')} is a ${c('Problem')} with a stable ${c('code')} to ${c('switch')} on.`, 'xanh'),
        box('Built in Lesson 12.4', 'The React booking page calls the API through this exact typed client.', 'lam'),
      ),
      'r64',
    )}
<p style="font-size:20px;margin:0">Every path, header, request body, response header (${c('Location')}, ${c('Idempotent-Replayed')}) and error status is checked at compile time.</p>`,
  },

  {
    t: 'Breaking the contract on purpose: purpose → note',
    body: `${breakNetSvg()}
${box('Team habit in CI', `Export ${c('openapi.json')} in CI (start the app → ${c('curl /v3/api-docs')}), compare with ${c('main')} via ${c('oasdiff')}, and require a conscious choice — a new version, or a compatible change such as adding an <b>optional</b> field — for anything marked breaking.`, 'lam')}`,
  },

  {
    t: 'Measured break: 400 runtime, TS2353, oasdiff exit=1',
    body: `${term(`$ curl -s ... -d '{"labCode":"IOT-01",...,"purpose":"Lab 3 IoT"}' localhost:8080/api/v1/bookings | jq -c .
{"detail":"dữ liệu gửi lên chưa hợp lệ","instance":"/api/v1/bookings","status":400,"title":"Bad Request",
 "type":"https://labflow.vn/errors/validation","code":"VALIDATION","fields":{"note":"must not be blank"}}`, { sm: true, title: '1 · old frontend (built yesterday) → runtime 400', hl: [2, 3] })}
${term(`$ curl -s localhost:8080/v3/api-docs > openapi.json && npm run gen:api && npx tsc -b
🚀 openapi.json → src/api-types.ts [117.2ms]
src/App.tsx(45,103): error TS2353: ... 'purpose' does not exist in type '{ ...; note: string; }'.`, { sm: true, title: '2 · frontend rebuild → compile-time TS2353', hl: [3] })}
${term(`$ docker run --rm -v $PWD:/s tufin/oasdiff breaking /s/openapi-main.json /s/openapi-pr.json
2 changes: 1 error, 1 warning, 0 info
error   [new-required-request-property] at /s/openapi-pr.json
        in API POST /api/v1/bookings — added the new required request property \`note\`
warning [request-property-removed] at /s/openapi-main.json
        in API POST /api/v1/bookings — removed the request property \`purpose\`
$ ... tufin/oasdiff breaking ... --fail-on ERR >/dev/null; echo "exit=$?"
exit=1`, { sm: true, title: '3 · CI gate → oasdiff fails pipeline (exit=1)', hl: [2, 3, 8] })}`,
  },

  {
    t: 'Not on the public internet',
    body: `${term(`WARN SpringDocAppInitializer : SpringDoc /v3/api-docs endpoint is enabled by default.
  To disable it in production, set the property 'springdoc.api-docs.enabled=false'
WARN SpringDocAppInitializer : SpringDoc /swagger-ui.html endpoint is enabled by default.
  To disable it in production, set the property 'springdoc.swagger-ui.enabled=false'`, { sm: true, title: 'spring boot startup log (default profile)', hl: [1, 3] })}
${two(
  cot(
    sql(`# src/main/resources/application-prod.properties
# prod: keep API map off the public internet
springdoc.api-docs.enabled=false
springdoc.swagger-ui.enabled=false`, { lang: 'properties', sm: true, hl: [3, 4] }),
    box('Reconnaissance gift', 'Maps every admin route, parameter and error code for attackers.', 'do2'),
  ),
  term(`$ curl -s -o /dev/null -w '%{http_code}' .../v3/api-docs
404
$ curl ... localhost:8080/swagger-ui/index.html
404
$ curl ... localhost:8080/swagger-ui.html
404
$ curl ... localhost:8080/api/v1/labs
200`, { sm: true, title: 'terminal · prod profile', hl: [2, 4, 6, 8] }),
)}
${box('Where the team still gets it', `Use the ${c('openapi.json')} exported in CI or Swagger UI on dev/staging. If prod truly needs it, lock it behind Spring Security (${c('MANAGER')}-only) — never ${c('permitAll')}.`, 'xanh')}`,
  },

  {
    t: 'Hacker corner — Swagger UI & CVE-2018-25031',
    body: `${cveSvg()}
${two(
  box('Lesson 1 — Patch UI dependencies', 'Keep Swagger UI updated just like any runtime library. LabFlow ships <b>Swagger UI 5.32.14</b> through <b>springdoc 3.1.1</b>.', 'do2'),
  box('Lesson 2 — Minimize public exposure', 'The less of your documentation UI is exposed on the public internet, the smaller the surface an attacker can abuse.', 'xanh'),
)}`,
  },

  {
    t: 'Compared with Node.js & at work',
    body: `${bang(
      ['Stack', 'Tool', 'How the contract is generated', 'Key trade-off'],
      [
        ['Spring Boot', c('springdoc-openapi'), 'Reads Java types, mappings & Bean Validation', 'Types + validation already live in code'],
        ['NestJS', c('@nestjs/swagger'), `Reads TS decorators (${c('@ApiProperty')}, ${c('@ApiResponse')})`, 'Very similar workflow to springdoc'],
        ['Express', `${c('swagger-jsdoc')} / Zod`, `JSDoc comments <b>or</b> ${c('zod-to-openapi')}`, 'JSDoc drifts; Zod unifies validation & docs'],
      ],
      { crit: true, co: 19, cap: 'Backend generation differs — frontend tools (openapi-typescript, oasdiff) are identical' },
    )}
${icards([
  [iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#2f7d4f'), 'Code-first (this lesson)', `Code is truth → contract generated. Fast, cannot drift. Ideal for a <b>5-person SWP391 team</b> with CI-checked ${c('openapi.json')}.`],
  [iconSvg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>', '#336791'), 'Contract-first (at scale)', `Write ${c('openapi.yaml')} first, review with frontend, then generate server interfaces (${c('openapi-generator')}). Ideal for public APIs &amp; large teams.`],
], 2, { fs: 19 })}
<p style="font-size:19px;margin:0">Either way, the frontend never codes against “what the backend said in chat”.</p>`,
  },

  {
    t: 'Practice (30 min): LabFlow contract tasks',
    giua: true,
    body: `${steps([
      `Give every remaining LabFlow endpoint a stable English ${c('operationId')} + summary (${c('register')}, ${c('login')}, ${c('createLab')}, ${c('changeLabStatus')}, ${c('listMyNotifications')}). Prove from JSON that no ${c('_1')} suffix remains.`,
      `Add ${c('@ApiResponse(responseCode = "409")')} to ${c('POST /api/v1/bookings/{id}/approve')} (STALE case, Ch 7). Regenerate TypeScript types: what changes in ${c('approveBooking')}?`,
      `Make a <b>compatible</b> change — add an optional ${c('notes')} field to the response — and run ${c('oasdiff breaking')}. What does it report?`,
    ])}
${box('Answers', `<b>1)</b> ${c("curl -s localhost:8080/v3/api-docs | jq -r '.paths[][].operationId' | grep -c _")} prints <b>0</b>.<br><b>2)</b> ${c('approveBooking.responses')} gains key ${c('409')} with ${c('"application/problem+json"')} → ${c('components["schemas"]["Problem"]')} — ${c('openapi-fetch')} now types ${c('error')}.<br><b>3)</b> <b>No breaking changes (exit 0)</b>: old clients ignore unknown fields → rule: <b>“add, never rename”</b>.`, 'xanh')}`,
  },

  {
    t: 'Check yourself — Interview ready',
    to: true,
    giua: true,
    body: `
<ol>
<li>How do you keep <b>frontend and backend in sync</b> without relying on chat messages?</li>
<li>What is a <b>breaking change</b> in a REST API — and why is adding an optional field safe?</li>
<li>When do you pick <b>code-first vs contract-first</b>, and would you enable <b>Swagger UI</b> in production?</li>
</ol>
${box('Answers', `<b>1)</b> Generate OpenAPI from code, commit &amp; diff in CI (${c('oasdiff breaking')}), and generate frontend types (${c('openapi-typescript')}) so breaks become compile errors.<br><b>2)</b> Removing/renaming a field, adding a <i>required</i> request field, changing types, or removing an endpoint/status. Adding an optional field or new endpoint is backward compatible.<br><b>3)</b> Code-first = fast, no drift (small teams); contract-first = agree before coding (public APIs / large teams). Never expose Swagger UI publicly in prod — disable in prod profile or require auth; publish via CI artifacts / internal portal.`, 'xanh')}`,
  },

  {
    t: 'Summary',
    body: `${flow([
      { t: 'Annotate', s: 'customizer + @Schema', mau: '#2f7d4f' },
      { t: 'TypeScript', s: 'openapi-typescript', mau: '#336791' },
      { t: 'CI Gate', s: 'oasdiff breaking', mau: '#e08a1e' },
      { t: 'Prod Lock', s: 'enabled=false (404)', mau: '#c0392b' },
    ], { h: 112, fs: 21 })}
<ul style="font-size:21px">
<li><b>springdoc 3.1.1</b> generates OpenAPI 3.1 from code; default output only knows ${c('200 */*')}, optional fields, and Java method names (${c('cuaToi_1')})</li>
<li>Common errors once (${c('OpenApiCustomizer')}), business errors/headers on endpoints, ${c('requiredProperties')} on records: <b>8,759 → 17,906 bytes</b></li>
<li>${c('openapi-typescript')} turns ${c('id?: number')} into ${c('id: number')} and types every error status as ${c('Problem')}</li>
<li>Renaming ${c('purpose → note')}: old clients hit <b>400 VALIDATION</b>, ${c('tsc')} fails with <b>TS2353</b>, ${c('oasdiff')} fails CI with <b>exit 1</b></li>
<li><b>Production profile</b>: disable ${c('/v3/api-docs')} &amp; Swagger UI → <b>404</b> (keep Swagger UI patched — CVE&#8209;2018&#8209;25031)</li>
</ul>
${box('Next in Chapter 12', `Continue building an API frontends love — and in <b>Lesson 12.4</b>, wire these generated types into the live React booking page with ${c('openapi-fetch')}.`, 'lam')}`,
  },
]);
