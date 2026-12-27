/**
 * sb-04-6 — Spring Boot · Chapter 4 · Lesson 4.6 "Chapter 4 lab + interview questions" (slide EN, kiểu FU).
 * Nguồn: ngu-canh/bai-web.html (Lab 4 — LabFlow device API + 5 Chapter 4 interview questions).
 * Output chạy thật trên Spring Boot 4.1.2, PostgreSQL 16, Temurin 21.0.12.1 với cham.sh (19/11/2026).
 */
import { lamDeck, java, sql, term, bang, two, cot, box, steps, cards, icards, iconSvg, flow, vsd, c, cap } from './_sb-chung.mjs';

export const deck = {
  key: 'sb-04-6',
  code: 'SB 4.6',
  title: 'Chapter 4 lab & interview questions',
  sub: 'LabFlow device API (0/8 → 8/8) · traps · 5 Spring MVC interview questions',
};

/* SVG 1: Starter "works" (0/8) vs Proper REST contract (8/8). */
const starterVsContract = () => `<svg viewBox="0 0 1110 295" width="1110" height="295" font-family="Arial">
  <defs><marker id="sbA1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#e08a1e"/></marker></defs>
  <rect x="8" y="8" width="468" height="278" rx="14" fill="#fdf0ee" stroke="#c0392b" stroke-width="3"/>
  <text x="242" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#a52a1d">Starter API — "works" (0/8)</text>
  <g font-size="17" fill="#333">
    <rect x="26" y="60" width="432" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
    <text x="44" y="88" font-weight="700" fill="#a52a1d">✗</text><text x="68" y="88">Leaks internal_note &amp; purchase_price</text>
    <rect x="26" y="114" width="432" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
    <text x="44" y="142" font-weight="700" fill="#a52a1d">✗</text><text x="68" y="142">Client sets id=999 &amp; status=MAINTENANCE</text>
    <rect x="26" y="168" width="432" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
    <text x="44" y="196" font-weight="700" fill="#a52a1d">✗</text><text x="68" y="196">Unbounded list; 500 on dupes &amp; missing</text>
    <rect x="26" y="222" width="432" height="44" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
    <text x="44" y="250" font-weight="700" fill="#a52a1d">✗</text><text x="68" y="250">Runs SQL injected in ?sort=...</text>
  </g>
  <line x1="488" y1="148" x2="618" y2="148" stroke="#e08a1e" stroke-width="5" marker-end="url(#sbA1)"/>
  <text x="546" y="122" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Chapter 4</text>
  <text x="546" y="184" text-anchor="middle" font-size="18" font-weight="700" fill="#b85a2b">contract</text>
  <rect x="634" y="8" width="468" height="278" rx="14" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3"/>
  <text x="868" y="44" text-anchor="middle" font-size="22" font-weight="800" fill="#1f6b40">Lab 4 Solution — Proper (8/8)</text>
  <g font-size="17" fill="#333">
    <rect x="652" y="60" width="432" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
    <text x="670" y="88" font-weight="700" fill="#1f6b40">✓</text><text x="694" y="88">DeviceResponse exposes 6 public fields</text>
    <rect x="652" y="114" width="432" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
    <text x="670" y="142" font-weight="700" fill="#1f6b40">✓</text><text x="694" y="142">CreateDeviceRequest: 3 writable fields</text>
    <rect x="652" y="168" width="432" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
    <text x="670" y="196" font-weight="700" fill="#1f6b40">✓</text><text x="694" y="196">PageResponse (size ≤ 50); 201/204/404/409</text>
    <rect x="652" y="222" width="432" height="44" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
    <text x="670" y="250" font-weight="700" fill="#1f6b40">✓</text><text x="694" y="250">SORTABLE Map whitelist + , id tie-breaker</text>
  </g>
</svg>`;

/* SVG 2: 10-point rubric proportional bar. */
const rubricBar = () => `<svg viewBox="0 0 1110 96" width="1110" height="96" font-family="Arial">
  <rect x="8" y="10" width="634" height="54" rx="8" fill="#2f7d4f"/>
  <text x="325" y="44" text-anchor="middle" font-size="20" font-weight="800" fill="#fff">Correctness — 6 pts (60%)</text>
  <rect x="648" y="10" width="212" height="54" rx="8" fill="#336791"/>
  <text x="754" y="44" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">DTOs — 2 pts</text>
  <rect x="866" y="10" width="116" height="54" rx="8" fill="#e08a1e"/>
  <text x="924" y="43" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">DB · 1 pt</text>
  <rect x="988" y="10" width="114" height="54" rx="8" fill="#b85a2b"/>
  <text x="1045" y="43" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">HTTP · 1 pt</text>
  <text x="555" y="88" text-anchor="middle" font-size="16" fill="#555" font-weight="700">10 points total · Automated grader measures correctness (6 pts); code review checks design &amp; HTTP hygiene (4 pts)</text>
</svg>`;

/* SVG 3: DTO boundary separating client JSON from the devices table. */
const dtoBoundary = () => `<svg viewBox="0 0 1110 188" width="1110" height="188" font-family="Arial">
  <defs><marker id="sbA2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <rect x="6" y="12" width="242" height="164" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="127" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Client POST JSON</text>
  <text x="22" y="70" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">name, type, serialNo</text>
  <text x="22" y="104" font-size="16" font-family="Menlo,monospace" fill="#c0392b" text-decoration="line-through">id: 999</text>
  <text x="22" y="132" font-size="16" font-family="Menlo,monospace" fill="#c0392b" text-decoration="line-through">status: MAINTENANCE</text>
  <text x="127" y="162" text-anchor="middle" font-size="16" fill="#777">untrusted input</text>

  <line x1="250" y1="94" x2="286" y2="94" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbA2)"/>

  <rect x="292" y="12" width="218" height="164" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="401" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">CreateDeviceRequest</text>
  <text x="401" y="72" text-anchor="middle" font-size="16" fill="#333">Java record (3 fields)</text>
  <rect x="310" y="90" width="182" height="36" rx="7" fill="#fff" stroke="#c9dbec" stroke-width="1.5"/>
  <text x="401" y="114" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">drops id &amp; status</text>
  <text x="401" y="158" text-anchor="middle" font-size="16" fill="#1f6b40" font-weight="700">✓ blocks mass assign</text>

  <line x1="512" y1="94" x2="548" y2="94" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbA2)"/>

  <rect x="554" y="12" width="222" height="164" rx="12" fill="#f7f7f7" stroke="#666" stroke-width="2.5"/>
  <text x="665" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#333">devices table (8 cols)</text>
  <text x="665" y="68" text-anchor="middle" font-size="16" fill="#333">id · lab_id · name</text>
  <text x="665" y="92" text-anchor="middle" font-size="16" fill="#333">type · serial_no · status</text>
  <rect x="570" y="110" width="190" height="52" rx="7" fill="#fdf0ee" stroke="#e3a59c" stroke-width="1.5"/>
  <text x="665" y="132" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">internal_note</text>
  <text x="665" y="154" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">purchase_price</text>

  <line x1="778" y1="94" x2="814" y2="94" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbA2)"/>

  <rect x="820" y="12" width="284" height="164" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="962" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">DeviceResponse (6 fields)</text>
  <text x="962" y="72" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">id, labId, name, type,</text>
  <text x="962" y="96" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">serialNo, status</text>
  <rect x="838" y="116" width="248" height="44" rx="7" fill="#fff" stroke="#9fd0b2" stroke-width="1.5"/>
  <text x="962" y="144" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">✓ private cols never queried</text>
</svg>`;

/* SVG 4: Missing tie-breaker (, id) causes duplicate/skipped devices across pages. */
const tieBreakerSvg = () => `<svg viewBox="0 0 1110 182" width="1110" height="182" font-family="Arial">
  <rect x="8" y="8" width="530" height="166" rx="12" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="273" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#a52a1d">ORDER BY type  (no tie-breaker)</text>
  <rect x="26" y="54" width="146" height="64" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="99" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Page 0 (10)</text>
  <text x="99" y="104" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">#2, #10, #6…</text>
  <rect x="192" y="54" width="156" height="64" rx="8" fill="#fff3c4" stroke="#c0392b" stroke-width="2"/>
  <text x="270" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#a52a1d">Page 1 (10)</text>
  <text x="270" y="104" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#a52a1d">#10, #6, #18…</text>
  <rect x="368" y="54" width="152" height="64" rx="8" fill="#fff" stroke="#e3a59c" stroke-width="1.8"/>
  <text x="444" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#555">6 pages total</text>
  <text x="444" y="104" text-anchor="middle" font-size="16" font-weight="800" fill="#c0392b">48 unique</text>
  <text x="273" y="152" text-anchor="middle" font-size="17" font-weight="700" fill="#a52a1d">Lab 1 (2 types × 30): 12 devices never appeared!</text>

  <rect x="572" y="8" width="530" height="166" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="837" y="38" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">ORDER BY type, id  (unique tie-breaker)</text>
  <rect x="590" y="54" width="146" height="64" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="663" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Page 0 (10)</text>
  <text x="663" y="104" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">#2, #6, #10…</text>
  <rect x="756" y="54" width="156" height="64" rx="8" fill="#fff" stroke="#9fd0b2" stroke-width="1.8"/>
  <text x="834" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#555">Page 1 (10)</text>
  <text x="834" y="104" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#1f6b40">#42, #46, #50…</text>
  <rect x="932" y="54" width="152" height="64" rx="8" fill="#fff" stroke="#2f7d4f" stroke-width="2"/>
  <text x="1008" y="78" text-anchor="middle" font-size="16" font-weight="700" fill="#1f6b40">6 pages total</text>
  <text x="1008" y="104" text-anchor="middle" font-size="16" font-weight="800" fill="#1f6b40">60 / 60</text>
  <text x="837" y="152" text-anchor="middle" font-size="17" font-weight="700" fill="#1f6b40">Deterministic order: every device seen exactly once</text>
</svg>`;

/* SVG 5: Spring MVC request lifecycle (Interview Q1). */
const mvcPipeline = () => `<svg viewBox="0 0 1110 318" width="1110" height="318" font-family="Arial">
  <defs><marker id="sbM1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker></defs>
  <g>
    <rect x="6" y="14" width="242" height="86" rx="12" fill="#f5f5f5" stroke="#555" stroke-width="2.5"/>
    <text x="127" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#333">1. Tomcat Thread</text>
    <text x="127" y="76" text-anchor="middle" font-size="16" fill="#555">worker receives HTTP</text>
    <line x1="250" y1="57" x2="286" y2="57" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbM1)"/>

    <rect x="292" y="14" width="242" height="86" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
    <text x="413" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">2. Servlet Filters</text>
    <text x="413" y="76" text-anchor="middle" font-size="16" fill="#555">incl. Spring Security</text>
    <line x1="536" y1="57" x2="572" y2="57" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbM1)"/>

    <rect x="578" y="14" width="242" height="86" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="699" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">3. DispatcherServlet</text>
    <text x="699" y="76" text-anchor="middle" font-size="16" fill="#555">front controller</text>
    <line x1="822" y1="57" x2="858" y2="57" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbM1)"/>

    <rect x="864" y="14" width="240" height="86" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="984" y="48" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">4. HandlerMapping</text>
    <text x="984" y="76" text-anchor="middle" font-size="16" fill="#555">most specific pattern</text>
  </g>
  <line x1="984" y1="102" x2="984" y2="134" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbM1)"/>
  <g>
    <rect x="864" y="140" width="240" height="86" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="984" y="174" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">5. Interceptors</text>
    <text x="984" y="202" text-anchor="middle" font-size="16" fill="#555">preHandle() runs</text>
    <line x1="862" y1="183" x2="826" y2="183" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbM1)"/>

    <rect x="578" y="140" width="242" height="86" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
    <text x="699" y="174" text-anchor="middle" font-size="19" font-weight="800" fill="#b85a2b">6. Args + Jackson</text>
    <text x="699" y="202" text-anchor="middle" font-size="16" fill="#555">resolve params &amp; JSON</text>
    <line x1="576" y1="183" x2="540" y2="183" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbM1)"/>

    <rect x="292" y="140" width="242" height="86" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="3.5"/>
    <text x="413" y="174" text-anchor="middle" font-size="19" font-weight="800" fill="#1f6b40">7. Your Method</text>
    <text x="413" y="202" text-anchor="middle" font-size="16" fill="#333">@RestController runs</text>
    <line x1="290" y1="183" x2="254" y2="183" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbM1)"/>

    <rect x="6" y="140" width="242" height="86" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
    <text x="127" y="174" text-anchor="middle" font-size="19" font-weight="800" fill="#245077">8. Return / Advice</text>
    <text x="127" y="202" text-anchor="middle" font-size="16" fill="#555">content neg. · errors</text>
  </g>
  <line x1="127" y1="228" x2="127" y2="254" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbM1)"/>
  <rect x="6" y="260" width="1098" height="48" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="555" y="291" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">9. Response unwinds: Interceptors (post / after) → Servlet Filters → HTTP Response to client</text>
</svg>`;

/* SVG 6: Idempotency-Key flow for mobile POST retry (Interview Q5). */
const idempotencySvg = () => `<svg viewBox="0 0 1110 272" width="1110" height="272" font-family="Arial">
  <defs>
    <marker id="sbI1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#b85a2b"/></marker>
    <marker id="sbI1g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#2f7d4f"/></marker>
    <marker id="sbI1r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#c0392b"/></marker>
  </defs>
  <rect x="6" y="10" width="240" height="102" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="126" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">Attempt 1 (Mobile)</text>
  <text x="126" y="66" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">POST /bookings</text>
  <text x="126" y="94" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">Idempotency-Key: k42</text>

  <line x1="248" y1="61" x2="294" y2="61" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbI1)"/>

  <rect x="300" y="10" width="320" height="102" rx="12" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="460" y="38" text-anchor="middle" font-size="18" font-weight="800" fill="#1f6b40">1. Claim Key Atomically</text>
  <text x="460" y="66" text-anchor="middle" font-size="16" fill="#333">UNIQUE(key) → create 1 booking</text>
  <text x="460" y="94" text-anchor="middle" font-size="16" fill="#555">save response + body hash</text>

  <line x1="622" y1="61" x2="718" y2="61" stroke="#c0392b" stroke-width="3" stroke-dasharray="7 5"/>
  <text x="734" y="54" font-size="18" font-weight="800" fill="#c0392b">✗ Network timeout</text>
  <text x="734" y="80" font-size="16" fill="#666">client never sees the 201</text>

  <rect x="6" y="146" width="240" height="114" rx="12" fill="#fff7ef" stroke="#e08a1e" stroke-width="2.5"/>
  <text x="126" y="176" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Attempt 2 (Retry)</text>
  <text x="126" y="206" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#333">POST /bookings</text>
  <text x="126" y="236" text-anchor="middle" font-size="16" font-family="Menlo,monospace" fill="#b85a2b">Idempotency-Key: k42</text>

  <line x1="248" y1="203" x2="294" y2="203" stroke="#b85a2b" stroke-width="3" marker-end="url(#sbI1)"/>

  <rect x="300" y="146" width="220" height="114" rx="12" fill="#eef4fa" stroke="#336791" stroke-width="2.5"/>
  <text x="410" y="180" text-anchor="middle" font-size="18" font-weight="800" fill="#245077">2. Key Found!</text>
  <text x="410" y="210" text-anchor="middle" font-size="16" fill="#333">compare request</text>
  <text x="410" y="236" text-anchor="middle" font-size="16" fill="#333">body with stored</text>

  <line x1="522" y1="180" x2="578" y2="168" stroke="#2f7d4f" stroke-width="3" marker-end="url(#sbI1g)"/>
  <line x1="522" y1="224" x2="578" y2="236" stroke="#c0392b" stroke-width="3" marker-end="url(#sbI1r)"/>

  <rect x="584" y="140" width="256" height="52" rx="10" fill="#f1f9f4" stroke="#2f7d4f" stroke-width="2.5"/>
  <text x="712" y="172" text-anchor="middle" font-size="17" font-weight="800" fill="#1f6b40">Same body → Replay 201</text>

  <rect x="584" y="206" width="256" height="52" rx="10" fill="#fdf0ee" stroke="#c0392b" stroke-width="2.5"/>
  <text x="712" y="238" text-anchor="middle" font-size="17" font-weight="800" fill="#a52a1d">Diff body → Reject reuse</text>

  <rect x="862" y="140" width="242" height="118" rx="12" fill="#fff7ef" stroke="#b85a2b" stroke-width="2.5"/>
  <text x="983" y="170" text-anchor="middle" font-size="18" font-weight="800" fill="#b85a2b">Last Line of Defence</text>
  <text x="983" y="198" text-anchor="middle" font-size="16" fill="#333">Business DB constraint:</text>
  <text x="983" y="224" text-anchor="middle" font-size="16" font-weight="700" fill="#245077">1 booking per slot</text>
  <text x="983" y="248" text-anchor="middle" font-size="16" fill="#666">+ expire old keys</text>
</svg>`;

/* Thin-stroke icons for icards. */
const icCheck = iconSvg('<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>', '#2f7d4f');
const icBug = iconSvg('<circle cx="12" cy="12" r="9"/><path d="M12 8v4"/><path d="M12 16h.01"/>', '#c0392b');
const icMic = iconSvg('<rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M12 17v5"/><path d="M8 22h8"/>', '#336791');
const icDb = iconSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>', '#e08a1e');
const icSort = iconSvg('<path d="M3 6h13"/><path d="M3 12h9"/><path d="M3 18h5"/><path d="M17 8v10"/><path d="M14 15l3 3 3-3"/>', '#b85a2b');

export const slides = lamDeck({ chuong: 'Chapter 4 — REST controllers', bai: '4.6' }, [
  /* 1 · Cover */
  {
    cover: true,
    t: 'Chapter 4 Lab &amp;<br>Interview Questions',
    sub: 'Lab 4: build the LabFlow device API properly (0/8 → 8/8) —<br>then answer the 5 REST questions interviewers actually ask.',
  },

  /* 2 · Learning goals */
  {
    t: 'What this lesson puts to the test',
    giua: true,
    body: flow([
      { t: 'Starter (0/8)', s: '6 bugs to fix', mau: '#c0392b' },
      { t: 'Fix & Grade', s: 'DTOs · SQL · HTTP', mau: '#336791' },
      { t: '4 Real Traps', s: 'URL · FK · tie-break', mau: '#e08a1e' },
      { t: '5 Interview Qs', s: 'MVC · scale · retry', mau: '#2f7d4f' },
    ], { h: 108, fs: 21 }) +
    icards([
      [icCheck, '1. Lab 4 (0/8 → 8/8)', 'Fix a starter API that leaks prices, allows mass assignment, crashes with 500, and executes SQL in <b>sort</b>.'],
      [icBug, '2. Four Real Traps', 'Catch the subtle bugs seen while testing: broken <b>Location</b> URLs, <b>.single()</b> 500s, FK crashes, and missing tie-breakers.'],
      [icMic, '3. Five Interview Qs', 'Walk through the Spring MVC pipeline, defend DTOs, pick HTTP status codes, paginate at scale, and stop duplicate POSTs.'],
    ], 3, { fs: 20 }) +
    box('How to study this lesson', 'Run the starter lab against <b>PostgreSQL 16</b> and <b>cham.sh</b> first. Fix every failing check yourself before opening the reference solution — then rehearse the 5 interview answers out loud.', 'lam'),
  },

  /* 3 · Everyday example / scenario first */
  {
    t: 'The scenario: "it works" vs "honours the contract"',
    body: starterVsContract() +
      `<p style="font-size:22px;margin:0">A teammate’s first version of the <b>LabFlow device API</b> (routers, switches, boards, PCs) compiles and returns JSON — yet scores <b>0/8</b> against the real grader.</p>` +
      two(
        box('Why "it works" is dangerous', 'A working demo hides data leaks, mass assignment, unbounded queries, and SQL injection until production traffic hits.', 'do2'),
        box('Your mission', 'Make the API honour every line of the Chapter 4 contract and score <b>8/8 three times in a row</b>.', 'xanh'),
      ),
  },

  /* 4 · The API contract */
  {
    t: 'Lab 4 contract — four endpoints',
    giua: true,
    body: bang(
      ['Endpoint', 'Success', 'Contract rules &amp; error cases'],
      [
        [c('GET /labs/{labId}/devices'), '<b>200</b> ' + c('{items, page, size, totalItems}'), c('size') + ' capped at <b>50</b>; ' + c('sort') + ' ∈ ' + c('id, name, type') + ' (else <b>400</b>); unknown lab ⇒ <b>404</b>'],
        [c('GET /devices/{id}'), '<b>200</b> 6 public fields', c('id, labId, name, type, serialNo, status') + ' — never ' + c('internal_note') + ' or ' + c('purchase_price') + '; unknown ⇒ <b>404</b>'],
        [c('POST /labs/{labId}/devices'), '<b>201</b> + GET-able ' + c('Location'), 'Body ' + c('{name, type, serialNo}') + '; server sets ' + c('id, labId, status=AVAILABLE') + '; dup ' + c('serialNo') + ' ⇒ <b>409</b>'],
        [c('DELETE /devices/{id}'), '<b>204 No Content</b>', 'Afterwards ' + c('GET /devices/{id}') + ' ⇒ <b>404</b> (missing row must not become 500)'],
      ],
      { co: 19, crit: true },
    ) +
    box('Ground rules', 'Edit ' + c('DeviceController') + ' and add any new Java files you need (DTOs, handlers). <b>Do not change</b> ' + c('schema.sql') + ' or ' + c('cham.sh') + '.', 'lam'),
  },

  /* 5 · Setup & database schema */
  {
    t: 'Setup &amp; database schema (PostgreSQL 16)',
    body: two(
      sql(`-- 2 labs (AI-01, NET-03) + 120 generated devices
CREATE TABLE labs (
  id bigserial PRIMARY KEY,
  code text NOT NULL UNIQUE, name text NOT NULL);
CREATE TABLE devices (
  id             bigserial PRIMARY KEY,
  lab_id         bigint NOT NULL REFERENCES labs,
  name           text NOT NULL,
  type           text NOT NULL,
  serial_no      text NOT NULL UNIQUE,
  status         text NOT NULL DEFAULT 'AVAILABLE',
  internal_note  text,           -- managers ONLY
  purchase_price numeric(12,0)   -- managers ONLY
);`, { sm: true, hl: [10, 11, 12, 13] }),
      cot(
        steps([
          'Stack: <b>Java 21</b>, Maven, <b>Spring Boot 4.1.2</b> (' + c('webmvc') + ', ' + c('jdbc') + ', ' + c('postgresql') + '), Docker.',
          'Start Postgres 16 and load ' + c('schema.sql') + ' into database ' + c('labflow') + '.',
          'Run ' + c('mvn spring-boot:run') + '; in another terminal run ' + c('bash cham.sh 8080') + '.',
        ]),
        box('Reload before every run', c('cham.sh') + ' creates and deletes devices. Reload ' + c('schema.sql') + ' before <b>every</b> grading run.', 'do2'),
      ),
      'r64',
    ),
  },

  /* 6 · Inside the broken starter */
  {
    t: 'Inside the starter: six bugs in one controller',
    body: java(`@RestController public class DeviceController {
  private static final String COLS =
    "id, lab_id, name, type, serial_no, status, internal_note, purchase_price";
  @GetMapping("/labs/{labId}/devices")
  public List<Device> list(@PathVariable long labId, int size, int page, String sort) {
    return db.sql("SELECT " + COLS + " FROM devices WHERE lab_id=? ORDER BY " + sort
      + " LIMIT ? OFFSET ?").params(labId, size, page * size).query(Device.class).list(); }
  @GetMapping("/devices/{id}") public Device one(@PathVariable long id) {
    return db.sql("SELECT " + COLS + " FROM devices WHERE id=?").param(id).query(Device.class).single(); }
  @PostMapping("/labs/{labId}/devices")
  public Device create(@PathVariable long labId, @RequestBody Device d) {
    if (d.getStatus() == null) d.setStatus("AVAILABLE"); // trusts client id & status!
    … /* INSERT RETURNING id; returns 200; DELETE returns "deleted" (200) */ } }`, { sm: true, hl: [3, 6, 9, 11, 12] }) +
    box('Spot the failure modes', '<b>1)</b> Exposes private columns via ' + c('Device') + ' · <b>2)</b> String-concatenated ' + c('sort') + ' = SQL injection · <b>3)</b> Raw list with no ' + c('size') + ' cap · <b>4)</b> ' + c('.single()') + ' throws 500 when missing · <b>5)</b> ' + c('@RequestBody Device') + ' allows mass assignment · <b>6)</b> Returns 200 everywhere.', 'do2'),
  },

  /* 7 · Starter grader output (0/8) */
  {
    t: 'Running the grader on the starter: 0/8',
    body: term(`$ bash cham.sh 8080      # với tệp khởi đầu
FAIL 1 POST trả 201 + Location dùng được — nhận 200, Location='', GET Location ⇒ 000
FAIL 2 không lộ ghi chú nội bộ / giá mua — {"id":1,"internalNote":"Tủ 1",…,"purchasePrice":15001000,…}
FAIL 3 bỏ qua id/status do client gửi — {"id":999,…,"name":"Switch B",…,"status":"MAINTENANCE",…}
FAIL 4 trùng serialNo ⇒ 409 — nhận 500
FAIL 5 size ≤ 50, có items + totalItems — số phần tử/phong bì = -1
FAIL 6 lab không tồn tại ⇒ 404 — nhận 200
FAIL 7 DELETE 204, GET sau đó 404 — nhận 200 rồi 500
FAIL 8 sort ngoài danh sách trắng ⇒ 400 — nhận 200 2.005914 s
== 0/8 ==`, { sm: true, hl: [3, 4, 9, 10] }) +
    two(
      box('Hacker angle — Check 8 actually slept 2 s!', 'The grader sent ' + c('sort=(SELECT 1 FROM pg_sleep(2))') + ' and got HTTP <b>200</b> in <b>2.005914 s</b> — PostgreSQL executed the injected subquery.', 'do2'),
      box('Why automated checks matter', 'Real run on Spring Boot 4.1.2 + Postgres 16 + Temurin 21.0.12.1. Every FAIL maps straight to a Chapter 4 lesson.', 'lam'),
    ),
  },

  /* 8 · The 8 checks mapped to lessons */
  {
    t: 'The 8 grader checks &amp; where each comes from',
    giua: true,
    body: bang(
      ['#', 'What cham.sh verifies', 'Lesson', 'Why it matters'],
      [
        ['1', 'POST ⇒ <b>201</b> + followable ' + c('Location'), '4.1 · 4.5', 'Grader sends a real ' + c('GET') + ' to the returned URL'],
        ['2', 'Hide ' + c('internalNote') + ' &amp; ' + c('purchasePrice'), '4.2', 'Response DTO separates table columns from API'],
        ['3', 'Ignore client ' + c('id:999') + ' &amp; ' + c('status'), '4.2', 'Request DTO blocks mass assignment at parse time'],
        ['4', 'Duplicate ' + c('serialNo') + ' ⇒ <b>409</b>', '4.5', 'Let the DB ' + c('UNIQUE') + ' constraint decide; map exception'],
        ['5', c('size=1000') + ' capped ≤ 50 + envelope', '4.5', 'Prevents memory/DB DoS; gives client ' + c('totalItems')],
        ['6', 'Unknown lab (' + c('999') + ') ⇒ <b>404</b>', '4.1 · 4.5', 'Empty 200 means "lab exists with 0 devices" — different fact'],
        ['7', 'DELETE ⇒ <b>204</b>, then GET ⇒ <b>404</b>', '4.1 · 4.5', 'Missing row must return 404, never 500'],
        ['8', 'Injected ' + c('sort') + ' ⇒ <b>400</b> in &lt; 1 s', '4.5', 'Whitelist ' + c('Map') + ' kills SQL injection before query runs'],
      ],
      { co: 18, crit: true },
    ) +
    box('Fix order that works best', 'Start with <b>DTOs (checks 2, 3)</b> to lock the API boundary, then <b>pagination &amp; sort whitelist (5, 8)</b>, then <b>HTTP status codes &amp; Location (1, 4, 6, 7)</b>.', 'lam'),
  },

  /* 9 · Rubric (10 points) */
  {
    t: 'How Lab 4 is graded: 10-point rubric',
    body: rubricBar() +
      cards([
        ['1 · Correctness (6 pts)', '<b>8/8</b> three times in a row = <b>6 pts</b>; 7/8 = 4 pts; 6/8 = 3 pts; fewer = 1 pt per two PASS.'],
        ['2 · DTO design (2 pts)', 'Separate request &amp; response records; <b>no table-mapped class</b> in controller signatures; request has only client-writable fields.'],
        ['3 · Let the database decide (1 pt)', 'Duplicates caught by ' + c('UNIQUE') + ' (no SELECT-then-INSERT race); sort column from a whitelist map, never string concat.'],
        ['4 · HTTP hygiene (1 pt)', 'Statuses built with ' + c('ResponseEntity') + ' (no 200 with error body); ' + c('Location') + ' built from the request, not hard-coded ' + c('localhost:8080') + '.'],
      ], 2),
  },

  /* 10 · Solution 1/4: DTO boundary + DeviceDtos */
  {
    t: 'Solution (1/4): DTO records as the API boundary',
    body: dtoBoundary() +
      java(`public final class DeviceDtos {
    private DeviceDtos() {}
    /** Client may only send these 3 fields. id, status, labId are server-owned. */
    public record CreateDeviceRequest(String name, String type, String serialNo) {}
    /** Public contract: internal_note and purchase_price do not exist here. */
    public record DeviceResponse(long id, long labId, String name, String type,
                                 String serialNo, String status) {}
    public record PageResponse<T>(List<T> items, int page, int size, long totalItems) {}
}`, { sm: true, hl: [4, 6, 8] }) +
      cap('Separate records make checks 2 and 3 structural: the controller cannot accidentally read or leak forbidden fields.'),
  },

  /* 11 · Solution 2/4: Safe list with whitelist sort & tie-breaker */
  {
    t: 'Solution (2/4): Safe pagination &amp; whitelisted sort',
    body: java(`// COLS = 6 public cols · SORTABLE = Map.of("id","id", "name","name", "type","type")
@GetMapping("/labs/{labId}/devices")
public ResponseEntity<PageResponse<DeviceResponse>> list(@PathVariable long labId,
    @RequestParam(defaultValue="20") int size, @RequestParam(defaultValue="0") int page,
    @RequestParam(defaultValue="id") String sort) {
  if (!labExists(labId)) return ResponseEntity.notFound().build();
  String col = SORTABLE.get(sort); if (col == null) return ResponseEntity.badRequest().build();
  size = Math.clamp(size, 1, 50); page = Math.max(page, 0);
  var items = db.sql("SELECT " + COLS + " FROM devices WHERE lab_id = ? "
      + "ORDER BY " + col + ", id LIMIT ? OFFSET ?").params(labId, size, (long) page * size)
      .query(DeviceResponse.class).list();
  long total = db.sql("SELECT count(*) FROM devices WHERE lab_id = ?").param(labId)
      .query(Long.class).single();
  return ResponseEntity.ok(new PageResponse<>(items, page, size, total)); }`, { sm: true, hl: [6, 7, 8, 10] }) +
      box('Four guards in one method', '<b>1)</b> ' + c('labExists') + ' → 404 · <b>2)</b> ' + c('SORTABLE.get(sort)') + ' → 400 · <b>3)</b> ' + c('Math.clamp(size, 1, 50)') + ' · <b>4)</b> ' + c(', id') + ' tie-breaker + ' + c('(long) page * size') + ' avoids int overflow.', 'xanh'),
  },

  /* 12 · Solution 3/4: POST 201 + canonical Location */
  {
    t: 'Solution (3/4): POST 201 + canonical Location',
    body: java(`@PostMapping("/labs/{labId}/devices")
public ResponseEntity<DeviceResponse> create(
    @PathVariable long labId, @RequestBody CreateDeviceRequest req) {
  if (!labExists(labId)) return ResponseEntity.notFound().build();
  DeviceResponse d = db.sql("INSERT INTO devices(lab_id, name, type, serial_no) "
      + "VALUES (?, ?, ?, ?) RETURNING " + COLS)
      .params(labId, req.name(), req.type(), req.serialNo())
      .query(DeviceResponse.class).single();
  URI location = ServletUriComponentsBuilder.fromCurrentContextPath()
      .path("/devices/{id}").buildAndExpand(d.id()).toUri();
  return ResponseEntity.created(location).body(d);
}`, { sm: true, hl: [4, 6, 9, 10] }) +
      two(
        box('Why RETURNING works so cleanly', 'PostgreSQL fills ' + c('id') + ' and ' + c("status = 'AVAILABLE'") + ' via table defaults and returns the exact ' + c('DeviceResponse') + ' in one round trip.', 'xanh'),
        box('Why fromCurrentContextPath()', 'Builds host/port dynamically from the incoming request (no hard-coded ' + c('localhost:8080') + ') and points to ' + c('/devices/{id}') + '.', 'lam'),
      ),
  },

  /* 13 · Solution 4/4: GET one, DELETE 204/404 & DuplicateKey 409 */
  {
    t: 'Solution (4/4): GET one, DELETE 204 &amp; 409 conflict',
    body: java(`@GetMapping("/devices/{id}")
public ResponseEntity<DeviceResponse> one(@PathVariable long id) {
  return ResponseEntity.of(db.sql("SELECT " + COLS + " FROM devices WHERE id = ?")
      .param(id).query(DeviceResponse.class).optional());
}
@DeleteMapping("/devices/{id}")
public ResponseEntity<Void> delete(@PathVariable long id) {
  int n = db.sql("DELETE FROM devices WHERE id = ?").param(id).update();
  return n == 0 ? ResponseEntity.notFound().build() : ResponseEntity.noContent().build();
}
@ExceptionHandler(DuplicateKeyException.class)
public ResponseEntity<Map<String, String>> duplicate() {
  return ResponseEntity.status(409).body(Map.of("error", "serialNo already exists"));
}`, { sm: true, hl: [3, 4, 9, 11, 13] }) +
      box('Let PostgreSQL decide on duplicates', 'No ' + c('SELECT') + '-then-' + c('INSERT') + ' race condition: the ' + c('UNIQUE(serial_no)') + ' constraint throws ' + c('DuplicateKeyException') + ', which Spring translates cleanly to <b>409 Conflict</b>.', 'xanh'),
  },

  /* 14 · Trap #1: Location header that looks right (7/8) */
  {
    t: 'Trap #1: a Location header that looks right — 7/8',
    body: vsd(
      java(`ServletUriComponentsBuilder
  .fromCurrentRequest()
  .path("/{id}")
  .buildAndExpand(d.id()).toUri();
// → /labs/1/devices/121  (GET ⇒ 404!)`, { sm: true, hl: [2, 5] }),
      java(`ServletUriComponentsBuilder
  .fromCurrentContextPath()
  .path("/devices/{id}")
  .buildAndExpand(d.id()).toUri();
// → /devices/121  (GET ⇒ 200!)`, { sm: true, hl: [2, 5] }),
      '✗ Appends to POST path (7/8)',
      '✓ Builds canonical resource URL (8/8)',
    ) +
    term(`# lời giải đúng, chỉ đổi dòng Location sang fromCurrentRequest().path("/{id}")
$ bash cham.sh 8080
FAIL 1 POST trả 201 + Location… — nhận 201, Location='…/labs/1/devices/121', GET ⇒ 404
PASS 2..8 (all other 7 checks pass)
== 7/8 ==`, { sm: true, hl: [3, 5] }) +
    box('Lesson', 'At a quick glance the header ends in ' + c('/devices/121') + ' and looks fine — until a client follows it. That is why the grader runs ' + c('GET') + ' on ' + c('Location') + '.', 'lam'),
  },

  /* 15 · Three more traps caught while testing */
  {
    t: 'Three more traps caught while testing the lab',
    body: icards([
      [icBug, '.single() on missing row', 'Throws ' + c('EmptyResultDataAccessException') + ' ⇒ <b>500</b> (check 7 of starter). Use ' + c('.optional()') + ' + ' + c('ResponseEntity.of(…)') + '.'],
      [icDb, 'Checking lab only in GET', c('POST') + ' to an unknown lab hits the foreign key ⇒ <b>500</b> unless you check ' + c('labExists') + ' or translate ' + c('DataIntegrityViolationException') + '.'],
      [icSort, 'No , id tie-breaker', 'Grader still prints <b>8/8</b>, but your rubric reviewer will catch unstable pagination on duplicate ' + c('type') + ' values.'],
    ], 3, { fs: 18 }) +
    tieBreakerSvg(),
  },

  /* 16 · Done criteria, 8/8 proof & stretch challenges */
  {
    t: 'Done when 8/8 × 3 — plus optional stretch goals',
    body: two(
      cot(
        term(`$ bash cham.sh 8080   # 3rd run in a row
PASS 1 POST trả 201 + Location dùng được
PASS 2 không lộ ghi chú nội bộ / giá mua
PASS 3 bỏ qua id/status do client gửi
PASS 4 trùng serialNo ⇒ 409
PASS 5 size ≤ 50, có items + totalItems
PASS 6 lab không tồn tại ⇒ 404
PASS 7 DELETE 204, GET sau đó 404
PASS 8 sort ngoài danh sách trắng ⇒ 400
== 8/8 ==`, { sm: true, hl: [10] }),
        box('Done criteria', '<b>8/8 three times in a row</b>, reloading ' + c('schema.sql') + ' before every run.', 'xanh'),
      ),
      cot(
        box('Stretch challenges (optional)', steps([
          c('PATCH /devices/{id}') + ' with ' + c('{status}') + ' — allow only ' + c('AVAILABLE, IN_USE, MAINTENANCE') + ' (else <b>400</b>).',
          c('GET /admin/devices/{id}') + ' returning a second DTO with ' + c('purchasePrice') + ' (Chapter 9 will secure it).',
          '<b>Keyset pagination</b> for the device list using an opaque cursor.',
          'Build the <b>same contract in Express 5</b> — compare lines needed for checks 2, 3 and 8.',
        ]), 'lam'),
      ),
    ),
  },

  /* 17 · Interview Q1: Request lifecycle */
  {
    t: 'Interview Q1: HTTP request → controller method',
    body: box('🎤 Interviewer asks', '<b>“Walk me through what happens between an HTTP request arriving and your controller method running.”</b>', 'lam') +
      mvcPipeline() +
      box('Why they ask this', 'Knowing the exact order lets you immediately tell <b>where</b> a 401 (filter), 404 (mapping), 415/400 (Jackson/args), or 500 (method/advice) happened.', 'xanh'),
  },

  /* 18 · Interview Q2 & Q3: DTOs + Status codes */
  {
    t: 'Interview Q2 &amp; Q3: Why DTOs? Which status codes?',
    body: two(
      cot(
        box('🎤 Q2: “Why DTOs? Isn’t it duplicate code?”', 'DTOs are the <b>API contract</b>, not redundant copies:', 'lam'),
        steps([
          '<b>Exposure:</b> never leak internal columns (' + c('purchase_price') + ').',
          '<b>Writability:</b> stop mass assignment (' + c('id, status, role') + ').',
          '<b>Stability:</b> refactor DB tables without breaking clients.',
          '<b>Serialisation:</b> avoid JPA cycles &amp; lazy-loading traps.',
        ]),
        box('Boilerplate answer', '<b>MapStruct</b> generates the mapping code at compile time — removing most of the repetition.', 'xanh'),
      ),
      cot(
        box('🎤 Q3: “Which status codes do you use?”', 'Give exact codes + note what Spring produces for you:', 'lam'),
        bang(
          ['Case', 'HTTP status'],
          [
            ['Create', '<b>201 Created</b> + ' + c('Location')],
            ['Update', '<b>200 OK</b> (or <b>204</b>)'],
            ['Delete', '<b>204 No Content</b>'],
            ['Validation', '<b>400</b> (or <b>422</b> semantic)'],
            ['Duplicate', '<b>409 Conflict</b>'],
            ['Not found', '<b>404 Not Found</b>'],
            ['Auth / Auto', '<b>401 · 403</b> · Spring: <b>405 · 406 · 415</b>'],
          ],
          { co: 18, crit: true },
        ),
      ),
    ),
  },

  /* 19 · Interview Q4: Paginating a large table */
  {
    t: 'Interview Q4: How do you paginate a large table?',
    body: box('🎤 Interviewer asks', '<b>“How do you paginate a large table?”</b> — cover safety, determinism, strategy, and ' + c('count(*)') + '.', 'lam') +
      two(
        steps([
          '<b>Bound page size</b> (e.g. ' + c('Math.clamp(size, 1, 50)') + ') so clients cannot ask for a million rows.',
          '<b>Deterministic sort</b> with a unique tie-breaker (' + c('ORDER BY col, id') + ') so rows never repeat or vanish.',
          '<b>Whitelist sort fields</b> via a ' + c('Map') + ' — never concatenate user input into ' + c('ORDER BY') + '.',
          '<b>Drop or cache ' + c('count(*)') + '</b> on huge tables — counting millions of rows per page kills throughput.',
        ]),
        cot(
          bang(
            ['Criterion', 'Offset', 'Keyset cursor'],
            [
              ['Best for', 'Small / admin lists', 'Large / infinite feeds'],
              ['Deep pages', 'Slow (' + c('OFFSET 100k') + ')', 'Fast (indexed ' + c('WHERE') + ')'],
              ['Jump to page N', 'Yes', 'No (next / prev)'],
              ['Live inserts', 'Can skip or repeat', 'Stable across pages'],
            ],
            { co: 18, crit: true, cap: 'Choosing offset vs keyset' },
          ),
          box('Rule of thumb', 'Use <b>offset</b> for small admin screens; switch to <b>keyset cursor</b> for large tables or rapidly changing feeds.', 'xanh'),
        ),
        'r46',
      ),
  },

  /* 20 · Interview Q5: Retried POST & double booking */
  {
    t: 'Interview Q5: Retried POST causes two bookings',
    body: box('🎤 Interviewer asks', '<b>“A mobile client retries a POST after a timeout and the user gets two bookings. How do you fix it?”</b>', 'lam') +
      idempotencySvg() +
      two(
        box('Why atomic claim matters', 'Claiming ' + c('Idempotency-Key') + ' with a DB ' + c('UNIQUE') + ' constraint stops two concurrent retries from racing past an in-memory check.', 'xanh'),
        box('Complete the answer', 'Reject reuse with a <b>different body</b>, set a <b>TTL</b> so old keys expire, and enforce a <b>business constraint</b> (1 booking per slot).', ''),
      ),
  },

  /* 21 · Check yourself */
  {
    t: 'Check yourself',
    to: true,
    giua: true,
    body: `<ol>
<li>Why did ${c('fromCurrentRequest().path("/{id}")')} fail check 1 even though the ${c('Location')} header ended in ${c('/devices/121')}?</li>
<li>Why can ${c('ORDER BY type')} without ${c(', id')} drop devices across pages even when ${c('cham.sh')} prints ${c('8/8')}?</li>
<li>What are the two layers of defence against a retried ${c('POST')} creating duplicate bookings?</li>
</ol>` +
      box('Answers', '<b>1)</b> The POST path is ' + c('/labs/1/devices') + ', so appending ' + c('/121') + ' yields ' + c('/labs/1/devices/121') + ' (GET ⇒ 404); use ' + c('fromCurrentContextPath().path("/devices/{id}")') + '. <b>2)</b> Tied rows have no guaranteed order across OFFSET queries (measured: 48/60 unique, 12 vanished); add ' + c(', id') + '. <b>3)</b> ' + c('Idempotency-Key') + ' claimed atomically with a UNIQUE constraint (replay same body, reject different body, expire keys) + a business DB constraint (one booking per slot).', 'xanh'),
  },

  /* 22 · Summary */
  {
    t: 'Summary — Chapter 4 complete',
    to: true,
    giua: true,
    body: `<ul>
<li><b>Lab 4</b> ties Chapter 4 together: DTO records, ${c('ResponseEntity')}, canonical ${c('Location')}, bounded pagination, whitelisted sort, DB-enforced ${c('409')}</li>
<li><b>Watch the silent traps</b>: ${c('fromCurrentRequest()')}, ${c('.single()')} on missing rows, unchecked FK on POST, missing ${c(', id')} tie-breaker</li>
<li><b>Interview readiness</b>: Spring MVC request pipeline, DTO contract, HTTP status map, offset vs keyset, ${c('Idempotency-Key')}</li>
<li><b>Verification bar</b>: ${c('== 8/8 ==')} three times in a row (reloading ${c('schema.sql')} each time) + clean code against the 10-pt rubric</li>
</ul>` +
      box('Keep building', 'Try the optional stretch challenges (PATCH status, admin DTO, keyset cursor), then move on to <b>Chapter 5</b> on <b>cuongthai.com/courses/spring-boot</b>.', 'lam'),
  },
]);
