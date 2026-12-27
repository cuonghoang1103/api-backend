/**
 * nst-03-8 — NestJS · Chapter 3 · Lesson 3.8 "Project milestone 3: errors, logging and a first guard in your project"
 * Nguồn: ngu-canh/bai-web.html (3.8 — Milestone 3: a pipeline you can operate).
 * Mọi đoạn mã và output (curl, log server, exit 1, vitest) lấy nguyên từ bài web nguồn.
 */
import { lamDeck, ts, term, bang, two, cot, box, steps, icards, iconSvg, flow, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-03-8',
  code: 'NEST 3.8',
  title: 'Milestone 3: a pipeline you can operate',
  sub: 'RFC 9457 errors · JSON logging · fail-closed ApiKeyGuard · ParseIntPipe · e2e tests',
};

/* SVG 1 (Slide 3): Ví dụ đời thường — toà nhà phòng lab an ninh có 5 chốt kiểm soát. */
const labBuilding = () => `<svg viewBox="0 0 1110 278" width="1110" height="278" font-family="Arial">
  <defs>
    <marker id="arB" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="arR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Station 1 -->
  <rect x="16" y="14" width="232" height="148" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <rect x="114" y="28" width="36" height="26" rx="4" fill="none" stroke="#336791" stroke-width="2.4"/>
  <circle cx="126" cy="41" r="4" fill="#336791"/><line x1="134" y1="38" x2="144" y2="38" stroke="#336791" stroke-width="2.2"/><line x1="134" y1="45" x2="142" y2="45" stroke="#336791" stroke-width="2.2"/>
  <text x="132" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">1. Entrance desk</text>
  <text x="132" y="109" text-anchor="middle" font-size="16" fill="#555">stamps a visitor badge</text>
  <text x="132" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#336791">RequestIdMiddleware</text>
  <line x1="250" y1="88" x2="294" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <!-- Station 2 -->
  <rect x="298" y="14" width="232" height="148" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <rect x="401" y="36" width="26" height="20" rx="3" fill="none" stroke="#c0392b" stroke-width="2.4"/>
  <path d="M406,36 V30 a8,8 0 0 1 16,0 v6" fill="none" stroke="#c0392b" stroke-width="2.4"/>
  <text x="414" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2. Keycard gate</text>
  <text x="414" y="109" text-anchor="middle" font-size="16" fill="#555">locked by default</text>
  <text x="414" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">ApiKeyGuard + @Public</text>
  <line x1="532" y1="88" x2="576" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <!-- Station 3 -->
  <rect x="580" y="14" width="232" height="148" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <circle cx="696" cy="41" r="14" fill="none" stroke="#e08a1e" stroke-width="2.4"/>
  <path d="M696,33 v8 l6,4" fill="none" stroke="#e08a1e" stroke-width="2.4"/>
  <text x="696" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">3. Entry logbook</text>
  <text x="696" y="109" text-anchor="middle" font-size="16" fill="#555">records room &amp; duration</text>
  <text x="696" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">TimingInterceptor</text>
  <line x1="814" y1="88" x2="858" y2="88" stroke="#b85a2b" stroke-width="3" marker-end="url(#arB)"/>

  <!-- Station 4 -->
  <rect x="862" y="14" width="232" height="148" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <rect x="963" y="28" width="30" height="26" rx="4" fill="none" stroke="#2f7d4f" stroke-width="2.4"/>
  <path d="M971,41 l5,5 l9,-10" fill="none" stroke="#2f7d4f" stroke-width="2.4"/>
  <text x="978" y="82" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">4. Room scanner</text>
  <text x="978" y="109" text-anchor="middle" font-size="16" fill="#555">checks room id is an int</text>
  <text x="978" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">ParseIntPipe</text>

  <!-- Down arrows to Station 5 -->
  <line x1="414" y1="164" x2="414" y2="198" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arR)"/>
  <line x1="978" y1="164" x2="978" y2="198" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 4" marker-end="url(#arR)"/>

  <!-- Station 5 -->
  <rect x="16" y="204" width="1078" height="68" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="555" y="232" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">5. Incident Desk → ProblemFilter (RFC 9457)</text>
  <text x="555" y="258" text-anchor="middle" font-size="16" fill="#555">Every refusal (401, 400, 404, 409) is returned on one standard form stamped with the visitor's badge ID</text>
</svg>`;

/* SVG 2 (Slide 4): Toàn cảnh dây chuyền request NestJS mốc 3 + nhánh cắt ngắn 401. */
const pipelineSvg = () => `<svg viewBox="0 0 1110 306" width="1110" height="306" font-family="Arial">
  <defs>
    <marker id="pA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="pR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="pG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
  </defs>
  <!-- Top 5 pipeline boxes -->
  <rect x="14" y="18" width="186" height="98" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="107" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Middleware</text>
  <text x="107" y="73" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">RequestId</text>
  <text x="107" y="99" text-anchor="middle" font-size="16" fill="#555">sets req.id</text>
  <line x1="202" y1="67" x2="234" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#pA)"/>

  <rect x="238" y="18" width="186" height="98" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="331" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">2. Guard</text>
  <text x="331" y="73" text-anchor="middle" font-size="16" fill="#c0392b" font-weight="700">ApiKeyGuard</text>
  <text x="331" y="99" text-anchor="middle" font-size="16" fill="#555">APP_GUARD</text>
  <line x1="426" y1="67" x2="458" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#pA)"/>

  <rect x="462" y="18" width="186" height="98" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. Interceptor</text>
  <text x="555" y="73" text-anchor="middle" font-size="16" fill="#b85a2b" font-weight="700">Timing (pre)</text>
  <text x="555" y="99" text-anchor="middle" font-size="16" fill="#555">t0 = now()</text>
  <line x1="650" y1="67" x2="682" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#pA)"/>

  <rect x="686" y="18" width="186" height="98" rx="11" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="779" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">4. Pipe</text>
  <text x="779" y="73" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">ParseIntPipe</text>
  <text x="779" y="99" text-anchor="middle" font-size="16" fill="#555">'abc' → 400</text>
  <line x1="874" y1="67" x2="906" y2="67" stroke="#b85a2b" stroke-width="3" marker-end="url(#pA)"/>

  <rect x="910" y="18" width="186" height="98" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="1003" y="47" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">5. Handler</text>
  <text x="1003" y="73" text-anchor="middle" font-size="16" fill="#336791" font-weight="700">Controller</text>
  <text x="1003" y="99" text-anchor="middle" font-size="16" fill="#555">200 / 201 / err</text>

  <!-- Short-circuit from Guard (401) straight to ProblemFilter -->
  <line x1="331" y1="118" x2="331" y2="208" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5" marker-end="url(#pR)"/>
  <text x="318" y="160" text-anchor="end" font-size="16" font-weight="800" fill="#c0392b">401 Unauthorized</text>
  <text x="318" y="183" text-anchor="end" font-size="16" fill="#a52a1d">(bypasses Interceptor!)</text>

  <!-- Pipe 400 and Handler results flow into TimingInterceptor tap() -->
  <path d="M779,118 L779,208" stroke="#2f7d4f" stroke-width="2.8" marker-end="url(#pG)"/>
  <text x="768" y="168" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">400 error</text>
  <path d="M1003,118 L1003,208" stroke="#2f7d4f" stroke-width="2.8" marker-end="url(#pG)"/>
  <text x="990" y="168" text-anchor="end" font-size="16" font-weight="700" fill="#1f6b40">next / error</text>

  <!-- Bottom left: ProblemFilter -->
  <rect x="88" y="214" width="490" height="80" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="333" y="246" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">6. ProblemFilter (APP_FILTER)</text>
  <text x="333" y="274" text-anchor="middle" font-size="16" fill="#555">RFC 9457 problem+json · errorCode · requestId</text>

  <!-- Bottom right: TimingInterceptor post/error tap -->
  <rect x="706" y="214" width="390" height="80" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="901" y="246" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">TimingInterceptor tap()</text>
  <text x="901" y="274" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">{ id, action, status, ms }</text>

  <!-- Error arrow from tap() left to ProblemFilter -->
  <line x1="704" y1="254" x2="584" y2="254" stroke="#c0392b" stroke-width="3" marker-end="url(#pR)"/>
  <text x="644" y="242" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">on error</text>
</svg>`;

/* SVG 3 (Slide 6): Giải phẫu JSON lỗi RFC 9457 thực tế từ bài web. */
const rfc9457Svg = () => `<svg viewBox="0 0 1110 218" width="1110" height="218" font-family="Arial">
  <defs>
    <marker id="rfA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <!-- Dark JSON box -->
  <rect x="6" y="6" width="644" height="206" rx="11" fill="#1e1e1e"/>
  <rect x="6" y="34" width="644" height="25" fill="#ffd54f" opacity=".18"/>
  <rect x="6" y="160" width="644" height="25" fill="#4ec9b0" opacity=".18"/>
  <g font-family="Menlo,monospace" font-size="16" fill="#d4d4d4">
    <text x="20" y="28">{</text>
    <text x="38" y="53"><tspan fill="#9cdcfe">"type"</tspan>: <tspan fill="#ce9178">"https://lab-booking.example/errors/ROOM_NOT_FOUND"</tspan>,</text>
    <text x="38" y="78"><tspan fill="#9cdcfe">"title"</tspan>: <tspan fill="#ce9178">"NotFoundException"</tspan>,</text>
    <text x="38" y="103"><tspan fill="#9cdcfe">"status"</tspan>: <tspan fill="#b5cea8">404</tspan>,</text>
    <text x="38" y="128"><tspan fill="#9cdcfe">"detail"</tspan>: <tspan fill="#ce9178">"Room 9 not found"</tspan>,</text>
    <text x="38" y="153"><tspan fill="#9cdcfe">"instance"</tspan>: <tspan fill="#ce9178">"/rooms/9"</tspan>,</text>
    <text x="38" y="178"><tspan fill="#9cdcfe">"requestId"</tspan>: <tspan fill="#ce9178">"c2bab267-82ce-4b95-819e-dcd68cfefd33"</tspan></text>
    <text x="20" y="202">}</text>
  </g>
  <!-- Callouts on the right -->
  <line x1="652" y1="46" x2="684" y2="46" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#rfA)"/>
  <rect x="690" y="12" width="414" height="60" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.2"/>
  <text x="708" y="37" font-size="18" font-weight="800" fill="#b85a2b">Stable errorCode (Nest 12)</text>
  <text x="708" y="61" font-size="16" fill="#555">Clients match code, never fragile text</text>

  <line x1="652" y1="126" x2="684" y2="112" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#rfA)"/>
  <rect x="690" y="82" width="414" height="58" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="708" y="106" font-size="18" font-weight="800" fill="#245077">Safe detail + instance</text>
  <text x="708" y="129" font-size="16" fill="#555">Clear message; 500 hides stack traces</text>

  <line x1="652" y1="173" x2="684" y2="178" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#rfA)"/>
  <rect x="690" y="150" width="414" height="60" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="708" y="175" font-size="18" font-weight="800" fill="#1f6b40">Correlated requestId</text>
  <text x="708" y="199" font-size="16" fill="#555">Matches X-Request-Id &amp; server log line</text>
</svg>`;

/* SVG 4 (Slide 9): Hai nguyên tắc bảo mật — Fail-closed & timingSafeEqual. */
const securitySvg = () => `<svg viewBox="0 0 1110 214" width="1110" height="214" font-family="Arial">
  <!-- Left card: Fail-open vs Fail-closed -->
  <rect x="4" y="4" width="538" height="206" rx="12" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="273" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#b85a2b">Missing API_KEYS: fail-open vs fail-closed</text>
  <rect x="20" y="48" width="506" height="68" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="36" y="75" font-size="17" font-weight="800" fill="#a52a1d">✗ Fail-open (silent empty key list)</text>
  <text x="36" y="101" font-size="16" fill="#555">Server boots anyway → looks guarded, actually exposed</text>
  <rect x="20" y="128" width="506" height="68" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="36" y="155" font-size="17" font-weight="800" fill="#1f6b40">✓ Fail-closed (throw in constructor)</text>
  <text x="36" y="181" font-size="16" fill="#555">Process exits with code 1 → misconfig caught at deploy</text>

  <!-- Right card: === vs timingSafeEqual -->
  <rect x="568" y="4" width="538" height="206" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="837" y="34" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Comparing keys: === vs timingSafeEqual</text>
  <rect x="584" y="48" width="506" height="68" rx="9" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="600" y="75" font-size="17" font-weight="800" fill="#a52a1d">✗ key === input (exits on first wrong byte)</text>
  <text x="600" y="101" font-size="16" fill="#555">Microsecond timing side-channel leaks key prefix</text>
  <rect x="584" y="128" width="506" height="68" rx="9" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="600" y="155" font-size="17" font-weight="800" fill="#1f6b40">✓ timingSafeEqual(Buffer.from(k), gui)</text>
  <text x="600" y="181" font-size="16" fill="#555">Check equal length first, then scan all bytes evenly</text>
</svg>`;

/* SVG 5 (Slide 10): Chồng 4 lớp toàn cục trong AppModule (cột phải trong two r64). */
const appModuleStack = () => `<svg viewBox="0 0 430 338" width="430" height="338" font-family="Arial">
  <defs>
    <marker id="stA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
  </defs>
  <rect x="6" y="4" width="418" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="215" y="31" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. RequestIdMiddleware</text>
  <text x="215" y="56" text-anchor="middle" font-size="16" fill="#555">configure() → forRoutes('{*path}')</text>
  <line x1="215" y1="70" x2="215" y2="90" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#stA)"/>

  <rect x="6" y="94" width="418" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="215" y="121" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">2. ApiKeyGuard</text>
  <text x="215" y="146" text-anchor="middle" font-size="16" fill="#555">provide: APP_GUARD (needs Reflector)</text>
  <line x1="215" y1="160" x2="215" y2="180" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#stA)"/>

  <rect x="6" y="184" width="418" height="64" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="215" y="211" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">3. TimingInterceptor</text>
  <text x="215" y="236" text-anchor="middle" font-size="16" fill="#555">provide: APP_INTERCEPTOR</text>
  <line x1="215" y1="250" x2="215" y2="270" stroke="#b85a2b" stroke-width="2.8" marker-end="url(#stA)"/>

  <rect x="6" y="274" width="418" height="60" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="215" y="300" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">4. ProblemFilter</text>
  <text x="215" y="324" text-anchor="middle" font-size="16" fill="#555">provide: APP_FILTER (RFC 9457)</text>
</svg>`;

/* SVG 6 (Slide 13): Vì sao 400/404/201/409 có dòng log JSON còn 401 thì không. */
const logVs401Svg = () => `<svg viewBox="0 0 1110 202" width="1110" height="202" font-family="Arial">
  <defs>
    <marker id="lgG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="lgR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <!-- Row 1: Logged calls -->
  <rect x="6" y="8" width="186" height="64" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.2"/>
  <text x="99" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Logged (4 calls)</text>
  <text x="99" y="58" text-anchor="middle" font-size="16" fill="#555">400·404·201·409</text>
  <line x1="194" y1="40" x2="222" y2="40" stroke="#2f7d4f" stroke-width="2.8" marker-end="url(#lgG)"/>

  <rect x="228" y="8" width="166" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="311" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Guard ✓</text>
  <text x="311" y="58" text-anchor="middle" font-size="16" fill="#555">@Public or key</text>
  <line x1="396" y1="40" x2="424" y2="40" stroke="#2f7d4f" stroke-width="2.8" marker-end="url(#lgG)"/>

  <rect x="430" y="8" width="252" height="64" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="556" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">TimingInterceptor</text>
  <text x="556" y="58" text-anchor="middle" font-size="16" font-weight="700" fill="#2f7d4f">✓ emits JSON log line</text>
  <line x1="684" y1="40" x2="712" y2="40" stroke="#2f7d4f" stroke-width="2.8" marker-end="url(#lgG)"/>

  <rect x="718" y="8" width="164" height="64" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.2"/>
  <text x="800" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Pipe/Handler</text>
  <text x="800" y="58" text-anchor="middle" font-size="16" fill="#555">runs &amp; returns</text>
  <line x1="884" y1="40" x2="912" y2="40" stroke="#2f7d4f" stroke-width="2.8" marker-end="url(#lgG)"/>

  <rect x="918" y="8" width="184" height="64" rx="10" fill="#fffaf5" stroke="#b85a2b" stroke-width="2.2"/>
  <text x="1010" y="34" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Client reply</text>
  <text x="1010" y="58" text-anchor="middle" font-size="16" fill="#555">JSON or Filter</text>

  <!-- Row 2: 401 bypass -->
  <rect x="6" y="92" width="186" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.2"/>
  <text x="99" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Unlogged (1 call)</text>
  <text x="99" y="142" text-anchor="middle" font-size="16" fill="#a52a1d">401 no key</text>
  <line x1="194" y1="124" x2="222" y2="124" stroke="#c0392b" stroke-width="2.8" marker-end="url(#lgR)"/>

  <rect x="228" y="92" width="166" height="64" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="311" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Guard ✗</text>
  <text x="311" y="142" text-anchor="middle" font-size="16" fill="#a52a1d">throws 401</text>

  <!-- Skipped interceptor box (faded) -->
  <rect x="430" y="92" width="252" height="64" rx="10" fill="#f5f5f5" stroke="#999" stroke-width="2" stroke-dasharray="6 4" opacity=".65"/>
  <text x="556" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#777">TimingInterceptor</text>
  <text x="556" y="142" text-anchor="middle" font-size="16" font-weight="700" fill="#c0392b">✗ never reached</text>

  <rect x="854" y="92" width="248" height="64" rx="10" fill="#fffaf5" stroke="#c0392b" stroke-width="2.5"/>
  <text x="978" y="118" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">ProblemFilter (401)</text>
  <text x="978" y="142" text-anchor="middle" font-size="16" fill="#555">returns problem+json + id</text>

  <!-- Bypass red dashed path underneath -->
  <path d="M311,158 V186 H978 V162" fill="none" stroke="#c0392b" stroke-width="2.8" stroke-dasharray="7 5" marker-end="url(#lgR)"/>
  <rect x="470" y="173" width="320" height="24" rx="4" fill="#fff"/>
  <text x="630" y="191" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">guard rejects before interceptor runs</text>
</svg>`;

/* SVG 7 (Slide 14): Vì sao test đơn vị cũ bị đỏ khi thêm APP_GUARD vào AppModule. */
const testTrapSvg = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <defs>
    <marker id="trA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="16" width="268" height="96" rx="11" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="140" y="54" text-anchor="middle" font-size="16" font-weight="800" font-family="Menlo,monospace" fill="#245077">bookings.service.spec.ts</text>
  <text x="140" y="86" text-anchor="middle" font-size="16" fill="#555">unit test (no API_KEYS set)</text>
  <line x1="276" y1="64" x2="308" y2="64" stroke="#c0392b" stroke-width="3" marker-end="url(#trA)"/>

  <rect x="314" y="16" width="212" height="96" rx="11" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="420" y="54" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">imports: [AppModule]</text>
  <text x="420" y="86" text-anchor="middle" font-size="16" fill="#555">boots entire app</text>
  <line x1="528" y1="64" x2="560" y2="64" stroke="#c0392b" stroke-width="3" marker-end="url(#trA)"/>

  <rect x="566" y="16" width="224" height="96" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="678" y="54" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">APP_GUARD boots</text>
  <text x="678" y="86" text-anchor="middle" font-size="16" fill="#555">new ApiKeyGuard()</text>
  <line x1="792" y1="64" x2="824" y2="64" stroke="#c0392b" stroke-width="3" marker-end="url(#trA)"/>

  <rect x="830" y="16" width="274" height="96" rx="11" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="967" y="54" text-anchor="middle" font-size="17" font-weight="800" fill="#c0392b">✗ Crashes at compile()</text>
  <text x="967" y="86" text-anchor="middle" font-size="16" fill="#a52a1d">Error: API_KEYS trống</text>
</svg>`;

/* Các icon SVG nét mảnh cho icards. */
const icoShield = iconSvg('<path d="M12 3l8 4v5c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V7l8-4z"/><path d="M9 12l2 2 4-4"/>', '#c0392b', 40);
const icoTag = iconSvg('<path d="M4 7h16v10H4z"/><circle cx="9" cy="12" r="2"/><path d="M14 10h4M14 14h3"/>', '#336791', 40);
const icoClock = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', '#e08a1e', 40);
const icoCode = iconSvg('<path d="M8 9l-3 3 3 3M16 9l3 3-3 3M13 7l-2 10"/>', '#2f7d4f', 40);
const icoFilter = iconSvg('<path d="M3 5h18l-7 8v5l-4 2v-7L3 5z"/>', '#b85a2b', 40);
const icoCheck = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>', '#2f7d4f', 40);
const icoBug = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>', '#c0392b', 40);
const icoUnlock = iconSvg('<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/>', '#e08a1e', 40);
const icoEyeOff = iconSvg('<path d="M3 3l18 18"/><path d="M10.6 10.6a3 3 0 0 0 4.2 4.2"/><path d="M4 12s3-6 8-6c1.5 0 2.9.5 4.1 1.3M20 12s-3 6-8 6c-1.5 0-2.9-.5-4.1-1.3"/>', '#336791', 40);

export const slides = lamDeck({ chuong: 'Chapter 3 — The request pipeline', bai: '3.8' }, [
  /* 1 — Bìa */
  {
    cover: true,
    t: 'Milestone 3: a pipeline<br>you can operate',
    sub: 'Errors in one format, JSON logging with requestId,<br>a fail-closed guard, typed params &amp; e2e tests.',
  },

  /* 2 — Mục tiêu & 6 bước của mốc 3 */
  {
    t: 'Six upgrades in Project Milestone 3',
    body: `
${icards([
  [icoTag, '1. RequestId & ProblemFilter', `Copy both from lab 3.7 into ${c('src/common/')}; bind ${c('APP_FILTER')} &amp; ${c("'{*path}'")}.`],
  [icoCode, '2. Stable errorCode (Nest 12)', `Give every domain exception a stable ${c('errorCode')} and list it in README.`],
  [icoClock, '3. TimingInterceptor', `Log one JSON line per handler call: ${c('id')}, ${c('action')}, ${c('status')}, ${c('ms')}.`],
  [icoShield, '4. Fail-closed ApiKeyGuard', `Register via ${c('APP_GUARD')}; open reads with ${c('@Public()')}; refuse boot if empty.`],
  [icoFilter, '5. ParseIntPipe everywhere', `Replace every ${c('+id')} / ${c('Number(id)')} with ${c('ParseIntPipe')} or ${c('ParseUUIDPipe')}.`],
  [icoCheck, '6. Pipeline e2e + green tests', `Add ${c('pipeline.e2e.spec.ts')}, keep old unit tests green, then commit.`],
], 2, { fs: 18 })}
${box('Goal of Milestone 3', 'Milestone 2 gave your project clean module boundaries. Milestone 3 gives it the <b>operational basics</b> — applied to <b>lab-booking</b> here; apply the same 6 steps to your own topic.', 'lam')}`,
  },

  /* 3 — Ví dụ đời thường trước, định nghĩa sau */
  {
    t: 'Everyday example first: a secure lab building',
    body: `
${labBuilding()}
<p style="font-size:22px;margin:0">Think of your HTTP API like a university lab building: before anyone touches a room, every visitor passes the same <b>five checkpoints</b> — never left to each room to improvise.</p>
${two(
  box('Closed by default', 'Every lab door is <b>locked unless marked open</b> (like the public lobby). Adding a new room never forgets the lock.', 'xanh'),
  box('One paper trail', 'The visitor badge ID stamped at the entrance appears on <b>both the entry log and any incident slip</b>.', 'lam'),
)}`,
  },

  /* 4 — Kiến trúc dây chuyền request đầy đủ */
  {
    t: 'The Milestone 3 request pipeline',
    body: `
${pipelineSvg()}
${two(
  box('Execution order is fixed by NestJS', 'Middleware → Guard → Interceptor (before) → Pipe → Handler → Interceptor (after/error) → Exception Filter.', 'lam'),
  box('Spot the short-circuit', 'When <b>ApiKeyGuard</b> throws <b>401</b>, the request jumps straight to <b>ProblemFilter</b> — it never enters <b>TimingInterceptor</b>.', 'do2'),
)}`,
  },

  /* 5 — Trước (mốc 2): 3 vấn đề thực tế */
  {
    t: 'Before (Milestone 2): three operational blind spots',
    body: `
${term(`$ export API_KEY=admin-7c1e
$ curl localhost:3000/rooms/abc
{"message":"Room abc not found","error":"Not Found","statusCode":404}
$ curl localhost:3000/rooms/9
{"message":"Room 9 not found","error":"Not Found","statusCode":404}
$ curl -XPOST localhost:3000/bookings -H 'content-type: application/json' -d '{"roomId":1,…}'
{"id":1,"roomId":1,"studentId":"SE170001","start":"2027-01-05T07:30:00+07:00",…}
$ curl -XPOST localhost:3000/bookings -H "x-api-key: $API_KEY" …
{"message":"trùng lịch #1","error":"Conflict","statusCode":409}
## log server`, { sm: true, hl: [3, 7, 10], title: 'before · milestone 2 (lab-booking)' })}
${icards([
  [icoBug, '404 for /rooms/abc', `${c("+'abc'")} becomes ${c('NaN')}: a client typo disguised as missing data.`],
  [icoUnlock, 'Wide-open POST', 'Anyone can create bookings with zero credentials or API key.'],
  [icoEyeOff, 'Empty server log', 'Zero log lines, zero timing, zero requestId to trace incidents.'],
], 3, { fs: 18 })}
${box('Why a shared pipeline matters', 'Without a global pipeline, every new controller repeats the same blind spots: bad params mask as <b>404</b>, write routes stay wide open, and production incidents leave zero trace.', 'do2')}`,
  },

  /* 6 — Bước 1–2: RFC 9457 & stable errorCode */
  {
    t: 'Steps 1–2: RFC 9457 shape & stable errorCode',
    body: `
${rfc9457Svg()}
${bang(
  ['errorCode (Nest 12)', 'HTTP', 'When thrown', 'Documented in README'],
  [
    [c('ROOM_NOT_FOUND'), '<b>404</b>', 'Room id does not exist', 'RoomsController (findOne, update, remove)'],
    [c('BOOKING_CONFLICT'), '<b>409</b>', 'Time slot overlaps existing booking', 'BookingsService (create)'],
    [c('BOOKING_IN_PAST'), '<b>400</b>', 'Booking starts before Clock.now()', 'BookingsService (create)'],
  ],
  { crit: true, co: 19 },
)}`,
  },

  /* 7 — Bước 3: TimingInterceptor */
  {
    t: 'Step 3: TimingInterceptor — one JSON line per call',
    body: `
${ts(`@Injectable() export class TimingInterceptor implements NestInterceptor {
  private log = new Logger('HTTP');
  intercept(ctx: ExecutionContext, next: CallHandler) {
    const req = ctx.switchToHttp().getRequest(), t0 = performance.now();
    const ghi = (status: number) => this.log.log(JSON.stringify({
      id: req.id, action: \`\${ctx.getClass().name}.\${ctx.getHandler().name}\`,
      status, ms: +(performance.now() - t0).toFixed(1),
    }));
    return next.handle().pipe(tap({
      next: () => ghi(ctx.switchToHttp().getResponse().statusCode),
      error: (e) => ghi(e instanceof HttpException ? e.getStatus() : 500),
    }));
  }
}`, { sm: true, hl: [5, 6, 7, 10, 11] })}
${two(
  box('RxJS tap({ next, error })', `Observes both success and thrown errors without changing the response. Non-${c('HttpException')} bugs log as <b>500</b>.`, 'lam'),
  box('Structured JSON + req.id', `One line per handler call with ${c('id')}, ${c('action')}, ${c('status')}, ${c('ms')} — grep any user's ${c('requestId')} in seconds.`, 'xanh'),
)}`,
  },

  /* 8 — Bước 4: ApiKeyGuard + @Public() */
  {
    t: 'Step 4: ApiKeyGuard — closed by default + @Public()',
    body: `
${ts(`export const Public = Reflector.createDecorator<boolean>({ transform: () => true });
@Injectable() export class ApiKeyGuard implements CanActivate {
  private readonly khoa = (process.env.API_KEYS ?? '').split(',').filter(Boolean);
  constructor(private readonly reflector: Reflector) {
    if (this.khoa.length === 0) throw new Error('API_KEYS trống — từ chối khởi động thay vì mở toang API');
  }
  canActivate(ctx: ExecutionContext) {
    if (this.reflector.getAllAndOverride(Public, [ctx.getHandler(), ctx.getClass()])) return true;
    const gui = Buffer.from(ctx.switchToHttp().getRequest().header('x-api-key') ?? '');
    if (this.khoa.some((k) => k.length === gui.length &&
        timingSafeEqual(Buffer.from(k), gui))) return true;
    throw new UnauthorizedException('Thiếu hoặc sai x-api-key');
  }
}`, { sm: true, hl: [1, 5, 8, 10, 11] })}
${two(
  box('Default-deny via APP_GUARD', `Every route requires ${c('x-api-key')} unless explicitly marked ${c('@Public()')} on handler or controller class.`, 'lam'),
  box('Temporary by design', 'Milestone 3 uses shared admin keys from env. <b>Chapter 7</b> replaces this guard with <b>JWT + roles</b>.', 'xanh'),
)}`,
  },

  /* 9 — Bảo mật: Fail-closed & timingSafeEqual */
  {
    t: 'Security mindset: fail-closed boot & timingSafeEqual',
    body: `
${securitySvg()}
${term(`[Nest] ERROR [ExceptionHandler] Error: API_KEYS trống — từ chối khởi động thay vì mở toang API
exit 1`, { sm: true, hl: [1, 2], title: 'started without API_KEYS' })}
${box('Security rule', 'A guard that silently allows everything when misconfigured is <b>worse than no guard</b> — it looks protected while leaving the API wide open.', 'do2')}`,
  },

  /* 10 — Gắn dây chuyền vào AppModule */
  {
    t: 'Wiring the full pipeline in AppModule',
    body: `
${two(
  ts(`@Module({
  imports: [ClockModule, RoomsModule, BookingsModule],
  providers: [
    { provide: APP_GUARD, useClass: ApiKeyGuard },
    { provide: APP_INTERCEPTOR, useClass: TimingInterceptor },
    { provide: APP_FILTER, useClass: ProblemFilter },
  ],
})
export class AppModule implements NestModule {
  configure(c: MiddlewareConsumer) {
    c.apply(RequestIdMiddleware).forRoutes('{*path}');
  }
}`, { sm: true, hl: [4, 5, 6, 11] }),
  appModuleStack(),
  'r64',
)}
${box('Why APP_GUARD / APP_INTERCEPTOR / APP_FILTER instead of app.useGlobal*()', `Registering via module tokens puts them inside Nest's DI container (so ${c('ApiKeyGuard')} gets ${c('Reflector')}) and makes e2e tests inherit the exact same pipeline from ${c('AppModule')}.`, 'lam')}`,
  },

  /* 11 — Bước 5: ParseIntPipe, @Public() và errorCode trong RoomsController */
  {
    t: 'Step 5: ParseIntPipe, @Public() & errorCode',
    body: `
${vsd(
  ts(`@Get(':id')
findOne(@Param('id') id: string) {
  const room = this.roomsService.findOne(+id);
  if (!room) throw new NotFoundException(
    \`Room \${id} not found\`);
  return room;
}`, { sm: true, hl: [2, 3] }),
  ts(`@Get(':id') @Public()
findOne(@Param('id', ParseIntPipe) id: number) {
  const room = this.roomsService.findOne(id);
  if (!room) throw new NotFoundException(
    \`Room \${id} not found\`,
    { errorCode: 'ROOM_NOT_FOUND' });
  return room;
}`, { sm: true, hl: [1, 2, 6] }),
  '✗ Milestone 2 (+id → NaN → 404)',
  '✓ Milestone 3 (ParseIntPipe + errorCode)',
)}
${bang(
  ['RoomsController route', 'Access', 'Pipe & errorCode'],
  [
    [c('GET /rooms'), `<span class="xanh">${c('@Public()')}</span>`, 'Open read — anyone can list rooms'],
    [c('GET /rooms/:id'), `<span class="xanh">${c('@Public()')}</span>`, `${c('ParseIntPipe')} → 400 on bad id · ${c('ROOM_NOT_FOUND')} (404)`],
    [c('PATCH /rooms/:id'), `<span class="do">x-api-key</span>`, `${c('ParseIntPipe')} · ${c('ROOM_NOT_FOUND')} (404)`],
    [c('DELETE /rooms/:id'), `<span class="do">x-api-key</span>`, `${c('ParseIntPipe')} · 204 or ${c('ROOM_NOT_FOUND')} (404)`],
  ],
  { crit: true, co: 18 },
)}`,
  },

  /* 12 — Sau (mốc 3): Output curl thực tế */
  {
    t: 'After (Milestone 3): verified curl responses',
    body: `
${term(`$ curl localhost:3000/rooms/abc
{"type":"https://lab-booking.example/errors/400","title":"BadRequestException","status":400,
 "detail":"Validation failed (numeric string is expected)","requestId":"18424f85-8d2f-…"}
$ curl localhost:3000/rooms/9
{"type":"https://lab-booking.example/errors/ROOM_NOT_FOUND","status":404,
 "detail":"Room 9 not found","instance":"/rooms/9","requestId":"c2bab267-82ce-…"}
$ curl -XPOST localhost:3000/bookings -H 'content-type: application/json' -d '{"roomId":1,…}'
{"type":"https://lab-booking.example/errors/401","status":401,
 "detail":"Thiếu hoặc sai x-api-key","instance":"/bookings","requestId":"bea7b1e6-a00a-…"}
$ curl -XPOST localhost:3000/bookings -H "x-api-key: $API_KEY" …   # duplicate
{"type":"https://lab-booking.example/errors/BOOKING_CONFLICT","status":409,
 "detail":"trùng lịch #1","instance":"/bookings","requestId":"4148fcde-5c1d-…"}`, { sm: true, hl: [2, 5, 8, 11], title: 'after · milestone 3 (lab-booking)' })}
${bang(
  ['Request', 'Milestone 2 (before)', 'Milestone 3 (after)'],
  [
    [c('GET /rooms/abc'), '<span class="do">404</span> "Room abc not found"', '<span class="xanh">400</span> Validation failed + requestId'],
    [c('POST /bookings') + ' (no key)', '<span class="do">201</span> Created wide open!', '<span class="xanh">401</span> Thiếu hoặc sai x-api-key'],
    [c('POST /bookings') + ' (dup + key)', '409 generic JSON', `<span class="xanh">409</span> ${c('BOOKING_CONFLICT')} + requestId`],
  ],
  { crit: true, co: 18 },
)}`,
  },

  /* 13 — Server logs & vì sao 401 không có dòng log */
  {
    t: 'Server JSON logs — and why 401 has no log line',
    body: `
${term(`## log server
[Nest] LOG [HTTP] {"id":"18424f85-…-5777200c1c5c","action":"RoomsController.findOne","status":400,"ms":0.6}
[Nest] LOG [HTTP] {"id":"c2bab267-…-dcd68cfefd33","action":"RoomsController.findOne","status":404,"ms":0.3}
[Nest] LOG [HTTP] {"id":"add2784e-…-34264024d725","action":"BookingsController.create","status":201,"ms":0.2}
[Nest] LOG [HTTP] {"id":"4148fcde-…-6b92aa65eab5","action":"BookingsController.create","status":409,"ms":0.2}`, { sm: true, hl: [2, 3, 4, 5], title: 'server log · 5 requests, 4 JSON lines' })}
${logVs401Svg()}
${box('Expected behavior (Lesson 3.6)', `Notice <b>401 has no log line</b>: ${c('ApiKeyGuard')} rejected it before ${c('TimingInterceptor')} ran. If your project must log denied requests too, use the <b>Lab 3.7 extra exercise</b>.`, 'lam')}`,
  },

  /* 14 — Bẫy: test cũ chuyển đỏ */
  {
    t: 'The trap: old unit tests turned red!',
    body: `
${term(` × src/bookings/bookings.service.spec.ts > BookingsService (đồng hồ cố định) > 8:00 … 13ms
 × src/bookings/bookings.service.spec.ts > BookingsService (đồng hồ cố định) > hai lịch … 3ms
 ✓ src/common/pipeline.e2e.spec.ts > Mốc 3 … > xem phòng không cần khoá (@Public) 27ms
 ✓ src/common/pipeline.e2e.spec.ts > Mốc 3 … > id không phải số ⇒ 400 problem+json 7ms
 ✓ src/common/pipeline.e2e.spec.ts > Mốc 3 … > đặt lịch thiếu khoá ⇒ 401 9ms
 ✓ src/common/pipeline.e2e.spec.ts > Mốc 3 … > đặt trùng ⇒ 409 với mã BOOKING_CONFLICT 7ms
Error: API_KEYS trống — từ chối khởi động thay vì mở toang API
      Tests  2 failed | 4 passed (6)`, { sm: true, hl: [1, 2, 7, 8], title: 'vitest · after adding APP_GUARD' })}
${testTrapSvg()}
${box('Fix the test, NOT the guard', `The Milestone 2 unit test built the <i>whole</i> ${c('AppModule')} just to grab ${c('BookingsService')}. Never weaken ${c('ApiKeyGuard')} to pass an overly broad unit test.`, 'do2')}`,
  },

  /* 15 — Sửa test đơn vị: thu hẹp TestingModule */
  {
    t: 'Fixing the unit test: import only what the service needs',
    body: `
${vsd(
  ts(`// bookings.service.spec.ts (before)
const m = await Test.createTestingModule({
  imports: [AppModule],
})
  .overrideProvider(Clock).useValue({
    now: () =>
      new Date('2026-12-01T08:00:00+07:00'),
  })
  .compile();`, { sm: true, hl: [3] }),
  ts(`// bookings.service.spec.ts (after)
const m = await Test.createTestingModule({
  imports: [ClockModule, BookingsModule],
})
  .overrideProvider(Clock).useValue({
    now: () =>
      new Date('2026-12-01T08:00:00+07:00'),
  })
  .compile();`, { sm: true, hl: [3] }),
  '✗ Wrong — pulls global guard/filter in',
  '✓ Right — narrow module imports',
)}
${two(
  box('Unit test scope', `Imports only ${c('ClockModule')} + ${c('BookingsModule')}: tests booking business rules fast with zero HTTP or guard coupling.`, 'xanh'),
  box('E2E test scope', `Imports full ${c('AppModule')} with ${c('supertest')}: verifies middleware, guard, pipe, interceptor &amp; filter end to end.`, 'lam'),
)}`,
  },

  /* 16 — Bước 6: Test e2e dây chuyền request */
  {
    t: 'Step 6: E2E test for the request pipeline',
    body: `
${ts(`process.env.API_KEYS = 'test-key';
const { AppModule } = await import('../app.module.js'); // read API_KEYS AFTER setting it
// beforeAll: Test.createTestingModule({ imports: [AppModule] })… await app.init();
it('xem phòng không cần khoá (@Public)', () => http().get('/rooms').expect(200));
it('id không phải số ⇒ 400 problem+json', async () => {
  const r = await http().get('/rooms/abc').expect(400);
  expect(r.headers['content-type']).toMatch(/problem\\+json/);
  expect(r.body.requestId).toBe(r.headers['x-request-id']);
});
it('đặt lịch thiếu khoá ⇒ 401', () => http().post('/bookings').send(B).expect(401));
it('đặt trùng ⇒ 409 với mã BOOKING_CONFLICT', async () => { /* 201 then 409 */ });`, { sm: true, hl: [1, 2, 7, 8] })}
${term(` ✓ src/bookings/bookings.service.spec.ts > BookingsService (đồng hồ cố định) > … (2 passed)
 ✓ src/common/pipeline.e2e.spec.ts > Mốc 3 — dây chuyền request của lab-booking > … (4 passed)
      Tests  6 passed (6)`, { sm: true, hl: [3], title: 'vitest · all 6 tests green' })}
${box('Why dynamic await import()?', `Static ${c('import')} declarations are hoisted and evaluated before top-level code. Dynamic ${c('await import')} guarantees ${c('process.env.API_KEYS')} is set before ${c('ApiKeyGuard')} reads it.`, 'lam')}`,
  },

  /* 17 — Tài liệu README & Tự kiểm trước khi commit */
  {
    t: 'Document in README & self-check before committing',
    body: `
${bang(
  ['Layer', 'Component', 'Registered in'],
  [
    ['middleware', c('RequestIdMiddleware'), c("AppModule.configure('{*path}')")],
    ['guard', `${c('ApiKeyGuard')} <i>(temp → Ch 7 JWT)</i>`, `${c('APP_GUARD')} — deny by default, open with ${c('@Public()')}`],
    ['interceptor', `${c('TimingInterceptor')} <i>(JSON log)</i>`, c('APP_INTERCEPTOR')],
    ['filter', `${c('ProblemFilter')} <i>(RFC 9457)</i>`, c('APP_FILTER')],
  ],
  { crit: true, co: 17, cap: 'README.md — Request pipeline (Milestone 3)' },
)}
${two(
  box('Pre-commit self-check', `<ul style="font-size:18px;gap:3px;margin:4px 0 0">
<li>Every error shares one RFC 9457 shape + ${c('requestId')}</li>
<li>500 exposes <b>zero</b> internal stack or details</li>
<li>A new undecorated controller returns <b>401</b></li>
<li>App refuses to start without ${c('API_KEYS')}</li>
<li>Zero ${c('+id')} left: ${c('grep -rn "(+" src/')}</li>
<li>All tests green (old unit + new e2e)</li>
</ul>`, 'xanh'),
  cot(
    box('Also list in README', `<p style="font-size:18px;margin:0"><b>Error codes:</b> ${c('ROOM_NOT_FOUND')} (404) · ${c('BOOKING_CONFLICT')} (409) · ${c('BOOKING_IN_PAST')} (400)<br><b>Env:</b> ${c('API_KEYS=key1,key2')} (empty ⇒ refuse boot)<br><b>Public routes:</b> ${c('GET /rooms')}, ${c('GET /rooms/:id')}</p>`, 'lam'),
    box('Commit message', `<p style="font-size:18px;margin:0">${c('feat: dây chuyền request — lỗi, log, guard (mốc 3)')}</p>`, ''),
  ),
)}`,
  },

  /* 18 — Bài tập nhỏ + lời giải */
  {
    t: 'Exercise: diagnose three Milestone 3 surprises',
    body: `
<p style="font-size:21px;margin:0">A teammate finished Milestone 3 on their own project (<b>events-booking</b>) and hit three surprises. For each one: <b>bug</b> or <b>expected behavior</b> — and how to fix any bug?</p>
${steps([
  `${c('GET /events/abc')} still returns <b>404 "Event abc not found"</b> instead of <b>400</b>.`,
  `A rejected ${c('POST /events')} (<b>401</b>) does not appear in ${c('[HTTP]')} JSON logs.`,
  `Old unit tests in ${c('events.service.spec.ts')} crash with ${c('Error: API_KEYS trống')}.`,
])}
${box('Solution', `<ul style="font-size:19px;gap:5px;margin:4px 0 0">
<li><b>1) Bug:</b> controller still converts id with ${c('+id')} / ${c('Number(id)')}. Replace with ${c("@Param('id', ParseIntPipe)")} (run <span style="white-space:nowrap">${c('grep -rn "(+" src/')}</span> to catch every site).</li>
<li><b>2) Expected:</b> ${c('ApiKeyGuard')} runs <i>before</i> ${c('TimingInterceptor')}. To log 401 denials too, follow the Lab 3.7 extra exercise.</li>
<li><b>3) Bug in test:</b> ${c('events.service.spec.ts')} imports ${c('AppModule')}. Change it to import only ${c('EventsModule')} (+ its dependencies); do <b>not</b> weaken the guard.</li>
</ul>`, 'xanh')}`,
  },

  /* 19 — Tự kiểm 3 câu */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
${steps([
  `Why does ${c('ApiKeyGuard')} throw in its constructor when ${c('API_KEYS')} is empty instead of letting requests through?`,
  `Why did ${c('bookings.service.spec.ts')} turn red after adding ${c('APP_GUARD')} — and where does the fix belong?`,
  `Why does ${c('pipeline.e2e.spec.ts')} use dynamic ${c("await import('../app.module.js')")} after setting ${c('process.env.API_KEYS')}?`,
])}
${box('Answers', `<p style="font-size:20px;margin:0;line-height:1.42"><b>1)</b> Fail-closed: a silently disabled guard looks protected while leaving the API open; crashing with <b>exit 1</b> catches misconfiguration at startup. <b>2)</b> It imported the whole ${c('AppModule')}; fix the unit test to import only ${c('ClockModule')} + ${c('BookingsModule')}, never weaken the guard. <b>3)</b> Static imports are hoisted before top-level code runs, so dynamic import ensures ${c('API_KEYS')} exists before ${c('AppModule')} / ${c('ApiKeyGuard')} is evaluated.</p>`, 'xanh')}`,
  },

  /* 20 — Tóm tắt + bài tiếp theo */
  {
    t: 'Summary & what comes next',
    body: `
${flow([
  { t: 'Middleware', s: 'RequestId · {*path}', mau: '#336791' },
  { t: 'Guard', s: 'ApiKey · @Public()', mau: '#c0392b' },
  { t: 'Interceptor', s: 'JSON log · ms', mau: '#e08a1e' },
  { t: 'Filter + Pipes', s: 'RFC 9457 · ParseInt', mau: '#2f7d4f' },
], { h: 132, fs: 20 })}
<ul style="font-size:22px">
<li><b>One error contract</b> (RFC 9457) with stable Nest 12 ${c('errorCode')}s and ${c('requestId')}</li>
<li><b>One JSON log line</b> per handler call (${c('id')}, ${c('action')}, ${c('status')}, ${c('ms')}); 401 short-circuits before interceptor</li>
<li><b>Default-deny + fail-closed</b> ${c('ApiKeyGuard')} using ${c('timingSafeEqual')} — zero ${c('+id')} left</li>
<li><b>Clean test boundaries</b>: narrow imports for unit tests, full ${c('AppModule')} + ${c('supertest')} for e2e</li>
</ul>
${box('Next in your project roadmap', `<b>Chapter 7</b> replaces the temporary ${c('ApiKeyGuard')} with full <b>JWT authentication + roles</b>. Review all 11 milestones and the 100-point rubric in <b>NestJS 0.2 — The Course Project</b>.`, 'lam')}`,
  },
]);
