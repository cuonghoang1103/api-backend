/**
 * nst-03-2 — NestJS · Chapter 3 · Lesson 3.2 "Exceptions and filters: HttpException, built-in errors, a problem+json filter".
 * Nguồn: bài web NestJS 3.2 (Node 22 · Nest 12). Mọi mã và output đều lấy từ lần chạy thật của bài web.
 */
import { lamDeck, ts, term, runTs, bang, two, box, cards, icards, iconSvg, layers, vsd, c } from './_nst-chung.mjs';

export const deck = {
  key: 'nst-03-2',
  code: 'NEST 3.2',
  title: 'Exceptions and filters: HttpException & problem+json',
  sub: 'HttpException · Nest 12 errorCode · CWE-209 · RFC 9457 problem+json',
};

/* SVG 1 — Bank counter analogy: customer (client) ← bank teller (filter) → internal ticket (server log). */
const bankCounter = () => `<svg viewBox="0 0 1110 305" width="1110" height="305" font-family="Arial">
  <defs>
    <marker id="m-bk-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-bk-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="14" y="40" width="272" height="202" rx="14" fill="#eef4fa" stroke="#336791" stroke-width="3"/>
  <text x="150" y="92" text-anchor="middle" font-size="40">🧑‍💻</text>
  <text x="150" y="132" text-anchor="middle" font-size="24" font-weight="800" fill="#336791">Customer</text>
  <text x="150" y="160" text-anchor="middle" font-size="18" fill="#555">= the API client</text>
  <rect x="30" y="178" width="240" height="44" rx="8" fill="#fff" stroke="#336791" stroke-width="2"/>
  <text x="150" y="206" text-anchor="middle" font-size="17" font-weight="700" fill="#245077">“Failed — ref 7F3A”</text>

  <rect x="388" y="22" width="326" height="236" rx="14" fill="#fff7ef" stroke="#e08a1e" stroke-width="3.5"/>
  <text x="551" y="72" text-anchor="middle" font-size="38">🏦 🧑‍💼</text>
  <text x="551" y="114" text-anchor="middle" font-size="24" font-weight="800" fill="#b85a2b">Bank teller</text>
  <text x="551" y="142" text-anchor="middle" font-size="19" fill="#555">= Exception Filter</text>
  <text x="551" y="182" text-anchor="middle" font-size="17" fill="#555">Turns internal failure into</text>
  <text x="551" y="206" text-anchor="middle" font-size="17" fill="#555">a short, safe, consistent reply</text>
  <text x="551" y="232" text-anchor="middle" font-size="17" font-weight="700" fill="#b85a2b">linked by reference 7F3A</text>

  <rect x="822" y="40" width="274" height="202" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="959" y="92" text-anchor="middle" font-size="40">🖥️ 🔥</text>
  <text x="959" y="132" text-anchor="middle" font-size="24" font-weight="800" fill="#a52a1d">Internal ticket</text>
  <text x="959" y="160" text-anchor="middle" font-size="18" fill="#555">= server log (2 a.m.)</text>
  <rect x="834" y="178" width="250" height="44" rx="8" fill="#1e1e1e"/>
  <text x="959" y="206" text-anchor="middle" font-size="16" font-weight="700" fill="#ff7b72" font-family="Menlo,monospace">10.0.3.15 · lab_admin</text>

  <line x1="384" y1="142" x2="294" y2="142" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-bk-g)"/>
  <text x="339" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">safe reply</text>
  <line x1="718" y1="142" x2="814" y2="142" stroke="#c0392b" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#m-bk-r)"/>
  <text x="766" y="128" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">full detail</text>
  <text x="766" y="168" text-anchor="middle" font-size="16" fill="#666">ref 7F3A</text>

  <text x="555" y="292" text-anchor="middle" font-size="19" font-weight="700" fill="#404040">Two audiences, one reference: keep internal IPs, users, and stacks behind the counter.</text>
</svg>`;

/* SVG 2 — Where the exception layer sits in the NestJS request pipeline. */
const pipelineSvg = () => `<svg viewBox="0 0 1110 310" width="1110" height="310" font-family="Arial">
  <defs>
    <marker id="m-p-o" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="m-p-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
    <marker id="m-p-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-p-b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#336791"/></marker>
  </defs>
  <rect x="6" y="16" width="104" height="76" rx="10" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="58" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#336791">Client</text>
  <text x="58" y="74" text-anchor="middle" font-size="16" fill="#555">HTTP req</text>

  <rect x="136" y="16" width="134" height="76" rx="10" fill="#f5f5f5" stroke="#666" stroke-width="2.5"/>
  <text x="203" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#404040">Middleware</text>
  <text x="203" y="74" text-anchor="middle" font-size="16" fill="#555">body-parser</text>

  <rect x="296" y="16" width="116" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="354" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Guards</text>
  <text x="354" y="74" text-anchor="middle" font-size="16" fill="#555">auth / role</text>

  <rect x="438" y="16" width="146" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="511" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Interceptors</text>
  <text x="511" y="74" text-anchor="middle" font-size="16" fill="#555">before / after</text>

  <rect x="610" y="16" width="110" height="76" rx="10" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="665" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Pipes</text>
  <text x="665" y="74" text-anchor="middle" font-size="16" fill="#555">validate</text>

  <rect x="746" y="16" width="130" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="811" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">Handler</text>
  <text x="811" y="74" text-anchor="middle" font-size="16" fill="#555">Controller</text>

  <rect x="930" y="16" width="174" height="76" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="1017" y="49" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">200 / 201 OK</text>
  <text x="1017" y="74" text-anchor="middle" font-size="16" fill="#555">JSON response</text>

  <line x1="112" y1="54" x2="132" y2="54" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-p-o)"/>
  <line x1="272" y1="54" x2="292" y2="54" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-p-o)"/>
  <line x1="414" y1="54" x2="434" y2="54" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-p-o)"/>
  <line x1="586" y1="54" x2="606" y2="54" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-p-o)"/>
  <line x1="722" y1="54" x2="742" y2="54" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-p-o)"/>
  <line x1="878" y1="54" x2="924" y2="54" stroke="#2f7d4f" stroke-width="3" marker-end="url(#m-p-g)"/>
  <text x="901" y="42" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">ok</text>

  <line x1="203" y1="94" x2="203" y2="146" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5"/>
  <line x1="354" y1="94" x2="354" y2="146" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5"/>
  <line x1="511" y1="94" x2="511" y2="146" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5"/>
  <line x1="665" y1="94" x2="665" y2="146" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5"/>
  <line x1="811" y1="94" x2="811" y2="146" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="6 5"/>
  <line x1="203" y1="146" x2="811" y2="146" stroke="#c0392b" stroke-width="3"/>
  <line x1="511" y1="146" x2="511" y2="191" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-p-r)"/>
  <text x="528" y="176" font-size="16" font-weight="700" fill="#c0392b">throw (sync or awaited async)</text>

  <rect x="275" y="196" width="472" height="98" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="511" y="236" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Exception Layer (Filters)</text>
  <text x="511" y="268" text-anchor="middle" font-size="16" fill="#555">Default BaseExceptionFilter  or  custom @Catch()</text>

  <line x1="273" y1="245" x2="229" y2="245" stroke="#2f7d4f" stroke-width="3.5" marker-end="url(#m-p-g)"/>
  <rect x="6" y="200" width="218" height="90" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="115" y="238" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">Client Response</text>
  <text x="115" y="266" text-anchor="middle" font-size="16" fill="#555">4xx / 5xx JSON</text>

  <line x1="749" y1="245" x2="803" y2="245" stroke="#336791" stroke-width="3.5" marker-end="url(#m-p-b)"/>
  <rect x="808" y="200" width="296" height="90" rx="12" fill="#1e1e1e" stroke="#336791" stroke-width="2.5"/>
  <text x="956" y="238" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">Server Log</text>
  <text x="956" y="266" text-anchor="middle" font-size="16" fill="#ffd54f">stack trace + cause</text>
</svg>`;

/* SVG 3 — Four secrets leaked by one 500 response from LoLoiFilter (CWE-209). */
const leakMap = () => `<svg viewBox="0 0 1110 184" width="1110" height="184" font-family="Arial">
  <defs><marker id="m-lk" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <rect x="120" y="4" width="870" height="40" rx="8" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="555" y="30" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">ONE 500 response from LoLoiFilter = free reconnaissance (CWE-209)</text>

  <line x1="135" y1="44" x2="135" y2="74" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-lk)"/>
  <line x1="415" y1="44" x2="415" y2="74" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-lk)"/>
  <line x1="695" y1="44" x2="695" y2="74" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-lk)"/>
  <line x1="975" y1="44" x2="975" y2="74" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-lk)"/>

  <rect x="7" y="78" width="256" height="100" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="135" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">DB IP &amp; Port</text>
  <text x="135" y="135" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">10.0.3.15:5432</text>
  <text x="135" y="162" text-anchor="middle" font-size="16" fill="#666">internal network map</text>

  <rect x="287" y="78" width="256" height="100" rx="10" fill="#fff" stroke="#c0392b" stroke-width="2.5"/>
  <text x="415" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#a52a1d">DB Username</text>
  <text x="415" y="135" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">user=lab_admin</text>
  <text x="415" y="162" text-anchor="middle" font-size="16" fill="#666">credential target</text>

  <rect x="567" y="78" width="256" height="100" rx="10" fill="#fff" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="695" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Server Paths</text>
  <text x="695" y="135" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">/app/c3/app/dist/…</text>
  <text x="695" y="162" text-anchor="middle" font-size="16" fill="#666">OS &amp; deploy layout</text>

  <rect x="847" y="78" width="256" height="100" rx="10" fill="#fff" stroke="#336791" stroke-width="2.5"/>
  <text x="975" y="106" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Stack &amp; Libs</text>
  <text x="975" y="135" text-anchor="middle" font-size="16" font-weight="700" fill="#333" font-family="Menlo,monospace">express-adapter.js:512</text>
  <text x="975" y="162" text-anchor="middle" font-size="16" fill="#666">framework &amp; line numbers</text>
</svg>`;

/* SVG 4 — Equifax 2017 (CVE-2017-5638) timeline + error-path RCE chain. */
const equifaxSvg = () => `<svg viewBox="0 0 1110 274" width="1110" height="274" font-family="Arial">
  <defs><marker id="m-eq" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker></defs>
  <line x1="110" y1="68" x2="1000" y2="68" stroke="#bfbfbf" stroke-width="5" stroke-linecap="round"/>

  <circle cx="195" cy="68" r="13" fill="#e08a1e" stroke="#fff" stroke-width="3"/>
  <text x="195" y="34" text-anchor="middle" font-size="22" font-weight="800" fill="#b85a2b">Mar 2017</text>
  <text x="195" y="105" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">CVE-2017-5638</text>
  <text x="195" y="129" text-anchor="middle" font-size="16" fill="#555">Apache Struts 2 patch published</text>

  <circle cx="555" cy="68" r="13" fill="#c0392b" stroke="#fff" stroke-width="3"/>
  <text x="555" y="34" text-anchor="middle" font-size="22" font-weight="800" fill="#c0392b">May 2017</text>
  <text x="555" y="105" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">Equifax breached</text>
  <text x="555" y="129" text-anchor="middle" font-size="16" fill="#555">unpatched public portal exploited</text>

  <circle cx="915" cy="68" r="13" fill="#336791" stroke="#fff" stroke-width="3"/>
  <text x="915" y="34" text-anchor="middle" font-size="22" font-weight="800" fill="#245077">Dec 2018</text>
  <text x="915" y="105" text-anchor="middle" font-size="19" font-weight="800" fill="#262626">148 million affected</text>
  <text x="915" y="129" text-anchor="middle" font-size="16" fill="#555">US House: “entirely preventable”</text>

  <rect x="10" y="166" width="320" height="96" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="170" y="205" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">1 · Crafted Content-Type</text>
  <text x="170" y="236" text-anchor="middle" font-size="16" fill="#555">malformed file-upload header</text>

  <line x1="334" y1="214" x2="378" y2="214" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-eq)"/>

  <rect x="384" y="166" width="346" height="96" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="557" y="205" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">2 · Multipart Error Path</text>
  <text x="557" y="236" text-anchor="middle" font-size="16" fill="#555">builds error msg by evaluating input</text>

  <line x1="734" y1="214" x2="778" y2="214" stroke="#c0392b" stroke-width="3.5" marker-end="url(#m-eq)"/>

  <rect x="784" y="166" width="316" height="96" rx="12" fill="#c0392b"/>
  <text x="942" y="205" text-anchor="middle" font-size="19" font-weight="800" fill="#fff">3 · Remote Code Execution</text>
  <text x="942" y="236" text-anchor="middle" font-size="16" fill="#fde2e0">attacker runs OS commands</text>
</svg>`;

/* SVG 5 — RFC 9457 application/problem+json response anatomy. */
const rfcAnatomy = () => `<svg viewBox="0 0 1110 348" width="1110" height="348" font-family="Arial">
  <defs><marker id="m-rfc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>

  <rect x="6" y="6" width="646" height="336" rx="12" fill="#1e1e1e"/>
  <rect x="6" y="6" width="646" height="38" rx="10" fill="#24303d"/>
  <text x="22" y="31" font-size="16" font-weight="700" fill="#ffd54f" font-family="Menlo,monospace">HTTP/1.1 404  ·  Content-Type: application/problem+json</text>

  <g font-family="Menlo,monospace" font-size="16">
    <text x="20" y="62" fill="#d4d4d4">{</text>
    <text x="36" y="88" fill="#9cdcfe">"type": <tspan fill="#ce9178">"https://lab-booking.example/errors/ROOM_NOT_FOUND"</tspan>,</text>
    <text x="36" y="136" fill="#9cdcfe">"title": <tspan fill="#ce9178">"NotFoundException"</tspan>,</text>
    <text x="36" y="184" fill="#9cdcfe">"status": <tspan fill="#b5cea8">404</tspan>,</text>
    <text x="36" y="232" fill="#9cdcfe">"detail": <tspan fill="#ce9178">"Không có phòng 9"</tspan>,</text>
    <text x="36" y="280" fill="#9cdcfe">"instance": <tspan fill="#ce9178">"/rooms/b/9"</tspan>,</text>
    <text x="36" y="324" fill="#9cdcfe">"code": <tspan fill="#ce9178">"ROOM_NOT_FOUND"</tspan><tspan fill="#d4d4d4">  }</tspan></text>
  </g>

  <line x1="654" y1="82" x2="682" y2="82" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-rfc)"/>
  <rect x="688" y="62" width="416" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="702" y="88" font-size="16" font-weight="800" fill="#245077">type</text>
  <text x="790" y="88" font-size="16" fill="#404040">URI · uses Nest 12 errorCode</text>

  <line x1="654" y1="130" x2="682" y2="130" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-rfc)"/>
  <rect x="688" y="110" width="416" height="40" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="702" y="136" font-size="16" font-weight="800" fill="#b85a2b">title</text>
  <text x="790" y="136" font-size="16" fill="#404040">Short summary · exception name</text>

  <line x1="654" y1="178" x2="682" y2="178" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-rfc)"/>
  <rect x="688" y="158" width="416" height="40" rx="8" fill="#fff7ef" stroke="#e08a1e" stroke-width="2"/>
  <text x="702" y="184" font-size="16" font-weight="800" fill="#b85a2b">status</text>
  <text x="790" y="184" font-size="16" fill="#404040">HTTP status code (404, 409, 500)</text>

  <line x1="654" y1="226" x2="682" y2="226" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-rfc)"/>
  <rect x="688" y="206" width="416" height="40" rx="8" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2"/>
  <text x="702" y="232" font-size="16" font-weight="800" fill="#1f6b40">detail</text>
  <text x="790" y="232" font-size="16" fill="#404040">Safe msg (4xx) or fixed text (5xx)</text>

  <line x1="654" y1="274" x2="682" y2="274" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-rfc)"/>
  <rect x="688" y="254" width="416" height="40" rx="8" fill="#eef4fa" stroke="#336791" stroke-width="2"/>
  <text x="702" y="280" font-size="16" font-weight="800" fill="#245077">instance</text>
  <text x="790" y="280" font-size="16" fill="#404040">Request path (req.originalUrl)</text>

  <line x1="654" y1="320" x2="682" y2="320" stroke="#b85a2b" stroke-width="2.5" marker-end="url(#m-rfc)"/>
  <rect x="688" y="300" width="416" height="40" rx="8" fill="#f3f0ea" stroke="#7a3d12" stroke-width="2"/>
  <text x="702" y="326" font-size="16" font-weight="800" fill="#7a3d12">extra</text>
  <text x="790" y="326" font-size="16" fill="#404040">Extension members (code, ly_do…)</text>
</svg>`;

/* SVG 6 — Inside awaited Promise chain vs outside (setTimeout crash). */
const asyncChainSvg = () => `<svg viewBox="0 0 1110 172" width="1110" height="172" font-family="Arial">
  <defs>
    <marker id="m-as-g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="m-as-r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>

  <rect x="6" y="4" width="538" height="164" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="275" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">✓ Inside awaited Promise chain (/jobs/trong)</text>
  <rect x="20" y="50" width="136" height="54" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="88" y="83" text-anchor="middle" font-size="16" font-weight="700" fill="#333">async trong()</text>
  <line x1="158" y1="77" x2="188" y2="77" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-as-g)"/>
  <rect x="192" y="50" width="136" height="54" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="260" y="83" text-anchor="middle" font-size="16" font-weight="700" fill="#333">await + throw</text>
  <line x1="330" y1="77" x2="360" y2="77" stroke="#2f7d4f" stroke-width="2.5" marker-end="url(#m-as-g)"/>
  <rect x="364" y="50" width="166" height="54" rx="8" fill="#2f7d4f"/>
  <text x="447" y="83" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Nest Filter → 500</text>
  <text x="275" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Nest awaits it → caught cleanly, server stays up</text>

  <rect x="566" y="4" width="538" height="164" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="835" y="32" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">✗ Outside Promise chain (/jobs/ngoai)</text>
  <rect x="580" y="50" width="128" height="54" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="644" y="83" text-anchor="middle" font-size="16" font-weight="700" fill="#333">returns 200</text>
  <line x1="710" y1="77" x2="738" y2="77" stroke="#c0392b" stroke-width="2.5" stroke-dasharray="5 4" marker-end="url(#m-as-r)"/>
  <rect x="742" y="50" width="166" height="54" rx="8" fill="#fff" stroke="#c0392b" stroke-width="2"/>
  <text x="825" y="83" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">10ms: setTimeout</text>
  <line x1="910" y1="77" x2="938" y2="77" stroke="#c0392b" stroke-width="2.5" marker-end="url(#m-as-r)"/>
  <rect x="942" y="50" width="148" height="54" rx="8" fill="#c0392b"/>
  <text x="1016" y="83" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">Node exit 1 💥</text>
  <text x="835" y="142" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">No filter sees it → crashes &amp; drops ALL requests</text>
</svg>`;

/* Thin-stroke 24×24 SVG icons for icards. */
const icoShield = iconSvg('<path d="M12 3l7 3v5c0 5-3.5 8.5-7 10-3.5-1.5-7-5-7-10V6l7-3z"/><path d="M9.5 12l2 2 3.5-4"/>', '#336791');
const icoAlert = iconSvg('<path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/><line x1="12" y1="9" x2="12" y2="13"/><circle cx="12" cy="17" r=".6"/>', '#c0392b');
const icoDoc = iconSvg('<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>', '#2f7d4f');
const icoLayers = iconSvg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>', '#e08a1e');
const icoTag = iconSvg('<path d="M20.6 13.4l-7.2 7.2a2 2 0 01-2.8 0L2 12V2h10l8.6 8.6a2 2 0 010 2.8z"/><circle cx="7" cy="7" r="1.2"/>', '#336791', 36);
const icoCode = iconSvg('<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>', '#2f7d4f', 36);
const icoFilter = iconSvg('<polygon points="22 3 2 3 10 12.5 10 19 14 21 14 12.5 22 3"/>', '#e08a1e', 36);
const icoBox = iconSvg('<rect x="3" y="4" width="18" height="16" rx="2"/><line x1="3" y1="10" x2="21" y2="10"/>', '#336791', 36);
const icoPlug = iconSvg('<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a6 6 0 01-12 0V8z"/>', '#b85a2b', 36);
const icoFile = iconSvg('<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>', '#2f7d4f', 36);

export const slides = lamDeck({ chuong: 'Chapter 3 — The request pipeline', bai: '3.2' }, [
  /* 1 — Cover */
  {
    cover: true,
    t: 'Exceptions and filters:<br>HttpException &amp; problem+json',
    sub: 'What the client sees, what the log keeps —<br>built-in errors, leaks, and RFC 9457.',
  },

  /* 2 — Learning goals */
  {
    t: 'What you will get from this lesson',
    giua: true,
    body: `${icards([
      [icoShield, 'Default exception layer', `How Nest handles ${c('HttpException')}, Nest 12 ${c('errorCode')}, ${c('cause')}, async errors, and broken JSON.`],
      [icoAlert, 'Security & error leaks', `Why returning ${c('err.message')} / ${c('err.stack')} is <b>CWE&#8209;209</b> — plus the 2017 Equifax breach.`],
      [icoDoc, 'One RFC 9457 format', `Build a global ${c('ProblemFilter')} returning ${c('application/problem+json')} via ${c('HttpAdapterHost')}.`],
      [icoLayers, 'Traps & architecture', `Avoid ${c('ERR_HTTP_HEADERS_SENT')}, uncaught timer crashes, and decouple domain errors from HTTP.`],
    ], 2, { fs: 20 })}
    ${box('Two audiences for every API error', '<b>1) The client</b> needs a stable, machine-readable shape — and nothing more. <b>2) You at 2 a.m.</b> need the full story and stack trace in the server log.', 'lam')}`,
  },

  /* 3 — Everyday analogy first */
  {
    t: 'Everyday analogy first: the bank counter',
    body: `${bankCounter()}
    ${two(
      box('What the client hears', '“The transaction could not be completed, reference <b>7F3A</b>.” Short, calm, consistent — zero internal details.', 'xanh'),
      box('What the internal ticket keeps', '“Core banking server at <code class="i">10.0.3.15</code> rejected user <code class="i">lab_admin</code>.” Stored in the log under ref <b>7F3A</b>.', 'lam')
    )}`,
  },

  /* 4 — Pipeline placement (SVG) */
  {
    t: 'Where the exception layer sits in the pipeline',
    body: `${pipelineSvg()}
    ${two(
      box('What Nest catches', 'Anything thrown in <b>guards, interceptors, pipes, and route handlers</b> — plus Express body-parser errors before handlers run.', 'lam'),
      box('Coming from Express?', 'Exception filters replace Express’s 4-argument error middleware <code class="i">(err, req, res, next)</code> (see <b>Node.js 5.4</b>).', '')
    )}`,
  },

  /* 5 — Experiment 1 (1/2): Built-in HttpException & Nest 12 errorCode */
  {
    t: 'Experiment 1 (1/2): HttpException & Nest 12 errorCode',
    body: `${runTs(
`@Controller('rooms') class RoomsController {
  @Get('a/:id') a(@Param('id') id: string) { throw new NotFoundException(\`Không có phòng \${id}\`); }
  @Get('b/:id') b(@Param('id') id: string) {
    throw new NotFoundException(\`Không có phòng \${id}\`, { errorCode: 'ROOM_NOT_FOUND' }); }
  @Get('c') c() { throw new HttpException({ ly_do: 'trùng giờ', voi: 'booking #12' }, HttpStatus.CONFLICT); }
  @Get('d') d() { throw new ConflictException('Phòng đã có người đặt',
    { cause: new Error('unique(room_id, slot)') }); }
}`,
`GET /rooms/a/9 → 404 application/json
    {"message":"Không có phòng 9","error":"Not Found","statusCode":404}
GET /rooms/b/9 → 404 application/json
    {"message":"Không có phòng 9","error":"Not Found","statusCode":404,"errorCode":"ROOM_NOT_FOUND"}
GET /rooms/c → 409 application/json
    {"ly_do":"trùng giờ","voi":"booking #12"}
GET /rooms/d → 409 application/json
    {"message":"Phòng đã có người đặt","error":"Conflict","statusCode":409}`,
      { sm: true, hl: [4, 7], hlOut: [4, 8] }
    )}
    ${box('', `${c('errorCode')} (<b>new in Nest 12</b>) is sent to clients for branching; ${c('cause')} stays server-side for logs only.`, 'xanh')}`,
  },

  /* 6 — Experiment 1 (2/2): Unknown errors, async & broken JSON */
  {
    t: 'Experiment 1 (2/2): unknown, async & broken JSON',
    body: `${runTs(
`@Get('e') e() { throw new Error('connect ECONNREFUSED 10.0.3.15:5432 (user=lab_admin)'); }
@Get('f') async f() {
  await Promise.resolve();
  throw new TypeError("Cannot read properties of undefined (reading 'slot')");
}
@Post('g') g(@Body() b: unknown) { return b; } // called with broken JSON: '{"slot": 3,}'`,
`[Nest] ERROR [ExceptionsHandler] Error: connect ECONNREFUSED 10.0.3.15:5432 (user=lab_admin)
    at RoomsController.e (file:///app/c3/app/dist/b32/loi.js:23:17) …
GET /rooms/e → 500 application/json
    {"statusCode":500,"message":"Internal server error"}
[Nest] ERROR [ExceptionsHandler] TypeError: Cannot read properties of undefined (reading 'slot')
    at RoomsController.f (file:///app/c3/app/dist/b32/loi.js:24:48) …
GET /rooms/f → 500 application/json
    {"statusCode":500,"message":"Internal server error"}
POST /rooms/g → 400 application/json
    {"message":"Expected double-quoted property name in JSON at position 11 (line 1 column 12)",…}`,
      { sm: true, hl: [1, 4, 6], hlOut: [4, 8, 10] }
    )}
    ${box('', `Any non-${c('HttpException')} (sync or async) → generic <b>500</b> + stack in log; broken JSON → <b>400</b>.`, 'xanh')}`,
  },

  /* 7 — Summary table of all 7 default cases */
  {
    t: 'Default behaviour: all 7 cases at a glance',
    body: `${bang(
      ['Thrown', 'Client gets', 'Takeaway'],
      [
        [c("NotFoundException('…')"), `404 ${c('{message,error,statusCode}')}`, `Built-in classes (${c('BadRequest')}, ${c('Conflict')}…) build it.`],
        [`… + ${c('{ errorCode }')}`, `+ ${c('"errorCode":"ROOM_NOT_FOUND"')}`, '<b>New in Nest 12.</b> Stable code for client branching.'],
        [c('HttpException(obj, 409)'), 'the object, as-is', `Full control: no ${c('statusCode')} unless you add it.`],
        [c('ConflictException(…,{cause})'), `no ${c('unique(room_id, slot)')}`, `${c('cause')} is for logs only; never sent to client.`],
        [c("new Error('ECONNREFUSED…')"), `500 ${c('Internal server error')}`, `Non-${c('HttpException')} → generic 500 + stack in log.`],
        [`Error after ${c('await')}`, 'same 500', 'Nest awaits async handlers → rejections caught.'],
        ['Broken JSON body', '400 + parser message', `Express body-parser → ${c('BadRequestException')}.`],
      ],
      { co: 17, crit: true, hl: [1, 4] }
    )}
    ${box('Rule of thumb', `Use built-in classes + ${c('errorCode')} for expected 4xx failures; let unexpected bugs become logged 500s.`, 'lam')}`,
  },

  /* 8 — Experiment 2: the "helpful" filter that leaks (CWE-209) */
  {
    t: 'Experiment 2: the "helpful" filter that leaks (CWE-209)',
    body: `${two(
      ts(`// Seen in many student & real projects
@Catch()
class LoLoiFilter implements ExceptionFilter {
  catch(err: any, host: ArgumentsHost) {
    const res = host.switchToHttp()
      .getResponse();
    res.status(err.status ?? 500).json({
      message: err.message,
      stack: err.stack,
    });
  }
}`, { sm: true, hl: [8, 9] }),
      term(`## CHE_DO=lo  (real output, shortened)
GET /rooms/b/9 → 404 application/json
  {"message":"Không có phòng 9","stack":"NotFound…
   at RoomsController.b (…/b32/loi.js:19:15)…"}
GET /rooms/e → 500 application/json
  {"message":"connect ECONNREFUSED 10.0.3.15:5432
   (user=lab_admin)","stack":"Error: connect…
   at RoomsController.e (file:///app/c3/app/dist/
   b32/loi.js:23:17) …/@nestjs/core/router/…"}
POST /rooms/g → 400 application/json
  {"message":"Expected double-quoted…","stack":"…
   at ExpressAdapter.mapException (…:512:24)…"}`, { sm: true, hl: [6, 7, 8, 9] })
    )}
    ${leakMap()}`,
  },

  /* 9 — Real incident: Equifax, 2017 */
  {
    t: 'Real incident: Equifax, 2017 (CVE-2017-5638)',
    body: `${equifaxSvg()}
    ${two(
      box('Takeaway 1 — Error paths are attack surface', 'NVD described the Struts 2 bug as <i>“incorrect exception handling and error-message generation”</i>. Audit filters as strictly as happy-path controllers.', 'do2'),
      box('Takeaway 2 — Never evaluate user input', 'Never build error output by interpreting request data. At most quote it — <b>escaped and length-limited</b> (see <code class="i">KhungGioPipe</code> in Lesson 3.3).', 'xanh')
    )}`,
  },

  /* 10 — RFC 9457 problem+json anatomy */
  {
    t: 'One standard shape: RFC 9457 problem+json',
    body: `${rfcAnatomy()}
    ${box('Why RFC 9457?', 'Every 400, 404, 409, and 500 speaks the same contract (<code class="i">application/problem+json</code>) — web, mobile, and SDK clients write <b>one</b> error parser for the entire API.', 'xanh')}`,
  },

  /* 11 — Building ProblemFilter (1/2) */
  {
    t: 'Building ProblemFilter (1/2): status, body & safe detail',
    body: `${ts(`@Catch() // empty = catches EVERYTHING (including non-HTTP errors)
export class ProblemFilter implements ExceptionFilter {
  private log = new Logger('Loi');
  constructor(private readonly host: HttpAdapterHost) {}
  catch(err: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest<Request>();
    const http = err instanceof HttpException;
    const status = http ? err.getStatus() : (err as any)?.status ?? 500;
    const body = http ? err.getResponse() : undefined;
    const { message, error, statusCode, errorCode, ...them } =
      typeof body === 'object' ? (body as any) : ({} as any);
    const detail = status >= 500 ? 'Lỗi phía máy chủ — đã ghi log.'
      : typeof body === 'string' ? body : message ?? (err as any)?.message;`, { sm: true, hl: [1, 4, 9, 13] })}
    ${cards([
      [`${c('@Catch()')} empty`, `Catches <b>everything</b>. Writing ${c('@Catch(HttpException)')} would leave unknown errors to Nest’s default.`],
      [c('HttpAdapterHost'), `Talks to the HTTP server neutrally — works identically on <b>Express</b> and <b>Fastify</b>.`],
      ['Preserve 400, hide 5xx', `${c('(err as any)?.status')} keeps body-parser’s 400; any ${c('status >= 500')} swaps in a fixed safe sentence.`],
    ], 3)}`,
  },

  /* 12 — Building ProblemFilter (2/2) */
  {
    t: 'Building ProblemFilter (2/2): assemble, log 5xx & reply',
    body: `${ts(`    const problem = {
      type: \`https://lab-booking.example/errors/\${(http && err.errorCode) || status}\`,
      title: http ? err.name : status >= 500 ? 'Internal Server Error' : 'Bad Request',
      status, detail, instance: req.originalUrl,
      ...(http && err.errorCode ? { code: err.errorCode } : {}),
      ...them, // extra fields from custom HttpException (ly_do, voi…)
    };
    if (status >= 500) this.log.error(
      \`\${req.method} \${req.originalUrl}: \${(err as Error)?.stack?.split('\\n').slice(0, 2).join(' |')}\`);
    const res = ctx.getResponse();
    this.host.httpAdapter.setHeader(res, 'content-type', 'application/problem+json');
    this.host.httpAdapter.reply(res, problem, status);`, { sm: true, hl: [2, 6, 8, 11] })}
    ${two(
      box('5xx: mask client, log server', 'Client gets a fixed sentence; Nest <code class="i">Logger</code> records method, URL, and the first two stack lines.', 'lam'),
      box('4xx: safe & extensible', 'You wrote the 4xx message, so it is safe to show. Custom object fields (<code class="i">ly_do</code>, <code class="i">voi</code>) become RFC 9457 extension members.', 'xanh')
    )}`,
  },

  /* 13 — Experiment 3: real problem+json output */
  {
    t: 'Experiment 3: real problem+json output',
    body: `${term(`## CHE_DO=problem
GET /rooms/b/9 → 404 application/problem+json
    {"type":"https://lab-booking.example/errors/ROOM_NOT_FOUND","title":"NotFoundException",
     "status":404,"detail":"Không có phòng 9","instance":"/rooms/b/9","code":"ROOM_NOT_FOUND"}
GET /rooms/c → 409 application/problem+json
    {"type":"https://lab-booking.example/errors/409","title":"HttpException","status":409,
     "detail":"Http Exception","instance":"/rooms/c","ly_do":"trùng giờ","voi":"booking #12"}
[Nest] ERROR [Loi] GET /rooms/e: Error: connect ECONNREFUSED 10.0.3.15:5432 (user=lab_admin) | …
GET /rooms/e → 500 application/problem+json
    {"type":"https://lab-booking.example/errors/500","title":"Internal Server Error",
     "status":500,"detail":"Lỗi phía máy chủ — đã ghi log.","instance":"/rooms/e"}
POST /rooms/g → 400 application/problem+json
    {"type":"https://lab-booking.example/errors/400","title":"BadRequestException","status":400,…}`, { sm: true, hl: [2, 8, 10] })}
    ${cards([
      ['Uniform Content-Type', `Every error (400, 404, 409, 500) responds with ${c('application/problem+json')}.`],
      ['Nest 12 errorCode → type', `${c('ROOM_NOT_FOUND')} feeds both the ${c('type')} URL and ${c('code')} for clients to switch on.`],
      ['Zero infrastructure leak', `${c('10.0.3.15:5432 (user=lab_admin)')} stays strictly inside ${c('[Nest] ERROR [Loi]')}.`],
    ], 3)}`,
  },

  /* 14 — Trap: ERR_HTTP_HEADERS_SENT */
  {
    t: 'Trap: setting a header after replying',
    body: `${vsd(
      ts(`this.host.httpAdapter.reply(res, problem, status);
this.host.httpAdapter.setHeader(
  res, 'content-type', 'application/problem+json'
);`, { sm: true, hl: [2] }),
      ts(`this.host.httpAdapter.setHeader(
  res, 'content-type', 'application/problem+json'
);
this.host.httpAdapter.reply(res, problem, status);`, { sm: true, hl: [1] }),
      '✗ Wrong: setHeader AFTER reply()',
      '✓ Right: setHeader BEFORE reply()'
    )}
    ${term(`[Nest] ERROR [Loi] GET /rooms/a/9: Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent…
GET /rooms/a/9 → 404 application/json
    {"type":"https://lab-booking.example/errors/404","title":"NotFoundException","status":404,…}
Error [ERR_HTTP_HEADERS_SENT]: Cannot set headers after they are sent to the client
    at ServerResponse.setHeader (node:_http_outgoing:700:11)
    … at ProblemFilter.catch (file:///app/c3/app/dist/b32/loi.js:106:31)`, { sm: true, hl: [1, 2, 4] })}
    ${box('Three places ERR_HTTP_HEADERS_SENT hides', `Always means something wrote after the response was sent: (1) a filter touching headers after ${c('reply()')}, (2) an interceptor also writing, or (3) a handler injecting ${c('@Res()')} and still ${c('return')}ing a value.`, 'do2')}`,
  },

  /* 15 — Experiment 4: errors that never reach any filter */
  {
    t: 'Experiment 4: errors that never reach any filter',
    body: `${asyncChainSvg()}
    ${two(
      ts(`@Controller('jobs') class JobsController {
  @Get('trong') async trong() {
    await new Promise((r) => setTimeout(r, 10));
    throw new Error('lỗi TRONG chuỗi promise');
  }
  @Get('ngoai') ngoai() {
    setTimeout(() => { throw new Error('…'); }, 10);
    return { ok: 'đã nhận, sẽ gửi email sau' };
  }
}`, { sm: true, hl: [7] }),
      term(`GET /jobs/trong → 500 {"statusCode":500,…}
GET /jobs/ngoai → 200 {"ok":"đã nhận, sẽ gửi email sau"}
Error: lỗi trong callback setTimeout — NGOÀI chuỗi promise
    at Timeout._onTimeout (…/b32/ngoai.js:16:34)
    at listOnTimeout (node:internal/timers:585:17)
    at process.processTimers (node:internal/timers:521:7)

Node.js v22.23.5
exit 1`, { sm: true, hl: [2, 3, 9] })
    )}
    <p style="font-size:19px;margin:0"><b>Fix:</b> “Send email later” belongs in a <b>queue</b> (Ch 9) — or at least a ${c('try/catch')} in the callback.</p>`,
  },

  /* 16 — Binding filters & precedence */
  {
    t: 'Binding filters & precedence',
    body: `${layers([
      { t: '1 · Method scope', s: '@UseFilters(F) on route', mau: '#2f7d4f', ben: 'Highest priority — wins first' },
      { t: '2 · Controller scope', s: '@UseFilters(F) on class', mau: '#336791', ben: 'All routes in that controller' },
      { t: '3 · Global scope', s: 'APP_FILTER / useGlobalFilters', mau: '#e08a1e', ben: 'Whole app — prefer APP_FILTER' },
      { t: '4 · Built-in default', s: 'BaseExceptionFilter', mau: '#666666', ben: 'Fallback if nothing matches' },
    ], { bh: 48, gap: 20, fs: 21, mui: ['if no match', 'if no match', 'if no match'] })}
    ${ts(`@UseFilters(ProblemFilter)                                          // method or controller class
app.useGlobalFilters(new ProblemFilter(app.get(HttpAdapterHost)));  // global, no DI
{ provide: APP_FILTER, useClass: ProblemFilter }                    // global, WITH DI — preferred (3.6)`, { sm: true, hl: [3] })}
    ${box('One error → one filter', 'When several filters could match, the <b>most specific wins</b> (method → controller → global). Only <b>one</b> filter handles a given error.', 'lam')}`,
  },

  /* 17 — On the job & key terms */
  {
    t: 'On the job & key terms',
    body: `${box('💼 On the job — a real client ticket', `“The mobile app shows <i>Internal server error</i> when the slot is taken — return <b>409</b> with code ${c('BOOKING_CONFLICT')}.” Clients written by other teams program against your <b>error codes</b>, not messages. Document codes in OpenAPI (Ch 4) and treat renaming one as a <b>breaking change</b>.`, 'lam')}
    ${icards([
      [icoTag, 'HttpException', `Base HTTP error: body + status + ${c('{ cause, description, errorCode }')}.`],
      [icoCode, 'errorCode', 'Nest 12 option: stable machine-readable code in the default body.'],
      [icoFilter, '@Catch()', 'Declares which exception classes a filter handles; empty = everything.'],
      [icoBox, 'ArgumentsHost', `Wraps handler arguments; ${c('switchToHttp()')} gives req &amp; res.`],
      [icoPlug, 'HttpAdapterHost', 'Platform-neutral access to the underlying server (Express / Fastify).'],
      [icoFile, 'problem+json', `RFC 9457 error shape: ${c('type')}, ${c('title')}, ${c('status')}, ${c('detail')}, ${c('instance')}.`],
    ], 3, { fs: 18 })}`,
  },

  /* 18 — Exercise: decouple domain errors from HTTP */
  {
    t: 'Exercise: decouple domain errors from HTTP',
    body: `<p style="font-size:20px;margin:0"><b>Task (20 min):</b> ${c('BookingsService')} will be called from a Ch 9 queue worker where “HTTP 409” means nothing. Throw a plain domain error ${c('TrungLichError')} and map it to <b>409 problem+json</b> in a filter.</p>
    ${ts(`export class TrungLichError extends Error { // pure domain error — zero HTTP imports
  constructor(readonly bookingId: number) { super(\`trùng lịch với #\${bookingId}\`); }
}
@Injectable() class BookingsService { tao() { throw new TrungLichError(12); } }
@Catch(TrungLichError)
class TrungLichFilter implements ExceptionFilter {
  catch(e: TrungLichError, host: ArgumentsHost) {
    host.switchToHttp().getResponse<Response>().status(409).type('application/problem+json').json({
      type: 'https://lab-booking.example/errors/BOOKING_CONFLICT', status: 409,
      detail: e.message, trungVoi: e.bookingId });
  }
} // Register in AppModule: { provide: APP_FILTER, useClass: TrungLichFilter }`, { sm: true, hl: [1, 5, 8] })}
    ${term(`CO_FILTER=  POST /bookings → 500 {"statusCode":500,"message":"Internal server error"}
CO_FILTER=1 POST /bookings → 409 {"type":"…/BOOKING_CONFLICT","status":409,"detail":"trùng lịch với #12",…}`, { sm: true, hl: [2] })}`,
  },

  /* 19 — Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
      <li>What is the difference between Nest 12’s ${c('errorCode')} and ${c('cause')} on a built-in ${c('HttpException')}?</li>
      <li>Why is returning ${c('err.message')} and ${c('err.stack')} dangerous — and what happened at Equifax in 2017?</li>
      <li>A route runs ${c('setTimeout(() => { throw new Error("…"); }, 10)')} and returns 200. Will a global ${c('@Catch()')} filter catch it?</li>
    </ol>
    ${box('Answers', `1) ${c('errorCode')} is serialized for client code; ${c('cause')} stays server-side. 2) It leaks DB IPs, users, paths &amp; stacks (CWE-209); Equifax’s error-path bug (CVE-2017-5638) gave RCE, affecting 148M people. 3) No — it runs outside the awaited chain, so Node exits the whole process.`, 'xanh')}`,
  },

  /* 20 — Summary */
  {
    t: 'Summary',
    giua: true,
    body: `<ul>
      <li>${c('HttpException')} maps to its status and body; anything else becomes a generic <b>500</b> with stack in the log</li>
      <li>Nest 12 ${c('errorCode')} gives clients a stable code; ${c('cause')} stays server-side</li>
      <li>Never return unknown ${c('err.message')} / ${c('err.stack')} (<b>CWE-209</b>) — error paths are attack surface (Equifax 2017)</li>
      <li>One global ${c('@Catch()')} filter (${c('APP_FILTER')} + ${c('HttpAdapterHost')}) ⇒ one <b>RFC 9457</b> shape; set headers before replying</li>
      <li>Errors outside the awaited chain (timers, emitters) kill the process — use a queue (Ch 9) or local ${c('try/catch')}</li>
    </ul>
    ${box('Next & references', `Next: <b>3.3 — Pipes &amp; validation</b> (${c('KhungGioPipe')}). Related: <b>API Design 2.1</b> (RFC 9457) · <b>Node.js 5.4</b> (Express error middleware).`, 'lam')}`,
  },
]);
