/**
 * sb-04-1 — Spring Boot · Chapter 4 · Lesson 4.1 "@RestController and request mapping" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html. Output chạy thật trên Spring Boot 4.1.2 / Framework 7.0.10 / Tomcat 11.0.27 & Express 5.3.0 (19/11/2026).
 */
import { lamDeck, java, js, term, bang, two, cot, box, steps, cards, icards, iconSvg, vsd, c, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-04-1',
  code: 'SB 4.1',
  title: '@RestController and request mapping',
  sub: 'HTTP verbs · mapping table · @PathVariable · @RequestParam · ResponseEntity · path security',
};

/* SVG 1: Everyday analogy — Alpha building reception desk. */
const receptionSvg = () => `<svg viewBox="0 0 1110 264" width="1110" height="264" font-family="Arial">
  <defs><marker id="rArr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="10" width="290" height="244" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="153" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#245077">Visitor at reception</text>
  <text x="153" y="72" text-anchor="middle" font-size="16" fill="#555">says WHERE + WHAT</text>
  <rect x="26" y="90" width="254" height="44" rx="9" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="153" y="118" text-anchor="middle" font-size="17" font-weight="700" fill="#245077" font-family="Menlo,monospace">Path: /labs/2</text>
  <rect x="26" y="148" width="254" height="44" rx="9" fill="#fff" stroke="#e08a1e" stroke-width="2"/>
  <text x="153" y="176" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b" font-family="Menlo,monospace">Verb: GET / DELETE</text>
  <text x="153" y="230" text-anchor="middle" font-size="16" fill="#555">"Room 2 — view or cancel"</text>

  <line x1="298" y1="132" x2="346" y2="132" stroke="#b85a2b" stroke-width="3" marker-end="url(#rArr1)"/>

  <rect x="352" y="10" width="346" height="244" rx="14" fill="#fff" stroke="#e08a1e" stroke-width="3"/>
  <rect x="352" y="10" width="346" height="44" rx="11" fill="#e08a1e"/>
  <text x="525" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">Spring Mapping Table</text>
  <g font-family="Menlo,monospace" font-size="16" fill="#333">
    <text x="370" y="90">GET  /labs/2  → one(2)</text>
    <text x="370" y="128">POST /labs    → create()</text>
    <text x="370" y="166">DEL  /labs/2  → delete(2)</text>
  </g>
  <line x1="370" y1="194" x2="680" y2="194" stroke="#e3c9ae" stroke-width="1.5"/>
  <text x="525" y="230" text-anchor="middle" font-size="16" font-weight="700" fill="#b85a2b">built once at startup</text>

  <line x1="698" y1="58" x2="746" y2="46" stroke="#2f7d4f" stroke-width="3" marker-end="url(#rArr1)"/>
  <line x1="698" y1="132" x2="746" y2="132" stroke="#e08a1e" stroke-width="3" marker-end="url(#rArr1)"/>
  <line x1="698" y1="206" x2="746" y2="218" stroke="#c0392b" stroke-width="3" marker-end="url(#rArr1)"/>

  <rect x="752" y="10" width="350" height="72" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="927" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">200 OK — Matched staff</text>
  <text x="927" y="66" text-anchor="middle" font-size="16" fill="#555">Runs the controller method</text>

  <rect x="752" y="96" width="350" height="72" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="927" y="126" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">405 Method Not Allowed</text>
  <text x="927" y="152" text-anchor="middle" font-size="16" fill="#555">Room exists; Allow: GET, POST</text>

  <rect x="752" y="182" width="350" height="72" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="927" y="212" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">404 Not Found</text>
  <text x="927" y="238" text-anchor="middle" font-size="16" fill="#555">No such room on the table</text>
</svg>`;

/* SVG 2: Singleton controller hit by concurrent Tomcat threads. */
const singletonSvg = () => `<svg viewBox="0 0 540 310" width="540" height="310" font-family="Arial">
  <defs><marker id="sArr2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="20" width="154" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="83" y="48" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Tomcat T-1</text>
  <text x="83" y="74" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">GET /labs</text>

  <rect x="6" y="120" width="154" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="83" y="148" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Tomcat T-2</text>
  <text x="83" y="174" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">POST /labs</text>

  <rect x="6" y="220" width="154" height="68" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="83" y="248" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Tomcat T-3</text>
  <text x="83" y="274" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">DEL /labs/2</text>

  <line x1="160" y1="54" x2="210" y2="108" stroke="#b85a2b" stroke-width="3" marker-end="url(#sArr2)"/>
  <line x1="160" y1="154" x2="210" y2="154" stroke="#b85a2b" stroke-width="3" marker-end="url(#sArr2)"/>
  <line x1="160" y1="254" x2="210" y2="200" stroke="#b85a2b" stroke-width="3" marker-end="url(#sArr2)"/>

  <rect x="216" y="12" width="316" height="286" rx="14" fill="#fff" stroke="#336791" stroke-width="3"/>
  <rect x="216" y="12" width="316" height="44" rx="11" fill="#336791"/>
  <text x="374" y="40" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">1 Singleton LabController</text>

  <rect x="234" y="70" width="280" height="102" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="374" y="98" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">✓ Thread-safe in RAM</text>
  <text x="374" y="128" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">ConcurrentHashMap</text>
  <text x="374" y="156" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">+ AtomicLong seq</text>

  <rect x="234" y="186" width="280" height="96" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2"/>
  <text x="374" y="214" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">✗ Plain HashMap + long</text>
  <text x="374" y="242" text-anchor="middle" font-size="16" fill="#555">Loses updates under load</text>
  <text x="374" y="268" text-anchor="middle" font-size="16" fill="#555">(like count++ in Lesson 2.4)</text>
</svg>`;

/* SVG 3: URL anatomy — @RequestParam vs @PathVariable. */
const urlAnatomySvg = () => `<svg viewBox="0 0 1110 148" width="1110" height="148" font-family="Arial">
  <rect x="8" y="4" width="540" height="140" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="278" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Query string  →  @RequestParam</text>
  <rect x="22" y="42" width="512" height="40" rx="8" fill="#1e1e1e"/>
  <text x="278" y="68" text-anchor="middle" font-size="16" font-family="Menlo,monospace">
    <tspan fill="#d4d4d4">GET /labs</tspan><tspan fill="#ffd54f">?</tspan><tspan fill="#7ee787">building=Alpha</tspan><tspan fill="#ffd54f">&amp;</tspan><tspan fill="#9cdcfe">minCapacity=30</tspan>
  </text>
  <rect x="22" y="94" width="248" height="38" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="1.8"/>
  <text x="146" y="119" text-anchor="middle" font-size="16" fill="#1f6b40">required=false → null</text>
  <rect x="286" y="94" width="248" height="38" rx="8" fill="#fff" stroke="#336791" stroke-width="1.8"/>
  <text x="410" y="119" text-anchor="middle" font-size="16" fill="#245077">defaultValue="0" → int</text>

  <rect x="562" y="4" width="540" height="140" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="832" y="30" text-anchor="middle" font-size="17" font-weight="800" fill="#b85a2b">Path segment  →  @PathVariable</text>
  <rect x="576" y="42" width="512" height="40" rx="8" fill="#1e1e1e"/>
  <text x="832" y="68" text-anchor="middle" font-size="16" font-family="Menlo,monospace">
    <tspan fill="#d4d4d4">GET /labs/</tspan><tspan fill="#ffd54f" font-weight="700">2</tspan><tspan fill="#9cdcfe">  ⇒  @PathVariable long id</tspan>
  </text>
  <rect x="576" y="94" width="248" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="700" y="119" text-anchor="middle" font-size="16" fill="#b85a2b">"2" converted to long</text>
  <rect x="840" y="94" width="248" height="38" rx="8" fill="#fff" stroke="#e08a1e" stroke-width="1.8"/>
  <text x="964" y="119" text-anchor="middle" font-size="16" fill="#b85a2b">name kept via -parameters</text>
</svg>`;

/* SVG 4: Safe ⊂ Idempotent vs Non-Idempotent (RFC 9110). */
const idempotentSvg = () => `<svg viewBox="0 0 1110 132" width="1110" height="132" font-family="Arial">
  <rect x="8" y="4" width="714" height="124" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="536" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Idempotent (auto-retry OK)</text>
  <text x="536" y="64" text-anchor="middle" font-size="18" font-weight="700" fill="#245077" font-family="Menlo,monospace">PUT  ·  DELETE</text>
  <text x="536" y="92" text-anchor="middle" font-size="16" fill="#555">Repeating leaves the same state</text>
  <text x="536" y="116" text-anchor="middle" font-size="16" fill="#555">(even if 2nd DELETE returns 404)</text>

  <rect x="24" y="16" width="322" height="100" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="185" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Safe (read-only)</text>
  <text x="185" y="74" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">GET · HEAD · OPTIONS</text>
  <text x="185" y="102" text-anchor="middle" font-size="16" fill="#555">Must never change server state</text>

  <rect x="742" y="4" width="360" height="124" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="922" y="32" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">NOT idempotent</text>
  <text x="922" y="64" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">POST  (often PATCH)</text>
  <text x="922" y="92" text-anchor="middle" font-size="16" fill="#555">2× POST = 2 resources created</text>
  <text x="922" y="116" text-anchor="middle" font-size="16" fill="#a52a1d">Retry needs idempotency key (4.5)</text>
</svg>`;

/* SVG 5: Request routing & conversion pipeline (404 vs 405 vs 400 vs Handler). */
const errorFlowSvg = () => `<svg viewBox="0 0 1110 210" width="1110" height="210" font-family="Arial">
  <defs><marker id="eArr5" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="12" width="232" height="76" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="124" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">1. Path matches?</text>
  <text x="124" y="70" text-anchor="middle" font-size="16" fill="#555">exact case &amp; slash</text>

  <line x1="124" y1="88" x2="124" y2="126" stroke="#c0392b" stroke-width="3" marker-end="url(#eArr5)"/>
  <text x="140" y="114" font-size="16" font-weight="700" fill="#a52a1d">no</text>
  <rect x="8" y="132" width="232" height="68" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="124" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">404 Not Found</text>
  <text x="124" y="186" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">/labs/ · /LABS</text>

  <line x1="240" y1="50" x2="284" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#eArr5)"/>
  <text x="262" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">yes</text>

  <rect x="290" y="12" width="232" height="76" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="406" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. Verb matches?</text>
  <text x="406" y="70" text-anchor="middle" font-size="16" fill="#555">GET, POST, PUT…</text>

  <line x1="406" y1="88" x2="406" y2="126" stroke="#e08a1e" stroke-width="3" marker-end="url(#eArr5)"/>
  <text x="422" y="114" font-size="16" font-weight="700" fill="#b85a2b">no</text>
  <rect x="290" y="132" width="232" height="68" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="406" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">405 + Allow</text>
  <text x="406" y="186" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">DELETE /labs</text>

  <line x1="522" y1="50" x2="566" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#eArr5)"/>
  <text x="544" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">yes</text>

  <rect x="572" y="12" width="242" height="76" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="693" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">3. Convert args?</text>
  <text x="693" y="70" text-anchor="middle" font-size="16" fill="#555">String → long / int</text>

  <line x1="693" y1="88" x2="693" y2="126" stroke="#c0392b" stroke-width="3" marker-end="url(#eArr5)"/>
  <text x="709" y="114" font-size="16" font-weight="700" fill="#a52a1d">no</text>
  <rect x="572" y="132" width="242" height="68" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="693" y="160" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">400 Bad Request</text>
  <text x="693" y="186" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">/labs/abc · ba-muoi</text>

  <line x1="814" y1="50" x2="858" y2="50" stroke="#b85a2b" stroke-width="3" marker-end="url(#eArr5)"/>
  <text x="836" y="40" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">yes</text>

  <rect x="864" y="12" width="238" height="76" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="983" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">4. Run handler</text>
  <text x="983" y="70" text-anchor="middle" font-size="16" fill="#555">valid typed Java args</text>

  <rect x="864" y="132" width="238" height="68" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="983" y="160" text-anchor="middle" font-size="17" font-weight="800" fill="#245077">Check WARN logs</text>
  <text x="983" y="186" text-anchor="middle" font-size="16" fill="#555">HTTP body hides details</text>
</svg>`;

/* SVG 6: Express linear order vs Spring MVC specificity lookup. */
const expressVsSpringSvg = () => `<svg viewBox="0 0 1110 152" width="1110" height="152" font-family="Arial">
  <defs><marker id="xArr6" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="8" y="4" width="538" height="144" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="277" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Express 5: tried in registration order</text>
  <rect x="22" y="44" width="254" height="40" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="149" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d" font-family="Menlo,monospace">1. /labs/:id  ← hits!</text>
  <rect x="22" y="94" width="254" height="40" rx="8" fill="#f5f5f5" stroke="#999" stroke-width="1.5" stroke-dasharray="5 4"/>
  <text x="149" y="120" text-anchor="middle" font-size="16" fill="#777" font-family="Menlo,monospace">2. /labs/count (dead)</text>
  <line x1="276" y1="64" x2="314" y2="84" stroke="#b85a2b" stroke-width="3" marker-end="url(#xArr6)"/>
  <rect x="320" y="44" width="212" height="90" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="426" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">id = "count"</text>
  <text x="426" y="96" text-anchor="middle" font-size="16" fill="#555">Number → NaN</text>
  <text x="426" y="122" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">⇒ 404 not found</text>

  <rect x="564" y="4" width="538" height="144" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="833" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Spring MVC: most specific pattern wins</text>
  <rect x="578" y="44" width="254" height="40" rx="8" fill="#fff" stroke="#999" stroke-width="1.5"/>
  <text x="705" y="70" text-anchor="middle" font-size="16" fill="#666" font-family="Menlo,monospace">/labs/{id}  (variable)</text>
  <rect x="578" y="94" width="254" height="40" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="705" y="120" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40" font-family="Menlo,monospace">/labs/count (literal ★)</text>
  <line x1="832" y1="114" x2="870" y2="94" stroke="#b85a2b" stroke-width="3" marker-end="url(#xArr6)"/>
  <rect x="876" y="44" width="212" height="90" rx="10" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="982" y="70" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">Literal beats var</text>
  <text x="982" y="96" text-anchor="middle" font-size="16" fill="#555">Order doesn't matter</text>
  <text x="982" y="122" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40" font-family="Menlo,monospace">⇒ {"count":3}</text>
</svg>`;

/* SVG 7: Hacker corner — guard vs router path mismatch. */
const bypassSvg = () => `<svg viewBox="0 0 1110 144" width="1110" height="144" font-family="Arial">
  <defs><marker id="bArr7" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="8" y="8" width="250" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="133" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Attacker sends</text>
  <text x="133" y="76" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">/admin/stats/</text>
  <text x="133" y="110" text-anchor="middle" font-size="17" font-weight="700" fill="#333" font-family="Menlo,monospace">/ADMIN/stats</text>

  <line x1="258" y1="72" x2="306" y2="72" stroke="#c0392b" stroke-width="3" marker-end="url(#bArr7)"/>

  <rect x="312" y="8" width="326" height="128" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="475" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Hand-written Guard</text>
  <text x="475" y="74" text-anchor="middle" font-size="16" fill="#333" font-family="Menlo,monospace">req.path === '/admin/stats'</text>
  <text x="475" y="110" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">FALSE → calls next()!</text>

  <line x1="638" y1="72" x2="692" y2="72" stroke="#c0392b" stroke-width="3" marker-end="url(#bArr7)"/>
  <text x="665" y="60" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">skip</text>

  <rect x="698" y="8" width="404" height="128" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="900" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">Express Router (lenient)</text>
  <text x="900" y="74" text-anchor="middle" font-size="16" fill="#555">Ignores trailing / and uppercase</text>
  <text x="900" y="110" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d" font-family="Menlo,monospace">200 OK → revenue: 48.000.000 VND</text>
</svg>`;

/* SVG 8: Real Spring security timeline — CVE-2016-5007 & Issue #28552. */
const cveTimelineSvg = () => `<svg viewBox="0 0 1110 194" width="1110" height="194" font-family="Arial">
  <line x1="90" y1="40" x2="1020" y2="40" stroke="#b85a2b" stroke-width="4"/>
  <circle cx="182" cy="40" r="11" fill="#c0392b"/>
  <circle cx="555" cy="40" r="11" fill="#e08a1e"/>
  <circle cx="928" cy="40" r="11" fill="#2f7d4f"/>
  <text x="182" y="18" text-anchor="middle" font-size="16" font-weight="800" fill="#a52a1d">7 July 2016</text>
  <text x="555" y="18" text-anchor="middle" font-size="16" font-weight="800" fill="#b85a2b">1 June 2022</text>
  <text x="928" y="18" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">Spring Framework 6+</text>

  <rect x="8" y="60" width="348" height="126" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="182" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">CVE-2016-5007</text>
  <text x="182" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Security vs MVC mismatch</text>
  <text x="182" y="142" text-anchor="middle" font-size="16" fill="#555">Spaces trimmed differently;</text>
  <text x="182" y="168" text-anchor="middle" font-size="16" fill="#555">fixed 4.1.1 · MvcRequestMatcher</text>

  <rect x="381" y="60" width="348" height="126" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="555" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">Issue #28552</text>
  <text x="555" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Deprecate trailing-slash match</text>
  <text x="555" y="142" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">/resources vs /resources/**</text>
  <text x="555" y="168" text-anchor="middle" font-size="16" fill="#555">let users hit admin via /resources/</text>

  <rect x="754" y="60" width="348" height="126" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="928" y="88" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Strict Exact Paths</text>
  <text x="928" y="116" text-anchor="middle" font-size="16" font-weight="700" fill="#333">Trailing slash match = false</text>
  <text x="928" y="142" text-anchor="middle" font-size="16" fill="#555" font-family="Menlo,monospace">/labs/ and /LABS → 404</text>
  <text x="928" y="168" text-anchor="middle" font-size="16" fill="#1f6b40">Exactness is a security feature</text>
</svg>`;

const icoMap = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="9" y1="10" x2="9" y2="20"/>', '#336791');
const icoCode = iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#2f7d4f');
const icoShield = iconSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/>', '#c0392b');

export const slides = lamDeck({ chuong: 'Chapter 4 — REST & Spring MVC', bai: '4.1' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: '@RestController and<br>request mapping',
    sub: 'From raw HTTP text to typed Java methods —<br>all 5 verbs, the startup mapping table, Express 5 comparison, and path security.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    body: `
${icards([
  [icoMap, 'Startup mapping table', 'How Spring MVC turns annotations into a specificity-sorted route table at boot.'],
  [icoCode, 'All 5 HTTP verbs', `Build LabFlow ${c('/labs')} with ${c('@PathVariable')}, ${c('@RequestParam')} and ${c('ResponseEntity')}.`],
  [icoShield, 'Path-matching security', 'Why strict trailing slashes &amp; case sensitivity stop auth bypasses (CVE-2016-5007).'],
], 3, { fs: 18 })}
<ul>
  <li><b>Break it on purpose</b>: wrong type (400), wrong verb (405), trailing slash (404), forgotten ${c('@ResponseBody')} (500)</li>
  <li><b>Real outputs</b> on Spring Boot 4.1.2 / Framework 7.0.10 / Tomcat 11.0.27 and Express 5.3.0 / Node 22.22.2</li>
  <li><b>Express 5 vs Spring MVC</b>: route order, silent ${c('NaN')} bugs, and why exact routing protects your API</li>
</ul>
${box('Chapter 4 lens', 'Chapter 3 wired your beans. Chapter 4 opens the HTTP front door: deciding <b>which Java method runs</b> and how its return value becomes a response.', 'lam')}`,
  },

  /* 3 — Everyday analogy */
  {
    t: 'Everyday example first: reception desk',
    body: `
${receptionSvg()}
<p style="font-size:21px;margin:0">Think of the Alpha building reception desk: a visitor states <b>where</b> ("room 2, Lab IoT") and <b>what</b> ("view", "book", "cancel"). The receptionist consults a printed table to pick the right staff member.</p>
${two(
  box('405 Method Not Allowed', `The room exists, but nobody handles that request type — the desk replies with an ${c('Allow')} header listing valid actions.`, ''),
  box('404 Not Found', 'The room does not exist on the table at all — no staff member can handle the visit.', 'do2'),
)}`,
  },

  /* 4 — LabController: singleton & thread-safe state */
  {
    t: 'LabController: singleton & thread-safe state',
    body: `
${two(
  cot(
    cap('Class setup, concurrent store & request records'),
    java(`@RestController
@RequestMapping("/labs")
public class LabController {
  private final Map<Long, Lab> labs =
      new ConcurrentHashMap<>();
  private final AtomicLong seq = new AtomicLong();
  public LabController() {
    save("AI-01",  "Lab AI",   "Alpha", 30);
    save("IOT-02", "Lab IoT",  "Beta",  24);
    save("NET-03", "Lab Mạng", "Alpha", 36);
  }
  record LabRequest(String code, String name,
      String building, int capacity) {}
  record LabPatch(String name, Integer capacity) {}`, { sm: true, hl: [1, 2, 5, 6] }),
  ),
  singletonSvg(),
)}
${box('Why ConcurrentHashMap + AtomicLong?', `A controller is a <b>singleton</b> (Lesson 3.4) called by many Tomcat threads at once. Plain ${c('HashMap')} + ${c('long')} loses updates under load. From Chapter 6, PostgreSQL holds the data and the controller is stateless.`, 'lam')}`,
  },

  /* 5 — Reading endpoints: GET */
  {
    t: 'Reading endpoints: GET, query & path args',
    body: `
${java(`@GetMapping                                // GET /labs?building=Alpha&minCapacity=30
public List<Lab> list(@RequestParam(required = false) String building,
                      @RequestParam(defaultValue = "0") int minCapacity) {
  return labs.values().stream().filter(l -> l.capacity() >= minCapacity)
      .filter(l -> building == null || l.building().equals(building))
      .sorted(Comparator.comparingLong(Lab::id)).toList();
}
@GetMapping("/count")                      // literal beats /{id} regardless of order
public Map<String, Integer> count() { return Map.of("count", labs.size()); }
@GetMapping("/{id}")                       // GET /labs/2
public ResponseEntity<Lab> one(@PathVariable long id) {
  Lab lab = labs.get(id);
  return lab == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(lab);
}`, { sm: true, hl: [2, 3, 8, 11] })}
${urlAnatomySvg()}`,
  },

  /* 6 — Writing endpoints: POST, PUT, PATCH, DELETE */
  {
    t: 'Writing endpoints: POST, PUT, PATCH, DELETE',
    body: `
${two(
  cot(
    cap('Create (201 + Location) & Full Replace (PUT)'),
    java(`@PostMapping // 201 Created + Location
public ResponseEntity<Lab> create(
    @RequestBody LabRequest r) {
  Lab l = save(r.code(), r.name(), …);
  URI u = URI.create("/labs/" + l.id());
  return ResponseEntity.created(u).body(l);
}
@PutMapping("/{id}") // replace whole Lab
public ResponseEntity<Lab> replace(
  @PathVariable long id, @RequestBody LabRequest r) {
  if (!labs.containsKey(id))
    return ResponseEntity.notFound().build();
  Lab l = new Lab(id, r.code(), r.name(), …);
  labs.put(id, l); return ResponseEntity.ok(l); }`, { sm: true, hl: [1, 6, 8, 14] }),
  ),
  cot(
    cap('Partial Update (PATCH; null = unchanged)'),
    java(`@PatchMapping("/{id}")
public ResponseEntity<Lab> patch(
    @PathVariable long id,
    @RequestBody LabPatch p) {
  Lab old = labs.get(id);
  if (old == null)
    return ResponseEntity.notFound().build();
  Lab lab = new Lab(id, old.code(),
    p.name() != null ? p.name() : old.name(),
    old.building(), p.capacity() != null
      ? p.capacity() : old.capacity());
  labs.put(id, lab);
  return ResponseEntity.ok(lab);
}`, { sm: true, hl: [1, 7, 9] }),
  ),
)}
${box('ResponseEntity&lt;T&gt; &amp; DELETE (204)', `Use ${c('ResponseEntity')} when status is not always 200: ${c('created(uri)')} (201 + ${c('Location')}), ${c('ok(lab)')} (200), ${c('notFound()')} (404), and ${c('@DeleteMapping("/{id}")')} returning ${c('noContent().build()')} (204).`, 'xanh')}`,
  },

  /* 7 — Core annotations at a glance */
  {
    t: 'Core Spring MVC annotations at a glance',
    body: `
${bang(['Annotation / Type', 'Role in a REST API', 'Key detail'], [
  [c('@RestController'), `${c('@Controller')} + ${c('@ResponseBody')} (all methods)`, 'Return value → JSON (Jackson, 4.3)'],
  [c('@RequestMapping("/labs")'), 'Class-level URL prefix', 'Prepended to every method in class'],
  [c('@Get / @Post / @Put / @Patch / @DeleteMapping'), `Shortcuts for ${c('@RequestMapping(method=…)')}`, 'Relative path appended to class prefix'],
  [c('@PathVariable'), `Path segment: ${c('/labs/{id}')} → ${c('long id')}`, `Auto-typed; ${c('-parameters')} keeps name`],
  [c('@RequestParam'), `Query string: ${c('?building=Alpha')}`, `Required by default; ${c('required=false')} / ${c('defaultValue')}`],
  [c('ResponseEntity<T>'), 'Wraps status + headers + body', `${c('created')}, ${c('noContent')}, ${c('notFound')}`],
], { co: 17, crit: true })}
${box('No need to repeat parameter names', `Spring Boot's Maven/Gradle plugin compiles with ${c('-parameters')}, so ${c('@PathVariable long id')} matches ${c('{id}')} automatically without writing ${c('@PathVariable("id")')}.`, 'lam')}`,
  },

  /* 8 — Mapping table at startup */
  {
    t: 'The mapping table Spring builds at startup',
    body: `
${term(`$ java … MapApp --logging.level.org.springframework.web…RequestMappingHandlerMapping=trace
  c.c.c.m.LabController:
  {PUT [/labs/{id}]}: replace(long,LabRequest)
  {GET [/labs/count]}: count()
  {GET [/labs]}: list(String,int)
  {DELETE [/labs/{id}]}: delete(long)
  {POST [/labs]}: create(LabRequest)
  {PATCH [/labs/{id}]}: patch(long,LabPatch)
  {GET [/labs/{id}]}: one(long)
  c.c.c.m.PageController:
  {GET [/hello]}: hello()    |    {GET [/hello-body]}: helloBody()
… 11 mappings in 'requestMappingHandlerMapping'
… Tomcat started on port 8080 (http) with context path '/' · Started MapApp in 2.15 seconds`, { sm: true, hl: [4, 9, 12] })}
${cards([
  ['11 mappings total', `7 from ${c('LabController')}, 2 from ${c('PageController')}, plus 2 ${c('/error')} mappings added by Spring Boot.`],
  ['Specificity beats order', `Log order ≠ match order: literal ${c('/labs/count')} always wins over ${c('/labs/{id}')} regardless of declaration order.`],
  ['Fast debugging', `Missing route? Check this TRACE log (or ${c('/actuator/mappings')} in Ch 15 — never expose publicly!).`],
], 3)}`,
  },

  /* 9 — Reading: GET real outputs */
  {
    t: 'Reading in action: GET curl outputs',
    body: `
${term(`$ curl localhost:8080/labs
[{"id":1,"code":"AI-01","name":"Lab AI","building":"Alpha","capacity":30},
 {"id":2,"code":"IOT-02","name":"Lab IoT","building":"Beta","capacity":24},
 {"id":3,"code":"NET-03","name":"Lab Mạng","building":"Alpha","capacity":36}]
$ curl 'localhost:8080/labs?building=Alpha&minCapacity=31'
[{"id":3,"code":"NET-03","name":"Lab Mạng","building":"Alpha","capacity":36}]
$ curl localhost:8080/labs/2
{"id":2,"code":"IOT-02","name":"Lab IoT","building":"Beta","capacity":24}
$ curl -i localhost:8080/labs/99
HTTP/1.1 404
Content-Length: 0
$ curl localhost:8080/labs/count
{"count":3}`, { sm: true, hl: [6, 10, 13] })}
${two(
  box('Empty 404 body for now', `${c('ResponseEntity.notFound().build()')} returns 404 with ${c('Content-Length: 0')}. Chapter 5 upgrades every error to RFC 9457 ${c('application/problem+json')}.`, 'lam'),
  box('Specificity verified live', `${c('/labs/count')} ran ${c('count()')} and returned ${c('{"count":3}')} — it was never swallowed by ${c('one(@PathVariable long id)')}.`, 'xanh'),
)}`,
  },

  /* 10 — Writing: POST, PUT, PATCH, DELETE real outputs */
  {
    t: 'Writing in action: POST, PUT, PATCH, DELETE',
    body: `
${term(`$ curl -i -X POST localhost:8080/labs -H 'Content-Type: application/json' \\
  -d '{"code":"SEC-04","name":"Lab Bảo mật","building":"Beta","capacity":20}'
HTTP/1.1 201  |  Location: /labs/4
{"id":4,"code":"SEC-04","name":"Lab Bảo mật","building":"Beta","capacity":20}
$ curl -X PUT localhost:8080/labs/4 -H 'Content-Type: application/json' \\
  -d '{"code":"SEC-04","name":"Lab An toàn","building":"Gamma","capacity":28}'
{"id":4,"code":"SEC-04","name":"Lab An toàn","building":"Gamma","capacity":28}
$ curl -X PATCH localhost:8080/labs/4 -H 'Content-Type: application/json' -d '{"capacity":32}'
{"id":4,"code":"SEC-04","name":"Lab An toàn","building":"Gamma","capacity":32}
$ curl -i -X DELETE localhost:8080/labs/4
HTTP/1.1 204
$ curl -i -X DELETE localhost:8080/labs/4
HTTP/1.1 404  |  Content-Length: 0`, { sm: true, hl: [3, 9, 11, 13] })}
${two(
  box('POST 201 + PATCH null quirk', `${c('Location: /labs/4')} points to the new resource. In ${c('LabPatch')}, ${c('null')} means "not sent" — so clients cannot clear a field to null (Lesson 5.4).`, 'lam'),
  box('DELETE: 204 then 404', 'First DELETE returns <b>204 No Content</b>; second returns <b>404</b>. Final state is identical (lab gone), so DELETE is still idempotent.', 'xanh'),
)}`,
  },

  /* 11 — Safe & idempotent HTTP methods */
  {
    t: 'Safe & idempotent HTTP methods (RFC 9110)',
    body: `
${idempotentSvg()}
${bang(['Method', 'Safe?', 'Idempotent?', 'Typical status', 'Intent'], [
  [c('GET'), 'Yes', 'Yes', '200 / 404', 'Read resource(s) — never mutate'],
  [c('HEAD / OPTIONS'), 'Yes', 'Yes', '200', 'Headers only / allowed verbs (free in Spring)'],
  [c('POST'), 'No', 'No', '201 + Location', 'Create new resource; retry needs idempotency key'],
  [c('PUT'), 'No', 'Yes', '200 / 404', 'Replace the entire resource with request body'],
  [c('PATCH'), 'No', 'Depends', '200 / 404', 'Update only the fields sent in request body'],
  [c('DELETE'), 'No', 'Yes', '204 / 404', 'Remove resource; repeat leaves same end state'],
], { co: 17, crit: true, hl: [2] })}
${box('Never break the Safe promise', `An endpoint like ${c('GET /labs/4/delete')} violates HTTP: browsers prefetching links or chat link-preview bots will silently delete your data!`, 'do2')}`,
  },

  /* 12 — Breaking it on purpose: curl responses */
  {
    t: 'Breaking it on purpose: 400, 405, 404 & more',
    body: `
${term(`$ curl localhost:8080/labs/abc
{"timestamp":"2026-11-18T17:40:00.994Z","status":400,"error":"Bad Request","path":"/labs/abc"}
$ curl 'localhost:8080/labs?minCapacity=ba-muoi'
{"timestamp":"2026-11-18T17:40:01.051Z","status":400,"error":"Bad Request","path":"/labs"}
$ curl -i -X DELETE localhost:8080/labs
HTTP/1.1 405  |  Allow: GET, POST
{"timestamp":"2026-11-18T17:40:01.071Z","status":405,"error":"Method Not Allowed","path":"/labs"}
$ curl localhost:8080/labs/       # and /LABS → both 404 Not Found!
{"timestamp":"2026-11-18T17:40:01.094Z","status":404,"error":"Not Found","path":"/labs/"}
$ curl -I localhost:8080/labs
HTTP/1.1 200  |  Content-Type: application/json  |  Content-Length: 226
$ curl -i -X OPTIONS localhost:8080/labs/2
HTTP/1.1 200  |  Allow: DELETE,GET,HEAD,PUT,PATCH,OPTIONS  |  Content-Length: 0`, { sm: true, hl: [2, 6, 9, 11, 13] })}
${cards([
  ['400 Type mismatch', `${c('"abc"')} ≠ ${c('long')}, ${c('"ba-muoi"')} ≠ ${c('int')}. Spring rejects garbage before calling your method.`],
  ['405 + Allow & strict 404', `Wrong verb on existing path ⇒ 405 + ${c('Allow')}. Since Spring 6, ${c('/labs/')} and ${c('/LABS')} are 404.`],
  ['HEAD & OPTIONS for free', `${c('HEAD')} runs GET and drops body (${c('Content-Length: 226')}); ${c('OPTIONS')} lists allowed verbs.`],
], 3)}`,
  },

  /* 13 — How Spring decides 400 vs 404 vs 405 + WARN logs */
  {
    t: 'How Spring decides 400 vs 404 vs 405',
    body: `
${errorFlowSvg()}
${term(`WARN … DefaultHandlerExceptionResolver : Resolved [MethodArgumentTypeMismatchException:
  Method parameter 'id': Failed to convert 'java.lang.String' to 'long'; For input string: "abc"]
WARN … DefaultHandlerExceptionResolver : Resolved [MethodArgumentTypeMismatchException:
  Method parameter 'minCapacity': Failed to convert 'String' to 'int'; For input string: "ba-muoi"]
WARN … DefaultHandlerExceptionResolver : Resolved [HttpRequestMethodNotSupportedException:
  Request method 'DELETE' is not supported]`, { sm: true, hl: [2, 4, 6] })}
${box('Always read the server WARN line first', 'When a client asks "why did I get 400?", the HTTP JSON body stays vague on purpose — Spring Boot hides exception messages from clients by default (Lesson 5.2 shows what to send safely).', 'lam')}`,
  },

  /* 14 — Classic beginner bug: @Controller without @ResponseBody */
  {
    t: 'Classic bug: @Controller without @ResponseBody',
    body: `
${two(
  cot(
    cap('PageController — missing vs present @ResponseBody'),
    java(`@Controller   // NO @ResponseBody!
public class PageController {
  @GetMapping("/hello")
  public String hello() {
    return "hello"; // treated as VIEW name!
  }
  @GetMapping("/hello-body")
  @ResponseBody     // writes straight to body
  public String helloBody() {
    return "hello";
  }
}`, { sm: true, hl: [1, 5, 8] }),
  ),
  cot(
    cap('Real curl & server ERROR log'),
    term(`$ curl -i localhost:8080/hello
HTTP/1.1 500
{"timestamp":"2026-11-18T17:39:17.793Z",
 "status":500,"error":"Internal Server Error",
 "path":"/hello"}
$ curl localhost:8080/hello-body
hello
ERROR … Circular view path [hello]: would
 dispatch back to current handler URL [/hello]
 again. Check your ViewResolver setup!`, { sm: true, hl: [2, 7, 8] }),
  ),
)}
${vsd(
  `<p style="font-size:18px;margin:0">Plain ${c('@Controller')} treats ${c('"hello"')} as an HTML view name → circular dispatch <b>500</b> (or "template not found" if Thymeleaf is on classpath).</p>`,
  `<p style="font-size:18px;margin:0">Add ${c('@ResponseBody')}, or use ${c('@RestController')} on API classes so return values serialize directly into the HTTP response body.</p>`,
  '✗ @Controller alone (page view)',
  '✓ @RestController (JSON / data API)',
)}`,
  },

  /* 15 — Compared with Express 5: code & real outputs */
  {
    t: 'Compared with Express 5: code & outputs',
    body: `
${two(
  cot(
    cap(`${c('labs.mjs')} — Express 5.3.0 in "natural" order`),
    js(`app.get('/labs', (req, res) => {
  const min = Number(req.query.minCapacity ?? 0);
  res.json(labs.filter(l =>
    (!req.query.building || l.building ===
      req.query.building) && l.capacity >= min));
});
app.get('/labs/:id', (req, res) => { // 1st!
  const lab = labs.find(
    l => l.id === Number(req.params.id));
  lab ? res.json(lab)
    : res.status(404).json({error:'not found'});
});
app.get('/labs/count', (req, res) => // dead!
  res.json({ count: labs.length }));`, { sm: true, hl: [2, 7, 13] }),
  ),
  cot(
    cap('Real curl outputs on Express 5.3.0'),
    term(`$ curl localhost:3000/labs/count
{"error":"not found"}
$ curl localhost:3000/labs/abc
{"error":"not found"}
$ curl 'localhost:3000/labs?minCapacity=ba-muoi'
[]
$ curl localhost:3000/labs/
[{"id":1,"code":"AI-01",…},{"id":2,…},{"id":3,…}]`, { sm: true, hl: [2, 6, 8], title: 'terminal · Node 22 · Express 5' }),
    box('Silent NaN bug (200 OK!)', `<span style="font-size:19px">${c('Number("ba-muoi")')} is ${c('NaN')}. Every comparison with ${c('NaN')} is ${c('false')} → Express silently returns ${c('[]')} with HTTP 200 instead of 400!</span>`, 'do2'),
  ),
)}
${box('Three surprises in one run', `${c('/labs/count')} hit ${c('/:id')} (⇒ 404), ${c('minCapacity=ba-muoi')} returned silent ${c('[]')}, and ${c('/labs/')} matched ${c('/labs')} (non-strict routing by default).`, 'lam')}`,
  },

  /* 16 — Spring MVC vs Express 5: key differences */
  {
    t: 'Spring MVC vs Express 5: key differences',
    body: `
${expressVsSpringSvg()}
${bang(['Dimension', 'Spring MVC (Boot 3+ / 4)', 'Express 5 (default)'], [
  ['Route matching', 'Most specific pattern wins; order does not matter', 'Tried in registration order — literals must come first'],
  ['Param types', 'Converted to declared Java type; bad input ⇒ 400', `All strings; ${c('Number("ba-muoi")')} ⇒ ${c('NaN')} ⇒ silent 200 ${c('[]')}`],
  ['Trailing slash', `Strict: ${c('/labs/')} and ${c('/LABS')} ⇒ 404`, `Non-strict: ${c('/labs/')} matches ${c('/labs')} (200)`],
], { co: 18, crit: true })}
${box('Interview one-liner', '<em>"Express is a list of middleware tried in order; Spring MVC is a lookup table built from annotations at startup, choosing the most specific match, with typed arguments converted for you."</em>', 'xanh')}`,
  },

  /* 17 — Hacker corner: guard vs router mismatch */
  {
    t: 'Hacker corner: guard vs router URL mismatch',
    body: `
${bypassSvg()}
${two(
  cot(
    cap(`${c('bypass.mjs')} — hand-written exact string guard`),
    js(`app.use((req, res, next) => {
  if (req.path === '/admin/stats'
      && req.get('X-Role') !== 'ADMIN')
    return res.status(403)
      .json({ error: 'forbidden' });
  next();
});
app.get('/admin/stats', (req, res) =>
  res.json({ students: 1240,
    revenue: '48.000.000 VND' }));`, { sm: true, hl: [2, 8] }),
  ),
  cot(
    cap('Two characters of difference → full bypass'),
    term(`$ curl localhost:3000/admin/stats
{"error":"forbidden"}
$ curl localhost:3000/admin/stats/
{"students":1240,"revenue":"48.000.000 VND"}
$ curl localhost:3000/ADMIN/stats
{"students":1240,"revenue":"48.000.000 VND"}`, { sm: true, hl: [4, 6], title: 'terminal · Node 22 · Express 5' }),
    box('Why the bypass worked', `<span style="font-size:19px">The guard compared with strict ${c('===')}; the router ignored trailing ${c('/')} and case. Security fails whenever guard and router disagree.</span>`, 'do2'),
  ),
)}`,
  },

  /* 18 — Real Spring cases: CVE-2016-5007 & issue #28552 */
  {
    t: 'Real Spring cases: CVE-2016-5007 & #28552',
    body: `
${cveTimelineSvg()}
${two(
  box('What happened in real Spring apps', `In <b>CVE-2016-5007</b> (Jul 2016), Spring Security and MVC trimmed path segments differently, letting requests slip past security rules. In <b>#28552</b> (Jun 2022), trailing-slash matching bypassed ${c('/resources')} vs ${c('/resources/**')} rules via ${c('/resources/')}.`, 'do2'),
  box('How to prevent path-matching bypasses', `<ul style="font-size:18px;margin-top:4px">
    <li>Let the routing framework match security rules (${c('MvcRequestMatcher')}, Ch 9)</li>
    <li><b>Deny by default</b>, allow explicitly; never hand-roll string path checks</li>
    <li>Protect the method too (${c('@PreAuthorize')}), not only the URL</li>
    <li>Test variants (${c('/x/')}, ${c('/X')}, ${c('/x;a=b')}, ${c('/x%2F')}) in security tests (Ch 11)</li>
  </ul>`, 'xanh'),
)}`,
  },

  /* 19 — At work & what the interviewer will ask */
  {
    t: 'At work & what the interviewer will ask',
    body: `
${two(
  cot(
    cap('In real life & at work'),
    box('Boot 3+ upgrade ticket', `<p style="font-size:18px;margin:0">Mobile app appends trailing ${c('/')} → sudden 404s. Fix the client or map explicitly — never re-enable global slash match blindly.</p>`, 'do2'),
    box('Reading a new repo fast', `<p style="font-size:18px;margin:0">Run with ${c('RequestMappingHandlerMapping=trace')} to print every endpoint in 5 seconds.</p>`, 'lam'),
    box('Frontend judges status codes', `<p style="font-size:18px;margin:0">Return exact ${c('201 + Location')}, ${c('204')}, ${c('400/404/405')} so frontend handles every case cleanly.</p>`, 'xanh'),
  ),
  cot(
    cap('Top 5 interview questions'),
    bang(['Question', 'Concise answer'], [
      [`${c('@Controller')} vs ${c('@RestController')}?`, `${c('@RestController')} adds ${c('@ResponseBody')} → writes body, avoids circular view 500.`],
      [`${c('@PathVariable')} vs ${c('@RequestParam')}?`, 'Path segment (resource ID) vs query string (filter/sort/page). Both typed → 400 on error.'],
      ['PUT vs PATCH & idempotency?', 'PUT replaces all; PATCH partial. Idempotent: GET, HEAD, OPTIONS, PUT, DELETE (not POST).'],
      ['Two routes match — who wins?', 'Most specific pattern (literals beat vars), order-independent. Express uses registration order.'],
      ['Why 404 on /users/ in Boot 3+?', 'Spring 6 disabled trailing-slash match by default (issue #28552) to prevent auth bypasses.'],
    ], { co: 16, crit: true }),
  ),
  'r46',
)}`,
  },

  /* 20 — Practice (20 min) & solution */
  {
    t: 'Practice (20 min): regex path & lookup by code',
    body: `
${steps([
  `Add ${c('GET /labs/by-code/{code}')} (case-insensitive: ${c('ai-01')} → ${c('AI-01')}; missing → 404).`,
  `Restrict ${c('GET /labs/{id}')} to digits so ${c('/labs/abc')} returns <b>404</b> (not 400) — without writing an ${c('if')}.`,
])}
${two(
  cot(
    cap('Solution: inline regex in @GetMapping'),
    java(`@GetMapping("/{id:\\\\d+}") // non-digits → 404
public ResponseEntity<Lab> one(
    @PathVariable long id) {
  return ResponseEntity.of(labs.stream()
      .filter(l -> l.id() == id).findFirst());
}
@GetMapping("/by-code/{code}")
public ResponseEntity<Lab> byCode(
    @PathVariable String code) {
  return ResponseEntity.of(labs.stream()
      .filter(l -> l.code()
          .equalsIgnoreCase(code)).findFirst());
}`, { sm: true, hl: [1, 4, 7] }),
  ),
  cot(
    cap('Real verification outputs'),
    term(`$ curl localhost:8080/labs/by-code/ai-01
{"id":1,"code":"AI-01","name":"Lab AI"}
$ curl -i localhost:8080/labs/by-code/XYZ
HTTP/1.1 404
$ curl -i localhost:8080/labs/abc
HTTP/1.1 404  |  "error":"Not Found"
$ curl localhost:8080/labs/2
{"id":2,"code":"IOT-02","name":"Lab IoT"}`, { sm: true, hl: [2, 6] }),
    box('Why 404 before conversion?', `<span style="font-size:18px">${c('{id:\\d+}')} is a path regex: ${c('abc')} fails route matching first → <b>404</b> before any ${c('long')} conversion runs.</span>`, 'xanh'),
  ),
)}`,
  },

  /* 21 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `
<ol>
  <li>You define ${c('@GetMapping("/{id}")')} <em>above</em> ${c('@GetMapping("/count")')}. What happens on ${c('GET /labs/count')} in Spring MVC vs Express 5?</li>
  <li>A client calls ${c('DELETE /labs/4')} twice and gets <b>204</b> then <b>404</b>. Is ${c('DELETE')} still idempotent? Why?</li>
  <li>Why does ${c('GET /labs/')} return <b>404</b> in Spring Boot 3+ even though ${c('GET /labs')} returns <b>200</b>?</li>
</ol>
${box('Answers', `1) Spring picks the most specific pattern (${c('/count')} ⇒ ${c('{"count":3}')}); Express tries registration order so ${c('/:id')} swallows it (⇒ 404). 2) <b>Yes</b> — idempotency is about server <em>state</em> (the lab is gone either way), not identical status codes. 3) Spring Framework 6 disabled trailing-slash matching by default (<b>issue #28552</b>) to eliminate guard-vs-router security bypasses.`, 'xanh')}`,
  },

  /* 22 — Summary & key terms */
  {
    t: 'Summary & key terms',
    body: `
${cards([
  ['Handler mapping', 'Startup table mapping HTTP method + path to controller methods.'],
  ['@RestController', `${c('@Controller')} + ${c('@ResponseBody')}: return value becomes HTTP body.`],
  ['@PathVariable / @RequestParam', 'Path segment vs query string, auto-converted to Java types (400 if bad).'],
  ['ResponseEntity&lt;T&gt;', 'Status code + headers + body returned together cleanly.'],
  ['Safe / idempotent', 'No state change (GET/HEAD/OPTIONS) vs repeatable state (+ PUT/DELETE).'],
  ['405 + Allow', 'Path exists, verb unsupported; header lists allowed HTTP methods.'],
], 3)}
<ul style="font-size:19px">
  <li><b>Specificity wins</b> in Spring MVC; strict trailing slashes and case sensitivity protect against path-matching bypasses</li>
  <li>Match HTTP verb to intent and status code to outcome: <b>200, 201 + Location, 204, 400, 404, 405</b></li>
  <li>Use ${c('@RestController')} for APIs; check server ${c('WARN')} logs and ${c('RequestMappingHandlerMapping=trace')} when debugging</li>
</ul>
${box('Go deeper & next', 'Spring Framework <b>Mapping Requests</b> docs · <b>spring-framework #28552</b> · Next: <b>Lesson 4.2 — DTOs</b>', 'lam')}`,
  },
]);
